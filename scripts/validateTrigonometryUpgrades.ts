import assert from 'node:assert/strict';
import curriculum from '../src/features/trigonometry/curriculum.json';
import { TRIGONOMETRY_RESERVED_QUESTIONS } from '../src/data/trigonometryAssessment';
import { TRIGONOMETRY_CONNECTED_LESSONS } from '../src/data/lessons/trigonometryLessons';
import { PRACTICE_CATALOG, PRACTICE_QUESTIONS_BY_KEY } from '../src/domain/practice/catalog';
import { FIRST_PASS_LIMITS, trigonometryFirstPass } from '../src/domain/practice/firstPass';
import { createPracticeSession, emptyPracticeStore, recordSessionAnswer, validatePracticeStore } from '../src/domain/practice/practiceStorage';
import { gradeTrigonometryCheck, startTrigonometryCheck, trigonometryCheck } from '../src/features/trigonometry/assessment';
import type { TestRecord } from '../src/types';
import { latestMathPracticeAnswers, mathChallengeSet, mathPracticeFamilyId, mathTrapName, mathTrapTarget, selectMathDrill } from '../src/features/mathematics/mathPracticeDrills';
import { buildTrigPracticeQueue, isTrigPracticeQueueTopic, summarizeTrigPractice } from '../src/features/trigonometry/trigStudyProgress';
import { stagedMathPracticeRoute } from '../src/features/mathematics/stagedMathPracticeQueue';
import { TRIG_CHALLENGE_SETS, trigChallengeCoach, trigFormulaPriority, trigMisconception } from '../src/features/trigonometry/trigStudyGuide';

const start = new Date('2026-12-26T00:00:00Z');
const later = new Date('2026-12-27T00:00:00Z');
const trig = PRACTICE_CATALOG.filter(question => question.bankId === 'trigonometry-pilot');
assert.equal(trig.length, 816);
assert.equal(TRIGONOMETRY_RESERVED_QUESTIONS.length, 84);
assert.equal(new Set(TRIGONOMETRY_RESERVED_QUESTIONS.map(question => question.id)).size, 84);
for(const set of TRIG_CHALLENGE_SETS){
  const keys=set.items.map(([id])=>'trigonometry-pilot:'+id);
  assert.equal(new Set(keys).size,5,set.id);
  assert.deepEqual(mathChallengeSet(trig,set.id).map(question=>question.key),keys);
  assert(keys.every(key=>trigChallengeCoach(set.id,key)?.trim()));
}
const trapQuestion=trig.find(question=>question.key==='trigonometry-pilot:TRF-ARC-001')!;
const trap=trigMisconception(trapQuestion.topicId,trapQuestion.familyId)!;
const wrong=trapQuestion.options.find(option=>option.id!==trapQuestion.correctOptionId)!;
assert.equal(mathTrapName(trapQuestion,wrong.id),trap.title);
assert(selectMathDrill('trap',trig,new Map(),mathTrapTarget(mathPracticeFamilyId(trapQuestion),trap.title)).includes(trapQuestion));
assert(trigFormulaPriority(trapQuestion.topicId));
assert(!trigFormulaPriority('trig-advanced-hyperbolic-functions-and-identities'));
const date='2026-12-26T12:00:00';
const clock=new Date(date);
const attemptAt=clock.toISOString();
const old=createPracticeSession(emptyPracticeStore(),[trapQuestion],'legacy-trig-miss',attemptAt);
const completed=recordSessionAnswer(old,'legacy-trig-miss',trapQuestion.key,wrong.id,trapQuestion.correctOptionId,trapQuestion.revision,attemptAt).store;
assert.equal(latestMathPracticeAnswers(trig,completed).get(trapQuestion.key)?.trapCounts?.get(trap.title),1);
assert.equal(buildTrigPracticeQueue(completed,[],date.slice(0,10),+clock).length,0);
const active=new Date('2026-12-29T12:00:00');
const due=buildTrigPracticeQueue(completed,[],'2026-12-29',+active);
assert.equal(due.length,1);
assert.equal(due[0].topic.id,'trig-angles');
assert(isTrigPracticeQueueTopic(due[0].topic));
assert.equal(due[0].topic.mastery,1);
assert.equal(due[0].suggestedQuestionCount,1);
for(const groupId of ['trig-basic-identities','trig-advanced']){
  const group=curriculum.topics.find(topic=>topic.id===groupId)!;
  const question=trig.find(item=>item.topicId===group.subtopics[0].id)!;
  const missedOption=question.options.find(option=>option.id!==question.correctOptionId)!;
  const sessionId='saved-miss-'+groupId;
  const saved=createPracticeSession(emptyPracticeStore(),[question],sessionId,attemptAt);
  const miss=recordSessionAnswer(saved,sessionId,question.key,missedOption.id,question.correctOptionId,question.revision,attemptAt).store;
  const [reminder]=buildTrigPracticeQueue(miss,[],'2026-12-29',+active);
  assert.equal(reminder.topic.id,groupId);
  assert.deepEqual(stagedMathPracticeRoute(reminder.topic),{track:'trigonometry',lessonId:group.subtopics[0].id});
  assert.deepEqual(summarizeTrigPractice(miss,+active).lessonsWithMistakes,[
    {id:question.topicId,title:question.topic,groupId,mistakes:1},
  ]);
  const retry=createPracticeSession(miss,[question],'retry-'+groupId,active.toISOString());
  const corrected=recordSessionAnswer(retry,'retry-'+groupId,question.key,question.correctOptionId,question.correctOptionId,question.revision,active.toISOString()).store;
  assert.deepEqual(buildTrigPracticeQueue(corrected,[],'2026-12-29',+active),[]);
  assert.deepEqual(summarizeTrigPractice(corrected,+active).lessonsWithMistakes,[]);
}
assert(!stagedMathPracticeRoute({id:'top-trig-identities',subjectId:'subj-math-trig'}));
assert(!stagedMathPracticeRoute({id:'top-spherical-trig',subjectId:'subj-math-trig'}));
const normalize = (prompt: string) => prompt.toLowerCase().replace(/\s+/g, '');
const ordinaryPrompts = new Set(trig.map(question => normalize(question.prompt)));
const reservedPrompts = new Set<string>();

