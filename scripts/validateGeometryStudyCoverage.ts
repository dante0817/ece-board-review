import assert from 'node:assert/strict';
import { MOCK_EXAM_QUESTIONS } from '../src/data/mockExamQuestions';
import { areaResultsMatchRecord, calculateBoardAreaResults, getBoardAreaId } from '../src/domain/exam/boardBlueprint';
import { canSaveTimedPractice } from '../src/domain/exam/mathTosPracticePolicy';
import { MATH_STUDY_LESSONS, mathStudyLesson } from '../src/features/mathematics/mathModulePractice';
import { getMathStudyLesson } from '../src/features/mathematics/mathPracticeExamples';
import { mathPracticePool } from '../src/features/mathematics/mathPracticeDrills';
import { mathTimedExamScopes } from '../src/features/mathematics/mathExamCenterLaunch';
import { standaloneMathPracticeSets } from '../src/features/mathematics/mathStandalonePractice';
import { MATH_LESSON_SKILLS, MATH_MODULE_SKILLS, finishMathSkillCheck, mathSkillCheckState, startMathSkillCheck, type MathModuleSkill } from '../src/features/mathematics/mathSkillChecks';
import { SOLID_PRACTICE, displayPracticeAnswer, solidPracticeChoice } from '../src/features/solid-mensuration/solidMensurationContent';
import type { GeometryTrack } from '../src/features/geometry/geometryTimedForms';
import type { TestRecord } from '../src/types';

const tracks: GeometryTrack[] = ['plane-geometry', 'solid-mensuration', 'analytic-geometry'];
const selected = process.argv.slice(2);
const firstDate = new Date('2026-12-29T09:00:00Z');
const firstSubmission = new Date(+firstDate + 25 * 3_600_000);
const nextDate = new Date(+firstSubmission + 86_400_000);
const normalize = (value: string) => value.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
function normalizeOption(value: string) {
  const text = value.replaceAll('−', '-').trim();
  const number = text.match(/^(-?)(\d+(?:\.\d+)?)?(π)?(?:\/(\d+))?(°)?$/u);
  if (!number || (!number[2] && !number[3])) return text;
  return Number(number[1] + (number[2] ?? 1)) / Number(number[4] ?? 1) + (number[3] ?? '') + (number[5] ?? '');
}
const choiceSignature = (question: { options: readonly string[]; correctIndex: number }) =>
  JSON.stringify([normalizeOption(question.options[question.correctIndex]), question.options.map(normalizeOption).sort()]);

function verifyRecheck(bank: MathModuleSkill) {
  const record = (attempt: NonNullable<ReturnType<typeof startMathSkillCheck>>, now: Date): TestRecord => {
    const answers = Object.fromEntries(attempt.items.map(item => [item.questionId, item.correctOptionId]));
    return { ...finishMathSkillCheck(attempt, answers, now.toISOString().slice(0, 10), now),
      id: attempt.attemptId, scorePercent: 100 };
  };
  const first = startMathSkillCheck(bank, [], firstDate);
  assert.ok(first, bank.topicId);
  const firstResult = record(first, firstSubmission);
  assert.equal(firstResult.correct, 3, bank.topicId);
  assert.equal(firstResult.completedAt, firstSubmission.toISOString(), bank.topicId);
  assert.equal(startMathSkillCheck(bank, [firstResult], firstSubmission), null, bank.topicId);
  assert.equal(startMathSkillCheck(bank, [firstResult], new Date(+nextDate - 1)), null, bank.topicId);

  const legacy = { ...firstResult, completedAt: undefined };
  assert.equal(startMathSkillCheck(bank, [legacy], firstSubmission), null, bank.topicId);
  assert.ok(startMathSkillCheck(bank, [legacy], nextDate), bank.topicId);

  const next = startMathSkillCheck(bank, [firstResult], nextDate);
  assert.ok(next, bank.topicId);
  assert.ok(next.questions.every(question => !first.questions.some(previous => previous.id === question.id)), bank.topicId);
  const nextResult = record(next, nextDate);
  assert.equal(nextResult.correct, 3, bank.topicId);
  const both = [firstResult, nextResult];
  assert.equal(mathSkillCheckState(bank, both, nextDate).evidence.status, 'Consistent (self-attested)', bank.topicId);
  const premature = { ...nextResult, startedAt: new Date(+nextDate - 1).toISOString() };
  assert.equal(mathSkillCheckState(bank, [firstResult, premature], nextDate).evidence.status, 'Developing (self-attested)', bank.topicId);
  return both;
}

