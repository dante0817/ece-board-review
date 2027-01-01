import assert from 'node:assert/strict';
import test from 'node:test';
import katex from 'katex';
import { MOCK_EXAM_QUESTIONS, ALGEBRA_REFERENCE_ASSESSMENT_QUESTIONS } from '../src/data/mockExamQuestions';
import { OFFICIAL_TOS_COURSES } from '../src/data/officialTos';
import { HELD_OUT_FORM_2_REVISION, MATH_TOS_HELD_OUT_MOCK_ID, MATH_TOS_HELD_OUT_FORM_2_ID } from '../src/domain/exam/mathTosPracticePolicy';
import { AVAILABLE_MATH_ENTRIES } from '../src/features/mathematics/mathCatalog';
import { MATH_MODULE_PRACTICE, resolveLibraryQuestion } from '../src/features/mathematics/mathModulePractice';
import { loadActiveMathMock, loadMathMockRevision } from '../src/features/mathematics/mathMockRevisionLoader';
import { SHARED_MATH_BLUEPRINT, SHARED_MATH_LEVELS, SHARED_MATH_TRACKS, isSharedMathTrack, type SharedMathTrack } from '../src/features/shared-math/sharedMathBlueprint';
import { SHARED_MATH_LESSONS, SHARED_MATH_LESSON_SPECS } from '../src/features/shared-math/sharedMathContent';
import { SHARED_MATH_FORMULA_VARIABLES } from '../src/features/shared-math/sharedMathFormulaVariables';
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

function checkPracticeMirrors(track: SharedMathTrack) {
  const { title, items } = SHARED_MATH_TRACKS[track];
  const competencies = SHARED_MATH_BLUEPRINT.filter(row => row.track === track).map(row => row.id);
  const questions = SHARED_MATH_QUESTIONS.filter(question => competencies.includes(question.competency));
  const catalog = new Map(MATH_MODULE_PRACTICE.filter(question => question.group === title)
    .map(question => [question.legacyId, question]));
  assert.equal(questions.length, 2 * items);
  assert.equal(catalog.size, questions.length);
  for (const question of questions) {
    const library = catalog.get(question.id);
    assert.ok(library, question.id);
    assert.equal(library.prompt, question.prompt, question.id);
    assert.deepEqual(library.options.map(option => option.text), question.options, question.id);
    assert.equal(library.correctOptionId, String(question.correctIndex), question.id);
    assert.equal(library.explanation, question.work.join('\n'), question.id);
  }
  return catalog;
}

test('Electromagnetic Mathematics practice mirrors the library and resolves prior revisions', () => {
  const catalog = checkPracticeMirrors('electromagnetic-math');

  for (const [id, revision] of [
    ['shared-math-a-03', 'p0gqzq'], ['shared-math-a-04', '100r3ap'],
    ['shared-math-a-06', 'g5bw1h'], ['shared-math-a-08', '1cg0689'],
  ]) {
    const current = catalog.get(id)!;
    const prior = resolveLibraryQuestion(current.key, revision);
    assert.ok(prior, `${id} must be available at ${revision}`);
    assert.equal(prior.revision, revision);
    assert.notEqual(prior.revision, current.revision);
    assert.equal(prior.correctOptionId, current.correctOptionId);
  }

  const probe = catalog.get('shared-math-a-03')!;
  assert.match(probe.prompt, /product-rule terms/);
  assert.ok(probe.prompt.includes("\\mathbf E'(2)\\cdot\\mathbf r(2)"));
  assert.ok(probe.prompt.includes("\\mathbf E(2)\\cdot\\mathbf r'(2)"));
  assert.match(probe.explanation, /derivative of the field measured along the path.*spatial variation/);
  const t = 2;
  const fieldTerm = (2 * t) * t + 3;
  const positionTerm = t ** 2;
  assert.equal(probe.options.find(option => option.id === probe.correctOptionId)?.text,
    `$${fieldTerm}$ and $${positionTerm}$`);
  assert.match(catalog.get('shared-math-a-04')!.prompt, /net outward flux.*enclosed volume/);
  assert.match(catalog.get('shared-math-a-06')!.prompt, /∇·F = 0.*throughout/);
  assert.match(catalog.get('shared-math-a-08')!.prompt, /orientable surfaces/);
});

