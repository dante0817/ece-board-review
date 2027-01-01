import type { LearnLesson } from '../../domain/learn/lessonTypes';
import type { MathPracticeTrack } from './mathStudyTracks';

export function mathFormulaCards(track:MathPracticeTrack,entry:{id:string;title:string},lesson?:LearnLesson){
  return lesson?.sections.flatMap(section=>section.blocks.flatMap(block=>block.type==='formula'?[{
    id:[track,entry.id,section.id,block.id].join(':'),topic:entry.title,
    title:block.description??section.title,formula:block.latex,lessonId:entry.id,
    conditions:block.conditions, variables:block.variables, variableNote:block.variableNote, plainText:block.plainText,
  }]:[]))??[];
}
