import assert from 'node:assert/strict';
import { MOCK_EXAM_QUESTIONS } from '../src/data/mockExamQuestions';
import { calculateBoardAreaResults, getBoardAreaId } from '../src/domain/exam/boardBlueprint';
import { canSaveTimedPractice } from '../src/domain/exam/mathTosPracticePolicy';
import { mathTimedExamScopes } from '../src/features/mathematics/mathExamCenterLaunch';
import { mathPracticePool } from '../src/features/mathematics/mathPracticeDrills';
import { resolveLibraryQuestion } from '../src/features/mathematics/mathModulePractice';
import {
  MATH_LESSON_SKILLS, MATH_MODULE_SKILLS, finishMathSkillCheck, mathSkillCheckState, startMathSkillCheck,
} from '../src/features/mathematics/mathSkillChecks';
import { standaloneMathPracticeSets } from '../src/features/mathematics/mathStandalonePractice';
import { DE_APPROVED_QUESTION_IDS, DE_AUTHORED_LESSONS, DE_DRAFT_LESSONS, DE_DRAFT_QUESTIONS } from '../src/features/differential-equations/deContent';
import { DE_MODULES } from '../src/features/differential-equations/dePilotContent';
import { DE_FORMULA_VARIABLES } from '../src/features/differential-equations/deFormulaVariables';
import { DE_CHALLENGE_SETS } from '../src/features/differential-equations/deStudyGuide';
import { AEM_APPROVED_QUESTION_IDS, AEM_AUTHORED_LESSONS, AEM_DRAFT_LESSONS, AEM_DRAFT_QUESTIONS } from '../src/features/advanced-engineering-math/aemContent';
import { AEM_BOARD_CANDIDATES } from '../src/features/advanced-engineering-math/aemAssessmentBlueprint';
import { AEM_MODULES } from '../src/features/advanced-engineering-math/aemCurriculum';
import { AEM_FORMULA_VARIABLES } from '../src/features/advanced-engineering-math/aemFormulaVariables';
import { AEM_CHALLENGE_SETS } from '../src/features/advanced-engineering-math/aemStudyGuide';
import { MATH_STUDY_TRACKS } from '../src/features/mathematics/mathStudyTracks';
import type { LearnLesson } from '../src/domain/learn/lessonTypes';
import type { SharedMathTrack } from '../src/features/shared-math/sharedMathBlueprint';
import { SHARED_MATH_LESSONS, SHARED_MATH_LESSON_SPECS } from '../src/features/shared-math/sharedMathContent';
import { SHARED_MATH_QUESTIONS } from '../src/features/shared-math/sharedMathPractice';
import type { TestRecord } from '../src/types';

type ExistingLesson = { id: string; moduleId: string; prompts: string[] };
interface TrackCoverage {
  syllabus: ExistingLesson[];
  reader: Readonly<Record<string, LearnLesson>>;
  moduleList: readonly { id: string }[];
  existingQuestions: readonly { id: string; prompt: string }[];
  nativeNotes?: Readonly<Record<string, string>>;
  approvedIds?: readonly string[];
  expectedLessons: number;
  expectedFormulas: number;
}

function withPrompts(lesson: { id: string; moduleId: string; workedExample: { problem: string }; checkpoint: { prompt: string } }): ExistingLesson {
  return { id: lesson.id, moduleId: lesson.moduleId, prompts: [lesson.workedExample.problem, lesson.checkpoint.prompt] };
}

function sharedCoverage(track: SharedMathTrack, expectedFormulas: number): TrackCoverage {
  const entries = SHARED_MATH_LESSONS.filter(entry => entry.competency.track === track);
  return {
    syllabus: entries.map(({ competency, lesson }) => ({
      id: lesson.id, moduleId: competency.id,
      prompts: SHARED_MATH_LESSON_SPECS.find(spec => spec.id === lesson.id)!.examples.map(example => example.problem),
    })),
    reader: Object.fromEntries(entries.map(({ lesson }) => [lesson.id, lesson])),
    moduleList: entries.map(({ competency }) => competency),
    existingQuestions: SHARED_MATH_QUESTIONS,
    expectedLessons: 3,
    expectedFormulas,
  };
}

