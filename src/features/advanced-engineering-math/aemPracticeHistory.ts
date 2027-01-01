/** AEM-only developmental practice history. Never shares keys with board exams or manual lesson tracking. */
export const AEM_PRACTICE_STORAGE_KEY='ece:aem:practice-history:v1';
export const AEM_PRACTICE_MAX_BYTES=100_000;
export const AEM_PRACTICE_HISTORY_CHANGED='ece:aem-practice-history-changed';
export type AEMDifficulty='foundation'|'standard'|'challenge';
export interface AEMQuestionHistory {
  attempts:number;correct:number;incorrect:number;
  lastSelected:number;lastCorrect:boolean;lastAt:string;
}
export interface AEMPracticeHistory {version:1;questions:Record<string,AEMQuestionHistory>}
export interface AEMPracticeAttempt {
  questionId:string;
  selected:number;
  correct:boolean;
  at:string;
}
export const emptyAemHistory=():AEMPracticeHistory=>({version:1,questions:{}});
const idPattern=/^aem\d{2}-\d{2}-q0[12]$/;
const isInt=(x:unknown,min:number,max:number):x is number=>Number.isInteger(x)&&typeof x==='number'&&x>=min&&x<=max;
/** Strict archive validator: invalid records must not be silently discarded during restore. */
export function validateAemPracticeHistory(raw:unknown):raw is AEMPracticeHistory{
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||(raw as {version?:unknown}).version!==1)return false;
  const value=(raw as {questions?:unknown}).questions;
  if(!value||typeof value!=='object'||Array.isArray(value))return false;
  const entries=Object.entries(value);
  if(entries.length>200)return false;
  return entries.every(([id,item])=>{
    if(!idPattern.test(id)||!item||typeof item!=='object'||Array.isArray(item))return false;
    const r=item as Partial<AEMQuestionHistory>;
    return isInt(r.attempts,1,100000)&&isInt(r.correct,0,r.attempts)&&
      isInt(r.incorrect,0,r.attempts)&&r.correct+r.incorrect===r.attempts&&
      isInt(r.lastSelected,0,3)&&typeof r.lastCorrect==='boolean'&&
      typeof r.lastAt==='string'&&r.lastAt.length<=40&&Number.isFinite(Date.parse(r.lastAt));
  });
}

function sanitize(raw:unknown):AEMPracticeHistory{
  if(!raw||typeof raw!=='object'||(raw as {version?:unknown}).version!==1)return emptyAemHistory();
  const value=(raw as {questions?:unknown}).questions;
  if(!value||typeof value!=='object'||Array.isArray(value))return emptyAemHistory();
  const questions:Record<string,AEMQuestionHistory>={};
  for(const [id,unknownRecord] of Object.entries(value).slice(0,200)){
    if(!idPattern.test(id)||!unknownRecord||typeof unknownRecord!=='object')continue;
    const r=unknownRecord as Partial<AEMQuestionHistory>;
    if(!isInt(r.attempts,1,100000)||!isInt(r.correct,0,r.attempts)||!isInt(r.incorrect,0,r.attempts)||
       r.correct+r.incorrect!==r.attempts||!isInt(r.lastSelected,0,3)||typeof r.lastCorrect!=='boolean'||
       typeof r.lastAt!=='string'||!Number.isFinite(Date.parse(r.lastAt)))continue;
    questions[id]={attempts:r.attempts,correct:r.correct,incorrect:r.incorrect,lastSelected:r.lastSelected,lastCorrect:r.lastCorrect,lastAt:r.lastAt};
  }
  return {version:1,questions};
}
export function readAemPracticeHistory():AEMPracticeHistory{
  if(typeof window==='undefined')return emptyAemHistory();
  try{return readStoredHistory(window.localStorage)}catch{return emptyAemHistory()}
}

function readStoredHistory(storage:Storage):AEMPracticeHistory{
  const text=storage.getItem(AEM_PRACTICE_STORAGE_KEY);
  if(text===null)return emptyAemHistory();
  if(text.length>=AEM_PRACTICE_MAX_BYTES)throw new Error('AEM practice history exceeds the storage limit');
  return sanitize(JSON.parse(text));
}

/** Apply pending answers to the latest saved history in one write. */
export function saveAemPracticeAttempts(attempts:readonly AEMPracticeAttempt[]):AEMPracticeHistory|null{
  if(typeof window==='undefined'||!attempts.length||attempts.some(attempt=>
    !idPattern.test(attempt.questionId)||!isInt(attempt.selected,0,3)||!Number.isFinite(Date.parse(attempt.at))))return null;
  let history:AEMPracticeHistory;
  try{
    const storage=window.localStorage;
    history=readStoredHistory(storage);
    for(const {questionId,selected,correct,at} of attempts){
      const old=history.questions[questionId];
      const canCount=(old?.attempts??0)<100000;
      const latest=old&&Date.parse(old.lastAt)>Date.parse(at)
        ?{lastSelected:old.lastSelected,lastCorrect:old.lastCorrect,lastAt:old.lastAt}
        :{lastSelected:selected,lastCorrect:correct,lastAt:at};
      history.questions[questionId]={
        attempts:(old?.attempts??0)+(canCount?1:0),
        correct:(old?.correct??0)+(correct&&canCount?1:0),
        incorrect:(old?.incorrect??0)+(!correct&&canCount?1:0),
        ...latest,
      };
    }
    storage.setItem(AEM_PRACTICE_STORAGE_KEY,JSON.stringify(history));
  }catch{return null}
  window.dispatchEvent(new Event(AEM_PRACTICE_HISTORY_CHANGED));
  return history;
}
export function aemPracticeSummary(history:AEMPracticeHistory,ids:readonly string[]){
  const records=ids.map(id=>history.questions[id]).filter((x):x is AEMQuestionHistory=>!!x);
  return {questionsAttempted:records.length,questionsCorrectLast:records.filter(r=>r.lastCorrect).length,
    unresolved:records.filter(r=>!r.lastCorrect).length,everMissed:records.filter(r=>r.incorrect>0).length,
    totalAttempts:records.reduce((n,r)=>n+r.attempts,0),correctAttempts:records.reduce((n,r)=>n+r.correct,0)};
}
