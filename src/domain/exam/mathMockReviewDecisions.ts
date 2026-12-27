import { MATH_MOCK_REVISIONS } from './mathMockItemAnalysis';
import { getMathMockRevisionItemIds } from './mathTosPracticePolicy';

export const MATH_MOCK_REVIEW_STORAGE_KEY = 'ece_board_math_mock_review_v1';
export const MATH_MOCK_REVIEW_CHANGED = 'bsece:math-mock-review-changed';
export const MAX_REVIEW_NOTE_LENGTH = 3000;

export const reviewDecisionLabels = {
  pending: 'Needs review',
  reviewed: 'Reviewed · decision pending',
  keep: 'Keep',
  revise: 'Revise · independent verification required',
} as const;

export type MathMockReviewStatus = keyof typeof reviewDecisionLabels;

export interface MathMockReviewDecision {
  revision: string;
  questionId: string;
  topicId: string;
  status: MathMockReviewStatus;
  notes: string;
  updatedAt: string;
}

export function isMathMockReviewStatus(value: unknown): value is MathMockReviewStatus {
  return typeof value === 'string' && Object.hasOwn(reviewDecisionLabels, value);
}

function validDecision(value: unknown): value is MathMockReviewDecision {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const entry = value as Record<string, unknown>;
  const revision = MATH_MOCK_REVISIONS.find(r => r.revision === entry.revision);
  if (!revision || typeof entry.questionId !== 'string' ||
      !getMathMockRevisionItemIds(revision.scope, revision.revision).includes(entry.questionId)) return false;

  return typeof entry.topicId === 'string' && /^[1-8]\.[1-5]$/.test(entry.topicId) &&
    isMathMockReviewStatus(entry.status) &&
    typeof entry.notes === 'string' && entry.notes.length <= MAX_REVIEW_NOTE_LENGTH &&
    typeof entry.updatedAt === 'string' && Number.isFinite(Date.parse(entry.updatedAt));
}

export function validateMathMockReviewDecisions(value: unknown): value is MathMockReviewDecision[] {
  if (!Array.isArray(value) || value.length > MATH_MOCK_REVISIONS.length * 100 ||
      !value.every(validDecision)) return false;
  return new Set(value.map(entry => entry.revision + ':' + entry.questionId)).size === value.length;
}

export function readMathMockReviewDecisions(raw: string | null): MathMockReviewDecision[] {
  if (raw === null) return [];
  const value: unknown = JSON.parse(raw);
  if (!validateMathMockReviewDecisions(value)) throw new Error('Invalid mathematics review decisions.');
  return value;
}

export function updateMathMockReviewDecision(
  decisions: readonly MathMockReviewDecision[], next: MathMockReviewDecision,
) {
  if (!validDecision(next)) throw new Error('Invalid mathematics review decision.');
  return [
    ...decisions.filter(d => d.revision !== next.revision || d.questionId !== next.questionId),
    next,
  ];
}