for (const topic of curriculum.topics) {
  assert(topic.subtopics.some(subtopic=>trig.some(question=>
    question.topicId===subtopic.id&&trigMisconception(question.topicId,question.familyId))),topic.id+' mistake guidance');
  for (const subtopic of topic.subtopics) {
    const practice = trig.filter(question => question.topicId === subtopic.id);
    assert.equal(practice.length, 8, subtopic.id);
    const blocks = TRIGONOMETRY_CONNECTED_LESSONS[subtopic.id].sections.flatMap(section => section.blocks);
    assert(blocks.some(block => block.type === 'worked-example'), subtopic.id);
    for (const limit of FIRST_PASS_LIMITS) {
      const firstPass = trigonometryFirstPass(practice, limit);
      const families = new Set(practice.map(question => question.subskill));
      for (const family of families) {
        assert.equal(firstPass.filter(question => question.subskill === family).length,
          Math.min(limit, practice.filter(question => question.subskill === family).length));
      }
      assert.equal(new Set(firstPass.map(question => question.key)).size, firstPass.length);
      const store = createPracticeSession(emptyPracticeStore(), firstPass, 'first-pass-test', start.toISOString());
      assert(validatePracticeStore(JSON.parse(JSON.stringify(store))));
    }
  }

  const pool = TRIGONOMETRY_RESERVED_QUESTIONS.filter(question => question.topicId === topic.id);
  assert.equal(pool.length, 6);
  for (const question of pool) {
    const prompt = normalize(question.prompt);
    assert(!PRACTICE_QUESTIONS_BY_KEY.has(question.id));
    assert(!ordinaryPrompts.has(prompt) && !reservedPrompts.has(prompt), question.id);
    reservedPrompts.add(prompt);
    assert.equal(new Set(question.options).size, 4, question.id);
    assert(question.options[question.correctIndex] && question.explanation, question.id);
  }
  const first = trigonometryCheck(topic.id, [], start)!;
  assert.equal(first.evidence.status, 'Not assessed');
  assert.equal(first.familyCount, 3);
  const grade = (questions: typeof first.questions, when: Date, answerAll: boolean): TestRecord => {
    const attempt = startTrigonometryCheck(questions, when.toISOString());
    assert.equal(new Set(attempt.items.map(item => item.questionFamilyId)).size, 3);
    const responses = Object.fromEntries(attempt.items.slice(0, answerAll ? 3 : 2).map(item => [item.questionId, item.correctOptionId]));
    const scored = gradeTrigonometryCheck(attempt, responses, topic.title, when.toISOString().slice(0, 10), when);
    assert.equal(scored.correct, answerAll ? 3 : 2);
    assert.equal(scored.unanswered, answerAll ? 0 : 1);
    return JSON.parse(JSON.stringify({ ...scored, id: attempt.attemptId, scorePercent: answerAll ? 100 : 67 }));
  };
  const firstResult = grade(first.questions, start, false);
  assert.equal(trigonometryCheck(topic.id, [{ ...firstResult, assessmentMode: 'study' }], start)?.evidence.status, 'Not assessed');
  const locked = trigonometryCheck(topic.id, [firstResult], start)!;
  assert.equal(locked.questions.length, 0);
  assert.equal(locked.recheckAt?.toISOString(), later.toISOString());
  assert.equal(locked.evidence.correctFamilyCount, 2);
  const second = trigonometryCheck(topic.id, [firstResult], later)!;
  assert.equal(second.questions.length, 3);
  assert(second.questions.every(question => first.questions.every(prior => prior.id !== question.id)));
  const completed = trigonometryCheck(topic.id, [firstResult, grade(second.questions, later, true)], later)!;
  assert.equal(completed.evidence.status, 'Consistent (self-attested)');
  assert.equal(completed.unusedCount, 0);
}
console.log('PASS Trigonometry upgrades: 102 first-pass and worked-example mappings, 84 isolated questions, 14 tracked skills, scoring, delayed rechecks, and storage round trips.');
