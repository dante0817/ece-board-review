import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import katex from 'katex';
import ts from 'typescript';
import { orderedChoices } from '../src/domain/assessment/optionOrder';
import { ALGEBRA_REFERENCE_ASSESSMENT_QUESTIONS, MOCK_EXAM_QUESTIONS } from '../src/data/mockExamQuestions';
import { classifyEvidence } from '../src/domain/assessment/evidence';
import { HELD_OUT_REVISION, HELD_OUT_FORM_2_REVISION, ORIGINAL_FORM_2_REVISION, allowsMathRecord, verifyHeldOutForm, MATH_TOS_HELD_OUT_MOCK_ID, MATH_TOS_HELD_OUT_FORM_2_ID, canSaveTimedPractice, isHeldOutMathMockId, getHeldOutRevision } from '../src/domain/exam/mathTosPracticePolicy';
import {
  MATH_TOS_PRACTICE_COURSES, MATH_TOS_PRACTICE_MINUTES,
  buildMathTosPracticeForm, buildMixedTosStudyPool,
} from '../src/features/mathematics/coreMathPractice';
import { buildHeldOutMathMock } from '../src/features/mathematics/mathHeldOutMock';
import { buildHeldOutMathMockForm2 } from '../src/features/mathematics/mathHeldOutMockForm2';
import { loadActiveMathMock } from '../src/features/mathematics/mathMockRevisionLoader';
import { MathMockItemTimer } from '../src/domain/exam/mathMockItemTiming';
import { clearMathMockInProgress, initializeMathMockDraftStorage, readMathMockInProgress, storeMathMockInProgress } from '../src/domain/exam/mathMockInProgress';
import { mathMockReviewLesson } from '../src/features/mathematics/mathModulePractice';
import {
  decodeMathMockReport, encodeMathMockReport, flagMathMockItems, getMathMockChoiceCounts,
  mathMockAttemptsFromHistory, mergeMathMockAttempts,
  summarizeMathMockAttempts, type MathMockReportedAttempt,
} from '../src/domain/exam/mathMockItemAnalysis';
import { loadMathMockReviewQuestion } from '../src/features/mathematics/mathMockQuestionReview';
import {
  MATH_MOCK_REVIEW_STORAGE_KEY, readMathMockReviewDecisions, updateMathMockReviewDecision,
  type MathMockReviewDecision,
} from '../src/domain/exam/mathMockReviewDecisions';
import { exportLearnerArchive, restoreLearnerArchive, type StoreLike } from '../src/utils/learnerBackup';
import {
  attachReplacementReview, blindReplacementPacket, MATH_MOCK_DRAFT_STORAGE_KEY, newReplacementDraft,
  readMathMockReplacementDrafts, replacementHandoff, replacementReviewPasses, verifyReplacementHandoff,
} from '../src/domain/exam/mathMockReplacementDrafts';
import type { TestRecord } from '../src/types';

const mock = await buildHeldOutMathMock();
const form2 = await buildHeldOutMathMockForm2();
const activeFirst = await loadActiveMathMock(MATH_TOS_HELD_OUT_MOCK_ID);
const activeSecond = await loadActiveMathMock(MATH_TOS_HELD_OUT_FORM_2_ID);
const legacy = [...MOCK_EXAM_QUESTIONS, ...ALGEBRA_REFERENCE_ASSESSMENT_QUESTIONS];
const normal = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

test('every current held-out competency leads to a Mathematics lesson', () => {
  for (const question of [...activeFirst, ...activeSecond]) {
    assert.ok(mathMockReviewLesson(question.topicId), question.topicId);
  }
  assert.equal(mathMockReviewLesson('8.1')?.id, 'shared-math-poles-zeros');
});

test('mobile mock draft storage commits a submission before locking its answers', async () => {
  let raw: string | null = null;
  let fail = false;
  await initializeMathMockDraftStorage({
    read: async () => ({ value: raw }),
    write: async ({ value }) => {
      if (fail) throw new Error('Storage full');
      raw = value;
    },
    clear: async () => { raw = null; },
  });
  const item = form2[0];
  const draft = {
    scope: MATH_TOS_HELD_OUT_FORM_2_ID, revision: HELD_OUT_FORM_2_REVISION, attemptId: 'existing-mock',
    startedAt: 100, deadline: 900, questionIds: [item.id], currentIndex: 0,
    optionOrders: { [item.id]: item.options.map(option => option.id) },
    answers: { [item.id]: item.correctOptionId }, flaggedIds: [], viewedTimeMs: {},
  };
  assert.ok(await storeMathMockInProgress(draft, true));
  assert.ok(!await storeMathMockInProgress({ ...draft, attemptId: 'new-mock' }, true));
  const submitted = { ...draft, submittedAt: 400 };
  fail = true;
  assert.ok(!await storeMathMockInProgress(submitted));
  assert.deepEqual(readMathMockInProgress(), draft);
  fail = false;
  assert.deepEqual(await Promise.all([
    storeMathMockInProgress(submitted),
    storeMathMockInProgress({ ...draft, answers: {} }),
  ]), [true, false]);
  assert.deepEqual(readMathMockInProgress(), submitted);
  assert.ok(await clearMathMockInProgress('other-attempt'));
  assert.deepEqual(readMathMockInProgress(), submitted);
  assert.ok(await clearMathMockInProgress(draft.attemptId));
  assert.equal(readMathMockInProgress(), null);
});

