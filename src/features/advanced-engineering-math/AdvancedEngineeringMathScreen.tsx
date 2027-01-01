import { buildIndexedOrders } from '../../domain/assessment/optionOrder';
import { AEM_FORMULA_VARIABLES } from './aemFormulaVariables';
import {MathModuleStudyTools} from '../mathematics/MathModuleStudyTools';
import { MathLessonCatalog } from '../mathematics/MathLessonCatalog';
import { requestMathLessonDrill } from '../mathematics/mathStudyTracks';
import { useMathLessonCatalogProgress } from '../../hooks/useMathLessonCatalogProgress';
import React,{useEffect,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,ClipboardList,FileText,ListChecks,Search,ShieldAlert} from 'lucide-react';
import {TreeMenuHeader} from '../../components/TreeMenuHeader';
import {MathFormula,FormattedMathText} from '../../components/MathFormula';
import {LearnReaderLayout} from '../../components/learn-reader/LearnReaderLayout';
import {ManualLearnTracker} from '../../components/learn-reader/ManualLearnTracker';
import {useMathLessonLaunch,useReview} from '../../context/ReviewContext';
import {AEM_MODULES,AEM_SYLLABUS,AEM_TOS_BLUEPRINT} from './aemCurriculum';
import {AEM_AUTHORED_LESSONS,AEM_DRAFT_QUESTIONS,AEM_CHECKPOINT_QUESTIONS,AEM_ADDITIONAL_QUESTIONS,aemTrackingId,AEM_APPROVED_QUESTION_IDS,type AEMPracticeQuestion} from './aemContent';
import { CoreMathPracticePanel } from '../mathematics/CoreMathPracticePanel';
import {AEMBoardStyleDrill} from './AEMBoardStyleDrill';
import {AEM_BOARD_CANDIDATES} from './aemAssessmentBlueprint';
import {AEM_PRACTICE_STORAGE_KEY,AEM_PRACTICE_HISTORY_CHANGED,readAemPracticeHistory,saveAemPracticeAttempts,aemPracticeSummary,type AEMPracticeAttempt,type AEMPracticeHistory} from './aemPracticeHistory';

