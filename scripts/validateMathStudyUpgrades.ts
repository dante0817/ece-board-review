import assert from 'node:assert/strict';
import katex from 'katex';
import { PRACTICE_CATALOG, PRACTICE_QUESTIONS_BY_KEY } from '../src/domain/practice/catalog';
import { FIRST_PASS_LIMITS, firstPassByType } from '../src/domain/practice/firstPass';
import {
  PRACTICE_ENGINE_KEY, createPracticeSession, emptyPracticeStore, endPracticeSession, loadPracticeStore,
  recordSessionAnswer, savePracticeStore, togglePracticeTimer, validatePracticeStore, isPracticeExpired,
} from '../src/domain/practice/practiceStorage';
import {
  FULL_PRACTICE_CATALOG, isModulePracticePrompt, MATH_MODULE_PRACTICE, MATH_STUDY_LESSONS, resolveLibraryQuestion,
} from '../src/features/mathematics/mathModulePractice';
import { getMathPracticeExamples, getRelatedMathPracticeExamples } from '../src/features/mathematics/mathPracticeExamples';
import {
  MATH_MODULE_SKILLS, finishMathSkillCheck, mathSkillCheckState, startMathSkillCheck,
} from '../src/features/mathematics/mathSkillChecks';
import { MATH_PRACTICE_TRACKS, MATH_STUDY_TRACKS, mathSkillCheckSubjectId, type MathPracticeTrack } from '../src/features/mathematics/mathStudyTracks';
import { latestMathPracticeAnswers, MATH_CHALLENGE_LENGTH, MATH_CHALLENGE_SETS, MATH_SCORED_ID_PREFIX, mathChallengeSet, mathPracticeFamilyId, mathPracticePool, mathPracticeProgress, mathPracticeTrackForTopic, mathTrapName, mathTrapTarget, selectMathDrill } from '../src/features/mathematics/mathPracticeDrills';
import { classifyEvidence } from '../src/domain/assessment/evidence';
import { isHeldOutMathMockId, isMathTosDraftId } from '../src/domain/exam/mathTosPracticePolicy';
import { PLANE_CHALLENGE_SETS, planeFormulaPriority, planeMisconception } from '../src/features/plane-geometry/planeStudyGuide';
import { SOLID_CHALLENGE_SETS, solidFormulaPriority, solidMisconception } from '../src/features/solid-mensuration/solidStudyGuide';
import { ANALYTIC_CHALLENGE_SETS, analyticFormulaPriority, analyticMisconception } from '../src/features/analytic-geometry/analyticStudyGuide';
import { PS_CHALLENGE_SETS, psFormulaPriority, psMisconception } from '../src/features/probability-statistics/psStudyGuide';
import { DC_CHALLENGE_SETS, dcFormulaPriority, dcMisconception } from '../src/features/calculus/differentialStudyGuide';
import { IC_CHALLENGE_SETS } from '../src/features/calculus/integralStudyGuide';
import { DE_CHALLENGE_SETS, deMisconception } from '../src/features/differential-equations/deStudyGuide';
import { AEM_CHALLENGE_SETS, aemMisconception } from '../src/features/advanced-engineering-math/aemStudyGuide';
import { EM_CHALLENGE_SETS, emMisconception } from '../src/features/shared-math/electromagneticStudyGuide';
import { SIGNAL_CHALLENGE_SETS, signalMisconception } from '../src/features/shared-math/signalProcessingStudyGuide';
import { CONTROL_CHALLENGE_SETS, controlMisconception } from '../src/features/shared-math/controlSystemsStudyGuide';
import type { AEMPracticeHistory } from '../src/features/advanced-engineering-math/aemPracticeHistory';
import { buildStagedMathPracticeQueue, stagedMathPracticeRoute } from '../src/features/mathematics/stagedMathPracticeQueue';
import { hasExtendedStudyTools, hasStudyRollout, studyFormulaPriority, studyMisconception } from '../src/features/mathematics/mathStudyRollout';
import { summarizeMathLessons } from '../src/features/mathematics/mathCatalogProgress';
import { getLocalDateKey } from '../src/utils/date';
import type { TestRecord } from '../src/types';

const normalize = (prompt: string) => prompt.trim().replace(/\s+/g, ' ').toLowerCase();
const now = new Date('2026-12-29T07:00:00.000Z');
const day = 86400000;
const trackUnit = (row: {track: string;unit: string}) => `${row.track}:${row.unit}`;
const practicePrompts = new Set(FULL_PRACTICE_CATALOG.map(question=>normalize(question.prompt)));
const reservedIds = new Set<string>();
const reservedPrompts = new Set<string>();

assert.equal(new Set(FULL_PRACTICE_CATALOG.map(question=>question.key)).size,FULL_PRACTICE_CATALOG.length);
assert.equal(FULL_PRACTICE_CATALOG.length,PRACTICE_CATALOG.length+MATH_MODULE_PRACTICE.length);
assert.deepEqual(new Set(MATH_MODULE_SKILLS.map(trackUnit)),new Set(MATH_STUDY_LESSONS.map(trackUnit)));
assert.equal(new Set(MATH_MODULE_SKILLS.map(skill=>skill.skillId)).size,MATH_MODULE_SKILLS.length);
assert.deepEqual(new Set(MATH_MODULE_SKILLS.map(skill=>skill.track)),new Set(Object.keys(MATH_STUDY_TRACKS)));
assert.equal(MATH_MODULE_SKILLS.length,69);
assert.equal(MATH_MODULE_PRACTICE.length,897);
for(const question of PRACTICE_QUESTIONS_BY_KEY.values()) {
  assert.equal(resolveLibraryQuestion(question.key,question.revision),question);
}
for(const question of MATH_MODULE_PRACTICE) {
  assert(question.key.endsWith(`:${question.legacyId}`),question.key);
  assert(question.explanation.trim(),question.key);
  assert(question.options.some(option=>option.id===question.correctOptionId),question.key);
  assert.equal(resolveLibraryQuestion(question.key,question.revision),question);
  assert.equal(resolveLibraryQuestion(question.key,'invalid'),undefined);
}

for(const lesson of MATH_STUDY_LESSONS) {
  const pool=MATH_MODULE_PRACTICE.filter(question=>question.topicId===lesson.id);
  assert(pool.length,lesson.id);
  for(const limit of FIRST_PASS_LIMITS) {
    const selection=firstPassByType(pool,limit);
    assert(selection.length>0 && selection.length<=100,lesson.id);
    assert.equal(new Set(selection.map(question=>question.key)).size,selection.length,lesson.id);
    for(const family of new Set(pool.map(question=>question.familyId))) {
      assert.equal(selection.filter(question=>question.familyId===family).length,
        Math.min(limit,pool.filter(question=>question.familyId===family).length),lesson.id);
    }
  }
  const examples=await getMathPracticeExamples(lesson.track,lesson.id);
  assert(examples.length>0,`Missing post-answer lesson examples for ${lesson.id}`);
  const related=await getRelatedMathPracticeExamples(lesson.track,lesson.id);
  assert(related.every(example=>!isModulePracticePrompt(lesson.id,example.problem)),lesson.id);
}

