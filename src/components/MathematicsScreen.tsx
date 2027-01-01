import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, ChevronRight, ClipboardList, GraduationCap, ListChecks, X } from 'lucide-react';
import { useReview } from '../context/ReviewContext';
import { AppArtwork } from './common/AppArtwork';
import { FeatureIcon } from './common/FeatureIcon';
import { TreeMenuHeader } from './TreeMenuHeader';
import { SubjectOutlineModal } from './SubjectOutlineModal';
import { AlgebraFormulaModal } from './AlgebraFormulaModal';
import { FlashcardsModal } from './FlashcardsModal';
import { MATH_CATALOG, getRecentMathSubject, type MathCatalogEntry } from '../features/mathematics/mathCatalog';
import { isMathStudyTrack, MATH_SKILL_CHECK_VERSION, mathSkillCheckSubjectId, requestMathLessonDrill } from '../features/mathematics/mathStudyTracks';
import { mathTimedExamScopes } from '../features/mathematics/mathExamCenterLaunch';
import { LEARN_READER_STORAGE_KEY, RECENT_MATH_LESSON_CHANGED, readReaderStore, readRecentMathLesson } from '../domain/learn/readerProgress';
import { PRACTICE_ENGINE_KEY, PRACTICE_RESULTS_CHANGED, loadPracticeStore } from '../domain/practice/practiceStorage';
import { MATH_NATIVE_PRACTICE_CHANGED } from '../features/mathematics/mathNativePractice';
import { AEM_PRACTICE_HISTORY_CHANGED, AEM_PRACTICE_STORAGE_KEY, readAemPracticeHistory } from '../features/advanced-engineering-math/aemPracticeHistory';

type LessonMistake={id:string;title:string;groupId:string;mistakes:number;openSavedAemPractice?:boolean};
const lessonReviewLabels={trigonometry:'Trigonometry','plane-geometry':'Plane Geometry','solid-mensuration':'Solid Mensuration',
  'analytic-geometry':'Analytic Geometry','probability-statistics':'Probability & Statistics',
  'differential-calculus':'Differential Calculus','integral-calculus':'Integral Calculus',
  'differential-equations':'Differential Equations','advanced-engineering-math':'Advanced Engineering Mathematics',
  'electromagnetic-math':'Electromagnetic Mathematics','signal-processing-math':'Signal Processing Mathematics',
  'control-systems-math':'Control Systems Mathematics'} as const;
type LessonReviewTrack=keyof typeof lessonReviewLabels;
const lessonReviewTracks=Object.keys(lessonReviewLabels) as LessonReviewTrack[];
const skillCheckSubjectIds=new Set(lessonReviewTracks.flatMap(track=>isMathStudyTrack(track)?[mathSkillCheckSubjectId(track)]:[]));
const timedPracticeSubjectIds = new Set(Object.values(mathTimedExamScopes));

interface PracticeProgress {
  attemptedQuestions: number;
  lessonMistakes: Record<LessonReviewTrack,LessonMistake[]>;
}

const countSectionsRead = () => Object.values(readReaderStore().topics)
  .reduce((total, topic) => total + topic.completedSectionIds.length, 0);

const progressActionClass = 'mt-2 inline-flex min-h-11 items-center gap-1 rounded text-sm font-semibold text-blue-800 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-blue-600';

