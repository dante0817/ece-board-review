import {
  getHeldOutRevision, HELD_OUT_FORM_2_REVISION, HELD_OUT_REVISION, MATH_MOCK_REVISIONS,
  verifyHeldOutForm,
} from '../../domain/exam/mathTosPracticePolicy';
import { assembleMathTosForm, type ReviewedMathQuestion } from './coreMathPractice';

export async function loadMathMockRevision(revision: string) {
  if (revision === HELD_OUT_REVISION) {
    return import('./mathHeldOutMock').then(module => module.buildHeldOutMathMock());
  }
  if (revision === HELD_OUT_FORM_2_REVISION) {
    return import('./mathHeldOutMockForm2').then(module => module.buildHeldOutMathMockForm2());
  }
  const entry = MATH_MOCK_REVISIONS.find(form => form.revision === revision);
  if (!entry) return [];
  const { default: banks } = await import('./mathMockReleasedBanks.json');
  const bank = (banks as Record<string, ReviewedMathQuestion[]>)[revision];
  return bank ? verifyHeldOutForm(assembleMathTosForm(bank, true), entry.scope, revision) : [];
}

export async function loadActiveMathMock(scope: string) {
  const revision = getHeldOutRevision(scope);
  return revision ? loadMathMockRevision(revision) : [];
}
