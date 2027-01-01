import type { AlgebraReferencePracticeQuestion, AlgebraReferenceTopicId } from './algebraReferenceContent';

/** Original items grouped by mathematical problem family.
 * Each family has two numerical/wording variants, one of which is reserved for delayed rechecks.
 * Published client-side items are self-attested only: not secure, proctored or official board content.
 */
export interface IndependentAlgebraQuestion extends AlgebraReferencePracticeQuestion {
  topicId: string;
  familyId: string;
  source: 'original-v10.11' | 'functions-graphs' | 'inequalities' | 'systems' | 'complex-numbers' | 'matrices' | 'partial-fractions' | 'sequences' | 'binomial' | 'modeling' | 'exponential-logarithmic' | 'polynomial-functions' | 'factoring' | 'polynomial-operations' | 'rational-radical' | 'exponent-radical' | 'rational-expressions' | 'linear-equations' | 'quadratic-equations' | 'real-numbers' | 'signed-numbers' | 'order-of-operations' | 'algebraic-expressions' | 'ratios-proportions' | 'scientific-notation';
  check: { kind:'monic-factor'|'root-square'|'nonmonic-factor'|'discriminant-class'|'discriminant-value'|'repeated-coefficient'|'radical-domain'|'rational-domain'|'log-domain'|'linear-isolate'|'linear-bracket'|'linear-two-sides'|'exponent-product'|'exponent-quotient'|'exponent-power'; values:number[] }
    | { kind: 'graph-answer-ledger' };
}
const q: IndependentAlgebraQuestion[]=[];
function add(topicId:string,family:string,variant:number,skill:string,prompt:string,right:string,wrong:string[],explanation:string,check:IndependentAlgebraQuestion['check']){
  const options=[right,...wrong];
  if(options.length!==4||new Set(options).size!==4)throw Error(`Bad independent choices: ${family}-${variant}`);
  q.push({id:`ind11-${family}-v${variant}`,familyId:`ind11-${family}`,topicId,source:'original-v10.11',subskill:skill,difficulty:'Standard',prompt,options,correctIndex:0,explanation,check});
}
for(const [v,a,b] of [[1,2,7],[2,3,8]]) {
  add('top-quadratics','quadratic-monic-factor',v,'Factoring',`Solve x² − ${a+b}x + ${a*b} = 0.`,
    `x = ${a} or ${b}`,[`x = −${a} or −${b}`,`x = ${a+1} or ${b+1}`,`x = ${a} only`],
    `x² − ${a+b}x + ${a*b} = (x−${a})(x−${b}); zero-product property gives x=${a}, ${b}.`,{kind:'monic-factor',values:[a,b]});
}
for(const [v,h,r] of [[1,5,4],[2,8,3]]) {
  add('top-quadratics','quadratic-square-root',v,'Square-root method',`Solve (x − ${h})² = ${r*r}.`,
    `x = ${h-r} or ${h+r}`,[`x = ${h+r} only`,`x = ${h-r} only`,`x = −${h-r} or −${h+r}`],
    `Set x−${h}=±${r}; adding ${h} gives both x=${h-r} and x=${h+r}.`,{kind:'root-square',values:[h,r]});
}
for(const [v,a,b] of [[1,3,5],[2,4,7]]){
  add('top-quadratics','quadratic-nonmonic-factor',v,'Factoring',`Solve (2x − ${2*a})(x − ${b}) = 0.`,
    `x = ${a} or ${b}`,[`x = −${a} or −${b}`,`x = ${2*a} or ${b}`,`x = ${a} only`],
    `Either 2x−${2*a}=0, giving x=${a}, or x−${b}=0, giving x=${b}.`,{kind:'nonmonic-factor',values:[a,b]});
}
for(const [v,a,b,c] of [[1,1,4,3],[2,2,2,5]]){
  const d=b*b-4*a*c;const nature=d>0?'two distinct real roots':'two nonreal conjugate roots';
  add('top-quadratics','quadratic-discriminant-class',v,'Discriminant',`Classify the roots of ${a===1?'':a}x² + ${b}x + ${c} = 0.`,
    nature,[d>0?'two nonreal conjugate roots':'two distinct real roots','one repeated real root',d>0?'infinitely many real roots':'one real and one nonreal root'],
    `Compute Δ=${b}²−4(${a})(${c})=${d}; therefore the equation has ${nature}.`,{kind:'discriminant-class',values:[a,b,c]});
}
for(const [v,a,b,c] of [[1,1,8,12],[2,3,5,2]]) {
  const d=b*b-4*a*c;
  add('top-quadratics','quadratic-discriminant-value',v,'Discriminant',`Calculate the discriminant of ${a===1?'':a}x² + ${b}x + ${c} = 0.`,
    `${d}`,[`${b*b}`,`${b*b-a*c}`,`${b*b+4*a*c}`],
    `Use Δ=b²−4ac. Substituting gives ${b*b}−${4*a*c}=${d}.`,{kind:'discriminant-value',values:[a,b,c]});
}
for(const [v,a,b] of [[1,1,6],[2,2,8]]) {
  const c=b*b/(4*a);
  add('top-quadratics','quadratic-repeated-parameter',v,'Discriminant',`Find c so that ${a===1?'':a}x² + ${b}x + c = 0 has a repeated real root.`,
    `c = ${c}`,[`c = ${c+2}`,`c = −${c}`,`c = ${c/2}`],
    `For a repeated real root Δ=0. Solve ${b*b}−4(${a})c=0 to obtain c=${c}.`,{kind:'repeated-coefficient',values:[a,b,c]});
}
for(const [v,k] of [[1,3],[2,8]]){
  add('top-functions','domain-radical',v,'Domain',`Over the reals, determine the domain of f(x)=√(${k}−x).`,
    `x ≤ ${k}`,[`x ≥ ${k}`,`x < ${k}`,'all real numbers'],
    `The radicand ${k}−x must be nonnegative, so x≤${k}.`,{kind:'radical-domain',values:[k]});
}
for(const [v,k] of [[1,7],[2,-2]]){
  add('top-functions','domain-rational',v,'Domain',`Over the reals, determine the domain of f(x)=1/(x−(${k})).`,
    `all real x except x = ${k}`,[`x ≥ ${k}`,`x ≤ ${k}`,'all real numbers'],
    `The denominator cannot be zero: x−(${k})≠0, so x≠${k}.`,{kind:'rational-domain',values:[k]});
}
for(const [v,k] of [[1,4],[2,-3]]){
  add('top-functions','domain-logarithm',v,'Domain',`What is the real domain of f(x)=ln(x−(${k}))?`,
    `x > ${k}`,[`x ≥ ${k}`,`x < ${k}`,'all real numbers'],
    `Natural-logarithm arguments must be strictly positive: x−(${k})>0, so x>${k}.`,{kind:'log-domain',values:[k]});
}
for(const [v,a,x,b] of [[1,3,4,5],[2,4,6,3]]){
  const rhs=a*x+b;
  add('top-linear-eq','linear-isolate',v,'One-variable equations',`Solve ${a}x + ${b} = ${rhs}.`,
    `x = ${x}`,[`x = ${a*x}`,`x = ${rhs+b}/${a}`,`x = ${rhs}/${a}`],
    `Subtract ${b} to get ${a}x=${a*x}; divide by ${a} to obtain x=${x}.`,{kind:'linear-isolate',values:[a,x,b,rhs]});
}
for(const [v,a,x,b] of [[1,5,8,2],[2,3,7,4]]){
  const rhs=a*(x+b);
  add('top-linear-eq','linear-distribute',v,'Distribution',`Solve ${a}(x + ${b}) = ${rhs}.`,
    `x = ${x}`,[`x = ${x+b}`,`x = ${x+1}`,`x = −${x}`],
    `Divide by ${a}: x+${b}=${x+b}. Subtract ${b} to obtain x=${x}.`,{kind:'linear-bracket',values:[a,x,b,rhs]});
}
for(const [v,a,c,x,b] of [[1,5,2,9,3],[2,7,3,5,2]]){
  const d=(a-c)*x+b;
  add('top-linear-eq','linear-both-sides',v,'Multi-step equations',`Solve ${a}x + ${b} = ${c}x + ${d}.`,
    `x = ${x}`,[`x = ${d-b}`,`x = ${d+b}/${a-c}`,`x = ${d-b}/${a+c}`],
    `Subtract ${c}x and ${b}: (${a}−${c})x=${d}−${b}=${(a-c)*x}; x=${x}.`,{kind:'linear-two-sides',values:[a,c,x,b,d]});
}
for(const [v,m,n] of [[1,3,5],[2,4,7]]){
  add('top-laws-exponents','exponent-product',v,'Exponent laws',`Simplify x^${m} · x^${n}.`,
    `x^${m+n}`,[`x^${m*n}`,`x^${m-n}`,`2x^${m+n}`],
    `For the same base add the exponents: x^(${m}+${n})=x^${m+n}.`,{kind:'exponent-product',values:[m,n]});
}
for(const [v,m,n] of [[1,9,3],[2,12,5]]){
  add('top-laws-exponents','exponent-quotient',v,'Exponent laws',`Simplify x^${m} / x^${n} for x ≠ 0.`,
    `x^${m-n}`,[`x^${m+n}`,`x^${m*n}`,`x^${n-m}`],
    `For a nonzero common base subtract exponents: x^(${m}−${n})=x^${m-n}.`,{kind:'exponent-quotient',values:[m,n]});
}
for(const [v,m,n] of [[1,3,4],[2,4,5]]){
  add('top-laws-exponents','exponent-power',v,'Exponent laws',`Simplify (x^${m})^${n}.`,
    `x^${m*n}`,[`x^${m+n}`,`x^${m-n}`,`x^${n}`],
    `A power raised to a power multiplies exponents: x^(${m}×${n})=x^${m*n}.`,{kind:'exponent-power',values:[m,n]});
}
type GraphVariant = [prompt: string, answer: string, distractors: [string, string, string], explanation: string];

function graphFamily(
  topicId: AlgebraReferenceTopicId,
  subskill: string, family: string, variants: [GraphVariant, GraphVariant],
) {
  const familyId = `ind-graph-${family}`;
  const source = topicId === 'top-scientific-notation' ? 'scientific-notation'
    : topicId === 'top-ratios-proportions' ? 'ratios-proportions'
    : topicId === 'top-algebraic-expressions' ? 'algebraic-expressions'
    : topicId === 'top-order-operations' ? 'order-of-operations'
    : topicId === 'top-signed-numbers' ? 'signed-numbers'
    : topicId === 'top-real-numbers' ? 'real-numbers'
    : topicId === 'top-quadratics' ? 'quadratic-equations'
    : topicId === 'top-linear-eq' ? 'linear-equations'
    : topicId === 'top-alg-fractions' ? 'rational-expressions'
    : topicId === 'top-laws-exponents' ? 'exponent-radical'
    : topicId === 'top-rational-radical-eqs' ? 'rational-radical'
    : topicId === 'top-polynomial-eq' ? 'polynomial-operations'
    : topicId === 'top-factoring' ? 'factoring'
    : topicId === 'top-polynomial-functions' ? 'polynomial-functions'
    : topicId === 'top-logarithms' ? 'exponential-logarithmic'
    : topicId === 'top-word-problems' ? 'modeling'
    : topicId === 'top-binomial-theorem' ? 'binomial'
    : topicId.endsWith('-seq') ? 'sequences'
    : topicId === 'top-partial-fractions' ? 'partial-fractions'
    : topicId === 'top-matrices' ? 'matrices'
    : topicId === 'top-complex-numbers' ? 'complex-numbers'
    : topicId === 'top-simultaneous-linear' ? 'systems'
    : topicId === 'top-inequalities' || topicId === 'top-absolute-value' ? 'inequalities' : 'functions-graphs';
  variants.forEach(([prompt, answer, distractors, explanation], index) => {
    q.push({
      id: `${familyId}-v${index + 1}`, familyId, topicId, source,
      subskill, difficulty: 'Mixed', prompt, options: [answer, ...distractors], correctIndex: 0,
      explanation, check: { kind: 'graph-answer-ledger' },
    });
  });
}

graphFamily('top-functions', 'Range', 'root-output', [
  ['Which outputs can 7 − √(x + 1) attain over its real domain?', '(−∞, 7]', ['[7, ∞)', '[−1, ∞)', '(−∞, 7)'],
    'The root takes every nonnegative value. Subtracting it from 7 gives all values up to and including 7.'],
  ['What is the range of 2√(x − 6) + 3 over its real domain?', '[3, ∞)', ['[6, ∞)', '(3, ∞)', '(−∞, 3]'],
    'At x = 6 the root vanishes. As x grows, twice the root takes every nonnegative value.'],
]);
graphFamily('top-functions', 'Range', 'finite-image', [
  ['A table lists the absolute values of −6, −2, 0, 2 and 6. What is the sum of its distinct outputs?', '8', ['16', '0', '3'],
    'The outputs are 6, 2, 0, 2 and 6. Count each distinct value once to get 6 + 2 + 0 = 8.'],
  ['Which set is the image of {−3, −1, 1, 3} under x² + 1?', '{2, 10}', ['{1, 9}', '{−8, 0, 2, 10}', '{−2, 2, 10}'],
    'Both inputs of magnitude 3 give 10, and both inputs of magnitude 1 give 2. The image contains just these two values.'],
]);
graphFamily('top-functions', 'Range', 'missing-height', [
  ['Which output is impossible for y = 5 + 2/(x − 3)?', '5', ['2', '3', '0'],
    'The fraction can take every nonzero real value, so the output cannot equal 5.'],
  ['Which output is impossible for y = 4/(x + 6) − 2?', '−2', ['−6', '0', '4'],
    'Reaching −2 would require a zero numerator in the fraction, whose numerator is 4.'],
]);
graphFamily('top-functions', 'Line slope', 'missing-coordinate', [
  ['A line of slope −3 passes through (1, 8) and (4, k). Find k.', '−1', ['17', '5', '−4'],
    'The run is 3, giving a rise of −9. Add this to 8 to obtain −1.'],
  ['The points (−2, k) and (2, 9) lie on a line of slope 2. Find k.', '1', ['17', '5', '−1'],
    'The run is 4 and the rise is 8. Thus 9 − k = 8 and k = 1.'],
]);
graphFamily('top-functions', 'Line equation', 'intercept', [
  ['A line crosses the axes at (−4, 0) and (0, 6). What is its slope?', '3/2', ['−3/2', '2/3', '−2/3'],
    'The vertical increase is 6 and the horizontal increase is 4. Their ratio is 3/2.'],
  ['A line crosses the axes at (0, 8) and (2, 0). What is its slope?', '−4', ['4', '−1/4', '1/4'],
    'The output falls by 8 over a run of 2, so its rate of change is −4.'],
]);
graphFamily('top-functions', 'Parallel/perpendicular lines', 'normal-line', [
  ['Which line is perpendicular to 3x + y = 7 and passes through the origin?', 'y = x/3', ['y = −3x', 'y = 3x', 'y = −x/3'],
    'The given slope is −3. Its negative reciprocal is 1/3 and the required intercept is zero.'],
  ['Which line is perpendicular to x − 4y = 8 and passes through (0, 1)?', 'y = 1 − 4x', ['y = 1 + 4x', 'y = x/4 + 1', 'y = −4x'],
    'The given slope is 1/4. The perpendicular slope is −4 and the new intercept is 1.'],
]);
graphFamily('top-functions', 'Piecewise functions', 'matching-branches', [
  ['The rules 3x + 1 for x < 2 and x + c for x ≥ 2 must meet without a jump. Find c.', '5', ['7', '3', '9'],
    'At the switch the left branch approaches 7. Set 2 + c = 7 to obtain c = 5.'],
  ['The rules x² for x < −2 and c − x for x ≥ −2 must meet without a jump. Find c.', '2', ['4', '6', '−2'],
    'The left branch approaches 4. The second gives c + 2 at −2, so c = 2.'],
]);
graphFamily('top-functions', 'Piecewise functions', 'two-branches', [
  ['Let f(x) = 2x for x < 1 and 4 − x otherwise. Compute f(−2) + f(3).', '−3', ['−1', '2', '7'],
    'The first input gives −4 and the second gives 1. Adding them gives −3.'],
  ['Let f(x) = x² for x ≤ 0 and 3x otherwise. Compute f(−3) − f(2).', '3', ['15', '−15', '5'],
    'The negative input gives 9 and the positive input gives 6. Their difference is 3.'],
]);
graphFamily('top-functions', 'Piecewise functions', 'branch-solutions', [
  ['For f(x) = x + 4 when x < 0 and 2x otherwise, solve f(x) = 2.', '−2 and 1', ['−2 only', '1 only', 'No solution'],
    'The first branch yields −2 and the second yields 1. Each input satisfies its branch condition.'],
  ['For f(x) = x − 1 when x < 2 and 3x otherwise, solve f(x) = 3.', 'No solution', ['4 only', '1 only', '1 and 4'],
    'The first equation gives 4 outside x < 2. The second gives 1 outside x ≥ 2.'],
]);
graphFamily('top-functions', 'Graph transformations', 'input-map', [
  ['Given f(8) = 3, evaluate g(−2) for g(x) = f(−4x) + 5.', '8', ['−7', '3', '−2'],
    'The inner input is (−4)(−2) = 8. Add 5 to the known output 3.'],
  ['Given f(−6) = 2, evaluate g(3) for g(x) = 4 − f(−2x).', '2', ['6', '−2', '10'],
    'At x = 3 the inner input is −6. Subtract its output 2 from 4.'],
]);
graphFamily('top-functions', 'Graph transformations', 'recover-shift', [
  ['The minimum of y = 2(x − h)² + 3 occurs at x = −5. Find h.', '−5', ['5', '3', '−3'],
    'The minimum occurs where x − h vanishes, so h equals the minimizing input −5.'],
  ['The peak of y = 6 − |x + h| occurs at x = 4. Find h.', '−4', ['4', '6', '−6'],
    'At the peak the absolute value is zero. Solve 4 + h = 0 to get −4.'],
]);
graphFamily('top-functions', 'Graph transformations', 'output-span', [
  ['If the range of f is [1, 4], what is the range of 2 − 3f(x)?', '[−10, −1]', ['[−1, 4]', '[5, 14]', '[−12, −3]'],
    'The negative factor reverses the bounds. Substitution gives 2 − 12 = −10 and 2 − 3 = −1.'],
  ['If the range of f is [−3, 2], what is the range of 1 − 2f(x)?', '[−3, 7]', ['[−5, 5]', '[−4, 6]', '[−7, 3]'],
    'The largest original value gives −3. The smallest gives 7. Both endpoints remain included.'],
]);
graphFamily('top-functions', 'Function definition', 'func-definition-relation', [
  ['A relation consists exactly of (−3, 5), (2, 5), and (4, 1). Why does it define a function?', 'Each listed input has exactly one output.', ['Every listed output comes from exactly one input.', 'The output must increase as the input increases.', 'The range has as many values as the domain.'],
    'Inputs −3, 2, and 4 each have one associated output. The repeated output 5 does not violate the function rule.'],
  ['Which listed x-value shows that the relation x = |y| − 2 fails the vertical line test?', 'x = 1', ['x = −2', 'x = −3', 'x = −4'],
    'At x = 1, the equation becomes |y| = 3 and gives two points with the same x. At x = −2 there is just one point, and below −2 there are none.'],
]);

graphFamily('top-functions', 'Evaluation', 'func-substitute-entire-input', [
  ['For h(t) = t² − 4t + 2, find h(−3).', '23', ['−19', '5', '−1'],
    'Substitute the signed input as a whole: (−3)² − 4(−3) + 2 = 9 + 12 + 2 = 23.'],
  ['For p(t) = 2t − t², simplify p(2u).', '4u − 4u²', ['4u − 2u²', '2u − 4u²', '4u² − 4u'],
    'Substitute 2u in both places. The first term is 2(2u) and the square is (2u)² = 4u².'],
]);

graphFamily('top-functions', 'Evaluation', 'func-read-input-output', [
  ['The entire table of a has a(−5) = 3, a(1) = −2, a(4) = 3, and a(8) = 7. Which inputs satisfy a(x) = 3?', '−5 and 4', ['−5 only', '4 only', '1 and 8'],
    'Look for 3 among the outputs. It occurs at both −5 and 4, which are the full set of solutions.'],
  ['A graph consists of the points (−5, −2), (−2, 6), (1, −5), and (6, 1). Which statement reads a plotted point correctly for the function g?', 'g(1) = −5', ['g(−5) = 1', 'g(6) = −2', 'g(−2) = 1'],
    'An ordered pair (x, y) states g(x) = y. The point (1, −5) gives g(1) = −5.'],
]);

graphFamily('top-functions', 'Function arithmetic', 'func-operation-domain', [
  ['Let f(x) = √(x + 3) and g(x) = 1/(x − 2). What is the real domain of f + g?', '[−3, 2) ∪ (2, ∞)', ['[−3, ∞)', '(−∞, 2) ∪ (2, ∞)', '(2, ∞)'],
    'Both operands must be defined at the same input. The root allows x ≥ −3 and the fraction excludes x = 2.'],
  ['For f(x) = x² − 16 and g(x) = x + 4, which rule and domain describe (f/g)(x)?', 'x − 4 for x ≠ −4', ['x − 4 for all real x', 'x − 4 for x ≠ 4', 'x + 4 for x ≠ −4'],
    'The numerator factors as (x − 4)(x + 4). Cancellation gives x − 4, but the original divisor is zero at x = −4.'],
]);

graphFamily('top-functions', 'Composition', 'func-compare-composition-orders', [
  ['Let f(x) = x² − 2 and g(x) = 3x + 1. Find f(g(1)) and g(f(1)), in that order.', '14 and −2', ['−2 and 14', '14 and 4', '4 and −2'],
    'g(1) = 4 gives f(4) = 14. In the reverse order, f(1) = −1 and g(−1) = −2.'],
  ['A table gives f(0) = 2, f(1) = 4, f(2) = 0 and g(0) = 1, g(1) = 2, g(2) = 0. What are (f ∘ g)(0) and (g ∘ f)(0), respectively?', '4 and 0', ['0 and 4', '2 and 1', '1 and 2'],
    'Start with g(0) = 1 in the first order, giving f(1) = 4. Start with f(0) = 2 in the reverse order, giving g(2) = 0.'],
]);

graphFamily('top-functions', 'Inverse functions', 'func-undo-affine-rule', [
  ['If f(x) = 8 − 5x, what is f⁻¹(−7)?', '3', ['−3', '1/5', '43'],
    'The inverse returns the input that produces −7. Solve 8 − 5x = −7 to obtain x = 3.'],
  ['Let g(x) = 4x + 9 on the reals. Which rule undoes g for an output u?', '(u − 9)/4', ['(u + 9)/4', '4u − 9', '1/(4u + 9)'],
    'Undo the addition by subtracting 9 from u, then undo the multiplication by dividing by 4.'],
]);

graphFamily('top-functions', 'ECE application', 'func-calibration-interpolation', [
  ['A linear calibration gives V(5) = 0.9 V and V(25) = 2.1 V. What voltage does the model predict at input 20?', '1.8 V', ['1.5 V', '1.2 V', '2.4 V'],
    'The slope is 1.2 V per 20 input units, or 0.06 V per unit. Input 20 is 15 units above 5, so the prediction is 0.9 + 0.06 × 15 = 1.8 V.'],
  ['A linear transducer model gives V(12) = 3.2 V and V(36) = 2.0 V. What does it predict at input 28?', '2.4 V', ['2.6 V', '1.6 V', '4.0 V'],
    'Over a 24-unit rise, output falls by 1.2 V, so its slope is −0.05 V per input unit. Moving 16 units from 12 to 28 gives 3.2 − 0.8 = 2.4 V.'],
]);

graphFamily('top-functions', 'ECE application', 'func-piecewise-device-model', [
  ['A digital comparator is modeled by d(v) = 0 for 0 ≤ v < 1.6 V and d(v) = 1 for v ≥ 1.6 V. What output does the model assign to exactly 1.6 V?', '1', ['0', 'Both 0 and 1', 'Undefined'],
    'The first condition excludes 1.6 V. The second includes it, so the model gives the single output 1.'],
  ['A readout gives r(x) = 2x for 0 ≤ x ≤ 1.25 and r(x) = 2.5 for x > 1.25. What are the readings at x = 0.9 and x = 1.8, respectively?', '1.8 and 2.5', ['1.8 and 3.6', '2.5 and 2.5', '0.9 and 1.8'],
    'The first input gives 2 × 0.9 = 1.8 in the proportional branch. The second reaches the capped branch and gives 2.5.'],
]);

graphFamily('top-functions', 'ECE application', 'func-discrete-model-range', [
  ['A buffer reports N(k) = 128k bytes only for integer packet counts k from 0 through 6. Which reported count cannot occur?', '700 bytes', ['384 bytes', '512 bytes', '640 bytes'],
    'The model can report only integer multiples of 128. The other values correspond to 3, 4, and 5 packets, but 700 is not a multiple.'],
  ['An idealized converter accepts integer codes k from 0 through 7 and gives V(k) = 0.25k volts. Which voltage cannot be produced?', '0.125 V', ['0.5 V', '1.5 V', '1.75 V'],
    'Producing 0.125 V would require code k = 0.5, outside the integer code domain. The other choices correspond to codes 2, 6, and 7.'],
]);

graphFamily('top-inverse-functions', 'Composition', 'nested-rule', [
  ['Let f(x) = 3x − 2 and g(x) = x² + 1. Find g(f(−1)).', '26', ['4', '−4', '24'],
    'The inner result is −5. Squaring it and adding 1 gives 26.'],
  ['Let f(x) = 2 − x and g(x) = 3x². Find g(f(5)).', '27', ['−73', '9', '−27'],
    'The inner result is −3. Multiply its square by 3 to get 27.'],
]);
graphFamily('top-inverse-functions', 'Composite domain', 'nested-domain', [
  ['If f(t) = 1/√t and g(x) = 9 − x², find the real domain of f(g(x)).', '(−3, 3)', ['[−3, 3]', '(−∞, 3)', 'All real numbers'],
    'A root in the denominator requires 9 − x² > 0. Therefore |x| < 3.'],
  ['If f(t) = ln(t) and g(x) = x² − 16, find the real domain of f(g(x)).', '|x| > 4', ['|x| ≥ 4', '|x| < 4', 'x > 4 only'],
    'The log argument must be positive. Both x < −4 and x > 4 make x² exceed 16.'],
]);
graphFamily('top-inverse-functions', 'Inverse verification', 'inverse-parameter', [
  ['For f(x) = 3x + 8 and g(x) = (x + k)/3, find k so f(g(x)) = x.', '−8', ['8', '−3', '3'],
    'The composition is x + k + 8, so the two constant terms must sum to zero.'],
  ['For f(x) = 2x − 6 and g(x) = x/2 + k, find k so g(f(x)) = x.', '3', ['−3', '6', '−6'],
    'Substitute to get x − 3 + k. The constant part vanishes for k = 3.'],
]);
graphFamily('top-rational-functions', 'Domain', 'two-exclusions', [
  ['Find all excluded inputs of 7/(x² + x − 12).', '−4 and 3', ['4 and −3', '−4 only', '3 only'],
    'The denominator factors as (x + 4)(x − 3), giving two excluded inputs.'],
  ['Find all excluded inputs of x/(x² − 2x − 15).', '−3 and 5', ['3 and −5', '0 only', '5 only'],
    'The factors (x − 5)(x + 3) vanish at 5 and −3. Zero is allowed.'],
]);
graphFamily('top-rational-functions', 'Hole coordinate', 'missing-point', [
  ['What point is missing from the graph of (x² − 9)/(x² − x − 6) at x = 3?', '(3, 6/5)', ['(3, 0)', '(3, 5/6)', '(3, 6)'],
    'Cancel x − 3 to obtain (x + 3)/(x + 2). At 3 its limiting value is 6/5.'],
  ['What point is missing from the graph of (x² − 16)/(x² + 3x − 4) at x = −4?', '(−4, 8/5)', ['(−4, 0)', '(−4, −8/5)', '(−4, 5/8)'],
    'Cancel x + 4. The reduced ratio (x − 4)/(x − 1) approaches 8/5 at −4.'],
]);
graphFamily('top-rational-functions', 'Hole vs asymptote', 'multiplicity', [
  ['For (x + 2)²/[(x + 2)(x − 1)], classify x = −2 and x = 1 in that order.', 'Hole, vertical asymptote', ['Two holes', 'Vertical asymptote, hole', 'Two vertical asymptotes'],
    'The denominator loses the factor x + 2 entirely. The remaining factor x − 1 gives a pole.'],
  ['For f(x) = (x − 5)(x + 3)/[(x − 5)²(x + 3)], give the vertical asymptote and the height of the hole, respectively.', 'x = 5 and −1/8', ['x = −3 and 1/8', 'x = 5 and 1/8', 'x = 5 and 0'],
    'Reduction gives 1/(x − 5). The pole is at 5. At the excluded input −3 the limiting height is 1/(−3 − 5) = −1/8.'],
]);

graphFamily('top-inequalities', 'Sign reversal', 'negative-scale', [
  ['Find the least integer satisfying 11 − 5x < −4.', '4', ['3', '2', '−3'],
    'Dividing −5x < −15 by −5 gives x > 3. The first integer above 3 is 4.'],
  ['Find the greatest integer satisfying 8 − 3x > 14.', '−3', ['−2', '−1', '2'],
    'Dividing −3x > 6 by −3 gives x < −2. The largest integer below −2 is −3.'],
]);
graphFamily('top-inequalities', 'Linear inequalities', 'cancel-variable', [
  ['Which real x satisfy 2(3x − 4) ≥ 6x − 7?', '∅', ['All real numbers', 'x ≥ 1', 'x ≤ −1'],
    'Subtracting 6x leaves −8 ≥ −7, which is false for every x.'],
  ['Which real x satisfy 5(x + 2) < 5x + 12?', 'All real numbers', ['∅', 'x < 2', 'x > −2'],
    'Subtracting 5x leaves 10 < 12, true for every input.'],
]);
graphFamily('top-inequalities', 'Compound intervals', 'integer-intersection', [
  ['How many integers satisfy −7 < 2x − 1 ≤ 5?', '6', ['5', '7', '12'],
    'Adding 1 and dividing by 2 gives −3 < x ≤ 3. The integers from −2 through 3 give six solutions.'],
  ['Find the sum of the integers satisfying 0 ≤ 3x + 6 < 15.', '0', ['5', '3', '−2'],
    'The bounds reduce to −2 ≤ x < 3. Add −2, −1, 0, 1 and 2. The opposite pairs cancel, giving 0.'],
]);
graphFamily('top-inequalities', 'Polynomial sign chart', 'factored-regions', [
  ['Where is (2x − 1)(x + 4) negative?', '(−4, 1/2)', ['[−4, 1/2]', '(−1/2, 4)', '(−∞, −4) ∪ (1/2, ∞)'],
    'The two zeros are −4 and 1/2. At zero the product is negative, so take the open middle interval.'],
  ['Where is (3x + 2)(x − 5) positive?', '(−∞, −2/3) ∪ (5, ∞)', ['(−2/3, 5)', '[−2/3, 5]', '(−∞, −2/3] ∪ [5, ∞)'],
    'The factors have matching signs outside the two roots −2/3 and 5. Strict positivity excludes both roots.'],
]);
graphFamily('top-inequalities', 'Polynomial inequalities', 'even-root', [
  ['Which isolated point belongs to the solution of (x − 6)²(x + 1) ≤ 0?', '6', ['−1', '0', 'No isolated point'],
    'The product is positive on both sides of 6 near that root. It vanishes at 6, in addition to the ray x ≤ −1.'],
  ['Which isolated point belongs to the solution of (x + 4)²(x − 5) ≥ 0?', '−4', ['5', '4', 'No isolated point'],
    'The squared factor vanishes at −4, while the other factor is negative nearby. The other solutions form the ray x ≥ 5.'],
]);
graphFamily('top-inequalities', 'Rational sign chart', 'quotient-bound', [
  ['Solve 3/(x − 1) ≥ 1.', '(1, 4]', ['[1, 4]', '[1, 4)', '(−∞, 1) ∪ [4, ∞)'],
    'Move 1 to the left. The quotient (4 − x)/(x − 1) is nonnegative for 1 < x ≤ 4.'],
  ['Solve 2/(x + 4) < 1.', '(−∞, −4) ∪ (−2, ∞)', ['(−4, −2)', '(−∞, −4] ∪ (−2, ∞)', '(−∞, −4) ∪ [−2, ∞)'],
    'Subtract 1 to get (−x − 2)/(x + 4) < 0. The outer intervals give negative values and both boundaries are excluded.'],
]);
graphFamily('top-inequalities', 'Absolute-value inequalities', 'distance-sum', [
  ['How many positive integers satisfy |x − 2| < 4?', '5', ['7', '6', '2'],
    'The inequality gives −2 < x < 6. Only 1, 2, 3, 4 and 5 are positive integers in this interval.'],
  ['What is the sum of the integer solutions of |x + 5| ≤ 2?', '−25', ['−10', '25', '−5'],
    'The five integers from −7 through −3 have mean −5. Their sum is 5(−5) = −25.'],
]);
graphFamily('top-inequalities', 'Absolute-value inequalities', 'recover-radius', [
  ['The solution to |x − a| ≤ r is [−2, 8]. Find r.', '5', ['3', '6', '10'],
    'The width 8 − (−2) = 10 is twice the radius, so r = 5.'],
  ['The solution to |x − a| < r is (−9, 3). Find a.', '−3', ['3', '6', '−6'],
    'The center is the midpoint of the two endpoints, (−9 + 3)/2 = −3.'],
]);
graphFamily('top-inequalities', 'Absolute-value inequalities', 'two-distances', [
  ['Which x satisfy |x − 6| < |x − 2|?', 'x > 4', ['x < 4', 'x ≥ 4', '2 < x < 6'],
    'The midpoint is 4. Points strictly closer to 6 than to 2 lie to its right.'],
  ['Which x satisfy |x + 7| ≤ |x − 1|?', 'x ≤ −3', ['x ≥ −3', 'x < −3', '−7 ≤ x ≤ 1'],
    'The midpoint of −7 and 1 is −3. Points on the left and the midpoint itself qualify.'],
]);
graphFamily('top-inequalities', 'ECE application', 'current-budget', [
  ['Each module draws 35 mA. A board already draws 12 mA. With a limit of 150 mA, how much current remains available after installing as many whole modules as possible?', '33 mA', ['45 mA', '2 mA', '12 mA'],
    'The available 138 mA allows three modules because 3(35) = 105 and 4(35) = 140. The remaining current is 138 − 105 = 33 mA.'],
  ['A controller draws 23 mA plus 18 mA per channel. What is the largest whole number of channels that keeps the draw strictly below 113 mA?', '4', ['5', '6', '0'],
    'Solve 23 + 18n < 113 to get n < 5. Five channels reach the excluded limit exactly, so four is the maximum.'],
]);
graphFamily('top-inequalities', 'ECE application', 'decaying-signal', [
  ['A signal falls as V = 10 − 0.4t for t ≥ 0 in seconds. When does it first reach 6 V or less?', '10 s', ['4 s', '6 s', '15 s'],
    'Solve −0.4t ≤ −4. Division by a negative gives t ≥ 10 seconds.'],
  ['A ramp follows V = 15 − 1.5t for t ≥ 0 in seconds. When does it first reach 3 V or less?', '8 s', ['2 s', '10 s', '12 s'],
    'The inequality −1.5t ≤ −12 reverses to t ≥ 8 seconds.'],
]);
graphFamily('top-inequalities', 'ECE application', 'quantizer-window', [
  ['A code is active when 1 ≤ 0.25x + 1 < 3. Which input interval activates it?', '[0, 8)', ['[0, 8]', '(0, 8]', '[1, 3)'],
    'Subtract 1 throughout and multiply by 4 to obtain 0 ≤ x < 8.'],
  ['An indicator lights when 2 < 0.5x − 1 ≤ 6. Which input interval lights it?', '(6, 14]', ['[6, 14)', '(2, 10]', '[6, 14]'],
    'Add 1 throughout and multiply by 2 to obtain 6 < x ≤ 14.'],
]);

