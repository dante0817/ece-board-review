import { AlgebraReferenceTopicContent } from '../../data/algebraReferenceContent';
import { LearnLesson, LessonBlock, LessonSection } from './lessonTypes';
import { quadraticEquationsLesson } from '../../data/lessons/quadraticEquations';
import { graphChapters } from '../../data/lessons/functions';
import { rationalRadicalChapters } from '../../data/lessons/rationalRadicalEquations';
import { exponentRadicalChapters } from '../../data/lessons/exponentsRadicals';
import { rationalExpressionChapters } from '../../data/lessons/rationalExpressions';
import { linearEquationChapters } from '../../data/lessons/linearEquations';
import { realNumberChapters } from '../../data/lessons/realNumbers';
import { signedNumberChapters } from '../../data/lessons/signedNumbers';
import { orderOfOperationsChapters } from '../../data/lessons/orderOfOperations';
import { algebraicExpressionChapters } from '../../data/lessons/algebraicExpressions';
import { ratioProportionChapters } from '../../data/lessons/ratiosProportions';
import { scientificNotationChapters } from '../../data/lessons/scientificNotation';
import { polynomialOperationsChapters } from '../../data/lessons/polynomialOperations';
import { factoringChapters } from '../../data/lessons/factoring';
import { polynomialChapters } from '../../data/lessons/polynomialFunctions';
import { exponentialLogChapters } from '../../data/lessons/exponentialLogarithmic';
import { modelingChapters } from '../../data/lessons/modeling';
import { binomialChapters } from '../../data/lessons/binomial';
import { sequenceChapters } from '../../data/lessons/sequences';
import { partialFractionChapters } from '../../data/lessons/partialFractions';
import { matrixChapters } from '../../data/lessons/matrices';
import { complexChapters } from '../../data/lessons/complexNumbers';
import { systemsChapters } from '../../data/lessons/systems';
import { inequalityChapters } from '../../data/lessons/inequalities';

/** Keep original lesson assets readable while comprehensive authored chapters are prepared. */
export function getLearnLesson(content:AlgebraReferenceTopicContent):LearnLesson {
  if (content.canonicalTopicId === quadraticEquationsLesson.id) return quadraticEquationsLesson;
  const sections:LessonSection[] = [
    {id:'overview',title:'Learning objectives',objectiveIds:content.objectives.map(o=>o.id),blocks:content.objectives.map((o):LessonBlock=>({id:o.id,type:'paragraph',text:o.text}))},
    {id:'prerequisites',title:'Prerequisite warm-up',objectiveIds:[],blocks:content.prerequisites.map((item):LessonBlock=>({id:item.id,type:'checkpoint',prompt:item.checkPrompt,answer:item.answer,explanation:item.explanation}))},
    {id:'principles',title:'Rules and essential formulas',objectiveIds:[],blocks:content.rules.flatMap((rule,i):LessonBlock[]=>[
      {id:`rule-${i}-meaning`,type:'paragraph',text:`${rule.title}: ${rule.meaning}${rule.condition ? ` Condition: ${rule.condition}`:''}${rule.commonError ? ` Common error: ${rule.commonError}`:''}`},
      ...(rule.formula ? [{id:`rule-${i}-formula`,type:'formula' as const,latex:rule.formula}]:[]),
    ])},
    {id:'examples',title:'Worked examples',objectiveIds:[],blocks:content.workedExamples.map((ex,i):LessonBlock=>({id:`example-${i}`,type:'worked-example',...ex}))},
    {id:'errors',title:'Common mistakes',objectiveIds:[],blocks:content.misconceptions.map((item):LessonBlock=>({id:item.id,type:'note',text:`${item.label}. ${item.symptom} Correction: ${item.correction} Check: ${item.quickCheck}`}))},
    {id:'applications',title:'ECE applications',objectiveIds:[],blocks:content.eceBridge.map((item,i):LessonBlock=>({id:`bridge-${i}`,type:'paragraph',text:`${item.title}. ${item.description}${item.formula ? ` Formula: ${item.formula}`:''}`}))},
    {id:'references',title:'Reference guide',objectiveIds:[],blocks:content.sources.map((item,i):LessonBlock=>({id:`source-${i}`,type:'note',text:`${item.book} — ${item.section}, ${item.locator} (${item.verificationStatus === 'verified-section-pages' ? 'section/pages verified':'provisional locator'}). ${item.use}`}))},
  ].filter(s=>s.blocks.length);
  const chapter = graphChapters[content.canonicalTopicId] ?? inequalityChapters[content.canonicalTopicId] ?? systemsChapters[content.canonicalTopicId] ?? complexChapters[content.canonicalTopicId] ?? matrixChapters[content.canonicalTopicId] ?? partialFractionChapters[content.canonicalTopicId] ?? sequenceChapters[content.canonicalTopicId] ?? binomialChapters[content.canonicalTopicId] ?? modelingChapters[content.canonicalTopicId] ?? exponentialLogChapters[content.canonicalTopicId] ?? polynomialChapters[content.canonicalTopicId] ?? factoringChapters[content.canonicalTopicId] ?? polynomialOperationsChapters[content.canonicalTopicId] ?? rationalRadicalChapters[content.canonicalTopicId] ?? exponentRadicalChapters[content.canonicalTopicId] ?? rationalExpressionChapters[content.canonicalTopicId] ?? linearEquationChapters[content.canonicalTopicId] ?? realNumberChapters[content.canonicalTopicId] ?? signedNumberChapters[content.canonicalTopicId] ?? orderOfOperationsChapters[content.canonicalTopicId] ?? algebraicExpressionChapters[content.canonicalTopicId] ?? ratioProportionChapters[content.canonicalTopicId]
    ?? scientificNotationChapters[content.canonicalTopicId];
  if (chapter) {
    // Keep the original reference sections addressable for existing reader records.
    sections.splice(2, 0, ...chapter);
    return { id: content.canonicalTopicId, title: content.title, summary: content.shortDescription,
      status: 'draft', contentVersion: 2, sections };
  }
  return {id:content.canonicalTopicId,title:content.title,summary:content.shortDescription,status:'summary',contentVersion:1,sections};
}