const coverage = {
  'differential-equations': {
    syllabus: DE_DRAFT_LESSONS.map(withPrompts), reader: DE_AUTHORED_LESSONS, moduleList: DE_MODULES,
    existingQuestions: DE_DRAFT_QUESTIONS, nativeNotes: DE_FORMULA_VARIABLES,
    approvedIds: DE_APPROVED_QUESTION_IDS, expectedLessons: 54, expectedFormulas: 56,
  },
  'advanced-engineering-math': {
    syllabus: AEM_DRAFT_LESSONS.map(withPrompts), reader: AEM_AUTHORED_LESSONS, moduleList: AEM_MODULES,
    existingQuestions: [...AEM_DRAFT_QUESTIONS, ...AEM_BOARD_CANDIDATES], nativeNotes: AEM_FORMULA_VARIABLES,
    approvedIds: AEM_APPROVED_QUESTION_IDS, expectedLessons: 49, expectedFormulas: 49,
  },
  'electromagnetic-math': sharedCoverage('electromagnetic-math', 8),
  'signal-processing-math': sharedCoverage('signal-processing-math', 6),
  'control-systems-math': sharedCoverage('control-systems-math', 5),
} satisfies Partial<Record<keyof typeof MATH_STUDY_TRACKS, TrackCoverage>>;

const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
function normalizeOption(option: string) {
  const text = option.replaceAll('−', '-').trim();
  const match = /^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?(%)?$/.exec(text);
  if (!match) return text;
  return Number(match[1]) / Number(match[2] ?? 1) / (match[3] ? 100 : 1);
}

function validateTrack(track: keyof typeof coverage) {
  const { syllabus, reader, moduleList, existingQuestions, nativeNotes, approvedIds, expectedLessons, expectedFormulas }: TrackCoverage = coverage[track];
  const subjectId = mathTimedExamScopes[track];
  const modules = MATH_MODULE_SKILLS.filter(skill => skill.track === track);
  const lessons = MATH_LESSON_SKILLS.filter(skill => skill.track === track);
  const sets = standaloneMathPracticeSets(subjectId);
  const prompts = new Set([
    ...MOCK_EXAM_QUESTIONS.map(question => question.question),
    ...existingQuestions.map(question => question.prompt),
    ...syllabus.flatMap(lesson => lesson.prompts),
    ...mathPracticePool(track).map(question => question.prompt),
    ...modules.flatMap(skill => skill.questions.map(question => question.prompt)),
  ].map(normalize));
  const ids = new Set([...existingQuestions, ...MOCK_EXAM_QUESTIONS].map(question => question.id));
  function register(id: string, prompt: string, options: string[]) {
    assert.equal(new Set(options.map(normalizeOption)).size, 4, `Duplicate choices in ${id}`);
    const normalized = normalize(prompt);
    assert.ok(!prompts.has(normalized), `Overlapping prompt in ${id}`);
    assert.ok(!ids.has(id), `Overlapping ID ${id}`);
    prompts.add(normalized);
    ids.add(id);
  }

  assert.deepEqual(sets.map(set => [set.id, set.questions.length]), [['set-1', 10], ['set-2', 10]]);
  const byLesson = new Map(syllabus.map(lesson => [lesson.id, lesson]));
  for (const set of sets) {
    assert.ok(canSaveTimedPractice(subjectId, set.questions));
    assert.deepEqual(new Set(set.questions.map(question => byLesson.get(question.topicId)?.moduleId)),
      new Set(moduleList.map(module => module.id)));
    const answers = Object.fromEntries(set.questions.map(question => [question.id, question.correctOptionId]));
    const area = calculateBoardAreaResults(set.questions, answers).find(row => row.areaId === 'math');
    assert.equal(area?.correct, 10);
    for (const question of set.questions) {
      assert.equal(question.subjectId, subjectId);
      assert.equal(getBoardAreaId(question.subjectId), 'math');
      assert.equal(question.options.filter(option => option.id === question.correctOptionId).length, 1);
      register(question.id, question.question, question.options.map(option => option.text));
    }
  }
  assert.equal(new Set(sets.flatMap(set => set.questions.map(question => question.questionFamilyId))).size, 20);
  assert.equal(modules.length, moduleList.length);
  assert.equal(lessons.length, expectedLessons);
  assert.equal(new Set(lessons.map(skill => skill.lessonId)).size, expectedLessons);

  const start = new Date('2026-12-29T09:00:00Z');
  const recheck = new Date(+start + 86_400_000);
  if (approvedIds) assert.deepEqual(approvedIds, []);
  if (nativeNotes) assert.equal(Object.keys(nativeNotes).length, expectedLessons);
  let formulaCount = 0;
  for (const lesson of syllabus) {
    const skill = lessons.find(candidate => candidate.lessonId === lesson.id);
    assert.ok(skill, lesson.id);
    assert.equal(skill.unit, lesson.moduleId, lesson.id);
    assert.equal(skill.questions.length, 6, lesson.id);
    assert.equal(new Set(skill.questions.map(question => question.familyId)).size, 3, lesson.id);
    if (nativeNotes) assert.ok(nativeNotes[lesson.id]?.trim(), `Missing reference note for ${lesson.id}`);
    const formulas = reader[lesson.id].sections.flatMap(section => section.blocks).filter(block => block.type === 'formula');
    assert.ok(formulas.length && formulas.every(block => block.variableNote?.trim()), `Missing formula legend for ${lesson.id}`);
    formulaCount += formulas.length;
    for (const question of skill.questions) {
      assert.ok(question.options[question.correctIndex]);
      register(question.id, question.prompt, question.options);
    }

    const save = (attempt: NonNullable<ReturnType<typeof startMathSkillCheck>>, now: Date): TestRecord => {
      const responses = Object.fromEntries(attempt.items.map(item => [item.questionId, item.correctOptionId]));
      return { ...finishMathSkillCheck(attempt, responses, now.toISOString().slice(0, 10), now), id: attempt.attemptId, scorePercent: 100 };
    };
    const first = startMathSkillCheck(skill, [], start);
    assert.ok(first);
    const record = save(first, start);
    assert.equal(record.correct, 3);
    assert.equal(startMathSkillCheck(skill, [record], new Date(+recheck - 1)), null);
    const next = startMathSkillCheck(skill, [record], recheck);
    assert.ok(next);
    assert.ok(next.questions.every(question => !first.questions.some(previous => previous.id === question.id)));
    const recheckRecord = save(next, recheck);
    const state = mathSkillCheckState(skill, [record, recheckRecord], recheck);
    assert.equal(state.evidence.status, 'Consistent (self-attested)');
    assert.ok(state.families.every(family => family.remaining === 0 && family.outcome === 'correct'));
    const module = modules.find(candidate => candidate.unit === lesson.moduleId);
    assert.ok(module);
    assert.equal(mathSkillCheckState(module, [record, recheckRecord], recheck).evidence.status, 'Not assessed');
  }
  assert.equal(formulaCount, expectedFormulas);
  console.log(`PASS ${MATH_STUDY_TRACKS[track]}: two disjoint timed sets, ${expectedLessons} lesson checks with fresh delayed rechecks, and ${expectedFormulas} formula variable notes.`);
}