graphFamily('top-absolute-value', 'Absolute-value equations', 'branch-product', [
  ['Find the product of the two roots of |x − 3| = 5.', '−16', ['16', '−10', '6'],
    'The roots are 8 and −2. Their product is −16.'],
  ['Find the product of the two roots of |2x + 4| = 6.', '−5', ['5', '−4', '−20'],
    'The two branches yield 1 and −5, with product −5.'],
]);
graphFamily('top-absolute-value', 'Distance interpretation', 'equidistant', [
  ['At which x are the distances to −8 and 4 equal?', '−2', ['2', '6', '−6'],
    'Average the two coordinates to find the midpoint (−8 + 4)/2 = −2.'],
  ['At which x are the distances to 3 and 10 equal?', '6.5', ['3.5', '7', '13'],
    'The midpoint is (3 + 10)/2 = 6.5, at distance 3.5 from either point.'],
]);
graphFamily('top-absolute-value', 'Absolute-value equations', 'variable-right', [
  ['Solve |x − 5| = x + 1.', 'x = 2', ['x = −2', 'x = 3', 'No solution'],
    'For x < 5 solve 5 − x = x + 1, giving 2. For x ≥ 5 the equation would require −5 = 1.'],
  ['Solve |x + 4| = 2 − x.', 'x = −1', ['x = 1', 'x = −3', 'No solution'],
    'For x ≥ −4 solve x + 4 = 2 − x, giving −1. The other branch would require −4 = 2.'],
]);
graphFamily('top-absolute-value', 'Inside inequalities', 'shifted-window', [
  ['Solve 2|x + 4| + 3 ≤ 9.', '[−7, −1]', ['[1, 7]', '(−7, −1)', '[−10, 2]'],
    'Isolate the absolute value to get |x + 4| ≤ 3. Center the closed interval at −4.'],
  ['Solve 3|x − 6| − 1 < 5.', '(4, 8)', ['[4, 8]', '(−8, −4)', '(0, 12)'],
    'Add 1 and divide by 3 to get |x − 6| < 2. The endpoints 4 and 8 are open.'],
]);
graphFamily('top-absolute-value', 'Outside inequalities', 'negative-multiplier', [
  ['Solve 9 − 2|x| < 3.', 'x < −3 or x > 3', ['−3 < x < 3', 'x ≤ −3 or x ≥ 3', 'x > 3 only'],
    'Subtract 9 and divide by −2 to get |x| > 3. Either outer ray is allowed.'],
  ['Solve 1 − 4|x| ≤ −7.', 'x ≤ −2 or x ≥ 2', ['−2 ≤ x ≤ 2', 'x < −2 or x > 2', 'x ≥ 2 only'],
    'Divide −4|x| ≤ −8 by −4. The result |x| ≥ 2 includes both boundary values.'],
]);
graphFamily('top-absolute-value', 'Boundary cases', 'zero-distance', [
  ['How many solutions does |x − 1| + |x + 1| ≤ 0 have?', 'None', ['One', 'Two', 'Infinitely many'],
    'Both terms would have to vanish at the same input. Their zeros are different.'],
  ['Which real x satisfy |x − 2| + |2x − 4| ≤ 0?', 'x = 2 only', ['x ≤ 2', 'x = −2 or 2', 'No real x'],
    'The left side is 3|x − 2|. It is never negative and vanishes only at x = 2.'],
]);
graphFamily('top-absolute-value', 'ECE tolerance', 'voltage-center', [
  ['An accepted voltage band is [2.8, 3.6] V. Which condition describes it?', '|V − 3.2| ≤ 0.4', ['|V − 3.2| < 0.4', '|V − 3.2| ≤ 0.8', '|V + 3.2| ≤ 0.4'],
    'The midpoint is 3.2 V and the half-width is 0.4 V. Include both endpoints.'],
  ['A gain must lie in (18, 26). Which condition describes it?', '|G − 22| < 4', ['|G − 22| ≤ 4', '|G − 22| < 8', '|G + 22| < 4'],
    'The center is 22 and the radius is 4. The interval is open at both ends.'],
]);
graphFamily('top-absolute-value', 'ECE tolerance', 'percent-error', [
  ['A nominal 200 Ω resistor measures 207 Ω. What minimum symmetric percentage tolerance includes it?', '3.5%', ['7%', '0.35%', '1.75%'],
    'Divide the absolute deviation 7 Ω by the nominal 200 Ω and multiply by 100.'],
  ['A nominal 80 MHz oscillator measures 79 MHz. What minimum symmetric percentage tolerance includes it?', '1.25%', ['1%', '0.8%', '2.5%'],
    'The absolute error is 1 MHz. The relative error is 1/80, or 1.25%.'],
]);
graphFamily('top-absolute-value', 'ECE tolerance', 'offset-calibration', [
  ['A reading has an offset of +0.2 V. If |(V + 0.2) − 5| ≤ 0.1, what is the largest allowed V?', '4.9 V', ['5.1 V', '5.3 V', '4.7 V'],
    'The upper limit for V + 0.2 is 5.1 V. Subtract 0.2 V to obtain 4.9 V.'],
  ['A reading has an offset of −0.3 V. If |(V − 0.3) − 8| ≤ 0.2, what is the smallest allowed V?', '8.1 V', ['7.5 V', '7.8 V', '8.5 V'],
    'The lower limit for V − 0.3 is 7.8 V. Add 0.3 V to obtain 8.1 V.'],
]);

graphFamily('top-simultaneous-linear', '2×2 substitution/elimination', 'sys-substitute', [
  ['If x = 4 − y and 3x + y = 2, find x.', '−1', ['1', '5', '−5'],
    'Insert 4 − y for x. Then 12 − 2y = 2 gives y = 5, so x = −1.'],
  ['If y = 2 − 3x and 2x + y = 6, find y.', '14', ['−4', '−10', '10'],
    'Combining terms gives 2 − x = 6, so x = −4 and y = 2 + 12 = 14.'],
]);
graphFamily('top-simultaneous-linear', 'Elimination', 'sys-cancel', [
  ['Given 4u + 3v = 14 and 2u − 3v = −2, what is u?', '2', ['−2', '3', '4'],
    'The v-terms cancel on addition, leaving 6u = 12 and hence u = 2.'],
  ['Given 7u + 2v = 3 and 7u − 4v = 15, what is v?', '−2', ['2', '−3', '3'],
    'Subtract the second row from the first to get 6v = −12. Thus v = −2.'],
]);
graphFamily('top-simultaneous-linear', 'Three variables', 'sys-triple', [
  ['Find z when x + y = 8, y + z = 7 and z + x = 5.', '2', ['4', '5', '10'],
    'Add the last two equations and subtract the first. Then 2z = 7 + 5 − 8 = 4, so z = 2.'],
  ['Find x when x + y = 11, y + z = 9 and z + x = 6.', '4', ['7', '2', '8'],
    'Add the first and third sums and subtract the second. This gives 2x = 8.'],
]);
graphFamily('top-simultaneous-linear', 'System classification', 'sys-slope', [
  ['Which m makes y = mx − 4 parallel to but distinct from 5x + 2y = 8?', '−5/2', ['5/2', '−2/5', '4'],
    'Isolate y to get y = −5x/2 + 4. The slopes must match and the intercepts already differ.'],
  ['Which m makes y = mx + 7 parallel to but distinct from 4y − 3x = 8?', '3/4', ['−3/4', '4/3', '2'],
    'The second line is y = 3x/4 + 2. Matching its slope leaves different intercepts.'],
]);
graphFamily('top-simultaneous-linear', 'Inconsistent systems', 'sys-contradiction', [
  ['For which c is the system x − 3y = 8 and −2x + 6y = c consistent?', '−16', ['16', '−8', '4'],
    'The second left side is −2 times the first. Its constant must equal −2(8).'],
  ['Which c prevents a contradiction between 6x + 9y = 12 and 2x + 3y = c?', '4', ['36', '−4', '3'],
    'Divide the entire first equation by 3 to obtain 2x + 3y = 4.'],
]);
graphFamily('top-simultaneous-linear', 'System classification', 'sys-line-pair', [
  ['How many common points do 3x = 12 and x + 0y = 4 have?', 'Infinitely many', ['None', 'One', 'Two'],
    'Both equations describe the vertical line x = 4, with y free to vary.'],
  ['Where do the lines 5y = 15 and 2x = −6 intersect?', '(−3, 3)', ['(3, −3)', '(3, 3)', '(−3, −3)'],
    'The horizontal line has y = 3 and the vertical line has x = −3, so their common point is (−3, 3).'],
]);
graphFamily('top-simultaneous-linear', 'Determinants', 'sys-singular', [
  ['At what k does the coefficient determinant vanish for kx + 4y = 1 and 3x + 2y = 7?', '6', ['−6', '12', '3'],
    'Set the determinant 2k − 12 equal to zero. Dividing by 2 gives k = 6.'],
  ['At what k does the coefficient determinant vanish for 5x − 2y = 3 and 10x + ky = 9?', '−4', ['4', '−2', '2'],
    'The determinant is 5k − (−2)(10) = 5k + 20, which vanishes at k = −4.'],
]);
graphFamily('top-simultaneous-linear', 'Cramer determinant', 'sys-column', [
  ['For 2x + 3y = 11 and −x + 4y = 5, compute Dᵧ in row order.', '21', ['−1', '29', '11'],
    'Replace the y-column with 11 and 5. The determinant is 2(5) − 11(−1) = 21.'],
  ['For 3x − 2y = 8 and 5x + y = 1, compute Dᵧ in row order.', '−37', ['37', '13', '10'],
    'Use 8 and 1 as the second column. This gives 3(1) − 8(5) = −37.'],
]);
graphFamily('top-simultaneous-linear', 'Cramer’s Rule', 'sys-ratio', [
  ['A system has D = 8 and solution (−3, 5). What is Dₓ?', '−24', ['24', '40', '−8/3'],
    'From x = Dₓ/D, multiply x by 8 to recover Dₓ = −24.'],
  ['A system has D = −12 and solution (2, −1/3). What is Dᵧ?', '4', ['−4', '−24', '36'],
    'Use Dᵧ = yD. Multiplying −1/3 by −12 gives 4.'],
]);
graphFamily('top-simultaneous-linear', 'Nonlinear systems', 'sys-product', [
  ['If xy = 12 and x + y = 8, what is the larger possible x?', '6', ['2', '4', '8'],
    'Solve x(8 − x) = 12. Factoring gives (x − 2)(x − 6) = 0, so the larger root is 6.'],
  ['If xy = −15 and x + y = 2, what is the smaller possible x?', '−3', ['−5', '3', '5'],
    'Using y = 2 − x gives x² − 2x − 15 = 0. The roots are −3 and 5.'],
]);
graphFamily('top-simultaneous-linear', 'Nonlinear systems', 'sys-tangent', [
  ['For which h does y = h touch y = (x − 4)² + 3 at exactly one point?', '3', ['4', '−4', '−3'],
    'The parabola reaches its minimum value 3 only at x = 4. A horizontal tangent passes through that vertex.'],
  ['For which h does y = h touch y = 7 − (x + 2)² at exactly one point?', '7', ['2', '−2', '−7'],
    'The maximum output is 7 at x = −2. Only this height yields a single intersection.'],
]);
graphFamily('top-simultaneous-linear', 'Nonlinear systems', 'sys-circle-line', [
  ['On x² + y² = 50 with y = x, which point has positive x?', '(5, 5)', ['(−5, −5)', '(5, −5)', '(25, 25)'],
    'Substitute y = x to get 2x² = 50. Choose x = 5 and then y = 5.'],
  ['On x² + y² = 20 with y = −2x, which point has negative x?', '(−2, 4)', ['(2, −4)', '(−2, −4)', '(−4, 2)'],
    'The equation reduces to 5x² = 20. Choose x = −2, so y = 4.'],
]);
graphFamily('top-simultaneous-linear', 'ECE application', 'sys-node', [
  ['A 14 mA input splits into A and B. A carries 4 mA more than B. How much does A carry?', '9 mA', ['5 mA', '10 mA', '7 mA'],
    'Add A + B = 14 and A − B = 4 in mA to get 2A = 18.'],
  ['Two branches feed a 21 mA output. Branch B carries twice the current in A. Find A.', '7 mA', ['14 mA', '10.5 mA', '3 mA'],
    'With B = 2A, current balance gives 3A = 21 mA, so A = 7 mA.'],
]);
graphFamily('top-simultaneous-linear', 'ECE application', 'sys-loops', [
  ['Mesh currents in amperes obey 4I₁ − I₂ = 11 and −I₁ + 3I₂ = 0. Find I₁.', '3 A', ['1 A', '4 A', '11 A'],
    'The second row gives I₁ = 3I₂. Then 11I₂ = 11, so I₂ = 1 A and I₁ = 3 A.'],
  ['Mesh currents in amperes obey 5I₁ − 2I₂ = 16 and −2I₁ + 4I₂ = 0. Find I₂.', '2 A', ['4 A', '8 A', '1 A'],
    'Insert I₁ = 2I₂ into the first equation. Then 8I₂ = 16, giving I₂ = 2 A.'],
]);
graphFamily('top-simultaneous-linear', 'ECE application', 'sys-calibration', [
  ['An amplifier obeys Vout = G Vin + b. Inputs of 1 V and 3 V give 5 V and 13 V. Find G.', '4', ['5', '3', '8'],
    'Subtract the two output equations to remove b. Then 2G = 8 and G = 4.'],
  ['An amplifier obeys Vout = G Vin + b. Inputs of −1 V and 2 V give −5 V and 4 V. Find G.', '3', ['−3', '2', '9'],
    'The output difference is 9 V for a 3 V input change. Subtracting cancels b and gives G = 3.'],
]);

graphFamily('top-complex-numbers', 'Rectangular form', 'cx-coordinates', [
  ['Which complex number is on the real axis, 7 units left of the origin?', '−7', ['7', '−7i', '7i'],
    'A point on the real axis has imaginary coordinate zero. Moving left gives real coordinate −7.'],
  ['Which complex number is on the imaginary axis, 6 units below the origin?', '−6i', ['6i', '−6', '6'],
    'A point on the imaginary axis has real coordinate zero. Moving down gives imaginary coordinate −6.'],
]);

graphFamily('top-complex-numbers', 'Powers of i', 'cx-cycle', [
  ['Evaluate i¹¹⁸ / i¹¹⁵.', '−i', ['i', '1', '−1'],
    'Subtract exponents to get i³. Since i² = −1, the quotient equals −i.'],
  ['Evaluate i⁸⁷ · i⁶⁶ + 2.', '2 + i', ['2 − i', '1', '3'],
    'Adding exponents gives 153 = 4(38) + 1, so the product is i. Adding 2 gives 2 + i.'],
]);

graphFamily('top-complex-numbers', 'Multiplication', 'cx-rotate', [
  ['What is the image of −3 + 5i after multiplication by i?', '−5 − 3i', ['5 + 3i', '5 − 3i', '−3 − 5i'],
    'Multiplying by i sends (a, b) to (−b, a). Here the new coordinates are (−5, −3).'],
  ['What is the image of 4 − 7i after multiplication by −i?', '−7 − 4i', ['7 + 4i', '7 − 4i', '−4 − 7i'],
    'Multiplying by −i sends (a, b) to (b, −a), giving (−7, −4).'],
]);

graphFamily('top-complex-numbers', 'Conjugates', 'cx-midpoint', [
  ['What is the midpoint of z = −6 + 4i and its conjugate?', '−6', ['4i', '−6 − 4i', '0'],
    'The imaginary parts average to zero. Both real parts equal −6.'],
  ['What is the midpoint of z = 5 − 8i and its conjugate?', '5', ['−8i', '−5', '0'],
    'The endpoints share the real coordinate 5. Their imaginary coordinates −8 and 8 average to zero.'],
]);

graphFamily('top-complex-numbers', 'Conjugate product', 'cx-norm', [
  ['If z times its conjugate equals 34 and Re(z) = 3, what is |Im(z)|?', '5', ['25', '7', '4'],
    'The conjugate product is 9 + b². Then b² = 25, so |b| = 5.'],
  ['If z times its conjugate equals 65 and Im(z) = −4, what is |Re(z)|?', '7', ['49', '9', '4'],
    'The product is a² + 16, so a² = 49 and |a| = 7.'],
]);

graphFamily('top-complex-numbers', 'Conjugates', 'cx-scale-conjugate', [
  ['For z = 2 − 5i, find the conjugate of iz.', '5 − 2i', ['−5 + 2i', '5 + 2i', '2 + 5i'],
    'First compute iz = 5 + 2i. Conjugation then reverses only the imaginary component.'],
  ['For z = −1 + 4i, find the conjugate of −iz.', '4 − i', ['4 + i', '−4 − i', '−1 − 4i'],
    'Multiplication gives −iz = 4 + i. Its conjugate is 4 − i.'],
]);

graphFamily('top-complex-numbers', 'Negative square roots', 'cx-principal-root', [
  ['Evaluate √(−98) / √2 using principal roots.', '7i', ['−7i', '49i', '7'],
    'The numerator is 7√2 i. Dividing by the positive real root √2 gives 7i.'],
  ['Evaluate √(−75) / √3 using principal roots.', '5i', ['−5i', '25i', '5'],
    'Rewrite the numerator as 5√3 i. The real denominator then cancels the factor √3.'],
]);

graphFamily('top-complex-numbers', 'Complex quadratic roots', 'cx-discriminant', [
  ['How many distinct nonreal roots does 3z² + 2z + 1 = 0 have?', 'Two', ['None', 'One', 'Three'],
    'The discriminant is 4 − 12 = −8. A negative discriminant yields two distinct nonreal roots.'],
  ['How many distinct nonreal roots does z² + 10z + 24 = 0 have?', 'None', ['One', 'Two', 'Four'],
    'The discriminant is 100 − 96 = 4, so both roots are real.'],
]);

graphFamily('top-complex-numbers', 'Complex quadratic roots', 'cx-recover-pair', [
  ['A monic quadratic with real coefficients has root −2 + i. What is its constant term?', '5', ['3', '−5', '4'],
    'Its other root is −2 − i. Their product equals the constant term, (−2)² + 1² = 5.'],
  ['A monic quadratic with real coefficients has root 4 − 3i. What is its constant term?', '25', ['7', '−25', '16'],
    'The conjugate 4 + 3i is the other root. Their product gives the constant term 16 + 9 = 25.'],
]);

graphFamily('top-complex-numbers', 'Polar conversion', 'cx-quadrant', [
  ['Find the angle in [0°, 360°) of −1 + √3 i.', '120°', ['60°', '240°', '300°'],
    'The reference angle is 60°. Negative real and positive imaginary components put the argument in quadrant II.'],
  ['Find the argument of 1 − i in [0°, 360°).', '315°', ['45°', '135°', '225°'],
    'Equal coordinate magnitudes give a 45° reference angle. The point is in quadrant IV, so the angle is 360° − 45° = 315°.'],
]);

graphFamily('top-complex-numbers', 'Polar conversion', 'cx-project', [
  ['What is the real component of 10∠240°?', '−5', ['5', '−5√3', '5√3'],
    'Use r cos θ. Cosine at 240° equals −1/2, giving a real component of −5.'],
  ['What is the imaginary coefficient of 8∠150°?', '4', ['−4', '−4√3', '4√3'],
    'Use r sin θ. Sine at 150° equals 1/2, giving an imaginary coefficient of 4.'],
]);

graphFamily('top-complex-numbers', 'Polar multiplication', 'cx-combine', [
  ['Compute (5∠290°)(2∠120°) with an angle in [0°, 360°).', '10∠50°', ['10∠170°', '7∠50°', '10∠310°'],
    'The product has magnitude 10 and angle 410°, equivalent to 50°.'],
  ['Compute (12∠40°)/(3∠130°) with an angle in [0°, 360°).', '4∠270°', ['4∠90°', '4∠170°', '9∠270°'],
    'The quotient has magnitude 4 and argument −90°, equivalent to 270°.'],
]);

graphFamily('top-complex-numbers', 'De Moivre’s theorem', 'cx-power', [
  ['Which rectangular number is (√3 ∠30°)⁶?', '−27', ['27', '−9', '27i'],
    'Raise √3 to the sixth power to get 27. Multiply 30° by 6 to get 180°.'],
  ['Which rectangular number is (√2 ∠45°)⁶?', '−8i', ['8i', '−8', '8'],
    'The magnitude is (√2)⁶ = 8. The new direction is 270°, along the negative imaginary axis.'],
]);

graphFamily('top-complex-numbers', 'Nth roots', 'cx-spacing', [
  ['What is the angular spacing between consecutive fifth roots of 32i?', '72°', ['36°', '60°', '90°'],
    'Five equally spaced arguments complete 360°, so each gap is 360°/5.'],
  ['What is the angular spacing between consecutive sixth roots of 64?', '60°', ['30°', '72°', '120°'],
    'Six equally spaced arguments complete 360°, so each gap is 360°/6.'],
]);

graphFamily('top-complex-numbers', 'Nth roots', 'cx-candidate', [
  ['Which candidate is a fourth root of −16?', '2∠135°', ['2∠90°', '4∠135°', '2∠0°'],
    'Raise the candidate to the fourth power. Its magnitude becomes 16 and its argument 540°, equivalent to 180°.'],
  ['Which candidate is a cube root of 64i?', '4∠150°', ['4∠90°', '8∠150°', '4∠60°'],
    'Cubing gives magnitude 64 and argument 450°, equivalent to 90°.'],
]);

graphFamily('top-complex-numbers', 'ECE application', 'cx-phase', [
  ['Voltage has phase 65° and current has phase 20°. What is the phase of impedance?', '45°', ['85°', '−45°', '25°'],
    'Impedance is voltage divided by current. Subtract the current phase from the voltage phase.'],
  ['Voltage has phase −10° and current has phase 35°. What is the phase of impedance in (−180°, 180°]?', '−45°', ['25°', '45°', '−25°'],
    'From Z = V/I, the impedance phase is −10° − 35° = −45°.'],
]);

graphFamily('top-complex-numbers', 'ECE application', 'cx-phasor-sum', [
  ['Add voltage phasors 5∠0° V and 5∠180° V at the same frequency and reference.', '0 V', ['10∠180° V', '10∠0° V', '5∠90° V'],
    'The rectangular values are 5 and −5, so their sum is the zero phasor.'],
  ['Add voltage phasors 2∠0° V and 2∠90° V at the same frequency and reference.', '2 + j2 V', ['4∠90° V', '4∠45° V', '2 − j2 V'],
    'Convert to rectangular components before adding. The first contributes 2 and the second j2.'],
]);

graphFamily('top-complex-numbers', 'ECE application', 'cx-voltage-impedance', [
  ['A load draws 2∠15° A RMS from 14∠55° V RMS. Find its impedance.', '7∠40° Ω', ['7∠70° Ω', '12∠40° Ω', '7∠−40° Ω'],
    'Divide voltage by current. The magnitude is 14/2 and the phase difference is 55° − 15°.'],
  ['A load draws 4∠20° A RMS from 20∠−15° V RMS. Find its impedance.', '5∠−35° Ω', ['5∠5° Ω', '16∠−35° Ω', '5∠35° Ω'],
    'The voltage-to-current ratio has magnitude 20/4 and phase −15° − 20°.'],
]);

graphFamily('top-matrices', 'Dimensions', 'mat-transpose-position', [
  ['A is 4×2. Where does its entry in row 4, column 1 appear in Aᵀ?', 'Row 1, column 4', ['Row 4, column 1', 'Row 2, column 4', 'Row 1, column 2'],
    'Transposition interchanges the row and column indices.'],
  ['B is 2×5. Where does its entry in row 2, column 5 appear in Bᵀ?', 'Row 5, column 2', ['Row 2, column 5', 'Row 1, column 5', 'Row 5, column 1'],
    'The original column becomes the row and the original row becomes the column.'],
]);

graphFamily('top-matrices', 'Addition', 'mat-missing-entry', [
  ['Entry (2, 3) of A + B is 8. The same entry of A is −3. What is the entry of B?', '11', ['5', '−11', '−5'],
    'At the selected position, −3 + b = 8, so b = 11.'],
  ['Entry (3, 1) of A − B is −4. The same entry of B is 7. What is the entry of A?', '3', ['−11', '11', '−3'],
    'The component equation is a − 7 = −4. Add 7 to obtain a = 3.'],
]);

graphFamily('top-matrices', 'Scalar multiplication', 'mat-entry-linear-combination', [
  ['A₁₁ = 4 and B₁₁ = −3. What is entry (1, 1) of A + 2B?', '−2', ['2', '−10', '1'],
    'Apply the scalar at that position and add. The calculation is 4 + 2(−3) = −2.'],
  ['A₂₂ = −5 and B₂₂ = 2. What is entry (2, 2) of 3A − B?', '−17', ['−13', '−7', '17'],
    'Scale the A entry, then subtract the B entry to get 3(−5) − 2 = −17.'],
]);

graphFamily('top-matrices', 'Compatibility', 'mat-rectangular-order', [
  ['A is 5×2 and B is 2×5. What are the dimensions of BA?', '2×2', ['5×5', '2×5', '5×2'],
    'BA multiplies a 2×5 matrix by a 5×2 matrix. Retain the outer dimensions.'],
  ['P is 3×1 and Q is 1×3. What are the dimensions of PQ?', '3×3', ['1×1', '3×1', '1×3'],
    'The inner dimensions are both 1. The product has 3 rows and 3 columns.'],
]);

graphFamily('top-matrices', 'Matrix product', 'mat-inner-product', [
  ['Find the product of row [−2, 0, 4] and column [5, −3, 2]ᵀ.', '−2', ['18', '2', '−10'],
    'The dot product is (−2)(5) + 0(−3) + 4(2) = −10 + 8 = −2.'],
  ['Find the product of row [1, 5, −3] and column [4, −2, −2]ᵀ.', '0', ['−12', '20', '−6'],
    'Compute 1(4) + 5(−2) + (−3)(−2) = 4 − 10 + 6 = 0.'],
]);

graphFamily('top-matrices', 'Multiplication', 'mat-identity-factor', [
  ['Let A = [[2, −3], [1, 5]] and O be the 2×2 zero matrix. What is entry (1, 2) of (A + O)I₂?', '−3', ['0', '3', '1'],
    'The zero matrix adds nothing. Right multiplication by the identity preserves the entries of A.'],
  ['Let B = [[−4, 6], [−2, 3]] and I₂ be the identity. What is entry (2, 1) of I₂B + B?', '−4', ['−2', '0', '4'],
    'I₂B = B, so the sum is 2B. Double the original entry −2 to obtain −4.'],
]);

graphFamily('top-matrices', 'Determinants', 'mat-compare-row-scalings', [
  ['det(A) = 7. Swap two rows, then multiply one row by 3. What is the final determinant?', '−21', ['21', '−7', '10'],
    'The swap multiplies the determinant by −1, and the row scaling multiplies it by 3.'],
  ['det(B) = −5. Multiply one row by −2, then add a multiple of that row to another row. What is the final determinant?', '10', ['−10', '−5', '5'],
    'Scaling gives (−2)(−5) = 10. The row addition preserves that result.'],
]);

graphFamily('top-matrices', 'Determinant', 'mat-triangular-product', [
  ['A lower triangular 3×3 matrix has diagonal [−2, −1, 5]. What is its determinant?', '10', ['−10', '2', '4'],
    'The product of the diagonal entries is (−2)(−1)(5) = 10.'],
  ['A lower triangular 3×3 matrix has diagonal [3, 0, −7]. What is its determinant?', '0', ['−21', '21', '−4'],
    'A zero diagonal factor makes the triangular matrix determinant zero.'],
]);

graphFamily('top-matrices', 'Invertibility', 'mat-det-parameter', [
  ['Find k so [[5, 2], [k, 4]] has determinant 12.', '4', ['−4', '8', '2'],
    'The determinant is 20 − 2k. Setting it to 12 gives 2k = 8.'],
  ['Find k so [[k, −3], [2, 5]] has determinant −9.', '−3', ['3', '−15', '−3/5'],
    'The determinant is 5k − (−3)(2) = 5k + 6. Solving 5k + 6 = −9 gives k = −3.'],
]);

graphFamily('top-matrices', 'Inverse matrices', 'mat-inverse-entry-sign', [
  ['A = [[4, −2], [3, 1]]. Find (A⁻¹)₁₂.', '1/5', ['−1/5', '2/3', '−3/10'],
    'The determinant is 4 + 6 = 10. Negate the top-right entry to get 2/10.'],
  ['B = [[2, 3], [−4, 1]]. Find (B⁻¹)₂₁.', '2/7', ['−2/7', '3/14', '−3/14'],
    'The determinant is 2 + 12 = 14. Negate the bottom-left entry to get 4/14.'],
]);

graphFamily('top-matrices', 'Inverse matrices', 'mat-check-identity', [
  ['For A = [[1, 3], [0, 1]], which candidate C gives AC = I?', '[[1, −3], [0, 1]]', ['[[1, 3], [0, 1]]', '[[1, 0], [−3, 1]]', '[[1, 0], [3, 1]]'],
    'The negative of the upper-right entry cancels the shear. The other entries give the identity.'],
  ['For B = [[1, 0], [−2, 1]], which candidate C gives BC = I?', '[[1, 0], [2, 1]]', ['[[1, 0], [−2, 1]]', '[[1, 2], [0, 1]]', '[[1, −2], [0, 1]]'],
    'The lower-left entry of BC is −2 + 2 = 0, and the two diagonal entries are 1.'],
]);

graphFamily('top-matrices', 'Inverse matrices', 'mat-inverse-scaling', [
  ['If A⁻¹ = [[2, 1], [0, 4]], find entry (1, 2) of (2A)⁻¹.', '1/2', ['2', '−1/2', '1'],
    'Scale the inverse by the reciprocal. The entry is (1/2)(1).'],
  ['If B⁻¹ = [[4, −2], [1, 5]], find entry (1, 1) of (−2B)⁻¹.', '−2', ['−8', '2', '−1/8'],
    'The inverse of −2B is (−1/2)B⁻¹, so multiply the top-left entry 4 by −1/2.'],
]);

graphFamily('top-matrices', 'Augmented matrices', 'mat-missing-coefficients', [
  ['Which augmented row represents x − 6z = −4 when columns are ordered x, y, z?', '[1, 0, −6 | −4]', ['[1, −6, 0 | −4]', '[0, 1, −6 | −4]', '[1, 0, −4 | −6]'],
    'The coefficient of y is zero, the coefficient of z is −6, and the constant is −4.'],
  ['Which augmented row represents 3y + z = 7 when columns are ordered x, y, z?', '[0, 3, 1 | 7]', ['[3, 1, 0 | 7]', '[0, 1, 3 | 7]', '[0, 3, 7 | 1]'],
    'The coefficient of x is zero. Keep the 3 in the y-column and 7 after the augmentation bar.'],
]);

graphFamily('top-matrices', 'Row operations', 'mat-row-replacement', [
  ['Apply R₂ ← R₂ + 3R₁ to rows [2, 1 | −4] and [−6, 5 | 3]. What is the new second row?', '[0, 8 | −9]', ['[0, 8 | 3]', '[0, 2 | 15]', '[−12, 8 | −9]'],
    'Add [6, 3 | −12] to [−6, 5 | 3], including the constants.'],
  ['Apply R₂ ← R₂ − 2R₁ to rows [3, −2 | 1] and [6, 4 | 9]. What is the new second row?', '[0, 8 | 7]', ['[0, 0 | 7]', '[0, 8 | 9]', '[12, 8 | 11]'],
    'Subtract [6, −4 | 2] from the second row to get [0, 8 | 7].'],
]);

graphFamily('top-matrices', 'Solving systems', 'mat-reduced-system-classification', [
  ['The reduced rows are [1, 2 | 4] and [0, 0 | 5]. How many solutions are there?', 'None', ['One', 'Two', 'Infinitely many'],
    'The last row asserts 0 = 5, so no pair satisfies the system.'],
  ['For variables x and y, reduced augmented rows are [0, 1 | 4] and [0, 0 | 0]. Which ordered pairs solve the system?', '(t, 4) for all real t', ['(4, t) for all real t', '(0, 4) only', 'No ordered pairs'],
    'The first row fixes y = 4. The second says 0 = 0, so x is free and the solutions are (t, 4).'],
]);

graphFamily('top-matrices', 'ECE application', 'mat-mesh-sign', [
  ['For two clockwise meshes sharing 3 Ω, what is the off-diagonal coefficient in each mesh equation?', '−3 Ω', ['3 Ω', '0 Ω', '6 Ω'],
    'The shared branch current in one loop direction is its own mesh current minus the other.'],
  ['Two clockwise meshes share no resistance. What is the off-diagonal coefficient in the resistive mesh matrix?', '0 Ω', ['1 Ω', '−1 Ω', 'The sum of the loop resistances'],
    'With no shared resistance, neither mesh current contributes to the resistive drop in the other loop.'],
]);

graphFamily('top-matrices', 'ECE application', 'mat-output-vector', [
  ['A sensor mixer has first gain row [3, −2]. For input [1, 4]ᵀ V, what is output 1?', '−5 V', ['11 V', '5 V', '−8 V'],
    'Dot the first gain row with the input vector to obtain 3(1) − 2(4) = −5 V.'],
  ['A sensor mixer has second gain row [−2, 4]. For input [3, −1]ᵀ V, what is output 2?', '−10 V', ['−2 V', '10 V', '−4 V'],
    'Dot the second row with the input vector to obtain −2(3) + 4(−1) = −10 V.'],
]);

graphFamily('top-matrices', 'ECE application', 'mat-mesh-double-source', [
  ['For fixed invertible R, a source vector V yields I = [2, −1]ᵀ A. What currents does source vector 3V yield?', '[6, −3]ᵀ A', ['[6, 3]ᵀ A', '[2/3, −1/3]ᵀ A', '[5, 2]ᵀ A'],
    'Because R is fixed, I = R⁻¹V scales by the same factor as the entire voltage vector.'],
  ['For fixed invertible R, a source vector V yields I = [−3, 5]ᵀ A. What currents does source vector −V yield?', '[3, −5]ᵀ A', ['[−3, −5]ᵀ A', '[−3, 5]ᵀ A', '[3, 5]ᵀ A'],
    'Negating the entire source vector negates each entry of R⁻¹V.'],
]);