function assertBlueprint(mock: typeof form2, requireMultiline = true) {
  assert.equal(mock.length, 100);
  assert.equal(MATH_TOS_PRACTICE_MINUTES, 240);
  assert.equal(new Set(mock.map(question => normal(question.question))).size, 100);
  assert.deepEqual(
    MATH_TOS_PRACTICE_COURSES.map(course => mock.filter(q => q.tosCourseId === course.id).length),
    [15, 15, 15, 15, 15, 9, 8, 8],
  );
  const expectedCells = [
    ['1100','0120','0021','0121','0021'],
    ['1100','0112','0111','1120','0020'],
    ['1140','0121','0041'],
    ['0020','0022','0021','0021','0021'],
    ['1100','0032','1100','0110','0022'],
    ['1002','1002','1101'],
    ['0101','1101','1101'],
    ['0101','0102','0102'],
  ];
  const levels = ['knowledge', 'comprehension', 'application', 'analysis'];
  assert.deepEqual(levels.map(level => mock.filter(q => q.cognitiveLevel === level).length), [11, 19, 40, 30]);
  assert.deepEqual(['Easy', 'Medium', 'Hard'].map(difficulty => mock.filter(q => q.difficulty === difficulty).length), [30, 40, 30]);
  expectedCells.forEach((course, courseIndex) => course.forEach((cell, topicIndex) => {
    const competency = (courseIndex + 1) + '.' + (topicIndex + 1);
    const questions = mock.filter(question => question.tosCompetency === competency);
    assert.equal(levels.map(level => questions.filter(q => q.cognitiveLevel === level).length).join(''), cell, competency);
  }));
  for (const question of mock) {
    assert.ok(isHeldOutMathMockId(question.id));
    assert.equal(question.scoredEligible, true);
    assert.equal(new Set(question.options.map(option => option.text.normalize('NFKC').trim())).size, 4, question.id);
    assert.ok(question.options.some(option => option.id === question.correctOptionId), question.id);
    assert.ok(question.explanation, question.id);
    for (const text of [question.question, question.explanation, ...question.options.map(o => o.text)]) {
      assert.equal(text.split('$').length % 2, 1, question.id);
      for (const match of text.matchAll(/\$([^$]+)\$/g)) {
        katex.renderToString(match[1], { throwOnError: true });
      }
    }
    if (requireMultiline && (question.cognitiveLevel === 'analysis' || question.cognitiveLevel === 'application')) {
      assert.ok(question.explanation.includes('\n'), question.id);
    }
  }
}

test('both held-out forms fill every PRC Mathematics topic and cognitive cell in four hours', () => {
  assertBlueprint(mock);
  assertBlueprint(form2);
  assertBlueprint(activeFirst, false);
  assertBlueprint(activeSecond, false);
  assert.equal(new Set([...activeFirst, ...activeSecond].map(q => normal(q.question))).size, 200);
  assert.equal(new Set([...mock, ...form2].map(q => normal(q.question))).size, 200);
  assert.equal(new Set([...mock, ...form2].map(q => q.id)).size, 200);
});

test('held-out prompts are absent from the authored lesson and practice corpus', () => {
  const heldOutPrompts = new Map([...mock, ...form2, ...activeFirst, ...activeSecond].map(question => [normal(question.question), question.id]));
  const matches: string[] = [];
  const inspect = (value: string, path: string) => {
    if (value.length < 30) return;
    const id = heldOutPrompts.get(normal(value));
    if (id) matches.push(id + ' also appears in ' + path);
  };
  const inspectJSON = (value: unknown, path: string): void => {
    if (typeof value === 'string') inspect(value, path);
    else if (value && typeof value === 'object') {
      for (const child of Object.values(value)) inspectJSON(child, path);
    }
  };
  const visit = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.name.endsWith('.json') && !['mathHeldOutMock.json', 'mathHeldOutMockForm2.json', 'mathMockReleasedBanks.json'].includes(entry.name)) {
        inspectJSON(JSON.parse(readFileSync(path, 'utf8')), path);
      } else if (/\.tsx?$/.test(entry.name)) {
        const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest);
        const scan = (node: ts.Node): void => {
          if (ts.isStringLiteralLike(node)) inspect(node.text, path);
          ts.forEachChild(node, scan);
        };
        scan(source);
      }
    }
  };
  visit('src/data');
  visit('src/features');
  visit('src/components');
  assert.deepEqual(matches, []);
});

