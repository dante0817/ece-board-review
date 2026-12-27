import React,{useEffect,useMemo,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,ChevronDown,ChevronRight,ClipboardList,FileText,ListChecks,Search,ShieldAlert} from 'lucide-react';
import {TreeMenuHeader} from '../../components/TreeMenuHeader';
import {MathFormula,FormattedMathText} from '../../components/MathFormula';
import { CoreMathPracticePanel } from '../mathematics/CoreMathPracticePanel';
import {LearnReaderLayout} from '../../components/learn-reader/LearnReaderLayout';
import {ManualLearnTracker} from '../../components/learn-reader/ManualLearnTracker';
import {getManualLearnRecord,MANUAL_LEARN_CHANGED_EVENT,readManualLearnStore} from '../../domain/learn/manualLearnTracking';
import {useMathLessonLaunch,useReview} from '../../context/ReviewContext';
import {DE_MODULES,DE_SYLLABUS,DE_TOS_BLUEPRINT} from './dePilotContent';
import {DE_AUTHORED_LESSONS,DE_DRAFT_QUESTIONS,deTrackingId,DE_APPROVED_QUESTION_IDS,type DEPracticeQuestion} from './deContent';

type Tab='lessons'|'formulas'|'practice'|'review';
const DEPractice:React.FC<{initialModule:string;initialTopic:string;onStudy:(id:string)=>void}>=({initialModule,initialTopic,onStudy})=>{
  const [moduleId,setModuleId]=useState(initialModule);
  const [topicId,setTopicId]=useState(initialTopic);
  const [index,setIndex]=useState(0);
  const [selected,setSelected]=useState<number|null>(null);
  const [answers,setAnswers]=useState<Record<string,number>>({});
  const [missed,setMissed]=useState(false);
  const questions=DE_DRAFT_QUESTIONS.filter(q=>(moduleId==='all'||q.moduleId===moduleId)&&(!topicId||q.topicId===topicId)&&(!missed||(answers[q.id]!==undefined&&answers[q.id]!==q.correctIndex)));
  const position=Math.min(index,Math.max(questions.length-1,0));
  const question:DEPracticeQuestion|undefined=questions[position];
  const submitted=!!question&&answers[question.id]!==undefined;
  const move=(next:number)=>{setIndex(next);setSelected(null)};
  return <div className="space-y-4" id="de-practice-panel">
    <section className="rounded-xl bg-white border border-slate-200 p-4 space-y-3">
      <h2 className="text-lg font-extrabold">Independent practice · development bank</h2>
      <p className="text-sm text-slate-700">{DE_DRAFT_QUESTIONS.length} original questions · two per planned lesson, including a lesson checkpoint and a new independently authored variant · ungraded, session-only results. Not approved for PRC-style scored examinations.</p>
      <label className="block text-sm font-semibold">Select a module <select value={moduleId} onChange={e=>{setModuleId(e.target.value);setTopicId('');move(0);setMissed(false)}} className="block w-full rounded-lg border px-3 py-2 mt-1 bg-white">
        <option value="all">All seven modules</option>{DE_MODULES.map(m=><option key={m.id} value={m.id}>{m.id} · {m.title}</option>)}
      </select></label>
      {topicId&&<button type="button" className="text-sm font-semibold text-indigo-700 underline" onClick={()=>{setTopicId('');move(0)}}>Show all module questions</button>}
      <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={missed} onChange={e=>{setMissed(e.target.checked);move(0)}}/>Review incorrect attempts only</label>
      <p role="status" className="text-xs text-indigo-800">{Object.keys(answers).length} answered · {DE_DRAFT_QUESTIONS.filter(q=>answers[q.id]===q.correctIndex).length} correct in this session</p>
    </section>
    {question?<section key={question.id} className="rounded-xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4">
      <div className="flex justify-between text-xs font-semibold text-indigo-700"><span>{question.topicId.toUpperCase()} · ungraded draft</span><span>{position+1} of {questions.length}</span></div>
      <h3 className="font-bold text-base text-slate-900"><FormattedMathText text={question.prompt}/></h3>
      <fieldset disabled={submitted} className="space-y-2"><legend className="sr-only">Choose one answer</legend>{question.options.map((option,i)=><label key={i} className={`flex items-center gap-3 border rounded-lg p-3 text-sm cursor-pointer ${submitted&&i===question.correctIndex?'bg-emerald-50 border-emerald-300':submitted&&i===answers[question.id]?'bg-rose-50 border-rose-300':!submitted&&selected===i?'bg-indigo-50 border-indigo-300':'border-slate-200'}`}><input type="radio" name={`de-${question.id}`} checked={(submitted?answers[question.id]:selected)===i} onChange={()=>setSelected(i)}/><span className="min-w-0 break-words">{String.fromCharCode(65+i)}. <FormattedMathText text={option}/></span></label>)}</fieldset>
      {!submitted?<button type="button" disabled={selected===null} onClick={()=>{if(selected!==null)setAnswers(prev=>({...prev,[question.id]:selected}))}} className="rounded-lg bg-indigo-700 text-white font-semibold text-sm px-4 py-2 disabled:opacity-40">Reveal and check answer</button>:<div className="rounded-xl bg-slate-50 border p-4 space-y-2 text-sm" role="status"><p className="font-bold">{answers[question.id]===question.correctIndex?'Correct':'Review the solution'}</p><p><strong>Correct answer: </strong><FormattedMathText text={question.options[question.correctIndex]}/></p>{question.work.map((line,i)=><p key={i}><FormattedMathText text={line}/></p>)}<p className="text-amber-900"><strong>Conditions:</strong> {question.restriction}</p><p className="text-xs text-slate-500">Developmental item only. Never used as independently certified exam evidence.</p></div>}
      <div className="flex justify-between gap-3"><button type="button" disabled={position===0} onClick={()=>move(position-1)} className="flex gap-1 items-center rounded-lg border px-3 py-2 disabled:opacity-40"><ArrowLeft size={15}/>Previous</button><button type="button" onClick={()=>onStudy(question.topicId)} className="text-sm text-indigo-700 underline">Review related lesson</button><button type="button" disabled={position===questions.length-1} onClick={()=>move(position+1)} className="flex gap-1 items-center rounded-lg bg-indigo-700 text-white px-3 py-2 disabled:opacity-40">Next<ArrowRight size={15}/></button></div>
    </section>:<p role="status" className="rounded-lg bg-white border p-4">No questions match this filter.</p>}
  </div>;
};
export const DifferentialEquationsScreen:React.FC=()=>{
  const {setCurrentScreen,setIsLearnReaderActive}=useReview();
  const [tab,setTab]=useState<Tab>('lessons');
  const [expanded,setExpanded]=useState('DE01');
  const [opened,setOpened]=useState<string|null>(null);
  const [query,setQuery]=useState('');
  const [practiceModule,setPracticeModule]=useState('all');
  const [practiceTopic,setPracticeTopic]=useState('');
  const [manual,setManual]=useState(readManualLearnStore);
  useEffect(()=>{const cb=()=>setManual(readManualLearnStore());window.addEventListener(MANUAL_LEARN_CHANGED_EVENT,cb);return()=>window.removeEventListener(MANUAL_LEARN_CHANGED_EVENT,cb)},[]);
  useEffect(()=>()=>setIsLearnReaderActive(false),[setIsLearnReaderActive]);
  const selected=opened?DE_AUTHORED_LESSONS[opened]:undefined;
  const studied=DE_SYLLABUS.filter(l=>{const r=getManualLearnRecord(manual,l.proposedTrackingId);return r.reviewCount>0||r.selfStatus!=='unrated'}).length;
  const filtered=useMemo(()=>DE_SYLLABUS.filter(l=>(l.id+' '+l.title+' '+l.objective).toLowerCase().includes(query.trim().toLowerCase())),[query]);
  const close=()=>{setOpened(null);setIsLearnReaderActive(false)};
  const open=(id:string)=>{if(!DE_AUTHORED_LESSONS[id])return;setOpened(id);setIsLearnReaderActive(true);setTab('lessons')};
  useMathLessonLaunch(id=>Object.hasOwn(DE_AUTHORED_LESSONS,id),open);
  const switchTab=(t:Tab)=>{close();setPracticeTopic('');setTab(t)};
  const practiceFor=(moduleId:string,topicId='')=>{switchTab('practice');setPracticeModule(moduleId);setPracticeTopic(topicId)};
  return <div id="differential-equations-app-screen" className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#f4f7fb]">
    <TreeMenuHeader items={[{label:'Mathematics',onClick:()=>setCurrentScreen('mathematics')},{label:'Differential Equations',isActive:true}]} backButton={{label:'Back to Mathematics',onClick:()=>setCurrentScreen('mathematics')}}/>
    <div id="de-scroll-region" className="flex-1 overflow-y-auto"><div className="max-w-[1180px] mx-auto p-4 sm:p-6 space-y-4">
      {selected?<>
        <button type="button" onClick={close} className="inline-flex gap-2 items-center rounded-lg bg-white border border-indigo-200 px-3 py-2 text-sm font-semibold text-indigo-800"><ArrowLeft size={16}/>All Differential Equations lessons</button>
        <section className="rounded-xl bg-white border border-slate-200 p-4"><p className="text-xs font-semibold text-amber-800">{selected.id.toUpperCase()} · original draft / ungraded</p><h1 className="text-xl font-extrabold mt-1">{selected.title}</h1><p className="text-sm text-slate-600 mt-2">{selected.summary}</p></section>
        <LearnReaderLayout key={selected.id} lesson={selected} trackingId={deTrackingId(selected.id)} trackingScopeLabel={`Differential Equations · ${selected.title}`} onPractice={()=>practiceFor(selected.id.slice(0,4).toUpperCase(),selected.id)} onClose={close}/>
        <ManualLearnTracker trackingId={deTrackingId(selected.id)} scopeLabel={`Differential Equations · ${selected.title}`} compact/>
      </>:<>
        <header className="flex items-center gap-3"><span className="bg-indigo-100 rounded-2xl p-3 text-indigo-700"><BookOpen size={28}/></span><div><h1 className="text-xl sm:text-2xl font-black text-slate-900">Differential Equations</h1><p className="text-sm text-slate-600">Core Engineering Mathematics · {DE_MODULES.length} modules · {DE_SYLLABUS.length} readable draft lessons · {DE_DRAFT_QUESTIONS.length} developmental practice questions</p></div></header>
        <p role="status" className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-950"><strong>Draft curriculum available.</strong> All 54 planned topics have readable lessons and guided examples. Practice remains ungraded, editorial approval is outstanding, and self-reported reading is not scored mastery.</p>
        <nav className="flex gap-2 flex-wrap" aria-label="Differential Equations activities">{([{id:'lessons',label:'Lessons',Icon:BookOpen},{id:'formulas',label:'Formulas',Icon:FileText},{id:'practice',label:'Practice',Icon:ListChecks},{id:'review',label:'Review status',Icon:ClipboardList}] as const).map(item=><button key={item.id} type="button" id={`de-tab-${item.id}`} aria-current={tab===item.id?'page':undefined} onClick={()=>switchTab(item.id)} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-indigo-600 ${tab===item.id?'bg-indigo-700 text-white':'bg-white border border-slate-200 text-slate-700 hover:bg-indigo-50'}`}><item.Icon size={16}/>{item.label}</button>)}</nav>
        {tab==='lessons'&&<div id="de-lessons-panel" className="space-y-3"><section className="rounded-xl bg-white border border-slate-200 p-4 space-y-3"><p className="text-sm font-semibold">{studied} / {DE_SYLLABUS.length} lessons have self-reported study activity</p><p className="text-xs text-slate-600">All modules are readable developmental content; reading is not evidence of board-exam mastery.</p><label className="block text-xs font-semibold">Find a lesson<span className="relative block mt-1"><Search size={16} className="absolute left-3 top-3 text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search all DE topics..." className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm"/></span></label></section>
          {DE_MODULES.map(m=>{const rows=filtered.filter(l=>l.moduleId===m.id);if(!rows.length)return null;const active=expanded===m.id||query.trim()!=='';return <section key={m.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden"><button type="button" id={`de-module-${m.id}`} aria-expanded={active} onClick={()=>{setExpanded(active?'':m.id);setQuery('')}} className="w-full flex gap-3 items-center justify-between p-4 text-left hover:bg-indigo-50"><span><strong className="text-sm">{m.id} · {m.title}</strong><span className="block text-xs text-slate-500 mt-1">{m.tos==='Foundation'?'Prerequisite foundation':`PRC TOS ${m.tos}`} · {rows.length} draft lessons</span></span>{active?<ChevronDown size={18}/>:<ChevronRight size={18}/>}</button>{active&&<div className="border-t border-slate-100">{rows.map(l=>{const r=getManualLearnRecord(manual,l.proposedTrackingId);return <button key={l.id} id={`de-lesson-${l.runtimeLessonId}`} type="button" onClick={()=>open(l.runtimeLessonId)} className="w-full flex items-center gap-3 px-4 py-3 border-b last:border-b-0 border-slate-100 text-left hover:bg-indigo-50"><BookOpen size={16} className="text-indigo-700 shrink-0"/><span className="min-w-0 flex-1"><span className="block font-semibold text-sm">{l.id} · {l.title}</span><span className="block text-xs text-slate-500 line-clamp-2">{l.objective}</span></span><span className="text-xs text-amber-800 shrink-0">{r.reviewCount>0?'Studied · draft':'Draft'}</span><ChevronRight size={15} className="text-slate-400"/></button>})}<button type="button" onClick={()=>practiceFor(m.id)} className="w-full text-left bg-slate-50 p-3 text-sm font-semibold text-indigo-700">Practice this module →</button></div>}</section>})}</div>}
        {tab==='formulas'&&<section id="de-formulas-panel" className="rounded-xl bg-white border border-slate-200 p-4 sm:p-6 space-y-5"><h2 className="font-extrabold text-lg">Differential Equations formulas · draft reference</h2><p className="text-sm text-slate-600">All 54 topic formulas are included; consult each lesson for restrictions and special cases.</p>{DE_MODULES.map(m=><div key={m.id} className="space-y-3"><h3 className="font-bold text-indigo-800 border-b pb-2">{m.id} · {m.title}</h3>{DE_SYLLABUS.filter(l=>l.moduleId===m.id).map(l=><article key={l.id} className="border rounded-lg bg-slate-50 p-3 space-y-2"><h4 className="text-sm font-semibold">{l.id} · {l.title}</h4><div className="overflow-x-auto"><MathFormula formula={l.formula} block/></div><p className="text-xs text-amber-900">{l.validation_requirements}</p><button type="button" onClick={()=>open(l.runtimeLessonId)} className="text-xs font-semibold text-indigo-700 underline">Open lesson</button></article>)}</div>)}</section>}
        {tab==='practice'&&<>
          <CoreMathPracticePanel key={`core-${practiceTopic}`} track="differential-equations" topicId={practiceTopic}/>
          <DEPractice key={`${practiceModule}:${practiceTopic}`} initialModule={practiceModule} initialTopic={practiceTopic} onStudy={open}/>
        </>}
        {tab==='review'&&<section id="de-review-panel" className="rounded-xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4"><h2 className="font-extrabold text-lg flex gap-2 items-center"><ShieldAlert size={20} className="text-amber-700"/>Curriculum and examination status</h2><p className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900"><strong>Not approved for scored PRC mock examinations.</strong> {DE_APPROVED_QUESTION_IDS.length} independently approved DE exam questions. Practice is separate from the scored pool.</p><p className="text-sm text-slate-700">All {DE_SYLLABUS.length} planned lessons are authored developmental drafts, including three preserved pilot lessons. There are {DE_DRAFT_QUESTIONS.length} ungraded questions, two per lesson (54 lesson checkpoints and 54 additional items). Reference TOC locations are not passage verification.</p><div className="overflow-x-auto"><table className="min-w-[560px] w-full text-sm"><thead><tr className="border-b text-left"><th className="py-2">Competency</th><th>Knowledge</th><th>Comprehension</th><th>Application</th><th>Analysis</th><th>Total</th></tr></thead><tbody>{DE_TOS_BLUEPRINT.cells.map(c=><tr key={c.tos} className="border-b border-slate-100"><td className="py-2">{c.tos}</td><td>{c.knowledge}</td><td>{c.comprehension}</td><td>{c.application}</td><td>{c.analysis}</td><td>{c.total}</td></tr>)}</tbody></table></div><p className="text-xs text-slate-600">{DE_TOS_BLUEPRINT.version}. Before certification: independent answer review, syllabus alignment, cognitive quotas, duplicate/fingerprint audit and scored-selector feasibility must all pass.</p></section>}
      </>}
    </div></div>
  </div>;
};
