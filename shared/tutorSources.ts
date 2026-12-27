import type { LearnLesson } from '../src/domain/learn/lessonTypes';
import { ALGEBRA_REFERENCE_CONTENT } from '../src/data/algebraReferenceContent';
import { FIELD_AXIOMS, SYNTAX_TREE_PROBLEMS } from '../src/data/orderOfOperationsData';
import { QUICK_SHEET_FORMULAS } from '../src/data/formulaQuickSheetData';
import { FORMULA_FLASHCARDS } from '../src/data/formulaFlashcardData';
import { CALCULUS_LESSONS, calculusReaderLesson } from '../src/features/calculus/calculusContent';
import { DE_AUTHORED_LESSONS } from '../src/features/differential-equations/deContent';
import { AEM_AUTHORED_LESSONS } from '../src/features/advanced-engineering-math/aemContent';
import { PS_READER_LESSONS } from '../src/features/probability-statistics/psContent';
import { PLANE_READER_LESSONS, PLANE_FORMULAS } from '../src/features/plane-geometry/planeGeometryContent';
import { ANALYTIC_READER_LESSONS, ANALYTIC_FORMULAS } from '../src/features/analytic-geometry/analyticGeometryContent';
import { SOLID_READER_LESSONS, SOLID_FORMULAS } from '../src/features/solid-mensuration/solidMensurationContent';
import { TRIGONOMETRY_PILOT_LESSONS } from '../src/data/lessons/trigonometryPilot';
import { TRIGONOMETRY_FOUNDATIONS_LESSONS } from '../src/data/lessons/trigonometryFoundations';
import { TRIGONOMETRY_FOUNDATION_COMPLETION_LESSONS } from '../src/data/lessons/trigonometryFoundationCompletion';
import { TRIGONOMETRY_FUNDAMENTAL_IDENTITIES_LESSONS } from '../src/data/lessons/trigonometryFundamentalIdentities';
import { TRIGONOMETRY_ADVANCED_IDENTITIES_LESSONS } from '../src/data/lessons/trigonometryAdvancedIdentities';
import { TRIGONOMETRY_INVERSE_FUNCTIONS_LESSONS } from '../src/data/lessons/trigonometryInverseFunctions';
import { TRIGONOMETRY_EQUATIONS_LESSONS } from '../src/data/lessons/trigonometryEquations';
import { TRIGONOMETRY_OBLIQUE_TRIANGLES_LESSONS } from '../src/data/lessons/trigonometryObliqueTriangles';
import { TRIGONOMETRY_VECTORS_LESSONS } from '../src/data/lessons/trigonometryVectors';
import { TRIGONOMETRY_COMPLEX_POLAR_LESSONS } from '../src/data/lessons/trigonometryComplexPolar';
import { TRIGONOMETRY_POLAR_PARAMETRIC_LESSONS } from '../src/data/lessons/trigonometryPolarParametric';
import { TRIGONOMETRY_WAVES_PHASE_LESSONS } from '../src/data/lessons/trigonometryWavesPhase';
import { TRIGONOMETRY_ADVANCED_ENRICHMENT_LESSONS } from '../src/data/lessons/trigonometryAdvancedEnrichment';