test('held-out questions cannot enter other timed pools or unrelated assessment evidence', () => {
  const familiar = buildMathTosPracticeForm();
  const mixed = buildMixedTosStudyPool(legacy, familiar);
  const otherIds = new Set([...legacy, ...familiar, ...mixed.questions].map(q => q.id));
  assert.ok([...mock, ...form2].every(question => !otherIds.has(question.id)));
  assert.equal(canSaveTimedPractice(MATH_TOS_HELD_OUT_MOCK_ID, []), false);
  assert.equal(canSaveTimedPractice('all', mock), false);
  assert.equal(canSaveTimedPractice('all', legacy), true);
  for (const question of [...mock, ...form2]) {
    assert.equal(canSaveTimedPractice('all', [legacy[0], question]), false, question.id);
    const alteredRecord = {
      provenance: 'automatic', assessmentMode: 'strict', assistanceUsed: false,
      pausedSeconds: 0, selfAttested: true, questions: 1,
      itemResults: [{ questionId: question.id }],
    } as TestRecord;
    assert.equal(classifyEvidence(alteredRecord), 'study-practice', question.id);
  }
});

test('each held-out key selects the checked answer even after reordering choices', () => {
  // Internal editorial reference only. An answer change requires a fresh solution check.
  const answers: Record<number, string> = {
    1: 'The one-sided limits are finite and equal.',
    2: 'Continuous but not differentiable',
    3: 'The current is 0 A and the charge is 1 C.',
    4: '16π cm²/s',
    5: '6',
    6: '−12',
    7: '3.09833',
    8: 'q only, because q″ changes sign there',
    9: 'The velocity triples and the tangent direction stays fixed.',
    10: '−3/2 and √(13/2)',
    11: 'y=1−x, intersecting at (1,0)',
    12: 'y=x and y=−x',
    13: '1/3',
    14: '1',
    15: '(3/2,5/2)',
    16: 'F(b)−F(a)',
    17: 'Average power in watts',
    18: 'x²+4x+8=(x+2)²+4',
    19: '(e²+1)/4',
    20: '$\\int_0^\\pi e^u\\sin u\\,du=(e^\\pi+1)/2$',
    21: '−1/(x+1)² and ln(4/3)−1/6',
    22: 'It does not decide convergence.',
    23: '2',
    24: 'It converges to π.',
    25: '∫ₐᵇ√(1+[f′(x)]²) dx',
    26: 'Position x is weighted by the linear density λ(x).',
    27: '32/3 J net absorbed and 17/6 J returned',
    28: '224π/15',
    29: '1/12',
    30: '6',
    31: 'Both P and Q are continuous near x₀.',
    32: 'The division is invalid at zero, so any extension needs checking.',
    33: '8 ln 2−4',
    34: '27.5°C',
    35: '2√e',
    36: '27/16',
    37: 'Decay rate 2 and angular frequency 3',
    38: 'e',
    39: '1/4',
    40: 'Both fit the data, but only y₁ satisfies the ODE.',
    41: 'e⁻¹−e⁻³',
    42: '(s²−9)/(s²+9)²',
    43: '5+2e⁻³',
    44: '(e⁻ᵗ−e^(−4t))/3',
    45: 'a=10, initial slope 6',
    46: '2 Ω and 6∠0° A',
    47: '√3−1+i',
    48: 'n=3 and −7/16',
    49: '1 and 1/4',
    50: 'k=α/a with R proportional to J₀(kr)',
    51: 'All odd harmonics are eliminated and the second harmonic doubles.',
    52: 'e⁻ᵗ',
    53: '60+8/e',
    54: 'No. The modes require k=2 and k=1, respectively.',
    55: '(4,3)',
    56: '(3,1/2,5/2)',
    57: 'If b=6 there are infinitely many solutions. Otherwise there are none.',
    58: '32 J',
    59: 'x₁=2, which overshoots',
    60: '2.00 with bound 0.12',
    61: 'The proportion defective in the entire week’s output',
    62: 'Failures in the missing group would be counted as passes.',
    63: '4e⁻³',
    64: '0.6827',
    65: '1/3',
    66: 'About (0.49,3.51) mV, excluding zero',
    67: '2.5 units². The independence calculation underestimates it by a factor of two.',
    68: 'The probability of rejecting the null at that alternative',
    69: 'An effect-size estimate and interval in engineering units',
    70: 'It has potentially high leverage. Its influence needs checking.',
    71: 'x=0.75 and difference −5',
    72: '7',
    73: '2 and 18',
    74: 'AB, by adding the complementary fraction C=−AB',
    75: 'Block by day and randomly choose three days for A first, with B first on the rest.',
    76: 'The area of their parallelogram',
    77: 'Reject q. The outgoing direction must be (5,−8,−44)/45.',
    78: 'Speed increase 4 m/s² and radius 25/√13 m',
    79: '∇×(∇φ)',
    80: '(−3,−2,5/2)',
    81: '(3,1,0)/√10 and 2√10',
    82: '(∇×F)·n',
    83: 'Add a lid, compute the total closed flux, and subtract the lid flux with the closed surface’s outward normal.',
    84: '−24π',
    85: 'The ROC includes the entire unit circle.',
    86: 'h[0]=1, h[1]=−1, all other samples zero. ROC |z|>0.',
    87: 'Associativity of linear convolution',
    88: 'Zero, regardless of the input level',
    89: 'N=5 and y[N]=15/8',
    90: 'The inner product Σₙ x[n]y*[n]',
    91: '−2',
    92: 'Lags 1 and 3, with magnitude 1/3',
    93: '−1, since its mode decays more slowly',
    94: 'K=18, real part −11',
    95: 'Its first peak comes earlier with unchanged percent overshoot.',
    96: '−ln(4)/3 ± i·2π/3',
    97: 'At t=1/ω, y₁ leads by 1/e.',
    98: 'Set r=0 and retain the feedback path.',
    99: '1/2 and 1',
    100: '3 and 0.3',
  };
  assert.equal(Object.keys(answers).length, mock.length);
  for (const q of mock) {
    const expected = answers[Number(q.id.slice(-3))];
    const choices = orderedChoices(q.options, q.options.map(o => o.id).reverse());
    assert.deepEqual(choices.filter(o => o.text === expected).map(o => o.id), [q.correctOptionId], q.id);
  }
});

