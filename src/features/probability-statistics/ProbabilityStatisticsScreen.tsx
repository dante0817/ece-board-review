import {MathModuleStudyTools} from '../mathematics/MathModuleStudyTools';
import React, { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, FileText, ListChecks } from 'lucide-react';
import { useMathLessonLaunch, useReview } from '../../context/ReviewContext';
import { TreeMenuHeader } from '../../components/TreeMenuHeader';
import { FeatureIcon } from '../../components/common/FeatureIcon';
import { CoreMathPracticePanel } from '../mathematics/CoreMathPracticePanel';
import { LearnReaderLayout } from '../../components/learn-reader/LearnReaderLayout';
import { ManualLearnTracker } from '../../components/learn-reader/ManualLearnTracker';
import { useMathLessonCatalogProgress } from '../../hooks/useMathLessonCatalogProgress';
import { MathLessonCatalog } from '../mathematics/MathLessonCatalog';
import { requestMathLessonDrill } from '../mathematics/mathStudyTracks';
import { MathFormula } from '../../components/MathFormula';
import { PS_LESSONS, PS_MODULES, PS_READER_LESSONS, PS_PRACTICE_QUESTIONS, PS_BLUEPRINT, PS_BOARD_EXAM_READY, PS_BOARD_EXAM_QUESTIONS, PS_READINESS_PREFLIGHT, PS_COGNITIVE_PREFLIGHT, PS_JOINT_BLUEPRINT_FEASIBLE, PS_EDITORIAL_PREFLIGHT, PS_PRELIMINARY_CONCEPT_REVIEW, PS_SOURCE_SECTION_EVIDENCE, psTrackingId } from './psContent';
import { PSPracticePanel } from './PSPracticePanel';
import { PS_FORMULA_VARIABLES } from './psFormulaVariables';

type Tab='learn'|'formulas'|'practice'|'readiness';
const catalogLessons=PS_LESSONS.map(lesson=>({...lesson,topic_id:lesson.id,unit_id:lesson.moduleId}));
const catalogUnits=PS_MODULES.map(module=>({unit_id:module.id,name:`${module.id} · ${module.title}`,
  description:module.tos==='Foundation'?'Probability foundation':`PRC TOS ${module.tos}`}));
