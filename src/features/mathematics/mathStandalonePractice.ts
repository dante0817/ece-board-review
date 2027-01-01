import { MOCK_EXAM_QUESTIONS } from '../../data/mockExamQuestions';
import { canSaveTimedPractice } from '../../domain/exam/mathTosPracticePolicy';
import { mathTimedExamScopes } from './mathExamCenterLaunch';
import { CALCULUS_TIMED_PRACTICE, CALCULUS_TIMED_PRACTICE_SET_2 } from '../calculus/calculusTimedPractice';
import { PLANE_TIMED_FORMS } from '../plane-geometry/planeTimedPractice';
import { SOLID_TIMED_FORMS } from '../solid-mensuration/solidTimedPractice';
import { ANALYTIC_TIMED_FORMS } from '../analytic-geometry/analyticTimedPractice';
import { PS_TIMED_FORMS } from '../probability-statistics/psTimedPractice';
import { DE_TIMED_FORMS } from '../differential-equations/deTimedPractice';
import { AEM_TIMED_FORMS } from '../advanced-engineering-math/aemTimedPractice';
import { EM_TIMED_FORMS } from '../shared-math/electromagneticStudyCoverage';
import { SP_TIMED_FORMS } from '../shared-math/signalProcessingStudyCoverage';
import { CS_TIMED_FORMS } from '../shared-math/controlSystemsStudyCoverage';
import { TRIG_TIMED_FORMS } from '../trigonometry/trigTimedPractice';

const authoredForms = new Map([
  [mathTimedExamScopes.trigonometry, TRIG_TIMED_FORMS],
  [mathTimedExamScopes['plane-geometry'], PLANE_TIMED_FORMS],
  [mathTimedExamScopes['solid-mensuration'], SOLID_TIMED_FORMS],
  [mathTimedExamScopes['analytic-geometry'], ANALYTIC_TIMED_FORMS],
  [mathTimedExamScopes['probability-statistics'], PS_TIMED_FORMS],
  [mathTimedExamScopes['differential-equations'], DE_TIMED_FORMS],
  [mathTimedExamScopes['advanced-engineering-math'], AEM_TIMED_FORMS],
  [mathTimedExamScopes['electromagnetic-math'], EM_TIMED_FORMS],
  [mathTimedExamScopes['signal-processing-math'], SP_TIMED_FORMS],
  [mathTimedExamScopes['control-systems-math'], CS_TIMED_FORMS],
]);

export function standaloneMathPracticeSets(subjectId: string) {
  const forms = authoredForms.get(subjectId);
  if (forms) return forms.map(set => ({
    ...set, questions: set.questions.filter(question => canSaveTimedPractice(subjectId, [question])),
  }));
  const track = subjectId === mathTimedExamScopes['differential-calculus'] ? 'differential-calculus'
    : subjectId === mathTimedExamScopes['integral-calculus'] ? 'integral-calculus' : undefined;
  if (!track) return [];
  const { legacy, items } = CALCULUS_TIMED_PRACTICE[track];
  const legacyQuestion = MOCK_EXAM_QUESTIONS.find(question => question.id === legacy.id && question.subjectId === 'subj-math-calc');
  return [
    { id: 'set-1', title: 'Set 1', questions: [...(legacyQuestion ? [legacyQuestion] : []), ...items.map(item => item.question)] },
    { id: 'set-2', title: 'Set 2', questions: CALCULUS_TIMED_PRACTICE_SET_2[track].map(item => item.question) },
  ].map(set => ({ ...set, questions: set.questions.filter(question => canSaveTimedPractice(subjectId, [question])) }));
}

export function standaloneMathPracticePool(subjectId: string) {
  return standaloneMathPracticeSets(subjectId).flatMap(set => set.questions);
}
