export const MATH_STUDY_TRACKS = {
  'plane-geometry': 'Plane Geometry',
  'solid-mensuration': 'Solid Mensuration',
  'analytic-geometry': 'Analytic Geometry',
  'probability-statistics': 'Probability & Statistics',
  'differential-calculus': 'Differential Calculus',
  'integral-calculus': 'Integral Calculus',
  'differential-equations': 'Differential Equations',
  'advanced-engineering-math': 'Advanced Engineering Mathematics',
  'electromagnetic-math': 'Electromagnetic Mathematics',
  'signal-processing-math': 'Signal Processing Mathematics',
  'control-systems-math': 'Control Systems Mathematics',
} as const;

export type MathStudyTrack = keyof typeof MATH_STUDY_TRACKS;
export const MATH_PRACTICE_TRACKS = { trigonometry: 'Trigonometry', ...MATH_STUDY_TRACKS } as const;
export type MathPracticeTrack = keyof typeof MATH_PRACTICE_TRACKS;
export const PRACTICE_REQUESTED_DRILL_KEY = 'ece_practice_requested_drill_v1';
export const PRACTICE_REQUESTED_TRACK_KEY = 'ece_practice_requested_track_v1';
export const PRACTICE_REQUESTED_TOPIC_KEY = 'ece_practice_requested_topic_v1';
export const PRACTICE_REQUESTED_GROUP_KEY = 'ece_practice_requested_group_v1';
export const MATH_SKILL_CHECK_VERSION = 'math-module-skill-checks-v1';

export function clearMathPracticeRequest() {
  for (const key of [PRACTICE_REQUESTED_TRACK_KEY, PRACTICE_REQUESTED_TOPIC_KEY, PRACTICE_REQUESTED_GROUP_KEY, PRACTICE_REQUESTED_DRILL_KEY]) {
    try { sessionStorage.removeItem(key); } catch { /* The browser may also block cleanup. */ }
  }
}

export function requestAlgebraMixedDrill() {
  try {
    sessionStorage.setItem(PRACTICE_REQUESTED_DRILL_KEY, JSON.stringify({ track: 'algebra', purpose: 'mixed' }));
    sessionStorage.removeItem(PRACTICE_REQUESTED_TRACK_KEY);
    sessionStorage.removeItem(PRACTICE_REQUESTED_TOPIC_KEY);
    return true;
  } catch { return false; }
}

export function isMathStudyTrack(value: string): value is MathStudyTrack {
  return Object.hasOwn(MATH_STUDY_TRACKS, value);
}

export function isMathPracticeTrack(value: string): value is MathPracticeTrack {
  return Object.hasOwn(MATH_PRACTICE_TRACKS, value);
}

export function mathSkillCheckSubjectId(track: MathStudyTrack): string {
  return `math-skill-check:${track}`;
}

export function requestMathLessonDrill(track:MathPracticeTrack,purpose:'mistakes'|'review',groupId:string,lessonId?:string){
  try{
    sessionStorage.setItem(PRACTICE_REQUESTED_TRACK_KEY,track);
    sessionStorage.removeItem(PRACTICE_REQUESTED_TOPIC_KEY);
    sessionStorage.removeItem(PRACTICE_REQUESTED_GROUP_KEY);
    sessionStorage.setItem(PRACTICE_REQUESTED_DRILL_KEY,JSON.stringify({track,purpose,groupId,target:lessonId}));
    return true;
  } catch {
    clearMathPracticeRequest();
    return false;
  }
}
