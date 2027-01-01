import type { LearnLesson, WorkedExampleBlock } from '../../domain/learn/lessonTypes';
import type { MathPracticeTrack, MathStudyTrack } from './mathStudyTracks';
import { isModulePracticePrompt } from './mathModulePractice';

export async function getMathStudyLesson(track: MathPracticeTrack, topicId: string): Promise<LearnLesson | undefined> {
  switch (track) {
    case 'trigonometry':
      return (await import('../../data/lessons/trigonometryLessons')).TRIGONOMETRY_CONNECTED_LESSONS[topicId];
    case 'plane-geometry':
      return (await import('../plane-geometry/planeGeometryContent')).PLANE_READER_LESSONS[topicId];
    case 'solid-mensuration':
      return (await import('../solid-mensuration/solidMensurationContent')).SOLID_READER_LESSONS[topicId];
    case 'analytic-geometry':
      return (await import('../analytic-geometry/analyticGeometryContent')).ANALYTIC_READER_LESSONS[topicId];
    case 'probability-statistics':
      return (await import('../probability-statistics/psContent')).PS_READER_LESSONS[topicId];
    case 'differential-calculus':
    case 'integral-calculus':
      return (await import('../calculus/calculusContent')).calculusReaderLesson(topicId);
    case 'differential-equations':
      return (await import('../differential-equations/deContent')).DE_AUTHORED_LESSONS[topicId];
    case 'advanced-engineering-math':
      return (await import('../advanced-engineering-math/aemContent')).AEM_AUTHORED_LESSONS[topicId];
    default:
      return (await import('../shared-math/sharedMathContent')).SHARED_MATH_LESSONS.find(entry=>entry.lesson.id===topicId)?.lesson;
  }
}

export async function getMathPracticeExamples(track: MathStudyTrack, topicId: string): Promise<WorkedExampleBlock[]> {
  const lesson=await getMathStudyLesson(track,topicId);
  return lesson?.sections.flatMap(section=>section.blocks.flatMap(block=>
    block.type==='worked-example' ? [block] : block.type==='worked-example-group' ? block.examples : [],
  )) ?? [];
}

export async function getRelatedMathPracticeExamples(track: MathStudyTrack, topicId: string): Promise<WorkedExampleBlock[]> {
  const examples = await getMathPracticeExamples(track,topicId);
  return examples.filter(example=>!isModulePracticePrompt(topicId,example.problem));
}
