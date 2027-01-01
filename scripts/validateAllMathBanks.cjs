// npm run validate:math:banks
// This is a structural, scoring and rotation audit. Subject-specific suites check the mathematics.
require('tsx/cjs');
const assert = require('node:assert/strict');
const algebra = require('./validateAlgebraBanks.cjs');
const { normalize, checkPrompt, prompts } = algebra;
const { withRevision } = require('../src/domain/practice/catalog.ts');
const { buildOptionOrders, buildIndexedOrders, hasPositionSensitiveLanguage, orderedChoices } =
  require('../src/domain/assessment/optionOrder.ts');
const { gradeResponses } = require('../src/domain/assessment/grading.ts');
const tri = require('../src/features/trigonometry/assessment.ts');
const skill = require('../src/features/mathematics/mathSkillChecks.ts');
const { mathTimedExamScopes } = require('../src/features/mathematics/mathExamCenterLaunch.ts');
const { standaloneMathPracticeSets } = require('../src/features/mathematics/mathStandalonePractice.ts');
const { FULL_PRACTICE_CATALOG, resolveLibraryQuestion } = require('../src/features/mathematics/mathModulePractice.ts');

const skills = [...skill.MATH_LESSON_SKILLS, ...skill.MATH_MODULE_SKILLS];
const trig = tri.trigonometryCheckBank.questions;
const library = FULL_PRACTICE_CATALOG.filter(q => ['math-module', 'trigonometry-pilot'].includes(q.bankId));
const families = new Map();
const seen = new Set();
let attempts = 0;
let graded = 0;

function verifyText(id, prompt, explanation, options) {
  checkPrompt(id, prompt);
  assert(explanation?.trim(), id);
  assert(options.every(o => o.trim() && !/\bNaN\b/.test(o)), id);
  assert.equal(options.length, 4, id);
  assert.equal(new Set(options.map(normalize)).size, 4, id);
  assert(!hasPositionSensitiveLanguage(prompt, explanation, ...options), id);
  // Compare exact decimal/fraction coefficients, retaining the unit and any factor of π.
  const scalars = options.map(text => {
    const match = normalize(text).match(/^(-?\d*\.?\d*)(π?)(?:\/(\d+))?(°|rad|cm|m|m²|cm²|m³|cm³|s|hz|v|a|Ω)?$/u);
    if (!match || (!match[1] && !match[2])) return text;
    const value = Number(match[1] === '-' ? -1 : match[1] || 1) / Number(match[3] ?? 1);
    return value.toPrecision(12) + match[2] + (match[4] ?? '');
  });
  assert.equal(new Set(scalars).size, 4, id);
}

function check(items, orders) {
  for (const item of items) {
    const id = item.questionId;
    assert(!seen.has(id), id);
    seen.add(id);
    const choices = orderedChoices(item.options, orders[id]);
    assert.equal(choices.filter(o => o.id === item.correctOptionId).length, 1, id);
    for (const option of choices) {
      const result = gradeResponses([item], { [id]: option.id }, orders);
      assert.equal(result.grade.correct, Number(option.id === item.correctOptionId), id);
      graded++;
    }
  }
}

for (const q of [...trig, ...skills.flatMap(s => s.questions)]) {
  verifyText(q.id, q.prompt, q.explanation, q.options);
  assert(q.options[q.correctIndex], q.id);
  if (!families.has(q.familyId)) families.set(q.familyId, []);
  families.get(q.familyId).push(normalize(q.options[q.correctIndex]));
}
assert.equal(families.size, 1716);
for (const [id, keys] of families) {
  assert.equal(keys.length, 2, id);
  assert.notEqual(keys[0], keys[1], id);
  assert(!['3,5', '11,13'].includes(keys.join(',')), id);
}

