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
  try{
    const text=window.localStorage.getItem(AEM_PRACTICE_STORAGE_KEY);
    return text&&text.length<AEM_PRACTICE_MAX_BYTES?sanitize(JSON.parse(text)):emptyAemHistory();
  }catch{return emptyAemHistory()}
}
export function recordAemPracticeAttempt(
  questionId:string,selected:number,correctIndex:number,previous:AEMPracticeHistory,
):{history:AEMPracticeHistory;saved:boolean}{
  if(!idPattern.test(questionId)||!isInt(selected,0,3)||!isInt(correctIndex,0,3))return {history:previous,saved:false};
  // Merge fresh storage with component state to avoid dropping local unsaved attempts.
  const onDisk=readAemPracticeHistory();
  const history: AEMPracticeHistory={version:1,questions:{...onDisk.questions}};
  for(const [id,item] of Object.entries(previous.questions)){
    if(!history.questions[id]||item.attempts>history.questions[id].attempts)history.questions[id]=item;
  }
  const old=history.questions[questionId];
  const correct=selected===correctIndex;
  const canCount=(old?.attempts??0)<100000;
  history.questions[questionId]={attempts:(old?.attempts??0)+(canCount?1:0),correct:(old?.correct??0)+(correct&&canCount?1:0),
    incorrect:(old?.incorrect??0)+(!correct&&canCount?1:0),lastSelected:selected,lastCorrect:correct,lastAt:new Date().toISOString()};
  let saved=false;
  try{if(typeof window!=='undefined'){window.localStorage.setItem(AEM_PRACTICE_STORAGE_KEY,JSON.stringify(history));saved=true;window.dispatchEvent(new Event(AEM_PRACTICE_HISTORY_CHANGED))}}catch{/* private mode, quota or blocked storage */}
  return {history,saved};
}
export function aemPracticeSummary(history:AEMPracticeHistory,ids:readonly string[]){
  const records=ids.map(id=>history.questions[id]).filter((x):x is AEMQuestionHistory=>!!x);
  return {questionsAttempted:records.length,questionsCorrectLast:records.filter(r=>r.lastCorrect).length,
    unresolved:records.filter(r=>!r.lastCorrect).length,everMissed:records.filter(r=>r.incorrect>0).length,
    totalAttempts:records.reduce((n,r)=>n+r.attempts,0),correctAttempts:records.reduce((n,r)=>n+r.correct,0)};
}