for(const skill of MATH_MODULE_SKILLS) {
  assert.equal(skill.questions.length,6);
  assert.equal(new Set(skill.questions.map(question=>question.familyId)).size,3);
  for(const question of skill.questions) {
    const prompt=normalize(question.prompt);
    assert(!practicePrompts.has(prompt) && !reservedPrompts.has(prompt),question.id);
    assert(!isHeldOutMathMockId(question.id) && !isMathTosDraftId(question.id),question.id);
    assert(!reservedIds.has(question.id),question.id);
    assert.equal(question.options.length,4,question.id);
    assert.equal(new Set(question.options.map(normalize)).size,4,question.id);
    assert(question.explanation.trim() && question.options[question.correctIndex]?.trim(),question.id);
    for(const text of [question.prompt,question.explanation,...question.options]) {
      for(const math of text.matchAll(/\$([^$]+)\$/g)) katex.renderToString(math[1],{throwOnError:true});
    }
    reservedIds.add(question.id);
    reservedPrompts.add(prompt);
  }
  const first=startMathSkillCheck(skill,[],now);
  assert(first);
  assert.equal(new Set(first.items.map(item=>item.questionFamilyId)).size,3);
  const submit=(attempt:NonNullable<typeof first>,at:Date):TestRecord=>({
    ...finishMathSkillCheck(attempt,Object.fromEntries(attempt.items.map(item=>[item.questionId,item.correctOptionId])),'2026-12-29',at),
    id:attempt.attemptId,scorePercent:100,
  });
  const saved=submit(first,now);
  const skipped=finishMathSkillCheck(first,{},'2026-12-29',now);
  assert.equal(skipped.unanswered,3);
  assert.equal(saved.correct,3);
  assert.equal(saved.subjectId,mathSkillCheckSubjectId(skill.track));
  assert.equal(classifyEvidence(saved),'strict-self-attested');
  assert.equal(mathSkillCheckState(skill,[saved],now).evidence.status,'Developing (self-attested)');
  assert.equal(startMathSkillCheck(skill,[saved],new Date(+now+day-1)),null);
  const nextDay=new Date(+now+day);
  const recheck=startMathSkillCheck(skill,[saved],nextDay);
  assert(recheck);
  assert(recheck.items.every(item=>!first.items.some(firstItem=>firstItem.questionId===item.questionId)));
  const finished=mathSkillCheckState(skill,[saved,submit(recheck,nextDay)],nextDay);
  assert.equal(finished.evidence.status,'Consistent (self-attested)');
  assert.equal(finished.questions.length,0);
}

const shellSkill=MATH_MODULE_SKILLS.find(skill=>skill.track==='solid-mensuration'&&skill.unit==='SM-U11')!;
for(const [variant, left, right, height] of [[1,5,9,7],[2,8,14,11]]) {
  const question=shellSkill.questions.find(item=>item.id.endsWith(`:shell-method:v${variant}`))!;
  assert.equal(Number(question.options[question.correctIndex]),height*(right**2-left**2));
  assert(question.explanation.includes(`integrate ${2*height}x from ${left} to ${right}`),question.id);
}

// Construct each prismoid from rectangular ends with straight connecting edges.
// The width and length both vary linearly with height, so integrating their
// product gives a volume independent of the prismoidal-rule explanation.
const prismoidSkill=MATH_MODULE_SKILLS.find(skill=>skill.track==='solid-mensuration'&&skill.unit==='SM-U12')!;
for(const [variant, a, b, c, d, height] of [[1,2,15,7,1,12],[2,3,18,8,2,18]]) {
  const question=prismoidSkill.questions.find(item=>item.id.endsWith(`:prismoid:v${variant}`))!;
  const widthChange=c-a;
  const lengthChange=d-b;
  const volume=height*(6*a*b+3*(a*lengthChange+b*widthChange)+2*widthChange*lengthChange)/6;
  const midsection=(a+c)*(b+d)/4;
  assert(question.prompt.includes(`end areas ${a*b} and ${c*d}, midsection area ${midsection}`),question.id);
  assert.equal(Number(question.options[question.correctIndex]),volume,question.id);
}

// Exercise a migration-free round trip with legacy drafts and more than ten new sets.
const [legacy]=PRACTICE_CATALOG;
const legacyStore=createPracticeSession(emptyPracticeStore(),[legacy],'legacy-algebra-set',now.toISOString());
legacyStore.sessions[0].drafts[legacy.key]=legacy.correctOptionId;
legacyStore.bookmarks.push(legacy.key);
const before=structuredClone(legacyStore);
let state=legacyStore;
for(const [index,track] of Object.keys(MATH_STUDY_TRACKS).entries()) {
  const question=MATH_MODULE_PRACTICE.find(candidate=>candidate.key.startsWith(`math-module:${track}:`))!;
  const id=`module-set-${index}`;
  state=createPracticeSession(state,[question],id,now.toISOString());
  const submitted=recordSessionAnswer(state,id,question.key,question.correctOptionId,question.correctOptionId,question.revision,now.toISOString());
  assert(submitted.accepted,question.key);
  state=endPracticeSession(submitted.store,id,now.toISOString());
}
const memory=new Map<string,string>([[PRACTICE_ENGINE_KEY,JSON.stringify(before)]]);
const storage={getItem:(key:string)=>memory.get(key)??null,setItem:(key:string,value:string)=>{memory.set(key,value)}};
savePracticeStore(storage,state);
const restored=loadPracticeStore(storage);
assert.deepEqual(restored,state);
assert.deepEqual(restored.sessions[0],before.sessions[0]);
assert.deepEqual(restored.bookmarks,before.bookmarks);
console.log(`PASS ${MATH_MODULE_PRACTICE.length} practice IDs and ${MATH_STUDY_LESSONS.length} lesson mappings; ${reservedIds.size} reserved questions across ${MATH_MODULE_SKILLS.length} skills; grading, rechecks, and saved set round trips.`);

assert.equal(new Set(MATH_MODULE_PRACTICE.map(question=>question.legacyId)).size,MATH_MODULE_PRACTICE.length);
for (const track of Object.keys(MATH_PRACTICE_TRACKS) as MathPracticeTrack[]) {
  const pool=mathPracticePool(track);
  const challenge=selectMathDrill('challenge',pool,new Map());
  assert.equal(challenge.length,MATH_CHALLENGE_LENGTH,track);
  assert.equal(new Set(challenge.map(question=>question.key)).size,MATH_CHALLENGE_LENGTH);
  assert(challenge.every(question=>mathPracticeTrackForTopic(question.topicId)===track && !reservedIds.has(question.key)));
  assert.deepEqual(mathPracticePool(track,'missing-skill'),[]);
}

const trigPool=mathPracticePool('trigonometry','trig-angles');
const target=trigPool.find(question=>trigPool.some(other=>other.key!==question.key &&
  other.topicId===question.topicId&&other.familyId===question.familyId))!;
assert(target);
const wrongId=target.options.find(option=>option.id!==target.correctOptionId)!.id;
const started=now.toISOString();
const initial=createPracticeSession(emptyPracticeStore(),[target],'legacy-miss',started);
const firstMiss=recordSessionAnswer(initial,'legacy-miss',target.key,wrongId,target.correctOptionId,target.revision,started).store;
const oldSession=endPracticeSession(firstMiss,'legacy-miss',started);
delete oldSession.sessions[0].answeredAt;
assert(validatePracticeStore(oldSession));
const misses=latestMathPracticeAnswers(trigPool,oldSession);
assert.deepEqual(selectMathDrill('mistakes',trigPool,misses),[target]);
const weak=selectMathDrill('weak',trigPool,misses);
assert(weak.includes(target));
assert(weak[0].key!==target.key);
assert(weak.every(question=>question.topicId===target.topicId&&question.familyId===target.familyId));

const later=new Date(+now+1000).toISOString();
const retry=createPracticeSession(oldSession,[target],'retry',later);
const corrected=recordSessionAnswer(retry,'retry',target.key,target.correctOptionId,target.correctOptionId,target.revision,later).store;
assert.deepEqual(corrected.firstAttempts,oldSession.firstAttempts);
assert.deepEqual(selectMathDrill('mistakes',trigPool,latestMathPracticeAnswers(trigPool,corrected)),[]);
const timed=createPracticeSession(oldSession,[target],'active-timed',later,'timed',90);
const timedAnswer=recordSessionAnswer(timed,'active-timed',target.key,target.correctOptionId,target.correctOptionId,target.revision,later).store;
assert.equal(latestMathPracticeAnswers(trigPool,timedAnswer,undefined,+now+2000).get(target.key)?.correct,false);
assert.equal(latestMathPracticeAnswers(trigPool,timedAnswer,undefined,+now+91000).get(target.key)?.correct,true);
const native={...corrected.firstAttempts[target.key],at:new Date(+now+2000).toISOString(),correct:false};
const nativeStore={...corrected,nativeAttempts:{[target.key]:native}};
assert(validatePracticeStore(nativeStore));
assert.equal(latestMathPracticeAnswers(trigPool,nativeStore).get(target.key)?.correct,false);
assert.deepEqual(nativeStore.sessions[0],oldSession.sessions[0]);
assert(!mathPracticeProgress(trigPool,misses).ready);
assert(mathPracticeProgress(trigPool,new Map(trigPool.map(question=>[question.key,{correct:true,at:+now}]))).ready);
console.log('PASS subject-scoped challenges for 12 tracks, weak-skill selection, mistake resolution, readiness, and legacy attempts.');

