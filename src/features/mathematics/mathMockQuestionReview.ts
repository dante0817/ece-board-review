import type { MathMockReviewChoice } from '../../domain/exam/mathMockItemAnalysis';
import { HELD_OUT_FORM_2_REVISION, ORIGINAL_FORM_2_REVISION } from '../../domain/exam/mathTosPracticePolicy';
import { loadMathMockRevision } from './mathMockRevisionLoader';

interface ReviewQuestion {
  prompt: string;
  choices: MathMockReviewChoice[];
  explanation: string;
}

const optionIds = ['A', 'B', 'C', 'D'] as const;

export async function loadMathMockReviewQuestion(revision: string, questionId: string): Promise<ReviewQuestion | null> {
  if (revision === ORIGINAL_FORM_2_REVISION) {
    if (!/^math-mock-holdout-b-[0-9]{3}$/.test(questionId)) return null;
    const { default: archived } = await import('./mathHeldOutMockForm2Retired.json');
    const old = archived[questionId as keyof typeof archived];
    if (old) return {
      prompt: old.prompt,
      choices: old.options.map(text => ({ text, correct: text === old.correct })),
      explanation: old.explanation,
    };
  }
  const form = await loadMathMockRevision(revision === ORIGINAL_FORM_2_REVISION ? HELD_OUT_FORM_2_REVISION : revision);
  const question = form.find(item => item.id === questionId);
  if (!question) return null;
  return {
    prompt: question.question,
    choices: question.options.map((option, index) => ({
      id: optionIds[index], text: option.text, correct: option.id === question.correctOptionId,
    })),
    explanation: question.explanation,
  };
}
