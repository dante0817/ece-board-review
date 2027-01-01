import {MathModuleStudyTools} from '../mathematics/MathModuleStudyTools';
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Calculator, ClipboardList, Search } from 'lucide-react';
import { MathLessonCatalog } from '../mathematics/MathLessonCatalog';
import { TreeMenuHeader } from '../../components/TreeMenuHeader';
import { LearnReaderLayout } from '../../components/learn-reader/LearnReaderLayout';
import { ManualLearnTracker } from '../../components/learn-reader/ManualLearnTracker';
import { useMathLessonCatalogProgress } from '../../hooks/useMathLessonCatalogProgress';
import { requestMathLessonDrill } from '../mathematics/mathStudyTracks';
import { useMathLessonLaunch, useReview } from '../../context/ReviewContext';
import { AnalyticGeometryIllustration } from './AnalyticGeometryIllustration';
import { AnalyticPracticePanel } from './AnalyticPracticePanel';
import { ANALYTIC_LESSONS, ANALYTIC_UNITS, ANALYTIC_FORMULAS, ANALYTIC_PRACTICE, ANALYTIC_READER_LESSONS,analyticTrackingId } from './analyticGeometryContent';
import { BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';

type Tab='topics'|'formulas'|'practice';
export const AnalyticGeometryScreen:React.FC=()=>{
 const {setCurrentScreen,setIsLearnReaderActive,currentDateStr,openChat}=useReview();
 const [tab,setTab]=useState<Tab>('topics');
 const [selected,setSelected]=useState<string|null>(null);
 const [practiceTopic,setPracticeTopic]=useState('all');
 const [search,setSearch]=useState('');
 const catalog=useMathLessonCatalogProgress('analytic-geometry',ANALYTIC_LESSONS,analyticTrackingId,currentDateStr);
 useEffect(()=>()=>setIsLearnReaderActive(false),[setIsLearnReaderActive]);
 const openLesson=(id:string)=>{setSelected(id);setIsLearnReaderActive(true)};
 useMathLessonLaunch(id=>Object.hasOwn(ANALYTIC_READER_LESSONS,id),openLesson);
 const closeLesson=()=>{setSelected(null);setIsLearnReaderActive(false)};
 const openPractice=(id?:string)=>{closeLesson();setPracticeTopic(id??'all');setTab('practice')};
 const reviewDue=(groupId:string,lessonId:string)=>{
   if(requestMathLessonDrill('analytic-geometry','review',groupId,lessonId)){
     setIsLearnReaderActive(false);
     setCurrentScreen('practice');
   }else openPractice(lessonId);
 };
 const lesson=ANALYTIC_LESSONS.find(l=>l.topic_id===selected);
 const filteredFormulas=useMemo(()=>ANALYTIC_FORMULAS.filter(f=>`${f.topic_id} ${f.name} ${f.conditions}`.toLowerCase().includes(search.toLowerCase())),[search]);
 const manualProgress=catalog.filter(item=>item.studied).length;
 const btn=(id:Tab,label:string,Icon:typeof BookOpen)=><button type="button" role="tab" aria-selected={tab===id} onClick={()=>{if(tab!==id)setPracticeTopic('all');closeLesson();setTab(id)}} className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-indigo-500 ${tab===id?'bg-indigo-600 text-white':'bg-white border border-slate-200 text-slate-700 hover:bg-indigo-50'}`}><Icon size={17}/>{label}</button>;
 const studyTopic=selected??(tab==='practice'&&practiceTopic!=='all'?practiceTopic:undefined);
 return <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#f4f7fb]" id="analytic-geometry-app-screen">
   <TreeMenuHeader items={[{label:'Board Subjects',onClick:()=>setCurrentScreen('subjects')},{label:'Mathematics',onClick:()=>setCurrentScreen('mathematics')},{label:'Geometry',onClick:()=>setCurrentScreen('geometry')},{label:'Analytic Geometry',isActive:true}]} backButton={{label:'Back to Geometry',onClick:()=>setCurrentScreen('geometry')}}/>
   <div className="flex-1 overflow-y-auto" id="analytic-geometry-scroll-region"><div className="max-w-[1400px] mx-auto p-3 sm:p-6 space-y-4">
     <MathModuleStudyTools track="analytic-geometry" topicId={studyTopic}/>
     <button type="button" onClick={()=>openChat(lesson
       ?`Help me study ${lesson.title} in Analytic Geometry. Walk me through the method, then give me a practice exercise.`
       :'Help me study Analytic Geometry for the ECE board exam. Ask which topic I want to review, then walk me through a method or quiz me.')}
       className="min-h-11 rounded-lg border border-indigo-200 bg-white px-3 text-sm font-semibold text-indigo-800">Ask AI Math Tutor</button>
     {lesson&&selected?<>
       <button type="button" onClick={closeLesson} className="inline-flex items-center gap-2 text-sm rounded-lg border border-indigo-200 bg-white text-indigo-700 px-3 py-2 font-bold"><ArrowLeft size={17}/>Back to Analytic Geometry topics</button>
       <section className="rounded-2xl bg-white border border-indigo-100 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-center"><div className="w-full sm:w-64"><AnalyticGeometryIllustration topicId={selected}/></div><div><p className="text-xs font-bold text-indigo-600">{lesson.topic_id} · {lesson.unit} · {lesson.priority}</p><h2 className="text-xl font-black text-slate-900 mt-2">{lesson.title}</h2><p className="text-slate-600 text-sm mt-2">{lesson.goal}</p><p className="text-xs text-amber-800 mt-2">Original diagram is schematic, not to scale. Draft lesson pending editorial verification.</p></div></section>
       <div className="bg-white rounded-xl p-3 border"><ManualLearnTracker trackingId={analyticTrackingId(lesson.topic_id)} scopeLabel="Analytic Geometry topic · self-reported status" compact/></div>
       <LearnReaderLayout key={selected} lesson={ANALYTIC_READER_LESSONS[selected]} launchTopicId={selected} trackingId={analyticTrackingId(selected)} trackingScopeLabel="Analytic Geometry topic" onClose={closeLesson} onPractice={()=>openPractice(selected)}/>
     </>:<>
       <section className="rounded-3xl bg-gradient-to-br from-sky-50 via-white to-indigo-50 border border-indigo-100 p-5 sm:p-7 shadow-sm flex flex-col sm:flex-row gap-5 items-center justify-between">
         <div><p className="text-xs font-black uppercase tracking-widest text-indigo-600">Engineering Mathematics / Geometry</p><h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">Analytic Geometry</h1><p className="text-sm text-slate-600 mt-2 max-w-3xl">Cartesian coordinates, straight lines, conics, parametric and polar coordinates, vectors and 3D surfaces. Original draft lessons and questions; these are not official board-exam items.</p><div className="mt-4 text-xs text-indigo-800 font-semibold flex flex-wrap gap-2"><span className="bg-white border rounded-lg py-2 px-3">{ANALYTIC_LESSONS.length} lessons</span><span className="bg-white border rounded-lg py-2 px-3">{ANALYTIC_FORMULAS.length} formula notes</span><span className="bg-white border rounded-lg py-2 px-3">{ANALYTIC_PRACTICE.length} practice questions</span><span className="bg-white border rounded-lg py-2 px-3">{manualProgress} self-tracked topics</span></div></div>
         <div className="w-full max-w-[215px] shrink-0"><AnalyticGeometryIllustration topicId="GEO-007"/></div>
       </section>
       <nav role="tablist" aria-label="Analytic Geometry sections" className="flex flex-wrap gap-2">{btn('topics','Learn topics',BookOpen)}{btn('formulas','Formula library',Calculator)}{btn('practice','Practice questions',ClipboardList)}</nav>
       {tab!=='practice'&&<label className="relative block max-w-xl"><Search className="absolute text-slate-400 left-3 top-3" size={18}/><span className="sr-only">Search analytic geometry {tab}</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Search ${tab==='topics'?'topics':'formulas'}...`} className="bg-white border border-slate-200 rounded-xl w-full pl-10 pr-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-indigo-600"/></label>}
       {tab==='formulas'&&<section role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-3">
         {filteredFormulas.map(f=><article key={f.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
           <div className="text-xs font-mono text-indigo-600">{f.id} · {f.topic_id}</div>
           <h3 className="font-bold text-slate-900 mt-2">{f.name}</h3>
           <div className="overflow-auto text-sm my-3"><BlockMath math={f.latex}/></div>
           {f.variableNote&&<p className="mb-2 text-xs text-slate-700"><strong>Variables</strong> {f.variableNote}</p>}
           <p className="text-xs text-amber-800">Conditions: {f.conditions}</p>
           <button onClick={()=>openLesson(f.topic_id)} type="button" className="text-xs font-bold text-indigo-700 mt-3">Open lesson →</button>
         </article>)}
       </section>}
       {tab==='practice'&&<div role="tabpanel"><AnalyticPracticePanel topic={practiceTopic} onTopicChange={setPracticeTopic}/></div>}
     </>}
     <MathLessonCatalog active={!lesson&&tab==='topics'} subject="Analytic Geometry" idPrefix="analytic" initialUnit="AG-U01" units={ANALYTIC_UNITS}
       catalog={catalog} search={search} onClearSearch={()=>setSearch('')} onOpenLesson={openLesson} onReviewDue={reviewDue}/>
   </div></div>
 </div>;
};