const familyId=mathPracticeFamilyId(target);
assert(selectMathDrill('family',trigPool,misses,familyId).every(question=>mathPracticeFamilyId(question)===familyId));
assert.deepEqual(selectMathDrill('trap',trigPool,misses,familyId),[target]);
assert.deepEqual(selectMathDrill('review',trigPool,misses,undefined,+now),[]);
assert.deepEqual(selectMathDrill('review',trigPool,misses,undefined,+now+2*day),[target]);

const quizId=MATH_SCORED_ID_PREFIX+'test';
const quiz=createPracticeSession(oldSession,[target],quizId,later,'independent');
const quizAnswered=recordSessionAnswer(quiz,quizId,target.key,target.correctOptionId,target.correctOptionId,target.revision,later).store;
assert.equal(latestMathPracticeAnswers(trigPool,quizAnswered).get(target.key)?.correct,false);
assert.equal(latestMathPracticeAnswers(trigPool,endPracticeSession(quizAnswered,quizId,later)).get(target.key)?.correct,true);

const paused=togglePracticeTimer(timed,'active-timed',new Date(+now+11_000).toISOString());
assert(validatePracticeStore(paused));
assert(!isPracticeExpired(paused.sessions.at(-1)!,+now+120_000));
assert(!recordSessionAnswer(paused,'active-timed',target.key,target.correctOptionId,target.correctOptionId,target.revision,later).accepted);
const resumed=togglePracticeTimer(paused,'active-timed',new Date(+now+131_000).toISOString());
assert(validatePracticeStore(resumed));
assert.equal(resumed.sessions.at(-1)!.pausedMs,120_000);
assert(!isPracticeExpired(resumed.sessions.at(-1)!,+now+210_999));
assert(isPracticeExpired(resumed.sessions.at(-1)!,+now+211_000));
assert.deepEqual(resumed.sessions[0],oldSession.sessions[0]);
console.log('PASS subskill and trap targeting, spaced-review dates, deferred quiz feedback, and resumable timer pauses.');

const mockTrap = {...target,key:'synthetic-trap',correctOptionId:'0',options:[
  {id:'0',text:'2'},{id:'1',text:'−2'},{id:'2',text:'1/2'},{id:'3',text:'20'},
]};
assert.equal(mathTrapName(mockTrap,'1'),'Opposite sign');
assert.equal(mathTrapName(mockTrap,'2'),'Reciprocal of the answer');
assert.equal(mathTrapName(mockTrap,'3'),'Power-of-ten difference');
const mockSession=createPracticeSession(emptyPracticeStore(),[mockTrap],'trap-test',started);
const mockMiss=recordSessionAnswer(mockSession,'trap-test',mockTrap.key,'1','0',mockTrap.revision,started).store;
const mockOutcomes=latestMathPracticeAnswers([mockTrap],mockMiss);
assert.equal(mockOutcomes.get(mockTrap.key)?.trapCounts?.get('Opposite sign'),1);
assert.deepEqual(selectMathDrill('trap',[mockTrap],mockOutcomes,mathTrapTarget(mathPracticeFamilyId(mockTrap),'Opposite sign')),[mockTrap]);
assert.deepEqual(selectMathDrill('trap',[mockTrap],mockOutcomes,mathTrapTarget(mathPracticeFamilyId(mockTrap),'Power-of-ten difference')),[]);
for(const track of Object.keys(MATH_PRACTICE_TRACKS) as MathPracticeTrack[]){
  const pool=mathPracticePool(track);
  for(const set of MATH_CHALLENGE_SETS){
    const chosen=mathChallengeSet(pool,set.id);
    assert.equal(new Set(chosen.map(question=>question.key)).size,MATH_CHALLENGE_LENGTH);
    assert(chosen.every(question=>pool.includes(question)));
  }
}
console.log('PASS named mistake patterns and all three challenge presets across 12 tracks.');

const plane=mathPracticePool('plane-geometry');
const planeLessons=MATH_STUDY_LESSONS.filter(lesson=>lesson.track==='plane-geometry');
assert.equal(planeLessons.length,35);
assert(planeLessons.every(lesson=>planeMisconception(lesson.id)?.correction));
assert(planeFormulaPriority('GEO-002'));
assert(!planeFormulaPriority('GEO-005'));
for(const set of PLANE_CHALLENGE_SETS){
  const keys=set.items.map(([id])=>'math-module:plane-geometry:'+id);
  assert.equal(new Set(keys).size,5);
  assert.deepEqual(mathChallengeSet(plane,set.id).map(question=>question.key),keys);
  assert.deepEqual(mathChallengeSet(mathPracticePool('solid-mensuration'),set.id),[]);
}
const planeItem=plane.find(question=>question.key==='math-module:plane-geometry:PG-Q002-01')!;
const angleTrap=planeMisconception(planeItem.topicId)!;
assert.equal(mathTrapName(planeItem),angleTrap.title);
assert(selectMathDrill('trap',plane,new Map(),mathTrapTarget(mathPracticeFamilyId(planeItem),angleTrap.title)).includes(planeItem));
const planeWrong=planeItem.options.find(option=>option.id!==planeItem.correctOptionId)!.id;
const planeSession=createPracticeSession(emptyPracticeStore(),[planeItem],'legacy-plane-miss',started);
const planeMiss=recordSessionAnswer(planeSession,'legacy-plane-miss',planeItem.key,planeWrong,planeItem.correctOptionId,planeItem.revision,started).store;
assert.deepEqual(buildStagedMathPracticeQueue(planeMiss,[],getLocalDateKey(now),+now),[]);
const laterPlane=new Date(+now+3*day);
const [planeDue]=buildStagedMathPracticeQueue(planeMiss,[],getLocalDateKey(laterPlane),+laterPlane);
assert.equal(planeDue.topic.id,'PG-U01');
assert.equal(planeDue.topic.mastery,1);
assert.equal(planeDue.suggestedQuestionCount,1);
assert.deepEqual(stagedMathPracticeRoute(planeDue.topic),{track:'plane-geometry',lessonId:'GEO-001'});
assert(hasExtendedStudyTools('trigonometry'));
assert(hasExtendedStudyTools('plane-geometry'));
const [planeLessonWithMiss]=summarizeMathLessons('plane-geometry',planeMiss,+laterPlane).filter(lesson=>lesson.misses>0);
assert.deepEqual(planeLessonWithMiss,{id:planeItem.topicId,groupId:'PG-U01',title:planeItem.topic,
  attempted:1,misses:1,due:1,accuracy:0,ready:false});
const retryAt=laterPlane.toISOString();
const planeRetry=createPracticeSession(planeMiss,[planeItem],'plane-retry',retryAt);
const planeCorrected=recordSessionAnswer(planeRetry,'plane-retry',planeItem.key,planeItem.correctOptionId,planeItem.correctOptionId,planeItem.revision,retryAt).store;
assert(summarizeMathLessons('plane-geometry',planeCorrected,+laterPlane).every(lesson=>!lesson.misses&&!lesson.due));
console.log('PASS Plane Geometry lesson guidance, curated sets, Core priority, daily review routing, and lesson-level progress.');