test('selected numerical answers also agree with recalculations', () => {
  const key = (number: number) => {
    const id = 'math-mock-holdout-' + String(number).padStart(3, '0');
    const question = mock.find(q => q.id === id);
    assert.ok(question, id);
    return question.options.find(option => option.id === question.correctOptionId)?.text;
  };

  const c = 10 * Math.sqrt(9) / (Math.sqrt(9) + Math.sqrt(4));
  assert.equal(key(5), String(c));
  assert.equal(key(7), (3 + 0.6 / 6 - 0.6 ** 2 / 216).toFixed(5));
  const washerOverPi = 8 * 2 ** 3 / 3 - 2 ** 5 / 5;
  assert.ok(Math.abs(washerOverPi - 224 / 15) < 1e-12);
  assert.equal(key(28), '224π/15');
  assert.equal(2 * 0.5 - 4 * 0.5 ** 2 + 2 * 0.5 ** 3, 0.25);
  assert.equal(key(39), '1/4');
  const [x, y, z] = [3, 1/2, 5/2];
  assert.deepEqual([2*x+y-z, x-y+z, y+z], [4, 5, 3]);
  const richardson = (4 * 2.03 - 2.12) / 3;
  const bound = (4 * 0.004 / 0.05 + 0.004 / 0.1) / 3;
  assert.equal(key(60), richardson.toFixed(2) + ' with bound ' + bound.toFixed(2));
  assert.equal(key(64), (2 * 0.841345 - 1).toFixed(4));
  const margin = 2.131 * Math.sqrt((2 * 4 ** 2 * (1 - 0.75)) / 16);
  assert.equal(key(66), 'About (' + (2 - margin).toFixed(2) + ',' + (2 + margin).toFixed(2) + ') mV, excluding zero');
  // Recompute the block design residuals directly from the observations.
  const data = [[2,4,6], [4,6,8], [6,8,7]];
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const grand = mean(data.flat());
  const row = data.map(mean);
  const col = data[0].map((_, j) => mean(data.map(r => r[j])));
  const treatmentSS = 3 * row.reduce((s, m) => s + (m - grand) ** 2, 0);
  const errorSS = data.flatMap((r, i) => r.map((v, j) => (v - row[i] - col[j] + grand) ** 2))
    .reduce((a, b) => a + b, 0);
  assert.ok(Math.abs((treatmentSS / 2) / (errorSS / 4) - Number(key(72))) < 1e-10);
  // Reflection preserves length, reverses the normal projection and changes no tangential component.
  const incident = [27, 36, 0];
  const reflected = [5, -8, -44];
  const dotNormal = ([a, b, c]: number[]) => a + 2*b + 2*c;
  assert.equal(Math.hypot(...reflected), 45);
  assert.equal(dotNormal(reflected), -dotNormal(incident));
  assert.deepEqual(incident.map((v, i) => v - reflected[i]), [22,44,44]);
  const ellipseAreaOverPi = 2 * 3;
  assert.equal(Number(key(84)?.replace('−', '-').replace('π', '')), -4 * ellipseAreaOverPi);
  const output = (n: number, end: number) => {
    let sum = 0;
    for (let k = 2; k <= Math.min(n, end); k++) sum += 0.5 ** (n - k);
    return sum;
  };
  // All N >= 7 give the same y[7].
  assert.deepEqual([2,3,4,5,6,7].filter(n => output(7, n) === 15 / 32), [5]);
  assert.equal(output(5, 5), 15 / 8);
  const samples = [1, 0, -1, 2];
  const correlation = samples.map((_, lag) => samples.reduce((s, v, i) => s + v * (samples[i - lag] ?? 0), 0));
  assert.deepEqual(correlation, [6,-2,-1,2]);
  for (const gain of [2, 18]) {
    const real = -(4 + gain) / 2;
    assert.equal(7 * gain - real ** 2, 5);
  }
  assert.equal(key(94), 'K=18, real part −11');
  assert.equal((6 + 3) / (7 + 3), 0.9);
  assert.equal((6 + 0.3) / 7, 0.9);
  assert.equal(key(100), '3 and 0.3');
});