graphFamily('top-partial-fractions', 'Proper expressions', 'pf-degree', [
  ['With numerator degree 4 and denominator degree 4, what is the first step?', 'Polynomial division', ['Choose quadratic numerators', 'Set x = 0 immediately', 'Differentiate the denominator'],
    'Equal degrees make the fraction improper. Separate a constant quotient before decomposing the remainder.'],
  ['What is the smallest possible denominator degree of a proper rational fraction with numerator degree 5?', '6', ['5', '4', '10'],
    'The denominator degree must strictly exceed 5. The smallest integer that qualifies is 6.'],
]);

graphFamily('top-partial-fractions', 'Improper expressions', 'pf-quotient', [
  ['What is the polynomial quotient of (x³ + 5x − 4)/(x² + 2)?', 'x', ['x + 3', 'x − 4', '1'],
    'Subtract x(x² + 2). The remainder is 3x − 4, so division stops.'],
  ['What is the polynomial quotient of (2x³ + x² − 2)/(x² − 1)?', '2x + 1', ['2x − 1', '2x', 'x + 2'],
    'Subtract (2x + 1)(x² − 1), leaving 2x − 1 of degree below two.'],
]);

graphFamily('top-partial-fractions', 'Improper rational expression', 'pf-remainder', [
  ['When x² − 2x + 7 is divided by x − 4, what is the remainder?', '15', ['7', '−1', '31'],
    'Evaluate the numerator at x = 4 to get 16 − 8 + 7 = 15.'],
  ['When 2x² + x + 3 is divided by x + 3, what is the remainder?', '18', ['24', '12', '0'],
    'Evaluate the numerator at x = −3 to get 18 − 3 + 3 = 18.'],
]);

graphFamily('top-partial-fractions', 'Distinct linear factors', 'pf-factor-template', [
  ['Which standard partial-fraction template splits 1/(x² + x − 12) into terms over its distinct linear factors?', 'A/(x + 4) + B/(x − 3)', ['A/(x − 4) + B/(x + 3)', 'A/(x + 6) + B/(x − 2)', '(Ax + B)/(x² + x − 12)'],
    'The sum of 4 and −3 is 1 and their product is −12, giving the two linear factors.'],
  ['Which standard partial-fraction template splits 1/(x² − 2x − 15) into terms over its distinct linear factors?', 'A/(x − 5) + B/(x + 3)', ['A/(x + 5) + B/(x − 3)', 'A/(x − 15) + B/(x + 1)', '(Ax + B)/(x² − 2x − 15)'],
    'Factor as (x − 5)(x + 3) and assign each factor its own constant.'],
]);

graphFamily('top-partial-fractions', 'Distinct linear setup', 'pf-isolate', [
  ['In P(x)/[(x − 7)(3x + 2)] = A/(x − 7) + B/(3x + 2), which x isolates B after clearing denominators?', '−2/3', ['7', '2/3', '−7'],
    'The A term is multiplied by 3x + 2, so setting that factor to zero isolates B.'],
  ['In P(x)/[(2x − 3)(x + 6)] = A/(2x − 3) + B/(x + 6), which x isolates A after clearing denominators?', '3/2', ['−6', '−3/2', '6'],
    'The B term is multiplied by 2x − 3. Set 2x − 3 = 0 to remove that term.'],
]);

graphFamily('top-partial-fractions', 'Distinct linear factors', 'pf-three-quanta', [
  ['With denominator (x − 1)(x − 2)(x − 3), what multiplies the numerator above x − 2 after clearing?', '(x − 1)(x − 3)', ['(x − 1)(x − 2)', '(x − 2)(x − 3)', 'x − 2'],
    'Cancel the chosen factor x − 2 against the common denominator.'],
  ['With denominator (x + 2)(x − 3)(x + 5), what multiplies the numerator above x + 5 after clearing?', '(x + 2)(x − 3)', ['(x + 2)(x + 5)', '(x − 3)(x + 5)', 'x + 5'],
    'The multiplier is the product of the two factors absent from that term’s denominator.'],
]);

graphFamily('top-partial-fractions', 'Repeated linear setup', 'pf-required-powers', [
  ['How many constant numerators are required over the powers of 2x − 5 in (2x − 5)⁴?', '4', ['1', '2', '5'],
    'The template has a separate numerator over each power from 1 to 4.'],
  ["In the standard partial-fraction template for a proper rational function, the reduced denominator has the linear factor 3x+4 with multiplicity exactly 5. How many terms are assigned to this factor before solving for the coefficients?", "5", ["1", "3", "6"], "The template assigns one constant numerator to each denominator power (3x+4)ᵏ for k = 1, 2, 3, 4, and 5. That gives five terms."],
]);

graphFamily('top-partial-fractions', 'Repeated linear factors', 'pf-highest', [
  ['Find the coefficient of 1/(x + 3)² in the decomposition of (x + 10)/(x + 3)².', '7', ['−7', '10', '1'],
    'The cleared identity at x = −3 has only the highest-power coefficient on the right. The left side is 7.'],
  ['Find the coefficient of 1/(x − 4)³ in the decomposition of (3x − 1)/(x − 4)³.', '11', ['3', '−13', '−1'],
    'Clear the denominator and set x = 4. All lower-power terms vanish, leaving the coefficient 3(4) − 1 = 11.'],
]);

graphFamily('top-partial-fractions', 'Repeated linear factors', 'pf-missing-power', [
  ['After clearing denominators with (x − 6)⁴, what multiplies A from the term A/(x − 6)²?', '(x − 6)²', ['x − 6', '(x − 6)³', '1'],
    'Multiplying the fraction by (x − 6)⁴ leaves A times (x − 6)².'],
  ['After clearing denominators with (x + 7)⁵, what multiplies A from the term A/(x + 7)³?', '(x + 7)²', ['x + 7', '(x + 7)³', '1'],
    'Subtract the denominator exponent 3 from the common exponent 5.'],
]);

graphFamily('top-partial-fractions', 'Irreducible quadratic', 'pf-discriminant', [
  ['Which denominator is an irreducible quadratic over the reals?', 'x² + 6x + 10', ['x² + 6x + 9', 'x² + 6x + 8', 'x² + 6x + 5'],
    'Its discriminant is 36 − 40 = −4. The remaining discriminants are nonnegative.'],
  ['Which denominator is a product of real linear factors?', 'x² − 4x + 1', ['x² − 4x + 5', 'x² − 4x + 6', 'x² − 4x + 7'],
    'Its discriminant is 16 − 4 = 12, so it has two real roots.'],
]);

graphFamily('top-partial-fractions', 'Irreducible quadratic setup', 'pf-quadratic-degree', [
  ['For A(x)/(x² + x + 1)³ at the highest required power, what is the maximum degree of A(x)?', '1', ['0', '2', '5'],
    'The degree limit comes from the irreducible factor’s degree, which is 2 for every power.'],
  ['Across the two powers of x² + 16 in the standard real partial-fraction template for 1/(x² + 16)², how many independent numerator coefficients are available?', '4', ['2', '3', '8'],
    'Use (Ax + B)/(x² + 16) and (Cx + D)/(x² + 16)². The two linear numerators have four independent coefficients in the template.'],
]);

graphFamily('top-partial-fractions', 'Irreducible quadratic', 'pf-real-root-and-match', [
  ['If (x² + 3x + 5)/[x(x² + 5)] = A/x + (Bx + C)/(x² + 5), find C.', '3', ['5', '1', '0'],
    'Clearing gives right side (A + B)x² + Cx + 5A. Compare the x terms.'],
  ['If (2x² − 5x + 12)/[x(x² + 6)] = A/x + (Bx + C)/(x² + 6), find C.', '−5', ['5', '2', '0'],
    'The right side after clearing is (A + B)x² + Cx + 6A. The x coefficient is −5.'],
]);

graphFamily('top-partial-fractions', 'Mixed-factor setup', 'pf-term-and-unknown-count', [
  ['How many unknown coefficients are needed in the standard real partial-fraction template for 1/[(x + 1)³(x² + 8)]?', '5', ['3', '4', '7'],
    'The three powers of x + 1 each require a constant. The irreducible quadratic x² + 8 takes a linear numerator Ax + B, for 3 + 2 = 5 coefficients.'],
  ['How many unknown coefficients are needed in the standard real partial-fraction template for 1/[(x − 2)²(x² + 7)²]?', '6', ['4', '8', '3'],
    'The two powers of x − 2 need two constants. The two powers of x² + 7 each need a linear numerator, giving 2 + 2(2) = 6 coefficients.'],
]);

graphFamily('top-partial-fractions', 'Mixed-factor setup', 'pf-quadratic-multiplier', [
  ['For denominator (x − 4)²(x² + 1), what multiplies the numerator over x² + 1 after clearing?', '(x − 4)²', ['x − 4', 'x² + 1', '(x − 4)(x² + 1)'],
    'The entire repeated linear factor is missing from that term’s denominator.'],
  ['For denominator x(x² + 5)², what multiplies the numerator over x² + 5 after clearing?', 'x(x² + 5)', ['x', '(x² + 5)²', 'x² + 5'],
    'One copy of the quadratic cancels. Keep the second copy and the linear factor x.'],
]);

graphFamily('top-partial-fractions', 'Mixed-factor setup', 'pf-factor-count', [
  ['Which denominator requires a linear term, its squared counterpart, and one irreducible quadratic term?', '(x + 2)²(x² + 3)', ['(x + 2)(x² + 3)²', '(x + 2)³(x − 3)', '(x + 2)²(x² − 3)'],
    'The repeated linear factor contributes powers 1 and 2. The unrepeated irreducible quadratic contributes one term.'],
  ['Which denominator requires one distinct linear term and quadratic terms at powers 1 and 2?', '(x − 5)(x² + 2)²', ['(x − 5)²(x² + 2)', '(x − 5)(x² − 2)²', '(x − 5)²(x + 2)'],
    'The factor x² + 2 is irreducible, and its multiplicity is two.'],
]);

graphFamily('top-partial-fractions', 'Coefficient solving', 'pf-match-system', [
  ['Given 8x + 13 = A(x + 2) + B(x − 3), find A.', '37/5', ['3/5', '−37/5', '13/5'],
    'At x = 3 the B term vanishes, leaving 37 = 5A. Divide by 5.'],
  ['Given 7x − 9 = A(x − 4) + B(x + 1), find B.', '19/5', ['−19/5', '16/5', '9/5'],
    'At x = 4 the A term vanishes, leaving 19 = 5B. Divide by 5.'],
]);

graphFamily('top-partial-fractions', 'Recombination', 'pf-expand-numerator', [
  ['Combine 5/(x + 2) − 2/(x − 5). What is the numerator over (x + 2)(x − 5)?', '3x − 29', ['7x − 21', '3x + 29', '−3x + 29'],
    'Expand 5(x − 5) − 2(x + 2) to get 3x − 29.'],
  ['Combine −4/(x − 2) + 3/(x + 4). What is the numerator over (x − 2)(x + 4)?', '−x − 22', ['−x + 22', '7x + 10', 'x − 22'],
    'Expand −4(x + 4) + 3(x − 2) to get −x − 22.'],
]);

graphFamily('top-partial-fractions', 'Recombination', 'pf-retain-restriction', [
  ['After canceling x + 5 in (x + 5)/[(x + 5)(x − 8)], which extra restriction does cancellation hide?', 'x ≠ −5', ['x ≠ 5', 'x ≠ 8', 'x ≠ −8'],
    'The simplified denominator still excludes x = 8. The original also excluded x = −5.'],
  ['After canceling x − 6 in (x − 6)/[(x − 6)(x + 9)], which extra restriction does cancellation hide?', 'x ≠ 6', ['x ≠ −6', 'x ≠ 9', 'x ≠ −9'],
    'The canceled factor vanishes at x = 6 even though the simplified denominator is nonzero there.'],
]);

graphFamily('top-partial-fractions', 'ECE application', 'pf-laplace-coefficient', [
  ['In 12/[s(s + 3)] = A/s + B/(s + 3), what is B?', '−4', ['4', '−3', '12'],
    'After clearing, s = −3 gives 12 = −3B.'],
  ['In 18/[s(s + 6)] = A/s + B/(s + 6), what is A?', '3', ['−3', '6', '18'],
    'After clearing, s = 0 gives 18 = 6A.'],
]);

graphFamily('top-partial-fractions', 'ECE application', 'pf-pole-time', [
  ['Which time-domain function corresponds to 7/(s + 5) for t ≥ 0?', '7e⁻⁵ᵗ', ['7te⁻⁵ᵗ', '5e⁻⁷ᵗ', '7e⁵ᵗ'],
    'The first-power factor s + 5 gives e⁻⁵ᵗ. The coefficient 7 scales the result.'],
  ['Which time-domain function corresponds to 2/(s + 7)² for t ≥ 0?', '2te⁻⁷ᵗ', ['2e⁻⁷ᵗ', '7te⁻²ᵗ', '2te⁷ᵗ'],
    'The squared pole gives te⁻⁷ᵗ, with the same scalar coefficient 2.'],
]);

graphFamily('top-partial-fractions', 'ECE application', 'pf-combine-domain', [
  ['Which numerator results from 2/(s + 1) + 4/(s + 5) over (s + 1)(s + 5)?', '6s + 14', ['6s + 22', '2s + 14', '6s + 10'],
    'The two adjusted numerators are 2(s + 5) and 4(s + 1), which add to 6s + 14.'],
  ['Which numerator results from 5/(s + 2) − 1/(s + 6) over (s + 2)(s + 6)?', '4s + 28', ['4s + 32', '6s + 28', '4s + 4'],
    'Use 5(s + 6) − (s + 2) and collect the s and constant terms.'],
]);

graphFamily('top-arithmetic-seq', 'Nth term', 'ap-term', [
  ['First term 9 and difference 4. Find arithmetic term 9.', '41', ['45', '36', '40'],
    'Eight steps give 9 + 8(4) = 41.'],
  ['First term 32 and difference −5. Find arithmetic term 8.', '−3', ['−8', '2', '27'],
    'Seven decreases give 32 − 7(5) = −3.'],
]);

graphFamily('top-arithmetic-seq', 'Recover d', 'ap-difference', [
  ['Arithmetic terms a₄ = 17 and a₇ = 29. Find d.', '4', ['3', '12', '−4'],
    'Three intervals account for the change 29 − 17 = 12.'],
  ['Arithmetic terms a₂ = 20 and a₇ = 5. Find d.', '−3', ['−5', '3', '−15'],
    'There are five gaps and a change of −15.'],
]);

graphFamily('top-arithmetic-seq', 'Recover first term', 'ap-first', [
  ['An arithmetic sequence has a₆ = 34 and d = 5. Find a₁.', '9', ['4', '14', '29'],
    'Move back five steps, subtracting 25 from 34.'],
  ['An arithmetic sequence has a₇ = −2 and d = −3. Find a₁.', '16', ['19', '−20', '13'],
    'The seventh term is a₁ − 18. Add 18 to −2.'],
]);

graphFamily('top-arithmetic-seq', 'Arithmetic mean', 'ap-midpoint', [
  ['What is the arithmetic midpoint between −7 and 19?', '6', ['13', '12', '5'],
    'Add the endpoints and divide by two. (−7 + 19)/2 = 6.'],
  ['What is the arithmetic midpoint between 26 and −10?', '8', ['18', '16', '9'],
    'The endpoint sum is 16. Divide it by two.'],
]);

graphFamily('top-arithmetic-seq', 'Arithmetic mean', 'ap-insert', [
  ['Insert three arithmetic means between 3 and 27.', '9, 15, 21', ['11, 19, 27', '7, 15, 23', '6, 12, 18'],
    'Four equal gaps cover 24 units, so the gap is 6.'],
  ['Insert three arithmetic means between 30 and 2 in descending order.', '23, 16, 9', ['24, 18, 12', '21, 12, 3', '25, 18, 11'],
    'The four equal gaps give (2 − 30)/4 = −7 per step.'],
]);

graphFamily('top-arithmetic-seq', 'Arithmetic mean', 'ap-endpoint', [
  ['The arithmetic midpoint between t and 31 is 20. Find t.', '9', ['11', '51', '40'],
    'The endpoints sum to 40. Subtract 31 to find t.'],
  ['The arithmetic midpoint between −6 and t is 7. Find t.', '20', ['8', '14', '13'],
    'Multiply (−6 + t)/2 = 7 by two and add six.'],
]);

graphFamily('top-arithmetic-seq', 'Finite sum', 'ap-endpoint-sum', [
  ['The first and ninth terms are −4 and 20. Find the arithmetic sum S₉.', '72', ['144', '108', '64'],
    'The endpoint mean is 8. Multiply it by the nine terms.'],
  ['The first and eighth terms are 21 and −7. Find the arithmetic sum S₈.', '56', ['112', '49', '42'],
    'The endpoints average to 7, so S₈ = 8 × 7.'],
]);

graphFamily('top-arithmetic-seq', 'Finite sum', 'ap-subsum', [
  ['Find the sum of terms 4 through 7 of aₙ = 2n + 1.', '48', ['40', '56', '35'],
    'The endpoints are 9 and 15. Their average is 12, and there are four terms.'],
  ['Find the sum of terms 3 through 6 of aₙ = 20 − 3n.', '26', ['20', '32', '18'],
    'The endpoints are 11 and 2. Multiply their average 6.5 by four.'],
]);

graphFamily('top-arithmetic-seq', 'Solve from a sum', 'ap-count', [
  ['An arithmetic sequence starts at 2 and increases by 3 per term. How many of its first terms sum to 40?', '5', ['4', '6', '8'],
    'The first five positive terms are 2, 5, 8, 11, 14. They sum to 40.'],
  ['An arithmetic sequence starts at 6 and increases by 2 per term. How many of its first terms sum to 104?', '8', ['6', '10', '13'],
    'The sum is n(n + 5). The positive integer n = 8 gives 104.'],
]);

graphFamily('top-arithmetic-seq', 'ECE application', 'ap-offset-stage', [
  ['A 9 V reference increases by 0.25 V after each adjustment. What is it after six adjustments?', '10.5 V', ['10.25 V', '7.5 V', '15 V'],
    'Six increments add 1.5 V to the starting value of 9 V.'],
  ['An output starts at 15 mA and decreases by 1.25 mA per adjustment. What is it after six adjustments?', '7.5 mA', ['8.75 mA', '22.5 mA', '6.25 mA'],
    'The total decrease is 6 × 1.25 = 7.5 mA. Subtract from 15 mA.'],
]);

graphFamily('top-arithmetic-seq', 'ECE application', 'ap-reading', [
  ['An instrument records 40 °C first and rises 3 °C per new reading. Find reading 6.', '55 °C', ['58 °C', '52 °C', '49 °C'],
    'Reading six is five increments beyond reading one.'],
  ['The first recorded level is 26 dB. Each new reading falls by 2 dB. Find reading 7.', '14 dB', ['12 dB', '16 dB', '40 dB'],
    'Reading seven follows six decreases for a total fall of 12 dB.'],
]);

graphFamily('top-arithmetic-seq', 'ECE application', 'ap-average', [
  ['Seven evenly spaced readings range from 13 V to 25 V. What is their average?', '19 V', ['12 V', '18 V', '133 V'],
    'The first and last readings average to 19 V, the center of the arithmetic list.'],
  ['Six evenly spaced readings descend from 23 mV to 8 mV. What is their average?', '15.5 mV', ['15 mV', '7.5 mV', '93 mV'],
    'Average the endpoints to obtain (23 + 8)/2.'],
]);

graphFamily('top-geometric-seq', 'Common ratio', 'gp-ratio', [
  ['What is the common ratio of −5, 15, −45, …?', '−3', ['3', '−1/3', '−10'],
    'Divide 15 by −5 or divide −45 by 15. Both give −3.'],
  ['What is the common ratio of 128, −32, 8, …?', '−1/4', ['1/4', '−4', '4'],
    'The signed quotient −32/128 equals −1/4.'],
]);

graphFamily('top-geometric-seq', 'Nth term', 'gp-power', [
  ['Find the sixth term if a₁ = 7 and r = 2.', '224', ['448', '112', '84'],
    'Multiply 7 by 2⁵, since five steps reach index six.'],
  ['Find the fifth term if a₁ = 96 and r = 1/2.', '6', ['3', '12', '48'],
    'Four halvings turn 96 into 48, 24, 12, and 6.'],
]);

graphFamily('top-geometric-seq', 'Recover first term', 'gp-first', [
  ['If r = 3 and a₄ = 135, find a₁.', '5', ['15', '45', '3'],
    'The fourth term is a₁·3³ = 135. Divide by 27 to obtain a₁ = 5.'],
  ['If r = −2 and a₄ = 56, find a₁.', '−7', ['7', '−14', '14'],
    'The fourth term equals −8a₁. Divide 56 by −8.'],
]);

graphFamily('top-geometric-seq', 'Geometric mean', 'gp-mean', [
  ['What positive geometric mean lies between 4 and 49?', '14', ['26.5', '28', '7'],
    'The positive square root of 4 × 49 = 196 is 14.'],
  ['What positive geometric mean lies between 1/4 and 36?', '3', ['9', '12', '3/2'],
    'The product of the two endpoints is 9. Its positive square root is 3.'],
]);

graphFamily('top-geometric-seq', 'Geometric mean', 'gp-insert', [
  ['Insert two positive geometric means between 5 and 40.', '10 and 20', ['15 and 25', '15 and 30', '8 and 16'],
    'Three equal ratios multiply to 40/5 = 8, so each ratio is 2.'],
  ['Insert two positive geometric means between 81 and 3 in descending order.', '27 and 9', ['54 and 27', '36 and 12', '27 and 3'],
    'The positive ratio is the cube root of 3/81, which equals 1/3.'],
]);

graphFamily('top-geometric-seq', 'Geometric mean', 'gp-endpoint', [
  ['The geometric mean of 25 and b is 10. Find positive b.', '4', ['16', '5', '2.5'],
    'Square the mean to get 100 = 25b. Divide both sides by 25.'],
  ['The geometric mean of 16 and b is 12. Find positive b.', '9', ['8', '6', '12'],
    'Squaring the mean gives 144 = 16b. Divide both sides by 16.'],
]);

graphFamily('top-geometric-seq', 'Finite sum', 'gp-grow-sum', [
  ['Sum the first four terms of 2, 6, 18, …', '80', ['54', '26', '81'],
    'The fourth term is 54. Adding 2 + 6 + 18 + 54 gives 80.'],
  ['Sum the first five terms of 4, 8, 16, …', '124', ['128', '64', '60'],
    'The terms 4, 8, 16, 32, and 64 have sum 124.'],
]);

graphFamily('top-geometric-seq', 'Finite sum', 'gp-alt-sum', [
  ['Find S₄ when a₁ = 4 and r = −2.', '−20', ['20', '−12', '60'],
    'The signs alternate in 4 − 8 + 16 − 32, which sums to −20.'],
  ['Find S₃ when a₁ = 6 and r = −3.', '42', ['−42', '54', '24'],
    'The first three terms are 6, −18, and 54, giving 42.'],
]);

graphFamily('top-geometric-seq', 'Finite sum', 'gp-special-sum', [
  ['For r = 1 and a₁ = 2.5, find S₆.', '15', ['2.5', '6', '12.5'],
    'Six identical terms of 2.5 sum to 15.'],
  ['For r = −1 and a₁ = 13, find S₈.', '0', ['13', '−13', '104'],
    'Every pair 13 − 13 cancels, and the eight terms make four pairs.'],
]);

graphFamily('top-geometric-seq', 'Infinite sum', 'gp-limit-sum', [
  ['Find the infinite sum with a₁ = 7 and r = 3/4.', '28', ['21', '14', '12'],
    'Since |r| < 1, divide 7 by 1 − 3/4 to obtain 28.'],
  ['Find the infinite sum with a₁ = 10 and r = −1/4.', '8', ['12.5', '40', '2'],
    'Since |r| < 1, divide 10 by 1 + 1/4 to obtain 8.'],
]);

graphFamily('top-geometric-seq', 'Convergence', 'gp-boundary', [
  ['Which ratio makes the infinite series with first term 4 converge?', 'r = −3/4', ['r = −1', 'r = 1', 'r = 5/4'],
    'Only −3/4 has magnitude strictly below 1.'],
  ['For a₁ = 9 and r = 1, what happens to Sₙ?', 'It grows without bound', ['It stays at 9', 'It converges to 0', 'It alternates between 0 and 9'],
    'Each term is 9, so the partial sum 9n grows as n increases.'],
]);

graphFamily('top-geometric-seq', 'Recurring decimal', 'gp-decimal', [
  ['Write 0.7 + 0.07 + 0.007 + ⋯ as a fraction.', '7/9', ['7/10', '7/99', '1/7'],
    'Divide the first term 7/10 by 1 − 1/10 to obtain 7/9.'],
  ['Write 0.12 + 0.0012 + 0.000012 + ⋯ as a fraction in lowest terms.', '4/33', ['3/25', '4/99', '12/101'],
    'Divide first term 12/100 by 1 − 1/100, then reduce 12/99.'],
]);

graphFamily('top-geometric-seq', 'ECE application', 'gp-stage-output', [
  ['A 54 V input goes through two stages with gain 1/3 each. Find the output.', '6 V', ['18 V', '2 V', '9 V'],
    'Apply the gain twice. The value is 54 × (1/3)² = 6 V.'],
  ['A 32 mV input goes through three stages with gain 1/2 each. Find the output.', '4 mV', ['8 mV', '2 mV', '16 mV'],
    'Three halvings divide 32 mV by eight.'],
]);

graphFamily('top-geometric-seq', 'ECE application', 'gp-stage-count', [
  ['Each stage halves an amplitude initially at 80 V. How many stages reach 5 V?', '4', ['3', '5', '16'],
    'The overall multiplier is 5/80 = 1/16 = (1/2)⁴.'],
  ['Each stage doubles an amplitude initially at 5 mV. How many stages reach 160 mV?', '5', ['4', '6', '32'],
    'The total factor 160/5 equals 32, which is 2⁵.'],
]);

graphFamily('top-geometric-seq', 'ECE application', 'gp-gain', [
  ['Two identical positive-gain stages raise 3 V to 48 V. Find the gain per stage.', '4', ['16', '8', '2'],
    'Both gain factors together give 48/3 = 16. Take the positive square root.'],
  ['Two identical positive-gain stages reduce 36 V to 4 V. Find the gain per stage.', '1/3', ['1/9', '1/2', '3'],
    'The two gains together give 4/36 = 1/9. The positive square root is 1/3.'],
]);

graphFamily('top-harmonic-seq', 'Reciprocal pattern', 'hp-reciprocal-step', [
  ['Find the common difference of the reciprocals of 1/7, 1/10, 1/13, …', '3', ['7', '10', '−3'],
    'The reciprocals 7, 10, and 13 increase by 3 each time.'],
  ['Find the common difference of the reciprocals of 1/15, 1/11, 1/7, …', '−4', ['4', '−3', '−11'],
    'The reciprocals 15, 11, and 7 decrease by 4 each time.'],
]);

graphFamily('top-harmonic-seq', 'Missing harmonic term', 'hp-missing', [
  ['Find the middle harmonic term between 1/4 and 1/12.', '1/8', ['1/6', '1/10', '1/16'],
    'Average the reciprocals 4 and 12, then invert their midpoint of 8.'],
  ['Find the middle harmonic term between 1/7 and 1/17.', '1/12', ['1/10', '1/14', '1/24'],
    'Average the reciprocals 7 and 17, then invert their midpoint of 12.'],
]);

graphFamily('top-harmonic-seq', 'Validity', 'hp-zero', [
  ['The reciprocal pattern starts at 12 with difference −4. At what index is its harmonic term undefined?', '4', ['3', '5', '12'],
    'The pattern is 12, 8, 4, 0. The fourth reciprocal denominator is zero.'],
  ['The reciprocal pattern starts at −10 with difference 2. At what index is its harmonic term undefined?', '6', ['5', '7', '10'],
    'Solve −10 + 2(n − 1) = 0 to reach n = 6.'],
]);

graphFamily('top-harmonic-seq', 'Harmonic mean', 'hp-mean', [
  ['Find the harmonic mean of 9 and 18.', '12', ['13.5', '9', '27'],
    'Use 2(9)(18)/(9 + 18) to get 324/27 = 12.'],
  ['Find the harmonic mean of 10 and 40.', '16', ['25', '20', '30'],
    'Use 2(10)(40)/(10 + 40) to get 800/50 = 16.'],
]);

graphFamily('top-harmonic-seq', 'Mean relation', 'hp-product', [
  ['Two positive inputs have A = 15 and G = 12. Find H.', '48/5', ['5/48', '25/16', '4/5'],
    'Divide G² = 144 by A = 15 and reduce 144/15 to 48/5.'],
  ['Two positive inputs have A = 20 and G = 10. Find H.', '5', ['10', '2', '4'],
    'The mean relation H = G²/A gives 100/20 = 5.'],
]);

graphFamily('top-harmonic-seq', 'Mean ordering', 'hp-order', [
  ['Of A, G, and H, which is largest for the inputs 3 and 12?', 'Arithmetic', ['Geometric', 'Harmonic', 'All are equal'],
    'For unequal positive inputs, the arithmetic mean is strictly above the geometric and harmonic means.'],
  ['For positive inputs with H = G, what must hold?', 'The inputs are equal', ['One input is zero', 'The inputs are negatives of each other', 'One input is twice the other'],
    'The inequality H < G is strict for unequal positive inputs, so equality requires equal inputs.'],
]);

graphFamily('top-harmonic-seq', 'ECE application', 'hp-distance', [
  ['Travel 90 m at 3 m/s and 90 m at 9 m/s. What is the average speed?', '4.5 m/s', ['6 m/s', '5 m/s', '3 m/s'],
    'Divide 180 m by the total time of 30 + 10 = 40 s.'],
  ['Travel 160 m at 8 m/s and 160 m at 16 m/s. What is the average speed?', '32/3 m/s', ['12 m/s', '8 m/s', '16/3 m/s'],
    'The two legs take 20 s and 10 s. Divide 320 m by 30 s.'],
]);

graphFamily('top-harmonic-seq', 'ECE application', 'hp-batches', [
  ['Two 72-unit batches are handled back to back at 9 and 12 units/s, respectively. Find the overall rate.', '72/7 units/s', ['10.5 units/s', '21 units/s', '7/72 units/s'],
    'With times of 8 s and 6 s, the combined rate is 144/14 = 72/7 units/s.'],
  ['Two 80-unit batches are handled back to back at 5 and 20 units/s, respectively. Find the overall rate.', '8 units/s', ['12.5 units/s', '10 units/s', '4 units/s'],
    'At 16 s and 4 s for the two batches, 160 units in 20 s gives 8 units/s.'],
]);

graphFamily('top-harmonic-seq', 'ECE application', 'hp-equal-time', [
  ['A cart travels for 4 s at 3 m/s and 4 s at 11 m/s. Find its average speed.', '7 m/s', ['33/7 m/s', '14 m/s', '8 m/s'],
    'Equal times give equal weights. The arithmetic midpoint of 3 and 11 is 7.'],
  ['A cart travels for 5 s at 4 m/s and 5 s at 16 m/s. Find its average speed.', '10 m/s', ['6.4 m/s', '20 m/s', '12 m/s'],
    'Equal times give the arithmetic midpoint (4 + 16)/2.'],
]);

graphFamily('top-binomial-theorem', 'Binomial coefficient', 'bin-factorial', [
  ['Evaluate C(8, 3).', '56', ['24', '28', '112'],
    'Cancel 5! from 8!/(3!5!) to get (8 × 7 × 6)/(3 × 2 × 1) = 56.'],
  ['Evaluate C(11, 2).', '55', ['22', '45', '110'],
    'Cancel 9! from 11!/(2!9!) to get 11 × 10 divided by 2.'],
]);

graphFamily('top-binomial-theorem', 'Binomial coefficient', 'bin-parents', [
  ['The values C(8, 3) and C(8, 4) are 56 and 70. What is C(9, 4)?', '126', ['70', '112', '140'],
    'Add the two entries in row 8 at indices 3 and 4. Pascal’s rule gives 56 + 70.'],
  ['The values C(7, 2) and C(7, 3) are 21 and 35. What is C(8, 3)?', '56', ['42', '35', '70'],
    'The two parents in row 7 are at indices 2 and 3. Add 21 and 35 to get 56.'],
]);

graphFamily('top-binomial-theorem', 'Number of terms', 'bin-index-count', [
  ['The standard unsimplified expansion of (u + v)ⁿ has 14 terms. What is n?', '13', ['14', '12', '28'],
    'The list starts at index zero and ends at index n. It has n + 1 entries.'],
  ['The standard binomial expansion of (p + q)ⁿ has 9 interior terms between its two edge terms. What is n?', '10', ['9', '11', '18'],
    'Including the two edges gives 11 terms. Since the standard expansion has n + 1 terms, n = 10.'],
]);

graphFamily('top-binomial-theorem', 'Coefficient extraction', 'bin-scaled-coefficient', [
  ['Find the coefficient of x² in (3x + 2)⁵.', '720', ['80', '240', '360'],
    'Use r = 3 so the coefficient is C(5, 3) × 3² × 2³ = 720.'],
  ['Find the coefficient of x³ in (2x + 4)⁴.', '128', ['32', '64', '256'],
    'Use r = 1 so the coefficient is C(4, 1) × 2³ × 4 = 128.'],
]);

graphFamily('top-binomial-theorem', 'Specific term', 'bin-position', [
  ['Find the second term in descending powers of x in (x + 3y)⁶.', '18x⁵y', ['6x⁵y', '135x⁴y²', '18xy⁵'],
    'The second term uses r = 1. Multiply 6x⁵ by 3y to get 18x⁵y.'],
  ['Find the fourth term in descending powers of x in (2x − y)⁴.', '−8xy³', ['8xy³', '24x²y²', '−4xy³'],
    'Use r = 3. The factor C(4, 3) equals 4, so 4(2x)(−y)³ = −8xy³.'],
]);

graphFamily('top-binomial-theorem', 'Constant term', 'bin-balance-powers', [
  ['Find the constant term of (x + 2/x)⁶ on x ≠ 0.', '160', ['20', '80', '320'],
    'The net exponent is 6 − 2r. Use r = 3 to get C(6, 3) × 2³ = 160.'],
  ['Find the constant term of (x³ + 1/x)⁴ on x ≠ 0.', '4', ['6', '1', '0'],
    'The net exponent 3(4 − r) − r equals zero at r = 3. C(4, 3) is 4.'],
]);

graphFamily('top-binomial-theorem', 'Signs', 'bin-negative-factor', [
  ['What is the sign of the coefficient of x⁴y³ in (x − 5y)⁷?', 'Negative', ['Positive', 'Zero', 'Undefined'],
    'The index is r = 3. The factor (−5)³ is negative and the binomial coefficient is positive.'],
  ['Find the signed coefficient of x³y⁴ in (x − 2y)⁷.', '560', ['−560', '35', '280'],
    'Choose four factors of −2y. Their coefficient is C(7, 4)(−2)⁴ = 35(16) = 560.'],
]);

