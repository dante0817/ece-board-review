import { studyTimedForms, type StudyTimedItem } from '../mathematics/studyTimedForms';

export type GeometryTrack = 'plane-geometry' | 'solid-mensuration' | 'analytic-geometry';
type GeometryItem = StudyTimedItem<number>;

export function geometryTimedForms(track: GeometryTrack, ...forms: [readonly GeometryItem[], readonly GeometryItem[]]) {
  return studyTimedForms(track, 'geometry', topic => 'GEO-' + String(topic).padStart(3, '0'), forms);
}
