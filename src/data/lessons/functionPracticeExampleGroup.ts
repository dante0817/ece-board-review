import type { LessonBlock, WorkedExampleBlock } from '../../domain/learn/lessonTypes';
import { PRACTICE_CATALOG } from '../../domain/practice/catalog';
import { ALGEBRA_REFERENCE_CONTENT } from '../algebraReferenceContent';

export type FunctionPracticeExample = Omit<WorkedExampleBlock, 'id' | 'type' | 'problem' | 'choices' | 'practiceQuestionId'> & {
  question: number | string;
  showChoices?: boolean;
};

const questionPrefixes = {
  'top-functions': 'q-func-',
  'top-inverse-functions': 'q-inv-',
  'top-rational-functions': 'q-rfun-',
  'top-polynomial-functions': 'q-pfun-',
  'top-polynomial-eq': 'q-poly-',
  'top-factoring': 'q-fac-',
  'top-alg-fractions': 'q-rat-',
} as const;

export function buildFunctionPracticeGroup(
  topicId: keyof typeof questionPrefixes,
  section: string,
  solutions: FunctionPracticeExample[],
): Extract<LessonBlock, { type: 'worked-example-group' }> {
  const bank = ALGEBRA_REFERENCE_CONTENT[topicId].practiceQuestions;
  const examples = solutions.flatMap(({ question: questionRef, showChoices, ...solution }): WorkedExampleBlock[] => {
    const questionId = typeof questionRef === 'number' ? questionPrefixes[topicId] + questionRef : questionRef;
    const question = typeof questionRef === 'number'
      ? bank.find(item => item.id === questionId)
      : PRACTICE_CATALOG.find(item => item.topicId === topicId && item.legacyId === questionId);
    if (!question) return [];
    return [{
      ...solution,
      id: `practice-${questionId}`,
      type: 'worked-example',
      practiceQuestionId: questionId,
      problem: question.prompt,
      choices: showChoices ? question.options.map(option => typeof option === 'string' ? option : option.text) : undefined,
    }];
  });
  return { id: `${section}-practice-examples`, type: 'worked-example-group', examples };
}