graphFamily('top-binomial-theorem', 'Coefficient sum', 'bin-at-one', [
  ['What is the signed coefficient sum of (4x − 1)³?', '27', ['125', '63', '−27'],
    'Substitute x = 1. The result is (4 − 1)³ = 27.'],
  ['What is the signed coefficient sum of (2x − 5)⁵?', '−243', ['243', '16807', '−3125'],
    'Substitute x = 1 to obtain (2 − 5)⁵ = (−3)⁵ = −243.'],
]);

graphFamily('top-binomial-theorem', 'Coefficient sum', 'bin-at-negative-one', [
  ['For P(x) = (3x + 1)³, subtract the sum of the odd-power coefficients from the sum of the even-power coefficients.', '−8', ['8', '64', '−64'],
    'This is P(−1). Evaluate (−3 + 1)³ = (−2)³ = −8.'],
  ['For P(x) = (x + 2)⁵, subtract the sum of the odd-power coefficients from the sum of the even-power coefficients.', '1', ['−1', '32', '243'],
    'This is P(−1). The original binomial gives (−1 + 2)⁵ = 1.'],
]);

graphFamily('top-binomial-theorem', 'ECE application', 'bin-first-order', [
  ['Estimate (1 + ε)⁶ to first order at ε = 0.015.', '1.09', ['1.015', '1.06', '1.9'],
    'Use 1 + 6ε and substitute ε = 0.015 to get 1 + 0.09.'],
  ['Estimate (1 + ε)³ to first order at ε = −0.04.', '0.88', ['1.12', '0.96', '0.84'],
    'Use 1 + 3ε and substitute ε = −0.04 to get 1 − 0.12.'],
]);

graphFamily('top-binomial-theorem', 'ECE application', 'bin-quadratic-correction', [
  ['What is the coefficient multiplying ε² in the exact expansion (1 − 2ε)⁶?', '60', ['−60', '30', '15'],
    'At r = 2, the coefficient is C(6, 2)(−2)² = 15 × 4 = 60.'],
  ['What is the coefficient multiplying ε² in the exact expansion (1 + 4ε)³?', '48', ['12', '16', '64'],
    'At r = 2, the coefficient is C(3, 2) × 4² = 3 × 16 = 48.'],
]);

graphFamily('top-binomial-theorem', 'ECE application', 'bin-estimate-error', [
  ['At ε = −0.05, what is the exact value of (1 + ε)² minus its first-order estimate?', '0.0025', ['−0.0025', '0.05', '0.1'],
    'The exact square is 1 + 2ε + ε². Subtracting the linear estimate leaves ε² = 0.0025.'],
  ['At ε = 0.2, what is the exact value of (1 + ε)³ minus its first-order estimate?', '0.128', ['0.12', '0.008', '0.728'],
    'The omitted terms are 3ε² + ε³. At 0.2 they add to 0.12 + 0.008 = 0.128.'],
]);

graphFamily('top-word-problems', 'Uniform motion', 'wp-units', [
  ['A robot travels at 1.6 m/s for 2.5 min. How far does it go?', '240 m', ['4 m', '150 m', '96 m'],
    'Convert 2.5 minutes to 150 seconds. Multiply by 1.6 m/s.'],
  ['A vehicle travels 36 km in 24 min at constant speed. What is its speed in km/h?', '90 km/h', ['54 km/h', '60 km/h', '24 km/h'],
    'The time is 24/60 = 0.4 h. Divide 36 km by 0.4 h.'],
]);

graphFamily('top-word-problems', 'Relative motion', 'wp-opposite', [
  ['Two runners start 700 m apart and run toward each other at 3 m/s and 4 m/s. When do they meet?', '100 s', ['175 s', '700 s', '200 s'],
    'The gap closes at 7 m/s. Divide the initial gap of 700 m by 7 m/s.'],
  ['Two riders leave the same point in opposite directions at 12 km/h and 17 km/h. How far apart are they after 2.5 h?', '72.5 km', ['12.5 km', '29 km', '70 km'],
    'Their distances add, so separation increases at 29 km/h for 2.5 h.'],
]);

graphFamily('top-word-problems', 'Relative motion', 'wp-head-start', [
  ['A van moving at 40 km/h leaves 30 min before a car traveling the same way at 56 km/h. How long after the car leaves does it catch the van?', '1.25 h', ['0.5 h', '1.75 h', '2.5 h'],
    'The van’s lead is 20 km. The closing speed is 16 km/h, so the car closes the gap in 1.25 h.'],
  ['A cyclist is 9 km ahead and moves at 15 km/h. A second cyclist follows at 21 km/h. How far does the follower travel before catching up?', '31.5 km', ['9 km', '22.5 km', '13.5 km'],
    'The gap closes at 6 km/h, so the follower rides for 1.5 h at 21 km/h.'],
]);

graphFamily('top-word-problems', 'Work rate', 'wp-combined', [
  ['Two workers finish a job alone in 9 h and 18 h, respectively. How long do they take together if each works at the same constant rate as when alone?', '6 h', ['13.5 h', '9 h', '27 h'],
    'Add rates to get 1/9 + 1/18 = 1/6 job/h. Inverting gives 6 h.'],
  ['One machine packs a batch alone in 4 h and another in 12 h. How long do they take for one batch together if each works at its constant solo rate?', '3 h', ['8 h', '4 h', '16 h'],
    'The rates sum to 1/4 + 1/12 = 1/3 batch/h. The time is 3 h.'],
]);

graphFamily('top-word-problems', 'Work rate', 'wp-opposing', [
  ['Assume constant rates. An inlet fills a tank in 4 h and a drain empties it in 10 h. How long to fill the empty tank with both open?', '20/3 h', ['20/7 h', '6 h', '14 h'],
    'The net rate is 1/4 − 1/10 = 3/20 tank/h. One tank takes 20/3 h.'],
  ['In a constant-rate model, an inlet fills a tank in 9 h and a drain empties it in 6 h. What is the net modeled rate?', '−1/18 tank/h', ['1/18 tank/h', '5/18 tank/h', '−1/3 tank/h'],
    'Subtract the drain rate from the fill rate. 1/9 − 1/6 = −1/18 tank/h.'],
]);

graphFamily('top-word-problems', 'Work rate', 'wp-remaining', [
  ['A machine completes one job in 8 h at a constant rate. After it works alone for 2 h, what fraction is left?', '3/4', ['1/4', '1/2', '7/8'],
    'The machine completes 2 × 1/8 = 1/4 of a job. The remaining fraction is 1 − 1/4.'],
  ['A printer completes one batch in 15 min. After 6 min at constant rate, what fraction is left?', '3/5', ['2/5', '1/3', '4/5'],
    'It completes 6/15 = 2/5 of a batch. Subtract this fraction from one.'],
]);

graphFamily('top-word-problems', 'Mixture', 'wp-target-volume', [
  ['How much 50% solution is needed to make 24 L of 35% solution using 20% and 50% sources? Concentrations are by volume, and the volumes add.', '12 L', ['8 L', '16 L', '18 L'],
    'If x is the higher-concentration volume, then 0.5x + 0.2(24 − x) = 0.35(24), so x = 12.'],
  ['How much 60% solution is needed to make 15 L of 44% solution using 20% and 60% sources? Concentrations are by volume, and the volumes add.', '9 L', ['6 L', '11 L', '12 L'],
    'Solve 0.60x + 0.20(15 − x) = 0.44(15). This gives 0.40x = 3.6.'],
]);

graphFamily('top-word-problems', 'Mixture', 'wp-component-balance', [
  ['Mix 5 L of 20% solution with 15 L of 60% solution. The percentages are by volume. How many liters of pure component are present?', '10 L', ['8 L', '9 L', '12 L'],
    'Calculate the amounts 5(0.20) and 15(0.60), then add 1 L and 9 L to obtain 10 L.'],
  ['Mix 12 L of 10% solution with 8 L of 40% solution. The percentages are by volume. How many liters of pure component are present?', '4.4 L', ['5 L', '3.2 L', '2 L'],
    'The pure amounts are 12(0.10) = 1.2 L and 8(0.40) = 3.2 L. Their sum is 4.4 L.'],
]);

graphFamily('top-word-problems', 'Percent', 'wp-recover-base', [
  ['A post-discount price of ₱680 represents 85% of the original. Find the original price.', '₱800', ['₱782', '₱578', '₱850'],
    'Write 0.85x = 680 using the original price as x. Divide by 0.85.'],
  ['After increasing by 12%, a quantity is 280 units. Find the starting quantity.', '250 units', ['268 units', '246.4 units', '313.6 units'],
    'The final value is 1.12 times the base, so divide 280 by 1.12.'],
]);

graphFamily('top-word-problems', 'Simple interest', 'wp-compute-interest', [
  ['In a textbook simple-interest model, what interest does ₱9,000 earn at 8% yearly for 5 months?', '₱300', ['₱720', '₱360', '₱375'],
    'Use P = 9000, r = 0.08, and t = 5/12. The product is ₱300.'],
  ['In a simple-interest exercise, what is the final amount on ₱7,500 at 4% yearly for 15 months?', '₱7,875', ['₱7,800', '₱375', '₱7,950'],
    'The interest is 7500 × 0.04 × 1.25 = 375. Add it to the principal.'],
]);

graphFamily('top-word-problems', 'Simple interest', 'wp-unknown-principal-or-rate', [
  ['In a simple-interest exercise, what principal earns ₱480 at 8% yearly for 9 months?', '₱8,000', ['₱6,000', '₱9,000', '₱4,800'],
    'The rate-time product is 0.08 × 0.75 = 0.06. Divide the interest by 0.06.'],
  ['In a simple-interest exercise, ₱10,000 earns ₱900 over 18 months. What is the yearly rate?', '6%', ['9%', '4.5%', '13.5%'],
    'The interest equation is 900 = 10,000r(1.5). Divide by 15,000 to get 0.06.'],
]);

graphFamily('top-word-problems', 'Direct variation', 'wp-solve-constant', [
  ['If y varies directly as x and y = 18 when x = 8, find y at x = 12.', '27', ['24', '36', '21'],
    'The constant is 18/8 = 2.25. Multiplying by 12 gives 27.'],
  ['If y varies directly as x and y = 35 when x = 14, find x when y = 20.', '8', ['50', '7', '10'],
    'The constant is 35/14 = 2.5. For y = 20, solve x = 20/2.5.'],
]);

graphFamily('top-word-problems', 'Age', 'wp-translate-age', [
  ['Nia is 6 years younger than twice Pat’s age. Their current ages add to 45. Find Pat’s age.', '17 years', ['13 years', '23 years', '28 years'],
    'With Pat = x, write x + (2x − 6) = 45. Then 3x = 51.'],
  ['Ari is 14 and Jules is 34. When will Jules be twice Ari’s age?', '6 years from now', ['3 years from now', '10 years from now', '20 years from now'],
    'Write 34 + t = 2(14 + t). This gives t = 6, and the resulting ages are 40 and 20.'],
]);

graphFamily('top-word-problems', 'Geometry model', 'wp-geometry-constraint', [
  ['A rectangle has area 88 m² and length 3 m more than its width. Which width is feasible?', '8 m', ['−11 m', '11 m', '7 m'],
    'The equation is w(w + 3) = 88. Its roots are 8 and −11. Only 8 is positive.'],
  ['A rectangle has perimeter 50 m and length 5 m more than its width. What is the width?', '10 m', ['15 m', '20 m', '22.5 m'],
    'Use 2(w + w + 5) = 50 to get 4w = 40 and width 10 m.'],
]);

graphFamily('top-word-problems', 'ECE application', 'wp-units-and-formulas', [
  ['In an ideal resistor model, 250 mA flows at a 5 V drop. What is the resistance?', '20 Ω', ['0.02 Ω', '1250 Ω', '1.25 Ω'],
    'Convert the current to 0.25 A. Divide 5 V by 0.25 A.'],
  ['In a DC model with power P = VI, a circuit at 12 V draws 150 mA. What power does it consume?', '1.8 W', ['1800 W', '0.18 W', '80 W'],
    'Convert current to 0.15 A, then multiply 12 V by 0.15 A.'],
]);

graphFamily('top-logarithms', 'Exponential functions', 'log-initial-value', [
  ['For f(x) = 9(1.4)ˣ, what is f(0)?', '9', ['1.4', '0', '12.6'],
    'The base factor is 1 at x = 0. The initial value is the multiplier 9.'],
  ['For g(t) = 12(1/4)ᵗ, find g(2).', '3/4', ['3', '6', '1/4'],
    'Two steps multiply by (1/4)² = 1/16, giving 12/16 = 3/4.'],
]);

graphFamily('top-logarithms', 'Growth and decay', 'log-factor-reading', [
  ['An exponential sequence multiplies by 1.08 each step. What is the percent change per step?', '8% increase', ['8% decrease', '108% increase', '0.08% increase'],
    'The factor 1.08 equals 1 + 0.08, corresponding to an 8% increase.'],
  ['An exponential sequence multiplies by 0.65 each step. What is the percent change per step?', '35% decrease', ['65% decrease', '35% increase', '0.35% decrease'],
    'The retained fraction is 0.65, so the loss in each step is 0.35 or 35%.'],
]);

graphFamily('top-logarithms', 'Half-life', 'log-count-periods', [
  ['An exponential process doubles every 3 h. It starts at 7 units. What is the amount after 9 h?', '56 units', ['21 units', '42 units', '28 units'],
    'Nine hours contains three doubling periods, yielding 7 × 2³ = 56 units.'],
  ['A sample starts at 144 g and halves every 4 h. How much remains after 12 h?', '18 g', ['36 g', '24 g', '12 g'],
    'Twelve hours is three half-lives. Divide 144 g by 2³ = 8.'],
]);

graphFamily('top-logarithms', 'Logarithm definition', 'log-inverse-form', [
  ['Which exponential statement corresponds to log₆(216) = 3?', '6³ = 216', ['216³ = 6', '3⁶ = 216', '6²¹⁶ = 3'],
    'The logarithm’s value 3 is the exponent on its base 6.'],
  ['Which logarithmic statement corresponds to 9^(1/2) = 3?', 'log₉(3) = 1/2', ['log₃(9) = 1/2', 'log₉(1/2) = 3', 'log₃(1/2) = 9'],
    'The exponential base 9 remains the logarithm base. The exponent is the logarithm value.'],
]);

graphFamily('top-logarithms', 'Change of base', 'log-change-base', [
  ['Using common logs, which expression equals log₃(17)?', 'log₁₀(17)/log₁₀(3)', ['log₁₀(3)/log₁₀(17)', 'log₁₀(17/3)', 'log₁₀(17) + log₁₀(3)'],
    'Use common log of the argument divided by common log of the original base.'],
  ['Using natural logs, which expression equals log₍₁⁄₂₎(7)?', 'ln(7)/ln(1/2)', ['ln(1/2)/ln(7)', 'ln(7 − 1/2)', 'ln(7)/ln(2)'],
    'Keep the original base 1/2 in the denominator. Its natural log is negative.'],
]);

graphFamily('top-logarithms', 'Natural logarithms', 'log-evaluate', [
  ['Find ln(1/e⁵).', '−5', ['5', '1/5', 'e⁻⁵'],
    'The argument is e⁻⁵. Applying the inverse function ln returns the exponent −5.'],
  ['Evaluate log₁₀(0.0001).', '−4', ['4', '1/4', '−3'],
    'The argument is 10⁻⁴. Therefore the common logarithm returns −4.'],
]);

graphFamily('top-logarithms', 'Log laws', 'log-condense', [
  ['Condense log₅(a) + 3 log₅(b) for a > 0 and b > 0.', 'log₅(ab³)', ['log₅((ab)³)', 'log₅(a + b³)', 'log₅(3ab)'],
    'Move 3 inside as an exponent on b. Then combine the sum by multiplying the arguments.'],
  ['Condense log₄(m) − 2 log₄(n) for m > 0 and n > 0.', 'log₄(m/n²)', ['log₄(n²/m)', 'log₄(m − n²)', 'log₄((m/n)²)'],
    'The multiplier 2 goes on n as a power. The difference gives the quotient m/n².'],
]);

graphFamily('top-logarithms', 'Log properties', 'log-domain-when-expanding', [
  ['Which expands log₂(x⁴) correctly for every x ≠ 0?', '4 log₂(|x|)', ['4 log₂(x)', '2 log₂(x)', 'log₂(4x)'],
    'Write x⁴ as |x|⁴, whose base inside the power is strictly positive for x ≠ 0.'],
  ['Which expands log₃(y²/5) correctly for every y ≠ 0?', '2 log₃(|y|) − log₃(5)', ['2 log₃(y) − log₃(5)', 'log₃(y²) + log₃(5)', '2 log₃(|y|/5)'],
    'The quotient gives a difference. Writing y² as |y|² keeps the expansion defined for nonzero negative y.'],
]);

graphFamily('top-logarithms', 'Log laws', 'log-sum-versus-product', [
  ['Evaluate log₂(4) + log₂(16).', '6', ['log₂(20)', '8', '4'],
    'The product law gives log₂(64), which equals 6.'],
  ['Evaluate log₃(9 + 18).', '3', ['log₃(162)', 'log₃(6)', '2'],
    'Add inside the single argument to get 27. Then log₃(27) = 3.'],
]);

graphFamily('top-logarithms', 'Exponential equations', 'log-match-base', [
  ['Solve 2^(3x − 1) = 128.', 'x = 8/3', ['x = 2', 'x = 7/3', 'x = 3'],
    'The right side is 2⁷. Match exponents to obtain 3x − 1 = 7.'],
  ['Solve (1/3)^(x + 2) = 27.', 'x = −5', ['x = 1', 'x = −1', 'x = 5'],
    'Rewrite 27 as (1/3)⁻³. Matching exponents gives x + 2 = −3.'],
]);

graphFamily('top-logarithms', 'Exponential equations', 'log-isolate-and-log', [
  ['Solve 6 × 2ˣ = 21 exactly.', 'x = ln(7/2)/ln(2)', ['x = ln(21)/ln(2)', 'x = ln(2)/ln(7/2)', 'x = ln(7/2)'],
    'First isolate 2ˣ = 21/6 = 7/2. Then take logs and divide by ln(2).'],
  ['Solve e^(3x) = 11 exactly.', 'x = ln(11)/3', ['x = 3 ln(11)', 'x = ln(11/3)', 'x = 11/3'],
    'Taking natural logs leaves 3x = ln(11), so divide by 3.'],
]);

graphFamily('top-logarithms', 'Exponential equations', 'log-quadratic-substitution', [
  ['Solve (2ˣ)² − 5(2ˣ) + 4 = 0.', 'x = 0 or 2', ['x = 1 or 4', 'x = 2 only', 'x = 0 only'],
    'Set u = 2ˣ. The factors (u − 1)(u − 4) give u = 1 or 4, hence x = 0 or 2.'],
  ['Solve (3ˣ)² − 2(3ˣ) − 3 = 0.', 'x = 1 only', ['x = 3 only', 'x = −1 or 3', 'x = −1 or 1'],
    'Set u = 3ˣ. The roots u = 3 and −1 come from (u − 3)(u + 1), but a power of 3 is positive.'],
]);

graphFamily('top-logarithms', 'Log domain', 'log-all-positive', [
  ['Find the real domain of log₂(x + 4) + log₂(7 − x).', '−4 < x < 7', ['−4 ≤ x ≤ 7', 'x > −4', 'x < 7'],
    'Both arguments must be positive. Their conditions intersect on the open interval from −4 to 7.'],
  ['Find the real domain of ln(x − 5) − ln(x + 2).', 'x > 5', ['x ≥ 5', 'x > −2', 'x < −2 or x > 5'],
    'Require x > 5 and x > −2 separately. Their intersection is x > 5.'],
]);

graphFamily('top-logarithms', 'Log equations', 'log-convert-then-solve', [
  ['Solve log₅(2x − 1) = 2.', 'x = 13', ['x = 12', 'x = 26', 'x = 3/2'],
    'Convert to 2x − 1 = 25. Solve for x = 13, which makes the argument positive.'],
  ['Solve log₃(x − 2) = −1.', 'x = 7/3', ['x = 5/3', 'x = 1', 'x = 5'],
    'Convert to x − 2 = 3⁻¹ = 1/3. Add 2 and check that x > 2.'],
]);

graphFamily('top-logarithms', 'Log equations', 'log-reject-root', [
  ['Solve log₂(x − 2) + log₂(x − 6) = 5.', 'x = 10 only', ['x = −2 only', 'x = −2 or 10', 'x = 6 only'],
    'The product equation gives x² − 8x − 20 = 0 with roots −2 and 10. The original domain x > 6 keeps 10.'],
  ['Solve log₃(x − 1) + log₃(x − 5) = 1.', 'x = 3 + √7 only', ['x = 3 − √7 only', 'x = 3 ± √7', 'x = 5 only'],
    'The product equation becomes (x − 3)² = 7. Of the two roots, only 3 + √7 is above 5.'],
]);

graphFamily('top-logarithms', 'ECE application', 'log-ratio-to-decibels', [
  ['An output power is 10,000 times its input power. What is the change in decibels?', '40 dB', ['80 dB', '4 dB', '−40 dB'],
    'The power formula is 10 log₁₀(10,000) = 10 × 4 = 40 dB.'],
  ['An output power is one thousandth of its input power. What is the change in decibels?', '−30 dB', ['30 dB', '−60 dB', '−3 dB'],
    'The power ratio is 10⁻³. Multiplying its common log by 10 gives −30 dB.'],
]);

graphFamily('top-logarithms', 'ECE application', 'log-decibels-to-ratio', [
  ['A power gain is −20 dB. Find the output-to-input power ratio.', '0.01', ['0.1', '100', '−2'],
    'Solve log₁₀(R) = −2, so the positive ratio is R = 10⁻².'],
  ['A power gain is 50 dB. Find the output-to-input power ratio.', '100,000', ['10,000', '500', '5'],
    'Solve log₁₀(R) = 5, so the ratio is R = 10⁵.'],
]);

graphFamily('top-logarithms', 'ECE application', 'log-time-constant', [
  ['An ideal decay factor is e^(−t/3), with t in seconds. At what time does it first equal e⁻²?', '6 s', ['1.5 s', '3 s', '2/3 s'],
    'Match the exponents −t/3 and −2. Multiply by −3 to get t = 6 seconds.'],
  ['In the illustrative model y(t) = 10(1 − e^(−t/5)), with t in seconds, when does y equal 10(1 − e⁻¹)?', '5 s', ['1 s', '10 s', '1/5 s'],
    'Cancel the common scale and match the remaining exponential terms. Then −t/5 = −1.'],
]);

graphFamily('top-logarithms', 'ECE application', 'log-cascaded-gain', [
  ['A preamplifier adds 12 dB of power gain, a cable loses 9 dB, and an output stage adds 4 dB. What is the net power gain?',
    '7 dB', ['25 dB', '−7 dB', '16 dB'],
    'Stage power ratios multiply, so add the signed decibel changes: 12 − 9 + 4 = 7 dB.'],
  ['A filter loses 3 dB, a buffer adds 8 dB of power gain, and a pad loses 11 dB. What is the net power-level change?',
    '−6 dB', ['22 dB', '6 dB', '16 dB'],
    'The two losses contribute negative terms. The sum is −3 + 8 − 11 = −6 dB.'],
]);

graphFamily('top-logarithms', 'ECE application', 'log-rms-voltage-ratio', [
  ['An attenuator reduces RMS voltage from 3.0 V to 0.3 V across equal resistances. What is the power-level change in decibels?',
    '−20 dB', ['−10 dB', '20 dB', '−40 dB'],
    'The voltage ratio is 0.1. Equal resistances give a power ratio of 0.1² = 0.01 and 10 log₁₀(0.01) = −20 dB.'],
  ['Across equal resistances, an interface raises RMS voltage from 0.4 V to 1.6 V. What is the power gain in decibels to two decimal places?',
    '12.04 dB', ['6.02 dB', '−12.04 dB', '4.00 dB'],
    'The voltage ratio is 4 and the power ratio is 4² = 16. The gain is 10 log₁₀(16) ≈ 12.04 dB.'],
]);

graphFamily('top-polynomial-functions', 'Remainder theorem', 'poly-evaluate', [
  ['What is the remainder when P(x) = x³ + 3x² − 5 is divided by x + 2?', '−1', ['1', '15', '−5'],
    'Use c = −2 and evaluate −8 + 12 − 5 to get −1.'],
  ['What is the remainder when P(x) = 4x³ − 7x + 2 is divided by x − 3?', '89', ['−85', '73', '91'],
    'Use c = 3 and evaluate 4(27) − 21 + 2 = 89.'],
]);

graphFamily('top-polynomial-functions', 'Remainder theorem', 'poly-parameter', [
  ['If x² + kx + 1 leaves remainder 9 upon division by x + 2, find k.', '−2', ['2', '−4', '4'],
    'At x = −2 the value is 5 − 2k. Set it to 9 and solve.'],
  ['If 2x² − kx + 5 leaves remainder 2 upon division by x − 1, find k.', '5', ['−5', '3', '7'],
    'Using x = 1 gives 7 − k = 2. Therefore k = 5.'],
]);

graphFamily('top-polynomial-functions', 'Factor theorem', 'poly-zero-intercept', [
  ['If P(7) = 0, which factor and intercept are paired correctly?', 'x − 7 and (7, 0)', ['x + 7 and (7, 0)', 'x − 7 and (0, 7)', 'x + 7 and (−7, 0)'],
    'A zero at c = 7 means x − 7 divides P and the graph passes through (7, 0).'],
  ['If P(−6) = 0, which divisor is guaranteed to divide P without a remainder?', 'x + 6', ['x − 6', '6x + 1', 'x'],
    'The factor is x − c. With c = −6, the factor becomes x + 6.'],
]);

graphFamily('top-polynomial-functions', 'Synthetic division', 'poly-setup', [
  ['Which coefficient row represents 2x⁴ + 6x − 1 in synthetic division?', '[2, 0, 0, 6, −1]', ['[2, 6, −1]', '[2, 0, 6, 0, −1]', '[2, 0, 0, −6, 1]'],
    'List degree 4 through degree 0. The x³ and x² coefficients are both zero.'],
  ['In synthetic division of x³ − 3x² + 4 by x + 2, which setup is correct?', 'c = −2; [1, −3, 0, 4]', ['c = 2; [1, −3, 0, 4]', 'c = −2; [1, −3, 4]', 'c = −2; [1, 0, −3, 4]'],
    'Solve x + 2 = 0 for the synthetic value and insert a zero for the missing x term.'],
]);

graphFamily('top-polynomial-functions', 'Synthetic division', 'poly-quotient', [
  ['Divide 2x³ + x² − x + 2 by x − 1. What is the quotient?', '2x² + 3x + 2', ['2x² + 3x + 4', '2x² − x', '2x² + x − 1'],
    'Synthetic totals at c = 1 are 2, 3, 2, 4. The last value is the remainder.'],
  ['Divide x³ − x² + 2x − 4 by x + 1. What is the quotient?', 'x² − 2x + 4', ['x² − 2x − 8', 'x² + 4', 'x² − x + 2'],
    'The totals at c = −1 are 1, −2, 4, −8. Use the first three as quotient coefficients.'],
]);

graphFamily('top-polynomial-functions', 'Synthetic division', 'poly-repeat-test', [
  ['Two successive divisions of a polynomial by x + 1 give zero remainders. Dividing the second quotient by x + 1 gives remainder 5. What is the multiplicity of −1?', '2', ['1', '3', '5'],
    'Exactly two factors of x + 1 divide out. The nonzero third remainder rules out another factor, so the multiplicity is 2.'],
  ['P divided by x − 5 gives quotient x − 5 and remainder 9. What is P(5)?', '9', ['0', '5', '−9'],
    'In P(x) = (x − 5)Q(x) + 9, substituting x = 5 leaves only 9.'],
]);

graphFamily('top-polynomial-functions', 'Rational zeros', 'poly-candidate', [
  ['Which is an allowed rational-zero candidate of 6x³ + 5x − 14 before testing?', '7/3', ['3/7', '5/6', '1/5'],
    'The numerator 7 divides 14 and the denominator 3 divides 6.'],
  ['Which is an allowed rational-zero candidate of 5x³ − x + 12 before testing?', '4/5', ['5/4', '3/2', '2/3'],
    'The numerator 4 divides 12 and the denominator 5 divides the leading coefficient.'],
]);

graphFamily('top-polynomial-functions', 'Rational zeros', 'poly-test', [
  ['Which listed candidate is an actual zero of 3x² − 5x + 2?', '2/3', ['−2/3', '1/3', '2'],
    'Evaluating at 2/3 gives 4/3 − 10/3 + 2 = 0. The polynomial factors as (3x − 2)(x − 1).'],
  ['Which listed candidate is an actual zero of 4x² + 4x − 3?', '1/2', ['−1/2', '3/2', '1/4'],
    'Substitute 1/2 to get 1 + 2 − 3 = 0.'],
]);

graphFamily('top-polynomial-functions', 'Rational zeros', 'poly-zero-constant', [
  ['Which set contains all real zeros of x³ − 4x² + 3x?', '{0, 1, 3}', ['{1, 3}', '{0, −1, −3}', '{0, 1, 4}'],
    'Factor out x and then factor x² − 4x + 3 into (x − 1)(x − 3).'],
  ['Which set contains all real zeros of 2x³ + 3x² − 2x?', '{−2, 0, 1/2}', ['{−2, 1/2}', '{−1/2, 0, 2}', '{−2, 0, 2}'],
    'Factor out x. The quotient is (2x − 1)(x + 2), giving roots 1/2 and −2 as well as 0.'],
]);

graphFamily('top-polynomial-functions', 'Multiplicity', 'poly-parity', [
  ['How does the graph of (x − 4)⁴(x + 2)³ behave at x = 4?', 'It touches and turns', ['It crosses', 'It has a hole', 'It has a vertical asymptote'],
    'The multiplicity of 4 is even. The sign stays the same on the two sides near 4.'],
  ['How does the graph of (x + 3)⁵(x − 1)² behave at x = −3?', 'It crosses', ['It touches and turns', 'It has a hole', 'It has no x-intercept there'],
    'The factor x + 3 has odd multiplicity 5, so the sign changes across −3.'],
]);

graphFamily('top-polynomial-functions', 'End behavior', 'poly-leading-term', [
  ['Describe the ends of 4x⁵ − 300x² + 5.', 'Left falls, right rises', ['Left rises, right falls', 'Both rise', 'Both fall'],
    'The leading term is 4x⁵. Odd degree with a positive leading coefficient makes the ends opposite.'],
  ['For P(x) = −2x⁶ + x⁵ + 80, what is the leading term of P(−x) and what happens as x tends to positive infinity?', '−2x⁶, falls', ['2x⁶, rises', '−x⁵, falls', 'x⁵, rises'],
    'Replacing x by −x leaves the even power unchanged. In P(−x) = −2x⁶ − x⁵ + 80 the term −2x⁶ dominates, so the graph falls to the right.'],
]);

graphFamily('top-polynomial-functions', 'Multiplicity', 'poly-construct', [
  ['Which polynomial has a double zero at 5 and a simple zero at −2?', '(x − 5)²(x + 2)', ['(x + 5)²(x − 2)', '(x − 5)(x + 2)²', '(x − 5)(x + 2)'],
    'The two factors must vanish at 5 and −2, with respective powers 2 and 1.'],
  ['Which polynomial has a triple zero at −1 and a simple zero at 6?', '(x + 1)³(x − 6)', ['(x − 1)³(x + 6)', '(x + 1)(x − 6)³', '(x + 1)²(x − 6)'],
    'The factor x + 1 occurs three times and x − 6 occurs once.'],
]);

graphFamily('top-polynomial-functions', 'ECE application', 'poly-characteristic-roots', [
  ['An illustrative model has characteristic polynomial s² + 7s + 10. What are its real roots?', '−5 and −2', ['5 and 2', '−10 and −1', '−7 and 0'],
    'Factor the polynomial as (s + 5)(s + 2), then set each factor to zero.'],
  ['An illustrative model has characteristic polynomial s² − 2s − 15. What are its real roots?', '−3 and 5', ['−5 and 3', '3 and 5', '−1 and 15'],
    'The factors are (s + 3)(s − 5). They give a negative and a positive root.'],
]);

graphFamily('top-polynomial-functions', 'ECE application', 'poly-characteristic-build', [
  ['Which monic characteristic polynomial has roots −1 and −7?', 's² + 8s + 7', ['s² − 8s + 7', 's² + 6s − 7', 's² + 7s + 8'],
    'Multiply the factors (s + 1)(s + 7) to get s² + 8s + 7.'],
  ['Which monic characteristic polynomial has a double root at s = 3?', 's² − 6s + 9', ['s² + 6s + 9', 's² − 9', 's² − 3s + 9'],
    'A double root at 3 gives (s − 3)². Expanding yields s² − 6s + 9.'],
]);

graphFamily('top-polynomial-functions', 'ECE application', 'poly-numerator-root-check', [
  ['In an algebra exercise, the transfer-function numerator is (s − 5)(s + 2)² and the denominator is nonzero there. Which zero is repeated?', '−2', ['2', '5', '−5'],
    'The numerator’s repeated factor is s + 2, which vanishes at −2 and is squared.'],
  ['A model has numerator s² − 25 and the denominator is nonzero at s = ±5. Which are the zeros?', '−5 and 5', ['−25 and 25', '0 and 5', '5 only'],
    'The numerator factors as (s − 5)(s + 5), and both roots remain when the denominator is nonzero there.'],
]);

graphFamily('top-factoring', 'Greatest common factor', 'fac-gcf-selection', [
  ['Find the greatest common monomial factor of 30x⁵ + 45x³ − 75x².', '15x²', ['15x³', '5x²', '30x²'],
    'The coefficient GCD is 15. The smallest shared exponent among 5, 3, and 2 is 2.'],
  ['Find the greatest common monomial factor of 18x⁴ − 27x³ + 36x.', '9x', ['9x³', '3x', '18x'],
    'The coefficients have greatest common divisor 9. The last term limits the shared power to x.'],
]);

graphFamily('top-factoring', 'Greatest common factor', 'fac-quotient-after-gcf', [
  ['Extract 7x from 21x³ + 14x² − 35x. What is left inside?', '3x² + 2x − 5', ['3x³ + 2x² − 5x', '3x² + 2x + 5', '3x² + 14x − 5'],
    'Divide each term by 7x, reducing the degree of each term by one. The last term gives −5.'],
  ['Extract 4x² from 12x⁴ − 20x³ + 8x². What is left inside?', '3x² − 5x + 2', ['3x² + 5x + 2', '3x³ − 5x² + 2x', '3x² − 20x + 8'],
    'The quotients of the three terms by 4x² are 3x², −5x, and 2.'],
]);

