import type {LearnLesson} from '../../domain/learn/lessonTypes';
import lessonsJson from './deLessons.json';
import questionsJson from './deQuestions.json';
import {DE_PILOT_LESSONS,DE_SYLLABUS} from './dePilotContent';
import { DE_FORMULA_VARIABLES } from './deFormulaVariables';

export interface DEDraftLesson {
  id:string;moduleId:string;title:string;summary:string;concept:string;formula:string;
  conditions:string;workedExample:{problem:string;steps:string[];check:string};
  checkpoint:{prompt:string;answer:string;explanation:string};method:string;pitfall:string;
  applications:string;sources:string;status:'draft';tos:string;
}
export interface DEPracticeQuestion {
  id:string;moduleId:string;topicId:string;prompt:string;options:string[];correctIndex:number;
  work:string[];restriction:string;status:'draft';independentlyApproved:false;
  scoredEligible:false;skillFamily:string;
}
export const DE_DRAFT_LESSONS=lessonsJson as DEDraftLesson[];
export const DE_DRAFT_QUESTIONS=questionsJson as DEPracticeQuestion[];
const draftById=new Map(DE_DRAFT_LESSONS.map(l=>[l.id,l]));
/** Preserve pilot section and block IDs for historic reader progress. */
export const DE_AUTHORED_LESSONS:Readonly<Record<string,LearnLesson>>=Object.fromEntries(
  DE_SYLLABUS.map(spec=>[spec.runtimeLessonId,DE_PILOT_LESSONS[spec.runtimeLessonId] ?? deReaderLessonFromDraft(draftById.get(spec.runtimeLessonId)!)]),
);
function deReaderLessonFromDraft(l:DEDraftLesson):LearnLesson {
  const id=l.id;
  return {id,title:l.title,summary:l.summary,contentVersion:1,status:'draft',sections:[
    {id:`${id}-concept`,title:'Concept and applicability',objectiveIds:[id],blocks:[
      {id:`${id}-definition`,type:'definition',text:l.concept},
      {id:`${id}-formula`,type:'formula',latex:l.formula,description:'Identify the assumptions, parameter restrictions and solution interval before applying this formula.',conditions:l.conditions,variableNote:DE_FORMULA_VARIABLES[id]},
      {id:`${id}-method`,type:'paragraph',text:l.method},
      {id:`${id}-guardrail`,type:'note',text:`Applicability: ${l.conditions}`},
    ]},
    {id:`${id}-example`,title:'Guided worked example and verification',objectiveIds:[id],blocks:[
      {id:`${id}-worked`,type:'worked-example',title:l.title,problem:l.workedExample.problem,
        strategy:'Classify the equation, select the shortest valid method, carry out the algebra and verify the result.',
        steps:l.workedExample.steps,check:l.workedExample.check,
        takeaway:'Always check any initial data, excluded branches, units and interval restrictions.'},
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
export const deTrackingId=(id:string)=>{
 const entry=DE_SYLLABUS.find(l=>l.runtimeLessonId===id);
 if(!entry)throw new Error(`Unknown Differential Equations lesson: ${id}`);
 return entry.proposedTrackingId;
};
/** Editorial approval requires independent review; none of these developmental items qualify. */
export const DE_APPROVED_QUESTION_IDS:readonly string[]=[];
export const DE_BOARD_READY=false;
