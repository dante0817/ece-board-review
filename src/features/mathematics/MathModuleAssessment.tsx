import { useEffect, useId, useRef, useState } from 'react';
import { ModalDialog } from '../../components/common/ModalDialog';
import { StorageHealthBanner } from '../../components/mobile/StorageHealthBanner';
import { FormattedMathText } from '../../components/MathFormula';
import { useReview } from '../../context/ReviewContext';
import { orderedChoices } from '../../domain/assessment/optionOrder';
import { MATH_STUDY_LESSONS } from './mathModulePractice';
import { MathCheckFamilies } from './MathReservedCheck';
import { finishMathSkillCheck, MATH_LESSON_SKILLS, MATH_MODULE_SKILLS, mathSkillCheckState, startMathSkillCheck, type MathModuleSkill } from './mathSkillChecks';
import type { MathStudyTrack } from './mathStudyTracks';

function SkillCheck({skill}:{skill:MathModuleSkill}) {
  const {testRecords,addTestRecord,currentDateStr,assessmentSession,beginAssessment,finalizeAssessment,interruptAssessment}=useReview();
  const [clock,setClock]=useState(Date.now);
  const [attested,setAttested]=useState(false);
  const [attempt,setAttempt]=useState<ReturnType<typeof startMathSkillCheck>>(null);
  const [responses,setResponses]=useState<Record<string,string>>({});
  const [position,setPosition]=useState(0);
  const fieldId=useId();
  const dialogTitleId=useId();
  const ownsSession=useRef(false);
  const check=mathSkillCheckState(skill,testRecords,new Date(Math.max(clock,Date.now())));
  const recheckAt=check.recheckAt?.getTime();
  useEffect(()=>{
    if(!recheckAt)return;
    const timer=window.setTimeout(()=>setClock(Date.now()),Math.max(0,recheckAt-Date.now()));
    return ()=>window.clearTimeout(timer);
  },[recheckAt]);
  const saved=attempt ? testRecords.find(record=>record.attemptId===attempt.attemptId) : undefined;
  useEffect(()=>()=>{
    if(ownsSession.current)interruptAssessment();
  },[interruptAssessment]);
  useEffect(()=>{
    if(!saved||!ownsSession.current)return;
    ownsSession.current=false;
    finalizeAssessment('submitted');
  },[saved,finalizeAssessment]);
  const question=attempt?.questions[position];
  const item=attempt?.items[position];
  const reset=()=>{
    if(ownsSession.current){
      ownsSession.current=false;
      interruptAssessment();
    }
    setAttempt(null);setResponses({});setAttested(false);setPosition(0);setClock(Date.now());
  };
  const start=()=>{
    if(!attested)return;
    const now=new Date();
    setClock(now.getTime());
    const next=startMathSkillCheck(skill,testRecords,now);
    if(!next)return;
    beginAssessment(next.attemptId,'strict');
    ownsSession.current=true;
    setAttempt(next);
  };
  const assessmentActive=['study-active','strict-active','finalizing'].includes(assessmentSession.status);

  return <>
    <p className="text-sm text-slate-700" aria-live="polite">
      {check.evidence.status} · {check.evidence.correctFamilyCount}/3 families correct on the latest answers · {check.evidence.attemptedFamilyCount}/3 attempted
    </p>
    <MathCheckFamilies families={check.families}/>
    {!attempt&&<div className="space-y-2">
      {check.questions.length>0?<>
        <p className="text-sm text-slate-600">Answer three reserved questions. The recheck opens 24 hours after you submit and can count toward consistent skill evidence.</p>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={attested}
          onChange={event=>setAttested(event.target.checked)} className="mt-1"/>
          I’ll answer without notes, hints, or outside help.
        </label>
        <button type="button" className="rounded-lg bg-indigo-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
          disabled={!attested||assessmentActive} onClick={start}>Start independent check</button>
      </>:<p className="text-sm text-slate-600">{check.recheckAt
        ? `Recheck available ${check.recheckAt.toLocaleString()}.`
        : 'You’ve used both reserved sets for this skill.'}</p>}
    </div>}
    {attempt&&question&&item&&!saved&&<ModalDialog labelledBy={dialogTitleId} onClose={reset}
      className="m-auto w-[calc(100%-1.5rem)] max-w-2xl overflow-y-auto rounded-2xl bg-white p-4 text-slate-900 shadow-xl backdrop:bg-slate-100 sm:p-6">
      <div className="space-y-3">
      <h3 id={dialogTitleId} className="text-base font-bold">{skill.name} independent check</h3>
      <StorageHealthBanner />
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-semibold">Question {position+1} of {attempt.questions.length}</legend>
        <p className="text-sm"><FormattedMathText text={question.prompt}/></p>
        {orderedChoices(item.options,attempt.optionOrders[item.questionId]).map(option=>
          <label key={option.id} className="flex items-start gap-2 rounded-lg border p-2 text-sm">
            <input type="radio" name={fieldId} value={option.id} className="mt-1"
              checked={responses[item.questionId]===option.id} onChange={()=>setResponses(previous=>({...previous,[item.questionId]:option.id}))}/>
            <span className="min-w-0 break-words"><FormattedMathText text={option.text}/></span>
          </label>)}
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={reset}>Leave check</button>
        <button type="button" className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50" disabled={!position}
          onClick={()=>setPosition(position-1)}>Previous</button>
        {position+1<attempt.questions.length
          ? <button type="button" className="rounded-lg bg-indigo-700 px-3 py-2 text-sm text-white" onClick={()=>setPosition(position+1)}>Next</button>
          : <button type="button" className="rounded-lg bg-indigo-700 px-3 py-2 text-sm text-white" onClick={()=>{
              const now=new Date();
              addTestRecord(finishMathSkillCheck(attempt,responses,currentDateStr,now));
              setClock(now.getTime());
          }}>Submit check</button>}
      </div>
      </div>
    </ModalDialog>}
    {saved&&attempt&&<div className="space-y-3">
      <p role="status" className="font-semibold">Saved check · {saved.correct}/{saved.questions} correct · {saved.unanswered} unanswered</p>
      {attempt.questions.map(asked=>{
        const result=saved.itemResults?.find(answer=>answer.questionId===asked.id);
        const label=result?.selectedOptionId==null?'Unanswered':result.selectedOptionId===result.correctOptionId?'Correct':'Incorrect';
        return <div key={asked.id} className="space-y-1 rounded-lg border p-3 text-sm">
          <strong>{label}</strong>
          <p><FormattedMathText text={asked.prompt}/></p>
          <p><strong>Correct answer: </strong><FormattedMathText text={asked.options[asked.correctIndex]}/></p>
          <p><FormattedMathText text={asked.explanation}/></p>
        </div>;
      })}
      <button type="button" onClick={reset} className="rounded-lg border px-3 py-2 text-sm">Back to skill progress</button>
    </div>}
  </>;
}