type Tab='lessons'|'formulas'|'practice'|'board'|'review';
type MistakeMode='all'|'unresolved'|'ever';
const AEMPractice:React.FC<{
  moduleId:string;
  topicId:string;
  initialMistakeMode:MistakeMode;
  history:AEMPracticeHistory;
  pendingAttempts:readonly AEMPracticeAttempt[];
  onSaveAttempts:(attempts:readonly AEMPracticeAttempt[])=>AEMPracticeHistory|null;
  onScopeChange:(moduleId:string,topicId:string)=>void;
  onStudy:(id:string)=>void;
}>=({moduleId,topicId,initialMistakeMode,history,pendingAttempts,onSaveAttempts,onScopeChange,onStudy})=>{
  const [index,setIndex]=useState(0);
  const [optionOrders] = useState(() => buildIndexedOrders(AEM_DRAFT_QUESTIONS));
  const [selected,setSelected]=useState<number|null>(null);
  const [answers,setAnswers]=useState<Record<string,number>>({});
  const [mistakeMode,setMistakeMode]=useState(initialMistakeMode);
  const [difficulty,setDifficulty]=useState<'all'|'foundation'|'standard'|'challenge'>('all');
  const [correctedQuestion,setCorrectedQuestion]=useState<AEMPracticeQuestion|null>(null);
  const [origin,setOrigin]=useState<'all'|'checkpoint-derived-draft'|'supplemental-original-draft'>('all');
  const questions=AEM_DRAFT_QUESTIONS.filter(q=>(moduleId==='all'||q.moduleId===moduleId)
    &&(!topicId||q.topicId===topicId)
    &&(origin==='all'||q.practiceOrigin===origin)
    &&(difficulty==='all'||q.practiceDifficulty===difficulty)
    &&(mistakeMode==='all'||(mistakeMode==='unresolved'&&history.questions[q.id]?.lastCorrect===false)
      ||(mistakeMode==='ever'&&(history.questions[q.id]?.incorrect??0)>0)));
  const allIds=AEM_DRAFT_QUESTIONS.map(q=>q.id);
  const totals=aemPracticeSummary(history,allIds);
  const position=Math.min(index,Math.max(questions.length-1,0));
  const question:AEMPracticeQuestion|undefined=questions[position];
  const submitted=!!question&&answers[question.id]!==undefined;
  const move=(next:number)=>{setIndex(next);setSelected(null);setCorrectedQuestion(null)};
  const saveAttempts=(attempts:readonly AEMPracticeAttempt[])=>{
    const savedHistory=onSaveAttempts(attempts);
    if(savedHistory)setSelected(null);
    setCorrectedQuestion(
      mistakeMode==='unresolved'&&question&&savedHistory?.questions[question.id]?.lastCorrect?question:null
    );
  };
  const checkAnswer=()=>{
    if(!question||selected===null)return;
    saveAttempts([...pendingAttempts,{
      questionId:question.id,selected,correct:selected===question.correctIndex,at:new Date().toISOString(),
    }]);
    setAnswers(prev=>({...prev,[question.id]:selected}));
    setSelected(null);
  };
  return <div className="space-y-4" id="aem-practice-panel">
    <section className="rounded-xl bg-white border border-slate-200 p-4 space-y-3">
      <h2 className="text-lg font-extrabold">Ungraded practice · development bank</h2>
      <p className="text-sm text-slate-700">{AEM_DRAFT_QUESTIONS.length} developmental questions: {AEM_CHECKPOINT_QUESTIONS.length} lesson checkpoint repeats and {AEM_ADDITIONAL_QUESTIONS.length} separately authored supplemental questions. All results are ungraded. Practice history is saved on this browser when local storage is available; no cloud synchronization or certification is implied. New questions are not independently approved exam families.</p>
      <label className="block text-sm font-semibold">Select a module <select value={moduleId} onChange={e=>{onScopeChange(e.target.value,'');move(0)}} className="block w-full rounded-lg border px-3 py-2 mt-1 bg-white">
        <option value="all">All seven modules</option>{AEM_MODULES.map(m=><option key={m.id} value={m.id}>{m.id} · {m.title}</option>)}
      </select></label>
      {topicId&&<button type="button" className="text-sm font-semibold text-violet-700 underline" onClick={()=>{onScopeChange(moduleId,'');move(0)}}>Show all module questions</button>}
      <label className="block text-sm font-semibold">Practice source <select value={origin} onChange={e=>{setOrigin(e.target.value as typeof origin);move(0)}} className="block w-full rounded-lg border px-3 py-2 mt-1 bg-white">
        <option value="all">All questions (checkpoints + supplemental)</option>
        <option value="checkpoint-derived-draft">Lesson checkpoints only</option>
        <option value="supplemental-original-draft">Supplemental original questions only</option>
      </select></label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block text-sm font-semibold">Difficulty (provisional)
          <select value={difficulty} onChange={e=>{setDifficulty(e.target.value as typeof difficulty);move(0)}} className="block w-full rounded-lg border px-3 py-2 mt-1 bg-white">
            <option value="all">All difficulties</option><option value="foundation">Foundation</option><option value="standard">Standard</option><option value="challenge">Challenge</option>
          </select>
        </label>
        <label className="block text-sm font-semibold">Saved mistake review
          <select value={mistakeMode} onChange={e=>{setMistakeMode(e.target.value as typeof mistakeMode);move(0)}} className="block w-full rounded-lg border px-3 py-2 mt-1 bg-white">
            <option value="all">All questions</option><option value="unresolved">Most recent attempt incorrect</option><option value="ever">Incorrect on any previous attempt</option>
          </select>
        </label>
      </div>
      <p className="text-xs text-slate-600">Difficulty labels are preliminary study guidance, not PRC cognitive classifications. Retrying a missed question updates its latest result while retaining its incorrect-attempt count.</p>
      <div role="status" className="text-xs text-violet-800 space-y-1">
        <p><strong>This visit:</strong> {Object.keys(answers).length} questions answered · {AEM_DRAFT_QUESTIONS.filter(q=>answers[q.id]===q.correctIndex).length} latest answers correct</p>
        <p><strong>Saved practice history:</strong> {totals.questionsAttempted}/{AEM_DRAFT_QUESTIONS.length} questions attempted · {totals.correctAttempts}/{totals.totalAttempts} correct attempts · {totals.unresolved} latest incorrect · {totals.everMissed} ever missed</p>
      </div>
      {pendingAttempts.length>0&&<div className="space-y-2">
        <p role="alert" className="text-sm text-amber-900">Some answers could not be saved. Retry before leaving Advanced Engineering Mathematics.</p>
        <button type="button" onClick={()=>saveAttempts(pendingAttempts)} className="rounded-lg border border-violet-300 px-3 py-2 text-sm font-semibold text-violet-800">Retry saving answers</button>
      </div>}
    </section>
    {correctedQuestion&&<section className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2 text-sm" role="status">
      <p className="font-bold">Correct. This question has been removed from the latest-mistakes list.</p>
      {correctedQuestion.work.map((line,i)=><p key={i}><FormattedMathText text={line}/></p>)}
    </section>}
    {question?<section key={question.id} className="rounded-xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4">
      <div className="flex justify-between text-xs font-semibold text-violet-700"><span>{question.topicId.toUpperCase()} · {question.practiceOrigin==='supplemental-original-draft'?'supplemental draft':'checkpoint-derived draft'} · {question.practiceDifficulty} difficulty</span><span>{position+1} of {questions.length}</span></div>
      {mistakeMode==='unresolved'&&<p className="text-sm text-slate-600">{AEM_AUTHORED_LESSONS[question.topicId]?.title}</p>}
      <h3 className="font-bold text-base text-slate-900"><FormattedMathText text={question.prompt}/></h3>
      <fieldset disabled={submitted} className="space-y-2"><legend className="sr-only">Choose one answer</legend>{optionOrders[question.id].map((i,position)=><label key={i} className={`flex items-center gap-3 border rounded-lg p-3 text-sm cursor-pointer ${submitted&&i===question.correctIndex?'bg-emerald-50 border-emerald-300':submitted&&i===answers[question.id]?'bg-rose-50 border-rose-300':!submitted&&selected===i?'bg-violet-50 border-violet-300':'border-slate-200'}`}><input type="radio" name={`aem-${question.id}`} checked={(submitted?answers[question.id]:selected)===i} onChange={()=>setSelected(i)}/><span className="min-w-0 break-words">{String.fromCharCode(65+position)}. <FormattedMathText text={question.options[i]}/></span></label>)}</fieldset>
      {!submitted?<button type="button" disabled={selected===null} onClick={checkAnswer} className="rounded-lg bg-violet-700 text-white font-semibold text-sm px-4 py-2 disabled:opacity-40">Reveal and check answer</button>:<div className="rounded-xl bg-slate-50 border p-4 space-y-2 text-sm" role="status"><p className="font-bold">{answers[question.id]===question.correctIndex?'Correct':'Review the solution'}</p><p><strong>Correct answer: </strong><FormattedMathText text={question.options[question.correctIndex]}/></p>{question.work.map((line,i)=><p key={i}><FormattedMathText text={line}/></p>)}<p className="text-amber-900"><strong>Conditions:</strong> <FormattedMathText text={question.restriction}/></p><p className="text-xs text-slate-500">Developmental item only. Never used as independently certified exam evidence.</p>
      {history.questions[question.id]&&<p className="text-xs text-slate-600">Saved history: {history.questions[question.id].attempts} attempt(s) · {history.questions[question.id].correct} correct · {history.questions[question.id].incorrect} incorrect.</p>}
      <button type="button" className="rounded-lg border border-violet-300 px-3 py-1.5 text-xs font-semibold text-violet-800" onClick={()=>{setAnswers(prev=>{const next={...prev};delete next[question.id];return next});setSelected(null)}}>Try this question again</button>
    </div>}
      <div className="flex justify-between gap-3"><button type="button" disabled={position===0} onClick={()=>move(position-1)} className="flex gap-1 items-center rounded-lg border px-3 py-2 disabled:opacity-40"><ArrowLeft size={15}/>Previous</button><button type="button" onClick={()=>onStudy(question.topicId)} className="text-sm text-violet-700 underline">Review related lesson</button><button type="button" disabled={position===questions.length-1} onClick={()=>move(position+1)} className="flex gap-1 items-center rounded-lg bg-violet-700 text-white px-3 py-2 disabled:opacity-40">Next<ArrowRight size={15}/></button></div>
    </section>:<p role="status" className="rounded-lg bg-white border p-4">{mistakeMode==='unresolved'?'No saved mistakes match these filters.':'No questions match this filter.'}</p>}
  </div>;
};
const catalogLessons=AEM_SYLLABUS.map(lesson=>({
  topic_id:lesson.runtimeLessonId,unit_id:lesson.moduleId,title:lesson.title,
  concept:`${lesson.id} ${lesson.moduleId} ${lesson.objective}`,
}));
const catalogUnits=AEM_MODULES.map(module=>({
  unit_id:module.id,name:`${module.id} · ${module.title}`,description:`PRC TOS ${module.tos}`,
}));

