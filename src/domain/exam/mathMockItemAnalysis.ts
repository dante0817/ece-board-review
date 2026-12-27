import type { TestRecord } from '../../types';
import { allowsMathRecord, MATH_MOCK_REVISIONS } from './mathTosPracticePolicy';
export { MATH_MOCK_REVISIONS } from './mathTosPracticePolicy';

type Outcome = 'correct' | 'incorrect' | 'skipped';
type ChoiceId = 'A' | 'B' | 'C' | 'D';
interface ReportItem {
  questionId: string;
  topicId: string;
  outcome: Outcome;
  choiceId?: ChoiceId;
  viewedTimeMs?: number | null;
}
export interface MathMockReportedAttempt {
  attemptId: string;
  scope: string;
  revision: string;
  items: ReportItem[];
}

const format = 'bsece-math-mock-item-report-v1';
const maxTimeMs = 4 * 60 * 60 * 1000;
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isViewTime = (value: unknown): value is number | null | undefined =>
  value === undefined || value === null ||
  (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= maxTimeMs);
const isChoiceId = (value: unknown): value is ChoiceId =>
  value === 'A' || value === 'B' || value === 'C' || value === 'D';

export function mathMockAttemptsFromHistory(records: readonly TestRecord[]): MathMockReportedAttempt[] {
  return records.flatMap(record => {
    if (!record.itemResults || !record.curriculumVersion ||
        !MATH_MOCK_REVISIONS.some(r => r.scope === record.subjectId && r.revision === record.curriculumVersion) ||
        !allowsMathRecord(record)) return [];
    return [{
      attemptId: record.attemptId || record.id,
      scope: record.subjectId,
      revision: record.curriculumVersion,
      items: record.itemResults.map((item): ReportItem => ({
        questionId: item.questionId,
        topicId: item.topicId,
        outcome: item.selectedOptionId == null ? 'skipped'
          : item.selectedOptionId === item.correctOptionId ? 'correct' : 'incorrect',
        choiceId: isChoiceId(item.selectedOptionId) ? item.selectedOptionId : undefined,
        viewedTimeMs: isViewTime(item.viewedTimeMs) ? item.viewedTimeMs : undefined,
      })),
    }];
  });
}

export function encodeMathMockReport(attempts: readonly MathMockReportedAttempt[]) {
  return JSON.stringify({ format, attempts });
}

function readReportItem(value: unknown): ReportItem {
  if (!isObject(value) || typeof value.questionId !== 'string' ||
      typeof value.topicId !== 'string' || !/^[1-8]\.[1-5]$/.test(value.topicId) ||
      (value.outcome !== 'correct' && value.outcome !== 'incorrect' && value.outcome !== 'skipped') ||
      (value.choiceId !== undefined && (!isChoiceId(value.choiceId) || value.outcome === 'skipped')) ||
      !isViewTime(value.viewedTimeMs)) throw new Error('Invalid item in the mathematics report.');
  return {
    questionId: value.questionId, topicId: value.topicId,
    outcome: value.outcome,
    choiceId: isChoiceId(value.choiceId) ? value.choiceId : undefined,
    viewedTimeMs: value.viewedTimeMs,
  };
}

export function decodeMathMockReport(text: string): MathMockReportedAttempt[] {
  const data: unknown = JSON.parse(text);
  if (!isObject(data) || data.format !== format || !Array.isArray(data.attempts)) {
    throw new Error('Choose a mathematics item report exported from Test History.');
  }
  return data.attempts.map((attempt: unknown) => {
    if (!isObject(attempt) || typeof attempt.attemptId !== 'string' || !attempt.attemptId.trim() ||
        attempt.attemptId.length > 160 || typeof attempt.scope !== 'string' ||
        typeof attempt.revision !== 'string' || !Array.isArray(attempt.items) ||
        !MATH_MOCK_REVISIONS.some(r => r.scope === attempt.scope && r.revision === attempt.revision)) {
      throw new Error('Invalid attempt or unknown form revision.');
    }
    const items = attempt.items.map(readReportItem);
    if (!allowsMathRecord({
      subjectId: attempt.scope, curriculumVersion: attempt.revision,
      provenance: 'automatic', questions: items.length, itemResults: items,
    }) || items.reduce((sum, item) => sum + (item.viewedTimeMs ?? 0), 0) > maxTimeMs) {
      throw new Error('The reported questions or times do not match the form.');
    }
    return { attemptId: attempt.attemptId, scope: attempt.scope, revision: attempt.revision, items };
  });
}