const requested = process.argv[2];
const tracks = Object.keys(coverage) as (keyof typeof coverage)[];
assert.ok(requested === undefined || tracks.some(track => track === requested), `Unknown track: ${requested}`);
for (const track of tracks.filter(track => requested === undefined || track === requested)) validateTrack(track);

if (requested === undefined || requested === 'differential-equations') {
  const track = 'differential-equations';
  const practice = mathPracticePool(track);
  const foundations = mathPracticePool(track, 'DE01');
  assert.equal(practice.length, 123);
  assert.equal(foundations.length, 12);
  assert.ok(foundations.every(question => question.topicId.startsWith('de01-')));
  const libraryById = new Map(practice.map(question => [question.legacyId, question]));
  for (const native of DE_DRAFT_QUESTIONS) {
    const library = libraryById.get(native.id);
    assert.ok(library, native.id);
    assert.equal(library.prompt, native.prompt, native.id);
    assert.deepEqual(library.options.map(option => option.text), native.options, native.id);
    assert.equal(library.correctOptionId, String(native.correctIndex), native.id);
    assert.equal(library.explanation, [...native.work, native.restriction].join('\n'), native.id);
  }
  const archived = [
    ['de02-04-q01','aj9irp'], ['de02-04-q02','wgw7ir'],
    ['de04-06-q01','1277447'], ['de04-06-q02','rrb44'],
    ['de07-05-q01','1izu3pa'], ['de07-05-q02','1wotalm'],
    ['de03-07-q01','18zqa1h'], ['de01-05-q02','185ctkq'],
    ['de07-03-q01','mlg8d'], ['de07-03-q02','jxfgs2'],
  ];
  for (const [id, revision] of archived) {
    const current = libraryById.get(id)!;
    const prior = resolveLibraryQuestion(current.key, revision);
    assert.ok(prior, id);
    assert.notEqual(current.revision, prior.revision, id);
    assert.equal(current.correctOptionId, prior.correctOptionId, id);
  }
  const higherOrder = DE_CHALLENGE_SETS.find(set => set.id === 'de-higher-order')!;
  const [questionId, feedback] = higherOrder.items.find(([id]) => id === 'de05-05-q01')!;
  assert.match(libraryById.get(questionId)!.prompt, /Wronskian/);
  assert.match(feedback, /derivative of cosine is −sin x.*cos² x \+ sin² x/);
  const order = MATH_LESSON_SKILLS.find(skill => skill.lessonId === 'de01-01')?.questions
    .find(question => question.id === 'de01-01:highest-derivative:v2');
  assert.ok(order);
  assert.match(order.prompt, /\(y′\)⁶/);
  assert.match(order.explanation, /sixth power leaves it first order/);
  assert.equal(order.options[order.correctIndex], '5');
  console.log('PASS Differential Equations practice scopes, 108 native-to-library matches, archived revisions, challenge feedback, and reviewed reserved item.');
}

