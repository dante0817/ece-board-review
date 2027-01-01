import { CALCULUS_LESSONS } from '../../calculus/calculusContent';
import { item, type ModuleSkillBank, type SkillFamily } from './types';

type QuestionParts = Parameters<typeof item>;
const lessonsById = new Map(CALCULUS_LESSONS.map(lesson => [lesson.id, lesson]));

export function exercise(id: string, write: (n: number) => QuestionParts, recheck?: QuestionParts,
  [first, second]: [number, number] = [2, 3],
): SkillFamily {
  return { id, variants: [item(...write(first)), item(...(recheck ?? write(second)))] };
}

export function check(lessonId: string, ...families: ModuleSkillBank['families']): ModuleSkillBank {
  const lesson = lessonsById.get(lessonId);
  if (!lesson) throw new Error('Unknown Calculus lesson: ' + lessonId);
  const track = lesson.moduleId.startsWith('DC') ? 'differential-calculus' : 'integral-calculus';
  return { track, lessonId, unit: lesson.moduleId, name: lesson.title, families };
}
