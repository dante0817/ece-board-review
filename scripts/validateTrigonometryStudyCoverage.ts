import assert from 'node:assert/strict';
import { TRIGONOMETRY_CONNECTED_LESSONS } from '../src/data/lessons/trigonometryLessons';
import { TRIGONOMETRY_FORMULA_NOTES } from '../src/data/lessons/trigonometryFormulaNotes';
import { MOCK_EXAM_QUESTIONS } from '../src/data/mockExamQuestions';
import { TRIGONOMETRY_SUBJECT_ID } from '../src/data/trigonometryAssessment';
import { calculateBoardAreaResults } from '../src/domain/exam/boardBlueprint';
import { canSaveTimedPractice } from '../src/domain/exam/mathTosPracticePolicy';
import { PRACTICE_CATALOG } from '../src/domain/practice/catalog';
import { standaloneMathPracticeSets } from '../src/features/mathematics/mathStandalonePractice';
import {
  gradeTrigonometryCheck, startTrigonometryCheck, trigonometryCheck, trigonometryCheckBank,
} from '../src/features/trigonometry/assessment';
import curriculum from '../src/features/trigonometry/curriculum.json';
import type { TestRecord } from '../src/types';

const groups = new Map(curriculum.topics.flatMap(topic => topic.subtopics.map(lesson => [lesson.id, topic.id])));
const normalize = (value: string) => value.normalize('NFKC').toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, '').trim();
const normalizeChoice = (value: string) => {
  const text = normalize(value);
  const match = text.match(/^(-?(?:\d+(?:\.\d+)?|\.\d+))(?:\/(\d+))?(°|π)?$/u);
  return match ? Number(match[1]) / Number(match[2] ?? 1) + (match[3] ?? '') : text;
};
const choiceSignature = (question: { options: readonly string[]; correctIndex: number }) =>
  JSON.stringify([normalizeChoice(question.options[question.correctIndex]), question.options.map(normalizeChoice).sort()]);
const lessonBlocks = Object.values(TRIGONOMETRY_CONNECTED_LESSONS).flatMap(lesson => lesson.sections.flatMap(section => section.blocks));
const usedPrompts = new Set([
  ...PRACTICE_CATALOG.filter(question => question.bankId === 'trigonometry-pilot').map(question => question.prompt),
  ...MOCK_EXAM_QUESTIONS.map(question => question.question),
  ...lessonBlocks.flatMap(block => {
    if (block.type === 'worked-example') return [block.problem];
    if (block.type === 'worked-example-group') return block.examples.map(example => example.problem);
    return block.type === 'checkpoint' ? [block.prompt] : [];
  }),
].map(normalize));
const ids = new Set(MOCK_EXAM_QUESTIONS.map(question => question.id));
function register(id: string, prompt: string, options: readonly string[]) {
  assert.ok(!ids.has(id), `Repeated question ID: ${id}`);
  assert.ok(!usedPrompts.has(normalize(prompt)), `Repeated prompt: ${id} · ${prompt}`);
  assert.equal(new Set(options.map(normalizeChoice)).size, 4, `Repeated choices: ${id}`);
  ids.add(id);
  usedPrompts.add(normalize(prompt));
}

const timedSets = standaloneMathPracticeSets(TRIGONOMETRY_SUBJECT_ID);
assert.deepEqual(timedSets.map(set => [set.id, set.questions.length]), [['set-1', 10], ['set-2', 10]]);
const timedItems = timedSets.flatMap(set => set.questions);
assert.deepEqual(new Set(timedItems.map(question => groups.get(question.topicId))), new Set(curriculum.topics.map(topic => topic.id)));
assert.equal(new Set(timedItems.map(question => question.questionFamilyId)).size, 20);
for (const set of timedSets) {
  assert.ok(canSaveTimedPractice(TRIGONOMETRY_SUBJECT_ID, set.questions));
  const responses = Object.fromEntries(set.questions.map(question => [question.id, question.correctOptionId]));
  const math = calculateBoardAreaResults(set.questions, responses).find(area => area.areaId === 'math');
  assert.equal(math?.correct, 10);
  for (const question of set.questions) {
    assert.equal(question.subjectId, TRIGONOMETRY_SUBJECT_ID);
    assert.ok(question.options.some(option => option.id === question.correctOptionId));
    register(question.id, question.question, question.options.map(option => option.text));
  }
}

