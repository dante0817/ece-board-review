import assert from 'node:assert/strict';
import { MOCK_EXAM_QUESTIONS } from '../src/data/mockExamQuestions';
import { calculateBoardAreaResults } from '../src/domain/exam/boardBlueprint';
import { canSaveTimedPractice } from '../src/domain/exam/mathTosPracticePolicy';
import { CALCULUS_TIMED_PRACTICE, CALCULUS_TIMED_PRACTICE_SET_2 } from '../src/features/calculus/calculusTimedPractice';
import {
  CALCULUS_APPROVED_QUESTIONS,
  CALCULUS_REVIEW,
  calculusLessons,
  calculusModules,
  calculusQuestions,
  calculusReaderLesson,
  calculusReviewDigest,
  type CalculusTrack,
} from '../src/features/calculus/calculusContent';
import { mathTimedExamLengths, mathTimedExamScopes } from '../src/features/mathematics/mathExamCenterLaunch';
import {
  finishMathSkillCheck,
  MATH_LESSON_SKILLS,
  MATH_MODULE_SKILLS,
  mathSkillCheckState,
  startMathSkillCheck,
} from '../src/features/mathematics/mathSkillChecks';
import { standaloneMathPracticePool, standaloneMathPracticeSets } from '../src/features/mathematics/mathStandalonePractice';
import { mathPracticePool } from '../src/features/mathematics/mathPracticeDrills';
import { resolveLibraryQuestion } from '../src/features/mathematics/mathModulePractice';
import { DC_CHALLENGE_SETS } from '../src/features/calculus/differentialStudyGuide';
import { IC_CHALLENGE_SETS } from '../src/features/calculus/integralStudyGuide';
import type { TestRecord } from '../src/types';

const tracks = ['differential-calculus', 'integral-calculus'] as const;
const requested = process.argv.slice(2);
assert.ok(requested.every(track => tracks.some(known => known === track)), 'Unknown Calculus track');
const start = new Date('2026-12-29T09:00:00Z');
const oneDay = 86_400_000;
const normalize = (prompt: string) => prompt.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
function normalizeOption(option: string) {
  const normalized = option.replaceAll('−', '-').trim();
  const root = normalized.match(/^(-?)√(\d+)$/u);
  if (root) return String((root[1] ? -1 : 1) * Math.sqrt(Number(root[2])));
  const match = normalized.match(/^(-?)(\d+(?:\.\d+)?)?(π)?(?:\/(\d+))?$/u);
  if (!match || (!match[2] && !match[3])) return normalized;
  const coefficient = Number(match[2] ?? 1) / Number(match[4] ?? 1);
  return match[1] + coefficient + (match[3] ?? '');
}
const choiceSignature = (question: { options: readonly string[]; correctIndex: number }) =>
  JSON.stringify([normalizeOption(question.options[question.correctIndex]), question.options.map(normalizeOption).sort()]);
const asRecord = (record: Omit<TestRecord, 'id' | 'scorePercent'>, id: string): TestRecord =>
  ({ ...record, id, scorePercent: 100 });

const legacyIds = new Set(MOCK_EXAM_QUESTIONS.map(question => question.id));
const approvedIds = new Set(CALCULUS_APPROVED_QUESTIONS.map(question => question.id));
function verifyReviewFingerprints(track: CalculusTrack) {
  for (const lesson of calculusLessons(track)) {
    assert.equal(CALCULUS_REVIEW.lessons[lesson.id]?.digest, calculusReviewDigest(lesson), lesson.id);
  }
  for (const question of calculusQuestions(track)) {
    assert.equal(CALCULUS_REVIEW.questions[question.id]?.digest, calculusReviewDigest(question), question.id);
  }
}

