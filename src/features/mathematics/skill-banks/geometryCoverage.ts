import plane from '../../plane-geometry/planeLessons.json';
import solid from '../../../data/geometry/solidMensurationLessons.json';
import analytic from '../../analytic-geometry/analyticLessons.json';
import { item, type ModuleSkillBank, type SkillFamily } from './types';

type QuestionParts = Parameters<typeof item>;

const lessons = new Map([...plane, ...solid, ...analytic].map(lesson => [lesson.topic_id, lesson]));

export function geometryLesson(num: number, ...families: ModuleSkillBank['families']): ModuleSkillBank {
  const lessonId = 'GEO-' + String(num).padStart(3, '0');
  const lesson = lessons.get(lessonId);
  if (!lesson) throw new Error('Unknown Geometry lesson: ' + lessonId);
  const unit = lesson.unit_id;
  const track = unit.startsWith('PG-') ? 'plane-geometry' : unit.startsWith('SM-') ? 'solid-mensuration' : 'analytic-geometry';
  return { lessonId, track, unit, name: lesson.title, families };
}

export function exercise(id: string, write: (n: number) => QuestionParts, recheck?: QuestionParts,
  [first, second]: [number, number] = [11, 13],
): SkillFamily {
  return { id, variants: [item(...write(first)), item(...(recheck ?? write(second)))] };
}
