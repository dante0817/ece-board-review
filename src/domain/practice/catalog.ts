/** Canonical, non-destructive adapters for existing Algebra practice banks.
 * Catalog labels describe *structure*, NOT independent editorial certification.
 */
import { ALGEBRA_REFERENCE_CONTENT } from '../../data/algebraReferenceContent';
import { LINEAR_PRACTICE_QUESTIONS } from '../../components/linear-equations/linearPracticeQuestionsData';
import { PRACTICE_QUESTIONS_BANK } from '../../components/rational-expressions/practiceQuestionsData';
import expandedQuadratics from '../../data/practice/quadraticExpansion.json';
import expandedAlgebraV1034 from '../../data/practice/algebraExpansionV1034.json';
import trigPriorRevisions from '../../data/practice/priorTrigRevisions.json';
import algebraPracticePriorRevisions from '../../data/practice/algebraPracticePriorRevisions.json';
import { TRIGONOMETRY_PILOT_QUESTIONS } from '../../data/practice/trigonometryPilot';
import { TRIGONOMETRY_FOUNDATIONS_QUESTIONS } from '../../data/practice/trigonometryFoundations';
import { TRIGONOMETRY_FOUNDATION_COMPLETION_QUESTIONS } from '../../data/practice/trigonometryFoundationCompletion';
import { TRIGONOMETRY_FUNDAMENTAL_IDENTITIES_QUESTIONS } from '../../data/practice/trigonometryFundamentalIdentities';
import { TRIGONOMETRY_ADVANCED_IDENTITIES_QUESTIONS } from '../../data/practice/trigonometryAdvancedIdentities';
import { TRIGONOMETRY_INVERSE_FUNCTIONS_QUESTIONS } from '../../data/practice/trigonometryInverseFunctions';
import { TRIGONOMETRY_EQUATIONS_QUESTIONS } from '../../data/practice/trigonometryEquations';
import { TRIGONOMETRY_OBLIQUE_TRIANGLES_QUESTIONS } from '../../data/practice/trigonometryObliqueTriangles';
import { TRIGONOMETRY_VECTORS_QUESTIONS } from '../../data/practice/trigonometryVectors';
import { TRIGONOMETRY_COMPLEX_POLAR_QUESTIONS } from '../../data/practice/trigonometryComplexPolar';
import { TRIGONOMETRY_POLAR_PARAMETRIC_QUESTIONS } from '../../data/practice/trigonometryPolarParametric';
import { TRIGONOMETRY_WAVES_PHASE_QUESTIONS } from '../../data/practice/trigonometryWavesPhase';
import { TRIGONOMETRY_ADVANCED_ENRICHMENT_QUESTIONS } from '../../data/practice/trigonometryAdvancedEnrichment';
import trigCurriculum from '../../features/trigonometry/curriculum.json';

export type PracticeLevel = 'Basic' | 'Intermediate' | 'Advanced' | 'Board-level';
export interface CatalogQuestion {
  key: string;
  legacyId: string;
  bankId: 'reference' | 'linear' | 'rational' | 'quadratic-expansion' | 'algebra-expansion-v1034' | 'trigonometry-pilot' | 'applied-logarithms' | 'algebra-practice-replacements' | 'math-module';
  topicId: string;
  topic: string;
  group: string;
  subskill: string;
  difficulty: PracticeLevel;
  problemType: 'Conceptual' | 'Computational' | 'Application' | 'Mixed';
  prompt: string;
  equation?: string;
  options: { id: string; text: string; latex?: string }[];
  correctOptionId: string;
  explanation: string;
  hints: string[];
  /** Legacy structural validation does not establish independent answer certification. */
  reviewStatus: 'legacy-under-review' | 'automated-checked' | 'draft-unverified';
  familyId?: string;
  objectiveId?: string;
  revision: string;
}

const level = (value:string):PracticeLevel => {
  if (value==='Foundation' || value==='Easy' || value==='Basic') return 'Basic';
  if (value==='Standard' || value==='Moderate' || value==='Intermediate') return 'Intermediate';
  if (value==='Hard' || value==='Mixed') return 'Advanced';
  return 'Board-level';
};
const kind=(value:string):CatalogQuestion['problemType'] =>
  /application|ECE/i.test(value)?'Application':/mixed/i.test(value)?'Mixed':'Computational';