function verifySolidPracticeFeedback() {
  for (const question of SOLID_PRACTICE) {
    assert.equal(displayPracticeAnswer(question), solidPracticeChoice(question, question.correctIndex), question.id);
    if (question.id === 'SMP-050-C1' || question.id === 'SMP-050-C2') {
      assert.match(question.restriction, /same perpendicular altitude to its base edge/, question.id);
    }
  }
  const cylinder = MATH_LESSON_SKILLS.find(bank => bank.track === 'solid-mensuration' && bank.lessonId === 'GEO-046');
  assert.ok(cylinder);
  const wallQuestions = cylinder.questions.filter(question => /:(one-cap-area|wall-area-inverse):/.test(question.id));
  assert.equal(wallQuestions.length, 4);
  for (const question of wallQuestions) {
    assert.match(question.prompt, /right circular cylinder.*perpendicular height/, question.id);
  }
  console.log('PASS Solid Mensuration: all 172 native feedback choices, both common-altitude conditions and four right-cylinder stems.');
}

function verifyAnalyticReservedItems() {
  const items = MATH_LESSON_SKILLS.filter(bank => bank.track === 'analytic-geometry').flatMap(bank => bank.questions);
  const find = (id: string) => {
    const item = items.find(question => question.id === id);
    assert.ok(item, id);
    return item;
  };
  const translation = find('GEO-095:translate-to-new-origin:v1');
  assert.match(translation.prompt, /translate the coordinate system.*axis directions and unit lengths unchanged/i);
  const coordinates = [...translation.prompt.matchAll(/\(([−-]?\d+),\s*([−-]?\d+)\)/g)]
    .map(([, x, y]) => [Number(x.replace('−', '-')), Number(y.replace('−', '-'))]);
  assert.equal(coordinates.length, 2);
  const [[h, k], [x, y]] = coordinates;
  const expected = `(${x - h}, ${y - k})`.replaceAll('-', '−');
  assert.deepEqual(translation.options.filter(option => option === expected), [translation.options[translation.correctIndex]]);
  assert.match(translation.explanation, /displacement from the new origin/);
  assert.match(find('GEO-090:tangent-length-coordinate:v2').explanation, /tangent segment has length PT/i);
  assert.match(find('GEO-092:ellipse-eccentricity:v1').prompt, /from its center to either focus/i);
  assert.match(find('GEO-094:parabolic-classification:v2').prompt, /conic discriminant B²−4AC/i);
  console.log('PASS Analytic Geometry: reviewed reserved checks and unique coordinate translation under unchanged axes.');
}

