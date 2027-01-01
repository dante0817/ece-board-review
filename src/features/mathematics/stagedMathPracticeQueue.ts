import type { TestRecord, Topic } from '../../types';
import type { PracticeStore } from '../../domain/practice/practiceStorage';
import type { AEMPracticeHistory } from '../advanced-engineering-math/aemPracticeHistory';
import { buildTrigPracticeQueue, isTrigPracticeQueueTopic, trigQueueLesson } from '../trigonometry/trigStudyProgress';
import { buildMathPracticeQueue } from './mathPracticeQueue';
import { MATH_MODULE_SKILLS, mathSkillCheckState } from './mathSkillChecks';
import { MATH_STUDY_LESSONS } from './mathModulePractice';
import { mathSkillCheckSubjectId } from './mathStudyTracks';

const moduleRollouts=([
  'plane-geometry','solid-mensuration','analytic-geometry','probability-statistics',
  'differential-calculus','integral-calculus','differential-equations','advanced-engineering-math',
  'electromagnetic-math','signal-processing-math','control-systems-math',
] as const).map(track=>{
  const skills=new Map(MATH_MODULE_SKILLS.filter(skill=>skill.track===track).map(skill=>[skill.unit,skill]));
  return {
    track,subjectId:mathSkillCheckSubjectId(track),skills,
    groups:[...skills.values()].map(skill=>({id:skill.unit,title:skill.name,groupId:skill.unit})),
  };
});

export function stagedMathPracticeRoute(topic:Pick<Topic,'id'|'subjectId'>){
  if(isTrigPracticeQueueTopic(topic))return {track:'trigonometry' as const,lessonId:trigQueueLesson(topic.id)};
  const rollout=moduleRollouts.find(module=>topic.subjectId===module.subjectId&&module.skills.has(topic.id));
  if(rollout)return {
    track:rollout.track,
    lessonId:MATH_STUDY_LESSONS.find(lesson=>lesson.track===rollout.track&&lesson.unit===topic.id)?.id,
  };
}

export function buildStagedMathPracticeQueue(
  store:PracticeStore,records:readonly TestRecord[],today:string,now=Date.now(),aemHistory?:AEMPracticeHistory,
){
  return [
    ...buildTrigPracticeQueue(store,records,today,now),
    ...moduleRollouts.flatMap(({track,subjectId,groups,skills})=>
      buildMathPracticeQueue(track,subjectId,groups,id=>mathSkillCheckState(skills.get(id)!,records,new Date(now)),
        store,today,now,track==='advanced-engineering-math'?aemHistory:undefined)),
  ];
}
