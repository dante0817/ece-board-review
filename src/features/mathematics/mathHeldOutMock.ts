import { HELD_OUT_REVISION, MATH_TOS_HELD_OUT_MOCK_ID, verifyHeldOutForm } from '../../domain/exam/mathTosPracticePolicy';
import { assembleMathTosForm, type ReviewedMathQuestion } from './coreMathPractice';
import heldOutQuestions from './mathHeldOutMock.json';

// Loaded by the dedicated preset and its question review.
export function buildHeldOutMathMock() {
  return verifyHeldOutForm(
    assembleMathTosForm(heldOutQuestions as ReviewedMathQuestion[], true), MATH_TOS_HELD_OUT_MOCK_ID, HELD_OUT_REVISION,
  );
}