const solid=mathPracticePool('solid-mensuration');
const solidLessons=MATH_STUDY_LESSONS.filter(lesson=>lesson.track==='solid-mensuration');
assert.equal(solidLessons.length,43);
assert(solidLessons.every(lesson=>solidMisconception(lesson.id)?.correction));
assert(solidFormulaPriority('GEO-047'));
assert(!solidFormulaPriority('GEO-052'));
for(const set of SOLID_CHALLENGE_SETS){
  const keys=set.items.map(([id])=>'math-module:solid-mensuration:'+id);
  assert.equal(new Set(keys).size,5);
  assert.deepEqual(mathChallengeSet(solid,set.id).map(question=>question.key),keys);
  assert.deepEqual(mathChallengeSet(plane,set.id),[]);
}
const solidItem=solid.find(question=>question.key==='math-module:solid-mensuration:SMP-047-01')!;
const radiusTrap=solidMisconception(solidItem.topicId)!;
assert.equal(mathTrapName(solidItem),radiusTrap.title);
assert(selectMathDrill('trap',solid,new Map(),mathTrapTarget(mathPracticeFamilyId(solidItem),radiusTrap.title)).includes(solidItem));
const solidWrong=solidItem.options.find(option=>option.id!==solidItem.correctOptionId)!.id;
const solidSession=createPracticeSession(emptyPracticeStore(),[solidItem],'legacy-solid-miss',started);
const solidMiss=recordSessionAnswer(solidSession,'legacy-solid-miss',solidItem.key,solidWrong,solidItem.correctOptionId,solidItem.revision,started).store;
assert.deepEqual(buildStagedMathPracticeQueue(solidMiss,[],getLocalDateKey(now),+now),[]);
const laterSolid=new Date(+now+3*day);
const [solidDue]=buildStagedMathPracticeQueue(solidMiss,[],getLocalDateKey(laterSolid),+laterSolid);
assert.equal(solidDue.topic.id,'SM-U03');
assert.equal(solidDue.topic.mastery,1);
assert.equal(solidDue.suggestedQuestionCount,1);
assert.deepEqual(stagedMathPracticeRoute(solidDue.topic),{track:'solid-mensuration',lessonId:'GEO-046'});
assert(hasExtendedStudyTools('solid-mensuration'));
const [solidLessonWithMiss]=summarizeMathLessons('solid-mensuration',solidMiss,+laterSolid).filter(lesson=>lesson.misses>0);
assert.deepEqual(solidLessonWithMiss,{id:solidItem.topicId,groupId:'SM-U03',title:solidItem.topic,
  attempted:1,misses:1,due:1,accuracy:0,ready:false});
const solidRetryAt=laterSolid.toISOString();
const solidRetry=createPracticeSession(solidMiss,[solidItem],'solid-retry',solidRetryAt);
const solidCorrected=recordSessionAnswer(solidRetry,'solid-retry',solidItem.key,solidItem.correctOptionId,solidItem.correctOptionId,solidItem.revision,solidRetryAt).store;
assert(summarizeMathLessons('solid-mensuration',solidCorrected,+laterSolid).every(lesson=>!lesson.misses&&!lesson.due));
console.log('PASS Solid Mensuration lesson guidance, curated sets, Core priority, daily review routing, and lesson-level progress.');

const analytic=mathPracticePool('analytic-geometry');
const analyticLessons=MATH_STUDY_LESSONS.filter(lesson=>lesson.track==='analytic-geometry');
assert.equal(analyticLessons.length,27);
assert(analyticLessons.every(lesson=>analyticMisconception(lesson.id)?.correction));
assert(analyticFormulaPriority('GEO-082'));
assert(!analyticFormulaPriority('GEO-096'));
for(const set of ANALYTIC_CHALLENGE_SETS){
  const keys=set.items.map(([id])=>'math-module:analytic-geometry:'+id);
  assert.equal(new Set(keys).size,5);
  assert.deepEqual(mathChallengeSet(analytic,set.id).map(question=>question.key),keys);
  assert.deepEqual(mathChallengeSet(solid,set.id),[]);
}
const analyticItem=analytic.find(question=>question.key==='math-module:analytic-geometry:AG-Q082-01')!;
const slopeTrap=analyticMisconception(analyticItem.topicId)!;
assert.equal(mathTrapName(analyticItem),slopeTrap.title);
assert(selectMathDrill('trap',analytic,new Map(),mathTrapTarget(mathPracticeFamilyId(analyticItem),slopeTrap.title)).includes(analyticItem));
const analyticWrong=analyticItem.options.find(option=>option.id!==analyticItem.correctOptionId)!.id;
const analyticSession=createPracticeSession(emptyPracticeStore(),[analyticItem],'legacy-analytic-miss',started);
const analyticMiss=recordSessionAnswer(analyticSession,'legacy-analytic-miss',analyticItem.key,analyticWrong,analyticItem.correctOptionId,analyticItem.revision,started).store;
assert.deepEqual(buildStagedMathPracticeQueue(analyticMiss,[],getLocalDateKey(now),+now),[]);
const laterAnalytic=new Date(+now+3*day);
const [analyticDue]=buildStagedMathPracticeQueue(analyticMiss,[],getLocalDateKey(laterAnalytic),+laterAnalytic);
assert.equal(analyticDue.topic.id,'AG-U02');
assert.equal(analyticDue.topic.mastery,1);
assert.equal(analyticDue.suggestedQuestionCount,1);
assert.deepEqual(stagedMathPracticeRoute(analyticDue.topic),{track:'analytic-geometry',lessonId:'GEO-082'});
assert(hasExtendedStudyTools('analytic-geometry'));
const [analyticLessonWithMiss]=summarizeMathLessons('analytic-geometry',analyticMiss,+laterAnalytic).filter(lesson=>lesson.misses>0);
assert.deepEqual(analyticLessonWithMiss,{id:analyticItem.topicId,groupId:'AG-U02',title:analyticItem.topic,
  attempted:1,misses:1,due:1,accuracy:0,ready:false});
const analyticRetryAt=laterAnalytic.toISOString();
const analyticRetry=createPracticeSession(analyticMiss,[analyticItem],'analytic-retry',analyticRetryAt);
const analyticCorrected=recordSessionAnswer(analyticRetry,'analytic-retry',analyticItem.key,analyticItem.correctOptionId,analyticItem.correctOptionId,analyticItem.revision,analyticRetryAt).store;
assert(summarizeMathLessons('analytic-geometry',analyticCorrected,+laterAnalytic).every(lesson=>!lesson.misses&&!lesson.due));
console.log('PASS Analytic Geometry lesson guidance, curated sets, Core priority, daily review routing, and lesson-level progress.');

const statistics=mathPracticePool('probability-statistics');
const statisticsLessons=MATH_STUDY_LESSONS.filter(lesson=>lesson.track==='probability-statistics');
assert.equal(statisticsLessons.length,80);
assert(statisticsLessons.every(lesson=>psMisconception(lesson.id)?.correction));
assert(psFormulaPriority('PS06-03'));
assert(!psFormulaPriority('PS03-02'));
for(const set of PS_CHALLENGE_SETS){
  const keys=set.items.map(([id])=>'math-module:probability-statistics:'+id);
  assert.equal(new Set(keys).size,5);
  assert.deepEqual(mathChallengeSet(statistics,set.id).map(question=>question.key),keys);
  assert.deepEqual(mathChallengeSet(analytic,set.id),[]);
}
const statisticsItem=statistics.find(question=>question.key==='math-module:probability-statistics:PS06-03-P01')!;
const pValueTrap=psMisconception(statisticsItem.topicId)!;
assert.equal(mathTrapName(statisticsItem),pValueTrap.title);
assert(selectMathDrill('trap',statistics,new Map(),mathTrapTarget(mathPracticeFamilyId(statisticsItem),pValueTrap.title)).includes(statisticsItem));
const statisticsWrong=statisticsItem.options.find(option=>option.id!==statisticsItem.correctOptionId)!.id;
const statisticsSession=createPracticeSession(emptyPracticeStore(),[statisticsItem],'legacy-statistics-miss',started);
const statisticsMiss=recordSessionAnswer(statisticsSession,'legacy-statistics-miss',statisticsItem.key,statisticsWrong,statisticsItem.correctOptionId,statisticsItem.revision,started).store;
assert.deepEqual(buildStagedMathPracticeQueue(statisticsMiss,[],getLocalDateKey(now),+now),[]);
const laterStatistics=new Date(+now+3*day);
const [statisticsDue]=buildStagedMathPracticeQueue(statisticsMiss,[],getLocalDateKey(laterStatistics),+laterStatistics);
assert.equal(statisticsDue.topic.id,'PS06');
assert.equal(statisticsDue.topic.mastery,1);
assert.equal(statisticsDue.suggestedQuestionCount,1);
assert.deepEqual(stagedMathPracticeRoute(statisticsDue.topic),{track:'probability-statistics',lessonId:'PS06-01'});
assert(hasExtendedStudyTools('probability-statistics'));
const [statisticsLessonWithMiss]=summarizeMathLessons('probability-statistics',statisticsMiss,+laterStatistics).filter(lesson=>lesson.misses>0);
assert.deepEqual(statisticsLessonWithMiss,{id:statisticsItem.topicId,groupId:'PS06',title:statisticsItem.topic,
  attempted:1,misses:1,due:1,accuracy:0,ready:false});
