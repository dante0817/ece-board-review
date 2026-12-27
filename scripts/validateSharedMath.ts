import assert from 'node:assert/strict';
import test from 'node:test';
import katex from 'katex';
import { MOCK_EXAM_QUESTIONS, ALGEBRA_REFERENCE_ASSESSMENT_QUESTIONS } from '../src/data/mockExamQuestions';
import { OFFICIAL_TOS_COURSES } from '../src/data/officialTos';
import { AVAILABLE_MATH_ENTRIES } from '../src/features/mathematics/mathCatalog';
import { SHARED_MATH_BLUEPRINT, SHARED_MATH_LEVELS, SHARED_MATH_TRACKS, isSharedMathTrack } from '../src/features/shared-math/sharedMathBlueprint';
import { SHARED_MATH_LESSONS } from '../src/features/shared-math/sharedMathContent';
import { SHARED_MATH_QUESTIONS } from '../src/features/shared-math/sharedMathPractice';

// Mathematics rows 6.1–8.3 of PRC Resolution 10 (2022), Annex A, pp. 2–3.
const officialCells = {
  '6.1': [1, 0, 0, 2],
  '6.2': [1, 0, 0, 2],
  '6.3': [1, 1, 0, 1],
  '7.1': [0, 1, 0, 1],
  '7.2': [1, 1, 0, 1],
  '7.3': [1, 1, 0, 1],
  '8.1': [0, 1, 0, 1],
  '8.2': [0, 1, 0, 2],
  '8.3': [0, 1, 0, 2],
};

test('each independent set matches all nine PRC competency and difficulty rows', () => {
  assert.deepEqual(SHARED_MATH_BLUEPRINT.map(row => row.id), Object.keys(officialCells));
  assert.equal(SHARED_MATH_QUESTIONS.length, 50);
  for (const row of SHARED_MATH_BLUEPRINT) {
    assert.deepEqual(SHARED_MATH_LEVELS.map(level => row[level]), officialCells[row.id], row.id);
    for (const set of ['A', 'B']) {
      const questions = SHARED_MATH_QUESTIONS.filter(question => question.set === set && question.competency === row.id);
      assert.deepEqual(SHARED_MATH_LEVELS.map(level => questions.filter(q => q.level === level).length), officialCells[row.id], set + row.id);
    }
  }
  for (const [track, { courseId, items }] of Object.entries(SHARED_MATH_TRACKS)) {
    assert.ok(isSharedMathTrack(track));
    const competencyIds = SHARED_MATH_BLUEPRINT.filter(row => row.track === track).map(row => row.id);
    assert.equal(items, OFFICIAL_TOS_COURSES.find(course => course.id === courseId)?.officialItems);
    assert.equal(SHARED_MATH_QUESTIONS.filter(q => competencyIds.includes(q.competency)).length, 2 * items, track);
    assert.equal(AVAILABLE_MATH_ENTRIES.find(entry => entry.id === track)?.destination, track);
  }
});

test('lessons and attempts use distinct IDs, unseen prompts, and renderable math', () => {
  const lessonPrompts = new Set<string>();
  const questionPrompts = new Set<string>();
  const questionIds = new Set<string>();
  const scoredIds = new Set([...MOCK_EXAM_QUESTIONS, ...ALGEBRA_REFERENCE_ASSESSMENT_QUESTIONS].map(q => q.id));
  const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const verifyFormula = (latex: string) => assert.doesNotThrow(() => katex.renderToString(latex, { throwOnError: true, strict: 'error' }), latex);
  const verifyInline = (text: string) => {
    assert.equal((text.match(/\$/g)?.length ?? 0) % 2, 0, text);
    for (const match of text.matchAll(/\$([^$]+)\$/g)) verifyFormula(match[1]);
  };

  assert.equal(new Set(SHARED_MATH_LESSONS.map(({ lesson }) => lesson.id)).size, 9);
  assert.equal(new Set(SHARED_MATH_LESSONS.map(({ competency }) => competency.id)).size, 9);
  for (const { lesson } of SHARED_MATH_LESSONS) {
    const examples = lesson.sections.flatMap(section => section.blocks.filter(block => block.type === 'worked-example'));
    assert.ok(examples.length >= 2, lesson.id);
    assert.equal(lesson.status, 'draft', lesson.id);
    for (const example of examples) {
      const prompt = normalize(example.problem);
      assert.ok(!lessonPrompts.has(prompt), example.id);
      lessonPrompts.add(prompt);
      assert.ok(example.steps.length >= 2 && example.check, example.id);
      for (const text of [example.problem, ...example.steps, example.check]) verifyInline(text);
    }
    for (const { blocks } of lesson.sections) {
      for (const block of blocks) {
        if (block.type === 'formula') verifyFormula(block.latex);
        if (block.type === 'paragraph' || block.type === 'note') verifyInline(block.text);
      }
    }
  }
  assert.equal(lessonPrompts.size, 19);
  for (const question of SHARED_MATH_QUESTIONS) {
    const prompt = normalize(question.prompt);
    assert.ok(!lessonPrompts.has(prompt) && !questionPrompts.has(prompt), question.id);
    assert.ok(!questionIds.has(question.id) && !scoredIds.has(question.id), question.id);
    questionPrompts.add(prompt);
    questionIds.add(question.id);
    assert.equal(question.scoredEligible, false, question.id);
    assert.equal(question.status, 'draft', question.id);
    assert.equal(new Set(question.options).size, 4, question.id);
    assert.ok(Number.isInteger(question.correctIndex) && question.options[question.correctIndex], question.id);
    assert.ok(question.work.length >= (question.level === 'analysis' ? 2 : 1), question.id);
    for (const text of [question.prompt, ...question.options, ...question.work]) verifyInline(text);
  }
});