// Start the initial and delayed rounds through the production readiness gates.
const dt = day => new Date(Date.UTC(2026, 0, day + 1));
const topics = new Set(trig.map(q => q.topicId));
for (const s of [...skills, ...topics]) {
  const records = [];
  const isTrig = typeof s === 'string';
  function start(day) {
    if (!isTrig) return skill.startMathSkillCheck(s, records, dt(day));
    const qs = tri.trigonometryCheck(s, records, dt(day)).questions;
    return qs.length ? tri.startTrigonometryCheck(qs, dt(day).toISOString()) : null;
  }
  for (let day = 0; day < 2; day++) {
    const t = start(day);
    assert(t, String(s.topicId ?? s));
    assert.equal(t.items.length, 3);
    attempts++;
    check(t.items, t.optionOrders);
    const answers = Object.fromEntries(t.items.map(item => [item.questionId, item.correctOptionId]));
    const date = dt(day).toISOString().slice(0, 10);
    const rec = isTrig ? tri.gradeTrigonometryCheck(t, answers, 'test', date, dt(day))
      : skill.finishMathSkillCheck(t, answers, date, dt(day));
    assert.equal(rec.correct, 3);
    records.push({ ...rec, id: 'r' + day, scorePercent: 100 });
    assert(!start(day));
  }
  assert(!start(2));
}
assert.equal(attempts, 1144);
assert.equal(seen.size, 3432);

assert.equal(Object.keys(mathTimedExamScopes).length, 12);
for (const id of Object.values(mathTimedExamScopes)) {
  const sets = standaloneMathPracticeSets(id);
  assert.equal(sets.length, 2);
  for (const { questions } of sets) {
    assert.equal(questions.length, 10);
    for (const q of questions) {
      verifyText(q.id, q.question, q.explanation, q.options.map(o => o.text));
      assert(!hasPositionSensitiveLanguage(q.boardTip), q.id);
    }
    check(questions.map(q => ({ ...q, questionId: q.id })), buildOptionOrders(questions));
  }
}

assert.equal(library.length, 1713);
for (const q of library) {
  verifyText(q.key, q.prompt + (q.equation ?? ''), q.explanation, q.options.map(o => o.text));
  assert.equal(resolveLibraryQuestion(q.key, q.revision), q);
}
const items = library.map(q => ({ ...q, id: q.key, questionId: q.key }));
check(items, buildOptionOrders(items));
const indexed = items.map(q => ({ ...q, options: q.options.map(o => o.text) }));
const panelOrders = buildIndexedOrders(indexed);
for (const q of indexed) {
  const order = panelOrders[q.id];
  assert.deepEqual([...order].sort(), [0, 1, 2, 3]);
  assert.equal(order.filter(i => String(i) === q.correctOptionId).length, 1);
}

// Exercise the two readers covered by the versioned geometry source baselines.
const plane = require('../src/features/plane-geometry/planeGeometryContent.ts');
const solid = require('../src/features/solid-mensuration/solidMensurationContent.ts');
for (const [reader, count, formulaCount] of [
  [plane.PLANE_READER_LESSONS, 35, 42], [solid.SOLID_READER_LESSONS, 43, 80],
]) {
  assert.equal(Object.keys(reader).length, count);
  const formulas = Object.values(reader).flatMap(lesson => lesson.sections.flatMap(s => s.blocks))
    .filter(b => b.type === 'formula');
  assert.equal(formulas.length, formulaCount);
  for (const b of formulas) assert(b.variableNote?.trim() && b.conditions?.trim(), b.id);
}

// Saved sessions use immutable original choices, including their original order and key.
let archived = 0;
for (const file of ['priorTrigRevisions', 'mathModulePriorRevisions', 'algebraPracticePriorRevisions']) {
  for (const old of require('../src/data/practice/' + file + '.json')) {
    const resolved = resolveLibraryQuestion(old.key, old.revision);
    assert(resolved, old.key);
    assert.equal(withRevision(resolved).revision, old.revision, old.key);
    archived++;
  }
}
assert.equal(seen.size, 5385);
assert.equal(prompts.size, 7735);
console.log('PASS', prompts.size, 'distinct questions across 13 subjects,', attempts,
  'check attempts, 24 non-Algebra timed sets,', graded + algebra.graded,
  'response checks including mock mirrors,', archived, 'archived revisions.');