const hash = (text:string):string => {
  let h=2166136261;
  for(let i=0;i<text.length;i++)h=Math.imul(h ^ text.charCodeAt(i),16777619);
  return (h>>>0).toString(36);
};
const trigNameById=new Map(trigCurriculum.topics.flatMap(t=>t.subtopics.map(s=>([s.id,s.title] as const))));
export const withRevision=(q:Omit<CatalogQuestion,'revision'>):CatalogQuestion=>({
  ...q,revision:hash(JSON.stringify([q.prompt,q.equation,q.options,q.correctOptionId,q.explanation])),
});
const appliedLogarithmsQuestions = [
  {
    id: 'decibel-cascade',
    prompt: 'A two-stage amplifier chain has a net power gain of 11 dB. The first stage has a power gain of 18 dB. What is the power-level change across the second stage?',
    options: ['7 dB', '−7 dB', '−29 dB', '29 dB'],
    correctIndex: 1,
    explanation: 'Power ratios multiply across stages, so their decibel changes add. The second stage contributes 11 − 18 = −7 dB, a loss of 7 dB.',
  },
  {
    id: 'decibel-voltage-ratio',
    prompt: 'A circuit drives a resistive load. The RMS output voltage across the load is half the RMS input voltage across an equal resistance. What is the power gain in decibels, rounded to two decimal places?',
    options: ['−3.01 dB', '6.02 dB', '−12.04 dB', '−6.02 dB'],
    correctIndex: 3,
    explanation: 'Power is V²/R, so across equal resistances the power ratio is (1/2)² = 1/4. The gain is 10 log₁₀(1/4) ≈ −6.02 dB.',
  },
];

const algebraPracticeReplacements = new Map([
  ['algebra-expansion-v1034:alge34-011', {
    id: 'logarithm-fractional-exponent',
    prompt: 'Evaluate log base 64 of 4.',
    options: ['3', '−1/3', '1/3', '1/2'],
    correctIndex: 2,
    explanation: 'Write 64 = 4³. The equation 64ʸ = 4 becomes 4^(3y) = 4¹, so 3y = 1 and y = 1/3.',
  }],
  ['reference:top-matrices:q-mat-11', {
    id: 'matrix-dimensions-both-orders',
    prompt: 'Matrix M is 5×2. Both products MN and NM are defined. What are the dimensions of N?',
    options: ['5×2', '2×5', '2×2', '5×5'],
    correctIndex: 1,
    explanation: 'For MN to exist, N must have 2 rows to match the columns of M. For NM to exist, N must have 5 columns to match the rows of M. Thus N is 2×5.',
  }],
  ['algebra-expansion-v1034:alge34-075', {
    id: 'common-factor-and-sum-of-cubes',
    prompt: 'Factor 16x⁴ + 54x completely over the integers.',
    options: [
      '2x(2x+3)(4x²+6x+9)', 'x(2x+3)(4x²−6x+9)',
      '2x(2x−3)(4x²+6x+9)', '2x(2x+3)(4x²−6x+9)',
    ],
    correctIndex: 3,
    explanation: 'Factor out 2x to get 2x(8x³ + 27). Inside the parentheses, apply the sum-of-cubes formula to (2x)³ + 3³. The quadratic 4x²−6x+9 has a negative discriminant, so it cannot factor further over the integers.',
  }],
  ['reference:top-rational-radical-eqs:q-rreq-9', {
    id: 'extraneous-root-after-two-squarings',
    prompt: 'Solve √(x + 3) + 1 = √(2x + 4) over the real numbers.',
    options: ['x = 6 only', 'x = −2 only', 'x = −2 or 6', 'No real solution'],
    correctIndex: 0,
    explanation: 'Squaring once gives x = 2√(x + 3), so x must be nonnegative. Squaring again gives x² − 4x − 12 = 0, with candidates −2 and 6. Reject −2 because it fails the first squared equation. At x = 6 both sides of the original equal 4.',
  }],
]);

