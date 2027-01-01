import { lazy, Suspense, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useReview } from '../../context/ReviewContext';
import { mathPracticeGroupForTopic, type MathDrill } from './mathPracticeDrills';
import { clearMathPracticeRequest, PRACTICE_REQUESTED_DRILL_KEY, PRACTICE_REQUESTED_GROUP_KEY, PRACTICE_REQUESTED_TOPIC_KEY, PRACTICE_REQUESTED_TRACK_KEY, type MathPracticeTrack } from './mathStudyTracks';
import { clearMathExamCenterRequest, mathTimedExamScopes, requestMathExamCenter } from './mathExamCenterLaunch';

const MathModuleAssessment = lazy(()=>import('./MathModuleAssessment'));
const MathPracticeProgressPanel = lazy(()=>import('./MathPracticeProgressPanel'));
const MathSubjectStudyAids = lazy(()=>import('./MathSubjectStudyAids'));

export function MathModuleStudyTools({track,topicId,practiceGroupId,onOpenCheck}:{
  track:MathPracticeTrack;topicId?:string;practiceGroupId?:string;onOpenCheck?:(id:string)=>void;
}) {
  const {setCurrentScreen,setIsLearnReaderActive,canAccessInstruction}=useReview();
  const [showAssessment,setShowAssessment]=useState(false);
  const progressKey='ece_math_progress_open:'+track;
  const [showProgress,setShowProgress]=useState(()=>{
    try{return sessionStorage.getItem(progressKey)==='true';}catch{return false;}
  });
  const [showAids,setShowAids]=useState(false);
  const [requestedCheck,setRequestedCheck]=useState<{unit:string; scope:string}>();
  const [error,setError]=useState('');
  const initialGroup=mathPracticeGroupForTopic(topicId)??practiceGroupId;
  const checkScope=`${track}:${initialGroup??''}:${topicId??''}`;
  const checkUnit=requestedCheck?.scope===checkScope?requestedCheck.unit:initialGroup;
  const openPractice=(purpose?:MathDrill, groupId?:string, target?:string)=>{
    setError('');
    try {
      window.sessionStorage.setItem(PRACTICE_REQUESTED_TRACK_KEY,track);
      if(topicId&&!purpose)window.sessionStorage.setItem(PRACTICE_REQUESTED_TOPIC_KEY,topicId);
      else window.sessionStorage.removeItem(PRACTICE_REQUESTED_TOPIC_KEY);
      if(!topicId&&!purpose&&practiceGroupId)window.sessionStorage.setItem(PRACTICE_REQUESTED_GROUP_KEY,practiceGroupId);
      else window.sessionStorage.removeItem(PRACTICE_REQUESTED_GROUP_KEY);
      if(purpose)window.sessionStorage.setItem(PRACTICE_REQUESTED_DRILL_KEY,JSON.stringify({track,purpose,groupId,target}));
      else window.sessionStorage.removeItem(PRACTICE_REQUESTED_DRILL_KEY);
    }catch{
      clearMathPracticeRequest();
      setError(purpose ? 'Could not open the requested drill. Try again.' : 'Could not open first-pass practice for this scope. Try again.');
      return;
    }
    setIsLearnReaderActive(false);
    setCurrentScreen('practice');
  };
  const openCheck=(id:string)=>{
    if(onOpenCheck){onOpenCheck(id);return;}
    setRequestedCheck({unit:id,scope:checkScope});
    setShowAssessment(true);
  };
  const examScope = mathTimedExamScopes[track];
  const openTimedPractice=()=>{
    setError('');
    if (!requestMathExamCenter({ view: 'timed', subjectId: examScope })) {
      clearMathExamCenterRequest();
      setError('Could not open subject timed practice. Try again.');
      return;
    }
    setIsLearnReaderActive(false);
    setCurrentScreen('tests');
  };
  const canOpenAids=canAccessInstruction('formula');
  return <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-3">
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={()=>openPractice()} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-700 px-3 text-sm font-semibold text-white">
        First-pass &amp; saved practice <ArrowRight size={16}/>
      </button>
      {track!=='trigonometry'&&<button type="button" aria-expanded={showAssessment} onClick={()=>setShowAssessment(shown=>!shown)}
        className="min-h-11 rounded-lg border border-indigo-200 px-3 text-sm font-semibold text-indigo-800">
        Skill checks &amp; progress
      </button>}
      <button type="button" aria-expanded={showProgress} onClick={()=>{
        const next=!showProgress;
        setShowProgress(next);
        try{sessionStorage.setItem(progressKey,String(next));}catch{/* The panel still opens without storage. */}
      }}
        className="min-h-11 rounded-lg border border-indigo-200 px-3 text-sm font-semibold text-indigo-800">
        Practice &amp; progress
      </button>
      <button type="button" onClick={()=>openPractice('challenge')}
        className="min-h-11 rounded-lg border border-amber-300 px-3 text-sm font-semibold text-amber-950">
        5-question timed challenge
      </button>
      <button type="button" onClick={()=>openPractice('mixed')}
        className="min-h-11 rounded-lg border border-indigo-200 px-3 text-sm font-semibold text-indigo-800">Mixed Drill</button>
      <button type="button" onClick={openTimedPractice} className="min-h-11 rounded-lg border border-indigo-200 px-3 text-sm font-semibold text-indigo-800">Subject timed practice</button>
      <button type="button" disabled={!canOpenAids} aria-expanded={showAids&&canOpenAids} onClick={()=>setShowAids(!showAids)}
        className="min-h-11 rounded-lg border border-indigo-200 px-3 text-sm font-semibold text-indigo-800">
        Study aids
      </button>
    </div>
    {showAids&&canOpenAids&&<Suspense fallback={<p role="status" className="text-sm">Loading study aids…</p>}>
      <MathSubjectStudyAids key={track} track={track} topicId={topicId}/>
    </Suspense>}
    {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
    {showProgress&&<Suspense fallback={<p role="status" className="text-sm">Loading practice progress…</p>}>
      <MathPracticeProgressPanel key={initialGroup??track} track={track} initialGroupId={initialGroup}
        onDrill={openPractice} onOpenCheck={openCheck}/>
    </Suspense>}
    {track!=='trigonometry'&&showAssessment&&<Suspense fallback={<p role="status" className="text-sm">Loading skill checks…</p>}>
      <MathModuleAssessment key={`${checkScope}:${checkUnit??''}`} track={track} topicId={topicId} initialUnit={checkUnit}/>
    </Suspense>}
  </div>;
}
