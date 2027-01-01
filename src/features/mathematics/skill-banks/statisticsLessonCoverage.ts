import lessons from '../../probability-statistics/psLessons.json';
import { family, item, type ModuleSkillBank } from './types';

const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));

export function check(lessonId: string, ...families: ModuleSkillBank['families']): ModuleSkillBank {
  const lesson = byId.get(lessonId);
  if (!lesson) throw new Error('Unknown Probability & Statistics lesson ' + lessonId);
  return { track: 'probability-statistics', lessonId, unit: lesson.moduleId, name: lesson.title, families };
}

export function example(id: string, write: (n: number) => Parameters<typeof item>,
  [first, second]: [number, number] = [11, 13],
) {
  return family(id, n => item(...write(n)), [first], [second]);
}