// Retain these revisions so existing sets can finish and keep their original scoring.
const retiredPracticeKeys = new Set([
  // These study and mock questions previously overlapped existing library slots.
  'reference:top-laws-exponents:q-exp-8',
  'reference:top-inequalities:q-ineq-9',
  'reference:top-rational-radical-eqs:q-rreq-10',
  'reference:top-simultaneous-linear:q-sys-11',
  'reference:top-logarithms:q-log-15',
  'algebra-expansion-v1034:alge34-015',
  ...algebraPracticeReplacements.keys(),
]);
const practiceQuestions: CatalogQuestion[] = (()=>{
  const out:CatalogQuestion[]=[];
  for (const content of Object.values(ALGEBRA_REFERENCE_CONTENT)) {
    for (const question of content.practiceQuestions) {
      out.push(withRevision({
        key:`reference:${content.canonicalTopicId}:${question.id}`,legacyId:question.id,bankId:'reference',
        topicId:content.canonicalTopicId,topic:content.title,group:content.groupLabel,
        subskill:question.subskill,difficulty:level(question.difficulty),problemType:kind(question.difficulty),
        prompt:question.prompt,options:question.options.map((text,index)=>({id:String(index),text})),
        correctOptionId:String(question.correctIndex),explanation:question.explanation,hints:[],
        reviewStatus:question.practiceOnly ? 'draft-unverified' : 'legacy-under-review',
      }));
    }
  }
  for (const q of LINEAR_PRACTICE_QUESTIONS) {
    out.push(withRevision({key:`linear:${q.id}`,legacyId:q.id,bankId:'linear',
      topicId:'top-linear-eq',topic:ALGEBRA_REFERENCE_CONTENT['top-linear-eq'].title,group:'Equations & Inequalities',
      subskill:q.subskill,difficulty:level(q.difficulty),problemType:'Computational',
      prompt:q.question,equation:q.latexEquation,options:q.options,correctOptionId:q.correctOptionId,
      explanation:[q.explanation,...q.stepByStepDerivation.map(step=>step.step)].join('\n'),
      hints:q.stepByStepDerivation.map(step=>step.step),reviewStatus:'legacy-under-review'}));
  }
  for (const q of PRACTICE_QUESTIONS_BANK) {
    out.push(withRevision({key:`rational:${q.id}`,legacyId:String(q.id),bankId:'rational',
      topicId:'top-alg-fractions',topic:'Rational Expressions',group:'Expressions & Polynomials',
      subskill:q.subskill,difficulty:level(q.difficulty),problemType:'Computational',
      prompt:q.question,options:q.options.map((text,index)=>({id:String(index),text})),
      correctOptionId:String(q.correctIndex),explanation:q.explanation,hints:q.hints,reviewStatus:'legacy-under-review'}));
  }
  for (const item of expandedQuadratics) {
    // New original items have automated SymPy solution checks, not external expert certification.
    out.push(withRevision({key:`quadratic-expansion:${item.id}`,legacyId:item.id,bankId:'quadratic-expansion',
      topicId:'top-quadratics',topic:'Quadratic Equations',group:'Equations & Inequalities',
      subskill:item.subskill,difficulty:item.difficulty as PracticeLevel,
      problemType:item.problemType as CatalogQuestion['problemType'],
      prompt:item.prompt,options:item.options.map((text,index)=>({id:String(index),text})),
      correctOptionId:String(item.correctIndex),explanation:item.explanation,hints:[],
      reviewStatus:'automated-checked',familyId:item.family,objectiveId:item.objectiveId}));
  }
  // v10.34.0: original mathematics exercises across ten additional Algebra topics.
  // Automated algebra checks do not constitute independent human editorial certification.
  for (const item of expandedAlgebraV1034) {
    const topic = ALGEBRA_REFERENCE_CONTENT[item.topicId as keyof typeof ALGEBRA_REFERENCE_CONTENT];
    if (!topic) continue;
    out.push(withRevision({
      key:`algebra-expansion-v1034:${item.id}`,legacyId:item.id,bankId:'algebra-expansion-v1034',
      topicId:item.topicId,topic:topic.title,group:topic.groupLabel,
      subskill:item.subskill,difficulty:item.difficulty as PracticeLevel,
      problemType:item.problemType as CatalogQuestion['problemType'],
      prompt:item.prompt,options:item.options.map((text,index)=>({id:String(index),text})),
      correctOptionId:String(item.correctIndex),explanation:item.explanation,hints:[],
      reviewStatus:'automated-checked',familyId:item.family,objectiveId:item.objectiveId,
    }));
  }
  const logarithms = ALGEBRA_REFERENCE_CONTENT['top-logarithms'];
  for (const item of appliedLogarithmsQuestions) {
    out.push(withRevision({
      key: `applied-logarithms:${item.id}`, legacyId: item.id, bankId: 'applied-logarithms',
      topicId: logarithms.canonicalTopicId, topic: logarithms.title, group: logarithms.groupLabel,
      subskill: 'ECE application', difficulty: 'Board-level', problemType: 'Application',
      prompt: item.prompt, options: item.options.map((text, index) => ({id: String(index), text})),
      correctOptionId: String(item.correctIndex), explanation: item.explanation, hints: [],
      reviewStatus: 'draft-unverified',
    }));
  }
  const replacements = out.flatMap(question => {
    const item = algebraPracticeReplacements.get(question.key);
    if (!item) return [];
    return [withRevision({
      ...question,
      key: `algebra-practice-replacements:${item.id}`, legacyId: item.id, bankId: 'algebra-practice-replacements',
      prompt: item.prompt, options: item.options.map((text, index) => ({id: String(index), text})),
      correctOptionId: String(item.correctIndex), explanation: item.explanation, reviewStatus: 'draft-unverified',
    })];
  });
  out.push(...replacements);
  for (const item of [...TRIGONOMETRY_PILOT_QUESTIONS,...TRIGONOMETRY_FOUNDATIONS_QUESTIONS,...TRIGONOMETRY_FOUNDATION_COMPLETION_QUESTIONS,...TRIGONOMETRY_FUNDAMENTAL_IDENTITIES_QUESTIONS,...TRIGONOMETRY_ADVANCED_IDENTITIES_QUESTIONS,...TRIGONOMETRY_INVERSE_FUNCTIONS_QUESTIONS,...TRIGONOMETRY_EQUATIONS_QUESTIONS,...TRIGONOMETRY_OBLIQUE_TRIANGLES_QUESTIONS,...TRIGONOMETRY_VECTORS_QUESTIONS,...TRIGONOMETRY_COMPLEX_POLAR_QUESTIONS,...TRIGONOMETRY_POLAR_PARAMETRIC_QUESTIONS,...TRIGONOMETRY_WAVES_PHASE_QUESTIONS,...TRIGONOMETRY_ADVANCED_ENRICHMENT_QUESTIONS]) {
    out.push(withRevision({key:`trigonometry-pilot:${item.id}`,legacyId:item.id,bankId:'trigonometry-pilot',
      topicId:item.subtopicId,topic:trigNameById.get(item.subtopicId) ?? item.subtopicId,
      group:'Trigonometry',subskill:item.family,difficulty:item.difficulty,
      problemType:/^(applications|elevation|bearing|bearing-notation|navigation|survey-cosines|relative-velocity|work|torque)$/.test(item.family)?'Application':['coordinates','fundamental','quadrant-signs','undefined','full-turns','case-selection','existence','ssa-zero','ssa-one','ssa-two','ssa-obtuse','heron-domain','orientation','orthogonality','zero-exception','sign-of-dot','concept','parallel'].includes(item.family)?'Conceptual':'Computational',
      prompt:item.prompt,options:item.options.map((option,index)=>({id:String(index),text:option})),
      correctOptionId:String(item.correctIndex),explanation:item.explanation,hints:[],
      reviewStatus:'draft-unverified',familyId:item.family,objectiveId:item.subtopicId,
    }));
  }
  // Deduplicate *identical* prompts within a topic. Historical bank IDs remain unchanged.
  const seen=new Set<string>();
  return out.filter(q=>{
    if(!q.options.length || q.options.some(x=>!x.id || !x.text) ||
       !q.options.some(x=>x.id===q.correctOptionId))return false;
    const normalized=`${q.topicId}|${q.prompt}|${q.equation??''}`.replace(/\s+/g,' ').trim().toLowerCase();
    if(seen.has(normalized))return false;
    seen.add(normalized);return true;
  });
})();