const statisticsRetryAt=laterStatistics.toISOString();
const statisticsRetry=createPracticeSession(statisticsMiss,[statisticsItem],'statistics-retry',statisticsRetryAt);
const statisticsCorrected=recordSessionAnswer(statisticsRetry,'statistics-retry',statisticsItem.key,statisticsItem.correctOptionId,statisticsItem.correctOptionId,statisticsItem.revision,statisticsRetryAt).store;
assert(summarizeMathLessons('probability-statistics',statisticsCorrected,+laterStatistics).every(lesson=>!lesson.misses&&!lesson.due));
console.log('PASS Probability & Statistics lesson guidance, curated sets, syllabus priority, daily review routing, and lesson-level progress.');

const differential=mathPracticePool('differential-calculus');
const differentialLessons=MATH_STUDY_LESSONS.filter(lesson=>lesson.track==='differential-calculus');
assert.equal(differentialLessons.length,45);
assert(differentialLessons.every(lesson=>dcMisconception(lesson.id)?.correction));
assert(dcFormulaPriority('dc04-01'));
assert(!dcFormulaPriority('dc04-08'));
assert(!dcFormulaPriority('ic04-01'));
for(const set of DC_CHALLENGE_SETS){
  const keys=set.items.map(([id])=>'math-module:differential-calculus:'+id);
  assert.equal(new Set(keys).size,5);
  assert.deepEqual(mathChallengeSet(differential,set.id).map(question=>question.key),keys);
  assert.deepEqual(mathChallengeSet(mathPracticePool('integral-calculus'),set.id),[]);
}
const differentialItem=differential.find(question=>question.key==='math-module:differential-calculus:dc04-q016')!;
const slopeRatioTrap=dcMisconception(differentialItem.topicId)!;
assert.equal(mathTrapName(differentialItem),slopeRatioTrap.title);
assert(selectMathDrill('trap',differential,new Map(),mathTrapTarget(mathPracticeFamilyId(differentialItem),slopeRatioTrap.title)).includes(differentialItem));
const differentialWrong=differentialItem.options.find(option=>option.id!==differentialItem.correctOptionId)!.id;
const differentialSession=createPracticeSession(emptyPracticeStore(),[differentialItem],'legacy-differential-miss',started);
const differentialMiss=recordSessionAnswer(differentialSession,'legacy-differential-miss',differentialItem.key,differentialWrong,differentialItem.correctOptionId,differentialItem.revision,started).store;
assert.deepEqual(buildStagedMathPracticeQueue(differentialMiss,[],getLocalDateKey(now),+now),[]);
const laterDifferential=new Date(+now+3*day);
const [differentialDue]=buildStagedMathPracticeQueue(differentialMiss,[],getLocalDateKey(laterDifferential),+laterDifferential);
assert.equal(differentialDue.topic.id,'DC04');
assert.equal(differentialDue.topic.mastery,1);
assert.equal(differentialDue.suggestedQuestionCount,1);
assert.deepEqual(stagedMathPracticeRoute(differentialDue.topic),{track:'differential-calculus',lessonId:'dc04-01'});
assert(hasExtendedStudyTools('differential-calculus'));
assert(!stagedMathPracticeRoute({id:'top-limits',subjectId:'subj-math-calc'}));
assert(!stagedMathPracticeRoute({id:'top-derivatives',subjectId:'subj-math-calc'}));
const [differentialLessonWithMiss]=summarizeMathLessons('differential-calculus',differentialMiss,+laterDifferential).filter(lesson=>lesson.misses>0);
assert.deepEqual(differentialLessonWithMiss,{id:differentialItem.topicId,groupId:'DC04',title:differentialItem.topic,
  attempted:1,misses:1,due:1,accuracy:0,ready:false});
const differentialRetryAt=laterDifferential.toISOString();
const differentialRetry=createPracticeSession(differentialMiss,[differentialItem],'differential-retry',differentialRetryAt);
const differentialCorrected=recordSessionAnswer(differentialRetry,'differential-retry',differentialItem.key,
  differentialItem.correctOptionId,differentialItem.correctOptionId,differentialItem.revision,differentialRetryAt).store;
assert(summarizeMathLessons('differential-calculus',differentialCorrected,+laterDifferential).every(lesson=>!lesson.misses&&!lesson.due));
console.log('PASS Differential Calculus lesson guidance, curated sets, formula priority, daily review routing, and lesson-level progress.');

assert(hasStudyRollout('integral-calculus'));
assert(hasExtendedStudyTools('integral-calculus'));
const integral=mathPracticePool('integral-calculus');
const integralLessons=MATH_STUDY_LESSONS.filter(lesson=>lesson.track==='integral-calculus');
assert.equal(integralLessons.length,45);
assert(integral.every(question=>studyMisconception(question)?.correction));
assert.equal(integralLessons.filter(lesson=>studyFormulaPriority('integral-calculus',lesson.id)).length,20);
assert(studyFormulaPriority('integral-calculus','ic04-01'));
assert(!studyFormulaPriority('integral-calculus','ic04-08'));
assert(!studyFormulaPriority('integral-calculus','dc04-01'));
assert.deepEqual(IC_CHALLENGE_SETS.map(set=>set.seconds),[90,150,240]);
assert.equal(new Set(IC_CHALLENGE_SETS.flatMap(set=>set.items.map(([id])=>id))).size,15);
for(const set of IC_CHALLENGE_SETS){
  const keys=set.items.map(([id])=>'math-module:integral-calculus:'+id);
  assert.equal(keys.length,5);
  assert.deepEqual(mathChallengeSet(integral,set.id).map(question=>question.key),keys);
  assert.deepEqual(mathChallengeSet(differential,set.id),[]);
}
const integralItem=integral.find(question=>question.key==='math-module:integral-calculus:ic04-q041')!;
const areaTrap=studyMisconception(integralItem)!;
assert.equal(mathTrapName(integralItem),areaTrap.title);
assert(selectMathDrill('trap',integral,new Map(),mathTrapTarget(mathPracticeFamilyId(integralItem),areaTrap.title)).includes(integralItem));
const integralWrong=integralItem.options.find(option=>option.id!==integralItem.correctOptionId)!.id;
const integralSession=createPracticeSession(emptyPracticeStore(),[integralItem],'legacy-integral-miss',started);
const integralMiss=recordSessionAnswer(integralSession,'legacy-integral-miss',integralItem.key,integralWrong,integralItem.correctOptionId,integralItem.revision,started).store;
assert.deepEqual(buildStagedMathPracticeQueue(integralMiss,[],getLocalDateKey(now),+now),[]);
const laterIntegral=new Date(+now+3*day);
const [integralDue]=buildStagedMathPracticeQueue(integralMiss,[],getLocalDateKey(laterIntegral),+laterIntegral);
assert.equal(integralDue.topic.id,'IC04');
assert.equal(integralDue.topic.mastery,1);
assert.equal(integralDue.suggestedQuestionCount,1);
assert.deepEqual(stagedMathPracticeRoute(integralDue.topic),{track:'integral-calculus',lessonId:'ic04-01'});
const integralLessonsWithMisses=summarizeMathLessons('integral-calculus',integralMiss,+laterIntegral).filter(lesson=>lesson.misses>0);
assert.deepEqual(integralLessonsWithMisses,[{id:integralItem.topicId,groupId:'IC04',title:integralItem.topic,
  attempted:1,misses:1,due:1,accuracy:0,ready:false}]);
