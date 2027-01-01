import type { LearnLesson, LessonBlock } from '../../domain/learn/lessonTypes';
import { SHARED_MATH_BLUEPRINT, type SharedMathCompetency } from './sharedMathBlueprint';
import lessonsJson from './sharedMathLessons.json';
import { SHARED_MATH_FORMULA_VARIABLES } from './sharedMathFormulaVariables';

type WorkedExample = Omit<Extract<LessonBlock, { type: 'worked-example' }>, 'id' | 'type'>;

export interface SharedMathLessonSpec {
  id: string;
  competency: SharedMathCompetency;
  summary: string;
  concepts: string[];
  formulas: { latex: string; description: string }[];
  caution: string;
  examples: WorkedExample[];
}

export const SHARED_MATH_LESSON_SPECS = lessonsJson as SharedMathLessonSpec[];
export const sharedMathTrackingId = (id: string) => `chapter-top-${id}`;

export const SHARED_MATH_LESSONS = SHARED_MATH_LESSON_SPECS.map(spec => {
  const competency = SHARED_MATH_BLUEPRINT.find(row => row.id === spec.competency)!;
  const { id } = spec;
  const lesson: LearnLesson = {
    id,
    title: competency.title,
    summary: spec.summary,
    contentVersion: 1,
    status: 'draft',
    sections: [
      {
        id: `${id}-concepts`,
        title: 'Concepts and formulas',
        objectiveIds: [competency.id],
        blocks: [
          ...spec.concepts.map((text, i) => ({ id: `${id}-concept-${i + 1}`, type: 'paragraph' as const, text })),
          ...spec.formulas.map((formula, i) => {
            const formulaId = `${id}-formula-${i + 1}`;
            return { id: formulaId, type: 'formula' as const, ...formula, conditions: spec.caution,
              variableNote: SHARED_MATH_FORMULA_VARIABLES[formulaId] };
          }),
          { id: `${id}-conditions`, type: 'note', text: spec.caution },
        ],
      },
      {
        id: `${id}-examples`,
        title: 'Worked examples',
        objectiveIds: [competency.id],
        blocks: spec.examples.map((example, i) => ({ id: `${id}-example-${i + 1}`, type: 'worked-example', ...example })),
      },
    ],
  };
  return { competency, lesson };
});
