import { OFFICIAL_TOS_SOURCE } from '../../data/officialTos';

export const SHARED_MATH_SOURCE = OFFICIAL_TOS_SOURCE;

export const SHARED_MATH_TRACKS = {
  'electromagnetic-math': { title: 'Electromagnetic Mathematics', items: 9, courseId: 'math-electromagnetics' },
  'signal-processing-math': { title: 'Signal Processing Mathematics', items: 8, courseId: 'math-signals' },
  'control-systems-math': { title: 'Control Systems Mathematics', items: 8, courseId: 'math-control' },
} as const;

export type SharedMathTrack = keyof typeof SHARED_MATH_TRACKS;
export const SHARED_MATH_LEVELS = ['knowledge', 'comprehension', 'application', 'analysis'] as const;
export type SharedMathLevel = typeof SHARED_MATH_LEVELS[number];

// Annex A, Mathematics, pp. 2–3. Blank cells in these rows carry zero items.
export const SHARED_MATH_BLUEPRINT = [
  { id: '6.1', track: 'electromagnetic-math', title: 'Vector analysis', page: 2, knowledge: 1, comprehension: 0, application: 0, analysis: 2 },
  { id: '6.2', track: 'electromagnetic-math', title: 'Directional derivatives, gradient, divergence and curl', page: 2, knowledge: 1, comprehension: 0, application: 0, analysis: 2 },
  { id: '6.3', track: 'electromagnetic-math', title: 'Vector integral theorems', page: 2, knowledge: 1, comprehension: 1, application: 0, analysis: 1 },
  { id: '7.1', track: 'signal-processing-math', title: 'Z-transforms', page: 2, knowledge: 0, comprehension: 1, application: 0, analysis: 1 },
  { id: '7.2', track: 'signal-processing-math', title: 'Convolution', page: 2, knowledge: 1, comprehension: 1, application: 0, analysis: 1 },
  { id: '7.3', track: 'signal-processing-math', title: 'Correlation', page: 2, knowledge: 1, comprehension: 1, application: 0, analysis: 1 },
  { id: '8.1', track: 'control-systems-math', title: 'Poles and zeros', page: 2, knowledge: 0, comprehension: 1, application: 0, analysis: 1 },
  { id: '8.2', track: 'control-systems-math', title: 'Transient response', page: 3, knowledge: 0, comprehension: 1, application: 0, analysis: 2 },
  { id: '8.3', track: 'control-systems-math', title: 'Block diagrams and signal-flow graphs', page: 3, knowledge: 0, comprehension: 1, application: 0, analysis: 2 },
] as const satisfies readonly ({ id: string; track: SharedMathTrack; title: string; page: number } & Record<SharedMathLevel, number>)[];

export type SharedMathCompetency = typeof SHARED_MATH_BLUEPRINT[number]['id'];

export function isSharedMathTrack(screen: string): screen is SharedMathTrack {
  return Object.hasOwn(SHARED_MATH_TRACKS, screen);
}