export const AdvancedEngineeringMathScreen:React.FC=()=>{
  const {setCurrentScreen,setIsLearnReaderActive,topicLaunchIntent,clearTopicLaunchIntent,currentDateStr,openChat}=useReview();
  const [tab,setTab]=useState<Tab>('lessons');
  const [opened,setOpened]=useState<string|null>(null);
  const [query,setQuery]=useState('');
  const [practiceModule,setPracticeModule]=useState('all');
  const [practiceTopic,setPracticeTopic]=useState('');
  const [practiceMistakeMode,setPracticeMistakeMode]=useState<MistakeMode>('all');
  const [practiceVisit,setPracticeVisit]=useState(0);
  const [practiceHistory,setPracticeHistory]=useState(readAemPracticeHistory);
  const [pendingAttempts,setPendingAttempts]=useState<readonly AEMPracticeAttempt[]>([]);
  const catalog=useMathLessonCatalogProgress('advanced-engineering-math',catalogLessons,aemTrackingId,currentDateStr,practiceHistory);
  useEffect(()=>{const cb=()=>setPracticeHistory(readAemPracticeHistory());const storage=(e:StorageEvent)=>{if(!e.key||e.key===AEM_PRACTICE_STORAGE_KEY)cb()};
    window.addEventListener(AEM_PRACTICE_HISTORY_CHANGED,cb);window.addEventListener('storage',storage);
    return()=>{window.removeEventListener(AEM_PRACTICE_HISTORY_CHANGED,cb);window.removeEventListener('storage',storage)}},[]);
  const historySummary=aemPracticeSummary(practiceHistory,AEM_DRAFT_QUESTIONS.map(q=>q.id));
  useEffect(()=>()=>setIsLearnReaderActive(false),[setIsLearnReaderActive]);
  useEffect(()=>{
    if(topicLaunchIntent?.view!=='mistakes')return;
    const lesson=AEM_SYLLABUS.find(entry=>entry.runtimeLessonId===topicLaunchIntent.topicId);
    if(topicLaunchIntent.topicId!=='all'&&!lesson){
      clearTopicLaunchIntent();
      return;
    }
    setOpened(null);
    setIsLearnReaderActive(false);
    setPracticeModule(lesson?.moduleId??'all');
    setPracticeTopic(lesson?.runtimeLessonId??'');
    setPracticeMistakeMode('unresolved');
    setTab('practice');
    clearTopicLaunchIntent();
  },[topicLaunchIntent,clearTopicLaunchIntent,setIsLearnReaderActive]);
  const selected=opened?AEM_AUTHORED_LESSONS[opened]:undefined;
  const studied=catalog.filter(lesson=>lesson.studied).length;
  const close=()=>{setOpened(null);setIsLearnReaderActive(false)};
  const open=(id:string)=>{if(!AEM_AUTHORED_LESSONS[id])return;setOpened(id);setIsLearnReaderActive(true);setTab('lessons')};
  useMathLessonLaunch(id=>Object.hasOwn(AEM_AUTHORED_LESSONS,id),open);
  const switchTab=(t:Tab)=>{
    close();
    if(t==='practice'&&practiceTopic)setPracticeVisit(visit=>visit+1);
    setPracticeTopic('');
    setPracticeMistakeMode('all');
    setTab(t);
  };
  const setPracticeScope=(moduleId:string,topicId:string)=>{setPracticeModule(moduleId);setPracticeTopic(topicId)};
  const practiceFor=(moduleId:string,topicId='')=>{switchTab('practice');setPracticeScope(moduleId,topicId)};
  const savePracticeAttempts=(attempts:readonly AEMPracticeAttempt[])=>{
    const savedHistory=saveAemPracticeAttempts(attempts);
    if(savedHistory)setPracticeHistory(savedHistory);
    setPendingAttempts(savedHistory?[]:attempts);
    return savedHistory;
  };
  const reviewDue=(unitId:string,lessonId:string)=>{
    if(requestMathLessonDrill('advanced-engineering-math','review',unitId,lessonId)){
      setIsLearnReaderActive(false);
      setCurrentScreen('practice');
    }else practiceFor(unitId,lessonId);
  };
  const showCatalog=tab==='lessons'&&!selected;
  const studyTopic=selected?.id??(tab==='practice'?practiceTopic:undefined);
  const practiceGroup=tab==='practice'&&practiceModule!=='all'?practiceModule:undefined;
  return <div id="advanced-engineering-math-app-screen" className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#f4f7fb]">
    <TreeMenuHeader items={[{label:'Mathematics',onClick:()=>setCurrentScreen('mathematics')},{label:'Advanced Engineering Mathematics',isActive:true}]} backButton={{label:'Back to Mathematics',onClick:()=>setCurrentScreen('mathematics')}}/>
    <div id="aem-scroll-region" className="flex-1 overflow-y-auto"><div className="max-w-[1180px] mx-auto p-4 sm:p-6 space-y-4">
      <MathModuleStudyTools track="advanced-engineering-math" topicId={studyTopic} practiceGroupId={practiceGroup}/>
      <button type="button" onClick={()=>openChat(selected
        ?`Help me study ${selected.title} in Advanced Engineering Mathematics. Walk me through the method, then give me a practice exercise.`
        :'Help me study Advanced Engineering Mathematics for the ECE board exam. Ask which topic I want to review, then walk me through a method or quiz me.')}
        className="min-h-11 rounded-lg border border-violet-200 bg-white px-3 text-sm font-semibold text-violet-800">Ask AI Math Tutor</button>
      {selected?<>
        <button type="button" onClick={close} className="inline-flex gap-2 items-center rounded-lg bg-white border border-violet-200 px-3 py-2 text-sm font-semibold text-violet-800"><ArrowLeft size={16}/>All Advanced Engineering Mathematics lessons</button>
        <section className="rounded-xl bg-white border border-slate-200 p-4"><p className="text-xs font-semibold text-amber-800">{selected.id.toUpperCase()} · original draft / ungraded</p><h1 className="text-xl font-extrabold mt-1">{selected.title}</h1><p className="text-sm text-slate-600 mt-2">{selected.summary}</p></section>
        <LearnReaderLayout key={selected.id} lesson={selected} trackingId={aemTrackingId(selected.id)} trackingScopeLabel={`Advanced Engineering Mathematics · ${selected.title}`} onPractice={()=>practiceFor(selected.id.slice(0,5).toUpperCase(),selected.id)} onClose={close}/>
        <ManualLearnTracker trackingId={aemTrackingId(selected.id)} scopeLabel={`Advanced Engineering Mathematics · ${selected.title}`} compact/>
      </>:<>
        <header className="flex items-center gap-3"><span className="bg-violet-100 rounded-2xl p-3 text-violet-700"><BookOpen size={28}/></span><div><h1 className="text-xl sm:text-2xl font-black text-slate-900">Advanced Engineering Mathematics</h1><p className="text-sm text-slate-600">Core Engineering Mathematics · {AEM_MODULES.length} modules · {AEM_SYLLABUS.length} readable draft lessons · {AEM_DRAFT_QUESTIONS.length} developmental practice questions</p></div></header>
        <p role="status" className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-950"><strong>Draft curriculum available.</strong> All 49 planned topics have readable lessons and guided examples. Developmental questions are ungraded and await editorial approval. Subject timed practice saves study results separately. Reading progress is self-reported.</p>
        <nav className="flex gap-2 flex-wrap" aria-label="Advanced Engineering Mathematics activities">{([{id:'lessons',label:'Lessons',Icon:BookOpen},{id:'formulas',label:'Formulas',Icon:FileText},{id:'practice',label:'Practice',Icon:ListChecks},{id:'board',label:'Board-style drill',Icon:ClipboardList},{id:'review',label:'Review status',Icon:ClipboardList}] as const).map(item=><button key={item.id} type="button" id={`aem-tab-${item.id}`} aria-current={tab===item.id?'page':undefined} onClick={()=>switchTab(item.id)} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-indigo-600 ${tab===item.id?'bg-violet-700 text-white':'bg-white border border-slate-200 text-slate-700 hover:bg-violet-50'}`}><item.Icon size={16}/>{item.label}</button>)}</nav>
        {tab==='formulas'&&<section id="aem-formulas-panel" className="rounded-xl bg-white border border-slate-200 p-4 sm:p-6 space-y-5"><h2 className="font-extrabold text-lg">Advanced Engineering Mathematics formulas · draft reference</h2><p className="text-sm text-slate-600">All 49 topic formulas are included; consult each lesson for restrictions and special cases.</p>{AEM_MODULES.map(m=><div key={m.id} className="space-y-3"><h3 className="font-bold text-violet-800 border-b pb-2">{m.id} · {m.title}</h3>{AEM_SYLLABUS.filter(l=>l.moduleId===m.id).map(l=><article key={l.id} className="border rounded-lg bg-slate-50 p-3 space-y-2"><h4 className="text-sm font-semibold">{l.id} · {l.title}</h4><div className="overflow-x-auto"><MathFormula formula={l.formula} block/></div><p className="text-xs text-slate-700"><strong>Variables</strong> {AEM_FORMULA_VARIABLES[l.runtimeLessonId]}</p><p className="text-xs text-amber-900"><FormattedMathText text={l.validation_requirements}/></p><button type="button" onClick={()=>open(l.runtimeLessonId)} className="text-xs font-semibold text-violet-700 underline">Open lesson</button></article>)}</div>)}</section>}
        {tab==='practice'&&<>
          {practiceMistakeMode==='all'&&<CoreMathPracticePanel track="advanced-engineering-math" topicId={practiceTopic} moduleId={practiceGroup}/>}
          <AEMPractice key={`${practiceVisit}:${practiceMistakeMode}`} moduleId={practiceModule} topicId={practiceTopic} initialMistakeMode={practiceMistakeMode}
            history={practiceHistory} pendingAttempts={pendingAttempts} onSaveAttempts={savePracticeAttempts} onScopeChange={setPracticeScope}
            onStudy={id=>{open(id);if(practiceMistakeMode==='unresolved')setTab('practice')}}/>
        </>}
        {tab==='board'&&<AEMBoardStyleDrill/>}
        {tab==='review'&&<section id="aem-review-panel" className="rounded-xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4">
        <h3 className="font-extrabold text-base">Locally saved practice performance</h3>
        <p className="text-sm text-slate-700">{historySummary.questionsAttempted} of {AEM_DRAFT_QUESTIONS.length} questions attempted · {historySummary.correctAttempts} correct of {historySummary.totalAttempts} total attempts · {historySummary.unresolved} questions with latest incorrect attempts · {historySummary.everMissed} questions ever missed.</p>
        <p className="text-xs text-slate-500">Stored only in this browser on this device; not shared between devices and not evidence of scored-exam mastery. Existing lesson study records remain separate.</p>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left"><th className="py-2">Module</th><th>Questions tried</th><th>Latest correct</th><th>Unresolved</th></tr></thead><tbody>{AEM_MODULES.map(m=>{const ids=AEM_DRAFT_QUESTIONS.filter(q=>q.moduleId===m.id).map(q=>q.id);const stats=aemPracticeSummary(practiceHistory,ids);return <tr key={m.id} className="border-b border-slate-100"><td className="py-2">{m.id}</td><td>{stats.questionsAttempted}/{ids.length}</td><td>{stats.questionsCorrectLast}</td><td>{stats.unresolved}</td></tr>})}</tbody></table></div>
        <h2 className="font-extrabold text-lg flex gap-2 items-center"><ShieldAlert size={20} className="text-amber-700"/>Curriculum and examination status</h2><p className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900"><strong>Not approved for scored PRC mock examinations.</strong> {AEM_APPROVED_QUESTION_IDS.length} independently approved AEM exam questions. Practice is separate from the scored pool.</p><p className="text-sm text-slate-700">All {AEM_SYLLABUS.length} planned lessons are authored developmental drafts, with distinct lesson-section identities. There are {AEM_DRAFT_QUESTIONS.length} ungraded practice questions, plus {AEM_BOARD_CANDIDATES.length} separate board-style draft candidates (two provisional 15-item forms). There are  {AEM_CHECKPOINT_QUESTIONS.length} checkpoint-derived items and {AEM_ADDITIONAL_QUESTIONS.length} separately authored supplemental drafts. Supplemental items have distinct prompts and recorded skill labels, but have not undergone independent family certification. Reference TOC locations are not passage verification.</p><div className="overflow-x-auto"><table className="min-w-[560px] w-full text-sm"><thead><tr className="border-b text-left"><th className="py-2">Competency</th><th>Knowledge</th><th>Comprehension</th><th>Application</th><th>Analysis</th><th>Total</th></tr></thead><tbody>{AEM_TOS_BLUEPRINT.cells.map(c=><tr key={c.tos} className="border-b border-slate-100"><td className="py-2">{c.tos}</td><td>{c.knowledge}</td><td>{c.comprehension}</td><td>{c.application}</td><td>{c.analysis}</td><td>{c.total}</td></tr>)}</tbody></table></div><p className="text-xs text-slate-600">{AEM_TOS_BLUEPRINT.version}. Before certification: independent answer review, syllabus alignment, cognitive quotas, duplicate/fingerprint audit and scored-selector feasibility must all pass.</p></section>}
      </>}
      <div id="aem-lessons-panel" className="space-y-3" hidden={!showCatalog}>
        {showCatalog&&<section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-semibold">{studied} / {AEM_SYLLABUS.length} lessons have self-reported study activity</p>
          <label className="block text-sm font-semibold">Find a lesson <span className="relative mt-1 block">
            <Search className="absolute left-3 top-3 text-slate-400" size={17}/>
            <input type="search" value={query} onChange={event=>setQuery(event.target.value)}
              placeholder="Search all AEM topics..." className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm"/>
          </span></label>
        </section>}
        <MathLessonCatalog active={showCatalog} subject="Advanced Engineering Mathematics" idPrefix="aem" initialUnit="AEM01"
          units={catalogUnits} catalog={catalog} search={query} onClearSearch={()=>setQuery('')}
          onOpenLesson={open} onReviewDue={reviewDue} onPracticeUnit={practiceFor}/>
      </div>
    </div></div>
  </div>;
};
