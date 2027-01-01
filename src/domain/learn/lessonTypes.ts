/** Author-authored, versioned content. Reading is NOT scored assessment evidence. */
export type LessonStatus = 'summary' | 'draft' | 'reviewed' | 'verified';
export type ArgandPlotName = 'plane' | 'cycle' | 'arithmetic' | 'conjugate' | 'quadratic' | 'polar' | 'powers-roots' | 'phasor';
export type MatrixExampleName = 'order' | 'operations' | 'multiply' | 'row-reduction' | 'determinants' | 'inverse' | 'mesh';
export type PartialFractionExampleName = 'division' | 'distinct' | 'repeated' | 'quadratic' | 'mixed' | 'verify' | 'laplace';
export type SequenceExampleName = 'arithmetic-terms' | 'arithmetic-means' | 'arithmetic-sums' | 'arithmetic-model'
  | 'geometric-terms' | 'geometric-means' | 'geometric-sums' | 'geometric-limit' | 'geometric-model'
  | 'harmonic-terms' | 'harmonic-means' | 'harmonic-model';
export type BinomialExampleName = 'pascal' | 'expand' | 'signs' | 'term' | 'constant' | 'sum' | 'tolerance';
export type ModelingExampleName = 'age' | 'motion' | 'work' | 'mixture' | 'percent' | 'interest' | 'variation' | 'geometry';
export type ExponentialLogExampleName = 'growth' | 'models' | 'inverse' | 'change-base' | 'laws' | 'rewriting' | 'solve-exp' | 'solve-log' | 'applied-logarithms';
export type PolynomialExampleName = 'remainder' | 'factor' | 'synthetic' | 'deflate' | 'rational-zeros' | 'multiplicity' | 'end-behavior' | 'characteristic';
export type FactoringExampleName = 'gcf' | 'squares' | 'monic' | 'split' | 'cubes' | 'grouping' | 'complete' | 'cancellation';
export type PolynomialOperationsExampleName = 'standard' | 'sum' | 'product' | 'special-products' | 'long-division' | 'shortcut' | 'model';
export type RationalRadicalExampleName = 'domain' | 'lcd' | 'cancel' | 'isolate' | 'multiple' | 'odd' | 'candidates' | 'application';
export type ExponentRadicalExampleName = 'combine' | 'power' | 'zero-negative' | 'fractional' | 'extract' | 'operations' | 'rationalize' | 'domain' | 'scaling';
export type RationalExpressionExampleName = 'domain' | 'cancel' | 'sign' | 'multiply' | 'divide' | 'lcd' | 'complex' | 'application';
export type LinearEquationExampleName = 'balance' | 'distribute' | 'lcd' | 'classify' | 'model' | 'isolate' | 'collect-target' | 'degenerate' | 'units';
export type QuadraticGraphName = 'discriminant' | 'roots';
export type QuadraticMethodExampleName = 'standard-form' | 'factoring' | 'square-root' | 'completing-square' | 'method-choice';
export type RealNumberExampleName = 'sets' | 'decimals' | 'irrational' | 'line' | 'compare' | 'distance' | 'closure' | 'bounds';
export type SignedNumberExampleName = 'sign-add' | 'sign-product' | 'reduce' | 'fraction-sum' | 'fraction-product' | 'decimal-sum' | 'decimal-product' | 'convert';
export type AlgebraicExpressionExampleName = 'anatomy' | 'like' | 'combine' | 'distribute' | 'substitute' | 'multi-sub' | 'verbal' | 'equivalence';
export type RatioExampleName = 'units' | 'shares' | 'proportion' | 'variation' | 'percent-base' | 'percent-change' | 'recovery' | 'divider';
export type NotationExampleName = 'powers' | 'scientific' | 'engineering' | 'rounding' | 'prefixes' | 'sums' | 'products' | 'components';
export type OperationOrderExampleName = 'precedence' | 'grouping' | 'powers' | 'equal-priority' | 'swap-group' | 'distribute' | 'identity-inverse' | 'check-rewrite';
export interface WorkedExampleBlock {
  id: string;
  type: 'worked-example';
  title: string;
  problem: string;
  choices?: string[];
  strategy?: string;
  steps: string[];
  alternateMethod?: { title: string; steps: string[] };
  check: string;
  takeaway?: string;
  practiceQuestionId?: string;
}