export function mergeMathMockAttempts(...groups: ReadonlyArray<readonly MathMockReportedAttempt[]>) {
  const merged = new Map<string, MathMockReportedAttempt>();
  for (const group of groups) {
    for (const attempt of group) {
      const key = JSON.stringify([attempt.scope, attempt.revision, attempt.attemptId]);
      const existing = merged.get(key);
      if (!existing) {
        merged.set(key, attempt);
        continue;
      }
      // A newer export can supply choices omitted by an older copy of the same attempt.
      const recorded = new Map(attempt.items.filter(item => item.choiceId).map(item => [item.questionId, item]));
      if (recorded.size === 0) continue;
      const items = existing.items.map(item => {
        const candidate = recorded.get(item.questionId);
        return !item.choiceId && candidate && candidate.outcome === item.outcome
          ? { ...item, choiceId: candidate.choiceId }
          : item;
      });
      merged.set(key, { ...existing, items });
    }
  }
  return [...merged.values()];
}

interface ItemCounts {
  correct: number;
  answered: number;
  skipped: number;
  observed: number;
  timed: number;
  unopened: number;
  totalMs: number;
}

export interface MathMockItemSummary extends ItemCounts {
  questionId: string;
  topicId: string;
  incorrectChoices: Partial<Record<ChoiceId, number>>;
}

export interface MathMockReviewChoice {
  id?: ChoiceId;
  text: string;
  correct: boolean;
}

export function getMathMockChoiceCounts(item: MathMockItemSummary, choices: readonly MathMockReviewChoice[]) {
  let knownIncorrect = 0;
  const options = choices.map(choice => {
    if (choice.correct) return { ...choice, count: item.correct };
    const count = choice.id === undefined ? 0 : (item.incorrectChoices[choice.id] ?? 0);
    knownIncorrect += count;
    return { ...choice, count };
  });
  return { options, unmatchedIncorrect: item.answered - item.correct - knownIncorrect };
}

export const MATH_MOCK_REVIEW_RULES = {
  minimumSample: 10,
  lowAccuracyPercent: 50,
  longViewSeconds: 180,
  highSkipPercent: 25,
};

const counts = (): ItemCounts => ({
  correct: 0, answered: 0, skipped: 0, observed: 0, timed: 0, unopened: 0, totalMs: 0,
});

export function emptyMathMockItemSummary(questionId: string, topicId: string): MathMockItemSummary {
  return { ...counts(), questionId, topicId, incorrectChoices: {} };
}

function tally(total: ItemCounts, item: ReportItem) {
  if (item.outcome === 'skipped') total.skipped++;
  else total.answered++;
  if (item.outcome === 'correct') total.correct++;
  if (item.viewedTimeMs !== undefined) total.observed++;
  if (item.viewedTimeMs === null) total.unopened++;
  if (typeof item.viewedTimeMs === 'number') {
    total.timed++;
    total.totalMs += item.viewedTimeMs;
  }
}

export function summarizeMathMockAttempts(attempts: readonly MathMockReportedAttempt[]) {
  return MATH_MOCK_REVISIONS.map(revision => {
    const relevant = attempts.filter(a => a.scope === revision.scope && a.revision === revision.revision);
    const items = new Map<number, MathMockItemSummary>();
    const total = counts();
    for (const attempt of relevant) {
      for (const item of attempt.items) {
        const slot = Number(item.questionId.match(/-(\d+)(?:-r\d+)?$/)?.[1]);
        let entry = items.get(slot);
        if (!entry) {
          entry = emptyMathMockItemSummary(item.questionId, item.topicId);
          items.set(slot, entry);
        }
        tally(entry, item);
        if (item.outcome === 'incorrect' && item.choiceId) {
          entry.incorrectChoices[item.choiceId] = (entry.incorrectChoices[item.choiceId] ?? 0) + 1;
        }
        tally(total, item);
      }
    }
    return { ...revision, attemptCount: relevant.length, items, total };
  });
}

/** Call with one revision's items. Each metric uses its own eligible sample. */
export function flagMathMockItems(items: ReadonlyMap<number, MathMockItemSummary>) {
  const { minimumSample, lowAccuracyPercent, longViewSeconds, highSkipPercent } = MATH_MOCK_REVIEW_RULES;
  return [...items.entries()].sort(([a], [b]) => a - b).flatMap(([slot, item]) => {
    const delivered = item.answered + item.skipped;
    const accuracy = item.answered ? 100 * item.correct / item.answered : null;
    const meanSeconds = item.timed ? item.totalMs / item.timed / 1000 : null;
    const skipRate = delivered ? 100 * item.skipped / delivered : null;
    const lowAccuracy = item.answered >= minimumSample && accuracy !== null && accuracy < lowAccuracyPercent;
    const longTime = item.timed >= minimumSample && meanSeconds !== null && meanSeconds > longViewSeconds;
    const highSkip = delivered >= minimumSample && skipRate !== null && skipRate >= highSkipPercent;
    return lowAccuracy || longTime || highSkip
      ? [{ slot, item, delivered, accuracy, meanSeconds, skipRate, lowAccuracy, longTime, highSkip }]
      : [];
  });
}