graphFamily('top-factoring', 'GCF and special products', 'fac-factor-then-split', [
  ['Which is the complete real factorization of 2x³ − 98x?', '2x(x − 7)(x + 7)', ['2x(x² − 49)', '2x(x − 7)²', '2(x − 7)(x + 7)'],
    'Extract 2x to get x² − 49 as the remaining expression. Its two squared quantities are x and 7.'],
  ['Which is the complete real factorization of 3x² − 108?', '3(x − 6)(x + 6)', ['3(x² − 36)', '3(x − 6)²', '(x − 6)(x + 6)'],
    'Extract 3, then split x² − 36 into x − 6 and x + 6.'],
]);

graphFamily('top-factoring', 'Trinomials', 'fac-monic-pairs', [
  ['Factor x² − x − 30.', '(x − 6)(x + 5)', ['(x + 6)(x − 5)', '(x − 10)(x + 3)', '(x − 6)(x − 5)'],
    'The constants −6 and 5 multiply to −30 and add to −1.'],
  ['Factor x² + 2x − 48.', '(x + 8)(x − 6)', ['(x − 8)(x + 6)', '(x + 12)(x − 4)', '(x + 8)(x + 6)'],
    'The constants 8 and −6 multiply to −48 and add to 2.'],
]);

graphFamily('top-factoring', 'Perfect-square trinomials', 'fac-square-sign', [
  ['Factor 9x² − 24x + 16.', '(3x − 4)²', ['(3x + 4)²', '(3x − 4)(3x + 4)', '(9x − 4)(x − 4)'],
    'The end terms are (3x)² and 4². The middle term equals −2(3x)(4).'],
  ['Which square equals 25x² + 20x + 4?', '(5x + 2)²', ['(5x − 2)²', '(5x + 4)²', '(5x − 2)(5x + 2)'],
    'The square with a plus sign yields the middle term 2(5x)(2) = 20x.'],
]);

graphFamily('top-factoring', 'General trinomials', 'fac-ac-pair', [
  ['For 6x² − 5x − 6, which two coefficients split the middle term?', '−9 and 4', ['9 and −4', '−6 and 6', '−12 and 3'],
    'The pair must have product −36 and sum −5. The pair −9 and 4 satisfies both.'],
  ['For 10x² + 13x + 4, which two coefficients split the middle term?', '5 and 8', ['4 and 10', '−5 and −8', '16 and −3'],
    'The required product is 10 × 4 = 40. The pair 5 and 8 adds to 13.'],
]);

graphFamily('top-factoring', 'Grouping', 'fac-shared-binomial', [
  ['Which binomial is shared after grouping 2x³ + 6x² − 5x − 15?', 'x + 3', ['x − 3', '2x + 3', 'x + 5'],
    'The first group is 2x²(x + 3) and the second is −5(x + 3).'],
  ['Which binomial is shared after grouping 4x³ − 12x² + 7x − 21?', 'x − 3', ['x + 3', 'x − 7', 'x − 4'],
    'The groups become 4x²(x − 3) and 7(x − 3).'],
]);

graphFamily('top-factoring', 'Grouping', 'fac-group-and-expand', [
  ['Factor x³ + 6x² + 2x + 12 by grouping.', '(x + 6)(x² + 2)', ['(x + 6)(x² − 2)', '(x + 2)(x² + 6)', '(x − 6)(x² + 2)'],
    'Both x²(x + 6) and 2(x + 6) share the factor x + 6.'],
  ['Factor 5x³ − 10x² + 3x − 6 by grouping.', '(x − 2)(5x² + 3)', ['(x + 2)(5x² + 3)', '(x − 2)(5x² − 3)', '(x − 3)(5x² + 2)'],
    'Factor 5x² and 3 from the two groups to expose x − 2 in both.'],
]);

graphFamily('top-factoring', 'Complete factoring', 'fac-domain-and-stop', [
  ['Which is the complete real factorization of x⁴ − 256?', '(x − 4)(x + 4)(x² + 16)', ['(x² − 16)(x² + 16)', '(x − 4)²(x + 4)²', '(x − 16)(x + 16)'],
    'Start with (x² − 16)(x² + 16). Split the first quadratic. The second has no real roots.'],
  ['Which factorization is complete over the rationals for x² − 3?', 'x² − 3 is irreducible over the rationals.', ['(x − √3)(x + √3)', '(x − 3)(x + 3)', '(x − 1)(x + 3)'],
    'The only real roots are ±√3, neither of which is rational. A rational linear factor would give a rational root.'],
]);

graphFamily('top-factoring', 'Sum of cubes', 'fac-sum-identity', [
  ['Factor 64x³ + 27 over the reals.', '(4x + 3)(16x² − 12x + 9)', ['(4x + 3)(16x² + 12x + 9)', '(4x − 3)(16x² + 12x + 9)', '(4x + 3)(16x² − 12x − 9)'],
    'Write the bases as 4x and 3. In the sum-of-cubes cofactor the middle product is −12x and the constant is 9.'],
  ['Factor x³ + 216 over the reals.', '(x + 6)(x² − 6x + 36)', ['(x + 6)(x² + 6x + 36)', '(x − 6)(x² + 6x + 36)', '(x + 6)(x² − 6x − 36)'],
    'The constant is 6³. The sum identity gives a plus in the linear factor and a minus in the cofactor’s middle term.'],
]);

graphFamily('top-factoring', 'Cubes', 'fac-difference-identity', [
  ['Factor 27x³ − 1 over the reals.', '(3x − 1)(9x² + 3x + 1)', ['(3x − 1)(9x² − 3x + 1)', '(3x + 1)(9x² − 3x + 1)', '(3x − 1)(9x² + 3x − 1)'],
    'Use (3x)³ − 1³. The difference identity requires positive signs in the quadratic cofactor.'],
  ['Factor 125x³ − 8 over the reals.', '(5x − 2)(25x² + 10x + 4)', ['(5x − 2)(25x² − 10x + 4)', '(5x + 2)(25x² − 10x + 4)', '(5x − 2)(25x² + 10x − 4)'],
    'Use the bases 5x and 2. Their product is 10x and the square of 2 is 4.'],
]);

graphFamily('top-factoring', 'Cubes', 'fac-verify-expansion', [
  ['What does (x + 7)(x² − 7x + 49) expand to?', 'x³ + 343', ['x³ − 343', 'x³ + 7x² + 343', 'x³ + 49'],
    'The middle terms cancel. The constant product is 7 × 49 = 343.'],
  ['What does (3x − 5)(9x² + 15x + 25) expand to?', '27x³ − 125', ['27x³ + 125', '9x³ − 125', '27x³ − 25'],
    'The difference-of-cubes identity gives (3x)³ − 5³.'],
]);

graphFamily('top-factoring', 'ECE application', 'fac-cancel-domain', [
  ['Which simplified rule has the same values and the same domain as (s² − 49)/(s − 7)?', 's + 7 with s ≠ 7', ['s + 7 for every s', 's − 7 with s ≠ 7', 's + 7 with s ≠ −7'],
    'Factor s² − 49 before canceling s − 7. The original denominator still excludes 7.'],
  ['Which simplified rule has the same values and the same domain as (s² − 36)/(s + 6)?', 's − 6 with s ≠ −6', ['s − 6 for every s', 's + 6 with s ≠ −6', 's − 6 with s ≠ 6'],
    'Factor s² − 36 and cancel s + 6. That canceled factor still excludes −6.'],
]);

graphFamily('top-factoring', 'ECE application', 'fac-surviving-zero', [
  ['Which is a zero of (s² − 64)/[(s + 8)(s − 1)] on the original domain?', '8', ['−8', '1', '−1'],
    'The numerator vanishes at ±8, but −8 is excluded. Only 8 is a zero of the ratio.'],
  ['Which is a zero of (s² − 9)/[(s − 3)(s + 5)] on the original domain?', '−3', ['3', '−5', '5'],
    'The numerator factors into s − 3 and s + 3. The root −3 leaves the original denominator nonzero.'],
]);

graphFamily('top-factoring', 'ECE application', 'fac-characteristic-factor', [
  ['Which factorization of the illustrative characteristic polynomial s² + 12s + 36 is correct?', '(s + 6)²', ['(s − 6)²', '(s + 6)(s − 6)', '(s + 1)(s + 36)'],
    'The middle coefficient is 2 × 6 and the constant is 6², so the polynomial is a square.'],
  ['Which factorization of the illustrative characteristic polynomial s² − 4s − 5 is correct?', '(s − 5)(s + 1)', ['(s + 5)(s − 1)', '(s − 5)(s − 1)', '(s − 4)(s + 1)'],
    'The factor constants −5 and 1 multiply to −5 and add to −4.'],
]);

graphFamily('top-polynomial-eq', 'Addition and subtraction', 'polops-align-powers', [
  ['Find (2x³ + 4x − 3) + (−2x³ + x² − x + 5).', 'x² + 3x + 2', ['4x³ + x² + 3x + 2', 'x² + 5x + 2', 'x² + 3x − 8'],
    'The cubic terms cancel. The linear coefficients add to 3, and the constants add to 2.'],
  ['Find (3x³ − 2x + 1) − (3x³ + 4x² − 7x − 2).', '−4x² + 5x + 3', ['4x² − 9x − 1', '−4x² − 9x − 1', '6x³ − 4x² + 5x + 3'],
    'Reverse all signs of the second polynomial. The cubic terms cancel and −2x + 7x gives 5x.'],
]);

graphFamily('top-polynomial-eq', 'Multiplication', 'polops-distribute-products', [
  ['Expand 2x²(−3x² + x − 5).', '−6x⁴ + 2x³ − 10x²', ['−6x⁴ − 2x³ − 10x²', '−6x² + 2x − 10', '−6x⁴ + 2x³ + 10x²'],
    'Distribute 2x² to all terms, then add the powers of x within each product.'],
  ['Expand (x + 2)(2x² − x + 1).', '2x³ + 3x² − x + 2', ['2x³ + 3x² + x + 2', '2x³ − x² − x + 2', '2x³ + 4x² − 2x + 2'],
    'The cross contributions combine as −x² + 4x² = 3x² and x − 2x = −x.'],
]);

graphFamily('top-polynomial-eq', 'Multiplication', 'polops-special-product', [
  ['What is the constant term of (4x − 3)(4x + 3)?', '−9', ['9', '−3', '0'],
    'Use the difference of squares, which gives 16x² − 9. The cross terms cancel.'],
  ['What is the coefficient of x in (2x + 5)²?', '20', ['10', '25', '0'],
    'The middle term is twice the cross product (2x)(5), giving 20x.'],
]);

graphFamily('top-polynomial-eq', 'Degree', 'polops-degree-after-combining', [
  ['Find the degree after simplifying 5x⁶ + 4x³ − 5x⁶ − 2x³ + 1.', '3', ['6', '2', '0'],
    'The sixth-degree terms cancel. The remaining expression is 2x³ + 1.'],
  ['Find the degree of (4x⁴ − x²) + (−4x⁴ + x² + 9).', '0', ['4', '2', 'No finite degree'],
    'The variable terms cancel, leaving the nonzero constant 9. A nonzero constant has degree zero.'],
]);

graphFamily('top-polynomial-eq', 'Leading coefficient', 'polops-standard-form', [
  ['What is the leading coefficient of 1 − x + 5x⁵ − 8x⁵?', '−3', ['5', '8', '1'],
    'Combining the fifth-degree terms leaves −3x⁵, the term of highest degree.'],
  ['What is the leading coefficient of 2x⁴ + 3x³ − 2x⁴ − 4x³ + x?', '−1', ['2', '−4', '1'],
    'The fourth-degree terms cancel and the cubic coefficient becomes 3 − 4 = −1.'],
]);

graphFamily('top-polynomial-eq', 'Evaluation', 'polops-evaluate-negative', [
  ['Evaluate P(−3) if P(x) = 2x² − x + 4.', '25', ['19', '−17', '13'],
    'Use parentheses at −3. The three terms are 18, 3, and 4, which sum to 25.'],
  ['Evaluate P(−2) if P(x) = x⁴ + 2x³ − 3x.', '6', ['−6', '38', '0'],
    'The first two terms give 16 − 16 = 0. The linear term becomes 6.'],
]);

graphFamily('top-polynomial-eq', 'Polynomial division', 'polops-quadratic-divisor', [
  ['Divide x³ − 2x² + 4x + 1 by x² + 1. What is the remainder?', '3x + 3', ['3x − 1', 'x − 2', '4x + 1'],
    'The quotient is x − 2. Subtract (x² + 1)(x − 2) from the dividend to get 3x + 3.'],
  ['Divide 2x³ + x² + 6x + 4 by x² + 2. What is the quotient?', '2x + 1', ['2x + 2', '2x', '2x + 4'],
    'The leading terms give 2x. After subtraction the next leading term is x², yielding quotient term 1.'],
]);

graphFamily('top-polynomial-eq', 'Synthetic division', 'polops-linear-shortcut', [
  ['When dividing x³ − 6x + 1 by x + 2 using the standard synthetic shortcut, which setup is correct?', 'c = −2 with [1, 0, −6, 1]', ['c = 2 with [1, 0, −6, 1]', 'c = −2 with [1, −6, 1]', 'c = −2 with [1, −6, 0, 1]'],
    'Solve x + 2 = 0 and put a zero in the coefficient row for the missing x² term.'],
  ['Use synthetic division on 2x³ − 3x² + 4 by x − 2. What is the remainder?', '8', ['4', '2', '−8'],
    'The coefficient row [2, −3, 0, 4] at c = 2 gives totals [2, 1, 2, 8]. The final number is the remainder.'],
]);

graphFamily('top-polynomial-eq', 'Remainder theorem', 'polops-check-identity', [
  ['If P(x) = (x + 4)Q(x) − 7, what is P(−4)?', '−7', ['7', '−4', '0'],
    'At x = −4 the entire product is zero. The signed remainder −7 is left.'],
  ['If P(5) = 0, what is guaranteed when dividing P(x) by x − 5?', 'The remainder is zero.', ['The quotient is zero.', 'The remainder is 5.', 'The quotient has degree 5.'],
    'By the Remainder Theorem the remainder is P(5), which equals zero.'],
]);

graphFamily('top-polynomial-eq', 'ECE application', 'polops-combine-model-components', [
  ['A calibration model adds B(u) = 5u² − 2u + 7 and C(u) = −2u² + 3u − 5, in volts. What is the corrected polynomial?', '3u² + u + 2', ['7u² − 5u + 12', '3u² − u + 2', '3u² + u + 12'],
    'Add like powers to get quadratic coefficient 3, linear coefficient 1, and constant 2.'],
  ['An illustrative model subtracts E(u) = 2u² − u + 4 from B(u) = 5u² + 3u + 1. What is B − E?', '3u² + 4u − 3', ['7u² + 2u + 5', '3u² + 2u − 3', '3u² + 4u + 5'],
    'Negate each term of E before combining. The linear coefficient becomes 3 + 1 = 4.'],
]);

graphFamily('top-polynomial-eq', 'ECE application', 'polops-evaluate-model', [
  ['A response model is V(u) = 3u² − 4u + 2 volts. Find V(2).', '6 V', ['2 V', '18 V', '10 V'],
    'Evaluate 3(4) − 4(2) + 2 = 12 − 8 + 2 = 6 V.'],
  ['An illustrative calibration model is V(u) = 2u³ − u² + 5 volts. Find V(−1).', '2 V', ['4 V', '6 V', '−2 V'],
    'Substitute −1 to obtain 2(−1) − 1 + 5 = 2 V.'],
]);

graphFamily('top-polynomial-eq', 'ECE application', 'polops-rebuild-model-polynomial', [
  ['An illustrative numerator has divisor s + 2, quotient s − 4, and remainder 7. What is the numerator?', 's² − 2s − 1', ['s² − 2s − 15', 's² + 2s − 1', 's² − 6s + 15'],
    'Use divisor times quotient plus remainder: (s + 2)(s − 4) + 7 = s² − 2s − 1.'],
  ['An illustrative numerator has divisor s² + 1, quotient 2s, and remainder s + 4. What is the numerator?', '2s³ + 3s + 4', ['2s³ + 2s + 4', '2s³ + s + 4', '2s³ + 3s − 4'],
    'Multiplying gives 2s³ + 2s. Adding the remainder s + 4 produces 2s³ + 3s + 4.'],
]);

graphFamily('top-rational-radical-eqs', 'Rational restrictions', 'rreq-original-poles', [
  ['What values are excluded by the original equation 1/(x²−4x)=2/(x−1)?', '0, 1, and 4', ['0 and 4', '1 and 4', '−4, 0, and 1'],
    'Factor the first denominator as x(x−4). It excludes 0 and 4. The denominator on the right also excludes 1.'],
  ['What values are excluded by the original equation 3/(x²−9)=1/(x+3)²?', '−3 and 3', ['−3 only', '3 only', '−9 and 9'],
    'The first denominator factors as (x−3)(x+3), excluding both 3 and −3. The repeated factor on the right adds no new exclusion.'],
]);

graphFamily('top-rational-radical-eqs', 'Rational equations', 'rreq-clear-all-terms', [
  ['Solve 1/(x−2)+2/(x+1)=0.', 'x=1', ['x=−1', 'x=2', 'x=−1/3'],
    'Exclude 2 and −1. The LCD gives (x+1)+2(x−2)=3x−3=0. At x=1 the original left side is −1+1=0.'],
  ['Solve 2/(x+4)−3/(x−2)=0.', 'x=−16', ['x=16', 'x=−4', 'x=2'],
    'Exclude −4 and 2. Clearing both denominators gives 2(x−2)−3(x+4)=−x−16=0. The candidate −16 is in the original domain.'],
]);

graphFamily('top-rational-radical-eqs', 'Restrictions and solving', 'rreq-identity-domain', [
  ['Solve (x²−16)/(x+4)=x−4.', 'All real x except −4', ['All real x except 4', 'All real x', 'No real solution'],
    'Canceling x+4 gives an identity on the original domain. The denominator is zero at −4, which remains excluded.'],
  ['Solve (x²−25)/(x−5)=x+6.', 'No real solution', ['All real x except 5', 'All real x', 'x=5 only'],
    'For x≠5, factoring and canceling gives x+5=x+6, a contradiction. At x=5 the original fraction is undefined.'],
]);

graphFamily('top-rational-radical-eqs', 'Single-radical equations', 'rreq-isolate-root', [
  ['Solve 3√(x+2)−4=11.', 'x=23', ['x=27', 'x=7', 'x=3'],
    'Isolate the principal root to get √(x+2)=5. Squaring gives x=23, and substitution gives 3√25−4=11.'],
  ['Solve 14−2√(x−4)=8.', 'x=13', ['x=1', 'x=7', 'x=40'],
    'Isolate the principal root to get √(x−4)=3. The candidate 13 gives 14−2√9=8 in the original equation.'],
]);

graphFamily('top-rational-radical-eqs', 'Odd radicals', 'rreq-signed-odd-root', [
  ['Solve ∛(3x−2)=−2.', 'x=−2', ['x=2', 'x=−10/3', 'No real solution'],
    'The cube of −2 is −8. Solve 3x−2=−8 to get x=−2. Substitution gives a cube root of −8.'],
  ['Solve 2∛(x+5)+1=−7.', 'x=−69', ['x=−59', 'x=59', 'x=−9'],
    'Isolate the cube root to get ∛(x+5)=−4. Cubing gives x+5=−64, resulting in x=−69.'],
]);

graphFamily('top-rational-radical-eqs', 'Radical equations', 'rreq-isolate-one-of-two', [
  ['Solve √(x+12)−√x=2.', 'x=4', ['x=9', 'x=16', 'x=−4'],
    'From √(x+12)=2+√x, squaring yields x+12=4+4√x+x. Thus √x=2. Check √16−√4=2.'],
  ['Solve √(x + 40) + √x = 10 over the reals.', 'x=9', ['x=3', 'x=16', 'x=36'],
    'Square √(x + 40) = 10 − √x to obtain 40 = 100 − 20√x. Then √x = 3 and x = 9. The original sum is 7 + 3 = 10.'],
]);

graphFamily('top-rational-radical-eqs', 'Extraneous roots', 'rreq-principal-sign', [
  ['Which candidates solve √(x+30)=x?', 'Only x=6', ['Only x=−5', 'Both x=−5 and x=6', 'Neither x=−5 nor x=6'],
    'Squaring gives x²−x−30=0. At 6 the sides equal 6. At −5 the left side is 5 and the right side is −5.'],
  ['Which candidates solve √(2x + 15) = x?', 'Only x=5', ['Only x=−3', 'Both x=−3 and x=5', 'Neither x=−3 nor x=5'],
    'Squaring gives (x − 5)(x + 3) = 0. The right side must be nonnegative, so reject −3. At x = 5 both sides equal 5.'],
]);

graphFamily('top-rational-radical-eqs', 'Extraneous roots', 'rreq-unsafe-resquaring', [
  ['After one squaring step, an equation requires √x=−4/3. What follows?', 'There is no real solution.', ['x=16/9 is a solution.', 'x=−16/9 is a solution.', 'x=4/3 is a solution.'],
    'The principal square root cannot be negative. Squaring again yields 16/9 as a candidate, but its root is positive 4/3.'],
  ['Solve √(x+10)+√x=3.', 'No real solution', ['x=1/36', 'x=1/6', 'x=0'],
    'The domain is x≥0, where √(x+10) is at least √10>3. Isolating and squaring also gives the impossible condition √x=−1/6.'],
]);

graphFamily('top-rational-radical-eqs', 'Extraneous roots', 'rreq-original-undefined', [
  ['For (x²−49)/(x−7)=14, the simplified equation gives x=7. What is the original solution set?', 'Empty set', ['{7}', '{−7}', '{−7, 7}'],
    'At x=7 the original denominator is zero. Canceling the factor x−7 is valid only at allowed inputs, so x=7 must be rejected.'],
  ['After clearing 1/(x−2)=1/(x−2)+(x−5)/(x−5), a learner gets x=2 or x=5. Which candidates satisfy the original equation?', 'Neither candidate', ['Only x=2', 'Only x=5', 'Both candidates'],
    'The original expression excludes 2 and 5. At every allowed input, subtracting the common fraction leaves 0=1.'],
]);

graphFamily('top-rational-radical-eqs', 'ECE application', 'rreq-parallel-inverse', [
  ['Two ideal parallel resistors give a total of 6 Ω. One is 18 Ω. Find the other.', '9 Ω', ['4 Ω', '12 Ω', '24 Ω'],
    'If R is the unknown resistance in ohms, 6(18+R)=18R gives 12R=108. The positive value 9 gives 18×9/27=6.'],
  ['Two ideal parallel resistors give a total of 10 Ω. One is 25 Ω. Find the other.', '50/3 Ω', ['15 Ω', '35 Ω', '25/3 Ω'],
    'If R is the unknown resistance in ohms, 10(25+R)=25R gives 15R=250. Therefore R=50/3.'],
]);

graphFamily('top-rational-radical-eqs', 'ECE application', 'rreq-physical-scope', [
  ['For positive finite R, which interval is the set of totals 7R/(7+R) for two ideal parallel resistors?', '(0, 7) Ω', ['[0, 7] Ω', '(7, ∞) Ω', '[0, ∞) Ω'],
    'The endpoints are approached as R tends to 0 or grows without bound. Every T strictly between 0 and 7 gives a positive finite R=7T/(7−T).'],
  ['A fixed ideal 8 Ω resistor is in parallel with an unknown positive resistor. A proposed total is 12 Ω. What does the model imply?', 'No positive resistance gives that total.', ['The unknown resistance is 4 Ω.', 'The unknown resistance is 20 Ω.', 'The unknown resistance is 24 Ω.'],
    'The total is strictly below 8 Ω for every positive finite second resistor. The equation 12(8+R)=8R gives R=−24 Ω, which is outside the physical domain.'],
]);

graphFamily('top-rational-radical-eqs', 'ECE application', 'rreq-divider-target', [
  ['An ideal divider gives V=10R/(4+R) volts for R>0 in ohms. What R produces 2 V?', '1 Ω', ['4 Ω', '5 Ω', '8 Ω'],
    'Clear 4+R to get 2(4+R)=10R, so 8R=8. The positive solution R=1 gives 10/5=2 V.'],
  ['An ideal divider gives V=15R/(5+R) volts for R>0 in ohms. What R produces 9 V?', '15/2 Ω', ['3 Ω', '25/2 Ω', '15 Ω'],
    'Clear 5+R to get 45+9R=15R, so 6R=45. The value 15/2 lies in the allowed positive domain.'],
]);

graphFamily('top-laws-exponents', 'Exponent laws', 'exprad-integer-powers', [
  ['Simplify (3x²y⁴)².', '9x⁴y⁸', ['3x⁴y⁸', '9x²y⁴', '6x⁴y⁸'],
    'Apply the outer square to every factor: square the coefficient and multiply each inner exponent by 2.'],
  ['Write (a⁻²/b³)² with positive exponents for nonzero a and b.', '1/(a⁴b⁶)', ['a⁴/b⁶', 'b⁶/a⁴', '1/(a²b⁶)'],
    'Squaring gives a⁻⁴/b⁶. Rewrite a⁻⁴ as 1/a⁴ and multiply the denominators.'],
]);

graphFamily('top-laws-exponents', 'Rational exponents', 'exprad-reduce-root-power', [
  ['Evaluate (−125)^(2/6) using the real rational-exponent convention.', '−5', ['5', '25', 'Undefined over the reals'],
    'Reduce 2/6 to 1/3 first. The cube root of −125 is −5 because (−5)³ = −125.'],
  ['Evaluate 32^(−3/5).', '1/8', ['8', '−8', '1/6'],
    'The fifth root of 32 is 2. The negative exponent gives the reciprocal of 2³, which is 1/8.'],
]);

graphFamily('top-laws-exponents', 'Radical simplification', 'exprad-perfect-factor', [
  ['Which expression is the fully simplified form of √275?', '5√11', ['11√5', '25√11', '5√55'],
    'Write 275 = 25 · 11 and extract √25 = 5. The remaining radicand 11 has no square factor greater than 1.'],
  ['Which expression is the fully simplified form of ∛(−500)?', '−5∛4', ['5∛4', '−4∛5', '−25∛4'],
    'Factor −500 as (−125) · 4. Take the real cube root of −125 to get the coefficient −5.'],
]);

graphFamily('top-laws-exponents', 'Like radicals', 'exprad-combine-reduced', [
  ['Simplify √32 + 2√50.', '14√2', ['9√2', '7√2', '14√3'],
    'Extract 16 from 32 and 25 from 50. The expression becomes 4√2 + 10√2 = 14√2.'],
  ['Simplify √75 − √12 + √8.', '3√3 + 2√2', ['7√3 + 2√2', '5√3', '5√5'],
    'The three radicals reduce to 5√3, 2√3, and 2√2. Subtract the first two coefficients and leave the √2 term.'],
]);

graphFamily('top-laws-exponents', 'Like radicals', 'exprad-multiply-reduced', [
  ['Simplify √14 · √21.', '7√6', ['7√3', '3√14', '21√2'],
    'The nonnegative radicands multiply to 294. Because 294 = 49 · 6, its square root is 7√6.'],
  ['Simplify 2√10 · 3√15.', '30√6', ['6√6', '15√6', '30√3'],
    'The coefficients multiply to 6. The roots multiply to √150 = 5√6, giving 30√6.'],
]);

graphFamily('top-laws-exponents', 'Rationalizing denominators', 'exprad-rationalize-conjugate', [
  ['Rationalize 5/(√6+1).', '√6−1', ['√6+1', '(√6−1)/5', '5(√6−1)'],
    'Multiply the numerator and denominator by √6−1. The denominator becomes 6−1=5, which cancels the numerator factor of 5.'],
  ['Rationalize 2/(3−√11).', '−3−√11', ['3+√11', '−3+√11', '(3+√11)/2'],
    'Use the conjugate 3+√11. The denominator becomes 9−11=−2. Canceling 2 against −2 leaves −(3+√11).'],
]);

graphFamily('top-laws-exponents', 'Radical domains', 'exprad-even-root-boundary', [
  ['What is the real domain of √(9−2x)?', 'x≤9/2', ['x<9/2', 'x≥9/2', 'x≤9'],
    'Require 9−2x≥0. Dividing by −2 reverses the inequality and includes the endpoint where the root is zero.'],
  ['What is the real domain of 2/√(5−x)?', 'x<5', ['x≤5', 'x>5', 'All real x except 5'],
    'The denominator must be real and nonzero, so 5−x must be strictly positive.'],
]);

graphFamily('top-laws-exponents', 'Radical domains', 'exprad-odd-reciprocal', [
  ['What is the real domain of 1/∛(x+2)?', 'All real x except −2', ['x>−2', 'x≥−2', 'All real x'],
    'The odd root accepts every real input. Division by zero excludes x=−2, the only input making the cube root zero.'],
  ['What is the real domain of (x−7)^(−2/3)?', 'All real x except 7', ['x>7', 'x≥7', 'All real x'],
    'The reduced denominator is odd, so negative bases are allowed. The negative exponent takes a reciprocal and excludes the zero base at x=7.'],
]);

graphFamily('top-laws-exponents', 'Radical domains', 'exprad-principal-value', [
  ['For all real t, which expression equals √((2t+1)²)?', '|2t+1|', ['2t+1', '−2t−1', '(2t+1)²'],
    'A principal square root is nonnegative. The square root of u² equals |u| whether u is positive, negative, or zero.'],
  ['What is the value of √((x−4)²) at x=1?', '3', ['−3', '9', '1'],
    'The radicand is (1−4)²=9. The principal square root is 3, equivalently |1−4|.'],
]);

graphFamily('top-laws-exponents', 'ECE application', 'exprad-quadratic-scale', [
  ['At fixed R>0, P=V²/R. If V changes from 12 to 6, what is the ratio of new P to original P?', '1/4', ['1/2', '2', '4'],
    'The voltage multiplier is 6/12=1/2 and appears squared. The fixed resistance cancels in the ratio.'],
  ['The ideal model E=kv² has fixed k>0. If E must rise by a factor of 25, by what factor must positive v rise?', '5', ['25', '625', '1/5'],
    'The multiplier of v must square to 25. The positive multiplier that satisfies this requirement is 5.'],
]);

graphFamily('top-laws-exponents', 'ECE application', 'exprad-reciprocal-scale', [
  ['In the model S=k/d² with fixed k>0 and d>0, d drops to one quarter of its initial value. What is the multiplier for S?', '16', ['4', '1/4', '1/16'],
    'The squared denominator is multiplied by (1/4)²=1/16, so the overall quotient is multiplied by 16.'],
  ['An illustrative law A=c/f³ has fixed c>0 and f>0. If f doubles, what is the multiplier for A?', '1/8', ['1/2', '1/6', '8'],
    'The denominator scales by the cube of 2, which is 8. The numerator is fixed, so A is one eighth of its initial value.'],
]);

graphFamily('top-laws-exponents', 'ECE application', 'exprad-fractional-scale', [
  ['In the illustrative model M=kd^(2/3) with fixed k>0, positive d is multiplied by 27. What is the multiplier for M?', '9', ['3', '18', '81'],
    'The multiplier is 27^(2/3). Its cube root is 3, and the square of 3 is 9.'],
  ['In the model W=kℓ^(1/2), with fixed k>0 and ℓ>0, ℓ is multiplied by 1/9. What is the multiplier for W?', '1/3', ['1/9', '3', '1/81'],
    'The input multiplier enters through a principal square root. The square root of 1/9 is 1/3.'],
]);

graphFamily('top-alg-fractions', 'Domain restrictions', 'ratex-combine-original-exclusions', [
  ['List the excluded values in the product [3/(x²−9)]·[1/(x−4)].', '−3, 3, and 4', ['3 and 4', '−3 and 3', '−4, −3, and 3'],
    'The first denominator factors as (x−3)(x+3). The second denominator also excludes 4.'],
  ['List the excluded values in 1/(x²−4x)+2/(x−3)².', '0, 3, and 4', ['0 and 4', '3 and 4', '−4, 0, and 3'],
    'The first denominator is x(x−4), which excludes 0 and 4. The repeated factor (x−3)² excludes 3.'],
]);

graphFamily('top-alg-fractions', 'Domain restrictions', 'ratex-preserve-cancelled-point', [
  ['What is the original domain of (x²−64)/[(x−8)(x+1)] after simplifying?', 'All real x except −1 and 8', ['All real x except −1', 'All real x except −8 and −1', 'All real x except 8'],
    'The original denominator vanishes at −1 and 8. Canceling x−8 leaves its zero excluded.'],
  ['What is the original domain of (x²−5x)/(x−5) after reducing the formula to x?', 'All real x except 5', ['All real x', 'All real x except 0', 'All real x except 0 and 5'],
    'The original denominator is zero at 5. The numerator is zero at 0, which is an allowed input.'],
]);

graphFamily('top-alg-fractions', 'Domain restrictions', 'ratex-allow-nonzero-denominator', [
  ['Which input is allowed in (x−9)/[(x+5)(x−2)]?', 'x=9', ['x=−5', 'x=2', 'No real x is allowed'],
    'A zero numerator is allowed when the denominator is nonzero. At x=9 the denominator is 14·7, while −5 and 2 make it zero.'],
  ['Which input is allowed in [1/(x−7)]+[1/(x+2)]?', 'x=−3', ['x=−2', 'x=7', 'The expression is undefined for every negative input.'],
    'At x=−3 the denominators are −10 and −1. Both are nonzero, so the sum is defined.'],
]);

graphFamily('top-alg-fractions', 'Simplification and signs', 'ratex-cancel-common-factor', [
  ['Simplify (x²−25)/(x²−9x+20) on its original domain.', '(x+5)/(x−4)', ['(x−5)/(x−4)', '(x+5)/(x+4)', '(x−4)/(x+5)'],
    'Factor the top as (x−5)(x+5) and the bottom as (x−5)(x−4). Cancel x−5 while retaining the exclusions 4 and 5.'],
  ['Simplify (x²+9x+14)/(x²+x−2) on its original domain.', '(x+7)/(x−1)', ['(x+2)/(x−1)', '(x+7)/(x+2)', '(x−1)/(x+7)'],
    'The two quadratics factor as (x+7)(x+2) and (x−1)(x+2). Cancel only the common factor x+2.'],
]);

graphFamily('top-alg-fractions', 'Simplification and signs', 'ratex-retain-negative-factor', [
  ['Simplify (x²−81)/(9−x), with x≠9.', '−(x+9)', ['x+9', '−(x−9)', 'x−9'],
    'The bottom is −(x−9) and the top is (x−9)(x+9). Cancel x−9 and retain the factor −1.'],
  ['Which fraction equals 6/(12−x) on its original domain?', '−6/(x−12)', ['6/(x−12)', '−6/(x+12)', '6/(x+12)'],
    'Reversing the terms of the denominator gives 12−x=−(x−12). Transfer the factor −1 to the numerator.'],
]);

