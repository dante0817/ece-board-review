// Run with node scripts/validateAlgebraBanks.cjs. Exercises production data and scoring.
require('tsx/cjs');
const assert = require('node:assert/strict');
const { PRACTICE_CATALOG } = require('../src/domain/practice/catalog.ts');
const { ALGEBRA_REFERENCE_CONTENT } = require('../src/data/algebraReferenceContent.ts');
const { getLearnLesson } = require('../src/domain/learn/legacyLessonAdapter.ts');
const { generateMockExamQuestions } = require('../src/data/mockExamQuestions.ts');
const { INDEPENDENT_ALGEBRA_QUESTIONS: checks } = require('../src/data/independentAlgebraAssessment.ts');
const { ALGEBRA_TIMED_CHALLENGE_SETS } = require('../src/data/algebraTimedChallengeData.ts');
const { QUESTION_BANK: real, chooseRealNumbersCheck } = require('../src/data/realNumbersKnowledgeChecks.ts');
const { FLASH_QUESTIONS: speed } = require('../src/data/algebraSpeedDrill.ts');
const { RATIONAL_QUIZ_QUESTIONS: quiz } = require('../src/data/rationalQuizQuestions.ts');
const { buildOptionOrders, orderedChoices, shuffleIndexedChoices, hasPositionSensitiveLanguage } =
  require('../src/domain/assessment/optionOrder.ts');
const { gradeResponses } = require('../src/domain/assessment/grading.ts');
const { INITIAL_SUBJECTS } = require('../src/data/initialData.ts');
const { migrateErrorsToCurrentCurriculum, migrateTestRecordsToCurrentCurriculum } =
  require('../src/utils/curriculumMigration.ts');
const { selectMathDrill } = require('../src/features/mathematics/mathPracticeDrills.ts');

const library = PRACTICE_CATALOG.filter(q => q.bankId !== 'trigonometry-pilot');
const subjects = Object.values(ALGEBRA_REFERENCE_CONTENT);
const lessons = subjects.flatMap(topic => getLearnLesson(topic).sections.flatMap(s =>
  s.blocks.filter(b => b.type === 'checkpoint')));
const mock = generateMockExamQuestions(10000, 'subj-math-algebra');
const challenge = ALGEBRA_TIMED_CHALLENGE_SETS.flatMap(s => s.questions);
assert.deepEqual([library.length, mock.length, challenge.length, speed.length, quiz.length],
  [1082, 226, 15, 8, 5]);
assert.deepEqual([checks.length, lessons.length, real.length], [910, 278, 24]);
const algebraTopicIds = new Set(INITIAL_SUBJECTS.find(subject => subject.id === 'subj-math-algebra')
  .groups.flatMap(group => group.topics.map(topic => topic.id)));
for (const question of challenge) assert(algebraTopicIds.has(question.topicId), question.id);
const legacyChallengeTopics = ['alg-pemdas', 'alg-algebraic-terms', 'alg-rational-expressions', 'alg-polynomials'];
const currentChallengeTopics = ['top-order-operations', 'top-algebraic-expressions', 'top-alg-fractions', 'top-polynomial-eq'];
assert.deepEqual(migrateTestRecordsToCurrentCurriculum([{ topicIds: legacyChallengeTopics }])[0].topicIds, currentChallengeTopics);
assert.deepEqual(migrateErrorsToCurrentCurriculum(legacyChallengeTopics.map(topicId => ({ topicId })))
  .map(error => error.topicId), currentChallengeTopics);
const mixedDrill = selectMathDrill('mixed', library, new Map());
assert.equal(mixedDrill.length, 5);
assert.equal(new Set(mixedDrill.map(question => question.topicId)).size, 5);
const algebraPracticeTopicIds = new Set([...algebraTopicIds, ...Object.keys(ALGEBRA_REFERENCE_CONTENT)]);
assert(library.every(question => algebraPracticeTopicIds.has(question.topicId)));
assert(mixedDrill.every(question => library.includes(question)));
const normalize = text => text.toLowerCase().replace(/[−–]/g, '-').replace(/[\s?]/g, '').replace(/\.$/, '');
const texts = q => q.options.map(o => typeof o === 'string' ? o : o.text);
const correct = q => q.options.find(o => o.id === q.correctOptionId).text;
const prompts = new Map();
function checkPrompt(id, prompt) {
  const key = normalize(prompt);
  assert(key && !prompts.has(key), id + ' repeats ' + prompts.get(key));
  prompts.set(key, id);
}