function verifyDifferentialReview() {
  const lessons = calculusLessons('differential-calculus');
  const questions = calculusQuestions('differential-calculus');
  const byLesson = new Map(lessons.map(lesson => [lesson.id, lesson]));
  assert.match(byLesson.get('dc01-04')!.guardrail, /only the side within the domain at an endpoint/);
  assert.match(byLesson.get('dc02-02')!.latex, /\\frac\{u'v-uv'\}\{v\^2\}/);
  assert.match(byLesson.get('dc03-02')!.latex, /for every .*x\\in I/);
  assert.match(byLesson.get('dc05-06')!.guardrail, /differentiability at the point.*nonzero direction vector/);
  assert.match(byLesson.get('dc03-05')!.checkpoint.prompt, /metres.*seconds/);
  const speedLesson = byLesson.get('dc04-07')!;
  assert.match(speedLesson.workedExample.prompt, /metres.*seconds/);
  assert.match(speedLesson.checkpoint.prompt, /distance unit.*seconds/);
  const reservedSpeed = MATH_LESSON_SKILLS.find(skill => skill.lessonId === speedLesson.id)!
    .questions.find(question => question.id.endsWith('constant-velocity-speed:v1'))!;
  assert.match(reservedSpeed.prompt, /metres.*seconds/);
  assert.equal(reservedSpeed.options[reservedSpeed.correctIndex], String(Math.hypot(6, 8)));
  const linear = questions.find(question => question.id === 'dc03-q013')!;
  assert.match(linear.options[linear.correctIndex], /L\(x\).*Estimate 4\.02/);
  const speed = questions.find(question => question.id === 'dc04-q027')!;
  assert.match(speed.prompt, /length unit.*seconds/);
  assert.equal(speed.options[speed.correctIndex], '6sqrt(5)');
  const prior = resolveLibraryQuestion('math-module:differential-calculus:dc04-q027', '6ulzr8');
  assert.equal(prior?.prompt, 'If x=t²,y=2t², find speed at t=3 (units/s).');
  assert.equal(prior?.options.find(option => option.id === prior.correctOptionId)?.text, speed.options[speed.correctIndex]);
  const bank = mathPracticePool('differential-calculus');
  const calibration = bank.find(item => item.legacyId === 'core-math-tos-1-03')!;
  assert.match(calibration.options.find(option => option.id === calibration.correctOptionId)!.text, /V\(I₀\+h\) < V\(I₀\).*sufficiently small h > 0/);
  assert.equal(bank.length, 80);
  const limits = mathPracticePool('differential-calculus', 'DC01');
  assert.ok(limits.length > 1 && limits.length < bank.length && limits.every(question => question.topicId.startsWith('dc01-')));
  const coaching = new Map<string,string>(DC_CHALLENGE_SETS.flatMap(set => [...set.items]));
  assert.match(coaching.get('dc01-q003')!, /positive side.*right-hand limit is \+∞/);
  assert.match(coaching.get('dc02-q007')!, /outer fifth power.*inner expression/);
  assert.match(coaching.get('dc04-q024')!, /constant curvature 1\/R.*1\/5/);
  console.log('PASS Differential Calculus review fingerprints, formula conditions, motion units, challenge feedback, and archived practice.');
}

