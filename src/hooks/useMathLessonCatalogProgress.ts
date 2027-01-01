import { useEffect, useMemo, useState } from 'react';
import { getManualLearnCardSummary } from '../domain/learn/manualLearnTracking';
import { loadPracticeStore, PRACTICE_ENGINE_KEY, PRACTICE_RESULTS_CHANGED } from '../domain/practice/practiceStorage';
import type { AEMPracticeHistory } from '../features/advanced-engineering-math/aemPracticeHistory';
import { summarizeMathLessons } from '../features/mathematics/mathCatalogProgress';
import { MATH_NATIVE_PRACTICE_CHANGED } from '../features/mathematics/mathNativePractice';
import type { MathPracticeTrack } from '../features/mathematics/mathStudyTracks';
import { useManualLearnTracking } from './useManualLearnTracking';

export function useMathLessonCatalogProgress<Lesson extends {topic_id:string}>(
  track:MathPracticeTrack,lessons:readonly Lesson[],trackingId:(id:string)=>string,today:string,aemHistory?:AEMPracticeHistory,
){
  const manual=useManualLearnTracking();
  const [practiceStore,setPracticeStore]=useState(loadPracticeStore);
  useEffect(()=>{
    const refresh=()=>setPracticeStore(loadPracticeStore());
    const onStorage=(event:StorageEvent)=>{if(!event.key||event.key===PRACTICE_ENGINE_KEY)refresh();};
    window.addEventListener('storage',onStorage);
    window.addEventListener(PRACTICE_RESULTS_CHANGED,refresh);
    window.addEventListener(MATH_NATIVE_PRACTICE_CHANGED,refresh);
    return ()=>{
      window.removeEventListener('storage',onStorage);
      window.removeEventListener(PRACTICE_RESULTS_CHANGED,refresh);
      window.removeEventListener(MATH_NATIVE_PRACTICE_CHANGED,refresh);
    };
  },[]);
  const practiceByLesson=useMemo(()=>new Map(summarizeMathLessons(track,practiceStore,Date.now(),aemHistory).map(item=>[item.id,item])),
    [track,practiceStore,today,aemHistory]);
  return useMemo(()=>lessons.map(entry=>{
    const learning=getManualLearnCardSummary(manual,trackingId(entry.topic_id));
    const practice=practiceByLesson.get(entry.topic_id);
    const reviewCount=learning.parent.reviewCount;
    const studied=reviewCount>0||learning.parent.selfStatus!=='unrated'||learning.reviewedCards>0;
    const flagged=learning.hasReviewFlag;
    const selfMastered=learning.hasSelfMastered;
    const attempted=practice?.attempted??0;
    const misses=practice?.misses??0;
    return {entry,reviewCount,studied,activity:{started:studied||flagged||selfMastered||attempted>0,
      misses,due:practice?.due??0,accuracy:practice?.accuracy??null,flagged,selfMastered,
      needsWork:flagged||misses>0||(attempted>0&&!practice?.ready)}};
  }),[lessons,trackingId,manual,practiceByLesson]);
}
