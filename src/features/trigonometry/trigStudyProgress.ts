import type { TestRecord, Topic } from '../../types';
import type { PracticeStore } from '../../domain/practice/practiceStorage';
import { buildMathPracticeQueue } from '../mathematics/mathPracticeQueue';
import { latestMathPracticeAnswers, mathPracticePool, mathPracticeProgress } from '../mathematics/mathPracticeDrills';
import { trigonometryCheck } from './assessment';
import curriculum from './curriculum.json';

export const TRIG_SUBJECT_ID='subj-math-trig';
const groupsById=new Map(curriculum.topics.map(group=>[group.id,group]));
const practiceGroups=curriculum.topics
  .map(group=>({id:group.id,title:group.title,groupId:group.group}));

export function isTrigPracticeQueueTopic(topic:Pick<Topic,'id'|'subjectId'>){
  return topic.subjectId===TRIG_SUBJECT_ID&&groupsById.has(topic.id);
}

export function trigQueueLesson(topicId:string){
  return groupsById.get(topicId)?.subtopics[0]?.id;
}

export function buildTrigPracticeQueue(store:PracticeStore,records:readonly TestRecord[],today:string,now=Date.now()){
  return buildMathPracticeQueue('trigonometry',TRIG_SUBJECT_ID,practiceGroups,
    id=>trigonometryCheck(id,records,new Date(now)),store,today,now);
}

export function summarizeTrigPractice(store:PracticeStore,now=Date.now()){
  const outcomes=latestMathPracticeAnswers(mathPracticePool('trigonometry'),store,undefined,now);
  const lessonsWithMistakes=new Map<string,{id:string;title:string;groupId:string;mistakes:number}>();
  const topics=Object.fromEntries(practiceGroups.map(({id})=>{
    const {attempted,missed,due,accuracy,ready}=mathPracticeProgress(mathPracticePool('trigonometry',id),outcomes,now);
    for(const question of missed){
      const lesson=lessonsWithMistakes.get(question.topicId)??{id:question.topicId,title:question.topic,groupId:id,mistakes:0};
      lesson.mistakes++;
      lessonsWithMistakes.set(lesson.id,lesson);
    }
    return [id,{attempted,misses:missed.length,due:due.length,accuracy,ready}];
  }));
  return {topics,lessonsWithMistakes:[...lessonsWithMistakes.values()]};
}
