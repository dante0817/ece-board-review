import { HELD_OUT_FORM_2_REVISION, MATH_TOS_HELD_OUT_FORM_2_ID, verifyHeldOutForm } from '../../domain/exam/mathTosPracticePolicy';
import { assembleMathTosForm, type ReviewedMathQuestion } from './coreMathPractice';
import heldOutQuestions from './mathHeldOutMockForm2.json';

export function buildHeldOutMathMockForm2() {
  return verifyHeldOutForm(
    assembleMathTosForm(heldOutQuestions as ReviewedMathQuestion[], true),
    MATH_TOS_HELD_OUT_FORM_2_ID,
    HELD_OUT_FORM_2_REVISION,
  );
}