// Mock practice also draws on the library. Verify all shared copies before counting once.
const refs = new Map(library.filter(q => q.bankId === 'reference').map(q => ['ref-assess-' + q.legacyId, q]));
const mirrors = mock.filter(q => refs.has(q.id));
assert.equal(mirrors.length, 198);
for (const q of mirrors) {
  const ref = refs.get(q.id);
  assert.deepEqual([q.question, correct(q), texts(q).sort(), q.explanation],
    [ref.prompt, correct(ref), texts(ref).sort(), ref.explanation], q.id);
}

// Exercise the actual IDs and remapped array indices, including every incorrect choice.
let graded = 0;
for (const bank of [library, mock, challenge, speed, quiz, checks, real]) {
  const ids = new Set();
  for (const q of bank) {
    const id = q.key ?? q.id;
    assert(!ids.has(id), id);
    ids.add(id);
    const prompt = [q.prompt ?? q.question, q.equation, q.expressionLatex, q.latex, q.formula].filter(Boolean).join(' ');
    if (bank !== mock || !refs.has(id)) checkPrompt(id, prompt);
    const explanation = q.explanation ?? q.stepByStepSolution.join(' ');
    const choices = texts(q);
    assert(explanation.trim(), id);
    assert.equal(choices.length, 4, id);
    assert(choices.every(x => x.trim()) && new Set(choices.map(normalize)).size === 4, id);
    assert(!hasPositionSensitiveLanguage(prompt, explanation, ...choices), id);
    const options = q.options.map((o, i) => typeof o === 'string' ? {id: String(i), text: o} : o);
    const correctOptionId = q.correctOptionId ?? q.correctId ?? String(q.correctIndex ?? q.correct);
    const item = {questionId: id, correctOptionId, options};
    const answerIndex = options.findIndex(o => o.id === correctOptionId);
    assert(answerIndex >= 0, id);
    const shuffled = shuffleIndexedChoices({options: choices, correctIndex: answerIndex});
    assert.equal(shuffled.options[shuffled.correctIndex], choices[answerIndex], id);
    const orders = buildOptionOrders([{id, options}]);
    for (const option of orderedChoices(options, orders[id])) {
      const {grade} = gradeResponses([item], {[id]: option.id}, orders);
      assert.equal(grade.correct, Number(option.text === choices[answerIndex]), id);
      graded++;
    }
    const numbers = choices.map(s => Number(normalize(s).replace(/^[a-z]=/, '').replace(/(units|v|n|%|a|s|ω|db)$/, '')));
    if (numbers.every(Number.isFinite)) {
      const v = numbers[answerIndex];
      const matches = target => numbers.some(n => Math.abs(n-target) < 1e-6 * Math.max(1, Math.abs(target)));
      if (new Set([v, v-1, v+1, -v]).size === 4) assert(![v-1, v+1, -v].every(matches), id);
      assert(!v || ![0.75*v, 1.25*v, 1.5*v].every(matches), id);
    }
  }
}
for (const q of lessons) {
  checkPrompt(q.id, q.prompt);
  assert(q.answer.trim(), q.id);
}
const warmups = subjects.flatMap(t => t.prerequisites);
assert.equal(warmups.length, 84);
for (const q of warmups) assert(q.explanation.trim() && q.explanation !== q.label, q.id);
const families = new Map();
for (const q of checks) {
  if (!families.has(q.familyId)) families.set(q.familyId, []);
  families.get(q.familyId).push(q);
}
assert.equal(families.size, 455);
for (const [family, pair] of families) {
  assert.equal(pair.length, 2, family);
  const [a,b] = pair;
  assert.notEqual(normalize(a.options[a.correctIndex]), normalize(b.options[b.correctIndex]), family);
  assert.notDeepEqual(a.options.map(normalize).sort(), b.options.map(normalize).sort(), family);
}
for (const topic of [0,1,2,3,4]) {
  const records = [];
  const pool = real.filter(q => !topic || q.topicId === topic);
  const seen = new Set();
  while (seen.size < pool.length) {
    const ids = chooseRealNumbersCheck(topic, records);
    assert.equal(ids.length, 3);
    for (const id of ids) {
      assert(pool.some(q => q.id === id) && !seen.has(id), id);
      seen.add(id);
    }
    records.push({testType: 'Real Numbers 3-Question Knowledge Check',
      startedAt: new Date(1000 * seen.size).toISOString(), itemResults: ids.map(questionId => ({questionId}))});
  }
  assert.deepEqual(chooseRealNumbersCheck(topic, records).sort(), records[0].itemResults.map(r => r.questionId).sort());
}
assert.equal(prompts.size, 2342 + 8);
console.log('PASS', prompts.size, 'distinct entries, 198 verified mock mirrors,', graded,
  'shuffled response checks, 455 distinct recheck pairs, all Real Numbers rotation pools.');

module.exports = { prompts, checkPrompt, normalize, graded };
