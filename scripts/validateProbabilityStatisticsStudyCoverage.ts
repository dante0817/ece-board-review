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
import {
  PS_BOARD_EXAM_QUESTIONS, PS_LESSONS, PS_MODULES, PS_QUESTIONS, PS_READER_LESSONS,
} from '../src/features/probability-statistics/psContent';
import { PS_CHALLENGE_SETS } from '../src/features/probability-statistics/psStudyGuide';
import type { TestRecord } from '../src/types';

const track = 'probability-statistics';
const subjectId = mathTimedExamScopes[track];
const modules = MATH_MODULE_SKILLS.filter(skill => skill.track === track);
const lessons = MATH_LESSON_SKILLS.filter(skill => skill.track === track);
const sets = standaloneMathPracticeSets(subjectId);
const library = mathPracticePool(track);
const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
function normalizeOption(option: string) {
  const text = option.replaceAll('−', '-').trim();
  const match = /^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?(%)?$/.exec(text);
  if (!match) return text;
  return Number(match[1]) / Number(match[2] ?? 1) / (match[3] ? 100 : 1);
}

const prompts = new Set([
  ...MOCK_EXAM_QUESTIONS.map(question => question.question),
  ...PS_QUESTIONS.map(question => question.prompt),
  ...PS_LESSONS.flatMap(lesson => [lesson.workedExample?.prompt, lesson.checkpoint?.prompt].flatMap(prompt => prompt ? [prompt] : [])),
  ...library.map(question => question.prompt),
  ...modules.flatMap(skill => skill.questions.map(question => question.prompt)),
].map(normalize));
const ids = new Set([...PS_QUESTIONS, ...PS_BOARD_EXAM_QUESTIONS, ...MOCK_EXAM_QUESTIONS].map(question => question.id));
function register(id: string, prompt: string, options: string[]) {
  assert.equal(new Set(options.map(normalizeOption)).size, 4, `Duplicate choices in ${id}`);
  const normalized = normalize(prompt);
  assert.ok(!prompts.has(normalized), `Overlapping prompt in ${id}`);
  assert.ok(!ids.has(id), `Overlapping ID ${id}`);
  prompts.add(normalized);
  ids.add(id);
}

assert.deepEqual(sets.map(set => [set.id, set.questions.length]), [['set-1', 10], ['set-2', 10]]);
const byLesson = new Map(PS_LESSONS.map(lesson => [lesson.id, lesson]));
for (const set of sets) {
  assert.ok(canSaveTimedPractice(subjectId, set.questions));
  assert.deepEqual(new Set(set.questions.map(question => byLesson.get(question.topicId)?.moduleId)),
    new Set(PS_MODULES.map(module => module.id)));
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
assert.equal(modules.length, 8);
assert.equal(lessons.length, 80);
assert.equal(new Set(lessons.map(skill => skill.lessonId)).size, 80);

const start = new Date('2026-12-29T09:00:00Z');
const recheck = new Date(+start + 86_400_000);
for (const lesson of PS_LESSONS) {
  const skill = lessons.find(candidate => candidate.lessonId === lesson.id);
  assert.ok(skill, lesson.id);
  assert.equal(skill.unit, lesson.moduleId, lesson.id);
  assert.equal(skill.questions.length, 6, lesson.id);
  assert.equal(new Set(skill.questions.map(question => question.familyId)).size, 3, lesson.id);
  const formula = PS_READER_LESSONS[lesson.id].sections.flatMap(section => section.blocks).find(block => block.type === 'formula');
  assert.ok(formula?.variableNote?.trim(), `Missing formula legend for ${lesson.id}`);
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
console.log('PASS Probability & Statistics: two disjoint timed sets, 80 lesson checks with fresh delayed rechecks, and 80 formula variable notes.');

assert.equal(library.length, 155);
assert.equal(library.filter(question => question.topicId === 'PS01-02').length, 2);
const distributions = mathPracticePool(track, 'PS04');
assert.equal(distributions.length, 20);
assert.ok(distributions.every(question => question.topicId.startsWith('PS04-')));
const byLegacyId = new Map(library.map(question => [question.legacyId, question]));
for (const question of PS_QUESTIONS.filter(question => !question.guidedOnly)) {
  const item = byLegacyId.get(question.id);
  assert.ok(item, question.id);
  assert.equal(item.prompt, question.prompt, question.id);
  assert.deepEqual(item.options.map(option => option.text), question.options, question.id);
  assert.equal(item.correctOptionId, String(question.correctIndex), question.id);
  assert.equal(item.explanation, [...question.work, question.restriction].join('\n'), question.id);
}
for (const [id, revision] of [['PS08-09-P02', '1d9aj8l'], ['PS06-07-P02', 'tt2dqg']]) {
  const current = byLegacyId.get(id)!;
  const prior = resolveLibraryQuestion(current.key, revision);
  assert.ok(prior, id);
  assert.notEqual(prior.prompt, current.prompt, id);
  assert.equal(prior.correctOptionId, current.correctOptionId, id);
  assert.deepEqual(prior.options, current.options, id);
}
const coaching = new Map<string, string>(PS_CHALLENGE_SETS.flatMap(set => [...set.items]));
for (const [id, questionText, guidance] of [
  ['PS01-03-P02', /arithmetic mean/, /divide by four.*arithmetic mean/],
  ['PS04-04-P01', /what is z/i, /Subtract the population mean.*population standard deviation/],
  ['PS08-06-P01', /residual degrees of freedom/, /Subtract the number of groups/],
] as const) {
  assert.match(byLegacyId.get(id)!.prompt, questionText);
  assert.match(coaching.get(id)!, guidance);
}
console.log('PASS Probability & Statistics: practice scopes, 140 catalog mirrors, archived revisions, and challenge guidance.');
