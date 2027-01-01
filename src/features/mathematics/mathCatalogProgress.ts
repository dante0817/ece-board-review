import type { CatalogQuestion } from '../../domain/practice/catalog';
import type { PracticeStore } from '../../domain/practice/practiceStorage';
import type { AEMPracticeHistory } from '../advanced-engineering-math/aemPracticeHistory';
import { latestMathPracticeAnswers, mathPracticeGroupForTopic, mathPracticePool, mathPracticeProgress } from './mathPracticeDrills';
import type { MathPracticeTrack } from './mathStudyTracks';

export type MathCatalogActivity = {
  started: boolean; misses: number; due: number; accuracy: number | null;
  flagged: boolean; selfMastered: boolean; needsWork: boolean;
};

export const STUDY_FILTERS = ['All', 'Due', 'Needs work', 'Not started', 'My review flags', 'Self-mastered'] as const;
export type StudyFilter = typeof STUDY_FILTERS[number];

export function matchesStudyFilter(activity:MathCatalogActivity|undefined,filter:StudyFilter){
  switch(filter){
    case 'Due': return Boolean(activity?.due);
    case 'Needs work': return Boolean(activity?.needsWork);
    case 'Not started': return !activity?.started;
    case 'My review flags': return Boolean(activity?.flagged);
    case 'Self-mastered': return Boolean(activity?.selfMastered);
    default: return true;
  }
}

export function summarizeMathLessons(track:MathPracticeTrack,store:PracticeStore,now=Date.now(),aemHistory?:AEMPracticeHistory){
  const pool=mathPracticePool(track);
  const outcomes=latestMathPracticeAnswers(pool,store,aemHistory,now);
  const byLesson=new Map<string,CatalogQuestion[]>();
  for(const question of pool){
    const questions=byLesson.get(question.topicId)??[];
    questions.push(question);
    byLesson.set(question.topicId,questions);
  }
  return [...byLesson].flatMap(([id,questions])=>{
    const groupId=mathPracticeGroupForTopic(id);
    if(!groupId)return [];
    const progress=mathPracticeProgress(questions,outcomes,now);
    return [{id,groupId,title:questions[0].topic,attempted:progress.attempted,misses:progress.missed.length,
      due:progress.due.length,accuracy:progress.accuracy,ready:progress.ready}];
  });
}
