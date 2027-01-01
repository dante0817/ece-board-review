import type { MathStudyTrack } from '../mathStudyTracks';

export interface SkillQuestionDraft {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SkillFamily {
  id: string;
  variants: readonly [SkillQuestionDraft, SkillQuestionDraft];
}

export interface ModuleSkillBank {
  track: MathStudyTrack;
  unit: string;
  lessonId?: string;
  name: string;
  families: readonly [SkillFamily, SkillFamily, SkillFamily];
}

export function item(
  prompt: string,
  answer: string | number,
  distractors: readonly [string | number, string | number, string | number],
  explanation: string,
): SkillQuestionDraft {
  return { prompt, options: [answer,...distractors].map(value =>
    typeof value === 'number' ? String(Number(value.toPrecision(8))) : value), correctIndex: 0, explanation };
}

export function family<Params extends number[]>(
  id: string, write: (...params: Params) => SkillQuestionDraft, first: Params, second: Params,
): SkillFamily {
  return { id, variants: [write(...first),write(...second)] };
}

export function skill(
  track: MathStudyTrack, unit: string, name: string, ...families: ModuleSkillBank['families']
): ModuleSkillBank {
  return {track,unit,name,families};
}
