import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Bookmark, ListFilter, Play, Search, Clock3, CheckCircle2 } from 'lucide-react';
import { FormattedMathText, MathFormula } from '../MathFormula';
import { PracticeWorkedExample } from './PracticeWorkedExample';
import { filterPracticeQuestions, PRACTICE_CATALOG, type CatalogFilters, type CatalogQuestion } from '../../domain/practice/catalog';
import { FIRST_PASS_LIMITS, firstPassByType } from '../../domain/practice/firstPass';
import { createPracticeSession, loadPracticeStore, savePracticeStore, validatePracticeStore, endPracticeSession, isPracticeExpired, recordSessionAnswer, togglePracticeTimer, MAX_PRACTICE_BYTES, PRACTICE_ENGINE_KEY, PRACTICE_RESULTS_CHANGED, type PracticeStore, type PracticeMode } from '../../domain/practice/practiceStorage';
import { FULL_PRACTICE_CATALOG, MATH_STUDY_LESSONS, mathStudyLesson, resolveLibraryQuestion } from '../../features/mathematics/mathModulePractice';
import { isMathPracticeTrack, MATH_PRACTICE_TRACKS, mathSkillCheckSubjectId, PRACTICE_REQUESTED_DRILL_KEY, PRACTICE_REQUESTED_GROUP_KEY, PRACTICE_REQUESTED_TOPIC_KEY, PRACTICE_REQUESTED_TRACK_KEY, type MathPracticeTrack } from '../../features/mathematics/mathStudyTracks';
import { requestMathExamCenter } from '../../features/mathematics/mathExamCenterLaunch';
import { latestMathPracticeAnswers, MATH_CHALLENGE_AUTO_PREFIX, MATH_CHALLENGE_ID_PREFIX, MATH_CHALLENGE_LENGTH, MATH_CHALLENGE_SETS, MATH_CHALLENGE_TIMES, MATH_CHALLENGE_VERSION, MATH_DRILL_LABELS, MATH_SCORED_ID_PREFIX, MATH_SCORED_VERSION, mathPracticeFamilyId, mathPracticeGroupForTopic, mathPracticePool, mathPracticeTrackForTopic, selectMathDrill, type MathDrill } from '../../features/mathematics/mathPracticeDrills';
import { readAemPracticeHistory } from '../../features/advanced-engineering-math/aemPracticeHistory';
import { useReview } from '../../context/ReviewContext';
import { getLocalDateKey } from '../../utils/date';
import { buildOptionOrders, hasPositionSensitiveLanguage, orderedChoices } from '../../domain/assessment/optionOrder';
import { playPomodoroChime } from '../../utils/soundEffects';
import { CURATED_MATH_CHALLENGES, hasExtendedStudyTools, hasStudyRollout } from '../../features/mathematics/mathStudyRollout';

const PAGE_SIZE=8;
const PlaneDiagram=lazy(()=>import('../../features/plane-geometry/PlaneGeometryIllustration').then(module=>({default:module.PlaneGeometryIllustration})));
const SolidDiagram=lazy(()=>import('../../features/solid-mensuration/SolidGeometryIllustration').then(module=>({default:module.SolidGeometryIllustration})));
const AnalyticDiagram=lazy(()=>import('../../features/analytic-geometry/AnalyticGeometryIllustration').then(module=>({default:module.AnalyticGeometryIllustration})));
const geometryDiagrams={'plane-geometry':PlaneDiagram,'solid-mensuration':SolidDiagram,'analytic-geometry':AnalyticDiagram};
const isNarrowPracticeScreen=()=>typeof window!=='undefined' && window.matchMedia('(max-width: 639px)').matches;
export { PRACTICE_REQUESTED_TOPIC_KEY } from '../../features/mathematics/mathStudyTracks';
const emptyFilters:CatalogFilters={topicId:'',subskill:'',difficulty:'',search:'',status:'all'};
type DrillRequest = {purpose:MathDrill;groupId?:string;target?:string};
const drillHelp:Record<MathDrill,string>={
  challenge:'Answer five questions from this subject. Review the answers when the challenge ends.',
  weak:'Practice up to five questions from your weakest practiced skill. Unseen questions come first.',
  mistakes:'Retry up to ten questions whose latest submitted answer was incorrect.',
  family:'Practice up to five questions in this problem family.',
  trap:'Retry the missed questions in this problem family and review their corrections.',
  review:'Review up to ten practice questions whose next review is due.',
  quiz:'Take a quiz of up to ten familiar practice questions. Your score and solutions appear when you finish.',
  mixed:'Try a guided set of up to five questions sampled from across the subject.',
};
const readPracticeScope=():{track: MathPracticeTrack | ''; topicId: string; groupId?:string; drill?:DrillRequest; algebraMixed?:boolean}=>{
  const empty={track:'' as const,topicId:''};
  if(typeof window==='undefined')return empty;
  try {
    const topicId=window.sessionStorage.getItem(PRACTICE_REQUESTED_TOPIC_KEY) ?? '';
    const requested=window.sessionStorage.getItem(PRACTICE_REQUESTED_TRACK_KEY) ?? '';
    const track=isMathPracticeTrack(requested)?requested:mathPracticeTrackForTopic(topicId);
    const rawDrill=window.sessionStorage.getItem(PRACTICE_REQUESTED_DRILL_KEY);
    const drill=rawDrill?JSON.parse(rawDrill):null;
    if (drill?.track === 'algebra' && drill.purpose === 'mixed') return {...empty, algebraMixed: true};
    const requestedGroup=window.sessionStorage.getItem(PRACTICE_REQUESTED_GROUP_KEY);
    const groupId=!topicId&&!drill&&requestedGroup&&MATH_STUDY_LESSONS.some(lesson=>lesson.track===track&&lesson.unit===requestedGroup)
      ?requestedGroup:undefined;
    return {
      track,
      groupId,
      topicId: FULL_PRACTICE_CATALOG.some(question=>question.topicId===topicId) ? topicId : '',
      drill: track && drill?.track===track && (
        drill.purpose==='challenge' || drill.purpose==='mixed' || (Object.hasOwn(MATH_DRILL_LABELS,drill.purpose) &&
          typeof drill.groupId==='string' && drill.groupId.length>0)
      ) ? {purpose:drill.purpose,groupId:drill.groupId,target:typeof drill.target==='string'?drill.target:undefined} : undefined,
    };
  }catch{/* Browsing remains available when sessionStorage is blocked. */}
  return empty;
};
const topicIndex = new Map<string, { id: string; name: string; count: number; track: MathPracticeTrack | '' }>();
const topicIdByKey = new Map<string, string>();
for (const question of FULL_PRACTICE_CATALOG) {
  topicIdByKey.set(question.key, question.topicId);
  const topic = topicIndex.get(question.topicId);
  if (topic) topic.count += 1;
  else topicIndex.set(question.topicId, {
    id: question.topicId, name: question.topic, count: 1, track: mathPracticeTrackForTopic(question.topicId),
  });
}
const allTopics = [...topicIndex.values()].sort((a,b)=>a.name.localeCompare(b.name));