const integralRetryAt=laterIntegral.toISOString();
const integralRetry=createPracticeSession(integralMiss,[integralItem],'integral-retry',integralRetryAt);
const integralCorrected=recordSessionAnswer(integralRetry,'integral-retry',integralItem.key,
  integralItem.correctOptionId,integralItem.correctOptionId,integralItem.revision,integralRetryAt).store;
assert(summarizeMathLessons('integral-calculus',integralCorrected,+laterIntegral).every(lesson=>!lesson.misses&&!lesson.due));
console.log('PASS Integral Calculus lesson guidance, curated sets, formula priority, daily review routing, and lesson-level progress.');

assert(hasStudyRollout('differential-equations'));
assert(hasExtendedStudyTools('differential-equations'));
const equations=mathPracticePool('differential-equations');
const equationLessons=MATH_STUDY_LESSONS.filter(lesson=>lesson.track==='differential-equations');
assert.equal(equationLessons.length,54);
assert(equationLessons.every(lesson=>deMisconception(lesson.id)?.correction));
assert(equations.every(question=>studyMisconception(question)?.correction));
assert.equal(equationLessons.filter(lesson=>studyFormulaPriority('differential-equations',lesson.id)).length,28);
assert(studyFormulaPriority('differential-equations','de06-02'));
assert(!studyFormulaPriority('differential-equations','de06-08'));
assert(!studyFormulaPriority('differential-equations','ic04-01'));
assert.deepEqual(DE_CHALLENGE_SETS.map(set=>set.seconds),[90,150,240]);
assert.equal(new Set(DE_CHALLENGE_SETS.flatMap(set=>set.items.map(([id])=>id))).size,15);
for(const set of DE_CHALLENGE_SETS){
  const keys=set.items.map(([id])=>'math-module:differential-equations:'+id);
  assert.equal(keys.length,5);
  assert.deepEqual(mathChallengeSet(equations,set.id).map(question=>question.key),keys);
  assert.deepEqual(mathChallengeSet(integral,set.id),[]);
}
const equationItem=equations.find(question=>question.key==='math-module:differential-equations:de06-02-q01')!;
const transformTrap=studyMisconception(equationItem)!;
assert.equal(mathTrapName(equationItem),transformTrap.title);
assert(selectMathDrill('trap',equations,new Map(),mathTrapTarget(mathPracticeFamilyId(equationItem),transformTrap.title)).includes(equationItem));
const equationWrong=equationItem.options.find(option=>option.id!==equationItem.correctOptionId)!.id;
const equationSession=createPracticeSession(emptyPracticeStore(),[equationItem],'legacy-equations-miss',started);
const equationMiss=recordSessionAnswer(equationSession,'legacy-equations-miss',equationItem.key,equationWrong,equationItem.correctOptionId,equationItem.revision,started).store;
assert.deepEqual(buildStagedMathPracticeQueue(equationMiss,[],getLocalDateKey(now),+now),[]);
const laterEquations=new Date(+now+3*day);
const [equationDue]=buildStagedMathPracticeQueue(equationMiss,[],getLocalDateKey(laterEquations),+laterEquations);
assert.equal(equationDue.topic.id,'DE06');
assert.equal(equationDue.topic.mastery,1);
assert.equal(equationDue.suggestedQuestionCount,1);
assert.deepEqual(stagedMathPracticeRoute(equationDue.topic),{track:'differential-equations',lessonId:'de06-01'});
const equationLessonsWithMisses=summarizeMathLessons('differential-equations',equationMiss,+laterEquations).filter(lesson=>lesson.misses>0);
assert.deepEqual(equationLessonsWithMisses,[{id:equationItem.topicId,groupId:'DE06',title:equationItem.topic,
  attempted:1,misses:1,due:1,accuracy:0,ready:false}]);
const equationRetryAt=laterEquations.toISOString();
const equationRetry=createPracticeSession(equationMiss,[equationItem],'equations-retry',equationRetryAt);
const equationCorrected=recordSessionAnswer(equationRetry,'equations-retry',equationItem.key,
  equationItem.correctOptionId,equationItem.correctOptionId,equationItem.revision,equationRetryAt).store;
assert(summarizeMathLessons('differential-equations',equationCorrected,+laterEquations).every(lesson=>!lesson.misses&&!lesson.due));
assert.deepEqual(buildStagedMathPracticeQueue(equationCorrected,[],getLocalDateKey(laterEquations),+laterEquations),[]);
console.log('PASS Differential Equations lesson guidance, curated sets, formula priority, daily review routing, and lesson-level progress.');

assert(hasStudyRollout('advanced-engineering-math'));
assert(hasExtendedStudyTools('advanced-engineering-math'));
const advanced=mathPracticePool('advanced-engineering-math');
const advancedLessons=MATH_STUDY_LESSONS.filter(lesson=>lesson.track==='advanced-engineering-math');
assert.equal(advancedLessons.length,49);
assert(advancedLessons.every(lesson=>aemMisconception(lesson.id)?.correction));
assert(advanced.every(question=>studyMisconception(question)?.correction));
assert.equal(advancedLessons.filter(lesson=>studyFormulaPriority('advanced-engineering-math',lesson.id)).length,28);
assert(studyFormulaPriority('advanced-engineering-math','aem03-01'));
assert(!studyFormulaPriority('advanced-engineering-math','aem03-08'));
assert(!studyFormulaPriority('advanced-engineering-math','de06-02'));
assert.deepEqual(AEM_CHALLENGE_SETS.map(set=>set.seconds),[90,150,240]);
assert.equal(new Set(AEM_CHALLENGE_SETS.flatMap(set=>set.items.map(([id])=>id))).size,15);
for(const set of AEM_CHALLENGE_SETS){
  const keys=set.items.map(([id])=>'math-module:advanced-engineering-math:'+id);
  assert.equal(keys.length,5);
  assert.deepEqual(mathChallengeSet(advanced,set.id).map(question=>question.key),keys);
  assert.deepEqual(mathChallengeSet(equations,set.id),[]);
}
const advancedItem=advanced.find(question=>question.key==='math-module:advanced-engineering-math:aem03-01-q01')!;
const fourierTrap=studyMisconception(advancedItem)!;
assert.equal(mathTrapName(advancedItem),fourierTrap.title);
assert(selectMathDrill('trap',advanced,new Map(),mathTrapTarget(mathPracticeFamilyId(advancedItem),fourierTrap.title)).includes(advancedItem));
const advancedWrong=advancedItem.options.find(option=>option.id!==advancedItem.correctOptionId)!.id;
const legacyAdvanced:AEMPracticeHistory={version:1,questions:{
  [advancedItem.legacyId]:{attempts:1,correct:0,incorrect:1,lastSelected:Number(advancedWrong),lastCorrect:false,lastAt:started},
}};
const savedHistory=structuredClone(legacyAdvanced);
const emptyStore=emptyPracticeStore();
assert.deepEqual(buildStagedMathPracticeQueue(emptyStore,[],getLocalDateKey(now),+now,legacyAdvanced),[]);
const laterAdvanced=new Date(+now+3*day);
const laterDate=getLocalDateKey(laterAdvanced);
const [advancedDue]=buildStagedMathPracticeQueue(emptyStore,[],laterDate,+laterAdvanced,legacyAdvanced);
assert.equal(advancedDue.topic.id,'AEM03');
assert.equal(advancedDue.topic.mastery,1);
assert.equal(advancedDue.suggestedQuestionCount,1);
assert.deepEqual(stagedMathPracticeRoute(advancedDue.topic),{track:'advanced-engineering-math',lessonId:'aem03-01'});
const advancedLessonsWithMisses=summarizeMathLessons('advanced-engineering-math',emptyStore,+laterAdvanced,legacyAdvanced)
  .filter(lesson=>lesson.misses>0);
assert.deepEqual(advancedLessonsWithMisses,[{id:advancedItem.topicId,groupId:'AEM03',title:advancedItem.topic,
  attempted:1,misses:1,due:1,accuracy:0,ready:false}]);
