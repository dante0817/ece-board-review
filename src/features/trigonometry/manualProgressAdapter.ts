import { MANUAL_LEARN_CHANGED_EVENT, MANUAL_LEARN_STORAGE_KEY, MAX_MANUAL_LEARN_BYTES, changeManualLearnRecord, emptyManualLearnStore,
  readManualLearnStore, validateManualLearnStore, type ManualLearnRecord } from '../../domain/learn/manualLearnTracking';
import { transitionStatus } from './progress';
import type { LearningStatus, ProgressSnapshot, StatusField } from './types';

/** Reuse the v10.35.1 manual store; no schema reset and no broad-topic auto-mastery. */
export const trigStatusFromManual=(r:ManualLearnRecord):LearningStatus=>({
  read1:r.reviewCount>=1,read2:r.reviewCount>=2,read3:r.reviewCount>=3,
  mastered:r.selfStatus==='mastered',review:r.needsReview,
});
export function readTrigManualProgress(ids:readonly string[]):ProgressSnapshot {
  if(typeof localStorage==='undefined')return {};
  const raw=localStorage.getItem(MANUAL_LEARN_STORAGE_KEY);
  if(raw!==null){
    if(raw.length>MAX_MANUAL_LEARN_BYTES)throw new Error('Existing learning tracking exceeds capacity');
    let value:unknown;
    try{value=JSON.parse(raw);}catch{throw new Error('Existing learning tracking is not valid JSON');}
    if(!validateManualLearnStore(value))throw new Error('Existing learning tracking is invalid');
  }
  const store=raw===null?emptyManualLearnStore():readManualLearnStore();
  return Object.fromEntries(ids.flatMap(id=>store.records[id]?[ [id,trigStatusFromManual(store.records[id])] ]:[]));
}
export function saveTrigManualProgress(id:string,next:LearningStatus):void {
  if(!changeManualLearnRecord(id,prev=>applyTrigStatus(prev,next)))throw new Error('Could not save Trigonometry study progress');
}

function applyTrigStatus(prev:ManualLearnRecord,next:LearningStatus):ManualLearnRecord {
  return {
    ...prev,
    reviewCount:next.read3?Math.max(prev.reviewCount,3):next.read2?2:next.read1?1:0,
    selfStatus:next.mastered?'mastered':prev.selfStatus==='mastered'?'unrated':prev.selfStatus,
    needsReview:next.review,
    // Preserve lastReviewedAt: checking milestones is not a dated study event.
  };
}

export function changeTrigManualProgress(id:string,field:StatusField,enabled:boolean) {
  const change=()=>{
    let saved:LearningStatus|undefined;
    const ok=changeManualLearnRecord(id,previous=>{
      const next=applyTrigStatus(previous,transitionStatus(trigStatusFromManual(previous),field,enabled));
      saved=trigStatusFromManual(next);
      return next;
    });
    if(!ok||!saved)throw new Error('Could not save Trigonometry study progress');
    return saved;
  };
  return typeof navigator!=='undefined'&&navigator.locks
    ? navigator.locks.request(MANUAL_LEARN_STORAGE_KEY,change)
    : change();
}

export function subscribeTrigManualProgress(refresh:()=>void) {
  const onStorage=(event:StorageEvent)=>{
    if(event.key===MANUAL_LEARN_STORAGE_KEY||event.key===null)refresh();
  };
  window.addEventListener('storage',onStorage);
  window.addEventListener(MANUAL_LEARN_CHANGED_EVENT,refresh);
  return ()=>{
    window.removeEventListener('storage',onStorage);
    window.removeEventListener(MANUAL_LEARN_CHANGED_EVENT,refresh);
  };
}