test('only the complete verified form qualifies for scoring and history', async () => {
  const scope = MATH_TOS_HELD_OUT_MOCK_ID;
  assert.ok(canSaveTimedPractice(scope, [...activeFirst].reverse()));
  assert.equal(canSaveTimedPractice(scope, mock), getHeldOutRevision(scope) === HELD_OUT_REVISION);
  assert.ok(!canSaveTimedPractice(scope, mock.slice(1)));
  assert.ok(!canSaveTimedPractice(scope, [...mock.slice(1), mock[1]]));
  assert.ok(!canSaveTimedPractice(scope, [...mock.slice(1), buildMathTosPracticeForm()[0]]));
  assert.ok(!canSaveTimedPractice(scope, structuredClone(mock)));
  const changed = structuredClone(mock);
  changed[0].options[0].text += ' changed';
  assert.deepEqual(await verifyHeldOutForm(changed), []);
  const record = {
    subjectId: scope, questions: 100, provenance: 'automatic', curriculumVersion: HELD_OUT_REVISION,
    assessmentMode: 'strict', selfAttested: true, pausedSeconds: 0, assistanceUsed: false,
    itemResults: mock.map(q => ({questionId: q.id})),
  } as TestRecord;
  assert.ok(allowsMathRecord(record));
  assert.equal(classifyEvidence(record), 'strict-self-attested');
  assert.ok(!allowsMathRecord({...record, curriculumVersion: 'old'}));
  record.itemResults![0].questionId = buildMathTosPracticeForm()[0].id;
  assert.ok(!allowsMathRecord(record));
  assert.equal(classifyEvidence(record), 'study-practice');
});

test('Form 2 requires its own verified questions and history revision', async () => {
  const scope = MATH_TOS_HELD_OUT_FORM_2_ID;
  assert.ok(canSaveTimedPractice(scope, [...activeSecond].reverse()));
  assert.equal(canSaveTimedPractice(scope, form2), getHeldOutRevision(scope) === HELD_OUT_FORM_2_REVISION);
  assert.ok(canSaveTimedPractice(scope, form2, HELD_OUT_FORM_2_REVISION));
  assert.ok(!canSaveTimedPractice(scope, form2, ORIGINAL_FORM_2_REVISION));
  assert.ok(!canSaveTimedPractice(MATH_TOS_HELD_OUT_MOCK_ID, form2, HELD_OUT_FORM_2_REVISION));
  assert.ok(!canSaveTimedPractice(scope, structuredClone(form2), HELD_OUT_FORM_2_REVISION));
  assert.ok(!canSaveTimedPractice(scope, mock));
  assert.ok(!canSaveTimedPractice(MATH_TOS_HELD_OUT_MOCK_ID, form2));
  assert.ok(!canSaveTimedPractice(scope, [...form2.slice(1), mock[0]]));
  assert.ok(!canSaveTimedPractice(scope, [...form2.slice(1), buildMathTosPracticeForm()[0]]));
  assert.ok(!canSaveTimedPractice(scope, structuredClone(form2)));
  const altered = structuredClone(form2);
  altered[0].correctOptionId = altered[0].options.find(o => o.id !== altered[0].correctOptionId)!.id;
  assert.deepEqual(await verifyHeldOutForm(altered, scope), []);
  const record = {
    subjectId: scope, questions: 100, provenance: 'automatic', curriculumVersion: HELD_OUT_FORM_2_REVISION,
    assessmentMode: 'strict', selfAttested: true, pausedSeconds: 0, assistanceUsed: false,
    itemResults: form2.map(q => ({questionId: q.id})),
  } as TestRecord;
  assert.ok(allowsMathRecord(record));
  assert.equal(classifyEvidence(record), 'strict-self-attested');
  assert.ok(!allowsMathRecord({ ...record, subjectId: MATH_TOS_HELD_OUT_MOCK_ID }));
  assert.ok(!allowsMathRecord({ ...record, curriculumVersion: HELD_OUT_REVISION }));
  const replacements = form2.filter(q => q.id.endsWith('-r2'));
  assert.equal(replacements.length, 14);
  const originalItems = record.itemResults!.map(item => ({
    ...item,
    questionId: item.questionId.replace(/-r2$/, ''),
  }));
  assert.ok(allowsMathRecord({
    ...record, curriculumVersion: 'math-held-out-form-2-v1', itemResults: originalItems,
  }));
  assert.ok(!allowsMathRecord({ ...record, itemResults: originalItems }));
  assert.ok(!allowsMathRecord({ ...record, curriculumVersion: 'math-held-out-form-2-v1' }));
  record.itemResults![0].questionId = mock[0].id;
  assert.ok(!allowsMathRecord(record));
  assert.equal(classifyEvidence(record), 'study-practice');
});

test('item timing adds revisits, excludes hidden and confirmation time, and stops at the deadline', () => {
  const timer = new MathMockItemTimer(1000, 10000);
  timer.show('a', 1100);
  timer.show('b', 2600);
  timer.show(null, 2700); // background
  timer.show('a', 7700);
  timer.show(null, 8100); // confirmation dialog
  timer.show('b', 9100);
  timer.show('b', 9300); // same question after rerender
  timer.show('c', 12000); // navigation callback after timer expiration
  assert.equal(timer.viewedTime('a'), 1900);
  assert.equal(timer.viewedTime('b'), 1000);
  assert.equal(timer.viewedTime('c'), null);
});