export const PRACTICE_CATALOG = practiceQuestions.filter(q => !retiredPracticeKeys.has(q.key));
export const PRACTICE_QUESTIONS_BY_KEY: ReadonlyMap<string, CatalogQuestion> =
  new Map(practiceQuestions.map(q => [q.key, q]));

// Existing sessions keep the choices and scoring from the revision they started with.
type PriorPracticeRevision = Pick<CatalogQuestion, 'key' | 'revision' | 'prompt' | 'equation' | 'options' | 'correctOptionId' | 'explanation' | 'hints'>;
const priorRevisions = new Map<string, PriorPracticeRevision>([...algebraPracticePriorRevisions, ...trigPriorRevisions].map(question =>
  [`${question.key}:${question.revision}`, question],
));

export function getPracticeQuestionRevision(key: string, revision: string): CatalogQuestion | undefined {
  const current = PRACTICE_QUESTIONS_BY_KEY.get(key);
  if (!current || current.revision === revision) return current;
  const prior = priorRevisions.get(`${key}:${revision}`);
  return prior ? { ...current, ...prior, equation: prior.equation } : undefined;
}

export interface CatalogFilters {
  topicId: string;
  subskill: string;
  difficulty: string;
  search: string;
  status: 'all' | 'unattempted' | 'attempted' | 'incorrect';
}
export function filterPracticeQuestions(questions:readonly CatalogQuestion[],filters:CatalogFilters,
  attempts:Readonly<Record<string,{correct:boolean}>>={}):CatalogQuestion[]{
  const term=filters.search.trim().toLowerCase();
  return questions.filter(q=>
    (!filters.topicId || q.topicId===filters.topicId) &&
    (!filters.subskill || q.subskill===filters.subskill) &&
    (!filters.difficulty || q.difficulty===filters.difficulty) &&
    (!term || `${q.topic} ${q.subskill} ${q.prompt}`.toLowerCase().includes(term)) &&
    (filters.status==='all' || (filters.status==='unattempted'?!attempts[q.key]:
       filters.status==='attempted'?Boolean(attempts[q.key]):Boolean(attempts[q.key]&&!attempts[q.key].correct)))
  );
}