graphFamily('top-alg-fractions', 'Simplification and signs', 'ratex-multiplicity-and-distribution', [
  ['Simplify (x²−4x+4)/(x²−4), with x≠−2,2.', '(x−2)/(x+2)', ['(x+2)/(x−2)', '1/(x+2)', 'x−2'],
    'The numerator is (x−2)². The denominator factors as (x−2)(x+2), so cancel one factor of x−2.'],
  ['Simplify (8u²−12u)/(4u) for u≠0.', '2u−3', ['2u−12', '2u²−3', '8u−3'],
    'Factor the numerator as 4u(2u−3). The common factor 4u is nonzero on the specified domain.'],
]);

graphFamily('top-alg-fractions', 'Multiplication and division', 'ratex-factor-product', [
  ['Simplify [(x²−36)/(x+2)]·[(x+2)/(x−6)] on its original domain.', 'x+6', ['x−6', '1', 'x²−36'],
    'Factor x²−36 as (x−6)(x+6). Cancel x−6 and x+2 in the product. The exclusions are x=6 and x=−2.'],
  ['Simplify [10t²/(t+4)]·[(t+4)/(15t)] on its original domain.', '2t/3', ['3t/2', '2t²/3', '2/(3t)'],
    'Cancel t+4 and one factor of t, and reduce 10/15 to 2/3. The input still excludes 0 and −4.'],
]);

graphFamily('top-alg-fractions', 'Multiplication and division', 'ratex-reciprocal-and-reduce', [
  ['Simplify 3/(x−4) ÷ 6/(x+5) on its original domain.', '(x+5)/[2(x−4)]', ['2(x+5)/(x−4)', '(x−4)/[2(x+5)]', '(x+5)/(x−4)'],
    'Multiply by (x+5)/6 and reduce the constant 3/6. The original expression excludes 4 and −5.'],
  ['Simplify t/(t+6) ÷ t²/(t−2) on its original domain.', '(t−2)/[t(t+6)]', ['t(t−2)/(t+6)', '(t+6)/[t(t−2)]', '(t−2)/(t+6)'],
    'Multiply by (t−2)/t² and cancel one factor of t. The original denominators exclude −6 and 2, and the divisor excludes 0.'],
]);

graphFamily('top-alg-fractions', 'Multiplication and division', 'ratex-divisor-domain', [
  ['Which input must be excluded because the divisor is zero in 1/(x−3) ÷ (x+8)/(x−2)?', 'x=−8', ['x=−2', 'x=2', 'x=3'],
    'The divisor numerator is zero at −8 and its denominator is nonzero there. The values 2 and 3 are separately excluded by original denominators.'],
  ['Which exclusions apply to (x−4)/(x+1) ÷ (x−6)/(x²−9)?', '−3, −1, 3, and 6', ['−3, −1, and 3', '−3, −1, 3, 4, and 6', '−3, 3, and 6'],
    'Original denominators exclude −1 and both zeros of x²−9. The divisor numerator excludes 6. The dividend may be zero at 4.'],
]);

graphFamily('top-alg-fractions', 'Addition and subtraction', 'ratex-lowest-common-multiple', [
  ['Find the LCD of (x+3)² and x²−9.', '(x+3)²(x−3)', ['(x+3)(x−3)', '(x+3)(x−3)²', '(x+3)³(x−3)'],
    'The second denominator factors as (x+3)(x−3). Take the larger required power of each factor.'],
  ['Find the LCD of x(x−4) and x²(x−4)³.', 'x²(x−4)³', ['x(x−4)³', 'x³(x−4)⁴', 'x²(x−4)²'],
    'The second denominator already has every factor of the first at an equal or greater power.'],
]);

graphFamily('top-alg-fractions', 'Addition and subtraction', 'ratex-combine-numerators', [
  ['Simplify (5x+1)/(x−8) − (2x−6)/(x−8), with x≠8.', '(3x+7)/(x−8)', ['(3x−5)/(x−8)', '(7x−5)/(x−8)', '(3x+7)/(2x−16)'],
    'Keep the matching denominator. The numerator is (5x+1)−(2x−6)=5x+1−2x+6=3x+7.'],
  ['Simplify 4/(x+5) − 1/(x−2).', '(3x−13)/[(x+5)(x−2)]', ['(3x−3)/[(x+5)(x−2)]', '(5x−3)/[(x+5)(x−2)]', '3/[(x+5)(x−2)]'],
    'Over the LCD, subtract the whole second numerator: 4(x−2)−(x+5)=3x−13.'],
]);

graphFamily('top-alg-fractions', 'Addition and subtraction', 'ratex-repeated-or-opposite', [
  ['Simplify 2/(x−7)² − 3/(x−7), with x≠7.', '(23−3x)/(x−7)²', ['(−3x−19)/(x−7)²', '(3x−19)/(x−7)²', '−1/(x−7)²'],
    'The LCD is (x−7)². The numerator becomes 2−3(x−7)=23−3x.'],
  ['Simplify 5/(x−6) + 2/(6−x), with x≠6.', '3/(x−6)', ['7/(x−6)', '3/(6−x)', '7/(6−x)'],
    'Replace 6−x by −(x−6), then combine the numerators 5 and −2 over the same denominator.'],
]);

graphFamily('top-alg-fractions', 'Complex fractions', 'ratex-clear-inner-lcd', [
  ['On its original domain, simplify [1/(x−2)+1]/[1/(x−2)].', 'x−1', ['x−2', 'x+1', '1/(x−1)'],
    'Multiply the numerator and denominator by x−2. The bottom becomes 1 and the top becomes 1+(x−2)=x−1. Keep x≠2.'],
  ['On its original domain, simplify [1/x+1/(x−3)]/[1/x−1/(x−3)].', '(3−2x)/3', ['(2x−3)/3', '3/(3−2x)', '(2x−3)/(x−3)'],
    'Multiply top and bottom by x(x−3). The top becomes 2x−3 and the bottom becomes −3. The inner fractions still exclude 0 and 3.'],
]);

graphFamily('top-alg-fractions', 'Complex fractions', 'ratex-zero-entire-lower', [
  ['For which inputs is [2/(x+3)]/[1/(x+3)−1/6] undefined?', 'x=−3 or x=3', ['x=−3 only', 'x=3 only', 'x=−3 or x=6'],
    'The inner denominator excludes −3. The entire lower expression also vanishes when x+3=6, giving x=3.'],
  ['For which inputs is [3/x]/[1/x+1/(x−10)] undefined?', 'x=0, 5, or 10', ['x=0 or x=10', 'x=5 or x=10', 'x=0 or x=5'],
    'The inner denominators exclude 0 and 10. On that domain the lower expression has numerator 2x−10, so it also excludes 5.'],
]);

graphFamily('top-alg-fractions', 'Complex fractions', 'ratex-reciprocal-model', [
  ['For positive R measured in ohms, simplify the reciprocal sum 1/(1/R+1/5).', '5R/(R+5)', ['(R+5)/(5R)', 'R/(R+5)', '5/(R+5)'],
    'Write the inner sum as (R+5)/(5R), then take its reciprocal on the positive domain.'],
  ['A constant-rate model gives a completion time 1/(1/t+1/9) hours, with t>0. Which formula is equivalent?', '9t/(t+9)', ['9/(t+9)', '(t+9)/(9t)', 't/(t+9)'],
    'The inner sum is (t+9)/(9t). It is positive, so its reciprocal is 9t/(t+9).'],
]);

graphFamily('top-linear-eq', 'Distribution', 'lineq-signed-distribution', [
  ['Solve 4−3(2x−5)=x+5.', 'x=2', ['x=−2', 'x=−16/7', 'x=14/5'],
    'Distribute the negative factor to get 19−6x=x+5. Collect terms to obtain 14=7x.'],
  ['Solve 5(2−x)+3=2(x−4).', 'x=3', ['x=−3', 'x=5/7', 'x=7'],
    'Distribute to get 13−5x=2x−8. Add 5x and 8 to get 21=7x.'],
]);

graphFamily('top-linear-eq', 'Multi-step equations', 'lineq-collect-left-and-right', [
  ['Solve −5x+8=3x−20.', 'x=7/2', ['x=−7/2', 'x=3/2', 'x=14'],
    'Add 5x and add 20 to obtain 28=8x. Dividing gives 7/2.'],
  ['Solve 7x−9=11x+3.', 'x=−3', ['x=3', 'x=−3/2', 'x=12'],
    'Subtract 7x and subtract 3. The result −12=4x gives x=−3.'],
]);

graphFamily('top-linear-eq', 'One-variable equations', 'lineq-check-by-substitution', [
  ['Which substitution verifies x=2 in 4(2x−3)=3x−2?', 'The original sides both equal 4.', ['The original sides both equal 2.', 'The left side is 8 and the right side is 4.', 'The left side is 4 and the right side is 8.'],
    'At x=2 the left gives 4(4−3)=4. The right gives 3(2)−2=4.'],
  ['What value makes the original equation 7−2(x−1)=x true?', 'x=3', ['x=2', 'x=4', 'x=7'],
    'Expand to 9−2x=x, giving x=3. Substitution yields 7−2(2)=3, matching the right side.'],
]);

graphFamily('top-linear-eq', 'Fractional coefficients', 'lineq-solve-numeric-lcd', [
  ['Solve x/4+(x−1)/6=3.', 'x=38/5', ['x=34/5', 'x=36/5', 'x=38/7'],
    'The LCD is 12. Clearing gives 3x+2(x−1)=36, so 5x−2=36 and x=38/5.'],
  ['Solve (3x−2)/5−(x+3)/10=3.', 'x=37/5', ['x=23/5', 'x=33/5', 'x=37/7'],
    'Multiply every term by 10. The resulting equation is 2(3x−2)−(x+3)=30, so 5x−7=30.'],
]);

graphFamily('top-linear-eq', 'Fractional equation', 'lineq-original-variable-domain', [
  ['Solve (4x+8)/(x+2)=x+1 over the reals.', 'x=3', ['x=−2', 'x=5', 'No real solution'],
    'Exclude −2. The numerator factors as 4(x+2), so the equation on that domain is 4=x+1. Its candidate 3 is allowed.'],
  ['Solve (5x−20)/(x−4)=x+1 over the reals.', 'No real solution', ['x=4', 'x=5', 'All real x except 4'],
    'Exclude 4. The left side simplifies to 5, so the only candidate is x=4. The original denominator is zero there.'],
]);

graphFamily('top-linear-eq', 'Fractional linear equations', 'lineq-equivalent-lcd-step', [
  ['What equation results from multiplying (x−3)/8+2=(x+1)/4 by 8?', 'x−3+16=2(x+1)', ['x−3+2=2(x+1)', 'x−3+16=x+1', 'x−3+16=4(x+1)'],
    'The factors on the two numerators are 8/8=1 and 8/4=2. The standalone constant 2 is also multiplied by 8.'],
  ['What equation results from multiplying (x+4)/3−2=(x−1)/6 by 6?', '2(x+4)−12=x−1', ['2(x+4)−2=x−1', 'x+4−12=x−1', '2(x+4)−12=6(x−1)'],
    'The LCD 6 scales the first numerator by 2, the standalone constant by 6, and the right numerator by 1.'],
]);

graphFamily('top-linear-eq', 'Equation classification', 'lineq-identify-identity', [
  ['What is the solution set of 7(2x+3)=14x+21?', 'All real x', ['No real x', 'x=0 only', 'x=−3/2 only'],
    'The left expands to the exact right-hand expression 14x+21, so the equation is true for all real x.'],
  ['For what constant k does −3(2x − 5) + k = −6x + 16 hold for every real x?', 'k=1', ['k=−1', 'k=31', 'k=16'],
    'Expand to get −6x + 15 + k = −6x + 16. The coefficients already agree, so 15 + k = 16 gives k = 1.'],
]);

graphFamily('top-linear-eq', 'Identity or contradiction', 'lineq-identify-contradiction', [
  ['What is the solution set of 6(x−3)=6x−17?', 'No real x', ['All real x', 'x=0 only', 'x=3 only'],
    'Distribute and subtract 6x. The resulting statement −18=−17 is false.'],
  ['A learner claims 9 − (2x + 4) = −2x + 9 is an identity. Which equality remains after canceling the variable terms?', '5 = 9', ['13 = 9', '9 = 9', '−5 = 9'],
    'The left side simplifies to 5 − 2x. Adding 2x to both sides gives the false statement 5 = 9, so the equation has no solution.'],
]);

graphFamily('top-linear-eq', 'Equation classification', 'lineq-identity-restricted-domain', [
  ['What is the solution set of (x−9)/(x−9)=1?', 'All real x except 9', ['All real x', 'x=9 only', 'No real x'],
    'The numerator and denominator match wherever the original expression is defined. The denominator excludes 9.'],
  ['What is the solution set of (2x+6)/(x+3)=2?', 'All real x except −3', ['All real x', 'x=−3 only', 'No real x'],
    'Factor the numerator as 2(x+3). For x≠−3 the fraction equals 2, while x=−3 is undefined.'],
]);

graphFamily('top-linear-eq', 'Literal equations', 'lineq-factor-target', [
  ['Solve D=kz+c(z−h) for z, assuming k+c≠0.', 'z=(D+ch)/(k+c)', ['z=(D−ch)/(k+c)', 'z=(D+ch)/(k−c)', 'z=(D−ch)/(k−c)'],
    'Distribute c to get D=(k+c)z−ch. Add ch, then divide by k+c.'],
  ['Solve m(u+2)=n(u−1) for u, assuming m≠n.', 'u=(−n−2m)/(m−n)', ['u=(2m−n)/(m−n)', 'u=(−n−2m)/(m+n)', 'u=(n+2m)/(m−n)'],
    'Expanding gives mu+2m=nu−n. Collect the target terms to get (m−n)u=−n−2m.'],
]);

graphFamily('top-linear-eq', 'Literal equations', 'lineq-reverse-operation-order', [
  ['Solve y=(ax+b)/c for x, assuming a and c are nonzero.', 'x=(cy−b)/a', ['x=(cy+b)/a', 'x=(y−b)/(ac)', 'x=c(y−b)/a'],
    'Multiplying by c and subtracting b gives cy−b=ax. Since a ≠ 0, dividing gives x=(cy−b)/a.'],
  ['Solve s=(u+v)t/2 for u, assuming t≠0.', 'u=2s/t−v', ['u=s/(2t)−v', 'u=2s/t+v', 'u=2(s−v)/t'],
    'Multiply by 2 and divide by nonzero t to get 2s/t=u+v. Subtract v to isolate u.'],
]);

graphFamily('top-linear-eq', 'Literal equations', 'lineq-zero-target-coefficient', [
  ['If p=5, what are the real solutions in x of px+8=5x+8?', 'All real x', ['No real x', 'x=0 only', 'x=5 only'],
    'With p=5, the two expressions match. Collecting the target terms gives 0·x=0, which is an identity.'],
  ['For I=0 and V=2, what are the real solutions in R of V=IR?', 'No real R', ['All real R', 'R=0 only', 'R=2 only'],
    'Substitute the values to get 2=0·R. The right side is always 0, so no R can satisfy it.'],
]);

graphFamily('top-linear-eq', 'ECE application', 'lineq-offset-model', [
  ['An illustrative meter model is z=6+4t, with t measured in seconds. How long until z=26?', '5 s', ['8 s', '20 s', '13/2 s'],
    'Set 6+4t=26. The change from the initial reading is 20, so t=20/4=5 seconds.'],
  ['An illustrative instrument reads S=2+3q for q≥0. What q gives a reading of 23?', 'q=7', ['q=23/3', 'q=25/3', 'q=21'],
    'The target yields 2+3q=23. Subtract the offset 2 and divide the remaining 21 by 3.'],
]);

graphFamily('top-linear-eq', 'ECE application', 'lineq-check-model-domain', [
  ['A model C=12+5n applies only to nonnegative integers n. Which n yields C=31?', 'No admitted n', ['n=3', 'n=4', 'n=5'],
    'Solving gives n=19/5, outside the integer domain. The neighboring valid counts give 27 and 32.'],
  ['The model y=15−2t is valid for t≥0. For which allowed t does y=19?', 'No allowed t', ['t=−2', 't=2', 't=17'],
    'Substitution and rearrangement yield −2t=4 and t=−2. This candidate is below the lower bound t≥0.'],
]);

graphFamily('top-linear-eq', 'ECE application', 'lineq-isolate-with-units', [
  ['In the ideal model V=IR, find R when V=28 V and I=4 A.', '7 Ω', ['7 A', '24 Ω', '112 Ω'],
    'Divide by the nonzero current. The quotient is 28/4=7 volts per ampere, which is 7 ohms.'],
  ['Using Q=It, find the time for a constant 2 A current to transfer 20 C.', '10 s', ['10 A', '18 s', '40 s'],
    'Rearrange to t=Q/I. Dividing 20 coulombs by 2 coulombs per second gives 10 seconds.'],
]);

graphFamily('top-quadratics', 'Completing the square', 'quadeq-complete-and-solve', [
  ['Solve x²+8x+3=0 by completing the square.', 'x=−4±√13', ['x=4±√13', 'x=−4±√19', 'x=−4±13'],
    'Move 3 to the right and add 16 to both sides to get (x+4)²=13. Take both square roots, then subtract 4.'],
  ['Solve x²−4x−6=0 by completing the square.', 'x=2±√10', ['x=−2±√10', 'x=2±√2', 'x=2+√10 only'],
    'Move −6 to the right and add 4 to both sides. The equation (x−2)²=10 gives both signs.'],
]);

graphFamily('top-quadratics', 'Quadratic formula', 'quadeq-exact-irrational-roots', [
  ['What are the exact roots of 4x²+4x−7=0?', 'x=−1/2±√2', ['x=1/2±√2', 'x=−1/2±2√2', 'x=−1±√2'],
    'The discriminant is 16+112=128. Then (−4±√128)/8 simplifies to −1/2±√2.'],
  ['What are the exact roots of 3x²−12x+5=0?', 'x=2±√21/3', ['x=−2±√21/3', 'x=2±√21', 'x=2±√7/3'],
    'The discriminant is 144−60=84. Simplify (12±√84)/6 using √84=2√21.'],
]);

graphFamily('top-quadratics', 'Quadratic formula', 'quadeq-exact-nonreal-roots', [
  ['Find both complex roots of x²−6x+13=0.', 'x=3±2i', ['x=−3±2i', 'x=3±2', 'x=3±4i'],
    'The discriminant is 36−52=−16. Thus (6±4i)/2=3±2i.'],
  ['Find both complex roots of 2x²+4x+20=0.', 'x=−1±3i', ['x=1±3i', 'x=−1±3', 'x=−2±3i'],
    'Divide by 2 and rewrite as (x+1)²+9=0. Then (x+1)²=−9, so x+1=±3i.'],
]);

graphFamily('top-quadratics', 'Discriminant', 'quadeq-vertex-intercept-count', [
  ['The graph y=−2(x+1)²+5 opens downward. How many x-intercepts does it have?', 'Two x-intercepts', ['One x-intercept', 'No x-intercepts', 'Infinitely many x-intercepts'],
    'Its maximum vertex is above the x-axis at y=5. Both arms extend downward and each crosses the x-axis once.'],
  ['The graph y=−3(x−2)²−1 opens downward. What does it show about the equation y=0?', 'There are no real roots.', ['There is one repeated real root.', 'There are two distinct real roots.', 'Every real x is a root.'],
    'The highest point is below the axis at y=−1. The rest of the graph lies at or below that height.'],
]);

graphFamily('top-quadratics', 'Root relationships', 'quadeq-sum-and-product', [
  ['For the roots of 4x²−12x−7=0, what are their sum and product?', 'Sum 3, product −7/4', ['Sum −3, product −7/4', 'Sum −7/4, product 3', 'Sum 3, product 7/4'],
    'Use sum=−b/a=−(−12)/4=3 and product=c/a=−7/4.'],
  ['For the roots of 2x²+5x+9=0, what are their sum and product?', 'Sum −5/2, product 9/2', ['Sum 5/2, product 9/2', 'Sum 9/2, product −5/2', 'Sum −5/2, product −9/2'],
    'Vieta’s relationships also hold for the nonreal conjugate roots. The sum is −5/2 and the product is 9/2.'],
]);

graphFamily('top-quadratics', 'Root relationships', 'quadeq-equation-from-intercepts', [
  ['A parabola crosses the x-axis at −5 and 1 and the y-axis at 10. Which equation fits?', 'y=−2(x+5)(x−1)', ['y=2(x+5)(x−1)', 'y=−2(x−5)(x+1)', 'y=−(x+5)(x−1)'],
    'The x-intercepts give a(x+5)(x−1). At x=0 the value is −5a, so −5a=10 gives a=−2.'],
  ['A parabola crosses the x-axis at −3 and 4 and the y-axis at −24. Which equation fits?', 'y=2(x+3)(x−4)', ['y=−2(x+3)(x−4)', 'y=2(x−3)(x+4)', 'y=(x+3)(x−4)'],
    'The x-intercepts give a(x+3)(x−4). The y-intercept is −12a, which equals −24 when a=2.'],
]);

graphFamily('top-quadratics', 'Method selection', 'quadeq-identify-isolated-square', [
  ['Which method directly solves −3(x+5)²=−21 without expanding the square?', 'Divide by −3 and take both square roots.', ['Set x+5 equal to 0.', 'Take the positive square root of −21.', 'Use the discriminant sign alone.'],
    'Dividing by −3 gives (x+5)²=7. The square-root method yields x+5=±√7.'],
  ['Which method directly solves 5(x+1)²=11 without expanding the square?', 'Divide by 5 and take both square roots.', ['Set x+1 equal to 0.', 'Set x+1 equal to 11/5.', 'Take only the negative square root after division.'],
    'After dividing by 5 the square is isolated. Taking both square roots gives x+1=±√(11/5).'],
]);

graphFamily('top-quadratics', 'Method selection', 'quadeq-direct-factor-choice', [
  ['Which factored equation can be used to solve x²−6x+8=0 by the zero-product property?', '(x−2)(x−4)=0', ['(x+2)(x+4)=0', '(x−1)(x−8)=0', '(x−2)(x+4)=0'],
    'The factors use constants whose product is 8 and sum is −6. Expanding (x−2)(x−4) reproduces the original.'],
  ["Which factoring method finds both solutions of 3x² − 15x = 0?", "Factor out 3x, then solve 3x = 0 or x − 5 = 0 separately.", ["Divide by x and keep only x = 5.", "Divide by x and keep only x = 0.", "Move 15x to the right and assume x is positive."], "Factor the equation as 3x(x − 5) = 0. The zero-product property gives 3x = 0 or x − 5 = 0, so x = 0 or x = 5. Dividing by x at the outset would discard the solution x = 0."],
]);

graphFamily('top-quadratics', 'Method selection', 'quadeq-build-vertex-form', [
  ['Which change builds a perfect square when rewriting y=x²+10x+6 in vertex form?', 'Add and subtract 25 within the expression.', ['Add and subtract 5 within the expression.', 'Add and subtract 10 within the expression.', 'Add 25 to just the right side.'],
    'Half of 10 is 5, so x²+10x+25=(x+5)². Subtract the same 25 to preserve the function.'],
  ['Which method directly rewrites y=2x²−12x+7 in vertex form by building a square?', 'Completing the square', ['Zero-product property', 'Vieta’s product formula', 'Discriminant sign classification'],
    'Factor 2 from the variable terms and add and subtract the square of half of −6 within the parentheses. The result is y=2(x−3)²−11.'],
]);

graphFamily('top-quadratics', 'ECE application', 'quadeq-admissible-root', [
  ['An illustrative model gives (I−3)(I−8)=0 for I in the range 0≤I≤4 A. Which value is admitted?', '3 A', ['8 A', '3 A or 8 A', '4 A'],
    'The algebraic roots are 3 and 8. The model admits 3 A because 8 A is above its upper bound.'],
  ['A rectangle has positive width r and length r+4. If its area is 45, which width is valid?', '5 units', ['−9 units', '9 units', '5 units or −9 units'],
    'Write r²+4r−45=(r−5)(r+9)=0. Only r=5 is a positive width.'],
]);

graphFamily('top-quadratics', 'ECE application', 'quadeq-ground-crossing-time', [
  ['An illustrative height model h(t)=−t²+5t+6 applies for t≥0. When is h(t)=0?', 't=6', ['t=−1', 't=5', 't=1'],
    'The zero-height equation factors as −(t−6)(t+1)=0. Of the two roots only 6 is nonnegative.'],
  ['An illustrative height model h(t)=−2t²+12t+14 applies for t≥0. When is h(t)=0?', 't=7', ['t=−1', 't=6', 't=14'],
    'Factor h(t) as −2(t−7)(t+1). The negative candidate −1 is outside the given time domain.'],
]);

graphFamily('top-quadratics', 'ECE application', 'quadeq-target-at-or-above-maximum', [
  ['A modeled response V(t)=−(t−2)²+6 is defined for t≥0. How often does it reach the target V=7?', 'Never', ['Once, at t=2', 'Twice, before and after t=2', 'At every t≥0'],
    'The response is at most 6 because a real square is nonnegative. Therefore it never reaches 7.'],
  ['A modeled response y=−2(t−4)²+12 is defined for t≥0. How often does it reach the target y=12?', 'Once, at t=4', ['Twice, at t=2 and t=6', 'Never', 'At every t≥0'],
    'The squared term is zero only at t=4. The vertex is the graph’s only contact with the target line.'],
]);

graphFamily('top-real-numbers', 'Number classification', 'realnum-nested-membership', [
  ['With natural numbers starting at 1, what is the smallest listed set containing 14/7?', 'Natural numbers', ['Whole numbers', 'Integers', 'Rational numbers'],
    'The fraction simplifies to 2, which is a positive counting number and also belongs to each larger nested set.'],
  ['Which lists all memberships of −7 among natural, whole, integer, rational, irrational, and real numbers?', 'Integer, rational, and real', ['Integer and real only', 'Whole, integer, rational, and real', 'Rational and real only'],
    'The value is an integer, and −7/1 shows that it is rational. All rational numbers are real.'],
]);

graphFamily('top-real-numbers', 'Number classification', 'realnum-simplify-before-classifying', [
  ['What is the smallest listed set containing √(121/100)?', 'Rational numbers', ['Natural numbers', 'Integers', 'Irrational numbers'],
    'Take the roots of the numerator and denominator to get 11/10. It is rational and not an integer.'],
  ['What is the smallest listed set containing −√64?', 'Integers', ['Whole numbers', 'Natural numbers', 'Irrational numbers'],
    'The principal root √64 equals 8. Applying the outside minus sign gives −8, a negative integer.'],
]);

graphFamily('top-real-numbers', 'Number classification', 'realnum-recognize-irrational', [
  ['Which listed square root is irrational?', '√17', ['√16', '−√9', '√(25/4)'],
    'The positive integer 17 is not a perfect square, so √17 is irrational. The other roots simplify to 4, −3, and 5/2.'],
  ['Which listed value cannot be expressed as a ratio of integers?', 'π/3', ['−5/9', '0.(41)', '√(81/16)'],
    'If π/3 were rational, multiplying by the nonzero rational number 3 would make π rational. The other choices are rational.'],
]);

graphFamily('top-real-numbers', 'Rational decimal forms', 'realnum-reduce-before-denominator-test', [
  ['Why does 21/56 have a terminating decimal despite the factor 7 in 56?', 'It reduces to 3/8.', ['Every denominator divisible by 7 terminates.', 'It reduces to 7/8.', 'It does not have a terminating decimal.'],
    'Cancel the common factor 7 to obtain 3/8. The reduced denominator has only the prime factor 2.'],
  ['Which statement explains the decimal expansion of 18/45?', 'It terminates because the fraction reduces to 2/5.', ['It repeats because 45 contains a factor of 3.', 'It terminates because the fraction reduces to 3/5.', 'It repeats because the numerator is even.'],
    'The original numerator and denominator share a factor of 9. After reduction the denominator is 5, which gives a terminating decimal.'],
]);

graphFamily('top-real-numbers', 'Rational decimal forms', 'realnum-read-exact-decimal', [
  ['Which decimal equals 7/16?', '0.4375', ['0.475', '0.43(75)', '0.416'],
    'Multiplying the numerator and denominator by 625 gives 4375/10000, which is exactly 0.4375.'],
  ['Which decimal equals 5/11?', '0.(45)', ['0.45', '0.4(5)', '0.(54)'],
    'Multiply numerator and denominator by 9 to get 45/99. The two-digit block 45 repeats without end.'],
]);

graphFamily('top-real-numbers', 'Rational decimal forms', 'realnum-convert-repeating-block', [
  ['What fraction equals 0.(36) in lowest terms?', '4/11', ['9/25', '36/90', '6/17'],
    'If x=0.3636…, then 100x−x=36. Therefore x=36/99=4/11.'],
  ['What fraction equals 0.7(2), meaning 0.7222…?', '13/18', ['18/25', '65/99', '7/9'],
    'If x=0.7222…, then 100x−10x=72.222…−7.222…=65. Hence x=65/90=13/18.'],
]);

graphFamily('top-real-numbers', 'Number-line ordering', 'realnum-compare-negative-positions', [
  ['Which value lies farther left on the number line, −7/5 or −1.35?', '−7/5', ['−1.35', 'They mark the same point.', 'Both lie to the right of 0.'],
    'The fraction −7/5 equals −1.4. Since −1.4 is smaller than −1.35, it lies farther left.'],
  ['Which value lies farther right, −√2 or −3/2?', '−√2', ['−3/2', 'They mark the same point.', 'Both lie to the right of 0.'],
    'Because 2<9/4, √2<3/2. Negation reverses the comparison, putting −√2 farther right.'],
]);

graphFamily('top-real-numbers', 'Number-line ordering', 'realnum-mixed-form-order', [
  ['Which list orders the positive values from least to greatest?', '7/5 < √2 < 1.45', ['√2 < 7/5 < 1.45', '7/5 < 1.45 < √2', '1.45 < √2 < 7/5'],
    'The positive values 7/5=1.4 and 1.45 have squares 1.96 and 2.1025. These bracket 2, so their values bracket √2 in that order.'],
  ['Which list orders the negative values from least to greatest?', '−√3 < −1.7 < −5/3', ['−1.7 < −√3 < −5/3', '−5/3 < −1.7 < −√3', '−√3 < −5/3 < −1.7'],
    'Their magnitudes are about 1.732, 1.7, and 1.667. For negative numbers, greater magnitude means a position farther left.'],
]);

graphFamily('top-real-numbers', 'Number-line ordering', 'realnum-equivalent-points', [
  ['Which value occupies the same point as −0.375?', '−3/8', ['−3/10', '−5/8', '3/8'],
    'Write −0.375 as −375/1000 and reduce to −3/8. Equal values occupy the same point.'],
  ['Which value occupies the same point as √(49/25)?', '1.4', ['1.2', '1.96', '−1.4'],
    'The principal square root is 7/5, which equals 1.4. The negative number −1.4 lies on the other side of zero.'],
]);

graphFamily('top-real-numbers', 'Absolute distance', 'realnum-distance-from-two-points', [
  ['Find the distance from −7/4 to 1/2.', '9/4', ['5/4', '−9/4', '7/2'],
    'Compute the absolute difference: |−7/4−1/2|=|−9/4|=9/4.'],
  ['Find the distance from −2.7 to −0.9.', '1.8', ['3.6', '−1.8', '2.7'],
    'Both numbers are negative. The absolute difference is |−2.7−(−0.9)|=1.8.'],
]);

graphFamily('top-real-numbers', 'Absolute distance', 'realnum-coordinates-at-fixed-distance', [
  ['Which points are 4 units from −2?', '−6 and 2', ['−4 and 4', '−2 and 6', '−6 and −2'],
    'Subtract and add 4 to the reference point −2. The two coordinates are −6 and 2.'],
  ['Which points are 3/2 units from 1/4?', '−5/4 and 7/4', ['−3/2 and 3/2', '−7/4 and 5/4', '−1/4 and 3/4'],
    'Compute 1/4−6/4 and 1/4+6/4. These give −5/4 and 7/4, each 3/2 away.'],
]);

graphFamily('top-real-numbers', 'Absolute distance', 'realnum-compare-absolute-distances', [
  ['Which is farther from 0, −11/6 or 1.75?', '−11/6', ['1.75', 'They are the same distance.', 'Neither has a real distance.'],
    'Compare the magnitudes 11/6 and 7/4. In twelfths they are 22/12 and 21/12, so −11/6 is farther away.'],
  ['How do the distances from 0 of −1.125 and 9/8 compare?', 'They are equal.', ['−1.125 is farther from 0.', '9/8 is farther from 0.', 'Both distances are negative.'],
    'The magnitude of −1.125 is 1.125=9/8. Opposite points have equal distance from zero.'],
]);

graphFamily('top-real-numbers', 'Closure and defined operations', 'realnum-counterexample-to-closure', [
  ['Which example disproves closure of the integers under division by a nonzero integer?', '7÷4=7/4', ['12÷3=4', '−6÷3=−2', '0÷2=0'],
    'Both 7 and 4 are integers, the divisor is nonzero, and the quotient 7/4 is outside the integers.'],
  ['Which example disproves closure of the whole numbers under subtraction?', '3−8=−5', ['8−3=5', '8−8=0', '3−0=3'],
    'The inputs 3 and 8 are whole numbers. Their difference −5 is not a whole number.'],
]);

graphFamily('top-real-numbers', 'Closure and defined operations', 'realnum-sum-and-product-closure', [
  ['What set must contain the product of any two rational numbers?', 'Rational numbers', ['Integers', 'Whole numbers', 'Irrational numbers'],
    'The product of a/b and c/d is ac/(bd). Its numerator and nonzero denominator are integers whenever the inputs are rational.'],
  ['What set must contain the sum of any two integers?', 'Integers', ['Whole numbers', 'Natural numbers', 'Irrational numbers'],
    'Integer sums always remain integers. A sum can be negative or zero, so the natural or whole sets are not guaranteed.'],
]);

graphFamily('top-real-numbers', 'Closure and defined operations', 'realnum-undefined-versus-outside-set', [
  ['Which calculation is undefined rather than merely giving a result outside the integers?', '5÷0', ['5÷2', '√5 over the reals', '2−5'],
    'Division by zero is undefined. The other calculations have real results even if the result lies outside a smaller set.'],
  ['Which expression fails to give a real value?', '√(−18)', ['−√18', '0/7', '7/(−18)'],
    'A real square cannot equal −18. A minus sign outside √18 is allowed because its radicand is positive.'],
]);

graphFamily('top-real-numbers', 'Bounds and estimation', 'realnum-positive-radical-bracket', [
  ['Between which consecutive tenths does √11 lie?', '3.3 and 3.4', ['3.2 and 3.3', '3.4 and 3.5', '3.0 and 3.1'],
    'The squares of 3.3 and 3.4 are 10.89 and 11.56, respectively, so they bracket 11.'],
  ['Between which consecutive hundredths does √6 lie?', '2.44 and 2.45', ['2.43 and 2.44', '2.45 and 2.46', '2.48 and 2.49'],
    'Squaring the endpoints gives 5.9536 and 6.0025. Since 6 is between those squares, its positive root is between the endpoints.'],
]);