export const MathematicsScreen: React.FC = () => {
  const {setCurrentScreen,navigateToReferenceTopic,subjects,allTopics,allDueOrOverdueTopics,testRecords} = useReview();
  const [activeTab,setActiveTab]=useState<'learn'|'practice'|'exams'|'progress'>('learn');
  const [preview,setPreview]=useState<MathCatalogEntry|null>(null);
  const [outlineOpen,setOutlineOpen]=useState(false);
  const [formulaOpen,setFormulaOpen]=useState(false);
  const [flashcardsOpen,setFlashcardsOpen]=useState(false);
  const [lastMathLesson,setLastMathLesson]=useState(readRecentMathLesson);
  const [sectionsRead,setSectionsRead]=useState(countSectionsRead);
  const [practiceProgress,setPracticeProgress]=useState<PracticeProgress|null>(null);
  const [practiceLoadFailed,setPracticeLoadFailed]=useState(false);
  const lastMathSubject=getRecentMathSubject();

  useEffect(()=>{
    const update=()=>setLastMathLesson(readRecentMathLesson());
    const onStorage=(event:StorageEvent)=>{
      if(event.key===LEARN_READER_STORAGE_KEY||event.key===null)update();
    };
    window.addEventListener(RECENT_MATH_LESSON_CHANGED,update);
    window.addEventListener('storage',onStorage);
    update();
    return ()=>{
      window.removeEventListener(RECENT_MATH_LESSON_CHANGED,update);
      window.removeEventListener('storage',onStorage);
    };
  },[]);

  useEffect(()=>{
    if(activeTab!=='progress')return;
    let disposed=false;
    let refreshPractice: (()=>void)|undefined;

    const refreshReading=()=>setSectionsRead(countSectionsRead());
    const onStorage=(event:StorageEvent)=>{
      if(event.key===LEARN_READER_STORAGE_KEY||event.key===null)refreshReading();
      if(event.key===PRACTICE_ENGINE_KEY||event.key===AEM_PRACTICE_STORAGE_KEY||event.key===null)refreshPractice?.();
    };
    const onPracticeChange=()=>refreshPractice?.();

    setPracticeLoadFailed(false);
    refreshReading();
    window.addEventListener('storage',onStorage);
    window.addEventListener(AEM_PRACTICE_HISTORY_CHANGED,onPracticeChange);
    window.addEventListener(PRACTICE_RESULTS_CHANGED,onPracticeChange);
    window.addEventListener(MATH_NATIVE_PRACTICE_CHANGED,onPracticeChange);
    void Promise.all([import('../features/mathematics/mathModulePractice'),
      import('../features/trigonometry/trigStudyProgress'),import('../features/mathematics/mathCatalogProgress')])
      .then(([{FULL_PRACTICE_CATALOG},{summarizeTrigPractice},{summarizeMathLessons}])=>{
        if(disposed)return;
        refreshPractice=()=>{
          const practiceStore=loadPracticeStore();
          const {firstAttempts}=practiceStore;
          const aemHistory=readAemPracticeHistory();
          const now=Date.now();
          const attemptedQuestions=FULL_PRACTICE_CATALOG.filter(question=>Object.hasOwn(firstAttempts,question.key)||
            (question.key.startsWith('math-module:advanced-engineering-math:')&&Object.hasOwn(aemHistory.questions,question.legacyId))).length;
          const lessonMistakes=(track:LessonReviewTrack)=>summarizeMathLessons(track,practiceStore,now,aemHistory).flatMap(lesson=>lesson.misses
            ?[{id:lesson.id,title:lesson.title,groupId:lesson.groupId,mistakes:lesson.misses}]:[]);
          const aemLibraryLessons=new Set(summarizeMathLessons('advanced-engineering-math',practiceStore,now)
            .filter(lesson=>lesson.attempted>0).map(lesson=>lesson.id));
          setPracticeProgress({attemptedQuestions,lessonMistakes:{
            trigonometry:summarizeTrigPractice(practiceStore).lessonsWithMistakes,
            'plane-geometry':lessonMistakes('plane-geometry'),
            'solid-mensuration':lessonMistakes('solid-mensuration'),
            'analytic-geometry':lessonMistakes('analytic-geometry'),
            'probability-statistics':lessonMistakes('probability-statistics'),
            'differential-calculus':lessonMistakes('differential-calculus'),
            'integral-calculus':lessonMistakes('integral-calculus'),
            'differential-equations':lessonMistakes('differential-equations'),
            'advanced-engineering-math':lessonMistakes('advanced-engineering-math').map(lesson=>({
              ...lesson,openSavedAemPractice:!aemLibraryLessons.has(lesson.id),
            })),
            'electromagnetic-math':lessonMistakes('electromagnetic-math'),
            'signal-processing-math':lessonMistakes('signal-processing-math'),
            'control-systems-math':lessonMistakes('control-systems-math'),
          }});
        };
        refreshPractice();
      }).catch(()=>{if(!disposed)setPracticeLoadFailed(true);});
    return ()=>{
      disposed=true;
      window.removeEventListener('storage',onStorage);
      window.removeEventListener(AEM_PRACTICE_HISTORY_CHANGED,onPracticeChange);
      window.removeEventListener(PRACTICE_RESULTS_CHANGED,onPracticeChange);
      window.removeEventListener(MATH_NATIVE_PRACTICE_CHANGED,onPracticeChange);
    };
  },[activeTab]);

  const continueStudying=()=>{
    const last=readRecentMathLesson();
    if(last)navigateToReferenceTopic(last.screen,{topicId:last.topicId,view:'learn',source:'reader'});
    else setCurrentScreen(lastMathSubject?.destination??'algebra');
  };
  const reviewAemMistakes=(topicId='all')=>navigateToReferenceTopic('advanced-engineering-math',{
    topicId,view:'mistakes',source:'queue',
  });
  const reviewLessonMistakes=(track:LessonReviewTrack,lesson:LessonMistake)=>{
    if(lesson.openSavedAemPractice){reviewAemMistakes(lesson.id);return;}
    if(requestMathLessonDrill(track,'mistakes',lesson.groupId,lesson.id))setCurrentScreen('practice');
    else navigateToReferenceTopic(track,{topicId:lesson.id,view:'learn',source:'queue'});
  };

  const mathIds=useMemo(()=>new Set(subjects.filter(s=>s.category==='Mathematics').map(s=>s.id)),[subjects]);
  const mathTopics=useMemo(()=>allTopics.filter(t=>mathIds.has(t.subjectId)),[allTopics,mathIds]);
  const mathDue=allDueOrOverdueTopics.filter(t=>mathIds.has(t.subjectId)||skillCheckSubjectIds.has(t.subjectId));
  const canonicalMastered=mathTopics.filter(t=>t.mastery===5).length;
  const recordedMathTests=testRecords.filter(t=>mathIds.has(t.subjectId)||skillCheckSubjectIds.has(t.subjectId)||
    timedPracticeSubjectIds.has(t.subjectId)||t.curriculumVersion===MATH_SKILL_CHECK_VERSION);
  const lessonsWithMistakes=practiceProgress&&
    Object.values(practiceProgress.lessonMistakes).reduce((count,lessons)=>count+lessons.length,0);

  const entryButton=(entry:MathCatalogEntry)=>{
    const available=entry.destination!==null;
    return <button
      key={entry.id}
      type="button"
      id={`math-subject-${entry.id}`}
      onClick={()=>available?setCurrentScreen(entry.destination!):setPreview(entry)}
      aria-label={`${entry.label}${available?' — open subject':' — view planned curriculum'}`}
      className="group flex w-full min-h-[62px] items-center gap-3 px-3 sm:px-4 py-3 text-left transition-colors hover:bg-blue-50/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600 border-b last:border-b-0 border-slate-100"
    >
      <span aria-hidden="true" className={`icon-3d icon-3d--small icon-3d--${entry.tone} app-artwork-tile shrink-0`}><AppArtwork name={entry.icon}/></span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm sm:text-[15px] font-bold text-slate-800 group-hover:text-blue-800">{entry.label}</span>
        <span className="block text-xs text-slate-500 mt-0.5">{entry.summary}</span>
      </span>
      {!available && <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600">Planned</span>}
      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-blue-700" aria-hidden="true"/>
    </button>;
  };

  const navTabs=[
    {id:'learn',label:'Learn',icon:BookOpen},
    {id:'practice',label:'Practice',icon:ListChecks},
    {id:'exams',label:'Exams',icon:ClipboardList},
    {id:'progress',label:'Progress',icon:GraduationCap},
  ] as const;

  return <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#f4f7fb]" id="mathematics-app-screen">
    <TreeMenuHeader
      items={[{label:'Board Subjects',onClick:()=>setCurrentScreen('subjects')},{label:'Mathematics',isActive:true}]}
      backButton={{label:'Back to Board Subjects',onClick:()=>setCurrentScreen('subjects')}}
    />
    <div className="flex-1 overflow-y-auto pb-12" id="mathematics-scroll-region">
      <div className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8 space-y-5">
        <header className="flex items-center gap-3 sm:gap-4">
          <FeatureIcon name="mathematics" size="large" />
          <div className="min-w-0 flex-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">Mathematics</h1>
            <p className="text-sm text-slate-600 mt-0.5">Choose a subject, continue studying, or practice at your own pace.</p>
          </div>
          <button type="button" onClick={()=>setOutlineOpen(true)} className="hidden sm:inline-flex rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50">Board scope</button>
        </header>

        <nav aria-label="Mathematics activities" className="grid grid-cols-4 rounded-xl border border-slate-200 bg-white p-1 gap-1">
          {navTabs.map(tab=>{
            const Icon=tab.icon;
            return <button key={tab.id} type="button" id={`math-tab-${tab.id}`} aria-current={activeTab===tab.id?'page':undefined}
              onClick={()=>setActiveTab(tab.id)}
              className={`flex min-w-0 items-center justify-center gap-1.5 rounded-lg px-1 sm:px-3 py-2.5 text-[11px] sm:text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 ${activeTab===tab.id?'bg-blue-700 text-white shadow-sm':'text-slate-600 hover:bg-slate-100'}`}>
              <Icon className="h-4 w-4 hidden sm:block" aria-hidden="true"/>{tab.label}
            </button>;
          })}
        </nav>

        {activeTab==='learn' && <div className="space-y-5" id="mathematics-learn-panel">
          <section className="rounded-2xl border border-blue-100 bg-gradient-to-r from-[#eaf2ff] to-white p-4 sm:p-5" aria-label="Continue learning">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-black text-blue-700 uppercase tracking-wide">{lastMathLesson||lastMathSubject?'Continue studying':'Start learning'}</p>
                <h2 className="mt-1 text-base font-bold text-slate-900">{lastMathLesson?.title??lastMathSubject?.label??'Choose your first Mathematics subject'}</h2>
              </div>
              <button type="button" id="math-continue" onClick={continueStudying}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white px-4 py-2.5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-blue-600">
                {lastMathLesson?'Continue lesson':lastMathSubject?'Continue subject':'Start Algebra'} <ArrowRight className="h-4 w-4"/>
              </button>
            </div>
          </section>
          {MATH_CATALOG.map(group=><section key={group.id} aria-labelledby={`math-group-${group.id}`} className="space-y-2">
            <div className="px-1">
              <h2 id={`math-group-${group.id}`} className="text-sm sm:text-base font-extrabold text-slate-900">{group.label}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{group.subtitle}</p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">{group.entries.map(entryButton)}</div>
          </section>)}
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={()=>setFormulaOpen(true)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Formula reference</button>
            <button type="button" onClick={()=>setFlashcardsOpen(true)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Flashcards</button>
            <button type="button" onClick={()=>setOutlineOpen(true)} className="sm:hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Board scope</button>
          </div>
        </div>}

        {activeTab==='practice' && <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-3" id="mathematics-practice-panel">
          <FeatureIcon name="practice"/>
          <h2 className="text-lg font-bold text-slate-900">Practice questions</h2>
          <p className="text-sm text-slate-600">Use the app's existing question library, quizzes and worked solutions. You can select Mathematics topics in Practice; the library also includes other board subjects.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={()=>setCurrentScreen('practice')} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white hover:bg-blue-800">Open Practice <ArrowRight className="h-4 w-4"/></button>
            <button type="button" onClick={()=>reviewAemMistakes()} className="inline-flex items-center gap-2 rounded-xl border border-blue-200 px-4 py-3 text-sm font-bold text-blue-800 hover:bg-blue-50">Review AEM mistakes <ArrowRight className="h-4 w-4"/></button>
          </div>
        </section>}

        {activeTab==='exams' && <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-3" id="mathematics-exams-panel">
          <FeatureIcon name="exams"/>
          <h2 className="text-lg font-bold text-slate-900">Mock exams</h2>
          <p className="text-sm text-slate-600">Choose either PRC Mathematics mock for 100 scored questions in four hours. Save your score to Test History and missed questions to the Error Log. Choose timed practice to rehearse with the study banks.</p>
          <button type="button" onClick={()=>setCurrentScreen('tests')} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white hover:bg-blue-800">Open Exam Center <ArrowRight className="h-4 w-4"/></button>
        </section>}

        {activeTab==='progress' && <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-3" id="mathematics-progress-panel">
          <h2 className="text-lg font-bold text-slate-900">Mathematics progress</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <dt className="text-sm font-semibold text-slate-800">Sections marked read</dt>
              <dd id="math-sections-read" className="mt-1 text-2xl font-extrabold text-slate-900">{sectionsRead}</dd>
              <dd className="mt-1 text-xs text-slate-600">{lastMathLesson?.title??'Mathematics lesson reader'}</dd>
              <dd><button type="button" className={progressActionClass} onClick={()=>lastMathLesson?continueStudying():setActiveTab('learn')}>
                {lastMathLesson?'Resume lesson':'Browse lessons'}
              </button></dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <dt className="text-sm font-semibold text-slate-800">Unique questions attempted</dt>
              <dd id="math-questions-attempted" className="mt-1 text-2xl font-extrabold text-slate-900">{practiceLoadFailed?'—':practiceProgress?.attemptedQuestions??'…'}</dd>
              <dd className="mt-1 text-xs text-slate-600">Saved Practice Library and AEM attempts</dd>
              <dd><button type="button" className={progressActionClass} onClick={()=>setCurrentScreen('practice')}>Open Practice Library</button></dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <dt className="text-sm font-semibold text-slate-800">Lessons with unresolved mistakes</dt>
              <dd id="math-lessons-with-mistakes" className="mt-1 text-2xl font-extrabold text-slate-900">{practiceLoadFailed?'—':lessonsWithMistakes??'…'}</dd>
              <dd className="mt-1 text-xs text-slate-600">Lessons with a latest incorrect answer in {Object.values(lessonReviewLabels).join(', ')}</dd>
              <dd><button type="button" className={progressActionClass} onClick={()=>reviewAemMistakes()}>Review AEM mistakes</button></dd>
            </div>
          </dl>
          {practiceLoadFailed&&<p role="status" className="text-sm text-slate-600">Practice activity couldn’t load. Reopen Progress to try again.</p>}
          {!practiceLoadFailed&&practiceProgress&&lessonReviewTracks.map(track=>{
            const lessons=practiceProgress.lessonMistakes[track];
            if(!lessons.length)return null;
            return <section key={track} className="space-y-1">
              <h3 className="text-sm font-semibold">{lessonReviewLabels[track]}</h3>
              <ul aria-label={(track==='advanced-engineering-math'?'AEM':lessonReviewLabels[track])+' lessons to review'} className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4">
                {lessons.map(lesson=><li key={lesson.id}>
                  <button type="button" className="flex min-h-11 w-full items-center gap-3 py-2 text-left text-sm text-blue-800 hover:underline focus-visible:outline-2 focus-visible:outline-blue-600" onClick={()=>reviewLessonMistakes(track,lesson)}>
                    <span className="flex-1 font-semibold">{lesson.title}</span>
                    <span className="shrink-0 text-xs text-slate-600">{lesson.mistakes} {lesson.mistakes===1?'mistake':'mistakes'}</span>
                    <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0"/>
                  </button>
                </li>)}
              </ul>
            </section>;
          })}
          <details className="text-xs text-slate-600">
            <summary className="cursor-pointer py-2 font-semibold">Canonical topics and test records</summary>
            <p>{canonicalMastered} of {mathTopics.length} canonical topics at mastery level 5 · {mathDue.length} due for review · {recordedMathTests.length} recorded Mathematics subject tests.</p>
          </details>
        </section>}
      </div>
    </div>

    {preview && <div role="dialog" aria-modal="true" aria-labelledby="math-preview-title" className="fixed inset-0 z-[80] bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4" onMouseDown={event=>{if(event.target===event.currentTarget)setPreview(null)}} onKeyDown={event=>{if(event.key==='Escape')setPreview(null)}}>
      <div className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 shadow-xl" tabIndex={-1}>
        <div className="flex justify-between items-start gap-3"><div><p className="text-xs font-bold uppercase text-amber-700">Planned curriculum · lessons not yet available</p><h2 id="math-preview-title" className="mt-1 text-lg font-extrabold text-slate-900">{preview.label}</h2></div>
          <button type="button" autoFocus aria-label="Close curriculum preview" onClick={()=>setPreview(null)} className="rounded-lg p-2 hover:bg-slate-100"><X className="h-4 w-4"/></button>
        </div>
        <p className="text-sm text-slate-600 mt-3">{preview.summary}. The outline below is a development preview, not a published lesson bank.</p>
        <ul className="mt-4 list-disc pl-5 space-y-2 text-sm text-slate-700">{preview.overview.map(item=><li key={item}>{item}</li>)}</ul>
        <button type="button" onClick={()=>setPreview(null)} className="mt-5 w-full rounded-xl bg-blue-700 py-2.5 font-bold text-white hover:bg-blue-800">Back to Mathematics</button>
      </div>
    </div>}
    <SubjectOutlineModal isOpen={outlineOpen} onClose={()=>setOutlineOpen(false)}/>
    <AlgebraFormulaModal isOpen={formulaOpen} onClose={()=>setFormulaOpen(false)}/>
    <FlashcardsModal isOpen={flashcardsOpen} onClose={()=>setFlashcardsOpen(false)} selectedTopics={mathTopics} subjectName="Engineering Mathematics" title="Mathematics Review Flashcards" material={'ECE Mathematics foundational topics, calculus, differential equations, statistics and engineering applications.'}/>
  </div>;
};