test('analysis keys agree with independently evaluated representative cases', () => {
  const key = (id: string) => {
    const question = SHARED_MATH_QUESTIONS.find(item => item.id === 'shared-math-' + id);
    assert.ok(question, id);
    return question.options[question.correctIndex];
  };

  const charge = -2;
  const forceX = charge * (-4 * 2);
  const forceZ = charge * (3 * 2);
  assert.equal(3 * forceX + 4 * forceZ, 0);
  assert.equal(key('a-02'), '$\\mathbf F=(' + forceX + ',0,' + forceZ + ')$, with zero instantaneous power');
  const openFluxOverPi = (1 + 1 + 1) * 2 - (-1);
  assert.equal(key('a-09'), '$' + openFluxOverPi + '\\pi$');
  const ringCirculationOverPi = 2 * (2 ** 4 - 1 ** 4);
  assert.equal(key('b-09'), '$' + ringCirculationOverPi + '\\pi$');

  const [x, y] = [1, 1];
  const gradient = [2 * x + y, x, 2];
  const projection = (direction: number[]) => gradient.reduce((sum, value, i) => sum + value * direction[i], 0);
  assert.deepEqual([[1, 0, -1], [0, 1, -1]].map(projection), [1, -1]);
  assert.equal(key('b-06'), '$\\mathbf a$ gives an increase, and $\\mathbf b$ gives a decrease.');

  const aInput = [2, 1, 3];
  assert.deepEqual([aInput[0], 2 * aInput[0] + aInput[1], 2 * aInput[1] + aInput[2], 2 * aInput[2]], [2, 5, 5, 6]);
  assert.equal(key('a-14'), 'The observed samples are consistent with $h=(' + aInput.join(',') + ')$.');
  const pulse = [1, 1, 1];
  const cascade = Array.from({ length: 5 }, (_, n) => (pulse[n] ?? 0) - (pulse[n - 2] ?? 0));
  assert.equal(key('b-14'), '$(' + cascade.join(',') + ')$');
  const trace = [1, 1, 0, -2, -2];
  const correlations = trace.map((sample, i) => sample + (trace[i + 1] ?? 0));
  const lag = correlations.reduce((max, value, i) => Math.abs(value) > Math.abs(correlations[max]) ? i : max, 0);
  assert.equal(key('a-17'), '$\\ell=' + lag + '$, correlation $' + correlations[lag] + '$');

  const sampleRatio = 4.5 / 3;
  assert.equal(3 / (2 - sampleRatio), 6);
  assert.equal(key('a-21'), '$6,\\ 1/\\ln2$');
  const overshootA = Math.exp(-Math.PI * 0.6 / Math.sqrt(1 - 0.6 ** 2));
  const overshootB = Math.exp(-Math.PI * 0.5 / Math.sqrt(1 - 0.5 ** 2));
  assert.ok(overshootA < 0.1 && 4 / 3 < 1.4 && overshootB > 0.1);
  assert.equal(key('b-21'), 'Only model A');
  assert.equal((3 + 2) / (1 + 3 / 4), 20 / 7);
  assert.equal(key('a-24'), '$20/7$');
  const inner = 3 / (1 + 3 / 3);
  assert.equal(2 * inner / (1 + inner), 6 / 5);
  assert.equal(key('b-24'), '$6/5$');
  assert.ok(Math.abs(6 / (1 - (-1 / 2 - 3 / 10)) - 10 / 3) < 1e-12);
  assert.equal(key('b-25'), '$10/3$');
});