assert.equal(groups.size, 102);
assert.equal(trigonometryCheckBank.questions.length, (102 + 14) * 6);
for (const question of trigonometryCheckBank.questions) {
  assert.ok(question.options[question.correctIndex]?.trim() && question.explanation.trim());
  register(question.id, question.prompt, question.options);
}

const start = new Date('2026-12-30T08:00:00Z');
const firstSubmission = new Date(+start + 25 * 60 * 60 * 1000);
const due = new Date(+firstSubmission + 86_400_000);
let noteCount = 0;
let originalLegends = 0;
for (const [id, group] of groups) {
  const lesson = TRIGONOMETRY_CONNECTED_LESSONS[id];
  assert.ok(lesson, id);
  const blocks = lesson.sections.flatMap(section => section.blocks).filter(block => block.type === 'formula');
  assert.ok(blocks.length, id);
  const notes = TRIGONOMETRY_FORMULA_NOTES[id];
  if (notes) assert.equal(notes.length, blocks.length, id);
  for (const block of blocks) {
    if (block.variableNote?.trim()) noteCount++;
    else {
      assert.ok(Object.values(block.variables ?? {}).some(value => value.trim()), block.id);
      originalLegends++;
    }
  }
  const check = trigonometryCheck(id, [], start);
  assert.ok(check, id);
  assert.equal(check.familyCount, 3, id);
  assert.equal(check.unusedCount, 6, id);
  assert.equal(check.questions.length, 3, id);
  const record = (questions: typeof check.questions, began: Date, submitted = began): TestRecord => {
    const attempt = startTrigonometryCheck(questions, began.toISOString());
    const responses = Object.fromEntries(attempt.items.map(item => [item.questionId, item.correctOptionId]));
    const result = gradeTrigonometryCheck(attempt, responses, lesson.title, submitted.toISOString().slice(0, 10), submitted);
    assert.equal(result.correct, 3, id);
    return { ...result, id: attempt.attemptId, scorePercent: 100 };
  };
  const first = record(check.questions, start, firstSubmission);
  assert.equal(first.completedAt, firstSubmission.toISOString(), id);
  const justSubmitted = trigonometryCheck(id, [first], firstSubmission);
  assert.equal(justSubmitted!.questions.length, 0, id);
  assert.equal(+justSubmitted!.recheckAt!, +due, id);
  const legacy = { ...first, completedAt: undefined };
  assert.equal(+trigonometryCheck(id, [legacy], firstSubmission)!.recheckAt!, +due, id);
  const locked = trigonometryCheck(id, [first], new Date(+due - 1));
  assert.equal(+locked!.recheckAt!, +due, id);
  assert.equal(locked!.questions.length, 0, id);
  const next = trigonometryCheck(id, [first], due);
  assert.equal(next!.questions.length, 3, id);
  assert.ok(next!.questions.every(question => !check.questions.some(prior => prior.id === question.id)), id);
  for (const recheck of next!.questions) {
    const initial = check.questions.find(question => question.familyId === recheck.familyId);
    assert.ok(initial, `Missing initial question for ${recheck.id}`);
    assert.notEqual(choiceSignature(recheck), choiceSignature(initial), `Repeated recheck choices: ${recheck.id}`);
  }
  const records = [first, record(next!.questions, due)];
  assert.equal(trigonometryCheck(id, records, due)?.evidence.status, 'Consistent (self-attested)', id);
  const startedEarly = record(next!.questions, new Date(+due - 1), due);
  assert.equal(trigonometryCheck(id, [first, startedEarly], due)?.evidence.delayedRecheck, false, id);
  assert.equal(trigonometryCheck(id, records, due)?.unusedCount, 0, id);
  assert.equal(trigonometryCheck(group, records, due)?.evidence.status, 'Not assessed', id);
}
assert.equal(noteCount, 244);
assert.equal(originalLegends, 4);
console.log('PASS Trigonometry: two disjoint timed sets across all 14 topics, 102 reserved lesson checks and delayed rechecks, and all 248 formula legends.');
