import { TRIGONOMETRY_PILOT_LESSONS } from './trigonometryPilot';
import { TRIGONOMETRY_FOUNDATIONS_LESSONS } from './trigonometryFoundations';
import { TRIGONOMETRY_FOUNDATION_COMPLETION_LESSONS } from './trigonometryFoundationCompletion';
import { TRIGONOMETRY_FUNDAMENTAL_IDENTITIES_LESSONS } from './trigonometryFundamentalIdentities';
import { TRIGONOMETRY_ADVANCED_IDENTITIES_LESSONS } from './trigonometryAdvancedIdentities';
import { TRIGONOMETRY_INVERSE_FUNCTIONS_LESSONS } from './trigonometryInverseFunctions';
import { TRIGONOMETRY_EQUATIONS_LESSONS } from './trigonometryEquations';
import { TRIGONOMETRY_OBLIQUE_TRIANGLES_LESSONS } from './trigonometryObliqueTriangles';
import { TRIGONOMETRY_VECTORS_LESSONS } from './trigonometryVectors';
import { TRIGONOMETRY_COMPLEX_POLAR_LESSONS } from './trigonometryComplexPolar';
import { TRIGONOMETRY_POLAR_PARAMETRIC_LESSONS } from './trigonometryPolarParametric';
import { TRIGONOMETRY_WAVES_PHASE_LESSONS } from './trigonometryWavesPhase';
import { TRIGONOMETRY_ADVANCED_ENRICHMENT_LESSONS } from './trigonometryAdvancedEnrichment';
import type { LearnLesson } from '../../domain/learn/lessonTypes';
import { TRIGONOMETRY_FORMULA_NOTES } from './trigonometryFormulaNotes';

const lessons: Record<string, LearnLesson> = {
  ...TRIGONOMETRY_PILOT_LESSONS,
  ...TRIGONOMETRY_FOUNDATIONS_LESSONS,
  ...TRIGONOMETRY_FOUNDATION_COMPLETION_LESSONS,
  ...TRIGONOMETRY_FUNDAMENTAL_IDENTITIES_LESSONS,
  ...TRIGONOMETRY_ADVANCED_IDENTITIES_LESSONS,
  ...TRIGONOMETRY_INVERSE_FUNCTIONS_LESSONS,
  ...TRIGONOMETRY_EQUATIONS_LESSONS,
  ...TRIGONOMETRY_OBLIQUE_TRIANGLES_LESSONS,
  ...TRIGONOMETRY_VECTORS_LESSONS,
  ...TRIGONOMETRY_COMPLEX_POLAR_LESSONS,
  ...TRIGONOMETRY_POLAR_PARAMETRIC_LESSONS,
  ...TRIGONOMETRY_WAVES_PHASE_LESSONS,
  ...TRIGONOMETRY_ADVANCED_ENRICHMENT_LESSONS,
};

export const TRIGONOMETRY_CONNECTED_LESSONS = Object.fromEntries(Object.entries(lessons).map(([id, lesson]) => {
  const notes = TRIGONOMETRY_FORMULA_NOTES[id];
  if (!notes) return [id, lesson];
  let formulaIndex = 0;
  return [id, {
    ...lesson,
    sections: lesson.sections.map(section => ({
      ...section,
      blocks: section.blocks.map(block => block.type === 'formula'
        ? { ...block, variableNote: notes[formulaIndex++] }
        : block),
    })),
  }];
}));