const advancedMissSession=createPracticeSession(emptyStore,[advancedItem],'advanced-miss',started);
const advancedMiss=recordSessionAnswer(advancedMissSession,'advanced-miss',advancedItem.key,advancedWrong,
  advancedItem.correctOptionId,advancedItem.revision,started).store;
assert.deepEqual(summarizeMathLessons('advanced-engineering-math',advancedMiss,+laterAdvanced,legacyAdvanced)
  .filter(lesson=>lesson.misses>0),advancedLessonsWithMisses);
const currentAttempt=laterAdvanced.toISOString();
const advancedSession=createPracticeSession(emptyStore,[advancedItem],'advanced-correction',currentAttempt);
const correctedAdvanced=recordSessionAnswer(advancedSession,'advanced-correction',advancedItem.key,
  advancedItem.correctOptionId,advancedItem.correctOptionId,advancedItem.revision,currentAttempt).store;
assert.deepEqual(buildStagedMathPracticeQueue(correctedAdvanced,[],laterDate,+laterAdvanced,legacyAdvanced),[]);
assert(summarizeMathLessons('advanced-engineering-math',correctedAdvanced,+laterAdvanced,legacyAdvanced)
  .every(lesson=>!lesson.misses&&!lesson.due));
assert.deepEqual(legacyAdvanced,savedHistory);
console.log('PASS Advanced Engineering Mathematics lesson guidance, curated sets, formula priority, and lesson progress from legacy and current practice.');

assert(hasStudyRollout('electromagnetic-math'));
assert(hasExtendedStudyTools('electromagnetic-math'));
const electromagnetic=mathPracticePool('electromagnetic-math');
const electromagneticLessons=MATH_STUDY_LESSONS.filter(lesson=>lesson.track==='electromagnetic-math');
assert.equal(electromagneticLessons.length,3);
assert(electromagneticLessons.every(lesson=>emMisconception(lesson.id)?.correction));
assert.equal(electromagnetic.length,18);
assert(electromagnetic.every(question=>studyMisconception(question)?.correction));
assert.deepEqual(electromagneticLessons.filter(lesson=>studyFormulaPriority('electromagnetic-math',lesson.id)).map(lesson=>lesson.id),[
  'shared-math-vector-analysis','shared-math-field-derivatives',
]);
assert(!studyFormulaPriority('electromagnetic-math','aem03-01'));
assert.deepEqual(EM_CHALLENGE_SETS.map(set=>set.seconds),[90,150,240]);
assert.equal(new Set(EM_CHALLENGE_SETS.flatMap(set=>set.items.map(([id])=>id))).size,15);
const signals=mathPracticePool('signal-processing-math');
for(const set of EM_CHALLENGE_SETS){
  const keys=set.items.map(([id])=>'math-module:electromagnetic-math:'+id);
  assert.equal(keys.length,5);
  assert.deepEqual(mathChallengeSet(electromagnetic,set.id).map(question=>question.key),keys);
  assert.deepEqual(mathChallengeSet(signals,set.id),[]);
}
const emCoaching = new Map<string, string>(EM_CHALLENGE_SETS.flatMap(set=>[...set.items]));
for (const [id, method] of [
  ['shared-math-a-03', /dot-product rule.*along the path/],
  ['shared-math-b-02', /zero dot product.*z-component of the torque/],
  ['shared-math-b-03', /scalar triple product.*[Ss]wapping two vectors reverses/],
  ['shared-math-a-06', /divergence and the z-component of the curl separately/],
  ['shared-math-b-09', /Green’s circulation.*annulus.*inner boundary runs clockwise/],
] as const) {
  assert.match(emCoaching.get(id) ?? '', method, id);
}
const emItem=electromagnetic.find(question=>question.key==='math-module:electromagnetic-math:shared-math-a-07')!;
const orientationTrap=studyMisconception(emItem)!;
assert.equal(mathTrapName(emItem),orientationTrap.title);
assert(selectMathDrill('trap',electromagnetic,new Map(),mathTrapTarget(mathPracticeFamilyId(emItem),orientationTrap.title)).includes(emItem));
const emWrong=emItem.options.find(option=>option.id!==emItem.correctOptionId)!.id;
const emAttempt={questionKey:emItem.key,revision:emItem.revision,chosenOptionId:emWrong,
  correct:false,at:started,assisted:true,sessionId:'native-'+emItem.key};
const emStore={...emptyPracticeStore(),firstAttempts:{[emItem.key]:emAttempt},nativeAttempts:{[emItem.key]:emAttempt}};
assert.deepEqual(buildStagedMathPracticeQueue(emStore,[],getLocalDateKey(now),+now),[]);
const laterEm=new Date(+now+3*day);
const [emDue]=buildStagedMathPracticeQueue(emStore,[],getLocalDateKey(laterEm),+laterEm);
assert.equal(emDue.topic.id,'6.3');
assert.equal(emDue.topic.mastery,1);
assert.equal(emDue.suggestedQuestionCount,1);
assert.deepEqual(stagedMathPracticeRoute(emDue.topic),{track:'electromagnetic-math',lessonId:'shared-math-integral-theorems'});
const emLessonsWithMisses=summarizeMathLessons('electromagnetic-math',emStore,+laterEm).filter(lesson=>lesson.misses>0);
assert.deepEqual(emLessonsWithMisses,[{id:emItem.topicId,groupId:'6.3',title:emItem.topic,
  attempted:1,misses:1,due:1,accuracy:0,ready:false}]);
const emRetryAt=laterEm.toISOString();
const emRetry=createPracticeSession(emStore,[emItem],'electromagnetic-retry',emRetryAt);
const emCorrected=recordSessionAnswer(emRetry,'electromagnetic-retry',emItem.key,
  emItem.correctOptionId,emItem.correctOptionId,emItem.revision,emRetryAt).store;
assert(summarizeMathLessons('electromagnetic-math',emCorrected,+laterEm).every(lesson=>!lesson.misses&&!lesson.due));
assert.deepEqual(buildStagedMathPracticeQueue(emCorrected,[],getLocalDateKey(laterEm),+laterEm),[]);
console.log('PASS Electromagnetic Mathematics lesson guidance, curated sets, formula priority, and lesson progress from native practice.');

assert(hasStudyRollout('signal-processing-math'));
assert(hasExtendedStudyTools('signal-processing-math'));
const signalLessons=MATH_STUDY_LESSONS.filter(lesson=>lesson.track==='signal-processing-math');
assert.equal(signalLessons.length,3);
assert(signalLessons.every(lesson=>signalMisconception(lesson.id)?.correction));
assert.equal(signals.length,16);
assert(signals.every(question=>studyMisconception(question)?.correction));
assert.deepEqual(signalLessons.filter(lesson=>studyFormulaPriority('signal-processing-math',lesson.id)).map(lesson=>lesson.id),[
  'shared-math-z-transforms','shared-math-convolution',
]);
assert(!studyFormulaPriority('signal-processing-math','shared-math-vector-analysis'));
assert.deepEqual(SIGNAL_CHALLENGE_SETS.map(set=>set.seconds),[90,150,240]);
assert.equal(new Set(SIGNAL_CHALLENGE_SETS.flatMap(set=>set.items.map(([id])=>id))).size,15);
for(const set of SIGNAL_CHALLENGE_SETS){
  const keys=set.items.map(([id])=>'math-module:signal-processing-math:'+id);
  assert.equal(keys.length,5);
  assert.deepEqual(mathChallengeSet(signals,set.id).map(question=>question.key),keys);
  assert.deepEqual(mathChallengeSet(electromagnetic,set.id),[]);
}
const signalCoaching = new Map<string, string>(SIGNAL_CHALLENGE_SETS.flatMap(set=>[...set.items]));
for (const [id, method] of [
  ['shared-math-a-10', /exterior region.*unit circle/],
  ['shared-math-a-13', /first nonzero indices.*last nonzero indices/],
  ['shared-math-a-14', /recover the taps in order.*last measured output/],
  ['shared-math-b-13', /advanced by three samples.*Time invariance.*same advance/],
  ['shared-math-a-15', /zero lag.*squared magnitudes.*autocorrelation/],
  ['shared-math-a-16', /reverses the lag and conjugates/],
  ['shared-math-a-17', /x\[ℓ\].*x\[ℓ\+1\].*magnitudes.*signed correlation/],
  ['shared-math-b-16', /at every lag by 3.*preserves the ordering and ties/],
] as const) {
  assert.match(signalCoaching.get(id) ?? '', method, id);
}
const signalItem=signals.find(question=>question.key==='math-module:signal-processing-math:shared-math-a-15')!;
const lagTrap=studyMisconception(signalItem)!;
assert.equal(mathTrapName(signalItem),lagTrap.title);
assert(selectMathDrill('trap',signals,new Map(),mathTrapTarget(mathPracticeFamilyId(signalItem),lagTrap.title)).includes(signalItem));
const signalWrong=signalItem.options.find(option=>option.id!==signalItem.correctOptionId)!.id;
const signalAttempt={questionKey:signalItem.key,revision:signalItem.revision,chosenOptionId:signalWrong,
  correct:false,at:started,assisted:true,sessionId:'native-'+signalItem.key};
