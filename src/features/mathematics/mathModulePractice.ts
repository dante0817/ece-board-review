import { PRACTICE_CATALOG, getPracticeQuestionRevision, withRevision, type CatalogQuestion } from '../../domain/practice/catalog';
import modulePriorRevisions from '../../data/practice/mathModulePriorRevisions.json';
import planeLessons from '../plane-geometry/planeLessons.json';
import planeQuestions from '../plane-geometry/planePractice.json';
import analyticLessons from '../analytic-geometry/analyticLessons.json';
import analyticQuestions from '../analytic-geometry/analyticPractice.json';
import solidLessons from '../../data/geometry/solidMensurationLessons.json';
import solidQuestions from '../../data/geometry/solidMensurationPractice.json';
import solidChallenges from '../../data/geometry/solidMensurationChallenges.json';
import probabilityLessons from '../probability-statistics/psLessons.json';
import probabilityQuestions from '../probability-statistics/psQuestions.json';
import calculusLessons from '../calculus/calculusLessons.json';
import calculusQuestions from '../calculus/calculusQuestions.json';
import deLessons from '../differential-equations/deLessons.json';
import deQuestions from '../differential-equations/deQuestions.json';
import aemLessons from '../advanced-engineering-math/aemLessons.json';
import aemQuestions from '../advanced-engineering-math/aemQuestions.json';
import aemSupplement from '../advanced-engineering-math/aemAdditionalQuestions.json';
import sharedLessons from '../shared-math/sharedMathLessons.json';
import sharedQuestions from '../shared-math/sharedMathQuestions.json';
import { SHARED_MATH_BLUEPRINT } from '../shared-math/sharedMathBlueprint';
import coreQuestions from './coreMathPractice.json';
import { MATH_STUDY_TRACKS, type MathStudyTrack } from './mathStudyTracks';

interface StudyLesson {
  id: string;
  title: string;
  unit: string;
  track: MathStudyTrack;
}

interface SourceExercise {
  id: string;
  prompt: string;
  options: readonly (string | number)[];
  optionDecimals?: number;
  correctIndex: number;
  work: string[];
  restriction?: string;
  kind?: string;
  level?: string;
  practiceDifficulty?: string;
  skillFamily?: string;
}

function geometryLessons(track: MathStudyTrack, lessons: readonly {topic_id: string; unit_id: string; title: string}[]): StudyLesson[] {
  return lessons.map(lesson => ({ track, id: lesson.topic_id, title: lesson.title, unit: lesson.unit_id }));
}

function coreLessons(
  lessons: readonly { id: string; moduleId: string; title: string }[],
  track: MathStudyTrack | ((module: string) => MathStudyTrack),
): StudyLesson[] {
  return lessons.map(lesson => ({
    id: lesson.id, title: lesson.title, unit: lesson.moduleId,
    track: typeof track === 'string' ? track : track(lesson.moduleId),
  }));
}

const competencyById = new Map<string, typeof SHARED_MATH_BLUEPRINT[number]>(
  SHARED_MATH_BLUEPRINT.map(competency => [competency.id, competency]),
);
const sharedStudyLessons = sharedLessons.map(lesson => {
  const competency = competencyById.get(lesson.competency)!;
  return { id: lesson.id, title: competency.title, unit: competency.id, track: competency.track };
});
const sharedByCompetency = new Map<string,string>(sharedStudyLessons.map(lesson => [lesson.unit, lesson.id]));

export const MATH_STUDY_LESSONS: readonly StudyLesson[] = [
  ...geometryLessons('plane-geometry', planeLessons),
  ...geometryLessons('solid-mensuration', solidLessons),
  ...geometryLessons('analytic-geometry', analyticLessons),
  ...coreLessons(probabilityLessons, 'probability-statistics'),
  ...coreLessons(calculusLessons, module => module.startsWith('DC') ? 'differential-calculus' : 'integral-calculus'),
  ...coreLessons(deLessons, 'differential-equations'),
  ...coreLessons(aemLessons, 'advanced-engineering-math'),
  ...sharedStudyLessons,
];

const lessonById = new Map(MATH_STUDY_LESSONS.map(lesson => [lesson.id, lesson]));

export function mathStudyLesson(topicId: string | undefined) {
  return topicId ? lessonById.get(topicId) : undefined;
}

export function mathMockReviewLesson(topicId: string) {
  const lessonId = sharedByCompetency.get(topicId) ??
    coreQuestions.find(question => question.competency === topicId)?.topicId;
  return mathStudyLesson(topicId) ?? mathStudyLesson(lessonId);
}

