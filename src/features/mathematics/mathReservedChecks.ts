import { classifyEvidence } from '../../domain/assessment/evidence';
import { gradeResponses } from '../../domain/assessment/grading';
import { buildOptionOrders, hasPositionSensitiveLanguage } from '../../domain/assessment/optionOrder';
import { canonicalSkillId, getIndependentSkillEvidence } from '../../domain/curriculum/skillCatalog';
import type { TestRecord } from '../../types';
import { mathCheckCompletionTime, RECHECK_DELAY_MS } from './mathCheckTiming';

export interface MathReservedQuestion {
  id: string;
  topicId: string;
  subskill: string;
  familyId: string;
  familyLabel?: string;
  prompt: string;
  options: readonly string[];
  correctIndex: number;
  explanation: string;
}

export interface MathReservedBank {
  subjectId: string;
  subjectName: string;
  version: string;
  questions: readonly MathReservedQuestion[];
}

const CHECK_LENGTH = 3;

export function mathReservedCheck(bank: MathReservedBank, topicId: string, records: readonly TestRecord[], now = new Date()) {
  const pool = bank.questions.filter(question => question.topicId === topicId);
  const subskill = pool[0]?.subskill;
  if (!subskill) return null;

  const skillId = canonicalSkillId(topicId, subskill);
  const completed = new Set(records.flatMap(record => (record.itemResults ?? []).map(item => item.questionId)));
  const available = pool.filter(question => !completed.has(question.id));
  const previousCompletionTimes = records.filter(record =>
    record.subjectId === bank.subjectId && record.curriculumVersion === bank.version &&
    record.topicIds.includes(topicId) && record.startedAt && classifyEvidence(record) === 'strict-self-attested',
  ).map(mathCheckCompletionTime).filter(time => time <= now.getTime());
  const recheckTime = Math.max(-Infinity, ...previousCompletionTimes) + RECHECK_DELAY_MS;
  const recheckAt = available.length && now.getTime() < recheckTime ? new Date(recheckTime) : null;
  // Keep the same form if the learner leaves before submitting. Only a saved check advances variants.
  const firstByFamily = new Map<string, typeof available[number]>();
  for (const question of available) {
    if (!firstByFamily.has(question.familyId)) firstByFamily.set(question.familyId, question);
  }
  const questions = !recheckAt && firstByFamily.size >= CHECK_LENGTH ? [...firstByFamily.values()].slice(0, CHECK_LENGTH) : [];
  const evidence = getIndependentSkillEvidence(
    skillId, records.filter(record => record.subjectId === bank.subjectId),
    now, pool, bank.version, mathCheckCompletionTime,
  );
  const familyLabels = new Map(pool.map(question => [question.familyId, question.familyLabel]));
  const families = [...familyLabels].map(([id, label]) => ({
    id,
    label: label ?? id.replace(topicId + '-check-', '').replaceAll('-', ' '),
    remaining: available.filter(question => question.familyId === id).length,
    outcome: evidence.familyResults.get(id),
  }));
  return { subskill, skillId, questions, evidence, recheckAt, unusedCount: available.length, familyCount: families.length, families };
}

export function startMathReservedCheck(bank: MathReservedBank, questions: readonly MathReservedQuestion[], startedAt: string) {
  const items = questions.map(question => ({
    questionId: question.id, topicId: question.topicId, subjectId: bank.subjectId,
    questionFamilyId: question.familyId, skillId: canonicalSkillId(question.topicId, question.subskill),
    correctOptionId: String(question.correctIndex),
    options: question.options.map((text, index) => ({ id: String(index), text })),
  }));
  const optionOrders = buildOptionOrders(items.map((item, index) => ({
    id: item.questionId, options: item.options,
    preserveOptionOrder: hasPositionSensitiveLanguage(questions[index].prompt, questions[index].explanation, ...questions[index].options),
  })));
  return { items, questions, optionOrders, startedAt, attemptId: questions.map(question => question.id).join('|') };
}

export function gradeMathReservedCheck(
  bank: MathReservedBank, attempt: ReturnType<typeof startMathReservedCheck>, responses: Record<string, string>, title: string, date: string, now = new Date(),
): Omit<TestRecord, 'id' | 'scorePercent'> {
  const { grade, results } = gradeResponses(attempt.items, responses, attempt.optionOrders);
  return {
    attemptId: attempt.attemptId, startedAt: attempt.startedAt, completedAt: now.toISOString(), subjectId: bank.subjectId,
    provenance: 'automatic', assessmentMode: 'strict', scope: 'topic', selfAttested: true,
    assistanceUsed: false, pausedSeconds: 0, curriculumVersion: bank.version,
    testType: `${title} Independent Check`, date, questions: grade.questions, correct: grade.correct,
    incorrect: grade.incorrect, unanswered: grade.unanswered,
    timeMinutes: Math.max(0, Math.round((now.getTime() - Date.parse(attempt.startedAt)) / 600) / 100),
    topicIds: [...new Set(results.map(item => item.topicId))], itemResults: results,
    notes: 'Self-attested ' + bank.subjectName + ' skill check using reserved questions. For learning progress.',
  };
}
