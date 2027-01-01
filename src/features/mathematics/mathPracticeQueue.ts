import type { DailyStudyQueueItem, Topic } from '../../types';
import type { PracticeStore } from '../../domain/practice/practiceStorage';
import type { SkillEvidenceSummary } from '../../domain/curriculum/skillCatalog';
import { getLocalDateKey } from '../../utils/date';
import { daysBetween } from '../../utils/questionSpacedRepetition';
import { calculateEstimatedRetention } from '../../utils/spacedRepetition';
import type { AEMPracticeHistory } from '../advanced-engineering-math/aemPracticeHistory';
import { latestMathPracticeAnswers, mathPracticePool, mathPracticeProgress } from './mathPracticeDrills';
import { MATH_PRACTICE_TRACKS, type MathPracticeTrack } from './mathStudyTracks';

type Check = {evidence:SkillEvidenceSummary}|null;

export function practiceMastery(practice:ReturnType<typeof mathPracticeProgress>,check:Check):Topic['mastery'] {
  if(check?.evidence.status==='Consistent (self-attested)')return 5;
  if(check?.evidence.correctFamilyCount===3)return 4;
  if(practice.ready)return 3;
  if(practice.attempted>0||check?.evidence.independentAttempts)return (practice.accuracy??0)>=50||
    (check?.evidence.correctFamilyCount??0)>0?2:1;
  return null;
}

export function buildMathPracticeQueue(
  track:MathPracticeTrack,subjectId:string,groups:readonly {id:string;title:string;groupId:string}[],
  checkGroup:(id:string)=>Check,store:PracticeStore,today:string,now:number,aemHistory?:AEMPracticeHistory,
):DailyStudyQueueItem[] {
  const pool=mathPracticePool(track);
  const outcomes=latestMathPracticeAnswers(pool,store,aemHistory,now);
  if(!outcomes.size)return [];
  return groups.flatMap(group=>{
    const practice=mathPracticeProgress(mathPracticePool(track,group.id),outcomes,now);
    if(!practice.due.length)return [];
    const nextReviewDate=getLocalDateKey(new Date(practice.nextDueAt));
    const daysOverdue=daysBetween(nextReviewDate,today);
    const anchor=practice.due.map(question=>outcomes.get(question.key)!).find(outcome=>outcome.dueAt===practice.nextDueAt)!;
    const lastReviewDate=getLocalDateKey(new Date(anchor.at));
    const check=checkGroup(group.id);
    const topic:Topic={
      id:group.id,subjectId,groupId:group.groupId,name:group.title,initialCovered:true,
      mastery:practiceMastery(practice,check),reviewCount:check?.evidence.independentAttempts??0,
      latestScore:practice.accuracy,bestScore:null,averageScore:null,lastReviewDate,nextReviewDate,
      intervalDays:daysBetween(lastReviewDate,nextReviewDate),
      isHighPriority:false,boardRelevance:'Standard',activityHistory:[],evidenceStatus:'practice',
    };
    const count=Math.min(10,practice.due.length);
    return [{
      topic,subjectName:MATH_PRACTICE_TRACKS[track],subjectCategory:'Mathematics',
      urgencyScore:Math.min(65,30+Math.max(0,daysOverdue)*5),urgencyLevel:daysOverdue>=3?'high':'moderate',
      flagReason:daysOverdue>0?'Overdue Spaced Interval':'Due Today',
      detailedRationale:[practice.due.length+' practice questions are due based on your saved answers.'],
      daysSinceLastReview:daysBetween(lastReviewDate,today),daysOverdue,
      estimatedRetentionPercent:calculateEstimatedRetention(topic,today),recommendedAction:'Review due practice questions',
      suggestedQuestionCount:count,suggestedDurationMinutes:count*2,
      lastPerformanceSummary:practice.accuracy===null?'No practice score':practice.accuracy+'% latest practice accuracy',
    }];
  });
}
