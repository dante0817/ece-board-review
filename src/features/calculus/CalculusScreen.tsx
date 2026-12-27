import React,{useEffect,useMemo,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,ChevronDown,ChevronRight,ClipboardCheck,FileText,ListChecks,Search,ChartNoAxesCombined} from 'lucide-react';
import {TreeMenuHeader} from '../../components/TreeMenuHeader';
import {MathFormula} from '../../components/MathFormula';
import { CoreMathPracticePanel } from '../mathematics/CoreMathPracticePanel';
import {buildOptionOrders,hasPositionSensitiveLanguage} from '../../domain/assessment/optionOrder';
import {LearnReaderLayout} from '../../components/learn-reader/LearnReaderLayout';
import {ManualLearnTracker} from '../../components/learn-reader/ManualLearnTracker';
import {getManualLearnRecord,MANUAL_LEARN_CHANGED_EVENT,readManualLearnStore} from '../../domain/learn/manualLearnTracking';
import {useMathLessonLaunch,useReview} from '../../context/ReviewContext';
import {calculusModules,calculusLessons,calculusQuestions,calculusReaderLesson,calculusTrackingId,CALCULUS_APPROVED_QUESTIONS,type CalculusTrack,type CalculusQuestion} from './calculusContent';

type Tab='lessons'|'formulas'|'practice'|'visualizations'|'readiness';