function sessionMatchesScope(session: PracticeStore['sessions'][number], track: MathPracticeTrack, topicId: string, groupId?:string) {
  return session.keys.every(key => {
    const topic = topicIdByKey.get(key);
    return mathPracticeTrackForTopic(topic) === track && (!topicId || topicId === topic) &&
      (!groupId || mathPracticeGroupForTopic(topic) === groupId);
  });
}

const QuestionBody:React.FC<{q:CatalogQuestion; open:boolean}>=({q,open})=>{
  const track=mathStudyLesson(q.topicId)?.track;
  const Diagram=track ? geometryDiagrams[track as keyof typeof geometryDiagrams] : undefined;
  return <div className="space-y-3 min-w-0">
    <div className="text-sm text-slate-800 leading-7"><FormattedMathText text={q.prompt}/></div>
    {q.equation&&<div className="bg-slate-50 rounded-xl border border-slate-100 overflow-x-auto p-3"><MathFormula math={q.equation} block/></div>}
    {open&&Diagram&&<div className="mx-auto w-60 max-w-full"><Suspense fallback={null}>
      <Diagram topicId={q.topicId} compact/>
    </Suspense></div>}
  </div>;
};

export const PracticeLibrary:React.FC=()=>{
  const {testRecords,addTestRecord,errors,addReviewError,openChat,setCurrentScreen}=useReview();
  const [initialScope]=useState(readPracticeScope);
  const [track,setTrack]=useState(initialScope.track);
  const [groupId,setGroupId]=useState(initialScope.groupId);
  const [drill,setDrill]=useState(initialScope.drill);
  const [challengeTime,setChallengeTime]=useState<number>(MATH_CHALLENGE_TIMES[1]);
  const [challengeSet,setChallengeSet]=useState('mixed');
  const challengeSets=[...MATH_CHALLENGE_SETS,...CURATED_MATH_CHALLENGES.filter(set=>set.track===track)];
  const challengePreview=useMemo(()=>track&&hasExtendedStudyTools(track)&&drill?.purpose==='challenge'
    ?selectMathDrill('challenge',mathPracticePool(track,drill.groupId),new Map(),challengeSet):null,[track,drill,challengeSet]);
  const activeChallenge=useRef<string|undefined>(undefined);
  const mixedLaunchHandled=useRef(false);
  const [showScratchpad,setShowScratchpad]=useState(false);
  useEffect(()=>{
    try{
      window.sessionStorage.removeItem(PRACTICE_REQUESTED_TOPIC_KEY);
      window.sessionStorage.removeItem(PRACTICE_REQUESTED_GROUP_KEY);
      window.sessionStorage.removeItem(PRACTICE_REQUESTED_TRACK_KEY);
      window.sessionStorage.removeItem(PRACTICE_REQUESTED_DRILL_KEY);
    }catch{/* The request was read before opening the library. */}
  },[]);
  const [filters,setFilters]=useState<CatalogFilters>(()=>({...emptyFilters,topicId:initialScope.topicId}));
  const [page,setPage]=useState(0);
  const [store,setStore]=useState<PracticeStore>(()=>loadPracticeStore());
  const [selectedCount,setSelectedCount]=useState(5);
  const [firstPassLimit, setFirstPassLimit] = useState<number>(FIRST_PASS_LIMITS[0]);
  const [selectedMode,setSelectedMode]=useState<PracticeMode>('guided');
  const [durationSeconds,setDurationSeconds]=useState(600);
  const [clockNow,setClockNow]=useState(()=>Date.now());
  const [activeSessionId,setActiveSessionId]=useState<string|null>(()=>{
    if (initialScope.drill || initialScope.algebraMixed) return null;
    if (!initialScope.track) return store.activeSessionId;
    const requestedTrack=initialScope.track;
    return [...store.sessions].reverse().find(session=>!session.endedAt && !isPracticeExpired(session,Date.now()) &&
      sessionMatchesScope(session,requestedTrack,initialScope.topicId,initialScope.groupId))?.id ?? null;
  });
  const [expanded,setExpanded]=useState<string|null>(null);
  const [error,setError]=useState(()=>{
    if(typeof window==='undefined')return '';
    try{
      const raw=window.localStorage.getItem(PRACTICE_ENGINE_KEY);
      if(raw && (raw.length>MAX_PRACTICE_BYTES || !validatePracticeStore(JSON.parse(raw))))
        return 'Saved Practice Library data is invalid. Saving is blocked until it is recovered or explicitly reset.';
    }catch{return 'Practice storage is corrupted or inaccessible. Saving is blocked until recovery.';}
    return '';
  });
  useEffect(()=>{
    const onStorage=(event:StorageEvent)=>{
      if(event.key===PRACTICE_ENGINE_KEY){
        const latest=loadPracticeStore();
        setStore(latest);
        setActiveSessionId(id=>latest.sessions.some(session=>session.id===id) ? id : null);
      }
    };
    window.addEventListener('storage',onStorage);
    return ()=>window.removeEventListener('storage',onStorage);
  },[]);
  const [showContents,setShowContents]=useState(false);
  const [showHint,setShowHint]=useState<string|null>(null);

  const [questionView,setQuestionView]=useState<'browse'|'focus'>(()=>store.sessions.find(s=>s.id===activeSessionId)?.mode==='timed'||isNarrowPracticeScreen()?'focus':'browse');
  const [focusIndex,setFocusIndex]=useState(()=>{
    const saved=store.sessions.find(session=>session.id===activeSessionId);
    if (!initialScope.track && saved?.mode!=='timed') return 0;
    return Math.max(0,saved?.keys.findIndex(key=>saved.answers[key]===undefined) ?? 0);
  });

  const save=(next:PracticeStore):boolean=>{
    try {if(typeof window==='undefined')throw new Error('Browser storage unavailable');
      savePracticeStore(window.localStorage,next);setStore(next);setError('');return true;
    }catch(e){setError(`Could not save practice progress: ${e instanceof Error?e.message:'storage unavailable'}. Export your learner backup or free browser space before continuing.`);return false;}
  };
  const updateFilter=(change:Partial<CatalogFilters>)=>{
    setFilters(f=>({...f,...change,...('topicId' in change?{subskill:''}:{})}));setPage(0);setExpanded(null);setError('');
  };
  const trackBank=useMemo(()=>track ? mathPracticePool(track,groupId) : FULL_PRACTICE_CATALOG,[track,groupId]);
  const visibleTopics=useMemo(()=>track ? allTopics.filter(topic=>topic.track===track&&(!groupId||mathPracticeGroupForTopic(topic.id)===groupId)) : allTopics,[track,groupId]);
  const matching=useMemo(()=>filterPracticeQuestions(trackBank,filters,store.firstAttempts),[filters,store,trackBank]);
  const scoped=useMemo(()=>trackBank.filter(q=>!filters.topicId||q.topicId===filters.topicId),[filters.topicId,trackBank]);
  const subskills=useMemo(()=>[...new Set(scoped.map(q=>q.subskill))].sort(),[scoped]);
  const currentSession=store.sessions.find(s=>s.id===activeSessionId);
  const resolvedQuestions = currentSession?.keys.map(key => resolveLibraryQuestion(key, currentSession.revisions[key])) ?? [];
  const hasChanged = resolvedQuestions.some(question => question === undefined);
  const sessionQuestions = hasChanged ? [] : resolvedQuestions.filter((question): question is CatalogQuestion => question !== undefined);
  const answeredCount=currentSession?Object.keys(currentSession.answers).length:0;
  const sessionCorrect=currentSession?sessionQuestions.filter(q=>currentSession.answers[q.key]===q.correctOptionId).length:0;
  const stoppedAt=currentSession?.endedAt??currentSession?.pausedAt;
  const paused=Boolean(currentSession?.pausedAt);
  const timedClock=stoppedAt?Date.parse(stoppedAt):clockNow;
  const timeLeft=currentSession?.mode==='timed'&&currentSession.deadlineAt?
    Math.max(0,Math.ceil((Date.parse(currentSession.deadlineAt)-timedClock)/1000)):null;
  const isEnded=Boolean(currentSession?.endedAt)||Boolean(currentSession&&isPracticeExpired(currentSession,clockNow));
  const challengeTrack=currentSession?.id.startsWith(MATH_CHALLENGE_ID_PREFIX)&&sessionQuestions.length===MATH_CHALLENGE_LENGTH
    ? mathPracticeTrackForTopic(sessionQuestions[0]?.topicId) : '';
  const quizTrack=currentSession?.id.startsWith(MATH_SCORED_ID_PREFIX) ? mathPracticeTrackForTopic(sessionQuestions[0]?.topicId) : '';
  const scoreTrack=challengeTrack||quizTrack;
  const scoreLogged=Boolean(scoreTrack&&testRecords.some(record=>record.attemptId===currentSession?.id));
  const deferred=currentSession?.mode==='timed'||Boolean(quizTrack);
  const elapsedSeconds=currentSession?Math.max(0,Math.floor((
    Math.min(timedClock,currentSession.deadlineAt?Date.parse(currentSession.deadlineAt):timedClock)
    -Date.parse(currentSession.createdAt)-(currentSession.pausedMs??0))/1000)):0;
  useEffect(()=>{
    if(!challengeTrack||!currentSession)return;
    if(!currentSession.endedAt){activeChallenge.current=currentSession.id;return;}
    if(activeChallenge.current===currentSession.id){
      activeChallenge.current=undefined;
      playPomodoroChime('work-complete');
    }
  },[challengeTrack,currentSession?.id,currentSession?.endedAt]);
  useEffect(()=>{
    if(!currentSession || currentSession.mode!=='timed' || currentSession.endedAt || currentSession.pausedAt)return;
    const tick=()=>{
      const now=Date.now();setClockNow(now);
      if(isPracticeExpired(currentSession,now)){
        const latest=loadPracticeStore();const live=latest.sessions.find(s=>s.id===currentSession.id);
        if(live&&!live.endedAt&&isPracticeExpired(live,now)){try{savePracticeStore(window.localStorage,endPracticeSession(latest,live.id,new Date(now).toISOString()));
          setStore(loadPracticeStore());
          if(hasStudyRollout(challengeTrack))window.dispatchEvent(new Event(PRACTICE_RESULTS_CHANGED));
        }catch{setError('The timed drill expired, but completion could not be saved. Restore browser storage before continuing.');}}
      }
    };
    tick();const timer=window.setInterval(tick,1000);return ()=>window.clearInterval(timer);
  },[currentSession?.id,currentSession?.deadlineAt,currentSession?.endedAt,currentSession?.pausedAt]);
  const displayed=currentSession?questionView==='focus'?[sessionQuestions[Math.min(focusIndex,sessionQuestions.length-1)]].filter(Boolean)
    :sessionQuestions.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE)
    :matching.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE);
  const total=currentSession?sessionQuestions.length:matching.length;
  const maxPage=Math.max(0,Math.ceil(total/PAGE_SIZE)-1);

  const beginSession = (selected: readonly CatalogQuestion[], mode: PracticeMode, timedChallenge?:number, scored=false) => {
    if (!selected.length) return;
    const prefix=timedChallenge?MATH_CHALLENGE_AUTO_PREFIX:scored?MATH_SCORED_ID_PREFIX:mode+'-';
    const id=`${prefix}${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
    const next=createPracticeSession(loadPracticeStore(),selected.map(q=>({key:q.key,revision:q.revision})),id,new Date().toISOString(),mode,timedChallenge??durationSeconds);
    const session=next.sessions[next.sessions.length-1];
    session.optionOrders=buildOptionOrders(selected.map(q=>({
      id:q.key,options:q.options,preserveOptionOrder:hasPositionSensitiveLanguage(q.prompt,q.explanation,...q.options.map(opt=>opt.text)),
    })));
    if(timedChallenge)session.challengeSet=challengeSet;
    if(save(next)){setDrill(undefined);setActiveSessionId(id);setExpanded(null);setShowHint(null);setPage(0);setFocusIndex(0);
      setClockNow(Date.now());setShowScratchpad(false);setQuestionView(mode==='timed'||scored||isNarrowPracticeScreen()?'focus':'browse');}
  };
  const startDrill=()=>{
    if(!drill||!track)return;
    const pool=mathPracticePool(track,drill.purpose==='mixed'?undefined:drill.groupId);
    const questions=hasExtendedStudyTools(track)&&(drill.purpose==='mistakes'||drill.purpose==='review')&&drill.target
      ?pool.filter(question=>question.topicId===drill.target):pool;
    if(drill.purpose==='mixed'){
      const selected=selectMathDrill('mixed',questions,new Map());
      if(!selected.length){setError('This subject has no questions for a mixed drill.');return;}
      beginSession(selected,'guided');
      return;
    }
    if(drill.purpose==='challenge'){
      const selected=challengePreview??selectMathDrill(drill.purpose,questions,new Map(),challengeSet);
      if(selected.length!==MATH_CHALLENGE_LENGTH){setError('This subject needs five distinct practice questions to start the challenge.');return;}
      beginSession(selected,'timed',challengeTime);
      return;
    }
    const latest=latestMathPracticeAnswers(questions,loadPracticeStore(),readAemPracticeHistory());
    const selected=selectMathDrill(drill.purpose,questions,latest,drill.target);
    if(!selected.length){setError('There are no matching questions for this drill. Choose another skill in Practice & progress.');return;}
    beginSession(selected,drill.purpose==='quiz'?'independent':'guided',undefined,drill.purpose==='quiz');
  };
  useEffect(()=>{
    if (initialScope.algebraMixed && !mixedLaunchHandled.current) {
      mixedLaunchHandled.current = true;
      const pool = PRACTICE_CATALOG.filter(question => question.bankId !== 'trigonometry-pilot');
      beginSession(selectMathDrill('mixed', pool, new Map()), 'guided');
      return;
    }
    if(initialScope.drill?.purpose==='mixed' && drill?.purpose==='mixed' && !mixedLaunchHandled.current){
      mixedLaunchHandled.current=true;
      startDrill();
    }
  });
  const savePracticeScore=()=>{
    if(!scoreTrack||!currentSession?.endedAt||scoreLogged)return;
    const endedAt=Date.parse(currentSession.endedAt);
    const deadline=currentSession.deadlineAt?Date.parse(currentSession.deadlineAt):endedAt;
    const subjectId=scoreTrack==='trigonometry'?'subj-math-trig':mathSkillCheckSubjectId(scoreTrack);
    const itemResults=sessionQuestions.map(question=>({
      questionId:question.key,topicId:question.topicId,subjectId,
      selectedOptionId:currentSession.answers[question.key]??null,correctOptionId:question.correctOptionId,
      optionOrder:choicesFor(question).map(option=>option.id),questionFamilyId:mathPracticeFamilyId(question),
    }));
    addTestRecord({
      subjectId,provenance:'automatic',itemResults,
      testType:MATH_PRACTICE_TRACKS[scoreTrack]+' · '+(quizTrack?MATH_DRILL_LABELS.quiz:MATH_DRILL_LABELS.challenge),
      date:getLocalDateKey(new Date(Math.min(endedAt,deadline))),questions:sessionQuestions.length,correct:sessionCorrect,
      incorrect:answeredCount-sessionCorrect,unanswered:sessionQuestions.length-answeredCount,
      timeMinutes:Math.max(0,Math.round((Math.min(endedAt,deadline)-Date.parse(currentSession.createdAt)-(currentSession.pausedMs??0))/600)/100),
      topicIds:[...new Set(sessionQuestions.map(question=>question.topicId))],
      attemptId:currentSession.id,startedAt:currentSession.createdAt,
      curriculumVersion:quizTrack?MATH_SCORED_VERSION:MATH_CHALLENGE_VERSION,
      assessmentMode:quizTrack?'study':'timed',scope:quizTrack?'topic':'subject',
      notes:'Scored practice using the existing practice bank.',
    },currentSession.id.startsWith(MATH_CHALLENGE_AUTO_PREFIX) ? 'answered' : false,true);
  };
  useEffect(()=>{
    if(quizTrack||currentSession?.id.startsWith(MATH_CHALLENGE_AUTO_PREFIX))savePracticeScore();
  },[currentSession?.id,currentSession?.endedAt,scoreTrack,scoreLogged]);

  const changeTimer=()=>{
    if(!currentSession)return;
    const now=Date.now();
    if(save(togglePracticeTimer(loadPracticeStore(),currentSession.id,new Date(now).toISOString())))setClockNow(now);
  };
  const saveScratchpad=(scratchpad:string)=>{
    if(!currentSession)return;
    const latest=loadPracticeStore();
    save({...latest,sessions:latest.sessions.map(session=>session.id===currentSession.id?{...session,scratchpad}:session)});
  };
  const startSession=()=>{
    if(!matching.length){setError('No questions match these filters. Adjust a filter; the app will not substitute unrelated questions.');return;}
    if(matching.length<selectedCount){setError(`Only ${matching.length} matching question(s), but ${selectedCount} requested. Choose a smaller set or broaden your filters; questions will not repeat automatically.`);return;}
    const pool=[...matching];
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    beginSession(pool.slice(0,selectedCount), selectedMode);
  };
  const firstPassLabel=groupId||mathStudyLesson(filters.topicId) ? 'Module first-pass practice'
    : filters.topicId&&scoped.some(question=>question.bankId==='trigonometry-pilot') ? 'Trigonometry first-pass practice' : '';
  const firstPass = firstPassLabel ? firstPassByType(matching, firstPassLimit) : null;
  const completeSession=()=>{
    if(!currentSession || currentSession.endedAt)return;
    const latest=loadPracticeStore();
    if(save(endPracticeSession(latest,currentSession.id,new Date().toISOString()))){
      setClockNow(Date.now());
      if(sessionQuestions.some(question=>hasStudyRollout(mathPracticeTrackForTopic(question.topicId))))window.dispatchEvent(new Event(PRACTICE_RESULTS_CHANGED));
    }
  };
  const finishSession=()=>{
    const latest=loadPracticeStore();
    if(save({...latest,activeSessionId:null})){setActiveSessionId(null);setPage(0);setExpanded(null);setShowHint(null);setFocusIndex(0);}
  };
  const resumeSession=(id:string)=>{
    const latest=loadPracticeStore();
    const saved=latest.sessions.find(session=>session.id===id);
    if(!saved || !save({...latest,activeSessionId:id}))return;
    const index=Math.max(0,saved.keys.findIndex(key=>saved.answers[key]===undefined));
    const focused=saved.mode==='timed'||saved.id.startsWith(MATH_SCORED_ID_PREFIX)||isNarrowPracticeScreen();
    setDrill(undefined);setActiveSessionId(id);setQuestionView(focused?'focus':'browse');setFocusIndex(index);
    setPage(Math.floor(index/PAGE_SIZE));setExpanded(null);setShowHint(null);setClockNow(Date.now());
  };
  const submit=(q:CatalogQuestion)=>{
    if(!currentSession||hasChanged||isEnded||currentSession.answers[q.key]!==undefined)return;
    // Re-read stored state before accepting; not an atomic transaction across concurrent tabs.
    const base=loadPracticeStore();
    const latest=base.sessions.find(s=>s.id===currentSession.id);
    if(!latest||latest.endedAt||isPracticeExpired(latest,Date.now())||latest.answers[q.key]!==undefined){setStore(base);return;}
    const selected=latest.drafts[q.key];if(!selected||!q.options.some(option=>option.id===selected)){
      setError('Choose a valid answer first.');return;
    }
    const record=recordSessionAnswer(base,latest.id,q.key,selected,q.correctOptionId,q.revision,new Date().toISOString());
    if(!record.accepted){setStore(loadPracticeStore());return;}
    const updated=record.store.sessions.find(s=>s.id===latest.id)!;
    const next=Object.keys(updated.answers).length===updated.keys.length?
      endPracticeSession(record.store,latest.id,new Date().toISOString()):record.store;
    if(save({...next,activeSessionId:latest.id})&&hasStudyRollout(mathPracticeTrackForTopic(q.topicId)))window.dispatchEvent(new Event(PRACTICE_RESULTS_CHANGED));
  };
  const bookmark=(key:string)=>{
    const latest=loadPracticeStore();
    save({...latest,bookmarks:latest.bookmarks.includes(key)?latest.bookmarks.filter(v=>v!==key):[...latest.bookmarks,key]});
  };
  const choiceFor=(q:CatalogQuestion)=>currentSession?.answers[q.key]??currentSession?.drafts[q.key];
  const choicesFor=(q:CatalogQuestion)=>{
    const order=currentSession?.optionOrders?.[q.key];
    return order?.length===q.options.length&&order.every(id=>q.options.some(option=>option.id===id))
      ?orderedChoices(q.options,order):q.options;
  };
  const choose=(q:CatalogQuestion,optionId:string)=>{
    if(!currentSession || paused || isEnded || currentSession.answers[q.key]!==undefined)return;
    const latest=loadPracticeStore();
    const entry=latest.sessions.find(s=>s.id===currentSession.id);
    if(!entry||entry.endedAt||entry.pausedAt||isPracticeExpired(entry,Date.now())||entry.answers[q.key]!==undefined)return;
    save({...latest,activeSessionId:entry.id,sessions:latest.sessions.map(s=>s.id===entry.id?
      {...s,drafts:{...s.drafts,[q.key]:optionId}}:s)});
  };
  const errorDescription=(q:CatalogQuestion)=>'Timed challenge · '+q.prompt;
  const logChallengeError=(q:CatalogQuestion)=>{
    if(!challengeTrack||errors.some(error=>error.topicId===q.topicId&&error.description===errorDescription(q)))return;
    addReviewError({
      topicId:q.topicId,topicName:q.topic,subjectId:challengeTrack==='trigonometry'?'subj-math-trig':mathSkillCheckSubjectId(challengeTrack),
      category:'Wrong method',description:errorDescription(q),solutionOrKeyFormula:q.explanation,
    });
  };
  const askChallengeTutor=()=>{
    if(!currentSession||!challengeTrack)return;
    const missed=sessionQuestions.filter(q=>currentSession.answers[q.key]!==q.correctOptionId);
    const material=missed.map(q=>q.prompt+'\nMy answer: '+(q.options.find(option=>option.id===currentSession.answers[q.key])?.text??'Unanswered')).join('\n\n');
    openChat('Help me review my '+MATH_PRACTICE_TRACKS[challengeTrack]+' timed challenge. '+(material?material:'Suggest a way to build on a perfect score.'));
  };

  return <div id="practice-library" className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-xl sm:text-2xl font-black text-slate-900">Browse & Solve Problems</h2>
        <p className="text-sm text-slate-600 mt-1">Mathematics exercises by topic and subskill. Saved sets keep your answers and drafts.</p></div>
      <span className="px-3 py-1.5 rounded-full border border-amber-200 bg-amber-50 text-amber-900 text-xs font-bold">Learning drills only · independent editorial review pending</span>
    </div>
    {drill&&track?<section aria-label={MATH_DRILL_LABELS[drill.purpose]} className="space-y-3 rounded-xl border bg-white p-4">
      <h3 className="font-bold">{MATH_DRILL_LABELS[drill.purpose]} · {MATH_PRACTICE_TRACKS[track]}</h3>
      <p className="text-sm text-slate-700">{drillHelp[drill.purpose]}</p>
      {drill.purpose==='challenge'&&<>
      <label className="flex flex-wrap items-center gap-2 text-sm font-semibold">Challenge set
        <select className="min-h-11 rounded-lg border bg-white px-2" value={challengeSet} onChange={event=>{
          const set=challengeSets.find(value=>value.id===event.target.value);
          if(set){setChallengeSet(set.id);setChallengeTime(set.seconds);}
        }}>{challengeSets.map(set=><option key={set.id} value={set.id}>{set.title}</option>)}</select>
      </label>
      <p className="text-sm text-slate-700">{challengeSets.find(set=>set.id===challengeSet)?.description}</p>
      {challengePreview?.length===MATH_CHALLENGE_LENGTH&&<section aria-label="Five-level challenge preview" className="rounded-lg border p-3 text-sm">
        <h4 className="font-semibold">Five-level preview</h4>
        <ol className="mt-2 space-y-1">{challengePreview.map((question,index)=><li key={question.key}>
          <strong>Level {index+1}</strong> · {question.topic} · {question.difficulty}
        </li>)}</ol>
      </section>}
      <label className="flex flex-wrap items-center gap-2 text-sm font-semibold">Challenge time
        <select className="min-h-11 rounded-lg border bg-white px-2" value={challengeTime} onChange={event=>setChallengeTime(Number(event.target.value))}>
          {MATH_CHALLENGE_TIMES.map(seconds=><option key={seconds} value={seconds}>{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</option>)}
        </select>
      </label></>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={startDrill} className="min-h-11 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white">
          {drill.purpose==='challenge'?'Begin timed challenge':drill.purpose==='weak'?'Start weak-skill practice':'Start '+MATH_DRILL_LABELS[drill.purpose].toLowerCase()}
        </button>
        <button type="button" onClick={()=>{setDrill(undefined);setError('')}} className="min-h-11 rounded-lg border px-4 text-sm font-semibold">Back to Practice Library</button>
      </div>
      {error&&<p role="alert" className="text-sm text-rose-700">{error}</p>}
    </section>:<>
    <div className="mobile-practice-filters flex gap-2 flex-wrap items-center">
      <select aria-label="Mathematics module" disabled={!!currentSession} value={track}
        onChange={event=>{const value=event.target.value;setTrack(isMathPracticeTrack(value)?value:'');setGroupId(undefined);updateFilter({topicId:''});setShowContents(true)}}
        className="border rounded-xl px-3 py-2.5 bg-white text-xs font-bold">
        <option value="">All mathematics</option>
        {Object.entries(MATH_PRACTICE_TRACKS).map(([id,label])=><option key={id} value={id}>{label}</option>)}
      </select>
      <button type="button" onClick={()=>setShowContents(!showContents)} className="lg:hidden flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold bg-white"><ListFilter size={15}/> {showContents?'Hide':'Show'} topics</button>
      <div className="flex-1 min-w-[180px] relative"><Search size={16} className="absolute left-3 top-3 text-slate-400"/>
        <input aria-label="Search practice problems" disabled={!!currentSession} className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm bg-white" placeholder="Search questions, topics, subskills…" value={filters.search} onChange={e=>updateFilter({search:e.target.value})}/></div>
      <select aria-label="Difficulty" disabled={!!currentSession} value={filters.difficulty} onChange={e=>updateFilter({difficulty:e.target.value})} className="border rounded-xl px-3 py-2.5 bg-white text-xs font-bold">
        <option value="">Any difficulty</option>{['Basic','Intermediate','Advanced','Board-level'].map(x=><option key={x}>{x}</option>)}</select>
      <select aria-label="Attempt status" disabled={!!currentSession} value={filters.status} onChange={e=>updateFilter({status:e.target.value as CatalogFilters['status']})} className="border rounded-xl px-3 py-2.5 bg-white text-xs font-bold">
        <option value="all">All attempts</option><option value="unattempted">Unattempted</option><option value="attempted">Attempted</option><option value="incorrect">Incorrect first try</option></select>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-[245px_minmax(0,1fr)] gap-4 items-start">
      <aside className={`${showContents?'block':'hidden'} lg:block bg-white rounded-2xl border border-slate-200 p-3 lg:sticky lg:top-5 max-h-[75vh] overflow-y-auto`} aria-label="Practice topic categories">
        <div className="flex justify-between mb-2"><b className="text-xs text-slate-800">Practice topics</b><span className="text-xs text-slate-500">{visibleTopics.length}</span></div>
        <button type="button" disabled={!!currentSession} onClick={()=>updateFilter({topicId:''})} className={`w-full text-left rounded-lg px-2.5 py-2 text-xs ${!filters.topicId?'bg-blue-50 text-blue-800 font-bold':'hover:bg-slate-50'}`}>All topics <span className="float-right">{trackBank.length}</span></button>
        {visibleTopics.map(topic=><button type="button" key={topic.id} disabled={!!currentSession} onClick={()=>{updateFilter({topicId:topic.id});setShowContents(false)}}
          className={`w-full text-left rounded-lg px-2.5 py-2 text-xs ${filters.topicId===topic.id?'bg-blue-50 text-blue-800 font-bold':'text-slate-700 hover:bg-slate-50'}`}>
            {topic.name}<span className="float-right ml-1 text-slate-400">{topic.count}</span></button>)}
      </aside>
      <div className="space-y-4 min-w-0">
        <div className="bg-white rounded-2xl border p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-bold text-slate-900">{topicIndex.get(filters.topicId)?.name??(groupId?`Module ${groupId}`:track?MATH_PRACTICE_TRACKS[track]:'All Practice Exercises')}</h3>
            <p className="text-xs text-slate-500">{matching.length} matching of {trackBank.length} questions · {Object.keys(store.firstAttempts).length} attempted</p></div>
          <select aria-label="Subskill" disabled={!!currentSession} className="max-w-full rounded-lg border p-2 text-xs" value={filters.subskill} onChange={e=>updateFilter({subskill:e.target.value})}>
            <option value="">All subskills</option>{subskills.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
          {!currentSession?<div className="space-y-3 border-t pt-3">
            {groupId&&<button type="button" className="text-sm font-semibold text-blue-700 underline"
              onClick={()=>{setGroupId(undefined);updateFilter({topicId:''})}}>Show all subject questions</button>}
            {store.sessions.length>0&&<label className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              Saved practice sets
              <select value="" onChange={event=>resumeSession(event.target.value)} className="max-w-full rounded-lg border bg-white p-2">
                <option value="">Choose a set to resume or review</option>
                {[...store.sessions].reverse().map(session=><option key={session.id} value={session.id}>
                  {topicIndex.get(topicIdByKey.get(session.keys[0])??'')?.name??'Practice'} · {Object.keys(session.answers).length}/{session.keys.length} answered · {new Date(session.createdAt).toLocaleString()}
                </option>)}
              </select>
            </label>}
            {track&&!filters.topicId&&!groupId&&<p className="text-sm text-slate-700">Choose a topic for a first-pass set.</p>}
            {firstPass && <section className="space-y-2 rounded-lg border border-blue-200 bg-blue-50 p-3" aria-label={firstPassLabel}>
              <h4 className="text-sm font-semibold text-blue-950">First-pass practice</h4>
              <p className="text-xs text-blue-900">Try up to 2–5 questions per matching problem type. Smaller groups use all available questions.</p>
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="practice-first-pass-limit" className="text-xs font-semibold">Questions per type</label>
                <select id="practice-first-pass-limit" className="rounded-lg border bg-white px-2 py-2 text-xs" value={firstPassLimit} onChange={event => setFirstPassLimit(Number(event.target.value))}>
                  {FIRST_PASS_LIMITS.map(limit => <option key={limit} value={limit}>Up to {limit} per type ({firstPassByType(matching, limit).length} total)</option>)}
                </select>
                <button type="button" disabled={!firstPass.length} onClick={() => beginSession(firstPass, 'guided')}
                  className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40">Start first pass</button>
              </div>
            </section>}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Practice mode">
              {([{key:'guided',label:'Guided',help:'Hints + immediate solutions'},{key:'independent',label:'Independent',help:'No hints; feedback after submission'},
                {key:'timed',label:'Timed Drill',help:'Countdown; answers after finish'}] as const).map(mode=><button key={mode.key} type="button"
                aria-pressed={selectedMode===mode.key} onClick={()=>setSelectedMode(mode.key)}
                className={`rounded-lg px-3 py-2 text-xs font-bold border ${selectedMode===mode.key?'border-blue-600 bg-blue-50 text-blue-800':'border-slate-200 text-slate-600'}`}
                title={mode.help}>{mode.label}</button>)}
            </div>
            <div className="mobile-practice-start flex flex-wrap items-center gap-2">
              <label htmlFor="practice-set-count" className="text-xs font-bold text-slate-700">Questions</label>
              <select id="practice-set-count" className="rounded-lg border px-2 py-2 text-xs" value={selectedCount} onChange={e=>setSelectedCount(Number(e.target.value))}>
                {[1,2,3,5,10,20,30,50].map(n=><option value={n} key={n}>{n}</option>)}</select>
              {selectedMode==='timed'&&<><label htmlFor="practice-duration" className="text-xs font-bold text-slate-700">Time limit</label>
                <select id="practice-duration" className="rounded-lg border px-2 py-2 text-xs" value={durationSeconds} onChange={e=>setDurationSeconds(Number(e.target.value))}>
                  {[300,600,1200,1800,3600].map(n=><option key={n} value={n}>{n/60} minutes</option>)}</select></>}
              {matching.length>0&&matching.length<selectedCount&&<button type="button" onClick={()=>setSelectedCount(matching.length)} className="text-xs text-blue-700 underline font-bold">Use all {matching.length} available</button>}
              <button type="button" onClick={startSession} disabled={!matching.length} className="rounded-xl px-4 py-2 bg-blue-700 text-white text-xs font-bold flex gap-2 items-center disabled:opacity-40"><Play size={14}/> Start {selectedMode==='timed'?'Timed Drill':'Solving'}</button>
            </div>
            <p className="text-xs text-slate-500">{selectedMode==='guided'?'Hints and explanations after each attempt.':selectedMode==='independent'? 'Unassisted problem-solving, with feedback after each submission.':'No solutions until the set is completed or time expires. Unanswered questions count as incorrect.'} These are learning-only results, not certified board-readiness scores.</p>
          </div>:<div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
            <div className="space-y-1">
              {challengeTrack&&<p className="text-sm font-bold">{MATH_DRILL_LABELS.challenge} · {MATH_PRACTICE_TRACKS[challengeTrack]}</p>}
              {challengeTrack&&currentSession.challengeSet&&<p className="text-sm">{[...MATH_CHALLENGE_SETS,...CURATED_MATH_CHALLENGES].find(set=>set.id===currentSession.challengeSet)?.title}</p>}
              {quizTrack&&<p className="text-sm font-bold">{MATH_DRILL_LABELS.quiz} · {MATH_PRACTICE_TRACKS[quizTrack]}</p>}
              <div className="text-xs text-slate-700 font-semibold capitalize">{currentSession.mode} session · {answeredCount}/{sessionQuestions.length} answered
                {(!deferred||isEnded)&&` · ${sessionCorrect} correct`}</div>
              {timeLeft!==null&&!isEnded&&<div className="flex items-center gap-1 text-xs font-bold text-amber-800" role="timer"><Clock3 size={14}/> Remaining: {Math.floor(timeLeft/60)}:{String(timeLeft%60).padStart(2,'0')}</div>}
              <p className="text-xs text-slate-500">Results are practice-only and never update official mastery or mock-exam evidence.</p>
            </div>
            <div className="mobile-session-actions flex gap-2 flex-wrap"><button type="button" onClick={()=>{setQuestionView(questionView==='browse'?'focus':'browse');setPage(0);setFocusIndex(0)}} className="rounded-lg border px-3 py-1.5 text-xs">{questionView==='browse'?'Focus view':'Browse view'}</button>
              {challengeTrack&&!isEnded&&<>
                <button type="button" onClick={changeTimer} className="rounded-lg border px-3 py-1.5 text-xs">{paused?'Resume timer':'Pause timer'}</button>
                <button type="button" aria-expanded={showScratchpad} onClick={()=>setShowScratchpad(!showScratchpad)} className="rounded-lg border px-3 py-1.5 text-xs">Scratchpad</button>
              </>}
              {!isEnded&&!paused&&<button type="button" onClick={completeSession} className="rounded-lg border border-amber-300 text-amber-900 px-3 py-1.5 text-xs">Finish & see results</button>}
              <button type="button" onClick={finishSession} className="rounded-lg border px-3 py-1.5 text-xs">{isEnded?'Back to library':'Browse saved sets'}</button></div>
          </div>}
        </div>
        {error&&<div role="alert" className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-sm">{error}</div>}
        {paused&&<p role="status" className="rounded-lg border bg-white p-3 text-sm">Timer paused. Resume the timer to continue answering.</p>}
        {challengeTrack&&currentSession&&showScratchpad&&<label className="grid gap-1 rounded-lg border bg-white p-3 text-sm font-semibold">
          Scratchpad notes
          <textarea maxLength={4000} className="min-h-24 rounded-lg border p-2 font-normal"
            value={currentSession.scratchpad??''} onChange={event=>saveScratchpad(event.target.value)}/>
        </label>}
        {hasChanged&&<div role="alert" className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm">The saved question set has changed after an app update. It has been paused rather than silently substituted. <button type="button" className="underline font-bold" onClick={finishSession}>Return to library</button>.</div>}
        {!currentSession&&!matching.length&&<div className="bg-white border rounded-xl p-6 text-sm text-slate-700">No matching exercises. Try clearing difficulty, topic or status filters. Questions are never replaced without telling you. <button type="button" className="text-blue-700 underline font-semibold" onClick={()=>updateFilter(emptyFilters)}>Clear filters</button></div>}
        {currentSession&&questionView==='focus'&&sessionQuestions.length>1&&<nav aria-label="Choose practice question" className="mobile-question-strip flex gap-2 overflow-x-auto bg-white p-3 border rounded-xl">
          {sessionQuestions.map((question,i)=><button key={question.key} type="button" onClick={()=>setFocusIndex(i)}
            aria-label={`Question ${i+1}, ${currentSession.answers[question.key]!==undefined?'answered':'unanswered'}`}
            aria-current={focusIndex===i?'step':undefined}
            className={`shrink-0 min-w-11 min-h-11 rounded-lg border text-sm font-bold focus-visible:outline-2 focus-visible:outline-blue-600 ${focusIndex===i?'bg-blue-700 border-blue-700 text-white':currentSession.answers[question.key]!==undefined?'bg-blue-50 border-blue-300 text-blue-900':'border-slate-200 text-slate-600'}`}>{i+1}</button>)}
        </nav>}
        {!hasChanged&&!paused&&displayed.map((q,index)=>{
          const open=Boolean(currentSession)||expanded===q.key;
          const submitted=Boolean(currentSession&&currentSession.answers[q.key]!==undefined);
          const chosen=choiceFor(q);const correct=chosen===q.correctOptionId;
          const firstAttempt=store.firstAttempts[q.key];
          const repeated=submitted && firstAttempt && firstAttempt.sessionId!==currentSession?.id;
          const reveal=isEnded||(submitted&&!deferred);
          const logged=errors.some(error=>error.topicId===q.topicId&&error.description===errorDescription(q));
          const coach=challengeTrack&&isEnded?CURATED_MATH_CHALLENGES.find(set=>set.id===currentSession?.challengeSet)
            ?.items.find(item=>item.key===q.key)?.coach:undefined;
          return <article key={q.key} className="mobile-practice-question bg-white border border-slate-200 rounded-2xl p-3 sm:p-5 space-y-3 shadow-sm min-w-0">
            <div className="flex items-center justify-between gap-2"><div className="flex flex-wrap gap-2 items-center text-xs text-slate-500"><b>#{currentSession?questionView==='focus'?focusIndex+1:page*PAGE_SIZE+index+1:page*PAGE_SIZE+index+1}</b>
              <span className="rounded-md bg-blue-50 text-blue-800 px-2 py-1 font-bold">{q.subskill}</span><span>{q.difficulty}</span>{q.reviewStatus==='automated-checked'&&<span className="text-emerald-700 font-semibold" title="Automated algebra/structure checks; independent expert editorial review still pending">Algebra-checked</span>}</div>
              <div className="flex items-center gap-2"><button type="button" title={store.bookmarks.includes(q.key)?'Remove bookmark':'Bookmark question'} aria-label="Bookmark question" onClick={()=>bookmark(q.key)} className={`p-1.5 rounded-lg ${store.bookmarks.includes(q.key)?'text-blue-700 bg-blue-50':'text-slate-400'}`}><Bookmark size={16}/></button>
                {!currentSession&&<button type="button" onClick={()=>setExpanded(open?null:q.key)} className="flex items-center gap-1 text-xs font-bold text-blue-700">{open?'Collapse':'Preview'} {open?<ChevronDown size={14}/>:<ChevronRight size={14}/>}</button>}</div></div>
            <QuestionBody q={q} open={open}/>
            {open&&currentSession&&<div className="space-y-2 pt-2 border-t">
              <fieldset className="mobile-answer-fieldset" disabled={submitted||isEnded}><legend className="text-xs font-bold text-slate-700 mb-2">Select your answer</legend>
                {choicesFor(q).map(opt=><label key={opt.id} className={`flex items-start gap-2 p-3 border rounded-xl text-sm cursor-pointer ${chosen===opt.id?'bg-blue-50 border-blue-300':'border-slate-200'} ${reveal&&opt.id===q.correctOptionId?'ring-1 ring-emerald-400':''}`}>
                  <input type="radio" name={`answer-${q.key}`} className="mt-1" value={opt.id} checked={chosen===opt.id} onChange={()=>choose(q,opt.id)}/>
                  <div className="min-w-0 break-words"><FormattedMathText text={opt.text}/>{opt.latex&&<MathFormula math={opt.latex}/>}</div></label>)}</fieldset>
              {!submitted&&!isEnded?<div className="flex flex-wrap items-center gap-2"><button type="button" onClick={()=>submit(q)} disabled={!chosen} className="px-4 py-2 bg-blue-700 text-white text-xs rounded-lg font-bold disabled:opacity-40">Submit Answer</button>
                {currentSession.mode==='guided'&&q.hints.length>0&&<button type="button" className="px-3 py-2 rounded-lg border text-xs font-semibold" onClick={()=>setShowHint(q.key)}>Show hint (assisted)</button>}</div>:reveal?
                <div className={`p-3 rounded-lg ${correct?'bg-emerald-50 text-emerald-900':'bg-rose-50 text-rose-900'}`} role="status"><b>{!submitted?'Unanswered':correct?'Correct':'Not correct'}</b>{repeated?' · Repeated question (no extra first-attempt credit)':''}
                  <div className="mt-2 text-sm"><b>Correct answer:</b> <FormattedMathText text={q.options.find(option=>option.id===q.correctOptionId)?.text??'See solution'}/></div>
                  <div className="mt-2 text-sm"><b>Explanation:</b> <FormattedMathText text={q.explanation}/></div></div>:
                <div className="p-3 rounded-lg bg-slate-50 text-slate-600 text-xs">{submitted?'Answer saved. Feedback unlocks when the set finishes.':'Unanswered — no answer was submitted before the session ended.'}</div>}
              {challengeTrack&&isEnded&&currentSession.answers[q.key]!==q.correctOptionId&&
                <button type="button" onClick={()=>logChallengeError(q)} disabled={logged}
                  className="rounded-lg border px-3 py-2 text-sm disabled:opacity-60">{logged?'Added to Error Log':'Add to Error Log'}</button>}
              {submitted&&reveal&&<PracticeWorkedExample topicId={q.topicId} questionId={q.legacyId} question={q} track={mathStudyLesson(q.topicId)?.track}/>}
              {coach&&<p className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-sm">
                <strong>Calculator check and common trap</strong> · <FormattedMathText text={coach}/>
              </p>}
              {showHint===q.key&&!submitted&&currentSession.mode==='guided'&&<div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-xs space-y-1"><b>Hint — this question is assisted</b><div><FormattedMathText text={q.hints[0]}/></div></div>}
            </div>}
            {!currentSession&&open&&<p className="text-xs text-slate-500">Select Start Solving above to answer a finite question set. Previewing does not record an attempt.</p>}
          </article>;
        })}
        {currentSession&&isEnded&&sessionQuestions.length>0&&<div className="p-5 bg-blue-50 border border-blue-200 rounded-xl space-y-2">
          <h3 className="font-bold text-blue-950">{timeLeft===0?'Time expired':answeredCount===sessionQuestions.length?'Practice set complete':'Practice set ended'} · {sessionCorrect} of {sessionQuestions.length} correct · {sessionQuestions.length-answeredCount} unanswered</h3>
          {challengeTrack&&<p className="text-sm">Time spent {Math.floor(elapsedSeconds/60)}:{String(elapsedSeconds%60).padStart(2,'0')} · {Math.round(elapsedSeconds/sessionQuestions.length)} seconds per question</p>}
          {challengeTrack&&hasExtendedStudyTools(challengeTrack)&&<section aria-label="Challenge results by level" className="rounded-lg border bg-white p-3 text-sm">
            <h4 className="font-semibold">Results by level</h4>
            <ol className="mt-2 space-y-1">{sessionQuestions.map((question,index)=>{
              const answer=currentSession.answers[question.key];
              return <li key={question.key}><strong>Level {index+1}</strong> · {question.topic} · {answer===undefined?'Unanswered':answer===question.correctOptionId?'Correct':'Incorrect'}</li>;
            })}</ol>
          </section>}
          <p className="text-xs text-blue-900">Results are learning diagnostics only. Automated algebra checks do not replace expert answer certification. No official board-readiness evidence is written.</p>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={finishSession} className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-bold">Choose another set</button>
            {scoreTrack&&(scoreLogged?<span role="status" className="text-sm">Score saved to Test History</span>:
              <button type="button" onClick={savePracticeScore} disabled={!currentSession.endedAt}
                className="px-4 py-2 rounded-lg border bg-white text-xs font-bold">Save score to Test History</button>)}
            {challengeTrack&&<button type="button" onClick={askChallengeTutor} className="px-4 py-2 rounded-lg border bg-white text-xs font-bold">Ask AI Tutor for remediation</button>}
            {challengeTrack && <>
              <button type="button" onClick={()=>setCurrentScreen('overview')} className="px-4 py-2 rounded-lg border bg-white text-xs font-bold">View Performance Dashboard</button>
              <button type="button" onClick={()=>{
                requestMathExamCenter({view:'history'});
                setCurrentScreen('tests');
              }} className="px-4 py-2 rounded-lg border bg-white text-xs font-bold">View Test History</button>
            </>}
          </div>
        </div>}
        {total>PAGE_SIZE&&(!currentSession||questionView==='browse')&&<div className="flex justify-between items-center bg-white p-3 border rounded-xl text-sm">
          <button type="button" disabled={page===0} className="px-3 py-2 rounded-lg border disabled:opacity-30" onClick={()=>setPage(p=>Math.max(0,p-1))}>Previous</button>
          <span>Page {Math.min(page+1,maxPage+1)} of {maxPage+1}</span>
          <button type="button" disabled={page>=maxPage} className="px-3 py-2 rounded-lg border disabled:opacity-30" onClick={()=>setPage(p=>Math.min(maxPage,p+1))}>Next</button></div>}
        {currentSession&&questionView==='focus'&&<div className="mobile-practice-pager flex justify-between gap-2 bg-white p-3 border rounded-xl text-sm">
          <button type="button" disabled={focusIndex===0} onClick={()=>setFocusIndex(n=>Math.max(0,n-1))}>← Previous</button><span>{focusIndex+1} / {sessionQuestions.length}</span>
          <button type="button" disabled={focusIndex>=sessionQuestions.length-1} onClick={()=>setFocusIndex(n=>Math.min(sessionQuestions.length-1,n+1))}>Next →</button></div>}
      </div>
    </div>
    </>}
  </div>;
};