test('item reports keep revisions and legacy timing distinct and deduplicate loaded attempts', () => {
  const record = (
    scope: string, revision: string, bank: typeof mock, historyId: string,
    originalIds = false, timed = true,
  ) => ({
    id: historyId, questions: 100, subjectId: scope, curriculumVersion: revision, provenance: 'automatic',
    itemResults: bank.map((q, index) => ({
      questionId: originalIds ? q.id.replace(/-r2$/, '') : q.id,
      topicId: q.tosCompetency,
      correctOptionId: q.correctOptionId,
      selectedOptionId: index === 0 ? q.correctOptionId : index === 1 ? q.options.find(o => o.id !== q.correctOptionId)!.id : null,
      viewedTimeMs: timed ? (index === 0 ? 1200 : index === 1 ? 200 : index === 2 ? 0 : null) : undefined,
    })),
  }) as TestRecord;
  const fromHistory = mathMockAttemptsFromHistory([
    record(MATH_TOS_HELD_OUT_MOCK_ID, HELD_OUT_REVISION, mock, 'first'),
    record(MATH_TOS_HELD_OUT_FORM_2_ID, 'math-held-out-form-2-v1', form2, 'original', true, false),
    record(MATH_TOS_HELD_OUT_FORM_2_ID, HELD_OUT_FORM_2_REVISION, form2, 'revised'),
    record(MATH_TOS_HELD_OUT_FORM_2_ID, HELD_OUT_FORM_2_REVISION, mock, 'wrong form'),
  ]);
  assert.equal(fromHistory.length, 3);
  const exported = encodeMathMockReport(fromHistory);
  assert.ok(!exported.includes('correctOptionId') && !exported.includes('selectedOptionId'));
  const decoded = decodeMathMockReport(exported);
  assert.equal(decoded[0].items[0].choiceId, mock[0].correctOptionId);
  assert.equal(decoded[0].items[2].choiceId, undefined);
  const merged = mergeMathMockAttempts(fromHistory, decoded);
  const rows = summarizeMathMockAttempts(merged);
  const first = rows.find(r => r.revision === HELD_OUT_REVISION)!;
  const original = rows.find(r => r.revision === ORIGINAL_FORM_2_REVISION)!;
  const revised = rows.find(r => r.revision === HELD_OUT_FORM_2_REVISION)!;
  assert.deepEqual([first.attemptCount, original.attemptCount, revised.attemptCount], [1, 1, 1]);
  assert.deepEqual([first.total.correct, first.total.answered, first.total.skipped], [1, 2, 98]);
  assert.deepEqual([first.total.timed, first.total.unopened, first.total.totalMs], [3, 97, 1400]);
  assert.deepEqual([original.total.timed, original.total.unopened, original.total.skipped], [0, 0, 98]);
  assert.equal(first.items.get(3)?.timed, 1); // opened and skipped, even with zero elapsed time
  assert.equal(original.items.get(7)?.questionId, 'math-mock-holdout-b-007');
  assert.equal(revised.items.get(7)?.questionId, 'math-mock-holdout-b-007-r2');
  decoded[2].items[6].questionId = 'math-mock-holdout-b-007';
  assert.throws(() => decodeMathMockReport(encodeMathMockReport(decoded)), /do not match the form/);
  decoded[0].items[0].viewedTimeMs = -20;
  assert.throws(() => decodeMathMockReport(encodeMathMockReport(decoded)), /Invalid item/);
});

test('flagged details resolve their own revision and reconcile known and unrecorded choices', async () => {
  const historicalId = 'math-mock-holdout-b-007';
  const revisedId = historicalId + '-r2';
  const oldRevision = 'math-held-out-form-2-v1';
  const oldQuestion = await loadMathMockReviewQuestion(oldRevision, historicalId);
  const newQuestion = await loadMathMockReviewQuestion(HELD_OUT_FORM_2_REVISION, revisedId);
  assert.ok(oldQuestion && newQuestion);
  assert.ok(oldQuestion.prompt.includes('ln(1+x)'));
  assert.equal(oldQuestion.choices.find(c => c.correct)?.text, '−1/2');
  assert.equal(newQuestion.choices.find(c => c.correct)?.text, '1/24');
  assert.equal(await loadMathMockReviewQuestion(oldRevision, revisedId), null);
  assert.equal(await loadMathMockReviewQuestion(HELD_OUT_FORM_2_REVISION, historicalId), null);
  assert.ok(await loadMathMockReviewQuestion(oldRevision, 'math-mock-holdout-b-001'));
  assert.ok(await loadMathMockReviewQuestion(HELD_OUT_REVISION, 'math-mock-holdout-001'));
  const distractor = newQuestion.choices.find(c => !c.correct);
  assert.ok(distractor?.id);
  const item = {
    questionId: revisedId, topicId: '1.3', answered: 6, correct: 2, skipped: 3,
    observed: 0, timed: 0, unopened: 0, totalMs: 0,
    incorrectChoices: { [distractor.id]: 3 },
  };
  const result = getMathMockChoiceCounts(item, newQuestion.choices);
  assert.equal(result.options.find(c => c.correct)?.count, 2);
  assert.equal(result.options.find(c => c.id === distractor.id)?.count, 3);
  assert.equal(result.unmatchedIncorrect, 1);
  const historical = getMathMockChoiceCounts({ ...item, questionId: historicalId }, oldQuestion.choices);
  assert.equal(historical.options.find(c => c.correct)?.count, 2);
  assert.equal(historical.unmatchedIncorrect, 4);
});

