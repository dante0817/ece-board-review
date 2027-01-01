import type { CatalogQuestion } from '../../domain/practice/catalog';
import { planeFormulaPriority, planeMisconception, PLANE_CHALLENGE_SETS } from '../plane-geometry/planeStudyGuide';
import { TRIG_CHALLENGE_SETS, trigFormulaPriority, trigMisconception } from '../trigonometry/trigStudyGuide';
import { SOLID_CHALLENGE_SETS, solidFormulaPriority, solidMisconception } from '../solid-mensuration/solidStudyGuide';
import { ANALYTIC_CHALLENGE_SETS, analyticFormulaPriority, analyticMisconception } from '../analytic-geometry/analyticStudyGuide';
import { PS_CHALLENGE_SETS, psFormulaPriority, psMisconception } from '../probability-statistics/psStudyGuide';
import { DC_CHALLENGE_SETS, dcFormulaPriority, dcMisconception } from '../calculus/differentialStudyGuide';
import { IC_CHALLENGE_SETS, icFormulaPriority, icMisconception } from '../calculus/integralStudyGuide';
import { DE_CHALLENGE_SETS, deFormulaPriority, deMisconception } from '../differential-equations/deStudyGuide';
import { AEM_CHALLENGE_SETS, aemFormulaPriority, aemMisconception } from '../advanced-engineering-math/aemStudyGuide';
import { EM_CHALLENGE_SETS, emFormulaPriority, emMisconception } from '../shared-math/electromagneticStudyGuide';
import { SIGNAL_CHALLENGE_SETS, signalFormulaPriority, signalMisconception } from '../shared-math/signalProcessingStudyGuide';
import { CONTROL_CHALLENGE_SETS, controlFormulaPriority, controlMisconception } from '../shared-math/controlSystemsStudyGuide';
import type { MathPracticeTrack } from './mathStudyTracks';

export function hasStudyRollout(track:MathPracticeTrack|''){
  return track==='trigonometry'||track==='plane-geometry'||track==='solid-mensuration'||track==='analytic-geometry'||
    track==='probability-statistics'||track==='differential-calculus'||track==='integral-calculus'||
    track==='differential-equations'||track==='advanced-engineering-math'||track==='electromagnetic-math'||
    track==='signal-processing-math'||track==='control-systems-math';
}

export function hasExtendedStudyTools(track:MathPracticeTrack|''){
  return hasStudyRollout(track);
}

export function studyMisconception(question:CatalogQuestion){
  if(question.bankId==='trigonometry-pilot')return trigMisconception(question.topicId,question.familyId);
  if(question.key.startsWith('math-module:plane-geometry:'))return planeMisconception(question.topicId);
  if(question.key.startsWith('math-module:solid-mensuration:'))return solidMisconception(question.topicId);
  if(question.key.startsWith('math-module:analytic-geometry:'))return analyticMisconception(question.topicId);
  if(question.key.startsWith('math-module:probability-statistics:'))return psMisconception(question.topicId);
  if(question.key.startsWith('math-module:differential-calculus:'))return dcMisconception(question.topicId);
  if(question.key.startsWith('math-module:integral-calculus:'))return icMisconception(question.topicId);
  if(question.key.startsWith('math-module:differential-equations:'))return deMisconception(question.topicId);
  if(question.key.startsWith('math-module:advanced-engineering-math:'))return aemMisconception(question.topicId);
  if(question.key.startsWith('math-module:electromagnetic-math:'))return emMisconception(question.topicId);
  if(question.key.startsWith('math-module:signal-processing-math:'))return signalMisconception(question.topicId);
  if(question.key.startsWith('math-module:control-systems-math:'))return controlMisconception(question.topicId);
}

export function studyFormulaPriority(track:MathPracticeTrack,lessonId:string){
  if(track==='plane-geometry')return planeFormulaPriority(lessonId);
  if(track==='solid-mensuration')return solidFormulaPriority(lessonId);
  if(track==='analytic-geometry')return analyticFormulaPriority(lessonId);
  if(track==='probability-statistics')return psFormulaPriority(lessonId);
  if(track==='differential-calculus')return dcFormulaPriority(lessonId);
  if(track==='integral-calculus')return icFormulaPriority(lessonId);
  if(track==='differential-equations')return deFormulaPriority(lessonId);
  if(track==='advanced-engineering-math')return aemFormulaPriority(lessonId);
  if(track==='electromagnetic-math')return emFormulaPriority(lessonId);
  if(track==='signal-processing-math')return signalFormulaPriority(lessonId);
  if(track==='control-systems-math')return controlFormulaPriority(lessonId);
  return track==='trigonometry'&&trigFormulaPriority(lessonId);
}

const withKeys=(sets:typeof TRIG_CHALLENGE_SETS,track:MathPracticeTrack,prefix:string)=>sets.map(set=>({
  ...set,track,items:set.items.map(([id,coach])=>({key:prefix+id,coach})),
}));
export const CURATED_MATH_CHALLENGES=[
  ...withKeys(TRIG_CHALLENGE_SETS,'trigonometry','trigonometry-pilot:'),
  ...withKeys(PLANE_CHALLENGE_SETS,'plane-geometry','math-module:plane-geometry:'),
  ...withKeys(SOLID_CHALLENGE_SETS,'solid-mensuration','math-module:solid-mensuration:'),
  ...withKeys(ANALYTIC_CHALLENGE_SETS,'analytic-geometry','math-module:analytic-geometry:'),
  ...withKeys(PS_CHALLENGE_SETS,'probability-statistics','math-module:probability-statistics:'),
  ...withKeys(DC_CHALLENGE_SETS,'differential-calculus','math-module:differential-calculus:'),
  ...withKeys(IC_CHALLENGE_SETS,'integral-calculus','math-module:integral-calculus:'),
  ...withKeys(DE_CHALLENGE_SETS,'differential-equations','math-module:differential-equations:'),
  ...withKeys(AEM_CHALLENGE_SETS,'advanced-engineering-math','math-module:advanced-engineering-math:'),
  ...withKeys(EM_CHALLENGE_SETS,'electromagnetic-math','math-module:electromagnetic-math:'),
  ...withKeys(SIGNAL_CHALLENGE_SETS,'signal-processing-math','math-module:signal-processing-math:'),
  ...withKeys(CONTROL_CHALLENGE_SETS,'control-systems-math','math-module:control-systems-math:'),
];