function verifyIntegralReview() {
  const lessons = new Map(calculusLessons('integral-calculus').map(lesson => [lesson.id, lesson]));
  const questions = new Map(calculusQuestions('integral-calculus').map(question => [question.id, question]));
  const reversal = lessons.get('ic05-05')!;
  assert.match(reversal.concept, /Fubini.*Absolute integrability/);
  assert.match(reversal.guardrail, /verify the hypotheses/);
  assert.match(reversal.workedExample.prompt, /f is continuous/);
  assert.match(reversal.checkpoint.prompt, /f is continuous/);
  for (const id of ['ic03-04', 'ic03-07']) {
    const comparison = lessons.get(id)!;
    assert.match(comparison.guardrail, /Riemann integrab(?:le|ility)/);
    assert.match(comparison.guardrail, /separately/);
  }
  assert.match(lessons.get('ic03-04')!.checkpoint.prompt, /Riemann integrable on every finite interval/);
  assert.match(lessons.get('ic03-01')!.checkpoint.explanation, /antiderivative.*Evaluating it between 1 and R/);
  assert.match(questions.get('ic03-q039')!.prompt, /Riemann integrable on every finite interval/);
  assert.match(questions.get('ic03-q047')!.work.join(' '), /p\s*=\s*1.*ln/);
  const lowerBound = MATH_LESSON_SKILLS.find(skill => skill.lessonId === 'ic03-04')!
    .questions.find(question => question.id.endsWith('divergent-lower-bound:v1'))!;
  assert.match(lowerBound.prompt, /Riemann integrable on each finite interval/);

  const washer = lessons.get('ic04-02')!.checkpoint;
  assert.match(washer.prompt, /region 0≤y≤x, 0≤x≤3/);
  assert.equal(washer.answer, String(3 ** 3 / 3) + 'π cubic units.');
  const hydrostatic = lessons.get('ic04-08')!;
  assert.ok(hydrostatic.latex.includes('\\int_A h\\,dA'));
  assert.match(hydrostatic.guardrail, /inclined plate.*strip thickness along the plate/);
  const motionLesson = lessons.get('ic01-09')!;
  for (const prompt of [motionLesson.workedExample.prompt, motionLesson.checkpoint.prompt]) {
    assert.match(prompt, /t measured in seconds/);
  }
  for (const [id, revision] of [['ic01-q035', '1nkih40'], ['ic01-q038', 'lc2qpf']]) {
    const current = questions.get(id)!;
    assert.match(current.prompt, /t measured in seconds/);
    const former = resolveLibraryQuestion('math-module:integral-calculus:' + id, revision);
    assert.ok(former, id);
    assert.notEqual(former.prompt, current.prompt, id);
    assert.equal(former.options.find(option => option.id === former.correctOptionId)?.text,
      current.options[current.correctIndex], id);
  }

  const inverseTrig = lessons.get('ic01-08')!;
  assert.ok(inverseTrig.latex.includes('\\arcsin') && inverseTrig.latex.includes('\\arctan'));
  assert.match(inverseTrig.guardrail, /−a<x<a/);
  const trigSubstitution = lessons.get('ic02-05')!;
  for (const name of ['sin', 'tan', 'sec']) {
    assert.ok(trigSubstitution.latex.includes('\\' + name), name);
  }
  assert.match(trigSubstitution.checkpoint.prompt, /k tan θ with k > 0/);
  for (const id of ['ic01-04', 'ic02-04']) {
    const lesson = lessons.get(id)!;
    const expressions = [...lesson.workedExample.steps, lesson.checkpoint.answer];
    assert.ok(expressions.some(text => text.includes('$\\ln\\lvert')), id);
    assert.ok(expressions.every(text => !text.replace(/\$[^$]+\$/g, '').includes('\\lvert')), id);
  }
  const feedback = IC_CHALLENGE_SETS.flatMap(set => [...set.items]).find(([id]) => id === 'ic03-q038')?.[1];
  assert.match(feedback ?? '', /lower endpoint.*right-hand limit/);
  console.log('PASS Integral Calculus review fingerprints, comparison and Fubini hypotheses, geometry, units, formula references, rendered notation, challenge feedback, and archived practice.');
}