test('editorial decisions are separate by revision and do not authorize replacement scoring', async () => {
  const original: MathMockReviewDecision = {
    revision: 'math-held-out-form-2-v1', questionId: 'math-mock-holdout-b-001', topicId: '1.1',
    status: 'keep', notes: 'Retain the original wording.', updatedAt: '2026-12-27T12:00:00Z',
  };
  const revised: MathMockReviewDecision = {
    ...original, revision: HELD_OUT_FORM_2_REVISION, status: 'revise', notes: 'Try a stronger distractor.',
  };
  const decisions = updateMathMockReviewDecision(updateMathMockReviewDecision([], original), revised);
  const updated = updateMathMockReviewDecision(decisions, { ...revised, notes: 'Check the new distractor independently.' });
  assert.equal(updated.length, 2);
  assert.deepEqual(updated[0], original);
  assert.equal(updated[1].notes, 'Check the new distractor independently.');
  assert.throws(() => updateMathMockReviewDecision([], { ...revised, questionId: 'math-mock-holdout-b-007' }));
  assert.throws(() => readMathMockReviewDecisions(JSON.stringify([{ ...revised, status: 'approved' }])));

  const replacement = structuredClone(form2);
  const item = replacement.find(q => q.id === revised.questionId)!;
  item.options.find(option => option.id !== item.correctOptionId)!.text += ' Unverified revision.';
  assert.equal(canSaveTimedPractice(MATH_TOS_HELD_OUT_FORM_2_ID, replacement), false);
  assert.deepEqual(await verifyHeldOutForm(replacement, MATH_TOS_HELD_OUT_FORM_2_ID), []);
  assert.equal(canSaveTimedPractice(MATH_TOS_HELD_OUT_FORM_2_ID, activeSecond), true);
});

test('review notes round-trip through learner backups and earlier backups preserve local decisions', () => {
  const entry: MathMockReviewDecision = {
    revision: HELD_OUT_REVISION, questionId: 'math-mock-holdout-001', topicId: '1.1',
    status: 'reviewed', notes: 'Review complete. Decision pending.', updatedAt: '2026-12-27T12:00:00Z',
  };
  const draft = newReplacementDraft(entry, { prompt: 'Incomplete test draft.', choices: ['', '', '', ''], correctIndex: -1, explanation: '' });
  const draftData = JSON.stringify([draft]);
  const data = new Map([[MATH_MOCK_REVIEW_STORAGE_KEY, JSON.stringify([entry])], [MATH_MOCK_DRAFT_STORAGE_KEY, draftData]]);
  const store: StoreLike = {
    get length() { return data.size; },
    key: i => [...data.keys()][i] ?? null,
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => { data.set(key, value); },
    removeItem: key => { data.delete(key); },
  };
  const backup = exportLearnerArchive(store);
  assert.deepEqual(readMathMockReviewDecisions(backup.data[MATH_MOCK_REVIEW_STORAGE_KEY]), [entry]);
  assert.equal(backup.data[MATH_MOCK_DRAFT_STORAGE_KEY], draftData);
  restoreLearnerArchive(store, { ...backup, data: {} });
  assert.deepEqual(readMathMockReviewDecisions(store.getItem(MATH_MOCK_REVIEW_STORAGE_KEY)), [entry]);
  assert.equal(store.getItem(MATH_MOCK_DRAFT_STORAGE_KEY), draftData);
  data.delete(MATH_MOCK_REVIEW_STORAGE_KEY);
  data.delete(MATH_MOCK_DRAFT_STORAGE_KEY);
  restoreLearnerArchive(store, backup);
  assert.deepEqual(readMathMockReviewDecisions(store.getItem(MATH_MOCK_REVIEW_STORAGE_KEY)), [entry]);
  assert.deepEqual(readMathMockReplacementDrafts(store.getItem(MATH_MOCK_DRAFT_STORAGE_KEY)), [draft]);
});

