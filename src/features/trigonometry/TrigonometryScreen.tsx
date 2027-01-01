import React, { useMemo, useState, useEffect } from 'react';
import { useMathLessonLaunch, useReview } from '../../context/ReviewContext';
import { TreeMenuHeader } from '../../components/TreeMenuHeader';
import { TrigonometryModule, type ExistingTopicLink } from './TrigonometryModule';
import { TrigonometryAssessment } from './TrigonometryAssessment';
import type { TrigIntegration } from './types';
import { ManualLearnTracker } from '../../components/learn-reader/ManualLearnTracker';
import { chapterTrackingId, getManualLearnCardSummary } from '../../domain/learn/manualLearnTracking';
import { LearnReaderLayout } from '../../components/learn-reader/LearnReaderLayout';
import { TRIGONOMETRY_CONNECTED_LESSONS } from '../../data/lessons/trigonometryLessons';
import { PRACTICE_CATALOG } from '../../domain/practice/catalog';
import { loadPracticeStore, PRACTICE_ENGINE_KEY, PRACTICE_RESULTS_CHANGED } from '../../domain/practice/practiceStorage';
import { useManualLearnTracking } from '../../hooks/useManualLearnTracking';
import { PRACTICE_REQUESTED_DRILL_KEY, PRACTICE_REQUESTED_TOPIC_KEY, PRACTICE_REQUESTED_TRACK_KEY } from '../mathematics/mathStudyTracks';
import { MATH_NATIVE_PRACTICE_CHANGED } from '../mathematics/mathNativePractice';
import { changeTrigManualProgress, readTrigManualProgress, subscribeTrigManualProgress } from './manualProgressAdapter';
import { MathModuleStudyTools } from '../mathematics/MathModuleStudyTools';
import { isTrigPracticeQueueTopic, summarizeTrigPractice } from './trigStudyProgress';
import { trigonometryCheck, trigonometryCheckBank } from './assessment';
import curriculum from './curriculum.json';

/** Known original v10.35.1 canonical Trigonometry topic identities. */
export const ORIGINAL_TRIGONOMETRY_TOPICS: ExistingTopicLink[] = [
  {
    id:'top-trig-identities',title:'Fundamental & Double-Angle Identities',
    subtopicIds:[
      'trig-basic-identities-reciprocal-identities',
      'trig-basic-identities-pythagorean-identities',
      'trig-basic-identities-verifying-identities-and-domain-restrictions',
      'trig-advanced-identities-double-angle-formulas',
    ],
  },
  {
    id:'top-spherical-trig',title:'Spherical Trigonometry (Napier Rules)',
    subtopicIds:['trig-advanced-spherical-trigonometry'],
  },
];

export const TRIGONOMETRY_CONNECTED_IDS = Object.keys(TRIGONOMETRY_CONNECTED_LESSONS);
const checkedScopes = new Set(trigonometryCheckBank.questions.map(question => question.topicId));
/** Only authored lessons with mapped question records are marked available. All 102 entries now have draft lessons; none is editorially certified. */
export const EXISTING_TRIGONOMETRY_BINDINGS: TrigIntegration['bindings'] = Object.fromEntries(
  TRIGONOMETRY_CONNECTED_IDS.map(id=>{
    const questionIds=PRACTICE_CATALOG.filter(q=>q.topicId===id).map(q=>q.key);
    return [id,{lessonId:id,lessonAvailable:true,lessonStatus:TRIGONOMETRY_CONNECTED_LESSONS[id].status,questionIds,practiceAvailable:questionIds.length>0}];
  })
);