graphFamily('top-real-numbers', 'Bounds and estimation', 'realnum-negative-radical-bracket', [
  ['Between which consecutive tenths does −√7 lie?', '−2.7 and −2.6', ['−2.6 and −2.5', '−2.8 and −2.7', '2.6 and 2.7'],
    'The positive root lies between 2.6 and 2.7 because their squares bracket 7. Negating reverses the order.'],
  ['Between which consecutive hundredths does −√2 lie?', '−1.42 and −1.41', ['−1.41 and −1.40', '−1.43 and −1.42', '1.41 and 1.42'],
    'Because 1.41²=1.9881 and 1.42²=2.0164, the positive root lies between 1.41 and 1.42. Negate and reverse the bounds.'],
]);

graphFamily('top-real-numbers', 'Bounds and estimation', 'realnum-round-using-midpoint', [
  ['What is √48 rounded to the nearest integer?', '7', ['6', '8', '24'],
    'The root lies below 7 and above 6.5 because 6.5²=42.25<48<49. Its closest integer is 7.'],
  ['What is √15 rounded to the nearest tenth?', '3.9', ['3.8', '4.0', '3.7'],
    'The midpoint between 3.8 and 3.9 is 3.85. Its square is 14.8225, below 15, and 3.9² is above 15. Therefore the root rounds to 3.9.'],
]);

graphFamily('top-signed-numbers', 'Signed operations', 'signednum-opposite-sign-sum', [
  ['Evaluate −11+6.', '−5', ['5', '−17', '17'],
    'Subtract the smaller magnitude 6 from 11. The larger magnitude belongs to the negative value, so the result is −5.'],
  ['Evaluate 9+(−12).', '−3', ['3', '21', '−21'],
    'The signs differ. Subtract 9 from 12 and keep the negative sign of the value with the larger magnitude.'],
]);

graphFamily('top-signed-numbers', 'Signed operations', 'signednum-subtract-the-opposite', [
  ['Evaluate 3−(−9).', '12', ['−6', '6', '−12'],
    'Subtracting a negative number adds its positive opposite. The expression becomes 3+9=12.'],
  ['Evaluate −4−(−14).', '10', ['−10', '18', '−18'],
    'Write the expression as −4+14. The positive operand has the larger magnitude, so the result is positive 10.'],
]);

graphFamily('top-signed-numbers', 'Signed operations', 'signednum-sign-of-product-or-quotient', [
  ['Evaluate (−3)(−2)(−5).', '−30', ['30', '−10', '−6'],
    'The first two negative factors multiply to positive 6. Multiplying 6 by −5 makes the overall product negative 30.'],
  ['Evaluate [(−48)÷(−6)]·(−2).', '−16', ['16', '−4', '4'],
    'The two negatives in the quotient give positive 8. Multiplying by −2 changes the sign and doubles the magnitude.'],
]);

graphFamily('top-signed-numbers', 'Fraction equivalence', 'signednum-lowest-terms', [
  ['Simplify −36/48 to lowest terms.', '−3/4', ['3/4', '−4/3', '−9/16'],
    'The greatest common factor of 36 and 48 is 12. Divide both parts by 12 and keep the negative sign.'],
  ['Simplify 28/(−49) with a positive denominator.', '−4/7', ['4/7', '−7/4', '−4/49'],
    'Move the minus sign to the numerator and divide 28 and 49 by their common factor 7 to reduce the fraction.'],
]);

graphFamily('top-signed-numbers', 'Fraction equivalence', 'signednum-least-common-denominator', [
  ['What is the least common denominator for 5/8 and 7/18?', '72', ['24', '36', '144'],
    'The least common multiple of 8=2³ and 18=2·3² is 2³·3²=72. The product 144 is a common multiple but not the smallest.'],
  ['What is the least common denominator for −3/14 and 2/21?', '42', ['28', '35', '294'],
    'Factor 14=2·7 and 21=3·7. Use one copy of each necessary prime to get 42.'],
]);

graphFamily('top-signed-numbers', 'Fraction equivalence', 'signednum-equivalent-numerator', [
  ['What numerator gives a fraction equal to −5/6 when the denominator is 42?', '−35', ['35', '−30', '−7'],
    'Multiply 6 by 7 to obtain 42. The numerator must also be multiplied by 7, giving −35.'],
  ['What numerator gives a fraction equal to 7/15 when the denominator is 60?', '28', ['21', '30', '42'],
    'The denominator was multiplied by 4. Apply the same factor to the numerator to get 28.'],
]);

graphFamily('top-signed-numbers', 'Fraction operations', 'signednum-combine-fractions', [
  ['Evaluate −5/12+3/8 in lowest terms.', '−1/24', ['1/24', '−1/12', '−2/20'],
    'The LCD is 24. Rewrite the terms as −10/24 and 9/24. Their numerators add to −1.'],
  ['Evaluate 7/9−(−1/6) in lowest terms.', '17/18', ['11/18', '8/15', '−17/18'],
    'Subtracting −1/6 adds 1/6. Over denominator 18 the numerators are 14 and 3, so the result is 17/18.'],
]);

graphFamily('top-signed-numbers', 'Fraction operations', 'signednum-multiply-and-reduce', [
  ['Evaluate (−8/15)·(9/10) in lowest terms.', '−12/25', ['12/25', '−4/25', '−27/40'],
    'Multiplying gives −72/150. Divide the numerator and denominator by 6 to get −12/25.'],
  ['Evaluate (5/18)·(−6/25) in lowest terms.', '−1/15', ['1/15', '−5/3', '−1/30'],
    'Cancel 5 against 25 and 6 against 18. With opposite signs the product is −1/(3·5)=−1/15.'],
]);

graphFamily('top-signed-numbers', 'Fraction operations', 'signednum-invert-divisor-only', [
  ['Evaluate (−5/6)÷(−10/9) in lowest terms.', '3/4', ['−3/4', '4/3', '25/27'],
    'Multiply −5/6 by the reciprocal −9/10. The product is positive and 45/60 reduces to 3/4.'],
  ['Evaluate (3/14)÷(9/7) in lowest terms.', '1/6', ['6', '27/98', '1/3'],
    'Keep 3/14 and replace the divisor with its reciprocal 7/9. The product 21/126 reduces to 1/6.'],
]);

graphFamily('top-signed-numbers', 'Decimal addition and subtraction', 'signednum-align-for-addition', [
  ['Evaluate −3.6+4.125.', '0.525', ['−0.525', '4.089', '7.725'],
    'Write −3.6 as −3.600. The sign is positive because 4.125 is the greater magnitude, and the difference is 0.525.'],
  ['Evaluate 0.007+0.38.', '0.387', ['0.45', '0.045', '0.3087'],
    'Write 0.38 as 0.380 to align the decimal points. Then add 7 thousandths to 380 thousandths.'],
]);

graphFamily('top-signed-numbers', 'Decimal addition and subtraction', 'signednum-align-for-subtraction', [
  ['Evaluate 8.02−3.6.', '4.42', ['5.42', '4.96', '4.6'],
    'Subtract 3.60 from 8.02 using aligned decimal places. This subtracts 360 hundredths from 802 hundredths.'],
  ['Evaluate −0.54−(−0.8).', '0.26', ['−0.26', '−1.34', '0.62'],
    'Add the opposite of −0.8, which is 0.80. Then 0.80−0.54=0.26.'],
]);

graphFamily('top-signed-numbers', 'Decimal addition and subtraction', 'signednum-combine-three-terms', [
  ['Evaluate 2.4−0.035+0.006.', '2.371', ['2.429', '2.359', '2.369'],
    'Express all operands in thousandths. Then 2400−35+6=2371, or 2.371.'],
  ['Evaluate −1.25+0.625−0.08.', '−0.705', ['−0.545', '0.705', '−0.633'],
    'Use thousandths: −1250+625−80=−705. This equals −0.705.'],
]);

graphFamily('top-signed-numbers', 'Decimal multiplication and division', 'signednum-product-place-count', [
  ['Evaluate (−0.16)(0.07).', '−0.0112', ['0.0112', '−0.112', '−0.00112'],
    'The magnitudes multiply as 16·7=112. There are four decimal places in total, and the product is negative.'],
  ['Evaluate 0.024·0.5.', '0.012', ['0.12', '0.0012', '0.00125'],
    'The integer product 24·5 is 120. Use four decimal places to get 0.0120, which equals 0.012.'],
]);

graphFamily('top-signed-numbers', 'Decimal multiplication and division', 'signednum-quotient-scale-both', [
  ['Evaluate 7.35÷0.5.', '14.7', ['1.47', '147', '14.07'],
    'Scale both values by 10 to get 73.5÷5=14.7. Scaling just the divisor would change the quotient.'],
  ['Evaluate (−0.936)÷(−0.12).', '7.8', ['−7.8', '0.78', '78'],
    'Scale both operands by 100. The quotient becomes (−93.6)÷(−12)=7.8.'],
]);

graphFamily('top-signed-numbers', 'Decimal multiplication and division', 'signednum-zero-in-a-quotient', [
  ['Evaluate 0.45÷0.00.', 'Undefined', ['0', '0.45', '45'],
    'The value 0.00 is exactly zero. There is no quotient whose product with zero gives 0.45.'],
  ['Evaluate 0.0÷(−0.75).', '0', ['Undefined', '−0.75', '0.75'],
    'The dividend is zero and the divisor is nonzero. Multiplying zero by −0.75 returns zero.'],
]);

graphFamily('top-signed-numbers', 'Conversion and checking', 'signednum-decimal-to-reduced-fraction', [
  ['Write −0.3125 as a fraction in lowest terms.', '−5/16', ['5/16', '−16/5', '−5/160'],
    'Write −3125/10000 and divide both parts by 625 to reduce it to −5/16.'],
  ['Write 2.125 as an improper fraction in lowest terms.', '17/8', ['9/8', '17/80', '8/17'],
    'Write 2.125 as 2125/1000. Dividing the numerator and denominator by 125 gives 17/8.'],
]);

graphFamily('top-signed-numbers', 'Conversion and checking', 'signednum-fraction-to-exact-decimal', [
  ['Write 13/40 as an exact decimal.', '0.325', ['0.0325', '0.35', '0.3125'],
    'Multiply the numerator and denominator by 25 to get 325/1000. The decimal is exactly 0.325.'],
  ['Write −9/80 as an exact decimal.', '−0.1125', ['−0.125', '−0.01125', '0.1125'],
    'Multiply the numerator and denominator by 125 to get −1125/10000. The decimal is exactly −0.1125.'],
]);

graphFamily('top-signed-numbers', 'Conversion and checking', 'signednum-round-to-requested-place', [
  ['Round 3.864 to the nearest tenth.', '3.9', ['3.8', '3.86', '4.0'],
    'The tenths digit is 8 and the hundredths digit is 6. Since 3.864 lies above the midpoint 3.85, round to 3.9.'],
  ['Round −2.534 to the nearest hundredth.', '−2.53', ['−2.54', '−2.5', '−2.52'],
    'The thousandths digit is 4. The value is 0.004 away from −2.53 and 0.006 away from −2.54.'],
]);

graphFamily('top-order-operations', 'Operation precedence', 'ordop-products-before-sums', [
  ['Evaluate 6+5×4−3.', '23', ['41', '44', '17'],
    'Multiply 5 by 4 first. The remaining expression is 6+20−3=23.'],
  ['Evaluate 9×2−12÷3.', '14', ['2', '6', '10'],
    'Evaluate both the product and the quotient before subtracting. The remaining difference is 18−4=14.'],
]);

graphFamily('top-order-operations', 'Operation precedence', 'ordop-equal-priority-chain', [
  ['Evaluate 48÷8×3.', '18', ['2', '6', '12'],
    'Division and multiplication have the same precedence. Divide 48 by 8 on the left, then multiply 6 by 3.'],
  ['Evaluate 19−6+2−4.', '11', ['7', '13', '15'],
    'All operations have the same priority. Work left to right: 19−6=13, then 13+2=15, then 15−4=11.'],
]);

graphFamily('top-order-operations', 'Operation precedence', 'ordop-powers-before-products', [
  ['Evaluate 2+3³÷9.', '5', ['3', '11', '29'],
    'Evaluate the cube 3³=27 first, divide 27 by 9, and then add 2 to the quotient 3.'],
  ['Evaluate 5²−2×7.', '11', ['161', '9', '7'],
    'Evaluate the power 5²=25 and the product 2×7=14 before subtracting.'],
]);

graphFamily('top-order-operations', 'Grouping and powers', 'ordop-nested-parentheses', [
  ['Evaluate 30/[2+(4−1)].', '6', ['9', '10', '30'],
    'Resolve the inner parentheses as 4−1=3, then the denominator as 2+3=5. The quotient is 30/5=6.'],
  ['Evaluate [20−(2+4)]÷7.', '2', ['18', '3', '6'],
    'First add 2 and 4 inside parentheses, then subtract 6 from 20 in the brackets. Divide 14 by 7.'],
]);

graphFamily('top-order-operations', 'Grouping and powers', 'ordop-bars-as-groups', [
  ['Evaluate |2−10|÷(1+3).', '2', ['−2', '5', '8'],
    'The absolute value group gives |−8|=8 and the divisor group gives 4. Divide 8 by 4.'],
  ['Evaluate the fraction (19−4)/(2+3).', '3', ['5', '15', '21'],
    'The bar groups the entire numerator and the entire denominator. Simplify these to 15 and 5, then divide.'],
]);

graphFamily('top-order-operations', 'Grouping and powers', 'ordop-interpret-negative-base', [
  ['Evaluate −4²+7.', '−9', ['23', '−23', '9'],
    'The base of the power is 4. The minus remains outside 4², giving −16+7=−9.'],
  ['Evaluate (−3)²−3².', '0', ['−18', '18', '−9'],
    'The first square has negative base −3, but its result is positive 9. The second square is also 9, and their difference is zero.'],
]);

graphFamily('top-order-operations', 'Commutative and associative properties', 'ordop-recognize-a-swap', [
  ["Which equation uses commutativity to swap the factors of 7q?", "7q=q·7", ["7q=7+q", "7q=7(q+1)", "7q=(7q)·1"], "The equation 7q = q·7 interchanges the two factors while leaving the product unchanged. That uses commutativity. The equation 7q = (7q)·1 instead uses the multiplicative identity."],
  ['Which rewrite uses commutativity to switch the two terms of m+n?', 'm+n=n+m', ['m+n=(m+n)+0', 'm+n=m(n+1)', 'm−n=n−m'],
    'Commutativity switches the two addends without changing their sum. The subtraction statement is not a general property.'],
]);

graphFamily('top-order-operations', 'Commutative and associative properties', 'ordop-recognize-regrouping', [
  ["Which equation changes only the grouping in (2·3)·5?", "(2·3)·5=2·(3·5)", ["(2·3)·5=2·(5·3)", "(2·3)·5=(3·2)·5", "(2·3)·5=5·(2·3)"], "The expression 2·(3·5) changes the grouping while keeping the factor order 2, 3, 5. That is associativity. The other expressions change the order of at least two factors."],
  ['Which law justifies (x+6)+9=x+(6+9)?', 'Associative law of addition', ['Commutative law of addition', 'Multiplicative identity', 'Distributive law'],
    'The order of the addends does not change. Moving the grouping is an application of the associative law.'],
]);

graphFamily('top-order-operations', 'Commutative and associative properties', 'ordop-nonassociative-counterexample', [
  ['Compare (30÷5)÷2 and 30÷(5÷2), in that order.', '3 and 12', ['12 and 3', '3 and 3', '12 and 12'],
    'The first group evaluates to 6 before dividing by 2. In the second expression the divisor becomes 5/2, so 30 divided by it is 12.'],
  ['Compare (18−7)−4 and 18−(7−4), in that order.', '7 and 15', ['15 and 7', '7 and 7', '15 and 15'],
    'In the first grouping the left inner difference is 11, and 11−4=7. In the second, the difference inside parentheses is 3, and 18−3=15.'],
]);

graphFamily('top-order-operations', 'Distributive property', 'ordop-expand-with-signs', [
  ['Expand 7(x−2).', '7x−14', ['7x−2', '7x+14', 'x−14'],
    'Multiply 7 by both terms inside the group, x and −2. The second product is −14.'],
  ['Expand −5(2x−3).', '−10x+15', ['−10x−15', '−10x−3', '10x+15'],
    'Multiply −5 by 2x and by −3. The first product is negative and the second is positive.'],
]);

graphFamily('top-order-operations', 'Distributive property', 'ordop-factor-the-group', [
  ['Factor out 3 from 9y+6.', '3(3y+2)', ['3(9y+2)', '3(3y+6)', '3(3y−2)'],
    'Divide each term by 3 to produce the new group. The two terms inside are 3y and 2.'],
  ['Factor out 7 from 14a−21b.', '7(2a−3b)', ['7(2a+3b)', '7(14a−3b)', '7(2a−21b)'],
    'Divide both terms, including their signs, by 7. Re-expanding gives 14a−21b.'],
]);

graphFamily('top-order-operations', 'Distributive property', 'ordop-divide-every-term', [
  ['Simplify (8x+12)/4.', '2x+3', ['2x+12', '8x+3', 'x+3'],
    'Divide both terms of the numerator by 4: 8x/4=2x and 12/4=3.'],
  ['Simplify (−6z+9)/3.', '−2z+3', ['−2z+9', '−6z+3', '−2z−3'],
    'The denominator applies to the complete sum. The two terms become −6z/3=−2z and 9/3=3.'],
]);

graphFamily('top-order-operations', 'Identities and inverses', 'ordop-identify-the-identity', [
  ['Which equation represents the multiplicative identity for real r?', 'r·1=r', ['r·0=r', 'r+1=r', 'r·(−1)=r'],
    'Multiplication by 1 leaves every real input unchanged. Multiplication by 0 instead produces 0.'],
  ['Which real number can be added to every real input without changing it?', '0', ['1', '−1', 'The opposite of the input'],
    'Zero is the additive identity. The opposite of the input gives a zero sum rather than generally preserving the input.'],
]);

graphFamily('top-order-operations', 'Identities and inverses', 'ordop-find-the-additive-inverse', [
  ['Which value is the additive inverse of 11/6?', '−11/6', ['6/11', '−6/11', '11/6'],
    'The additive inverse must sum with 11/6 to give zero, so it has the same magnitude and the opposite sign.'],
  ['What real number added to −3.5 gives the additive identity?', '3.5', ['−3.5', '1/3.5', '0'],
    'The additive identity is zero. Adding the opposite of −3.5 gives −3.5+3.5=0.'],
]);

graphFamily('top-order-operations', 'Identities and inverses', 'ordop-reciprocal-and-zero', [
  ['What is the multiplicative inverse of −8/13?', '−13/8', ['13/8', '8/13', '−8/13'],
    'Inverting the nonzero fraction keeps the minus sign. Their product is (−8/13)(−13/8)=1.'],
  ['For which real value of x is 1/x undefined?', 'x=0', ['x=1', 'x=−1', 'x=1/2'],
    'Only zero would make the denominator zero. Every nonzero real has a multiplicative inverse.'],
]);

graphFamily('top-order-operations', 'Checking equivalent rewrites', 'ordop-check-a-squared-sum', [
  ['At x=3, compare (x+1)² and x²+1 in that order.', '16 and 10', ['10 and 16', '16 and 16', '10 and 10'],
    'Substitution gives (3+1)²=16 and 3²+1=10. The expressions differ because the proposed rewrite omits the cross term 2x.'],
  ['At x=4, compare (x−2)² and x²−4 in that order.', '4 and 12', ['12 and 4', '4 and 4', '12 and 12'],
    'The left side gives (4−2)²=4 and the right side gives 16−4=12. Squaring a difference is not subtracting the squares.'],
]);

graphFamily('top-order-operations', 'Checking equivalent rewrites', 'ordop-counterexample-to-an-incomplete-rewrite', [
  ['At x=2, compare 5−(2x−3) with 2−2x in that order.', '4 and −2', ['−2 and 4', '4 and 4', '−2 and −2'],
    'The first evaluates to 5−(4−3)=4. The proposed rewrite evaluates to 2−4=−2, which disproves equivalence.'],
  ['At a=3, compare (a+3)/3 with a+1 in that order.', '2 and 4', ['4 and 2', '2 and 2', '4 and 4'],
    'The denominator applies to the whole numerator, so the first value is (3+3)/3=2. The proposed rewrite gives 3+1=4.'],
]);

graphFamily('top-order-operations', 'Checking equivalent rewrites', 'ordop-what-one-test-shows', [
  ['Two proposed rewrites both give 12 at the allowed input x=1. What conclusion follows from that check alone?', 'They agree at x=1.', ['They agree for all real x.', 'They must disagree at every other x.', 'Neither expression is defined at x=1.'],
    'A single shared result verifies only that input. Equivalence needs an argument covering all allowed inputs.'],
  ['Which evidence is sufficient to disprove equivalence of two expressions on their declared common domain?', 'One allowed input where their values differ.', ['One allowed input where their values agree.', 'Different spellings of the same value.', 'A matching result at two allowed inputs.'],
    'Equivalent expressions must agree at every allowed input. A single counterexample in the domain violates that requirement.'],
]);

graphFamily('top-algebraic-expressions', 'Term structure and degree', 'algexpr-signed-coefficient', [
  ['What is the coefficient of the uv² term in 4u²v − uv² + 6?', '−1', ['1', '−2', '4'],
    'Write −uv² as (−1)uv² to read the signed coefficient. Illustrating the unwritten 1 keeps the sign visible.'],
  ['What is the coefficient of the ab³ term in −9a + ab³ − 3b?', '1', ['0', '3', '−1'],
    'An unsigned variable part with no written multiplier has coefficient 1.'],
]);

graphFamily('top-algebraic-expressions', 'Term structure and degree', 'algexpr-monomial-degree', [
  ['Find the total degree of −8m⁴n²p.', '7', ['6', '4', '8'],
    'Add the variable exponents 4 + 2 + 1.'],
  ['Find the total degree of 5ab³c².', '6', ['5', '3', '10'],
    'The total degree is the sum of exponents, 1 + 3 + 2 = 6.'],
]);

graphFamily('top-algebraic-expressions', 'Term structure and degree', 'algexpr-signed-constant', [
  ['Identify the constant term of 15s³ − 2s² − 9.', '−9', ['9', '−2', '15'],
    'The signed term −9 has no variable factor.'],
  ['Identify the constant term of −2 + 7k − k³.', '−2', ['2', '−1', '7'],
    'The first term −2 contains no variable, regardless of its position.'],
]);

graphFamily('top-algebraic-expressions', 'Like terms', 'algexpr-match-powers', [
  ['Which term is like −5r³s² after factors are reordered?', '8s²r³', ['8sr⁴', '8r²s³', '8r³s³'],
    'The exponents must be 3 on r and 2 on s.'],
  ['Which term can combine with −11uv⁴ by adding coefficients?', '3v⁴u', ['3u⁴v', '3uv³', '3v⁴'],
    'The reordered variable part is uv⁴.'],
]);

graphFamily('top-algebraic-expressions', 'Like terms', 'algexpr-collect-cancel', [
  ['Simplify 11g² − 3g + 3g − 4g².', '7g²', ['7g² − 6g', '15g²', '7g'],
    'The linear terms cancel and the quadratic coefficients add to 7.'],
  ['Simplify 9mn − 4m − 9nm + 7m.', '3m', ['3mn', '18mn + 3m', '−11m'],
    'The mn terms cancel because nm = mn. The m coefficients add to 3.'],
]);

graphFamily('top-algebraic-expressions', 'Like terms', 'algexpr-collect-separate', [
  ['Simplify 6j² − 4j + 9j² − 7j.', '15j² − 11j', ['4j²', '15j² + 3j', '−3j² − 11j'],
    'The j² coefficients add to 15 and the j coefficients add to −11.'],
  ['Simplify 7ab + 3a²b − 2ba + 8a²b.', '11a²b + 5ab', ['16a²b', '5a²b + 11ab', '11a²b + 9ab'],
    'The a²b terms total 11a²b. The ab terms total 5ab since ba = ab.'],
]);

graphFamily('top-algebraic-expressions', 'Grouping and simplification', 'algexpr-negative-factor', [
  ['Expand −6(2p + 5).', '−12p − 30', ['−12p + 30', '−12p + 5', '−6p − 30'],
    'Multiplying both terms by −6 gives −12p and −30.'],
  ['Expand −5(4 − 3v).', '15v − 20', ['−15v − 20', '15v + 20', '3v − 20'],
    'Distribute −5 to get −20 + 15v, or 15v − 20.'],
]);

graphFamily('top-algebraic-expressions', 'Grouping and simplification', 'algexpr-subtract-group', [
  ['Simplify 12n − (8n + 3).', '4n − 3', ['4n + 3', '20n − 3', 'n − 3'],
    'Subtracting the group changes the signs of both terms.'],
  ['Simplify 7 − (2m − 10) + m.', '17 − m', ['−3 − m', '17 + 3m', '3 − m'],
    'Expand as 7 − 2m + 10 + m. The constants add to 17 and the m terms give −m.'],
]);

graphFamily('top-algebraic-expressions', 'Grouping and simplification', 'algexpr-two-groups', [
  ['Simplify 4(3r + 1) − 3(2r − 5).', '6r + 19', ['6r − 11', '18r + 19', '6r + 9'],
    'Expanding gives 12r + 4 − 6r + 15. Collect the like terms.'],
  ['Simplify 5(2q − 3) + 2(4 − q).', '8q − 7', ['8q − 23', '12q − 7', '8q + 7'],
    'The products give 10q − 15 + 8 − 2q, which collects to 8q − 7.'],
]);

graphFamily('top-algebraic-expressions', 'Substitution', 'algexpr-signed-base', [
  ['Evaluate 2b² − b at b=−4.', '36', ['28', '−28', '−36'],
    'The first term is 2 · 16 = 32. Subtracting −4 adds 4.'],
  ['Evaluate −a² + 5a at a=−2.', '−14', ['−6', '14', '6'],
    'The leading minus gives −4 and the product gives −10.'],
]);

graphFamily('top-algebraic-expressions', 'Substitution', 'algexpr-substitute-two', [
  ['Evaluate a²b + 2a at a=−3 and b=−2.', '−24', ['12', '−12', '24'],
    'The first term is 9(−2) = −18. The second term is −6.'],
  ['Evaluate s(t + 2) − t² at s=4 and t=−5.', '−37', ['13', '3', '37'],
    'Substitution gives 4(−3) − 25 = −12 − 25.'],
]);

graphFamily('top-algebraic-expressions', 'Substitution', 'algexpr-reuse-input', [
  ['Evaluate j(j − 4) + 3j at j=−2.', '6', ['18', '−18', '−6'],
    'Every j becomes (−2), giving (−2)(−6) + 3(−2) = 12 − 6.'],
  ['Evaluate v² − v(v + 3) at v=−4.', '12', ['20', '−12', '4'],
    'The square is 16 and the product is (−4)(−1) = 4. Their difference is 12.'],
]);

graphFamily('top-algebraic-expressions', 'Verbal translation', 'algexpr-less-than', [
  ['Which expression means “nine less than twice k”?', '2k − 9', ['9 − 2k', '2(k − 9)', '2k + 9'],
    'Start with twice k, then subtract nine.'],
  ['Which expression means “three less than the square of t”?', 't² − 3', ['3 − t²', '(t − 3)²', '3t²'],
    'The starting quantity is the square of t. Subtract three from it.'],
]);

graphFamily('top-algebraic-expressions', 'Verbal translation', 'algexpr-subtracted-from', [
  ['Which expression means “twice p subtracted from 17”?', '17 − 2p', ['2p − 17', '2(17 − p)', '17 + 2p'],
    'The phrase starts with 17 as the minuend and subtracts twice p from it.'],
  ['Which expression means “8 subtracted from five times q”?', '5q − 8', ['8 − 5q', '5(q − 8)', '5q + 8'],
    'Five times q is the starting quantity, and 8 is the amount removed.'],
]);

graphFamily('top-algebraic-expressions', 'Verbal translation', 'algexpr-grouped-translation', [
  ['Write “six times the sum of d and 2” with the sum still grouped.', '6(d + 2)', ['6d + 2', 'd + 12', '6(d − 2)'],
    'The parentheses make the whole sum the argument of the multiplication.'],
  ['Write “the square of the difference of n and 5.”', '(n − 5)²', ['n² − 25', 'n² − 5', '(n + 5)²'],
    'Form the difference n − 5 first. Then square that entire difference.'],
]);

graphFamily('top-algebraic-expressions', 'Expression equivalence', 'algexpr-valid-rewrite', [
  ['Which expression equals 3(2r + 4) − 5r for every real r?', 'r + 12', ['r + 4', '11r + 12', 'r − 12'],
    'Expand to 6r + 12 − 5r, then combine the r terms.'],
  ['Which expression equals 8 − 2(3h − 1) + h for every real h?', '10 − 5h', ['6 − 5h', '10 − 7h', '10 + 5h'],
    'Expand to 8 − 6h + 2 + h, then combine constants and h terms.'],
]);

graphFamily('top-algebraic-expressions', 'Expression equivalence', 'algexpr-explicit-counterexample', [
  ['Which input disproves the proposed identity u² + u = 2u?', 'u=−1', ['u=0', 'u=1', 'Both u=0 and u=1'],
    'At u=−1 the left side is 0 and the right side is −2. At 0 and 1 the expressions agree.'],
  ['At a=−1, what values disprove the proposed identity (a + 2)² = a² + 4?', 'Left 1, right 5', ['Left 1, right 3', 'Left 9, right 5', 'Left 5, right 5'],
    'Substitution gives (−1 + 2)² = 1 and (−1)² + 4 = 5.'],
]);

graphFamily('top-algebraic-expressions', 'Expression equivalence', 'algexpr-evidence-for-equivalence', [
  ['A learner tests 4(x − 3) and 4x − 12 at x=7. What establishes equivalence for every real x?', 'Distributing 4 gives 4x − 12.', ['Both expressions are positive at x=7.', 'Both expressions contain x.', 'Both expressions give 16 at x=7.'],
    'Distribution is valid for every real input. The test confirms the result at 7 only.'],
  ['The expressions r³ and r have equal values at r=−1, r=0, and r=1. What shows they are not equivalent?', 'At r=2 the values are 8 and 2.', ['At r=−1 both have value −1.', 'At r=0 both have value 0.', 'At r=1 both have value 1.'],
    'A single real input with different outputs disproves equivalence.'],
]);

graphFamily('top-ratios-proportions', 'Ratios and shares', 'ratio-common-units', [
  ['Reduce the ratio of 1.68 m to 42 cm in that order.', '4 : 1', ['1 : 4', '1 : 25', '40 : 1'],
    'Convert 1.68 m to 168 cm. Divide each term of 168 : 42 by 42.'],
  ['What is the simplest whole-number ratio of 2.1 kg to 750 g?', '14 : 5', ['5 : 14', '7 : 5', '14 : 5000'],
    'Convert 2.1 kg to 2100 g. The common factor 150 reduces 2100 : 750 to 14 : 5.'],
]);

graphFamily('top-ratios-proportions', 'Ratios and shares', 'ratio-share-percent', [
  ['Working sensors to failed sensors are in the ratio 9 : 16. What percentage of these sensors are working?', '36%', ['56.25%', '64%', '9%'],
    'The whole has 9 + 16 = 25 weights. The working share is 9/25 = 36%.'],
  ['A group contains metal and plastic housings in the ratio 11 : 9. What percentage of all housings are metal?', '55%', ['45%', '81.82%', '11%'],
    'The metal share uses both groups in the denominator. The fraction 11/20 is 55%.'],
]);

graphFamily('top-ratios-proportions', 'Ratios and shares', 'ratio-recover-total', [
  ['Three lots are in the ratio 4 : 7 : 9. The middle lot contains 35 pieces. How many pieces are in all three lots?', '100', ['70', '65', '175'],
    'Seven weights correspond to 35 pieces, so each weight represents five. There are 20 weights altogether.'],
  ['Three teams split a shipment in the ratio 3 : 4 : 8. The first team receives 24 units. How many units were shipped?', '120', ['96', '90', '135'],
    'One weight represents 24/3 = 8 units. The shipment is (3 + 4 + 8) × 8 = 120 units.'],
]);

graphFamily('top-ratios-proportions', 'Proportion equations', 'ratio-matching-quantities', [
  ['On a scale drawing, 7 mm corresponds to 28 m in the field. What field distance corresponds to 13 mm?', '52 m', ['91 m', '16 m', '15.08 m'],
    'The scale is 28/7 = 4 field meters per drawing millimeter. Multiply 4 by 13.'],
  ['A harness uses 18 m of wire for 12 identical units. At the same rate, how much wire do 27 units require?', '40.5 m', ['12 m', '30 m', '45 m'],
    'Keep meters over units: 18/12 = x/27. Thus x = 27 × 1.5 = 40.5 m.'],
]);

graphFamily('top-ratios-proportions', 'Proportion equations', 'ratio-two-variable-numerators', [
  ['Solve the proportion (2x + 1)/5 = (x + 5)/4.', 'x = 7', ['x = 3', 'x = 21', 'x = −7'],
    'Cross-multiplication gives 8x + 4 = 5x + 25, so 3x = 21 and x = 7.'],
  ['Find x if (3x − 2)/8 = (x + 1)/4.', 'x = 4', ['x = 2', 'x = 0', 'x = −4'],
    'Multiplying by 8 gives 3x − 2 = 2(x + 1), so x = 4. Both sides then equal 5/4.'],
]);

graphFamily('top-ratios-proportions', 'Proportion equations', 'ratio-denominator-candidate', [
  ['Which real x solves (2x − 1)/(x + 3) = −7/(x + 3)?', 'No real solution', ['x = −3', 'x = 3', 'x = −4'],
    'For x ≠ −3, the equal denominators give 2x − 1 = −7. The candidate x = −3 is outside the domain.'],
  ['Solve 5/(x − 4) = (x + 2)/(x − 4) over the reals.', 'x = 3', ['x = 4', 'x = 7', 'No real solution'],
    'Exclude 4 before multiplying by x − 4. The resulting equation 5 = x + 2 gives 3, which is allowed and makes both fractions −5.'],
]);

graphFamily('top-ratios-proportions', 'Direct and inverse variation', 'ratio-invariant-table', [
  ['Which model fits all the pairs (x, y) = (2, 15), (3, 10), and (5, 6)?', 'y = 30/x', ['y = 7.5x', 'y = 17 − x', 'y = 30x'],
    'All three products xy equal 30, which gives the inverse variation y = 30/x.'],
  ['Which model fits all the pairs (x, y) = (1.5, 6), (2.5, 10), and (4, 16)?', 'y = 4x', ['y = 9/x', 'y = x + 4.5', 'y = 4/x'],
    'Each quotient y/x is 4, so y varies directly as 4x.'],
]);

graphFamily('top-ratios-proportions', 'Direct and inverse variation', 'ratio-direct-prediction', [
  ['A sensor current varies directly with displacement. It reads 1.8 mA at 6 mm. What does it read at 22 mm?', '6.6 mA', ['5.4 mA', '4.8 mA', '7.2 mA'],
    'The factor is 1.8/6 = 0.3 mA/mm. At 22 mm this gives 6.6 mA.'],
  ['A pump delivers 84 L in 3.5 h at a constant rate. How much does it deliver in 5.25 h?', '126 L', ['56 L', '108 L', '168 L'],
    'The pump delivers 84/3.5 = 24 L per hour. In 5.25 h it delivers 24 × 5.25 = 126 L.'],
]);