export default function MathModuleAssessment({track,topicId,initialUnit}:{track:MathStudyTrack;topicId?:string;initialUnit?:string}) {
  const {testRecords}=useReview();
  const skills=MATH_MODULE_SKILLS.filter(skill=>skill.track===track);
  const lessons = MATH_STUDY_LESSONS.filter(lesson => lesson.track === track);
  const openingLesson = lessons.find(lesson => lesson.id === topicId);
  const [scope,setScope] = useState<'module'|'lesson'>('module');
  const [lessonId,setLessonId] = useState(openingLesson?.id ?? lessons[0]?.id);
  const [unit,setUnit]=useState(()=>initialUnit ?? openingLesson?.unit ?? skills[0]?.unit);
  const selected=skills.find(skill=>skill.unit===unit) ?? skills[0];
  const lesson = lessons.find(entry => entry.id === lessonId);
  const linkedSkill = skills.find(skill => skill.unit === lesson?.unit);
  const authoredLessonSkill = MATH_LESSON_SKILLS.find(skill => skill.track === track && skill.lessonId === lesson?.id);
  const lessonSkill = authoredLessonSkill ?? (linkedSkill && lessons.filter(entry=>entry.unit===linkedSkill.unit).length===1
    ? linkedSkill : undefined);
  if(!selected)return null;
  return <section aria-label="Module skill checks" className="space-y-3 border-t border-slate-100 pt-3">
    <h2 className="text-base font-bold">Independent skill checks</h2>
    <p className="text-sm text-slate-600">Scores are saved as self-attested study evidence in Test History.</p>
    <div role="group" aria-label="Independent check scope" className="flex flex-wrap gap-2">
      <button type="button" onClick={()=>setScope('module')} aria-pressed={scope==='module'} className="rounded-lg border px-3 py-2 text-sm font-semibold">Module checks</button>
      <button type="button" onClick={()=>setScope('lesson')} aria-pressed={scope==='lesson'} className="rounded-lg border px-3 py-2 text-sm font-semibold">Lesson checks</button>
    </div>
    {scope==='module' ? <>
    <label className="block text-sm font-semibold">Skill
      <select value={selected.unit} onChange={event=>setUnit(event.target.value)}
        className="ml-2 max-w-full rounded-lg border bg-white p-2 font-normal">
        {skills.map(skill=><option key={skill.unit} value={skill.unit}>
          {skill.name} · {mathSkillCheckState(skill,testRecords,new Date()).evidence.status}
        </option>)}
      </select>
    </label>
    <SkillCheck key={selected.unit} skill={selected}/>
    </> : <>
      <label className="grid min-w-0 max-w-full gap-1 text-sm font-semibold">Check lesson
        <select className="w-full rounded-lg border bg-white p-2 font-normal" value={lessonId}
          onChange={event=>setLessonId(event.target.value)}>
          {lessons.map(entry=><option key={entry.id} value={entry.id}>{entry.title}</option>)}
        </select>
      </label>
      {lessonSkill ? <>
        {!authoredLessonSkill && <p className="text-sm text-slate-600">This lesson covers the entire module and shares its reserved check and progress.</p>}
        <SkillCheck key={lessonSkill.topicId} skill={lessonSkill}/>
      </> : <>
        <p className="text-sm text-slate-600">No reserved check is available for this lesson.</p>
        {linkedSkill && <button type="button" className="rounded-lg border px-3 py-2 text-sm font-semibold" onClick={()=>{
          setUnit(linkedSkill.unit);
          setScope('module');
        }}>Open related module check</button>}
      </>}
    </>}
  </section>;
}