test('the active Mathematics mocks deliver the reviewed Electromagnetics items', async () => {
  const [form1, form2] = await Promise.all([
    loadActiveMathMock(MATH_TOS_HELD_OUT_MOCK_ID), loadActiveMathMock(MATH_TOS_HELD_OUT_FORM_2_ID),
  ]);
  for (const form of [form1, form2]) {
    assert.equal(form.length, 100);
    assert.equal(form.filter(question => question.tosCompetency.startsWith('6.')).length, 9);
  }
  const volume = form2.find(question => /^math-mock-holdout-b-076(?:-r\d+)?$/.test(question.id));
  const circulation = form2.find(question => /^math-mock-holdout-b-082(?:-r\d+)?$/.test(question.id));
  assert.ok(volume?.explanation);
  assert.ok(circulation?.explanation);
  assert.match(volume.explanation, /absolute value.*nonnegative/);
  assert.match(circulation.explanation, /outer boundary counterclockwise.*each hole clockwise/);
});

test('Signal Processing practice mirrors the library and resolves the audited revisions', () => {
  const catalog = checkPracticeMirrors('signal-processing-math');
  const peak = catalog.get('shared-math-a-17')!;
  const advance = catalog.get('shared-math-b-13')!;
  for (const [question, revision] of [[peak, '18titcu'], [advance, 'sme3m8']] as const) {
    const prior = resolveLibraryQuestion(question.key, revision);
    assert.equal(prior?.revision, revision);
    assert.notEqual(question.revision, revision);
  }
  assert.match(peak.prompt, /Both sequences are zero at all other indices/);
  const trace = [1, 1, 0, -2, -2];
  const correlations = Array.from({ length: trace.length + 1 }, (_, i) => ({
    lag: i - 1, value: (trace[i - 1] ?? 0) + (trace[i] ?? 0),
  }));
  const maximum = Math.max(...correlations.map(({ value }) => Math.abs(value)));
  const winners = correlations.filter(({ value }) => Math.abs(value) === maximum);
  assert.deepEqual(winners, [{ lag: 3, value: -4 }]);
  assert.equal(peak.options.find(option => option.id === peak.correctOptionId)?.text, 'Lag 3, correlation −4');
  assert.match(advance.prompt, /maps \$x\[n\]\$ to \$y\[n\]\$.*\$x\[n\+3\]\$/);
  assert.equal(advance.options.find(option => option.id === advance.correctOptionId)?.text, 'It becomes $y[n+3]$.');
});

test('the active Mathematics mocks each deliver eight Signal Processing items', async () => {
  const [form1, form2, originalAuditForm2] = await Promise.all([
    loadActiveMathMock(MATH_TOS_HELD_OUT_MOCK_ID), loadActiveMathMock(MATH_TOS_HELD_OUT_FORM_2_ID),
    loadMathMockRevision(HELD_OUT_FORM_2_REVISION),
  ]);
  const signalItems = [form1, form2, originalAuditForm2].map(form => {
    assert.equal(form.length, 100);
    const questions = form.filter(question => question.tosCompetency.startsWith('7.'));
    assert.equal(questions.length, 8);
    return questions;
  });
  assert.deepEqual(signalItems[1], signalItems[2]);
});

test('the annular inverse uses each pole radius as the corresponding ROC boundary', () => {
  const lesson = SHARED_MATH_LESSON_SPECS.find(spec => spec.id === 'shared-math-z-transforms');
  const example = lesson?.examples.find(entry => entry.title === 'Invert with an annular region');
  assert.ok(example);
  assert.match(example.steps[0], /1\/4.*on the inner boundary.*\|z\|>1\/4.*right-sided/);
  assert.match(example.steps[1], /2.*on the outer boundary.*\|z\|<2.*left-sided/);
});

