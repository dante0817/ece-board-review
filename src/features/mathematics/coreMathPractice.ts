import type { MockExamQuestion } from '../../types';
import { OFFICIAL_TOS_COURSES } from '../../data/officialTos';
import { getBoardAreaId } from '../../domain/exam/boardBlueprint';
import { getTosCourseId } from '../../domain/exam/tosCoverage';
import { CONTENT_REVIEW_FINDINGS_V1030 } from '../../data/contentReviewV1030';
import { SHARED_MATH_BLUEPRINT, SHARED_MATH_LEVELS, type SharedMathLevel } from '../shared-math/sharedMathBlueprint';
import { SHARED_MATH_QUESTIONS } from '../shared-math/sharedMathPractice';
import coreQuestionsJson from './coreMathPractice.json';

export const CORE_MATH_TRACKS = {
  'differential-calculus': 'math-differential',
  'integral-calculus': 'math-integral',
  'differential-equations': 'math-differential-equations',
  'advanced-engineering-math': 'math-advanced',
  'probability-statistics': 'math-data-analysis',
} as const;
export type CoreMathTrack = keyof typeof CORE_MATH_TRACKS;
type CoreCourseId = typeof CORE_MATH_TRACKS[CoreMathTrack];

interface CoreMathCell {
  id: string;
  courseId: CoreCourseId;
  title: string;
  knowledge: number;
  comprehension: number;
  application: number;
  analysis: number;
}

// PRC EELE Resolution 10 (2022), Annex A, Mathematics, pages 1–2.
// The columns below are Knowledge, Comprehension, Application, Analysis.
const cell = (id: string, courseId: CoreCourseId, title: string, knowledge: number, comprehension: number, application: number, analysis: number): CoreMathCell =>
  ({ id, courseId, title, knowledge, comprehension, application, analysis });

export const CORE_MATH_BLUEPRINT = [
  cell('1.1', 'math-differential', 'Functions, continuity and limits', 1, 1, 0, 0),
  cell('1.2', 'math-differential', 'Derivatives and applications', 0, 1, 2, 0),
  cell('1.3', 'math-differential', 'Higher-order derivatives', 0, 0, 2, 1),
  cell('1.4', 'math-differential', 'Parametric equations', 0, 1, 2, 1),
  cell('1.5', 'math-differential', 'Partial differentiation', 0, 0, 2, 1),
  cell('2.1', 'math-integral', 'Integration concepts and formulas', 1, 1, 0, 0),
  cell('2.2', 'math-integral', 'Integration techniques', 0, 1, 1, 2),
  cell('2.3', 'math-integral', 'Improper integrals', 0, 1, 1, 1),
  cell('2.4', 'math-integral', 'Applications of integration', 1, 1, 2, 0),
  cell('2.5', 'math-integral', 'Multiple integration', 0, 0, 2, 0),
  cell('3.1', 'math-differential-equations', 'First-order ODEs and applications', 1, 1, 4, 0),
  cell('3.2', 'math-differential-equations', 'Higher-order ODEs and applications', 0, 1, 2, 1),
  cell('3.3', 'math-differential-equations', 'Laplace transforms and applications', 0, 0, 4, 1),
  cell('4.1', 'math-advanced', 'Complex numbers and applications', 0, 0, 2, 0),
  cell('4.2', 'math-advanced', 'Series and transforms', 0, 0, 2, 2),
  cell('4.3', 'math-advanced', 'Ordinary and partial differential equations', 0, 0, 2, 1),
  cell('4.4', 'math-advanced', 'Simultaneous linear and nonlinear equations', 0, 0, 2, 1),
  cell('4.5', 'math-advanced', 'Numerical differentiation, integration and optimization', 0, 0, 2, 1),
  cell('5.1', 'math-data-analysis', 'Obtaining data', 1, 1, 0, 0),
  cell('5.2', 'math-data-analysis', 'Sampling, distributions and intervals', 0, 0, 3, 2),
  cell('5.3', 'math-data-analysis', 'Hypothesis tests', 1, 1, 0, 0),
  cell('5.4', 'math-data-analysis', 'Regression and correlation', 0, 1, 1, 0),
  cell('5.5', 'math-data-analysis', 'Design of experiments', 0, 0, 2, 2),
] as const;

export interface MathTosDraftQuestion {
  id: string;
  competency: string;
  topicId?: string;
  level: SharedMathLevel;
  prompt: string;
  options: string[];
  correctIndex: number;
  work: string[];
  status: 'draft';
  scoredEligible: false;
}

interface CoreMathPracticeQuestion extends MathTosDraftQuestion {
  topicId: string;
}

