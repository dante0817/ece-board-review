import { TRIGONOMETRY_ASSESSMENT_VERSION, TRIGONOMETRY_LESSON_RESERVED_QUESTIONS, TRIGONOMETRY_RESERVED_QUESTIONS, TRIGONOMETRY_SUBJECT_ID } from '../../data/trigonometryAssessment';
import type { TestRecord } from '../../types';
import { gradeMathReservedCheck, mathReservedCheck, startMathReservedCheck, type MathReservedBank, type MathReservedQuestion } from '../mathematics/mathReservedChecks';
import { foundationChecks } from './lesson-checks/foundations';
import { identityChecks } from './lesson-checks/identities';
import { equationAndTriangleChecks } from './lesson-checks/equationsAndTriangles';
import { vectorAndComplexChecks } from './lesson-checks/vectorsAndComplex';
import { curveAndWaveChecks } from './lesson-checks/curvesAndWaves';
import { enrichmentChecks } from './lesson-checks/enrichment';

export const trigonometryCheckBank: MathReservedBank = {
  subjectId: TRIGONOMETRY_SUBJECT_ID,
  subjectName: 'Trigonometry',
  version: TRIGONOMETRY_ASSESSMENT_VERSION,
  questions: [
    ...TRIGONOMETRY_RESERVED_QUESTIONS, ...TRIGONOMETRY_LESSON_RESERVED_QUESTIONS,
    ...foundationChecks, ...identityChecks, ...equationAndTriangleChecks,
    ...vectorAndComplexChecks, ...curveAndWaveChecks, ...enrichmentChecks,
  ],
};

export function trigonometryCheck(topicId: string, records: readonly TestRecord[], now = new Date()) {
  return mathReservedCheck(trigonometryCheckBank, topicId, records, now);
}

export function startTrigonometryCheck(questions: readonly MathReservedQuestion[], startedAt: string) {
  return startMathReservedCheck(trigonometryCheckBank, questions, startedAt);
}

export function gradeTrigonometryCheck(
  attempt: ReturnType<typeof startMathReservedCheck>, responses: Record<string, string>, title: string, date: string, now = new Date(),
) {
  return gradeMathReservedCheck(trigonometryCheckBank, attempt, responses, title, date, now);
}