for (const track of tracks.filter(track => !requested.length || requested.includes(track))) {
  const subjectId = mathTimedExamScopes[track];
  const pool = standaloneMathPracticePool(subjectId);
  const sets = standaloneMathPracticeSets(subjectId);
  const { legacy, items } = CALCULUS_TIMED_PRACTICE[track];
  const timedLessons = [legacy.lessonId, ...items.map(item => item.lessonId)];
  const secondItems = CALCULUS_TIMED_PRACTICE_SET_2[track];
  const secondLessons = secondItems.map(item => item.lessonId);
  const lessons = calculusLessons(track);
  const lessonIds = new Set(lessons.map(lesson => lesson.id));
  const lessonChecks = MATH_LESSON_SKILLS.filter(skill => skill.track === track);
  const moduleChecks = MATH_MODULE_SKILLS.filter(skill => skill.track === track);
  const currentPrompts = new Set([
    ...calculusQuestions(track).map(question => question.prompt),
    ...lessons.flatMap(lesson => [lesson.workedExample.prompt, lesson.checkpoint.prompt]),
    ...moduleChecks.flatMap(check => check.questions.map(question => question.prompt)),
  ].map(normalize));

  assert.deepEqual(sets.map(set => set.id), ['set-1', 'set-2']);
  assert.ok(sets.every(set => set.questions.length === 10));
  assert.deepEqual(mathTimedExamLengths(sets[1].questions.length), [1, 2, 3, 5, 10]);
  assert.equal(pool.length, 20);
  assert.equal(new Set(pool.map(question => question.id)).size, 20);
  assert.equal(canSaveTimedPractice(subjectId, pool), true);
  assert.ok(pool.some(question => question.id === legacy.id));
  assert.ok([...items, ...secondItems].every(item => !legacyIds.has(item.question.id) && !approvedIds.has(item.question.id)));
  for (const set of sets) {
    const answers = Object.fromEntries(set.questions.map(question => [question.id, question.correctOptionId]));
    const result = calculateBoardAreaResults(set.questions, answers).find(area => area.areaId === 'math');
    assert.equal(result?.correct, 10, `${track} ${set.id}`);
  }
  assert.equal(moduleChecks.length, 5);
  assert.equal(lessonChecks.length, 45);
  assert.equal(new Set(lessonChecks.map(skill => skill.lessonId)).size, 45);
  for (const module of calculusModules(track)) {
    assert.equal(timedLessons.filter(id => id.toUpperCase().startsWith(module.id + '-')).length, 2, module.id);
    assert.equal(secondLessons.filter(id => id.toUpperCase().startsWith(module.id + '-')).length, 2, module.id);
    assert.equal(lessonChecks.filter(skill => skill.unit === module.id).length, 9, module.id);
  }
  for (const question of pool) {
    assert.equal(new Set(question.options.map(option => normalizeOption(option.text))).size, 4, question.id);
    assert.equal(question.options.filter(option => option.id === question.correctOptionId).length, 1, question.id);
    assert.ok(!currentPrompts.has(normalize(question.question)), question.id);
    currentPrompts.add(normalize(question.question));
  }
  for (const timedLesson of [...timedLessons, ...secondLessons]) assert.ok(lessonIds.has(timedLesson), timedLesson);

  for (const skill of lessonChecks) {
    assert.ok(skill.lessonId && lessonIds.has(skill.lessonId));
    assert.equal(skill.questions.length, 6);
    assert.equal(new Set(skill.questions.map(question => question.familyId)).size, 3);
    const variantsByFamily = new Map<string, string>();
    for (const question of skill.questions) {
      assert.equal(new Set(question.options.map(normalizeOption)).size, 4, question.id);
      assert.ok(question.options[question.correctIndex] && question.explanation.trim(), question.id);
      assert.ok(!currentPrompts.has(normalize(question.prompt)), question.id);
      currentPrompts.add(normalize(question.prompt));
      const signature = choiceSignature(question);
      assert.notEqual(variantsByFamily.get(question.familyId), signature, `Repeated recheck choices: ${question.id}`);
      variantsByFamily.set(question.familyId, signature);
    }
    const first = startMathSkillCheck(skill, [], start);
    assert.ok(first);
    const firstAnswers = Object.fromEntries(first.items.map(item => [item.questionId, item.correctOptionId]));
    const scored = asRecord(finishMathSkillCheck(first, firstAnswers, '2026-12-29', start), 'first');
    assert.equal(scored.correct, 3);
    assert.deepEqual(scored.topicIds, [skill.lessonId]);
    assert.equal(startMathSkillCheck(skill, [scored], new Date(+start + oneDay - 1)), null);
    const later = new Date(+start + oneDay);
    const second = startMathSkillCheck(skill, [scored], later);
    assert.ok(second);
    assert.ok(second.questions.every(question => !first.questions.some(previous => previous.id === question.id)));
    const secondAnswers = Object.fromEntries(second.items.map(item => [item.questionId, item.correctOptionId]));
    const recheck = asRecord(finishMathSkillCheck(second, secondAnswers, '2026-12-30', later), 'recheck');
    const evidence = mathSkillCheckState(skill, [scored, recheck], later);
    assert.equal(evidence.evidence.status, 'Consistent (self-attested)');
    assert.ok(evidence.families.every(family => family.remaining === 0 && family.outcome === 'correct'));
    const moduleCheck = moduleChecks.find(check => check.unit === skill.unit);
    assert.ok(moduleCheck);
    assert.equal(mathSkillCheckState(moduleCheck, [scored, recheck], later).evidence.status, 'Not assessed');
  }

  for (const id of lessonIds) {
    const reader = calculusReaderLesson(id);
    assert.ok(reader);
    const formulas = reader.sections.flatMap(section => section.blocks).filter(block => block.type === 'formula');
    assert.ok(formulas.length && formulas.every(block => block.variables && Object.keys(block.variables).length), id);
  }
  console.log(`PASS ${track}: two disjoint timed sets, 45 lesson banks with delayed rechecks, and 45 annotated lessons.`);
  verifyReviewFingerprints(track);
  if (track === 'differential-calculus') verifyDifferentialReview();
  if (track === 'integral-calculus') verifyIntegralReview();
}