export const TrigonometryScreen: React.FC = () => {
  const {setCurrentScreen,allTopics,openTopicDrawer,startReview,setIsLearnReaderActive,dailyStudyQueue,currentDateStr,testRecords,openChat} = useReview();
  const manual=useManualLearnTracking();
  const [practiceStore,setPracticeStore]=useState(loadPracticeStore);
  const [activeLessonId,setActiveLessonId] = useState<string|null>(null);
  const [returnSubtopicId,setReturnSubtopicId] = useState<string|null>(null);
  const [requestedTopic,setRequestedTopic] = useState<{id:string}|null>(null);
  const [openedCheck,setOpenedCheck] = useState<{id:string; sequence:number}>();
  useEffect(()=>()=>setIsLearnReaderActive(false),[setIsLearnReaderActive]);
  useEffect(()=>{
    const refresh=()=>setPracticeStore(loadPracticeStore());
    const onStorage=(event:StorageEvent)=>{if(!event.key||event.key===PRACTICE_ENGINE_KEY)refresh();};
    window.addEventListener('storage',onStorage);
    window.addEventListener(PRACTICE_RESULTS_CHANGED,refresh);
    window.addEventListener(MATH_NATIVE_PRACTICE_CHANGED,refresh);
    return ()=>{
      window.removeEventListener('storage',onStorage);
      window.removeEventListener(PRACTICE_RESULTS_CHANGED,refresh);
      window.removeEventListener(MATH_NATIVE_PRACTICE_CHANGED,refresh);
    };
  },[]);
  const {topics:practiceActivity}=useMemo(()=>summarizeTrigPractice(practiceStore),[practiceStore,currentDateStr]);
  const catalogActivity=useMemo(()=>Object.fromEntries(curriculum.topics.map(topic=>{
    const activity=practiceActivity[topic.id];
    const learning=topic.subtopics.map(lesson=>getManualLearnCardSummary(manual,lesson.id));
    const flagged=learning.some(status=>status.hasReviewFlag);
    const selfMastered=learning.some(status=>status.hasSelfMastered);
    const evidence=trigonometryCheck(topic.id,testRecords,new Date())?.evidence;
    const assessed=Boolean(evidence?.independentAttempts);
    const needsWork=flagged||activity.misses>0||(activity.attempted>0&&!activity.ready)||
      (assessed&&evidence?.correctFamilyCount!==3);
    const started=activity.attempted>0||flagged||selfMastered||assessed||learning.some(status=>
      status.parent.reviewCount>0||status.parent.selfStatus!=='unrated'||status.reviewedCards>0);
    return [topic.id,{...activity,started,flagged,selfMastered,needsWork}];
  })),[manual,practiceActivity,testRecords]);
  const original = useMemo(()=>ORIGINAL_TRIGONOMETRY_TOPICS.filter(link=>
    allTopics.some(topic=>topic.id===link.id && topic.subjectId==='subj-math-trig')),[allTopics]);
  const openOriginal = (id:string) => {
    const topic=allTopics.find(t=>t.id===id && t.subjectId==='subj-math-trig');
    if(topic)openTopicDrawer(topic);
  };
  const reviewOriginal = (id:string) => {
    const topic=allTopics.find(t=>t.id===id && t.subjectId==='subj-math-trig');
    if(topic)startReview(topic,'Practice Problems');
  };
  const openPractice=(id:string)=>{
    try{
      window.sessionStorage.setItem(PRACTICE_REQUESTED_TRACK_KEY,'trigonometry');
      window.sessionStorage.setItem(PRACTICE_REQUESTED_TOPIC_KEY,id);
      window.sessionStorage.removeItem(PRACTICE_REQUESTED_DRILL_KEY);
    }catch{/* Can still browse Practice. */}
    setActiveLessonId(null);
    setIsLearnReaderActive(false);
    setCurrentScreen('practice');
  };
  useMathLessonLaunch(id=>Object.hasOwn(TRIGONOMETRY_CONNECTED_LESSONS,id),id=>{
    setReturnSubtopicId(id);
    setActiveLessonId(id);
    setIsLearnReaderActive(true);
  });
  const integration:TrigIntegration = useMemo(()=>({
    bindings: EXISTING_TRIGONOMETRY_BINDINGS,
    readProgress:()=>readTrigManualProgress(TRIGONOMETRY_CONNECTED_IDS),
    saveProgress:changeTrigManualProgress,
    subscribeProgress:subscribeTrigManualProgress,
    navigate:(target)=>{
      if(target.kind==='learn' && TRIGONOMETRY_CONNECTED_LESSONS[target.lessonId]){
        setReturnSubtopicId(target.subtopicId);
        setActiveLessonId(target.lessonId);
        setIsLearnReaderActive(true);
      }else if(target.kind==='practice')openPractice(target.subtopicId);
      else if(target.kind==='mistakes')setCurrentScreen('errors');
      else if(target.kind==='progress')setCurrentScreen('progress');
    },
  }),[setCurrentScreen,setIsLearnReaderActive]);
  const openedLesson=activeLessonId?TRIGONOMETRY_CONNECTED_LESSONS[activeLessonId]:undefined;
  const openCheck=(id:string)=>{
    setActiveLessonId(null);
    setIsLearnReaderActive(false);
    setOpenedCheck(previous=>({id,sequence:(previous?.sequence??0)+1}));
    setRequestedTopic({id});
  };
  const lessonCheck = (id: string, title: string) => <TrigonometryAssessment
    topicId={id} title={title} scopeLabel="lesson" />;
  return <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#f4f7fb]" id="trigonometry-app-screen">
    <TreeMenuHeader items={[
      {label:'Board Subjects',onClick:()=>setCurrentScreen('subjects')},
      {label:'Mathematics',onClick:()=>setCurrentScreen('mathematics')},
      {label:'Trigonometry',isActive:true}
    ]} backButton={{label:'Back to Mathematics',onClick:()=>setCurrentScreen('mathematics')}}/>
    <div className="flex-1 overflow-y-auto" id="trigonometry-scroll-region">
      <div className="max-w-[1480px] mx-auto p-2 sm:p-3">
        <MathModuleStudyTools track="trigonometry" topicId={activeLessonId??undefined} onOpenCheck={openCheck}/>
        {openedLesson?<div className="space-y-3">
          <button type="button" onClick={()=>{setActiveLessonId(null);setIsLearnReaderActive(false)}} className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 bg-white border border-blue-200">← Back to Trigonometry topics</button>
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-3"><ManualLearnTracker trackingId={openedLesson.id} scopeLabel="Whole Trigonometry subtopic · manual study status" compact/></div>
          {lessonCheck(openedLesson.id, openedLesson.title)}
          <LearnReaderLayout lesson={openedLesson} trackingId={openedLesson.id} trackingScopeLabel="Trigonometry subtopic" onPractice={()=>openPractice(openedLesson.id)} onClose={()=>{setActiveLessonId(null);setIsLearnReaderActive(false)}} />
        </div>:<TrigonometryModule integration={integration} initialSubtopicId={returnSubtopicId} existingTopics={original} onOpenExistingTopic={openOriginal} onReviewExistingTopic={reviewOriginal}
          requestedTopic={requestedTopic} onRequestedTopicOpened={()=>setRequestedTopic(null)}
          catalogActivity={catalogActivity} onReviewDue={id=>{
            const due=dailyStudyQueue.find(item=>item.topic.id===id&&isTrigPracticeQueueTopic(item.topic));
            if(due)startReview(due.topic,'Practice Problems');
          }}
          onAskTutor={()=>openChat('Help me study Trigonometry for the ECE board exam. Ask which topic I want to review, then walk me through a method or quiz me.')}
          renderTopicAssessment={topic=><>
            <p className="text-sm text-slate-600">{topic.subtopics.filter(lesson => checkedScopes.has(lesson.id)).length} of {topic.subtopics.length} lessons have reserved checks. A separate topic check is available below.</p>
            <TrigonometryAssessment key={topic.id+(openedCheck?.id===topic.id?openedCheck.sequence:0)} topicId={topic.id} title={topic.title} initiallyOpen={openedCheck?.id===topic.id||undefined}/>
          </>}
          renderExistingTracker={(id,title)=><div className="trig-original-manual"><ManualLearnTracker trackingId={chapterTrackingId(id)} scopeLabel={`${title} · existing broad-topic tracker`} compact/></div>}
          renderInlineLesson={(id,onCollapse)=>{
            const lesson=TRIGONOMETRY_CONNECTED_LESSONS[id];
            return lesson?<React.Fragment key={id}>
              {lessonCheck(id, lesson.title)}
              <LearnReaderLayout lesson={lesson} trackingId={id} trackingScopeLabel="Trigonometry subtopic" onPractice={()=>openPractice(id)} onClose={onCollapse}/>
            </React.Fragment>:null;
          }}/>}

      </div>
    </div>
  </div>;
};
