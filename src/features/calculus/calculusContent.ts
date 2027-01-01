import type { LearnLesson } from '../../domain/learn/lessonTypes';
import { CALCULUS_FORMULA_VARIABLES } from './calculusFormulaVariables';
import modulesJson from './calculusModules.json';
import lessonsJson from './calculusLessons.json';
import questionsJson from './calculusQuestions.json';
import reviewJson from './calculusReviewRegister.json';
import {psSha256} from '../probability-statistics/psContent';

export type CalculusTrack='differential-calculus'|'integral-calculus';
export interface CalculusModule {id:string;title:string;subject:'Differential Calculus'|'Integral Calculus';tos:string;examItems:number;status:'developmental-draft'}
export interface CalculusLesson {id:string;moduleId:string;title:string;summary:string;concept:string;latex:string;guardrail:string;workedExample:{prompt:string;steps:string[];check:string};checkpoint:{prompt:string;answer:string;explanation:string};status:'draft';sources:string;deepDive?:string;method?:string[];pitfalls?:string[];applications?:string;boardScope?:'syllabus-mapped-draft'|'enrichment-draft'}
export interface CalculusQuestion {id:string;moduleId:string;topicId:string;prompt:string;options:string[];correctIndex:number;work:string[];restriction:string;status:'draft'|'reviewed'|'verified';independentlyApproved:boolean;scoredEligible:boolean;skillFamily:string}
export interface CalculusReview {digest:string;independentExpert:boolean;answerVerified:boolean;syllabusVerified:boolean;cognitiveLevelApproved:boolean;editorialSignoff:boolean}
export interface CalculusReviewRegister {lessons:Record<string,CalculusReview>;questions:Record<string,CalculusReview>}
export const CALCULUS_MODULES=modulesJson as CalculusModule[];
export const CALCULUS_LESSONS=lessonsJson as CalculusLesson[];
export const CALCULUS_QUESTIONS=questionsJson as CalculusQuestion[];
export const CALCULUS_REVIEW=reviewJson as CalculusReviewRegister;
const lessonMap=new Map(CALCULUS_LESSONS.map(l=>[l.id,l]));
export const calculusModules=(subject:CalculusTrack)=>CALCULUS_MODULES.filter(m=>subject==='differential-calculus'?m.id.startsWith('DC'):m.id.startsWith('IC'));
export const calculusLessons=(subject:CalculusTrack)=>CALCULUS_LESSONS.filter(l=>subject==='differential-calculus'?l.moduleId.startsWith('DC'):l.moduleId.startsWith('IC'));
export const calculusQuestions=(subject:CalculusTrack)=>CALCULUS_QUESTIONS.filter(q=>subject==='differential-calculus'?q.moduleId.startsWith('DC'):q.moduleId.startsWith('IC'));
/** A tracking ID only represents self-reported reading, not scored mastery. */
export const calculusTrackingId=(lessonId:string)=>`chapter-top-calculus-${lessonId}`;

const canonicalStringify=(value:unknown):string=>{
  if(Array.isArray(value))return `[${value.map(canonicalStringify).join(',')}]`;
  if(value!==null&&typeof value==='object')return `{${Object.keys(value).sort().map(k=>`${JSON.stringify(k)}:${canonicalStringify((value as Record<string,unknown>)[k])}`).join(',')}}`;
  return JSON.stringify(value)??'null';
};
export const calculusReviewDigest=(value:CalculusQuestion|CalculusLesson)=>psSha256(canonicalStringify(value));
/** Exact source content is pinned by review digests generated in the source audit.
 * Since editorial flags are intentionally FALSE, no draft currently qualifies.
 * Releasing scored items requires an independently reviewed manifest update,
 * real cognitive-level/quota checks and a shared-exam adapter.
 */
export function calculusIsExamEligible(q:CalculusQuestion):boolean {
  const r=CALCULUS_REVIEW.questions[q.id];
  return !!r && q.status==='verified' && q.scoredEligible && q.independentlyApproved &&
    r.independentExpert && r.answerVerified && r.syllabusVerified &&
    r.cognitiveLevelApproved && r.editorialSignoff && r.digest===calculusReviewDigest(q);
}
export const CALCULUS_APPROVED_QUESTIONS=CALCULUS_QUESTIONS.filter(calculusIsExamEligible);
export const CALCULUS_BOARD_READY=false; // Fail closed pending independently audited joint-quota selection.
export function calculusReaderLesson(id:string):LearnLesson|undefined {
  const l=lessonMap.get(id);if(!l)return;
  return {id:l.id,title:l.title,summary:l.summary,status:'draft',contentVersion:2,sections:[
    {id:`${id}-concept`,title:'Concept, formulas and conditions',objectiveIds:[id],blocks:[
      {id:`${id}-definition`,type:'definition',text:l.concept},
      {id:`${id}-formula`,type:'formula',latex:l.latex,description:'Reference formula — confirm its assumptions before use.',conditions:l.guardrail,
        variables: CALCULUS_FORMULA_VARIABLES[id]},
      {id:`${id}-condition`,type:'note',text:l.guardrail},
    ]},
    {id:`${id}-method`,title:'Understand and choose the method',objectiveIds:[id],blocks:[
      ...(l.deepDive?[{id:`${id}-deeper`,type:'paragraph' as const,text:l.deepDive}]:[]),
      ...(l.method||[]).map((text,i)=>({id:`${id}-method-${i}`,type:'note' as const,text:`${i+1}. ${text}`})),
      ...(l.pitfalls||[]).map((text,i)=>({id:`${id}-pitfall-${i}`,type:'note' as const,text:`Common mistake: ${text}`})),
    ]},
    {id:`${id}-example`,title:'Guided worked example',objectiveIds:[id],blocks:[
      {id:`${id}-worked`,type:'worked-example',title:l.title,problem:l.workedExample.prompt,strategy:'Identify the mathematical structure, justify the method, and check each hypothesis before calculating.',steps:l.workedExample.steps,check:l.workedExample.check,takeaway:'Verify by differentiation, substitution, limiting behavior, dimensional analysis or the relevant geometric interpretation.'},
    ]},
    {id:`${id}-check`,title:'Application, ungraded checkpoint and editorial status',objectiveIds:[id],blocks:[
      ...(l.applications?[{id:`${id}-application`,type:'paragraph' as const,text:`Application: ${l.applications}`}]:[]),
      {id:`${id}-checkpoint`,type:'checkpoint',prompt:l.checkpoint.prompt,answer:l.checkpoint.answer,explanation:l.checkpoint.explanation},
      {id:`${id}-source`,type:'note',text:`Editorial draft only. ${l.sources} Reading and checkpoints are not approved exam evidence.`},
    ]},
  ]};
}
