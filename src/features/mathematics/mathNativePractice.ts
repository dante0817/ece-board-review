import { acceptPracticeAnswer, loadPracticeStore, savePracticeStore, type Attempt } from '../../domain/practice/practiceStorage';
import { MATH_MODULE_PRACTICE } from './mathModulePractice';

export const MATH_NATIVE_PRACTICE_CHANGED = 'ece:math-native-practice-changed';
const questionsById = new Map(MATH_MODULE_PRACTICE.map(question => [question.legacyId, question]));

/** Contribute submitted answers from existing subject panels without changing their local navigation or resets. */
export function recordNativeMathAnswer(id: string, selected: number): boolean {
  const question = questionsById.get(id);
  const optionId = String(selected);
  if (!question?.options.some(option => option.id === optionId)) return false;
  try {
    const storage = window.localStorage;
    const previous = loadPracticeStore(storage);
    const attempt: Attempt = {
      questionKey: question.key, revision: question.revision, chosenOptionId: optionId,
      correct: optionId === question.correctOptionId, at: new Date().toISOString(),
      assisted: true, sessionId: 'native-' + question.key,
    };
    const { store } = acceptPracticeAnswer(previous, attempt);
    savePracticeStore(storage, { ...store, nativeAttempts: { ...store.nativeAttempts, [question.key]: attempt } });
    window.dispatchEvent(new Event(MATH_NATIVE_PRACTICE_CHANGED));
    return true;
  } catch {
    return false;
  }
}
