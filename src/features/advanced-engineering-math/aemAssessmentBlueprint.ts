import {AEM_TOS_BLUEPRINT} from './aemCurriculum';
import boardCandidates from './aemBoardCandidates.json';

/** Candidate bank is isolated from the application's globally scored question store. */
export const AEM_ASSESSMENT_BLUEPRINT=AEM_TOS_BLUEPRINT;
export const AEM_BOARD_READY=false;
export const AEM_APPROVED_QUESTION_IDS:readonly string[]=[];
export type AEMCognitiveLevel='application'|'analysis';
export type AEMDevelopmentFormId='A'|'B';
export interface AEMBoardCandidate {
  id:string;moduleId:string;topicId:string;tosCompetency:string;
  cognitiveLevel:AEMCognitiveLevel;prompt:string;options:string[];correctIndex:number;
  work:string[];restriction:string;status:'draft';independentlyApproved:false;
  scoredEligible:false;verificationStatus:'editorial-draft';familyReview:'pending-independent-review';
  skillFamily:string;sourceRefs:string[];
}
export const AEM_BOARD_CANDIDATES:readonly AEMBoardCandidate[]=boardCandidates as AEMBoardCandidate[];

/**
 * Two deterministic, non-overlapping 15-item DEVELOPMENTAL forms.
 * The cognitive tags are *provisional editorial labels*, not certification.
 * Never feed these into the scored exam selector.
 */
export function buildAemDevelopmentForm(formId:AEMDevelopmentFormId):AEMBoardCandidate[]{
  const selected:AEMBoardCandidate[]=[];
  for(const cell of AEM_ASSESSMENT_BLUEPRINT.cells){
    for(const level of ['application','analysis'] as const){
      const needed=cell[level];
      const choices=AEM_BOARD_CANDIDATES.filter(q=>q.tosCompetency===cell.tos&&q.cognitiveLevel===level)
        .sort((a,b)=>a.id.localeCompare(b.id));
      // Alternate candidate method families between forms for better subject variety.
      const parity=formId==='A'?0:1;
      const picked=choices.filter((_,index)=>index%2===parity);
      if(picked.length!==needed)throw new Error(`AEM development form ${formId} incomplete for ${cell.tos}/${level}`);
      selected.push(...picked);
    }
  }
  if(selected.length!==15||new Set(selected.map(q=>q.id)).size!==15){
    throw new Error(`AEM development form ${formId} has invalid item count or duplicate IDs`);
  }
  return selected;
}