const CalculusPractice:React.FC<{track:CalculusTrack;startModule:string;startTopic:string}>=({track,startModule,startTopic})=>{
  const all=useMemo(()=>calculusQuestions(track),[track]);
  const modules=useMemo(()=>calculusModules(track),[track]);
  const [moduleId,setModuleId]=useState(startModule);
  const [topicId,setTopicId]=useState(startTopic);
  const [index,setIndex]=useState(0);
  const [selected,setSelected]=useState<number|null>(null);
  const [answers,setAnswers]=useState<Record<string,number>>({});
  const [missed,setMissed]=useState(false);
  const [optionOrders]=useState(()=>buildOptionOrders(all.map(question=>({
    id:question.id,
    options:question.options.map((text,index)=>({id:String(index),text})),
    preserveOptionOrder:hasPositionSensitiveLanguage(question.prompt,...question.options,...question.work),
  }))));
  const list=all.filter(q=>(moduleId==='all'||q.moduleId===moduleId)&&(!topicId||q.topicId===topicId)&&(!missed||(answers[q.id]!==undefined&&answers[q.id]!==q.correctIndex)));
  const pos=Math.min(index,Math.max(0,list.length-1));const q:CalculusQuestion|undefined=list[pos];
  const submitted=q?answers[q.id]!==undefined:false;
  const change=(next:number)=>{setIndex(next);setSelected(null)};
  return <div className="space-y-4" id="calculus-practice-panel">
    <section className="rounded-xl bg-white border border-slate-200 p-4 space-y-3">
      <h2 className="font-extrabold text-lg">Independent developmental practice</h2>
      <p className="text-sm text-slate-600">{all.length} original draft questions · session-only answers · no scored examination or certified mastery</p>
      <label className="block text-sm font-semibold text-slate-800">Filter by module
        <select value={moduleId} onChange={e=>{setModuleId(e.target.value);setTopicId('');change(0);setMissed(false)}} className="block mt-1 w-full border rounded-lg bg-white px-3 py-2 text-sm">
          <option value="all">All modules</option>{modules.map(m=><option key={m.id} value={m.id}>{m.id} · {m.title}</option>)}
        </select>
      </label>
      {topicId&&<button type="button" className="text-sm font-semibold text-indigo-700 underline" onClick={()=>{setTopicId('');change(0)}}>Show all module questions</button>}
      <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={missed} onChange={e=>{setMissed(e.target.checked);change(0)}}/> Show incorrect attempts only</label>
      <p role="status" className="text-xs text-indigo-800">{Object.keys(answers).length} attempted · {all.filter(q=>answers[q.id]===q.correctIndex).length} correct (this session)</p>
    </section>
    {q?<section className="rounded-xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4">
      <div className="flex justify-between text-xs text-indigo-700 font-semibold"><span>{q.topicId} · draft practice</span><span>Question {pos+1} of {list.length}</span></div>
      <h3 className="font-bold text-base leading-7 text-slate-900">{q.prompt}</h3>
      <fieldset disabled={submitted} className="space-y-2"><legend className="sr-only">Choose one answer</legend>
        {optionOrders[q.id].map((id,position)=>{
          const i=Number(id);
          return <label key={id} className={`flex gap-3 border rounded-lg p-3 text-sm cursor-pointer ${submitted&&i===q.correctIndex?'bg-emerald-50 border-emerald-300':submitted&&i===answers[q.id]?'bg-rose-50 border-rose-300':!submitted&&selected===i?'bg-indigo-50 border-indigo-400':'border-slate-200'}`}><input type="radio" name={`calculus-${q.id}`} checked={(submitted?answers[q.id]:selected)===i} onChange={()=>setSelected(i)}/><span>{String.fromCharCode(65+position)}. {q.options[i]}</span></label>;
        })}
      </fieldset>
      {!submitted?<button disabled={selected===null} onClick={()=>{if(selected!==null)setAnswers(prev=>({...prev,[q.id]:selected}))}} className="rounded-lg bg-indigo-700 text-white px-4 py-2 text-sm font-semibold disabled:opacity-40">Check answer</button>:
        <div role="status" className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2 text-sm"><strong>{answers[q.id]===q.correctIndex?'Correct':'Review the solution'} · {q.options[q.correctIndex]}</strong><ol className="list-decimal pl-5">{q.work.map((s,i)=><li key={i}>{s}</li>)}</ol><p className="text-amber-800">Assumptions: {q.restriction}</p><p className="text-slate-500">Editorial status: draft, not independently approved. Not selectable for scored PRC-style examination.</p></div>}
      <div className="flex justify-between gap-2"><button disabled={pos===0} onClick={()=>change(pos-1)} className="inline-flex gap-1 items-center border rounded-lg px-3 py-2 text-sm disabled:opacity-40"><ArrowLeft size={16}/>Previous</button><button disabled={pos===list.length-1} onClick={()=>change(pos+1)} className="inline-flex gap-1 items-center rounded-lg bg-indigo-700 text-white px-3 py-2 text-sm disabled:opacity-40">Next<ArrowRight size={16}/></button></div>
    </section>:<p role="status" className="rounded-lg border bg-white p-4 text-sm text-slate-600">No questions match the selected filter.</p>}
  </div>;
};

const CalculusVisualization:React.FC<{track:CalculusTrack}>=({track})=>{
  const [h,setH]=useState(1);
  const [n,setN]=useState(8);
  if(track==='differential-calculus'){
    const slope=2+h;
    const sx=(x:number)=>35+x*45,sy=(y:number)=>180-y*22;
    const points=Array.from({length:61},(_,i)=>{const x=i/20;return `${i?'L':'M'} ${sx(x)} ${sy(x*x)}`}).join(' ');
    return <section className="bg-white border rounded-xl p-5 space-y-3"><h2 className="font-bold">Secant slope approaching a tangent</h2><p className="text-sm">For y=x² at x=1, the secant to x=1+h has slope ((1+h)²−1)/h = 2+h. Decrease h toward zero.</p><label className="block text-sm">Secant offset h = {h.toFixed(2)}<input className="block w-full" type="range" min="0.05" max="1.5" step="0.05" value={h} onChange={e=>setH(Number(e.target.value))}/></label><svg viewBox="0 0 200 190" role="img" aria-label="Parabola y equals x squared, secant line at x equals 1 and x equals 1 plus h" className="w-full max-w-[440px] mx-auto border rounded-lg"><path d="M 20 180 L 190 180 M 35 180 L 35 5" fill="none" stroke="#64748b"/><path d={points} stroke="#2563eb" strokeWidth="2.5" fill="none"/><path d={`M ${sx(.35)} ${sy(1+slope*(.35-1))} L ${sx(2.85)} ${sy(1+slope*(2.85-1))}`} stroke="#dc2626" strokeWidth="1.8" fill="none"/><circle cx={sx(1)} cy={sy(1)} r="3.5" fill="#16a34a"/><circle cx={sx(1+h)} cy={sy((1+h)**2)} r="3.5" fill="#dc2626"/></svg><p className="text-sm font-semibold">Secant slope: {slope.toFixed(2)} · Tangent slope: 2.00</p><p className="text-xs text-slate-600">Learning aid only; the diagram is illustrative, not a general numerical differentiator.</p></section>;
  }
  const rectangles=Array.from({length:n},(_,i)=>{const x=(i+1)/n;const width=180/n;const ht=x*x*150;return <rect key={i} x={20+i*width} y={170-ht} width={width} height={ht} stroke="#1d4ed8" fill="#93c5fd" fillOpacity=".6"/>});
  const sum=(n*(n+1)*(2*n+1))/(6*n*n*n);
  return <section className="bg-white border rounded-xl p-5 space-y-3"><h2 className="font-bold">Right Riemann sums for y=x²</h2><p className="text-sm">Approximate area from 0 to 1 by n equal-width rectangles sampled at their right endpoints.</p><label className="block text-sm">Rectangles n = {n}<input className="block w-full" type="range" min="2" max="48" step="1" value={n} onChange={e=>setN(Number(e.target.value))}/></label><svg viewBox="0 0 225 185" role="img" aria-label={`Right-endpoint Riemann sum for x squared using ${n} rectangles`} className="w-full max-w-[440px] mx-auto border rounded-lg"><path d="M 20 170 L 215 170 M 20 170 L 20 5" stroke="#64748b" strokeWidth="2" fill="none"/>{rectangles}<path d={Array.from({length:51},(_,i)=>{const x=i/50;return `${i?'L':'M'} ${20+x*180} ${170-x*x*150}`}).join(' ')} stroke="#2563eb" strokeWidth="2" fill="none"/></svg><p className="text-sm font-semibold">Sum: {sum.toFixed(6)} · Exact integral: {(1/3).toFixed(6)}</p><p className="text-xs text-slate-600">A finite right-endpoint sum overestimates the integral of this increasing function.</p></section>;
};

export const CalculusScreen:React.FC<{track:CalculusTrack}>=({track})=>{
  const {setCurrentScreen,setIsLearnReaderActive}=useReview();
  const modules=useMemo(()=>calculusModules(track),[track]);
  const lessons=useMemo(()=>calculusLessons(track),[track]);
  const title=track==='differential-calculus'?'Differential Calculus':'Integral Calculus';
  const [tab,setTab]=useState<Tab>('lessons');
  const [expanded,setExpanded]=useState(modules[0]?.id||'');
  const [opened,setOpened]=useState<string|null>(null);
  const [query,setQuery]=useState('');
  const [practiceModule,setPracticeModule]=useState('all');
  const [practiceTopic,setPracticeTopic]=useState('');
  const [manual,setManual]=useState(readManualLearnStore);
  
  useEffect(()=>{const cb=()=>setManual(readManualLearnStore());window.addEventListener(MANUAL_LEARN_CHANGED_EVENT,cb);return()=>window.removeEventListener(MANUAL_LEARN_CHANGED_EVENT,cb)},[]);
  useEffect(()=>()=>setIsLearnReaderActive(false),[setIsLearnReaderActive]);
  const selected=opened?calculusReaderLesson(opened):undefined;
  const studied=lessons.filter(l=>{const r=getManualLearnRecord(manual,calculusTrackingId(l.id));return r.reviewCount>0||r.selfStatus!=='unrated'}).length;
  const close=()=>{setOpened(null);setIsLearnReaderActive(false)};
  const open=(id:string)=>{setOpened(id);setIsLearnReaderActive(true);setTab('lessons')};
  useMathLessonLaunch(id=>lessons.some(l=>l.id===id),open);
  const chooseTab=(t:Tab)=>{close();setPracticeTopic('');setTab(t)};
  const filtered=lessons.filter(l=>(`${l.title} ${l.summary} ${l.id} ${l.moduleId}`).toLowerCase().includes(query.trim().toLowerCase()));
  return <div id={`${track}-app-screen`} className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#f4f7fb]">
    <TreeMenuHeader items={[{label:'Mathematics',onClick:()=>setCurrentScreen('mathematics')},{label:title,isActive:true}]} backButton={{label:'Back to Mathematics',onClick:()=>setCurrentScreen('mathematics')}}/>
    <div className="flex-1 overflow-y-auto"><div className="max-w-[1180px] mx-auto p-4 sm:p-6 space-y-4">
    {selected? <>
      <button type="button" onClick={close} className="rounded-lg border border-indigo-200 bg-white px-4 py-2 text-sm text-indigo-700 font-bold inline-flex gap-2 items-center"><ArrowLeft size={17}/>All {title} lessons</button>
      <section className="rounded-xl border bg-white p-4"><span className="text-xs font-semibold text-amber-800">Original developmental draft · not expert certified</span><h1 className="text-xl font-extrabold mt-1">{selected.title}</h1><p className="text-sm text-slate-600 mt-1">{selected.summary}</p></section>
      <LearnReaderLayout key={selected.id} lesson={selected} trackingId={calculusTrackingId(selected.id)} trackingScopeLabel={`${title} · ${selected.title}`} onPractice={()=>{chooseTab('practice');setPracticeModule(selected.id.slice(0,4).toUpperCase());setPracticeTopic(selected.id)}} onClose={close}/>
      <ManualLearnTracker trackingId={calculusTrackingId(selected.id)} scopeLabel={`${title} · ${selected.title}`} compact/>
    </>:<>
      <header className="flex items-center gap-3"><span className="rounded-2xl bg-indigo-100 p-3 text-indigo-700"><BookOpen size={28}/></span><div><h1 className="text-xl sm:text-2xl font-black text-slate-900">{title}</h1><p className="text-sm text-slate-600">Core Engineering Mathematics · {modules.length} TOS modules · {lessons.length} original draft lessons · {calculusQuestions(track).length} developmental practice questions</p></div></header>
      <p role="status" className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-950"><strong>Developmental content, not exam-certified.</strong> All {lessons.length} lessons and {calculusQuestions(track).length} questions are drafts awaiting independent mathematical and editorial review. Study records are self-reported; approved scored questions: 0.</p>
      <nav aria-label={`${title} activities`} className="flex gap-2 flex-wrap">{([{id:'lessons',label:'Lessons',Icon:BookOpen},{id:'formulas',label:'Formulas',Icon:FileText},{id:'practice',label:'Practice',Icon:ListChecks},{id:'visualizations',label:'Explore',Icon:ChartNoAxesCombined},{id:'readiness',label:'Review status',Icon:ClipboardCheck}] as const).map(it=><button type="button" key={it.id} aria-current={tab===it.id?'page':undefined} onClick={()=>chooseTab(it.id)} className={`inline-flex gap-2 items-center rounded-lg px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-indigo-600 ${tab===it.id?'bg-indigo-700 text-white':'bg-white border border-slate-200 text-slate-700 hover:bg-indigo-50'}`}><it.Icon size={16}/>{it.label}</button>)}</nav>
      {tab==='lessons'&&<div className="space-y-3" id="calculus-lessons-panel"><section className="rounded-xl bg-white border p-4 space-y-3"><p className="text-sm text-slate-800"><strong>{studied} / {lessons.length}</strong> draft lessons with self-reported study activity</p><label className="block text-sm font-semibold">Find a lesson <span className="relative block mt-1"><Search className="absolute top-3 left-3 text-slate-400" size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search lessons, concepts and module IDs..." className="w-full border rounded-lg py-2.5 pl-10 pr-3 text-sm"/></span></label></section>
        {modules.map(m=>{const group=filtered.filter(l=>l.moduleId===m.id);if(!group.length)return null;const openedModule=expanded===m.id||!!query.trim();return <section key={m.id} className="rounded-xl bg-white border overflow-hidden"><button type="button" onClick={()=>setExpanded(openedModule?'':m.id)} aria-expanded={openedModule} className="w-full p-4 flex gap-2 items-center justify-between hover:bg-indigo-50 text-left"><span><strong className="text-sm">{m.id} · {m.title}</strong><span className="block text-xs text-slate-500 mt-1">TOS {m.tos} · {group.length} authored draft lessons · {m.examItems} official allocation items</span></span>{openedModule?<ChevronDown size={18}/>:<ChevronRight size={18}/>}</button>{openedModule&&<div className="border-t">{group.map(l=>{const r=getManualLearnRecord(manual,calculusTrackingId(l.id));return <button type="button" key={l.id} onClick={()=>open(l.id)} className="flex w-full items-center gap-3 text-left p-3 sm:px-4 border-b last:border-b-0 hover:bg-indigo-50"><BookOpen size={15} className="text-indigo-700 shrink-0"/><span className="min-w-0 flex-1"><strong className="text-sm block">{l.id.toUpperCase()} · {l.title}</strong><span className="block text-xs text-slate-500 line-clamp-2">{l.summary}</span></span><span className="text-xs text-amber-800 shrink-0">{r.reviewCount?'Studied · draft':'Draft'}</span><ChevronRight size={15}/></button>})}<button type="button" className="w-full text-left p-3 text-sm text-indigo-700 font-semibold bg-slate-50" onClick={()=>{setPracticeModule(m.id);chooseTab('practice')}}>Practice this module →</button></div>}</section>})}
      </div>}
      {tab==='formulas'&&<section id="calculus-formulas-panel" className="rounded-xl border bg-white p-4 sm:p-6 space-y-5"><h2 className="text-lg font-bold">Formula reference · developmental</h2>{modules.map(m=><div key={m.id} className="space-y-3"><h3 className="border-b font-bold text-indigo-700 pb-2">{m.id} · {m.title}</h3>{lessons.filter(l=>l.moduleId===m.id).map(l=><article key={l.id} className="bg-slate-50 border rounded-lg p-3 space-y-2"><h4 className="text-sm font-semibold">{l.title}</h4><div className="overflow-x-auto"><MathFormula formula={l.latex} block/></div><p className="text-xs text-amber-800">{l.guardrail}</p><button type="button" onClick={()=>open(l.id)} className="text-xs font-semibold text-indigo-700 underline">Open lesson</button></article>)}</div>)}</section>}
      {tab==='practice'&&<>
        <CoreMathPracticePanel key={`core-${track}-${practiceTopic}`} track={track} topicId={practiceTopic}/>
        <CalculusPractice key={`${track}-${practiceModule}-${practiceTopic}`} track={track} startModule={practiceModule} startTopic={practiceTopic}/>
      </>}
      {tab==='visualizations'&&<CalculusVisualization key={track} track={track}/>}
      {tab==='readiness'&&<section id="calculus-review-panel" className="rounded-xl bg-white border p-4 sm:p-6 space-y-4"><h2 className="text-lg font-bold">PRC-style examination readiness</h2><p className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-sm text-amber-900"><strong>Not certified.</strong> {CALCULUS_APPROVED_QUESTIONS.filter(q=>modules.some(m=>m.id===q.moduleId)).length} eligible questions; the 15-item subject allocation cannot be delivered from independently approved questions. No draft will be silently promoted to a scored exam.</p><p className="text-sm">The PRC topic allocation below is an assessment blueprint, not a required number of instructional lessons or a certification of available questions.</p><table className="w-full text-sm text-left"><thead><tr className="border-b"><th className="py-2">Competency</th><th>Target</th><th>Approved</th><th>Shortage</th></tr></thead><tbody>{modules.map(m=>{const count=CALCULUS_APPROVED_QUESTIONS.filter(q=>q.moduleId===m.id).length;return <tr key={m.id} className="border-b border-slate-100"><td className="py-2">{m.id} · {m.title}</td><td>{m.examItems}</td><td>{count}</td><td className="text-amber-800 font-bold">{Math.max(0,m.examItems-count)}</td></tr>})}</tbody></table><p className="text-xs text-slate-600">Passage verification, independent expert answer checks, cognitive-level classifications, question-content fingerprints and joint allocation feasibility must all pass before enabling scored examinations. Developmental practice and personal reading progress do not imply mastery.</p></section>}
    </>}
    </div></div>
  </div>;
};