test('Control Systems practice mirrors the library and keeps the historical question revisions', () => {
  const catalog = checkPracticeMirrors('control-systems-math');
  const firstOrder = catalog.get('shared-math-a-20')!;
  const digital = catalog.get('shared-math-b-19')!;
  const oldFirstOrder = resolveLibraryQuestion(firstOrder.key, '1tss4qr');
  const oldDigital = resolveLibraryQuestion(digital.key, 'eehjtz');
  assert.equal(oldFirstOrder?.revision, '1tss4qr');
  assert.equal(oldDigital?.revision, 'eehjtz');
  assert.notEqual(oldDigital.revision, digital.revision);
  assert.deepEqual(oldDigital.options, digital.options);
  assert.equal(oldDigital.correctOptionId, digital.correctOptionId);
  assert.match(firstOrder.prompt, /nonzero output deviation.*0 < f < 1/);
  assert.match(digital.explanation, /At \$a=1\$, the stable pole.*remains\. At \$a=0\.8\$, the factors cancel/);

  const transfer = (a: number, z: number) => (1 - a / z) / (1 - 0.8 / z);
  assert.equal(transfer(1, 1), 0);
  assert.equal(transfer(0.8, 1), 1);
  assert.equal(transfer(1, -1), 10 / 9);
  assert.equal(digital.options.find(option => option.id === digital.correctOptionId)?.text, '$a=1$ and gain $10/9$');
});

test('Control Systems formula guidance specifies the return sign and initial conditions', () => {
  const blocks = SHARED_MATH_LESSON_SPECS.find(lesson => lesson.id === 'shared-math-block-and-signal-flow');
  const transient = SHARED_MATH_LESSON_SPECS.find(lesson => lesson.id === 'shared-math-transient-response');
  assert.match(blocks?.formulas[0].description ?? '', /algebraic sign of H.*summing junction/);
  const returnNotes = SHARED_MATH_FORMULA_VARIABLES['shared-math-block-and-signal-flow-formula-1'];
  assert.match(returnNotes, /signed feedback transfer.*r − Hy.*r \+ Hy/);
  assert.equal(2 / (1 + 2 * (-1 / 4)), 4);
  assert.match(transient?.formulas[1].description ?? '', /step response from rest/);
  assert.match(SHARED_MATH_FORMULA_VARIABLES['shared-math-transient-response-formula-2'], /step response from rest/);
  const workedPeak = transient?.examples.find(example => example.title === 'Damping and peak from a model');
  assert.match(workedPeak?.problem ?? '', /starts at rest/);
});

test('the active Mathematics mocks each deliver eight Control Systems items', async () => {
  const [form1, form2, auditedForm2] = await Promise.all([
    loadActiveMathMock(MATH_TOS_HELD_OUT_MOCK_ID), loadActiveMathMock(MATH_TOS_HELD_OUT_FORM_2_ID),
    loadMathMockRevision(HELD_OUT_FORM_2_REVISION),
  ]);
  for (const form of [form1, form2, auditedForm2]) {
    assert.equal(form.length, 100);
    assert.equal(form.filter(question => question.tosCompetency.startsWith('8.')).length, 8);
  }
  assert.ok(auditedForm2.some(question => question.id === 'math-mock-holdout-b-093'));
  const active = form2.find(question => /^math-mock-holdout-b-093-r\d+$/.test(question.id));
  assert.ok(active);
  assert.match(active.question, /proper rational transfer function/);
  assert.match(active.explanation, /direct feedthrough.*constant multiple of the bounded input/);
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
  const correlations = [-1, 0, 1, 2, 3, 4].map(lag => ({
    lag, value: (trace[lag] ?? 0) + (trace[lag + 1] ?? 0),
  }));
  const largest = correlations.reduce((max, entry) => Math.abs(entry.value) > Math.abs(max.value) ? entry : max);
  assert.equal(key('a-17'), ('Lag ' + largest.lag + ', correlation ' + largest.value).replace('-', '−'));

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