test('the independent fixture report authorizes only its own handoff and never scores the draft', async () => {
  const source = { revision: HELD_OUT_REVISION, questionId: 'math-mock-holdout-027' };
  const content = {
    prompt: 'A pump moves liquid at rate q(t)=6t−3t² liters per second over 0≤t≤3 seconds, where positive rate is flow into the tank. How much liquid does the pump move out of the tank during the interval?',
    choices: ['5 L', '4 L', '0 L', '9 L'],
    correctIndex: 1,
    explanation: 'The rate is negative after t=2. Integrate 3t²−6t from 2 to 3 to obtain 4 L.',
  };
  const draft = {
    ...newReplacementDraft(source, content),
    packetId: '860cb439-dd2b-44ba-a965-a9cca05b960c',
    choiceOrder: [1, 0, 2, 3],
  };
  const report = {
    format: 'bsece-math-replacement-review-v1',
    packetId: draft.packetId,
    reviewer: 'replacement_blind_fixture',
    verdict: 'pass',
    selectedChoice: 'A',
    findings: 'Factor q(t) as 3t(2-t). The rate is negative only for 2 < t <= 3, so that is the interval of outflow. Integrating the outward rate, -q(t), from 2 to 3 gives [t^3 - 3t^2] evaluated at 2 and 3, or 0 - (-4) = 4 L. The sign convention and the request for outflow make A the unique answer.',
    packetFingerprint: '61de9b7aace4e2b75d69a6af1e365877ed56e14d9c7e6025b3bfd2698eca6081',
  };
  const packet = blindReplacementPacket(draft);
  assert.equal(packet.choices[0].text, '4 L');
  assert.ok(!JSON.stringify(packet).includes(content.explanation));
  assert.deepEqual(Object.keys(packet), ['format', 'packetId', 'prompt', 'choices', 'instructions']);
  await assert.rejects(replacementHandoff(draft), /review/);
  const checked = await attachReplacementReview(draft, report);
  assert.ok(replacementReviewPasses(checked));
  const handoff = await replacementHandoff(checked);
  assert.deepEqual((await verifyReplacementHandoff(handoff)).original, source);
  assert.equal(canSaveTimedPractice('all', [{ ...handoff.candidate, id: source.questionId }]), false);
  const edited = newReplacementDraft(source, { ...content, explanation: 'Edited reasoning.' });
  await assert.rejects(attachReplacementReview(edited, report), /earlier edit/);
  await assert.rejects(attachReplacementReview({ ...draft, prompt: 'Changed wording.' }, report), /differ/);
  const mismatch = await attachReplacementReview(draft, { ...report, selectedChoice: 'B' });
  await assert.rejects(replacementHandoff(mismatch), /review/);
  await assert.rejects(verifyReplacementHandoff({ ...handoff, candidate: { ...handoff.candidate, scoredEligible: true } }));
});

test('review flags use the appropriate sample per metric and keep replaced slots in their revisions', () => {
  const attempts: MathMockReportedAttempt[] = [];
  for (let n = 0; n < 16; n++) {
    if (n < 9) attempts.push({
      attemptId: String(n), scope: MATH_TOS_HELD_OUT_MOCK_ID, revision: HELD_OUT_REVISION,
      items: mock.map(q => ({
        questionId: q.id, topicId: q.tosCompetency, outcome: 'incorrect', viewedTimeMs: 200000,
      })),
    });
    attempts.push({
      attemptId: String(n), scope: MATH_TOS_HELD_OUT_FORM_2_ID, revision: 'math-held-out-form-2-v1',
      items: form2.map(q => ({
        questionId: q.id.replace(/-r2$/, ''), topicId: q.tosCompetency,
        outcome: q.id.endsWith('-007-r2') && n >= 12 ? 'skipped' : 'correct',
      })),
    }, {
      attemptId: String(n), scope: MATH_TOS_HELD_OUT_FORM_2_ID, revision: HELD_OUT_FORM_2_REVISION,
      items: form2.map(q => {
        const base = { questionId: q.id, topicId: q.tosCompetency };
        if (q.id.endsWith('-007-r2')) return {
          ...base, outcome: n < 5 ? 'correct' : n < 12 ? 'incorrect' : 'skipped',
          viewedTimeMs: n < 10 ? 190000 : undefined,
        };
        if (q.id.endsWith('-008')) return {
          ...base, outcome: n < 8 ? 'correct' : 'incorrect', viewedTimeMs: 180000,
        };
        return { ...base, outcome: 'correct' };
      }),
    });
  }
  const rows = summarizeMathMockAttempts(attempts);
  const first = rows.find(r => r.revision === HELD_OUT_REVISION)!;
  const original = rows.find(r => r.revision === ORIGINAL_FORM_2_REVISION)!;
  const revised = rows.find(r => r.revision === HELD_OUT_FORM_2_REVISION)!;
  assert.deepEqual(flagMathMockItems(first.items), []);
  const [oldFlag, ...otherOld] = flagMathMockItems(original.items);
  assert.equal(otherOld.length, 0);
  assert.equal(oldFlag.item.questionId, 'math-mock-holdout-b-007');
  assert.equal(oldFlag.skipRate, 25);
  assert.deepEqual([oldFlag.lowAccuracy, oldFlag.longTime, oldFlag.highSkip], [false, false, true]);
  const [newFlag, ...otherNew] = flagMathMockItems(revised.items);
  assert.equal(otherNew.length, 0); // Exactly 50% accuracy and 180 seconds do not trigger flags.
  assert.equal(newFlag.item.questionId, 'math-mock-holdout-b-007-r2');
  assert.deepEqual([newFlag.item.answered, newFlag.item.timed, newFlag.delivered], [12, 10, 16]);
  assert.deepEqual([newFlag.lowAccuracy, newFlag.longTime, newFlag.highSkip], [true, true, true]);
});
