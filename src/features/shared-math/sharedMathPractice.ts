import type { SharedMathCompetency, SharedMathLevel } from './sharedMathBlueprint';
import questionsJson from './sharedMathQuestions.json';

export type SharedMathSet = 'A' | 'B';

export interface SharedMathQuestion {
  id: string;
  set: SharedMathSet;
  competency: SharedMathCompetency;
  level: SharedMathLevel;
  prompt: string;
  options: string[];
  correctIndex: number;
  work: string[];
  status: 'draft';
  scoredEligible: false;
}

export const SHARED_MATH_QUESTIONS = questionsJson as SharedMathQuestion[];