export const ProbabilityStatisticsScreen:React.FC=()=>{
  const {setCurrentScreen,setIsLearnReaderActive,currentDateStr,openChat}=useReview();
  const [tab,setTab]=useState<Tab>('learn');
  const [opened,setOpened]=useState<string|null>(null);
  const [search,setSearch]=useState('');
  const [practiceTopic,setPracticeTopic]=useState('all');
  const [practiceModule,setPracticeModule]=useState('all');
  const catalog=useMathLessonCatalogProgress('probability-statistics',catalogLessons,psTrackingId,currentDateStr);
  useEffect(()=>()=>setIsLearnReaderActive(false),[setIsLearnReaderActive]);
  const openLesson=(id:string)=>{setTab('learn');setOpened(id);setIsLearnReaderActive(true)};
  useMathLessonLaunch(id=>Object.hasOwn(PS_READER_LESSONS,id),openLesson);
  const closeLesson=()=>{setOpened(null);setIsLearnReaderActive(false)};
  const setPracticeScope=(moduleId:string,topicId:string)=>{setPracticeModule(moduleId);setPracticeTopic(topicId)};
  const openPractice=(topic:string,moduleId:string)=>{closeLesson();setPracticeScope(moduleId,topic);setTab('practice')};
  const reviewDue=(unitId:string,lessonId:string)=>{
    if(requestMathLessonDrill('probability-statistics','review',unitId,lessonId)){
      setIsLearnReaderActive(false);
      setCurrentScreen('practice');
    }else openPractice(lessonId,unitId);
  };
  const chosen=PS_LESSONS.find(l=>l.id===opened);
  const studied=catalog.filter(item=>item.studied).length;
  const showCatalog=!chosen&&tab==='learn';
  const scopedTopic=practiceTopic==='all'?undefined:practiceTopic;
  const studyTopic=opened??(tab==='practice'?scopedTopic:undefined);
  const practiceGroup=tab==='practice'&&practiceModule!=='all'?practiceModule:undefined;
  return <div id="probability-statistics-app-screen" className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#f4f7fb]">
    <TreeMenuHeader items={[{label:'Mathematics',onClick:()=>setCurrentScreen('mathematics')},{label:'Probability & Statistics',isActive:true}]} backButton={{label:'Back to Mathematics',onClick:()=>setCurrentScreen('mathematics')}}/>
    <div className="flex-1 overflow-y-auto" id="ps-scroll-region"><div className="max-w-[1180px] mx-auto p-4 sm:p-6 space-y-4">
      <MathModuleStudyTools track="probability-statistics" topicId={studyTopic} practiceGroupId={practiceGroup}/>
      <button type="button" onClick={()=>openChat(chosen
        ?`Help me study ${chosen.title} in Probability & Statistics. Walk me through the method, then give me a practice exercise.`
        :'Help me study Probability & Statistics for the ECE board exam. Ask which topic I want to review, then walk me through a method or quiz me.')}
        className="min-h-11 rounded-lg border border-indigo-200 bg-white px-3 text-sm font-semibold text-indigo-800">Ask AI Math Tutor</button>
      {chosen&&opened?<>
        <button type="button" onClick={closeLesson} className="inline-flex gap-2 items-center rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm font-semibold text-indigo-700"><ArrowLeft size={16}/>Back to Probability & Statistics</button>
        <section className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5"><p className="text-xs text-indigo-700 font-bold">{chosen.id} · Development lesson</p><h1 className="text-xl font-extrabold mt-1 text-slate-900">{chosen.title}</h1><p className="mt-2 text-sm text-slate-600">{chosen.summary}</p></section>
        <LearnReaderLayout key={chosen.id} lesson={PS_READER_LESSONS[chosen.id]} launchTopicId={chosen.id} trackingId={psTrackingId(chosen.id)} trackingScopeLabel={`Probability & Statistics · ${chosen.title}`} onPractice={()=>openPractice(chosen.id,chosen.moduleId)} onClose={closeLesson}/>
        <ManualLearnTracker trackingId={psTrackingId(chosen.id)} scopeLabel={`Probability & Statistics · ${chosen.title}`} compact/>
        <button type="button" onClick={()=>openPractice(chosen.id,chosen.moduleId)} className="rounded-xl bg-indigo-700 text-white px-4 py-3 font-semibold text-sm">Practice this lesson</button>
      </>:<>
        <header className="flex items-center gap-3"><FeatureIcon name="mathematics" size="large"/><div><h1 className="text-xl sm:text-2xl font-black text-slate-900">Probability & Statistics</h1><p className="text-sm text-slate-600">Engineering Data Analysis · 8 modules · {PS_LESSONS.length} introductory draft lessons · {PS_PRACTICE_QUESTIONS.length} independent development practice questions</p></div></header>
        <nav className="flex gap-2 flex-wrap" aria-label="Probability Statistics activities">
          {([{id:'learn',label:'Lessons',Icon:BookOpen},{id:'formulas',label:'Formulas',Icon:FileText},{id:'practice',label:'Practice',Icon:ListChecks},{id:'readiness',label:'Review status',Icon:FileText}] as const).map(t=><button key={t.id} type="button" id={`ps-tab-${t.id}`} aria-current={tab===t.id?'page':undefined} onClick={()=>{closeLesson();setTab(t.id)}} className={`inline-flex gap-2 items-center rounded-xl px-4 py-2.5 font-bold text-sm ${tab===t.id?'bg-indigo-700 text-white':'bg-white border border-slate-200 text-slate-700 hover:bg-indigo-50'}`}><t.Icon size={16}/>{t.label}</button>)}
        </nav>
        {tab==='formulas' && <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-6" id="ps-formulas-panel">
          <h2 className="text-lg font-bold text-slate-900">Formula Reference</h2>
          <p className="text-xs text-slate-600">A concise developmental formula reference. Check assumptions in the related lessons.</p>
          {PS_MODULES.map(module => <div key={module.id} className="space-y-3">
            <h3 className="border-b pb-2 font-bold text-indigo-800">{module.title}</h3>
            {PS_LESSONS.filter(lesson => lesson.moduleId === module.id).map(lesson => (
              <div key={lesson.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <h4 className="text-sm font-semibold text-slate-800">{lesson.title}</h4>
                <div className="mt-3 max-w-full overflow-x-auto"><MathFormula formula={lesson.latex} block/></div>
                <p className="mt-2 text-xs text-slate-700"><strong>Variables</strong> {PS_FORMULA_VARIABLES[lesson.id]}</p>
                <p className="mt-2 text-xs text-amber-800">{lesson.guardrail}</p>
              </div>
            ))}
          </div>)}
        </section>}
        {tab==='readiness'&&<section id="ps-readiness-panel" className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4">
          <h2 className="font-extrabold text-lg text-slate-900">PRC assessment readiness — editorial preflight</h2>
          <p role="status" className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">{PS_BOARD_EXAM_READY?'Competency count preflight met; independent examination certification is still required.':'Not approved for scored PRC mock exams.'} {PS_BOARD_EXAM_QUESTIONS.length} of {PS_PRACTICE_QUESTIONS.length} independent questions have passed every assessment gate. Practice answers and manual study activity are not certified board mastery.</p>
          <p className="text-xs text-slate-600">Blueprint: {PS_BLUEPRINT.version}. These targets describe the official 15-item Engineering Data Analysis distribution, not the number of draft questions to write. Classification and textbook section mappings remain provisional.</p>
          <p className="text-xs text-slate-700">Additional v10.68 checks: {Object.values(PS_SOURCE_SECTION_EVIDENCE).filter(e=>e.localSectionTopicCorroborated).length}/80 source sections locally corroborated; {PS_PRELIMINARY_CONCEPT_REVIEW.length}/41 conceptual answers received a preliminary logical review. Neither check is independent expert signoff; approvals remain zero.</p>
          <p className="text-xs text-slate-700">Source evidence: {PS_EDITORIAL_PREFLIGHT.sourcePageReadable}/{PS_EDITORIAL_PREFLIGHT.sourceRecords} lesson research-source pages checked during the audit; {PS_EDITORIAL_PREFLIGHT.fullLessonPassagesApproved}/{PS_EDITORIAL_PREFLIGHT.sourceRecords} entire lesson passages independently approved. Concept questions: {PS_EDITORIAL_PREFLIGHT.conceptualSMEApproved}/{PS_EDITORIAL_PREFLIGHT.conceptualQuestions} with editorial signoff. Readable reference pages and arithmetic checks do not certify a lesson or exam question.</p>
          <div className="overflow-x-auto"><table className="min-w-[540px] w-full text-sm text-left"><thead><tr className="border-b text-slate-700"><th className="py-2">Competency</th><th className="py-2">Target</th><th className="py-2">Approved</th><th className="py-2">Gap</th></tr></thead><tbody>{PS_READINESS_PREFLIGHT.map(c=><tr key={c.id} className="border-b border-slate-100"><td className="py-2 pr-3">{c.id} · {c.label}</td><td className="py-2">{c.items}</td><td className="py-2">{c.approved}</td><td className="py-2 font-bold text-amber-800">{c.missing}</td></tr>)}</tbody></table></div>
          <p className="text-xs text-slate-600">v10.69 release gate: SHA-256 fingerprints bind review records to exact lesson and question content. Editing a stem, option, answer, explanation or lesson text invalidates its old review fingerprint. A deterministic 15-item selector is available only after a jointly feasible, fully approved pool exists; no draft item can be selected.</p>
          <p className="text-xs text-slate-600">Provisional cognitive-level preflight: {PS_COGNITIVE_PREFLIGHT.map(c=>`${c.level} ${c.approved}/${c.target}`).join(" · ")}. Joint competency/cognitive allocation feasible: {PS_JOINT_BLUEPRINT_FEASIBLE?'yes':'no'}. Approved cognitive levels are required before any scored assessment selection.</p>
          <p className="text-xs text-slate-600">PS02 Combinatorics and PS03 Probability are prerequisites for the 5.2 competency, not independently allocated PRC item quotas. The proposed question cognitive levels have not been expert-approved. Reference locators identify textbook tables of contents only, not verified lesson passages.</p>
        </section>}
        {tab==='practice'&&<>
          <CoreMathPracticePanel key={scopedTopic} track="probability-statistics" topicId={scopedTopic}/>
          <PSPracticePanel topicId={practiceTopic} moduleId={practiceModule} onScopeChange={setPracticeScope}/>
        </>}
      </>}
      <div id="ps-lessons-panel" hidden={!showCatalog} className="space-y-3">
        {showCatalog&&<div className="space-y-2 rounded-xl border bg-white p-4">
          <p className="text-sm font-semibold text-slate-800">{studied} / {PS_LESSONS.length} lessons with self-reported study activity</p>
          <label className="block text-xs font-bold text-slate-700">Find a lesson
            <input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search titles or topics..." className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/>
          </label>
        </div>}
        <MathLessonCatalog active={showCatalog} subject="Probability & Statistics" idPrefix="ps" initialUnit="PS01" units={catalogUnits}
          catalog={catalog} search={search} onClearSearch={()=>setSearch('')} onOpenLesson={openLesson} onReviewDue={reviewDue}
          onPracticeUnit={unitId=>openPractice('all',unitId)}/>
      </div>
    </div></div>
  </div>;
};