async function verifyTrack(track: GeometryTrack) {
  if (track === 'solid-mensuration') verifySolidPracticeFeedback();
  if (track === 'analytic-geometry') verifyAnalyticReservedItems();
  const lessons = MATH_STUDY_LESSONS.filter(lesson => lesson.track === track);
  const subjectId = mathTimedExamScopes[track];
  const sets = standaloneMathPracticeSets(subjectId);
  assert.deepEqual(sets.map(set => set.questions.length), [10, 10]);
  const timedQuestions = sets.flatMap(set => set.questions);
  assert.equal(new Set(timedQuestions.map(question => question.id)).size, 20);
  assert.equal(new Set(timedQuestions.map(question => question.questionFamilyId)).size, 20);
  assert.deepEqual(
    new Set(timedQuestions.map(question => mathStudyLesson(question.topicId)?.unit)),
    new Set(lessons.map(lesson => lesson.unit)),
  );
  const modules = MATH_MODULE_SKILLS.filter(skill => skill.track === track);
  for (const module of modules) verifyRecheck(module);
  const authored = MATH_LESSON_SKILLS.filter(skill => skill.track === track);
  assert.equal(new Set(authored.map(skill => skill.lessonId)).size, authored.length);
  const prompts = new Set([
    ...mathPracticePool(track).map(question => question.prompt),
    ...modules.flatMap(skill => skill.questions.map(question => question.prompt)),
    ...MOCK_EXAM_QUESTIONS.map(question => question.question),
  ].map(normalize));
  const register = (id: string, prompt: string, options: string[]) => {
    assert.equal(new Set(options.map(normalizeOption)).size, 4, id);
    assert.ok(!prompts.has(normalize(prompt)), 'Overlapping prompt ' + id);
    prompts.add(normalize(prompt));
  };
  for (const set of sets) {
    assert.ok(canSaveTimedPractice(subjectId, set.questions));
    const answers = Object.fromEntries(set.questions.map(question => [question.id, question.correctOptionId]));
    const examAreaResults = calculateBoardAreaResults(set.questions, answers);
    assert.ok(areaResultsMatchRecord({
      questions: 10, correct: 10, incorrect: 0, unanswered: 0, examAreaResults,
      itemResults: set.questions.map(question => ({
        questionId: question.id, topicId: question.topicId, subjectId,
        selectedOptionId: question.correctOptionId, correctOptionId: question.correctOptionId,
        examAreaId: getBoardAreaId(question.subjectId) ?? undefined, optionOrder: question.options.map(option => option.id),
      })),
    }));
    for (const question of set.questions) {
      assert.equal(mathStudyLesson(question.topicId)?.track, track);
      assert.ok(!MOCK_EXAM_QUESTIONS.some(legacy => legacy.id === question.id));
      register(question.id, question.question, question.options.map(option => option.text));
    }
  }

  let formulaCount = 0;
  for (const lesson of lessons) {
    const bank = authored.find(skill => skill.lessonId === lesson.id);
    assert.ok(bank, 'Missing dedicated lesson check for ' + lesson.id);
    assert.equal(bank.topicId, lesson.id);
    assert.equal(bank.unit, lesson.unit);
    assert.equal(bank.questions.length, 6, lesson.id);
    assert.equal(new Set(bank.questions.map(question => question.familyId)).size, 3, lesson.id);
    const variantsByFamily = new Map<string, string>();
    for (const question of bank.questions) {
      assert.ok(question.options[question.correctIndex] && question.explanation.trim(), question.id);
      register(question.id, question.prompt, question.options);
      const signature = choiceSignature(question);
      assert.notEqual(variantsByFamily.get(question.familyId), signature, `Repeated recheck choices: ${question.id}`);
      variantsByFamily.set(question.familyId, signature);
    }
    const lessonRecords = verifyRecheck(bank);
    const module = modules.find(skill => skill.unit === lesson.unit);
    assert.ok(module, lesson.id);
    assert.equal(mathSkillCheckState(module, lessonRecords, nextDate).evidence.status, 'Not assessed', lesson.id);
    const reader = await getMathStudyLesson(track, lesson.id);
    assert.ok(reader);
    const formulas = reader.sections.flatMap(section => section.blocks).filter(block => block.type === 'formula');
    formulaCount += formulas.length;
    assert.ok(formulas.every(formula => formula.variableNote?.trim() || Object.keys(formula.variables ?? {}).length), lesson.id);
  }
  console.log(`PASS ${track}: two disjoint timed sets, ${lessons.length} lesson and ${modules.length} unit checks with submission-based rechecks, ${formulaCount} formula cards with variable notes.`);
}

async function main() {
  for (const track of tracks) {
    if (!selected.length || selected.includes(track)) await verifyTrack(track);
  }
}

void main().catch(error => { console.error(error); process.exitCode = 1; });