export const CORE_MATH_PRACTICE_QUESTIONS = coreQuestionsJson as CoreMathPracticeQuestion[];

const blueprint = [
  ...CORE_MATH_BLUEPRINT,
  ...SHARED_MATH_BLUEPRINT.map(row => ({ ...row, courseId: ({
    'electromagnetic-math': 'math-electromagnetics',
    'signal-processing-math': 'math-signals',
    'control-systems-math': 'math-control',
  } as const)[row.track] })),
];
export const MATH_TOS_PRACTICE_TITLE = 'PRC Mathematics Timed Practice';
export const MATH_TOS_PRACTICE_MINUTES = 240;
export const MATH_TOS_PRACTICE_COURSES = OFFICIAL_TOS_COURSES.filter(course => course.areaId === 'math');
export const MATH_TOS_PRACTICE_SIZE = MATH_TOS_PRACTICE_COURSES.reduce((total, course) => total + course.officialItems, 0);

export interface MathTosPracticeQuestion<Scored extends boolean = false> extends MockExamQuestion {
  tosCourseId: string;
  tosCompetency: string;
  cognitiveLevel: SharedMathLevel;
  scoredEligible: Scored;
}

export function buildMathTosPracticeForm(): MathTosPracticeQuestion[] {
  return assembleMathTosForm([...CORE_MATH_PRACTICE_QUESTIONS, ...SHARED_MATH_QUESTIONS.filter(q => q.set === 'B')], false);
}

export type ReviewedMathQuestion = Omit<MathTosDraftQuestion, 'status' | 'scoredEligible'> & {
  status: 'reviewed';
  scoredEligible: true;
};

export function assembleMathTosForm<Scored extends boolean>(
  bank: readonly (MathTosDraftQuestion | ReviewedMathQuestion)[], scored: Scored,
): MathTosPracticeQuestion<Scored>[] {
  const delivered = blueprint.flatMap(row => SHARED_MATH_LEVELS.flatMap(level => {
    const pool = bank.filter(q => q.competency === row.id && q.level === level);
    if (pool.length !== row[level]) return [];
    return pool.map((question): MathTosPracticeQuestion<Scored> => {
      const options = question.options.map((text, i) => ({ id: String.fromCharCode(65 + i), text }));
      return {
        id: question.id,
        topicId: question.topicId ?? question.competency,
        subjectId: 'subj-math-calc',
        subjectName: 'Mathematics',
        topicName: `${row.id} · ${row.title}`,
        question: question.prompt,
        explanation: question.work.join('\n'),
        options,
        correctOptionId: options[question.correctIndex]?.id ?? '',
        difficulty: level === 'analysis' ? 'Hard' : level === 'application' ? 'Medium' : 'Easy',
        tosCourseId: row.courseId,
        tosCompetency: row.id,
        cognitiveLevel: level,
        scoredEligible: scored,
      };
    });
  }));

  // Refuse to start a partial form, including when one cell has too many drafts.
  if (bank.length !== MATH_TOS_PRACTICE_SIZE || delivered.length !== MATH_TOS_PRACTICE_SIZE ||
      new Set(delivered.map(q => q.id)).size !== MATH_TOS_PRACTICE_SIZE ||
      bank.some(q => q.status !== (scored ? 'reviewed' : 'draft') || q.scoredEligible !== scored || !q.work.length) ||
      delivered.some(q => !q.correctOptionId || q.options.length !== 4 || new Set(q.options.map(option => option.text)).size !== 4)) return [];
  return delivered;
}

export function coreMathQuestions(track: CoreMathTrack) {
  const competencies = CORE_MATH_BLUEPRINT.filter(row => row.courseId === CORE_MATH_TRACKS[track]);
  return { competencies, questions: CORE_MATH_PRACTICE_QUESTIONS.filter(q => competencies.some(row => row.id === q.competency)) };
}

/** Practice-only course coverage. Keep the legacy scored pools and historic course attribution separate. */
export function buildMixedTosStudyPool(legacy: readonly MockExamQuestion[], mathematics: readonly MathTosPracticeQuestion[]) {
  const flagged = new Set(CONTENT_REVIEW_FINDINGS_V1030.map(finding => finding.familyId));
  const courseById = new Map(mathematics.map(question => [question.id, question.tosCourseId]));
  const questions = [
    ...legacy.filter(question => getBoardAreaId(question.subjectId) !== 'math' && !flagged.has(question.questionFamilyId ?? question.id)),
    ...mathematics,
  ];
  const courseFor = (question: Pick<MockExamQuestion, 'id' | 'subjectId' | 'questionFamilyId'>) =>
    courseById.get(question.id) ?? getTosCourseId(question);
  return { questions, courseFor };
}