const signalStore={...emptyPracticeStore(),firstAttempts:{[signalItem.key]:signalAttempt},nativeAttempts:{[signalItem.key]:signalAttempt}};
assert.deepEqual(buildStagedMathPracticeQueue(signalStore,[],getLocalDateKey(now),+now),[]);
const laterSignal=new Date(+now+3*day);
const [signalDue]=buildStagedMathPracticeQueue(signalStore,[],getLocalDateKey(laterSignal),+laterSignal);
assert.equal(signalDue.topic.id,'7.3');
assert.equal(signalDue.topic.mastery,1);
assert.equal(signalDue.suggestedQuestionCount,1);
assert.deepEqual(stagedMathPracticeRoute(signalDue.topic),{track:'signal-processing-math',lessonId:'shared-math-correlation'});
const signalLessonsWithMisses=summarizeMathLessons('signal-processing-math',signalStore,+laterSignal).filter(lesson=>lesson.misses>0);
assert.deepEqual(signalLessonsWithMisses,[{id:signalItem.topicId,groupId:'7.3',title:signalItem.topic,
  attempted:1,misses:1,due:1,accuracy:0,ready:false}]);
const signalRetryAt=laterSignal.toISOString();
const signalRetry=createPracticeSession(signalStore,[signalItem],'signal-processing-retry',signalRetryAt);
const signalCorrected=recordSessionAnswer(signalRetry,'signal-processing-retry',signalItem.key,
  signalItem.correctOptionId,signalItem.correctOptionId,signalItem.revision,signalRetryAt).store;
assert(summarizeMathLessons('signal-processing-math',signalCorrected,+laterSignal).every(lesson=>!lesson.misses&&!lesson.due));
assert.deepEqual(buildStagedMathPracticeQueue(signalCorrected,[],getLocalDateKey(laterSignal),+laterSignal),[]);
console.log('PASS Signal Processing Mathematics lesson guidance, curated sets, formula priority, and lesson progress from native practice.');

assert(hasStudyRollout('control-systems-math'));
assert(hasExtendedStudyTools('control-systems-math'));
const controls=mathPracticePool('control-systems-math');
const controlLessons=MATH_STUDY_LESSONS.filter(lesson=>lesson.track==='control-systems-math');
assert.equal(controlLessons.length,3);
assert(controlLessons.every(lesson=>controlMisconception(lesson.id)?.correction));
assert.equal(controls.length,16);
assert(controls.every(question=>studyMisconception(question)?.correction));
assert.deepEqual(controlLessons.filter(lesson=>studyFormulaPriority('control-systems-math',lesson.id)).map(lesson=>lesson.id),[
  'shared-math-poles-zeros','shared-math-transient-response',
]);
assert(!studyFormulaPriority('control-systems-math','shared-math-z-transforms'));
assert.deepEqual(CONTROL_CHALLENGE_SETS.map(set=>set.seconds),[90,150,240]);
assert.equal(new Set(CONTROL_CHALLENGE_SETS.flatMap(set=>set.items.map(([id])=>id))).size,15);
for(const set of CONTROL_CHALLENGE_SETS){
  const keys=set.items.map(([id])=>'math-module:control-systems-math:'+id);
  assert.equal(keys.length,5);
  assert.deepEqual(mathChallengeSet(controls,set.id).map(question=>question.key),keys);
  assert.deepEqual(mathChallengeSet(signals,set.id),[]);
}
const controlCoaching = new Map<string, string>(CONTROL_CHALLENGE_SETS.flatMap(set=>[...set.items]));
for (const [id, method] of [
  ['shared-math-a-19', /closed-loop quadratic.*coefficients.*positive/],
  ['shared-math-b-18', /imaginary-axis poles.*undamped.*bounded sinusoidal input/],
  ['shared-math-b-19', /digital transfer at z=1.*DC rejection.*z=−1/],
  ['shared-math-b-20', /damping ratio to one.*perfect square.*negative real pole/],
  ['shared-math-b-21', /overshoot limit.*settling-time limit/],
  ['shared-math-b-22', /switch-off.*free decay.*after switch-off/],
  ['shared-math-a-24', /feedforward branch.*total output for the feedback signal/],
  ['shared-math-b-24', /inner negative-feedback loop.*combined forward path/],
] as const) {
  assert.match(controlCoaching.get(id) ?? '', method, id);
}
const controlItem=controls.find(question=>question.key==='math-module:control-systems-math:shared-math-a-23')!;
const junctionTrap=studyMisconception(controlItem)!;
assert.equal(mathTrapName(controlItem),junctionTrap.title);
assert(selectMathDrill('trap',controls,new Map(),mathTrapTarget(mathPracticeFamilyId(controlItem),junctionTrap.title)).includes(controlItem));
const controlWrong=controlItem.options.find(option=>option.id!==controlItem.correctOptionId)!.id;
const controlAttempt={questionKey:controlItem.key,revision:controlItem.revision,chosenOptionId:controlWrong,
  correct:false,at:started,assisted:true,sessionId:'native-'+controlItem.key};
const controlStore={...emptyPracticeStore(),firstAttempts:{[controlItem.key]:controlAttempt},nativeAttempts:{[controlItem.key]:controlAttempt}};
assert.deepEqual(buildStagedMathPracticeQueue(controlStore,[],getLocalDateKey(now),+now),[]);
const laterControl=new Date(+now+3*day);
const [controlDue]=buildStagedMathPracticeQueue(controlStore,[],getLocalDateKey(laterControl),+laterControl);
assert.equal(controlDue.topic.id,'8.3');
assert.equal(controlDue.topic.mastery,1);
assert.equal(controlDue.suggestedQuestionCount,1);
assert.deepEqual(stagedMathPracticeRoute(controlDue.topic),{track:'control-systems-math',lessonId:'shared-math-block-and-signal-flow'});
const controlLessonsWithMisses=summarizeMathLessons('control-systems-math',controlStore,+laterControl).filter(lesson=>lesson.misses>0);
assert.deepEqual(controlLessonsWithMisses,[{id:controlItem.topicId,groupId:'8.3',title:controlItem.topic,
  attempted:1,misses:1,due:1,accuracy:0,ready:false}]);
const controlRetryAt=laterControl.toISOString();
const controlRetry=createPracticeSession(controlStore,[controlItem],'control-systems-retry',controlRetryAt);
const controlCorrected=recordSessionAnswer(controlRetry,'control-systems-retry',controlItem.key,
  controlItem.correctOptionId,controlItem.correctOptionId,controlItem.revision,controlRetryAt).store;
assert(summarizeMathLessons('control-systems-math',controlCorrected,+laterControl).every(lesson=>!lesson.misses&&!lesson.due));
assert.deepEqual(buildStagedMathPracticeQueue(controlCorrected,[],getLocalDateKey(laterControl),+laterControl),[]);
console.log('PASS Control Systems Mathematics lesson guidance, curated sets, formula priority, and lesson progress from native practice.');