function practiceLevel(exercise: SourceExercise): CatalogQuestion['difficulty'] {
  switch ((exercise.practiceDifficulty ?? exercise.level)?.toLowerCase()) {
    case 'foundation':
    case 'knowledge':
      return 'Basic';
    case 'challenge':
    case 'analysis':
      return 'Advanced';
    default:
      return 'Intermediate';
  }
}

function practiceType(exercise: SourceExercise): CatalogQuestion['problemType'] {
  if (['concept', 'conceptual'].includes(exercise.kind ?? '') || ['knowledge', 'comprehension'].includes(exercise.level ?? '')) return 'Conceptual';
  if (['applied', 'application', 'analysis'].includes(exercise.level?.toLowerCase() ?? '')) return 'Application';
  return 'Computational';
}

function addExercise(exercise: SourceExercise, topicId: string, unit = ''): CatalogQuestion {
  const lesson = lessonById.get(topicId);
  if (!lesson) throw new Error(`Practice exercise ${exercise.id} links to an unknown lesson ${topicId}`);
  const problemType = practiceType(exercise);
  // Match the precision used by the individual geometry practice panels.
  const formatChoice = (value: number) => {
    if (exercise.optionDecimals !== undefined) {
      return value.toFixed(exercise.optionDecimals) + (unit ? ' ' + unit : '');
    }
    const rounded = lesson.track === 'solid-mensuration' ? value.toPrecision(6) : value.toFixed(4);
    return String(Number(rounded)) + (unit ? ' ' + unit : '');
  };
  return withRevision({
    key: `math-module:${lesson.track}:${exercise.id}`,
    legacyId: exercise.id,
    bankId: 'math-module',
    topicId,
    topic: lesson.title,
    group: MATH_STUDY_TRACKS[lesson.track],
    subskill: problemType,
    difficulty: practiceLevel(exercise),
    problemType,
    prompt: exercise.prompt,
    options: exercise.options.map((option, index) => ({
      id: String(index),
      text: typeof option === 'number' ? formatChoice(option) : option,
    })),
    correctOptionId: String(exercise.correctIndex),
    explanation: [...exercise.work, exercise.restriction].filter(Boolean).join('\n'),
    hints: [],
    familyId: exercise.skillFamily || problemType,
    objectiveId: lesson.unit,
    reviewStatus: 'draft-unverified',
  });
}

export const MATH_MODULE_PRACTICE: readonly CatalogQuestion[] = [
  ...[...planeQuestions, ...solidQuestions, ...solidChallenges, ...analyticQuestions]
    .map(question => addExercise(question, question.topic_id, question.unit)),
  ...probabilityQuestions.filter(question => !question.guidedOnly).map(question => addExercise(question, question.topicId)),
  ...[...calculusQuestions, ...deQuestions, ...aemQuestions, ...aemSupplement, ...coreQuestions]
    .map(question => addExercise(question, question.topicId)),
  ...sharedQuestions.map(question => addExercise(question, sharedByCompetency.get(question.competency)!)),
];

export const FULL_PRACTICE_CATALOG: readonly CatalogQuestion[] = [...PRACTICE_CATALOG, ...MATH_MODULE_PRACTICE];
const mathQuestionByKey = new Map(MATH_MODULE_PRACTICE.map(question => [question.key, question]));
const practicePromptsByTopic = new Map<string, Set<string>>();
const normalizePrompt = (prompt: string) => prompt.trim().toLowerCase().replace(/\s+/g,' ');
for (const question of MATH_MODULE_PRACTICE) {
  const prompts = practicePromptsByTopic.get(question.topicId) ?? new Set<string>();
  prompts.add(normalizePrompt(question.prompt));
  practicePromptsByTopic.set(question.topicId,prompts);
}

export function isModulePracticePrompt(topicId: string, prompt: string): boolean {
  return practicePromptsByTopic.get(topicId)?.has(normalizePrompt(prompt)) ?? false;
}

const historicalModules = new Map(modulePriorRevisions.map(q => [`${q.key}:${q.revision}`, q]));

export function resolveLibraryQuestion(key: string, revision: string) {
  const moduleQuestion = mathQuestionByKey.get(key);
  if (!moduleQuestion) return getPracticeQuestionRevision(key, revision);
  if (moduleQuestion.revision === revision) return moduleQuestion;
  const previous = historicalModules.get(`${key}:${revision}`);
  return previous ? { ...moduleQuestion, ...previous } : undefined;
}