if (requested === undefined || requested === 'advanced-engineering-math') {
  const track = 'advanced-engineering-math';
  const practice = mathPracticePool(track);
  const complexNumbers = mathPracticePool(track, 'AEM01');
  assert.equal(practice.length, 113);
  assert.equal(complexNumbers.length, 14);
  assert.ok(complexNumbers.every(question => question.topicId.startsWith('aem01-')));
  const byId = new Map(practice.map(question => [question.legacyId, question]));
  for (const native of AEM_DRAFT_QUESTIONS) {
    const library = byId.get(native.id);
    assert.ok(library, native.id);
    assert.equal(library.prompt, native.prompt, native.id);
    assert.deepEqual(library.options.map(option => option.text), native.options, native.id);
    assert.equal(library.correctOptionId, String(native.correctIndex), native.id);
    assert.equal(library.explanation, [...native.work, native.restriction].join('\n'), native.id);
  }
  for (const [id, revision] of [
    ['aem06-01-q01','2dye6u'], ['aem07-04-q01','n9az0q'],
    ['aem05-05-q01','1q59ozh'], ['aem06-07-q01','12vu7qx'],
  ]) {
    const current = byId.get(id)!;
    const prior = resolveLibraryQuestion(current.key, revision);
    assert.ok(prior, id);
    assert.notEqual(current.revision, prior.revision, id);
    assert.equal(current.correctOptionId, prior.correctOptionId, id);
    assert.deepEqual(current.options, prior.options, id);
  }
  const centered = byId.get('aem06-02-q01')!;
  const priorCentered = resolveLibraryQuestion(centered.key, 'h353yi');
  assert.ok(priorCentered);
  assert.notEqual(centered.revision, priorCentered.revision);
  assert.equal(centered.correctOptionId, priorCentered.correctOptionId);
  assert.deepEqual(priorCentered.options.map(option => option.text), ['$2$', '$2+h$', '$1$', '$h$']);
  assert.deepEqual(centered.options.map(option => option.text), ['$2$', '$4$', '$1$', '$0$']);
  for (const [unit, supplementalCount] of [['AEM05', 3], ['AEM06', 2], ['AEM07', 1]] as const) {
    const group = mathPracticePool(track, unit);
    assert.ok(group.every(question => question.topicId.startsWith(unit.toLowerCase() + '-')), unit);
    assert.equal(group.filter(question => question.legacyId?.startsWith('core-math-tos-')).length, supplementalCount, unit);
  }
  assert.match(AEM_FORMULA_VARIABLES['aem06-07'], /^I is the exact integral/);
  const [heatQuestionId, heatFeedback] = AEM_CHALLENGE_SETS.find(set => set.id === 'aem-fourier-pde')!.items
    .find(([id]) => id === 'aem04-04-q02')!;
  assert.match(byId.get(heatQuestionId)!.prompt, /modal amplitude halved/);
  assert.match(heatFeedback, /amplitude ratio to 1\/2.*natural logarithm/);
  console.log('PASS Advanced Engineering Mathematics practice scopes, 98 native-to-library matches, five archived revisions, numerical-methods supplements, and heat-mode challenge feedback.');
}