graphFamily('top-ratios-proportions', 'Direct and inverse variation', 'ratio-inverse-prediction', [
  ['Fourteen workers complete a fixed task in 9 hours. At the same per-worker rate, how long would 6 workers take?', '21 h', ['12 h', '17 h', '3.86 h'],
    'The task requires 14 × 9 = 126 worker-hours. Divide by 6 workers to get 21 hours.'],
  ['At 12 L/min, a pump fills a tank in 35 min. How long does filling the same empty tank take at 21 L/min?', '20 min', ['15 min', '25 min', '61.25 min'],
    'The volume is fixed at 12 × 35 = 420 L. At 21 L/min, the time is 420/21 = 20 min.'],
]);

graphFamily('top-ratios-proportions', 'Percent of a base', 'ratio-percent-part', [
  ['How many of 875 units correspond to 2.4%?', '21', ['210', '2.1', '35'],
    'Multiply 875 by the decimal rate 0.024 to obtain 21.'],
  ['Calculate 0.35% of 2400.', '8.4', ['0.84', '84', '840'],
    '0.35% equals 0.0035 as a decimal. The product 2400 × 0.0035 is 8.4.'],
]);

graphFamily('top-ratios-proportions', 'Percent of a base', 'ratio-percent-rate', [
  ['A 48 V reference is used to express a measured value of 7.2 V. What percent of the reference is the measurement?', '15%', ['6.67%', '13.04%', '85%'],
    'The rate is 7.2/48 = 0.15, or 15%.'],
  ['Of 144 circuit boards, 18 require rework. What percent require rework?', '12.5%', ['8%', '18%', '87.5%'],
    'The fraction 18/144 is 1/8 = 0.125, or 12.5%.'],
]);

graphFamily('top-ratios-proportions', 'Percent of a base', 'ratio-percent-recover-base', [
  ['A part of 7.8 units is 6% of the total. Find the total.', '130', ['13', '46.8', '0.468'],
    'Divide 7.8 by 0.06 to recover the whole, giving 130.'],
  ['31.5 is 22.5% of which number?', '140', ['14', '70.875', '700'],
    'Rearrange 31.5 = 0.225 × base to get base = 31.5/0.225 = 140.'],
]);

graphFamily('top-ratios-proportions', 'Percent change and recovery', 'ratio-relative-change', [
  ['A production count drops from 240 to 204. What percent decrease is this?', '15%', ['17.65%', '36%', '85%'],
    'Measure the drop against the original count: (240 − 204)/240 = 0.15.'],
  ['A reading rises from 3.2 V to 4.4 V. What percent increase is this?', '37.5%', ['27.27%', '12%', '137.5%'],
    'The increase is 1.2 V. Dividing by the original 3.2 V gives 0.375.'],
]);

graphFamily('top-ratios-proportions', 'Percent change and recovery', 'ratio-compound-change', [
  ['A positive amount rises by 30%, then falls by 10% of the new amount. What is the net change?', '17% increase', ['20% increase', '23% increase', '17% decrease'],
    'The combined multiplier is 1.30 × 0.90 = 1.17, or a 17% net increase.'],
  ['A positive amount drops by 25% and then increases by 12% of what remains. What is the net change?', '16% decrease', ['13% decrease', '9% decrease', '16% increase'],
    'Multiply 0.75 × 1.12 = 0.84. The final value is 84% of the original, a 16% decrease.'],
]);

graphFamily('top-ratios-proportions', 'Percent change and recovery', 'ratio-loss-recovery', [
  ['A positive quantity loses one-quarter of its starting value. What exact percent increase from the remaining value restores it?', '33⅓%', ['25%', '75%', '133⅓%'],
    'The recovery rate is (1/4)/(3/4) = 1/3, or exactly 33⅓%.'],
  ['A positive amount is reduced by 68%. What percent gain on the reduced amount would restore it?', '212.5%', ['68%', '32%', '312.5%'],
    'The base after the reduction is 32% of the original. Divide the missing 68 by 32 to get 2.125, or 212.5%.'],
]);

graphFamily('top-ratios-proportions', 'ECE ratio applications', 'ratio-series-divider', [
  ['A 28 V source drives 15 kΩ and 5 kΩ in series. What is the voltage across the 15 kΩ resistor?', '21 V', ['7 V', '15 V', '14 V'],
    'The 15 kΩ resistor takes 15/(15+5) = 3/4 of 28 V, which is 21 V.'],
  ['An unloaded divider has a 16 V source and a 9 kΩ upper resistor. Which lower resistance gives 4 V across itself?', '3 kΩ', ['2.25 kΩ', '12 kΩ', '27 kΩ'],
    'The lower resistor must be 4/16 = 1/4 of the total resistance. The 9 kΩ upper resistor is the other 3/4, so the lower resistor is 3 kΩ.'],
]);

graphFamily('top-ratios-proportions', 'ECE ratio applications', 'ratio-parallel-divider', [
  ['A 32 mA current splits between ideal 5 Ω and 15 Ω resistors in parallel. What current flows in the 15 Ω branch?', '8 mA', ['24 mA', '16 mA', '12 mA'],
    'The 15 Ω branch has one-third the conductance of the 5 Ω branch, so it carries one of four current shares.'],
  ['In a parallel pair of 4 kΩ and 12 kΩ resistors, 10 mA flows through the 12 kΩ branch. Find the total current.', '40 mA', ['30 mA', '20 mA', '13.33 mA'],
    'The 4 kΩ branch has three times the conductance and carries 30 mA. The total is 30 + 10 = 40 mA.'],
]);

graphFamily('top-ratios-proportions', 'ECE ratio applications', 'ratio-component-tolerance', [
  ['What is the maximum resistance of a nominal 18 kΩ resistor with ±2% tolerance?', '18.36 kΩ', ['17.64 kΩ', '20 kΩ', '18.02 kΩ'],
    'The maximum multiplies the nominal reading by 1.02. Thus 18 × 1.02 = 18.36 kΩ.'],
  ['What is the minimum resistance of a nominal 3.3 kΩ resistor with ±10% tolerance?', '2.97 kΩ', ['3.20 kΩ', '3.63 kΩ', '0.33 kΩ'],
    'The minimum is 3.3 × 0.90 = 2.97 kΩ. The tolerance amount alone is 0.33 kΩ.'],
]);

graphFamily('top-scientific-notation', 'Powers of ten', 'notation-decimal-scale', [
  ['Write 6.5 × 10⁻⁴ as a decimal.', '0.00065', ['0.0065', '0.000065', '−0.00065'],
    'Divide by 10 000, shifting the decimal four places left. The coefficient is positive.'],
  ['Write −8.1 × 10³ as a decimal.', '−8100', ['−810', '−81000', '8100'],
    'Multiply 8.1 by 1000 and retain the negative sign.'],
]);

graphFamily('top-scientific-notation', 'Powers of ten', 'notation-power-quotient', [
  ['Simplify 10⁻⁸ divided by 10⁻³ as a single power of ten.', '10⁻⁵', ['10⁻¹¹', '10⁵', '10¹¹'],
    'Subtract the entire signed denominator exponent: −8 − (−3) = −5.'],
  ['Simplify 10⁻² divided by 10⁻⁷ as a single power of ten.', '10⁵', ['10⁻⁵', '10⁻⁹', '10⁹'],
    'The quotient exponent is −2 − (−7) = 5.'],
]);

graphFamily('top-scientific-notation', 'Powers of ten', 'notation-scale-factor', [
  ['By what factor must 10⁻² be multiplied to obtain 10⁴?', '1 000 000', ['100', '10 000', '100 000'],
    'The exponent must rise by 4 − (−2) = 6. The factor 10⁶ equals one million.'],
  ['What fraction of 10¹ is 10⁻³?', '1/10000', ['1/1000', '1/100', '1/100000'],
    'The ratio is 10⁻³/10¹ = 10⁻⁴, which equals 1/10000.'],
]);

graphFamily('top-scientific-notation', 'Scientific form', 'notation-scientific-from-decimal', [
  ['Which normalized scientific form represents 0.000000309?', '3.09 × 10⁻⁷', ['3.09 × 10⁻⁶', '3.09 × 10⁻⁸', '3.09 × 10⁷'],
    'Moving the decimal to 3.09 requires a seven-place shift to the right. Compensate with 10⁻⁷.'],
  ['Write −0.0000094 in normalized scientific notation.', '−9.4 × 10⁻⁶', ['−9.4 × 10⁻⁵', '9.4 × 10⁻⁶', '−9.4 × 10⁶'],
    'The decimal moves six places right to form −9.4, so the balancing exponent is −6.'],
]);

graphFamily('top-scientific-notation', 'Scientific form', 'notation-scientific-rewrite', [
  ['Normalize 0.045 × 10⁸ in scientific notation.', '4.5 × 10⁶', ['4.5 × 10⁸', '4.5 × 10¹⁰', '4.5 × 10⁷'],
    'Changing 0.045 to 4.5 multiplies the coefficient by 100. Reduce exponent 8 by two to preserve the value.'],
  ['Normalize 132.6 × 10⁻⁵ in scientific notation.', '1.326 × 10⁻³', ['1.326 × 10⁻⁷', '1.326 × 10⁻⁵', '1.326 × 10⁻⁴'],
    'Divide 132.6 by 100 and add two to the exponent. The increase balances the coefficient reduction.'],
]);

graphFamily('top-scientific-notation', 'Scientific form', 'notation-magnitude-order', [
  ['Which of these positive readings is largest?', '2.1 × 10⁻⁵', ['9.8 × 10⁻⁶', '6.4 × 10⁻⁷', '1.9 × 10⁻⁵'],
    'Among the normalized positive readings, exponent −5 puts those readings first in magnitude. At that exponent, 2.1 exceeds 1.9.'],
  ['Which of these positive readings is smallest?', '5.7 × 10³', ['6.1 × 10³', '1.2 × 10⁴', '1.01 × 10⁵'],
    'Exponent 3 is the smallest exponent among these normalized forms, and 5.7 is the smaller coefficient at that exponent.'],
]);

graphFamily('top-scientific-notation', 'Engineering form and rounding', 'notation-engineering-exponent', [
  ['Write 5.6 × 10⁻⁸ in normalized engineering notation.', '56 × 10⁻⁹', ['560 × 10⁻⁹', '56 × 10⁻⁶', '0.56 × 10⁻⁹'],
    'Use exponent −9 and multiply the coefficient by 10. The new coefficient is in the engineering range.'],
  ['Write −9.1 × 10¹⁰ in normalized engineering notation.', '−91 × 10⁹', ['−9.1 × 10⁹', '−91 × 10¹²', '91 × 10⁹'],
    'Use exponent 9 and multiply the coefficient by 10, with the negative sign retained.'],
]);

graphFamily('top-scientific-notation', 'Engineering form and rounding', 'notation-scientific-carry', [
  ['Round 9.99986 × 10⁴ to normalized scientific form with three coefficient decimal places.', '1.000 × 10⁵', ['9.999 × 10⁴', '1.000 × 10⁴', '1.000 × 10³'],
    'Rounding reaches 10.000. Carry a factor of 10 into the exponent to write 1.000 × 10⁵.'],
  ['Round −9.9956 × 10⁻⁵ to normalized scientific form with two coefficient decimal places.', '−1.00 × 10⁻⁴', ['−9.99 × 10⁻⁵', '−1.00 × 10⁻⁶', '1.00 × 10⁻⁴'],
    'The coefficient rounds to −10.00. Keep the sign, divide by 10 and raise the exponent from −5 to −4.'],
]);

graphFamily('top-scientific-notation', 'Engineering form and rounding', 'notation-engineering-carry', [
  ['Round 999.9997 × 10⁻⁹ to normalized engineering form with three coefficient decimal places.', '1.000 × 10⁻⁶', ['999.999 × 10⁻⁹', '1.000 × 10⁻⁹', '1.000 × 10⁻¹²'],
    'The rounded coefficient reaches 1000.000, so shift by a factor of 1000 and increase the exponent by three.'],
  ['Round −999.9951 × 10⁶ to normalized engineering form with two coefficient decimal places.', '−1.00 × 10⁹', ['−999.99 × 10⁶', '−1.00 × 10⁶', '1.00 × 10⁹'],
    'The rounded coefficient is −1000.00. It becomes −1.00 while the exponent increases from 6 to 9.'],
]);

graphFamily('top-scientific-notation', 'SI prefix conversion', 'notation-base-unit', [
  ['What reading in microamps equals 0.0000184 A?', '18.4 μA', ['1.84 μA', '184 μA', '0.0184 μA'],
    'The amp-to-microamp multiplier is 10⁶. Multiply 0.0000184 by one million.'],
  ['Express 63 mV in volts.', '0.063 V', ['0.63 V', '0.0063 V', '63000 V'],
    'A millivolt is 10⁻³ volts. Multiply 63 by 0.001.'],
]);

graphFamily('top-scientific-notation', 'SI prefix conversion', 'notation-between-prefixes', [
  ['Convert 0.056 nF to pF.', '56 pF', ['560 pF', '5.6 pF', '0.000056 pF'],
    'The prefix exponent difference is −9 − (−12) = 3. Thus 0.056 × 1000 = 56 pF.'],
  ['Convert 3.7 GHz to MHz.', '3700 MHz', ['370 MHz', '0.0037 MHz', '3 700 000 MHz'],
    'Giga has exponent 9 and mega has exponent 6. Multiply the reading by 10^(9−6) = 1000.'],
]);

graphFamily('top-scientific-notation', 'SI prefix conversion', 'notation-prefix-ratio', [
  ['What is the ratio of 1 MW to 1 mW?', '10⁹ times', ['10³ times', '10⁶ times', '10⁻⁹ times'],
    'Mega is 10⁶ and milli is 10⁻³. The ratio is 10^(6 − (−3)) = 10⁹.'],
  ['What fraction of 1 μA is 1 nA?', '1/1000', ['1/100', '1/1000000', '1000'],
    'Divide 10⁻⁹ A by 10⁻⁶ A to obtain 10⁻³ = 1/1000.'],
]);

graphFamily('top-scientific-notation', 'Notation arithmetic', 'notation-align-operation', [
  ['Find 8.3 × 10⁻⁵ + 7.5 × 10⁻⁶ in normalized scientific notation.', '9.05 × 10⁻⁵', ['1.58 × 10⁻⁴', '9.05 × 10⁻⁶', '7.55 × 10⁻⁵'],
    'Write the second term as 0.75 × 10⁻⁵ and add 8.3 + 0.75.'],
  ['Find 3.6 × 10⁻⁴ − 5.2 × 10⁻³ in normalized scientific notation.', '−4.84 × 10⁻³', ['−1.6 × 10⁻³', '−4.84 × 10⁻⁴', '4.84 × 10⁻³'],
    'At exponent −3, the expression is (0.36 − 5.2) × 10⁻³, or −4.84 × 10⁻³.'],
]);

graphFamily('top-scientific-notation', 'Notation arithmetic', 'notation-multiply-normalize', [
  ['Multiply (−1.6 × 10³)(9 × 10⁻⁶) and normalize scientifically.', '−1.44 × 10⁻²', ['−1.44 × 10⁻³', '1.44 × 10⁻²', '−1.44 × 10⁹'],
    'Multiply the coefficients and add exponents to obtain −14.4 × 10⁻³. Normalize to −1.44 × 10⁻².'],
  ['Multiply (6.25 × 10⁻⁴)(4 × 10⁻²) and normalize scientifically.', '2.5 × 10⁻⁵', ['2.5 × 10⁻⁶', '2.5 × 10⁻⁷', '2.5 × 10⁻²'],
    'The product is 25 × 10⁻⁶. Moving the coefficient decimal left raises the exponent to −5.'],
]);

graphFamily('top-scientific-notation', 'Notation arithmetic', 'notation-divide-normalize', [
  ['Evaluate (6.6 × 10⁻⁸)/(3 × 10⁻⁴).', '2.2 × 10⁻⁴', ['2.2 × 10⁻¹²', '2.2 × 10⁴', '2.2 × 10⁻⁸'],
    'Divide 6.6 by 3 and subtract the exponent −4 from −8, giving −4.'],
  ['Evaluate (5.4 × 10⁻⁶)/(−1.8 × 10⁻⁹).', '−3 × 10³', ['3 × 10³', '−3 × 10⁻³', '−3 × 10⁻¹⁵'],
    'The coefficient quotient is −3. The exponent is −6 − (−9) = 3.'],
]);

graphFamily('top-scientific-notation', 'ECE notation applications', 'notation-capacitor-marking', [
  ['Using the three-digit picofarad code, convert the capacitor marking 152 to nF.', '1.5 nF', ['15 nF', '0.152 nF', '150 nF'],
    'The code means 15 × 10² pF = 1500 pF. Divide by 1000 to obtain 1.5 nF.'],
  ['Using the three-digit picofarad code, convert the capacitor marking 274 to nF.', '270 nF', ['27 nF', '2700 nF', '0.274 nF'],
    'The value is 27 × 10⁴ pF = 270000 pF = 270 nF.'],
]);

graphFamily('top-scientific-notation', 'ECE notation applications', 'notation-rc-conversion', [
  ['Find the time constant for R = 12 kΩ and C = 15 nF.', '180 μs', ['18 μs', '180 ns', '180 ms'],
    'RC is 12 × 15 × 10^(3−9) seconds, or 180 × 10⁻⁶ seconds.'],
  ['An RC circuit has time constant 56 μs and capacitance 8 nF. Find its resistance.', '7 kΩ', ['7 Ω', '7 MΩ', '0.7 kΩ'],
    'Divide time by capacitance: (56/8) × 10^(−6 − (−9)) Ω = 7 × 10³ Ω.'],
]);

graphFamily('top-scientific-notation', 'ECE notation applications', 'notation-period-frequency', [
  ['What is the period, in nanoseconds, of a 25 MHz periodic signal?', '40 ns', ['25 ns', '4 ns', '400 ns'],
    'The reciprocal of 25 × 10⁶ Hz is 4 × 10⁻⁸ s. Multiplying by 10⁹ gives 40 ns.'],
  ['A waveform repeats every 250 ns. What is its frequency?', '4 MHz', ['0.4 MHz', '40 MHz', '250 MHz'],
    'The period is 250 × 10⁻⁹ s = 2.5 × 10⁻⁷ s. Its reciprocal is 4 × 10⁶ Hz.'],
]);

graphFamily('top-inverse-functions', 'Inverse algebra', 'inv-reciprocal-shift', [
  ['Find the inverse rule of f(x) = −2 + 12/(x + 1) on its natural domain.', '−1 + 12/(u + 2)', ['1 + 12/(u + 2)', '−1 + 12/(u − 2)', '−2 + 12/(u + 1)'],
    'Add 2 to the output u to get 12/(x + 1). Then x + 1 = 12/(u + 2), with u ≠ −2.'],
  ['Find the inverse rule of f(x) = 7 − 6/(x − 4) on its natural domain.', '4 − 6/(u − 7)', ['4 + 6/(u − 7)', '−4 − 6/(u − 7)', '7 − 6/(u − 4)'],
    'Subtract 7 from u to isolate the fraction. Then x − 4 = −6/(u − 7), with u ≠ 7.'],
]);

graphFamily('top-inverse-functions', 'Restricted inverse', 'inv-quadratic-branch', [
  ['Find the inverse rule for f(x) = (x + 4)² + 2 on x ≤ −4, using inverse inputs u ≥ 2.', '−4 − √(u − 2)', ['−4 + √(u − 2)', '4 − √(u − 2)', '−4 − √(u + 2)'],
    'Subtract 2, then take the negative root since x + 4 ≤ 0. Finally subtract 4.'],
  ['Find the inverse rule for f(x) = (x − 6)² − 1 on x ≥ 6, using inverse inputs u ≥ −1.', '6 + √(u + 1)', ['6 − √(u + 1)', '6 + √(u − 1)', '−6 + √(u + 1)'],
    'Add 1, then take the nonnegative root since x − 6 ≥ 0. Adding 6 returns the original input.'],
]);

graphFamily('top-inverse-functions', 'Inverse algebra', 'inv-isolate-radical', [
  ['For f(x) = 3√(x + 2) + 1, find the inverse rule on u ≥ 1.', '(u − 1)²/9 − 2', ['(u − 1)²/3 − 2', '(u + 1)²/9 − 2', '(u − 1)²/9 + 2'],
    'Isolate the root as (u − 1)/3, square the entire quotient to obtain x + 2, and subtract 2.'],
  ['For f(x) = 8 − 2√(x − 1), find the inverse rule on u ≤ 8.', '(8 − u)²/4 + 1', ['(8 − u)²/2 + 1', '(8 − u)²/4 − 1', '(8 + u)²/4 + 1'],
    'Isolate the root as (8 − u)/2. Squaring gives x − 1, then adding 1 recovers x.'],
]);

graphFamily('top-inverse-functions', 'One-to-one test', 'inv-horizontal-level', [
  ['For f(x) = |x − 4| + 2 on [−1, 6], which pair shows that the horizontal line y = 4 meets the graph twice?', 'x = 2 and x = 6', ['x = 0 and x = 4', 'x = −2 and x = 6', 'x = 2 and x = 4'],
    'Solve |x − 4| = 2 to get 2 and 6. The interval includes both values, so the level 4 does not have a unique input.'],
  ['For f(x) = (x + 1)² + 3 on [−4, 1], which two inputs show the function fails the horizontal-line test at y = 7?', 'x = −3 and x = 1', ['x = −2 and x = 2', 'x = −1 and x = 1', 'x = −3 and x = −1'],
    'Solving (x + 1)² = 4 gives x = −3 and x = 1. Both satisfy the stated domain.'],
]);

graphFamily('top-inverse-functions', 'One-to-one test', 'inv-table-extension', [
  ['A function on {−6, −2, 3, 8} satisfies f(−6) = −1, f(−2) = 4, and f(3) = 9. Which choice for f(8) makes the entire function one-to-one?', '0', ['−1', '4', '9'],
    'The only unused output among the choices is 0. Reusing −1, 4, or 9 would give two inputs for one output.'],
  ['A function on {−3, 1, 4, 10} has values g(−3) = 12, g(1) = −5, and g(4) = 1. Which value for g(10) allows an inverse function?', '5', ['12', '−5', '1'],
    'An inverse function requires distinct outputs across the four inputs. Only 5 differs from every existing output.'],
]);

graphFamily('top-inverse-functions', 'One-to-one test', 'inv-piecewise-ranges', [
  ['Let f(x) = x − 2 for x < 1 and f(x) = x + 3 for x ≥ 1. Which explanation correctly determines whether f has an inverse function?', 'Yes, each piece is one-to-one and their ranges are disjoint.', ['No, every piecewise function repeats an output.', 'No, the pieces share the output −1.', 'Yes, because both pieces have the same domain.'],
    'The first range is (−∞, −1) and the second is [4, ∞). Each increasing branch is one-to-one and no output is repeated across branches.'],
  ['Let g(x) = x + 2 for x < 0 and g(x) = 2 − x for x ≥ 0. Which explanation correctly determines whether g is one-to-one?', 'No, the two pieces both produce 1.', ['Yes, linear pieces always have disjoint ranges.', 'Yes, the output 2 occurs only once.', 'No, x = 0 has two different outputs.'],
    'The first piece gives g(−1) = 1 and the second gives g(1) = 1. One repeated output is enough to rule out an inverse function.'],
]);

graphFamily('top-inverse-functions', 'Domain-range swap', 'inv-endpoint-domain', [
  ['If f(x) = (x − 1)² + 2 is restricted to [−2, 0), what is the domain of f⁻¹?', '(3, 11]', ['[3, 11)', '[−2, 0)', '(2, 11]'],
    'The function decreases from 11 at x = −2 and approaches 3 as x approaches 0 from the left. Its range, and therefore the inverse domain, is (3, 11].'],
  ['If f(x) = 4 − √(x − 2) has domain (2, 11], what is the domain of f⁻¹?', '[1, 4)', ['(1, 4]', '(2, 11]', '[1, 4]'],
    'The largest included original input gives f(11) = 1. The excluded endpoint 2 gives a limiting output of 4, so the inverse domain is [1, 4).'],
]);

graphFamily('top-inverse-functions', 'Domain-range swap', 'inv-range-from-domain', [
  ['Find the range of the inverse of f(x) = √(7 − 2x) + 5 on its natural domain.', '(−∞, 7/2]', ['[5, ∞)', '[7/2, ∞)', '(−∞, 7/2)'],
    'The original root requires 7 − 2x ≥ 0, hence x ≤ 7/2. The original domain is the inverse range.'],
  ['Find the range of the inverse of g(x) = ln(3x + 12) on its natural domain.', '(−4, ∞)', ['[−4, ∞)', 'All real numbers', '(−∞, −4)'],
    'The log argument must be positive: 3x + 12 > 0 means x > −4. That original domain becomes the inverse range.'],
]);

graphFamily('top-inverse-functions', 'Graph interpretation', 'inv-reflect-endpoints', [
  ['The graph of a one-to-one function is a segment with open endpoint (−5, 2) and closed endpoint (3, 10). What are the inverse graph endpoints?', 'Open (2, −5) and closed (10, 3)', ['Closed (2, −5) and open (10, 3)', 'Open (−2, 5) and closed (−10, −3)', 'Open (−5, 2) and closed (3, 10)'],
    'Reflection across y = x swaps the coordinates while preserving whether a point is included.'],
  ['A decreasing one-to-one graph has a closed endpoint at (−3, 7) and an open endpoint at (6, −2). Which pair describes its inverse graph?', 'Closed (7, −3) and open (−2, 6)', ['Open (7, −3) and closed (−2, 6)', 'Closed (−7, 3) and open (2, −6)', 'Closed (−3, 7) and open (6, −2)'],
    'Swap each endpoint’s input and output. The reflected included point stays closed and the excluded endpoint stays open.'],
]);

graphFamily('top-inverse-functions', 'ECE application', 'inv-cascade-calibration', [
  ['A first stage generates w = 3p + 2 and a second stage displays d = 5w − 4. Find p when d = 51.', '3', ['11', '13/3', '19/3'],
    'Undo the display rule first: w = (51 + 4)/5 = 11. Then p = (11 − 2)/3 = 3.'],
  ['A transducer produces u = 2t − 7 and a readout computes d = 4u + 9. Find t when d = 45.', '8', ['9', '1', '14'],
    'Reverse the cascade in reverse order: u = (45 − 9)/4 = 9, and then t = (9 + 7)/2 = 8.'],
]);

graphFamily('top-inverse-functions', 'ECE application', 'inv-calibration-voltage-window', [
  ['A temperature sensor is calibrated by V = 0.7 + 0.04t only for 15 ≤ t ≤ 55. Which voltage interval is valid for the inverse calibration?', '[1.3 V, 2.9 V]', ['[0.6 V, 2.2 V]', '(1.3 V, 2.9 V)', '[0.7 V, 2.9 V]'],
    'The rule is increasing. At the included endpoints its outputs are 1.3 V and 2.9 V, so the inverse accepts their closed interval.'],
  ['A sensor is calibrated by V = 3.6 − 0.07r for 10 ≤ r ≤ 40. Which reading is within the inverse calibration domain?', '0.8 V', ['0.79 V', '3.0 V', '3.6 V'],
    'The decreasing calibration maps the closed input interval to [0.8 V, 2.9 V]. Only 0.8 V is within it.'],
]);

graphFamily('top-inverse-functions', 'ECE application', 'inv-nonlinear-sensor', [
  ['A sensor response is v = 1.2 + 0.005i² for i ≥ 0. Which input i corresponds to v = 1.7?', '10', ['−10', '100', '50'],
    'The reading gives i² = (1.7 − 1.2)/0.005 = 100. The calibration permits the nonnegative root only.'],
  ['A displacement sensor uses s = 10 − 0.25d² for d ≥ 0. Find the displacement d when s = 6.', '4', ['−4', '16', '2'],
    'From 0.25d² = 10 − 6 = 4, get d² = 16. The allowed branch gives d = 4.'],
]);

graphFamily('top-rational-functions', 'Vertical asymptote', 'rfun-real-poles', [
  ['Find all real vertical asymptotes of x/(x² − 4x + 4).', 'x = 2 only', ['x = 0 only', 'x = −2 and x = 2', 'No real vertical asymptotes'],
    'The denominator is (x − 2)². The numerator is nonzero at x = 2, so that repeated denominator zero gives the only real pole.'],
  ['Find all real vertical asymptotes of 1/[(x + 1)(x² + 9)].', 'x = −1 only', ['x = 1 only', 'x = −3, x = −1, and x = 3', 'No real vertical asymptotes'],
    'The quadratic x² + 9 is positive for real x. Only x + 1 can vanish and the numerator does not cancel it.'],
]);

graphFamily('top-rational-functions', 'Horizontal asymptote', 'rfun-horizontal-degree', [
  ['Find the horizontal asymptote of (−8x⁴ + 3)/(6x⁴ − x² + 1).', 'y = −4/3', ['y = 4/3', 'y = −3/4', 'y = 0'],
    'The degrees are equal, so use the signed ratio −8/6 = −4/3.'],
  ['Find the horizontal asymptote of (3x⁵ + 2x)/(x⁶ + 7).', 'y = 0', ['y = 3', 'y = 1/3', 'No horizontal asymptote'],
    'The denominator degree is higher. Dividing the numerator and denominator by x⁶ leaves a limit of zero.'],
]);

graphFamily('top-rational-functions', 'Slant asymptote', 'rfun-slant-quotient', [
  ['Find the slant asymptote of (3x² + 2x − 4)/(x + 2).', 'y = 3x − 4', ['y = 3x + 2', 'y = 3x + 4', 'y = x − 4'],
    'The function equals 3x − 4 + 4/(x + 2). The last term vanishes as |x| grows.'],
  ['Find the slant asymptote of (2x³ − 3x² + 1)/(x² + 4).', 'y = 2x − 3', ['y = 2x + 3', 'y = 2x', 'y = x − 3'],
    'The quotient is 2x − 3 and the remainder is −8x + 13. The remainder divided by x² + 4 tends to zero.'],
]);

graphFamily('top-rational-functions', 'Intercepts', 'rfun-valid-intercepts', [
  ['Find all x-intercepts of (x − 3)(2x + 5)/[(x − 3)(x + 2)].', '(−5/2, 0) only', ['(3, 0) and (−5/2, 0)', '(3, 0) only', '(−2, 0) only'],
    'The numerator zero at 3 is excluded. The zero at −5/2 is in the original domain and gives the sole x-intercept.'],
  ['Which intercepts does (x + 2)(x − 4)/[(x + 2)x] have?', 'x-intercept (4, 0) and no y-intercept', ['x-intercepts (−2, 0) and (4, 0), and no y-intercept', 'x-intercept (4, 0) and y-intercept (0, −4)', 'No x-intercepts and y-intercept (0, 0)'],
    'Only x = 4 is a numerator zero in the domain. The exclusions x = −2 and x = 0 rule out the cancelled zero and any y-intercept.'],
]);

graphFamily('top-rational-functions', 'Graph sign', 'rfun-branch-sign', [
  ['Where is f(x) = (x + 1)/[(x − 2)(x + 4)] negative?', '(−∞, −4) ∪ (−1, 2)', ['(−4, −1) ∪ (2, ∞)', '(−∞, −1) ∪ (2, ∞)', '(−4, 2)'],
    'The zeros and exclusions split the line at −4, −1, and 2. Sign tests from left to right give negative, positive, negative, and positive.'],
  ['Where is f(x) = (x − 5)²/(x + 1) strictly positive?', '(−1, 5) ∪ (5, ∞)', ['(−1, ∞)', '(−∞, −1)', '(5, ∞)'],
    'The squared numerator is positive except at x = 5, where it is zero. The denominator is positive for x > −1.'],
]);

graphFamily('top-rational-functions', 'One-sided behavior', 'rfun-pole-directions', [
  ['For f(x) = (x + 1)/(x − 3)², what are its limits at x = 3 from the left and from the right, respectively?', '+∞ and +∞', ['−∞ and +∞', '+∞ and −∞', '−∞ and −∞'],
    'The numerator is positive near 3 and the squared denominator approaches zero through positive values from both sides.'],
  ['For f(x) = (x − 6)/(x² − 4), at which vertical asymptote does f approach −∞ from the left and +∞ from the right?', 'x = −2 only', ['x = 2 only', 'Both x = −2 and x = 2', 'Neither asymptote'],
    'The numerator is negative near both poles. At −2 the denominator changes from positive to negative, giving −∞ then +∞. At 2 the signs reverse.'],
]);

graphFamily('top-rational-functions', 'ECE application', 'rfun-dc-transfer-gain', [
  ['Evaluate the DC gain H(0) of H(s) = (4s + 9)/(2s² + 5s + 3).', '3', ['2', '9', '0'],
    'At s = 0, the denominator is nonzero and only the constant terms remain. The gain is 9/3 = 3.'],
  ['Evaluate H(0) for the transfer model H(s) = (2s² + 6s + 8)/(s² + 5s + 4).', '2', ['1/2', '4', '0'],
    'Substitution gives H(0) = 8/4 = 2. The denominator is nonzero at zero.'],
]);

graphFamily('top-rational-functions', 'ECE application', 'rfun-bounded-output', [
  ['A device model gives output P(r) = 18r/(r + 6) for r ≥ 0. Which interval is the attainable output range?', '[0, 18)', ['[0, 18]', '(0, 18)', '[0, ∞)'],
    'Write P(r) = 18 − 108/(r + 6). The output starts at 0 and increases toward 18 without reaching it for finite r.'],
  ['A calibration model has output V(r) = (9r + 4)/(r + 2) for r ≥ 0. What is the attainable voltage range?', '[2, 9)', ['(2, 9]', '[0, 9)', '[2, ∞)'],
    'V(0) = 2 and V(r) = 9 − 14/(r + 2). It increases toward 9 from below, so 9 is not attained.'],
]);

graphFamily('top-rational-functions', 'ECE application', 'rfun-solve-load', [
  ['A model gives current I(R) = 24/(R + 4) mA for R ≥ 0 in kΩ. Which R produces 2 mA?', '8 kΩ', ['4 kΩ', '12 kΩ', '16 kΩ'],
    'Since R + 4 is positive, multiply through to get 2(R + 4) = 24. This gives the valid load R = 8 kΩ.'],
  ['A divider model gives v(R) = 15R/(R + 10) volts for R ≥ 0 in kΩ. Which R gives 9 V?', '15 kΩ', ['6 kΩ', '9 kΩ', '25 kΩ'],
    'Multiply by R + 10 to get 15R = 9R + 90. Solving 6R = 90 gives R = 15 kΩ.'],
]);

export const INDEPENDENT_ALGEBRA_QUESTIONS: readonly IndependentAlgebraQuestion[]=Object.freeze(q);
export const independentQuestionsForTopic=(topicId:string)=>INDEPENDENT_ALGEBRA_QUESTIONS.filter(question=>question.topicId===topicId);