export type LessonBlock =
  | { id: string; type: 'composition-example' }
  | { id: string; type: 'function-arithmetic-example' }
  | { id: string; type: 'rational-asymptote-example' }
  | { id: string; type: 'notation-example'; example: NotationExampleName }
  | { id: string; type: 'ratio-example'; example: RatioExampleName }
  | { id: string; type: 'algebraic-expression-example'; example: AlgebraicExpressionExampleName }
  | { id: string; type: 'operation-order-example'; example: OperationOrderExampleName }
  | { id: string; type: 'signed-number-example'; example: SignedNumberExampleName }
  | { id: string; type: 'real-number-example'; example: RealNumberExampleName }
  | { id: string; type: 'quadratic-graph'; graph: QuadraticGraphName }
  | { id: string; type: 'quadratic-method-example'; example: QuadraticMethodExampleName }
  | { id: string; type: 'linear-equation-example'; example: LinearEquationExampleName }
  | { id: string; type: 'rational-expression-example'; example: RationalExpressionExampleName }
  | { id: string; type: 'exponent-radical-example'; example: ExponentRadicalExampleName }
  | { id: string; type: 'rational-radical-example'; example: RationalRadicalExampleName }
  | { id: string; type: 'polynomial-operations-example'; example: PolynomialOperationsExampleName }
  | { id: string; type: 'factoring-example'; example: FactoringExampleName }
  | { id: string; type: 'polynomial-example'; example: PolynomialExampleName }
  | { id: string; type: 'exponential-log-example'; example: ExponentialLogExampleName }
  | { id: string; type: 'modeling-example'; example: ModelingExampleName }
  | { id: string; type: 'binomial-example'; example: BinomialExampleName }
  | { id: string; type: 'sequence-example'; example: SequenceExampleName }
  | { id: string; type: 'partial-fraction-example'; example: PartialFractionExampleName }
  | { id: string; type: 'matrix-example'; example: MatrixExampleName }
  | { id: string; type: 'argand-plot'; plot: ArgandPlotName }
  | { id: string; type: 'system-plot'; plot: 'classification' | 'substitution' | 'elimination' | 'reduction' | 'cramer' | 'nonlinear' | 'mesh' }
  | { id: string; type: 'inequality-plot'; plot: 'linear' | 'compound' | 'quadratic' | 'rational' | 'repeated' | 'distance' | 'equation' | 'zero' }
  | { id: string; type: 'function-plot'; plot: 'line' | 'relation' | 'range' | 'piecewise' | 'transform' | 'inverse' | 'rational' }
  | { id: string; type:'paragraph' | 'definition' | 'note'; text:string }
  | { id: string; type:'formula'; latex:string; description?:string; conditions?:string;
      variables?:Readonly<Record<string, string>>; variableNote?:string; plainText?:string }
  | { id: string; type:'diagram'; diagram:'radian'|'right-triangle'|'unit-circle'|'sine-graph'|'tangent-graph'|'reciprocal-graph'|'transform-graph'|'inverse-graphs'|'oblique-triangle'|'ssa-ambiguity'|'vector-components'|'vector-cross-product'|'complex-plane'|'roots-of-unity'|'polar-grid'|'parametric-circle'|'wave-sinusoid'|'wave-damped'|'wave-phasor'|'advanced-sphere'|'advanced-hyperbola'; caption:string }
  | WorkedExampleBlock
  | { id: string; type: 'worked-example-group'; examples: WorkedExampleBlock[] }
  | { id: string; type:'checkpoint'; prompt:string; answer:string; explanation?:string };
export interface LessonSection {
  id:string; title:string; objectiveIds:string[]; blocks:LessonBlock[];
}
export interface LearnLesson {
  id:string; title:string; summary:string; contentVersion:number;
  status:LessonStatus; sections:LessonSection[];
}
export interface TopicLaunchIntent {
  topicId:string;
  view:'learn'|'practice'|'quiz'|'review'|'mistakes'|'progress';
  sectionId?:string;
  /** Algebra catalog module, distinct from broad canonical chapter topic. */
  catalogModuleId?:string;
  catalogModuleName?:string;
  source?:'catalog'|'reader'|'queue'|'search';
  nonce:number;
}
