import type {LearnLesson} from '../../domain/learn/lessonTypes';
import lessonsJson from './aemLessons.json';
import questionsJson from './aemQuestions.json';
import additionalQuestionsJson from './aemAdditionalQuestions.json';
import {AEM_SYLLABUS} from './aemCurriculum';
import { AEM_FORMULA_VARIABLES } from './aemFormulaVariables';

export interface AEMDraftLesson {
  id:string;moduleId:string;title:string;summary:string;concept:string;formula:string;
  conditions:string;workedExample:{problem:string;steps:string[];check:string};
  checkpoint:{prompt:string;answer:string;explanation:string};method:string;pitfall:string;
  applications:string;sources:string;status:'draft';tos:string;
}
export interface AEMPracticeQuestion {
  id:string;moduleId:string;topicId:string;prompt:string;options:string[];correctIndex:number;
  work:string[];restriction:string;status:'draft';independentlyApproved:false;
  scoredEligible:false;skillFamily:string;tosCompetency:string;cognitiveLevel:string;verificationStatus:string;sourceRefs:string[];
  practiceOrigin:'checkpoint-derived-draft'|'supplemental-original-draft';
  practiceDifficulty:'foundation'|'standard'|'challenge';
}
export const AEM_DRAFT_LESSONS=lessonsJson as AEMDraftLesson[];
export const AEM_CHECKPOINT_QUESTIONS=(questionsJson as Omit<AEMPracticeQuestion,'practiceOrigin'>[])
  .map(q=>({...q,practiceOrigin:'checkpoint-derived-draft' as const}));
export const AEM_ADDITIONAL_QUESTIONS=additionalQuestionsJson as AEMPracticeQuestion[];
/** Both sets are developmental; topic-interleaved for convenient practice. */
export const AEM_DRAFT_QUESTIONS: AEMPracticeQuestion[]=[...AEM_CHECKPOINT_QUESTIONS,...AEM_ADDITIONAL_QUESTIONS]
  .sort((a,b)=>a.topicId.localeCompare(b.topicId)||a.id.localeCompare(b.id));
const draftById=new Map(AEM_DRAFT_LESSONS.map(l=>[l.id,l]));
/** New AEM reader records with dedicated, stable identities. */
export const AEM_AUTHORED_LESSONS:Readonly<Record<string,LearnLesson>>=Object.fromEntries(
  AEM_SYLLABUS.map(spec=>[spec.runtimeLessonId,aemReaderLessonFromDraft(draftById.get(spec.runtimeLessonId)!)]),
);
function aemReaderLessonFromDraft(l:AEMDraftLesson):LearnLesson {
  const id=l.id;
  return {id,title:l.title,summary:l.summary,contentVersion:1,status:'draft',sections:[
    {id:`${id}-concept`,title:'Concept and applicability',objectiveIds:[id],blocks:[
      {id:`${id}-definition`,type:'definition',text:l.concept},
      {id:`${id}-formula`,type:'formula',latex:l.formula,description:'Identify the assumptions, parameter restrictions and solution interval before applying this formula.',conditions:l.conditions,variableNote:AEM_FORMULA_VARIABLES[id]},
      {id:`${id}-method`,type:'paragraph',text:l.method},
      {id:`${id}-guardrail`,type:'note',text:`Applicability: ${l.conditions}`},
    ]},
    {id:`${id}-example`,title:'Guided worked example and verification',objectiveIds:[id],blocks:[
      {id:`${id}-worked`,type:'worked-example',title:l.title,problem:l.workedExample.problem,
        strategy:'Identify the method, check applicability, compute in stages, and verify the result.',
        steps:l.workedExample.steps,check:l.workedExample.check,
        takeaway:'State conventions, limitations, numerical errors and any relevant units.'},
      {id:`${id}-pitfall`,type:'note',text:`Common mistake to avoid: ${l.pitfall}`},
    ]},
    {id:`${id}-exercise`,title:'Independent checkpoint and references',objectiveIds:[id],blocks:[
      {id:`${id}-checkpoint`,type:'checkpoint',prompt:l.checkpoint.prompt,
        answer:l.checkpoint.answer,explanation:l.checkpoint.explanation},
      ...(l.applications?[{id:`${id}-application`,type:'paragraph' as const,text:`Engineering connection: ${l.applications}`}]:[]),
      {id:`${id}-source`,type:'note',text:`Reference section locators: ${l.sources}. These are research mappings, not passage-level confirmation or editorial approval. Draft learning material; not scored examination evidence.`},
    ]},
  ]};
}
export const aemTrackingId=(id:string)=>{
 const entry=AEM_SYLLABUS.find(l=>l.runtimeLessonId===id);
 if(!entry)throw new Error(`Unknown Advanced Engineering Mathematics lesson: ${id}`);
 return entry.proposedTrackingId;
};
/** Editorial approval requires independent review; none of these developmental items qualify. */
export const AEM_APPROVED_QUESTION_IDS:readonly string[]=[];
export const AEM_BOARD_READY=false;
