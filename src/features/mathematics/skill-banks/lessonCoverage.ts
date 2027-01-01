import type { MathStudyTrack } from '../mathStudyTracks';
import { family, item, type ModuleSkillBank } from './types';

export function lessonCoverage(track: MathStudyTrack, lessons: readonly { id: string; moduleId: string; title: string }[]) {
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  return (lessonId: string, ...families: ModuleSkillBank['families']): ModuleSkillBank => {
    const lesson = byId.get(lessonId);
    if (!lesson) throw new Error('Unknown lesson ' + lessonId);
    return { track, lessonId, unit: lesson.moduleId, name: lesson.title, families };
  };
}

export const example = (id: string, write: (n: number) => Parameters<typeof item>) =>
  family(id, n => item(...write(n)), [3], [5]);
