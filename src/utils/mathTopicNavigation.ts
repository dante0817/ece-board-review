export const MATH_TOPIC_SCREEN_BY_ID = {
  'top-real-numbers': 'real-numbers',
  'top-signed-numbers': 'signed-numbers',
  'top-order-operations': 'order-of-operations',
  'top-algebraic-expressions': 'algebraic-terms',
  'top-ratios-proportions': 'ratios-proportions',
  'top-scientific-notation': 'scientific-notation',
  'top-alg-fractions': 'rational-expressions',
  'top-linear-eq': 'linear-equations',
  'top-quadratics': 'quadratic-equations',
  'top-functions': 'functions',
  'top-factoring': 'factoring',
  'top-polynomial-eq': 'polynomials',
  'top-laws-exponents': 'exponents-radicals',
  'top-inequalities': 'inequalities',
  'top-absolute-value': 'absolute-value',
  'top-rational-radical-eqs': 'rational-radical-equations',
  'top-logarithms': 'exponential-logarithmic',
  'top-simultaneous-linear': 'systems-equations',
  'top-complex-numbers': 'complex-numbers',
  'top-arithmetic-seq': 'arithmetic-progressions',
  'top-arithmetic-series': 'arithmetic-progressions',
  'top-linear-systems': 'systems-equations',
  'top-quadratic-eq': 'quadratic-equations',
  'top-radicals-rational-exp': 'exponents-radicals',
  'top-arithmetic-prog': 'arithmetic-progressions',
  'top-geometric-seq': 'geometric-progressions',
  'top-geometric-series': 'geometric-progressions',
  'top-infinite-series': 'geometric-progressions',
  'top-binomial-theorem': 'binomial-theorem',
  'top-binomial-exp': 'binomial-theorem',
  'top-matrices': 'matrices',
  'top-partial-fractions': 'partial-fractions',
  'top-word-problems': 'word-problems',
  'top-inverse-functions': 'inverse-functions',
  'top-polynomial-functions': 'polynomial-functions',
  'top-rational-functions': 'rational-functions',
  'top-harmonic-seq': 'harmonic-progressions',
  // Legacy aggregate retained only as a navigation compatibility alias.
  'top-fund-ops': 'real-numbers',
} as const;

export type DedicatedMathScreen = typeof MATH_TOPIC_SCREEN_BY_ID[keyof typeof MATH_TOPIC_SCREEN_BY_ID];

export const getDedicatedMathScreen = (topicId: string): DedicatedMathScreen | undefined =>
  Object.hasOwn(MATH_TOPIC_SCREEN_BY_ID,topicId)
    ? MATH_TOPIC_SCREEN_BY_ID[topicId as keyof typeof MATH_TOPIC_SCREEN_BY_ID]
    : undefined;
