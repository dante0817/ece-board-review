import assert from 'node:assert/strict';
import test from 'node:test';
import { MOCK_EXAM_QUESTIONS, ALGEBRA_REFERENCE_ASSESSMENT_QUESTIONS, generateMockExamQuestions } from '../src/data/mockExamQuestions';
import { CONTENT_REVIEW_FINDINGS_V1030 } from '../src/data/contentReviewV1030';
import { classifyEvidence } from '../src/domain/assessment/evidence';
import { assembleTosPreview, inspectTosPreview } from '../src/domain/exam/tosCoverage';
import { MATH_TOS_PRACTICE_ID, canSaveTimedPractice, isMathTosDraftId } from '../src/domain/exam/mathTosPracticePolicy';
import { CORE_MATH_PRACTICE_QUESTIONS, MATH_TOS_PRACTICE_COURSES, MATH_TOS_PRACTICE_MINUTES, buildMathTosPracticeForm, buildMixedTosStudyPool } from '../src/features/mathematics/coreMathPractice';
import type { TestRecord } from '../src/types';
import calculus from '../src/features/calculus/calculusLessons.json';
import de from '../src/features/differential-equations/deLessons.json';
import aem from '../src/features/advanced-engineering-math/aemLessons.json';
import stats from '../src/features/probability-statistics/psLessons.json';
import statsQuestions from '../src/features/probability-statistics/psQuestions.json';

const form = buildMathTosPracticeForm();
const legacy = [...MOCK_EXAM_QUESTIONS, ...ALGEBRA_REFERENCE_ASSESSMENT_QUESTIONS];
const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

test('full form fills the Annex A Mathematics allocation, including topic and cognition intersections', () => {
  assert.equal(MATH_TOS_PRACTICE_MINUTES, 240);
  assert.equal(form.length, 100);
  assert.equal(new Set(form.map(q => q.id)).size, 100);
  assert.equal(new Set(form.map(q => normalize(q.question))).size, 100);
  assert.deepEqual(MATH_TOS_PRACTICE_COURSES.map(course => form.filter(q => q.tosCourseId === course.id).length), [15, 15, 15, 15, 15, 9, 8, 8]);
  const cells = [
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
  assert.deepEqual(levels.map(level => form.filter(q => q.cognitiveLevel === level).length), [11, 19, 40, 30]);
  cells.forEach((course, i) => course.forEach((cell, j) => {
    const competency = (i + 1) + '.' + (j + 1);
    assert.equal(levels.map(level => form.filter(q => q.tosCompetency === competency && q.cognitiveLevel === level).length).join(''), cell, competency);
  }));
  for (const q of form) {
    assert.ok(isMathTosDraftId(q.id));
    assert.equal(q.scoredEligible, false);
    assert.equal(new Set(q.options.map(option => option.text)).size, 4);
    assert.ok(q.options.some(option => option.id === q.correctOptionId), q.id);
  }
});

test('core questions link to existing lessons and exclude exact worked-example or checkpoint reuse', () => {
  assert.equal(CORE_MATH_PRACTICE_QUESTIONS.length, 75);
  const lessons = [...calculus, ...de, ...aem, ...stats];
  const lessonIds = new Set(lessons.map(l => l.id));
  const seen = new Set(lessons.flatMap(l => {
    const example = l.workedExample;
    return [l.checkpoint?.prompt, example && ('prompt' in example ? example.prompt : example.problem)].filter((s): s is string => Boolean(s)).map(normalize);
  }));
  for (const q of statsQuestions.filter(q => q.guidedOnly)) seen.add(normalize(q.prompt));
  for (const q of CORE_MATH_PRACTICE_QUESTIONS) {
    assert.ok(lessonIds.has(q.topicId), q.id);
    assert.ok(!seen.has(normalize(q.prompt)), q.id);
    assert.equal(q.status, 'draft');
    if (q.level === 'application' || q.level === 'analysis') assert.ok(q.work.length > 1, q.id);
  }
  assert.equal(CORE_MATH_PRACTICE_QUESTIONS.filter(q => ['application', 'analysis'].includes(q.level)).length, 57);
});

test('mixed preview fills Mathematics slots and excludes disputed mappings while preserving non-Mathematics shortages', () => {
  const mixed = buildMixedTosStudyPool(legacy, form);
  const flagged = new Set(CONTENT_REVIEW_FINDINGS_V1030.map(finding => finding.familyId));
  for (const count of [10, 15, 20, 30, 50, 100]) {
    const inspection = inspectTosPreview(count, mixed.questions, mixed.courseFor);
    const { plan, questions } = assembleTosPreview(count, mixed.questions, () => 0.37, mixed.courseFor);
    assert.deepEqual(plan, inspection);
    const math = plan.areas.find(area => area.areaId === 'math')!;
    assert.equal(math.selected, count / 5);
    assert.equal(math.shortage, 0);
    assert.equal(questions.filter(q => isMathTosDraftId(q.id)).length, math.selected);
    assert.equal(questions.length + plan.missingQuestions, count);
    assert.ok(questions.every(q => !flagged.has(q.questionFamilyId ?? q.id)));
  }
});

test('neither TOS lane can save results, and the recorded assessment banks contain zero new drafts', () => {
  assert.equal(canSaveTimedPractice(MATH_TOS_PRACTICE_ID, []), false);
  assert.equal(canSaveTimedPractice('tos-preview', legacy), false);
  assert.equal(canSaveTimedPractice('all', form), false);
  assert.equal(canSaveTimedPractice('all', legacy), true);
  assert.ok(legacy.every(q => !isMathTosDraftId(q.id)));
  assert.ok(generateMockExamQuestions(100, 'all').every(q => !isMathTosDraftId(q.id)));
  const record = {
    provenance: 'automatic', assessmentMode: 'strict', assistanceUsed: false,
    pausedSeconds: 0, selfAttested: true, questions: 1,
    itemResults: [{ questionId: form[0].id }],
  } as TestRecord;
  assert.equal(classifyEvidence(record), 'study-practice');
});

test('representative newly authored quantitative keys match independent calculations', () => {
  const key = (id: string) => {
    const q = CORE_MATH_PRACTICE_QUESTIONS.find(q => q.id === 'core-math-tos-' + id);
    assert.ok(q, id);
    return q.options[q.correctIndex];
  };
  assert.equal(576 * 6 / (6 + 6) ** 2, 24);
  assert.equal(key('1-05'), '6 Ω and 24 W');
  const x = 0.2;
  assert.ok(Math.log1p(x) > x - x ** 2 / 2);
  assert.equal(key('1-07'), '0.18, an underestimate');
  const approximate = 2 * Math.PI * (2 * 2 ** 2 - 2 ** 4 / 4);
  assert.equal(approximate, 8 * Math.PI);
  assert.equal(key('2-15'), '8π');
  const tankMass = 12 + (3 - 12) * Math.exp(-Math.log(2));
  assert.equal(key('3-04'), tankMass + ' kg');
  const [v1,v2,v3] = [40,25,22];
  assert.deepEqual([3*v1-v2,-v1+4*v2-v3,-v2+2*v3], [5*19,2*19,19]);
  assert.equal(key('4-10'), '(40/19,25/19,22/19)');
  const scaled = 20 * (1 - 0.8 ** 4 - 4 * 0.2 * 0.8 ** 3);
  assert.equal(key('5-03'), '$' + scaled.toFixed(3));
  const pairedMargin = 3.182 * Math.sqrt(2 / 3);
  assert.equal(key('5-05'), '(' + (3-pairedMargin).toFixed(2) + ',' + (3+pairedMargin).toFixed(2) + ') mV');
});