const trigLessons = {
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

export interface StudyEntry {
  title: string;
  source: string;
  concept?: string;
  formulas?: string[];
  condition?: string;
  trap?: string;
  example?: { problem: string; steps: string[]; check: string };
  aliases?: string[];
}

// Only the study reader's teaching blocks are eligible. Never index exam questions,
// answer keys, learner history or flashcard distractors.
function fromReader(subject: string, lesson: LearnLesson): StudyEntry {
  const blocks = lesson.sections.flatMap(section => section.blocks);
  const definition = blocks.find(block => block.type === 'definition');
  const notes = blocks.flatMap(block => block.type === 'note' ? [{ id: block.id, text: block.text }] : []);
  const condition = notes.find(block => !/reference|research locator|editorial draft/i.test(block.text));
  const trap = notes.find(block => block.id.includes('pitfall'));
  const formulas = blocks.filter(block => block.type === 'formula').map(block => block.latex);
  if (lesson.title === 'Sample variance and standard deviation') formulas.push('s=\\sqrt{s^2}');
  return {
    title: lesson.title,
    source: subject + ' · ' + lesson.title,
    concept: definition && 'text' in definition ? definition.text : lesson.summary,
    formulas,
    condition: condition?.text,
    trap: trap?.text,
    example: blocks.find(block => block.type === 'worked-example'),
  };
}

function geometry(subject: string, lessons: Record<string, LearnLesson>,
                  formulas: { name: string; latex: string; conditions: string; topic_id?: string; topic_ids?: string }[]) {
  const entries = Object.fromEntries(Object.entries(lessons).map(([id, lesson]) => [id, fromReader(subject, lesson)]));
  // A lesson can have several equations. Each named formula gets its own match.
  const named = formulas.map(f => {
    const id = (f.topic_id ?? f.topic_ids!).split(',')[0].trim();
    const lesson = entries[id];
    return {
      title: f.name, source: lesson.source, concept: lesson.concept,
      formulas: [f.latex], condition: f.conditions,
      example: lesson.formulas?.length === 1 ? lesson.example : undefined,
    };
  });
  return [...named, ...Object.values(entries)];
}

const precedence = SYNTAX_TREE_PROBLEMS[0];

export const studyEntries: StudyEntry[] = [
  ...FIELD_AXIOMS.map(a => ({
    title: a.name, source: 'Algebra · Order of Operations', concept: a.definition,
    formulas: [a.additionForm, a.multiplicationForm].filter(form => form !== 'N/A'),
    trap: a.counterexampleOrTrap,
  })),
  {
    title: 'Order of operations', aliases: ['PEMDAS', 'BODMAS'], source: 'Algebra · Order of Operations',
    concept: 'Start inside grouping symbols, then evaluate exponents. Multiply and divide from left to right, then add and subtract from left to right.',
    formulas: [precedence.initialExpression],
    example: { problem: 'Evaluate $' + precedence.initialExpression + '$.',
      steps: precedence.steps.map(step => step.explanation), check: 'Result: $' + precedence.finalAnswer + '$.' },
  },
  // Special cases of the sector and composite-area lessons.
  {
    title: 'Area and circumference of a circle', source: 'Plane Geometry · Circle sectors and circular segments',
    concept: 'A full circle is a 360° sector. Use the radius r, half the diameter. Area uses square units and circumference uses linear units.',
    formulas: ['A=\\pi r^2,\\quad C=2\\pi r'],
    example: { problem: 'Find the area and circumference for a radius of 3 cm.',
      steps: ['Area is $\\pi(3)^2=9\\pi$ cm².', 'Circumference is $2\\pi(3)=6\\pi$ cm.'], check: 'The diameter is 6 cm, so the circumference is also $\\pi$ times 6 cm.' },
  },
  {
    title: 'Area and perimeter of a rectangle', source: 'Plane Geometry · Composite plane figures and removed regions',
    concept: 'Multiply length by width for area. Add the four side lengths for perimeter.',
    formulas: ['A=lw,\\quad P=2(l+w)'],
  },
  {
    title: 'Area and perimeter of a square', source: 'Plane Geometry · Rectangles, squares, rhombi, and kites',
    concept: 'A square has four equal sides of length s. Its area is the product of two adjacent sides.',
    formulas: ['A=s^2,\\quad P=4s'],
  },
  ...QUICK_SHEET_FORMULAS.map(f => ({
    title: f.name, source: 'Formula Quick Sheet · ' + f.categoryLabel,
    formulas: [f.latex], condition: f.conditionsOrNotes, trap: f.eceApplicationOrTrap,
  })),
  ...FORMULA_FLASHCARDS.map(f => ({
    title: f.name, source: 'Formula Flashcards · ' + f.subjectName,
    formulas: [f.latex], condition: f.conditionsOrNotes, trap: f.boardTrap,
    concept: f.components.map(c => '$' + c.symbol + '$ — ' + c.name).join(', '),
  })),
  ...Object.values(ALGEBRA_REFERENCE_CONTENT).flatMap(topic => topic.rules.map((rule, index) => ({
    title: rule.title, source: 'Algebra · ' + topic.title,
    aliases: index === 0 ? [topic.title] : [],
    concept: rule.meaning, formulas: rule.formula ? [rule.formula] : [],
    condition: rule.condition, trap: rule.commonError,
    example: index === 0 || rule.title === 'Binomial Theorem' || rule.title === 'Matrix multiplication compatibility'
      ? topic.workedExamples[0] : undefined,
  }))),
  ...Object.values(trigLessons).map(l => fromReader('Trigonometry', l)),
  ...CALCULUS_LESSONS.map(l => fromReader(l.moduleId.startsWith('DC') ? 'Differential Calculus' : 'Integral Calculus', calculusReaderLesson(l.id)!)),
  ...Object.values(DE_AUTHORED_LESSONS).map(l => fromReader('Differential Equations', l)),
  ...Object.values(AEM_AUTHORED_LESSONS).map(l => fromReader('Advanced Engineering Mathematics', l)),
  ...Object.values(PS_READER_LESSONS).map(l => fromReader('Probability & Statistics', l)),
  ...geometry('Plane Geometry', PLANE_READER_LESSONS, PLANE_FORMULAS),
  ...geometry('Analytic Geometry', ANALYTIC_READER_LESSONS, ANALYTIC_FORMULAS),
  ...geometry('Solid Mensuration', SOLID_READER_LESSONS, SOLID_FORMULAS),
];
