import assert from 'node:assert/strict';
import { require as loadTs } from 'tsx/cjs/api';
const load = file => loadTs('../' + file, import.meta.url);
const {ALGEBRA_REFERENCE_CONTENT}=load('src/data/algebraReferenceContent.ts');
const {INDEPENDENT_ALGEBRA_QUESTIONS}=load('src/data/independentAlgebraAssessment.ts');
const {buildSkillCoverage,canonicalSkillId,getIndependentSkillEvidence,ALGEBRA_COVERAGE_CATALOG_VERSION}=load('src/domain/curriculum/skillCatalog.ts');
const {getReferenceSubskillStats,recordReferencePracticeAttempt,emptyReferencePracticeEvidence}=load('src/utils/referencePracticeMastery.ts');
const {migrateAbsoluteValuePracticeEvidence}=load('src/utils/referenceEvidenceMigration.ts');
const {buildOptionOrders,orderedChoices}=load('src/domain/assessment/optionOrder.ts');
const {selectReservedQuestionIds,countReservedFamilies}=load('src/domain/curriculum/reservedSelection.ts');
const {gradeResponses}=load('src/domain/assessment/grading.ts');
const all=Object.values(ALGEBRA_REFERENCE_CONTENT),baseline=all.flatMap(topic=>topic.practiceQuestions),ids=new Set();
let duplicateOptions=0,unverifiedReasons=[];
for(const topic of all){
  assert.equal(topic.canonicalTopicId,Object.entries(ALGEBRA_REFERENCE_CONTENT).find(([,c])=>c===topic)?.[0]);
  assert.ok(topic.objectives.length>0,`Missing lesson objectives: ${topic.canonicalTopicId}`);
  for(const q of topic.practiceQuestions){
    assert.ok(q.id&&!ids.has(q.id),`Duplicate question ID ${q.id}`);ids.add(q.id);
    assert.ok(q.prompt.trim().length>10,`Empty prompt ${q.id}`);
    assert.ok(q.explanation.trim().length>=5,`Missing explanation ${q.id}`);
    assert.equal(q.options.length,4,`Choice count ${q.id}`);
    assert.ok(Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4,`Incorrect key index ${q.id}`);
    if(new Set(q.options.map(x=>x.trim().toLowerCase())).size!==4)duplicateOptions++;
  }
}
assert.equal(baseline.length,920);assert.equal(duplicateOptions,0,'Repeated identical choice texts in reference bank');
const beforeGroups=all.reduce((sum,c)=>sum+new Set(c.practiceQuestions.map(q=>q.subskill)).size,0);
const allSkills=all.flatMap(c=>buildSkillCoverage(c,INDEPENDENT_ALGEBRA_QUESTIONS));
for (const name of ['Applied harmonic sequences', 'Applied absolute value', 'Applied inequalities', 'Applied sequences', 'Geometric means', 'Exponential functions and models']) {
  assert.equal(allSkills.find(skill => skill.name === name)?.distinctPracticeProblems, 9, name);
}
for (const [name, count] of [['Polar form', 7], ['Complex powers and nth roots', 11], ['Complex roots', 10], ['Applied complex numbers', 10]]) {
  assert.equal(allSkills.find(skill => skill.topicId === 'top-complex-numbers' && skill.name === name)?.distinctPracticeProblems, count, name);
}
for (const name of ['Piecewise functions', 'Nonlinear systems', 'Solving matrix equations', 'Partial fraction setup']) {
  assert.equal(allSkills.find(skill => skill.name === name)?.distinctPracticeProblems, 10, name);
}
const afterGroups=allSkills.length;
assert.ok(afterGroups<beforeGroups,`Normalization failed ${afterGroups} vs ${beforeGroups}`);
const graphAnswers = {
  'func-definition-relation': ['Each listed input has exactly one output.', 'x = 1'],
  'func-substitute-entire-input': ['23', '4u − 4u²'],
  'func-read-input-output': ['−5 and 4', 'g(1) = −5'],
  'func-operation-domain': ['[−3, 2) ∪ (2, ∞)', 'x − 4 for x ≠ −4'],
  'func-compare-composition-orders': ['14 and −2', '4 and 0'],
  'func-undo-affine-rule': ['3', '(u − 9)/4'],
  'func-calibration-interpolation': ['1.8 V', '2.4 V'],
  'func-piecewise-device-model': ['1', '1.8 and 2.5'],
  'func-discrete-model-range': ['700 bytes', '0.125 V'],
  'inv-reciprocal-shift': ['−1 + 12/(u + 2)', '4 − 6/(u − 7)'],
  'inv-quadratic-branch': ['−4 − √(u − 2)', '6 + √(u + 1)'],
  'inv-isolate-radical': ['(u − 1)²/9 − 2', '(8 − u)²/4 + 1'],
  'inv-horizontal-level': ['x = 2 and x = 6', 'x = −3 and x = 1'],
  'inv-table-extension': ['0', '5'],
  'inv-piecewise-ranges': ['Yes, each piece is one-to-one and their ranges are disjoint.', 'No, the two pieces both produce 1.'],
  'inv-endpoint-domain': ['(3, 11]', '[1, 4)'],
  'inv-range-from-domain': ['(−∞, 7/2]', '(−4, ∞)'],
  'inv-reflect-endpoints': ['Open (2, −5) and closed (10, 3)', 'Closed (7, −3) and open (−2, 6)'],
  'inv-cascade-calibration': ['3', '8'],
  'inv-calibration-voltage-window': ['[1.3 V, 2.9 V]', '0.8 V'],
  'inv-nonlinear-sensor': ['10', '4'],
  'rfun-real-poles': ['x = 2 only', 'x = −1 only'],
  'rfun-horizontal-degree': ['y = −4/3', 'y = 0'],
  'rfun-slant-quotient': ['y = 3x − 4', 'y = 2x − 3'],
  'rfun-valid-intercepts': ['(−5/2, 0) only', 'x-intercept (4, 0) and no y-intercept'],
  'rfun-branch-sign': ['(−∞, −4) ∪ (−1, 2)', '(−1, 5) ∪ (5, ∞)'],
  'rfun-pole-directions': ['+∞ and +∞', 'x = −2 only'],
  'rfun-dc-transfer-gain': ['3', '2'],
  'rfun-bounded-output': ['[0, 18)', '[2, 9)'],
  'rfun-solve-load': ['8 kΩ', '15 kΩ'],
  'notation-decimal-scale': ['0.00065', '−8100'],
  'notation-power-quotient': ['10⁻⁵', '10⁵'],
  'notation-scale-factor': ['1 000 000', '1/10000'],
  'notation-scientific-from-decimal': ['3.09 × 10⁻⁷', '−9.4 × 10⁻⁶'],
  'notation-scientific-rewrite': ['4.5 × 10⁶', '1.326 × 10⁻³'],
  'notation-magnitude-order': ['2.1 × 10⁻⁵', '5.7 × 10³'],
  'notation-engineering-exponent': ['56 × 10⁻⁹', '−91 × 10⁹'],
  'notation-scientific-carry': ['1.000 × 10⁵', '−1.00 × 10⁻⁴'],
  'notation-engineering-carry': ['1.000 × 10⁻⁶', '−1.00 × 10⁹'],
  'notation-base-unit': ['18.4 μA', '0.063 V'],
  'notation-between-prefixes': ['56 pF', '3700 MHz'],
  'notation-prefix-ratio': ['10⁹ times', '1/1000'],
  'notation-align-operation': ['9.05 × 10⁻⁵', '−4.84 × 10⁻³'],
  'notation-multiply-normalize': ['−1.44 × 10⁻²', '2.5 × 10⁻⁵'],
  'notation-divide-normalize': ['2.2 × 10⁻⁴', '−3 × 10³'],
  'notation-capacitor-marking': ['1.5 nF', '270 nF'],
  'notation-rc-conversion': ['180 μs', '7 kΩ'],
  'notation-period-frequency': ['40 ns', '4 MHz'],
  'ratio-common-units': ['4 : 1', '14 : 5'],
  'ratio-share-percent': ['36%', '55%'],
  'ratio-recover-total': ['100', '120'],
  'ratio-matching-quantities': ['52 m', '40.5 m'],
  'ratio-two-variable-numerators': ['x = 7', 'x = 4'],
  'ratio-denominator-candidate': ['No real solution', 'x = 3'],
  'ratio-invariant-table': ['y = 30/x', 'y = 4x'],
  'ratio-direct-prediction': ['6.6 mA', '126 L'],
  'ratio-inverse-prediction': ['21 h', '20 min'],
  'ratio-percent-part': ['21', '8.4'],
  'ratio-percent-rate': ['15%', '12.5%'],
  'ratio-percent-recover-base': ['130', '140'],
  'ratio-relative-change': ['15%', '37.5%'],
  'ratio-compound-change': ['17% increase', '16% decrease'],
  'ratio-loss-recovery': ['33⅓%', '212.5%'],
  'ratio-series-divider': ['21 V', '3 kΩ'],
  'ratio-parallel-divider': ['8 mA', '40 mA'],
  'ratio-component-tolerance': ['18.36 kΩ', '2.97 kΩ'],
  'algexpr-signed-coefficient': ['−1', '1'],
  'algexpr-monomial-degree': ['7', '6'],
  'algexpr-signed-constant': ['−9', '−2'],
  'algexpr-match-powers': ['8s²r³', '3v⁴u'],
  'algexpr-collect-cancel': ['7g²', '3m'],
  'algexpr-collect-separate': ['15j² − 11j', '11a²b + 5ab'],
  'algexpr-negative-factor': ['−12p − 30', '15v − 20'],
  'algexpr-subtract-group': ['4n − 3', '17 − m'],
  'algexpr-two-groups': ['6r + 19', '8q − 7'],
  'algexpr-signed-base': ['36', '−14'],
  'algexpr-substitute-two': ['−24', '−37'],
  'algexpr-reuse-input': ['6', '12'],
  'algexpr-less-than': ['2k − 9', 't² − 3'],
  'algexpr-subtracted-from': ['17 − 2p', '5q − 8'],
  'algexpr-grouped-translation': ['6(d + 2)', '(n − 5)²'],
  'algexpr-valid-rewrite': ['r + 12', '10 − 5h'],
  'algexpr-explicit-counterexample': ['u=−1', 'Left 1, right 5'],
  'algexpr-evidence-for-equivalence': ['Distributing 4 gives 4x − 12.', 'At r=2 the values are 8 and 2.'],
  'ordop-products-before-sums': ['23', '14'],
  'ordop-equal-priority-chain': ['18', '11'],
  'ordop-powers-before-products': ['5', '11'],
  'ordop-nested-parentheses': ['6', '2'],
  'ordop-bars-as-groups': ['2', '3'],
  'ordop-interpret-negative-base': ['−9', '0'],
  'ordop-recognize-a-swap': ['7q=q·7', 'm+n=n+m'],
  'ordop-recognize-regrouping': ['(2·3)·5=2·(3·5)', 'Associative law of addition'],
  'ordop-nonassociative-counterexample': ['3 and 12', '7 and 15'],
  'ordop-expand-with-signs': ['7x−14', '−10x+15'],
  'ordop-factor-the-group': ['3(3y+2)', '7(2a−3b)'],
  'ordop-divide-every-term': ['2x+3', '−2z+3'],
  'ordop-identify-the-identity': ['r·1=r', '0'],
  'ordop-find-the-additive-inverse': ['−11/6', '3.5'],
  'ordop-reciprocal-and-zero': ['−13/8', 'x=0'],
  'ordop-check-a-squared-sum': ['16 and 10', '4 and 12'],
  'ordop-counterexample-to-an-incomplete-rewrite': ['4 and −2', '2 and 4'],
  'ordop-what-one-test-shows': ['They agree at x=1.', 'One allowed input where their values differ.'],
  'signednum-opposite-sign-sum': ['−5', '−3'],
  'signednum-subtract-the-opposite': ['12', '10'],
  'signednum-sign-of-product-or-quotient': ['−30', '−16'],
  'signednum-lowest-terms': ['−3/4', '−4/7'],
  'signednum-least-common-denominator': ['72', '42'],
  'signednum-equivalent-numerator': ['−35', '28'],
  'signednum-combine-fractions': ['−1/24', '17/18'],
  'signednum-multiply-and-reduce': ['−12/25', '−1/15'],
  'signednum-invert-divisor-only': ['3/4', '1/6'],
  'signednum-align-for-addition': ['0.525', '0.387'],
  'signednum-align-for-subtraction': ['4.42', '0.26'],
  'signednum-combine-three-terms': ['2.371', '−0.705'],
  'signednum-product-place-count': ['−0.0112', '0.012'],
  'signednum-quotient-scale-both': ['14.7', '7.8'],
  'signednum-zero-in-a-quotient': ['Undefined', '0'],
  'signednum-decimal-to-reduced-fraction': ['−5/16', '17/8'],
  'signednum-fraction-to-exact-decimal': ['0.325', '−0.1125'],
  'signednum-round-to-requested-place': ['3.9', '−2.53'],
  'realnum-nested-membership': ['Natural numbers', 'Integer, rational, and real'],
  'realnum-simplify-before-classifying': ['Rational numbers', 'Integers'],
  'realnum-recognize-irrational': ['√17', 'π/3'],
  'realnum-reduce-before-denominator-test': ['It reduces to 3/8.', 'It terminates because the fraction reduces to 2/5.'],
  'realnum-read-exact-decimal': ['0.4375', '0.(45)'],
  'realnum-convert-repeating-block': ['4/11', '13/18'],
  'realnum-compare-negative-positions': ['−7/5', '−√2'],
  'realnum-mixed-form-order': ['7/5 < √2 < 1.45', '−√3 < −1.7 < −5/3'],
  'realnum-equivalent-points': ['−3/8', '1.4'],
  'realnum-distance-from-two-points': ['9/4', '1.8'],
  'realnum-coordinates-at-fixed-distance': ['−6 and 2', '−5/4 and 7/4'],
  'realnum-compare-absolute-distances': ['−11/6', 'They are equal.'],
  'realnum-counterexample-to-closure': ['7÷4=7/4', '3−8=−5'],
  'realnum-sum-and-product-closure': ['Rational numbers', 'Integers'],
  'realnum-undefined-versus-outside-set': ['5÷0', '√(−18)'],
  'realnum-positive-radical-bracket': ['3.3 and 3.4', '2.44 and 2.45'],
  'realnum-negative-radical-bracket': ['−2.7 and −2.6', '−1.42 and −1.41'],
  'realnum-round-using-midpoint': ['7', '3.9'],
  'quadeq-complete-and-solve': ['x=−4±√13', 'x=2±√10'],
  'quadeq-exact-irrational-roots': ['x=−1/2±√2', 'x=2±√21/3'],
  'quadeq-exact-nonreal-roots': ['x=3±2i', 'x=−1±3i'],
  'quadeq-vertex-intercept-count': ['Two x-intercepts', 'There are no real roots.'],
  'quadeq-sum-and-product': ['Sum 3, product −7/4', 'Sum −5/2, product 9/2'],
  'quadeq-equation-from-intercepts': ['y=−2(x+5)(x−1)', 'y=2(x+3)(x−4)'],
  'quadeq-identify-isolated-square': ['Divide by −3 and take both square roots.', 'Divide by 5 and take both square roots.'],
  'quadeq-direct-factor-choice': ['(x−2)(x−4)=0', 'Factor out 3x, then solve 3x = 0 or x − 5 = 0 separately.'],
  'quadeq-build-vertex-form': ['Add and subtract 25 within the expression.', 'Completing the square'],
  'quadeq-admissible-root': ['3 A', '5 units'],
  'quadeq-ground-crossing-time': ['t=6', 't=7'],
  'quadeq-target-at-or-above-maximum': ['Never', 'Once, at t=4'],
  'lineq-signed-distribution': ['x=2', 'x=3'],
  'lineq-collect-left-and-right': ['x=7/2', 'x=−3'],
  'lineq-check-by-substitution': ['The original sides both equal 4.', 'x=3'],
  'lineq-solve-numeric-lcd': ['x=38/5', 'x=37/5'],
  'lineq-original-variable-domain': ['x=3', 'No real solution'],
  'lineq-equivalent-lcd-step': ['x−3+16=2(x+1)', '2(x+4)−12=x−1'],
  'lineq-identify-identity': ['All real x', 'k=1'],
  'lineq-identify-contradiction': ['No real x', '5 = 9'],
  'lineq-identity-restricted-domain': ['All real x except 9', 'All real x except −3'],
  'lineq-factor-target': ['z=(D+ch)/(k+c)', 'u=(−n−2m)/(m−n)'],
  'lineq-reverse-operation-order': ['x=(cy−b)/a', 'u=2s/t−v'],
  'lineq-zero-target-coefficient': ['All real x', 'No real R'],
  'lineq-offset-model': ['5 s', 'q=7'],
  'lineq-check-model-domain': ['No admitted n', 'No allowed t'],
  'lineq-isolate-with-units': ['7 Ω', '10 s'],
  'ratex-combine-original-exclusions': ['−3, 3, and 4', '0, 3, and 4'],
  'ratex-preserve-cancelled-point': ['All real x except −1 and 8', 'All real x except 5'],
  'ratex-allow-nonzero-denominator': ['x=9', 'x=−3'],
  'ratex-cancel-common-factor': ['(x+5)/(x−4)', '(x+7)/(x−1)'],
  'ratex-retain-negative-factor': ['−(x+9)', '−6/(x−12)'],
  'ratex-multiplicity-and-distribution': ['(x−2)/(x+2)', '2u−3'],
  'ratex-factor-product': ['x+6', '2t/3'],
  'ratex-reciprocal-and-reduce': ['(x+5)/[2(x−4)]', '(t−2)/[t(t+6)]'],
  'ratex-divisor-domain': ['x=−8', '−3, −1, 3, and 6'],
  'ratex-lowest-common-multiple': ['(x+3)²(x−3)', 'x²(x−4)³'],
  'ratex-combine-numerators': ['(3x+7)/(x−8)', '(3x−13)/[(x+5)(x−2)]'],
  'ratex-repeated-or-opposite': ['(23−3x)/(x−7)²', '3/(x−6)'],
  'ratex-clear-inner-lcd': ['x−1', '(3−2x)/3'],
  'ratex-zero-entire-lower': ['x=−3 or x=3', 'x=0, 5, or 10'],
  'ratex-reciprocal-model': ['5R/(R+5)', '9t/(t+9)'],
  'exprad-integer-powers': ['9x⁴y⁸', '1/(a⁴b⁶)'],
  'exprad-reduce-root-power': ['−5', '1/8'],
  'exprad-perfect-factor': ['5√11', '−5∛4'],
  'exprad-combine-reduced': ['14√2', '3√3 + 2√2'],
  'exprad-multiply-reduced': ['7√6', '30√6'],
  'exprad-rationalize-conjugate': ['√6−1', '−3−√11'],
  'exprad-even-root-boundary': ['x≤9/2', 'x<5'],
  'exprad-odd-reciprocal': ['All real x except −2', 'All real x except 7'],
  'exprad-principal-value': ['|2t+1|', '3'],
  'exprad-quadratic-scale': ['1/4', '5'],
  'exprad-reciprocal-scale': ['16', '1/8'],
  'exprad-fractional-scale': ['9', '1/3'],
  'rreq-original-poles': ['0, 1, and 4', '−3 and 3'],
  'rreq-clear-all-terms': ['x=1', 'x=−16'],
  'rreq-identity-domain': ['All real x except −4', 'No real solution'],
  'rreq-isolate-root': ['x=23', 'x=13'],
  'rreq-signed-odd-root': ['x=−2', 'x=−69'],
  'rreq-isolate-one-of-two': ['x=4', 'x=9'],
  'rreq-principal-sign': ['Only x=6', 'Only x=5'],
  'rreq-unsafe-resquaring': ['There is no real solution.', 'No real solution'],
  'rreq-original-undefined': ['Empty set', 'Neither candidate'],
  'rreq-parallel-inverse': ['9 Ω', '50/3 Ω'],
  'rreq-physical-scope': ['(0, 7) Ω', 'No positive resistance gives that total.'],
  'rreq-divider-target': ['1 Ω', '15/2 Ω'],
  'polops-align-powers': ['x² + 3x + 2', '−4x² + 5x + 3'],
  'polops-distribute-products': ['−6x⁴ + 2x³ − 10x²', '2x³ + 3x² − x + 2'],
  'polops-special-product': ['−9', '20'],
  'polops-degree-after-combining': ['3', '0'],
  'polops-standard-form': ['−3', '−1'],
  'polops-evaluate-negative': ['25', '6'],
  'polops-quadratic-divisor': ['3x + 3', '2x + 1'],
  'polops-linear-shortcut': ['c = −2 with [1, 0, −6, 1]', '8'],
  'polops-check-identity': ['−7', 'The remainder is zero.'],
  'polops-combine-model-components': ['3u² + u + 2', '3u² + 4u − 3'],
  'polops-evaluate-model': ['6 V', '2 V'],
  'polops-rebuild-model-polynomial': ['s² − 2s − 1', '2s³ + 3s + 4'],
  'fac-gcf-selection': ['15x²', '9x'],
  'fac-quotient-after-gcf': ['3x² + 2x − 5', '3x² − 5x + 2'],
  'fac-factor-then-split': ['2x(x − 7)(x + 7)', '3(x − 6)(x + 6)'],
  'fac-monic-pairs': ['(x − 6)(x + 5)', '(x + 8)(x − 6)'],
  'fac-square-sign': ['(3x − 4)²', '(5x + 2)²'],
  'fac-ac-pair': ['−9 and 4', '5 and 8'],
  'fac-shared-binomial': ['x + 3', 'x − 3'],
  'fac-group-and-expand': ['(x + 6)(x² + 2)', '(x − 2)(5x² + 3)'],
  'fac-domain-and-stop': ['(x − 4)(x + 4)(x² + 16)', 'x² − 3 is irreducible over the rationals.'],
  'fac-sum-identity': ['(4x + 3)(16x² − 12x + 9)', '(x + 6)(x² − 6x + 36)'],
  'fac-difference-identity': ['(3x − 1)(9x² + 3x + 1)', '(5x − 2)(25x² + 10x + 4)'],
  'fac-verify-expansion': ['x³ + 343', '27x³ − 125'],
  'fac-cancel-domain': ['s + 7 with s ≠ 7', 's − 6 with s ≠ −6'],
  'fac-surviving-zero': ['8', '−3'],
  'fac-characteristic-factor': ['(s + 6)²', '(s − 5)(s + 1)'],
  'poly-evaluate': ['−1', '89'],
  'poly-parameter': ['−2', '5'],
  'poly-zero-intercept': ['x − 7 and (7, 0)', 'x + 6'],
  'poly-setup': ['[2, 0, 0, 6, −1]', 'c = −2; [1, −3, 0, 4]'],
  'poly-quotient': ['2x² + 3x + 2', 'x² − 2x + 4'],
  'poly-repeat-test': ['2', '9'],
  'poly-candidate': ['7/3', '4/5'],
  'poly-test': ['2/3', '1/2'],
  'poly-zero-constant': ['{0, 1, 3}', '{−2, 0, 1/2}'],
  'poly-parity': ['It touches and turns', 'It crosses'],
  'poly-leading-term': ['Left falls, right rises', '−2x⁶, falls'],
  'poly-construct': ['(x − 5)²(x + 2)', '(x + 1)³(x − 6)'],
  'poly-characteristic-roots': ['−5 and −2', '−3 and 5'],
  'poly-characteristic-build': ['s² + 8s + 7', 's² − 6s + 9'],
  'poly-numerator-root-check': ['−2', '−5 and 5'],
  'log-initial-value': ['9', '3/4'],
  'log-factor-reading': ['8% increase', '35% decrease'],
  'log-count-periods': ['56 units', '18 g'],
  'log-inverse-form': ['6³ = 216', 'log₉(3) = 1/2'],
  'log-change-base': ['log₁₀(17)/log₁₀(3)', 'ln(7)/ln(1/2)'],
  'log-evaluate': ['−5', '−4'],
  'log-condense': ['log₅(ab³)', 'log₄(m/n²)'],
  'log-domain-when-expanding': ['4 log₂(|x|)', '2 log₃(|y|) − log₃(5)'],
  'log-sum-versus-product': ['6', '3'],
  'log-match-base': ['x = 8/3', 'x = −5'],
  'log-isolate-and-log': ['x = ln(7/2)/ln(2)', 'x = ln(11)/3'],
  'log-quadratic-substitution': ['x = 0 or 2', 'x = 1 only'],
  'log-all-positive': ['−4 < x < 7', 'x > 5'],
  'log-convert-then-solve': ['x = 13', 'x = 7/3'],
  'log-reject-root': ['x = 10 only', 'x = 3 + √7 only'],
  'log-ratio-to-decibels': ['40 dB', '−30 dB'],
  'log-decibels-to-ratio': ['0.01', '100,000'],
  'log-time-constant': ['6 s', '5 s'],
  'log-cascaded-gain': [
    `${12 - 9 + 4} dB`,
    `${-3 + 8 - 11} dB`.replace('-', '−'),
  ],
  'log-rms-voltage-ratio': [
    `${20 * Math.log10(0.3 / 3)} dB`.replace('-', '−'),
    `${(20 * Math.log10(1.6 / 0.4)).toFixed(2)} dB`,
  ],
  'wp-units': ['240 m', '90 km/h'],
  'wp-opposite': ['100 s', '72.5 km'],
  'wp-head-start': ['1.25 h', '31.5 km'],
  'wp-combined': ['6 h', '3 h'],
  'wp-opposing': ['20/3 h', '−1/18 tank/h'],
  'wp-remaining': ['3/4', '3/5'],
  'wp-target-volume': ['12 L', '9 L'],
  'wp-component-balance': ['10 L', '4.4 L'],
  'wp-recover-base': ['₱800', '250 units'],
  'wp-compute-interest': ['₱300', '₱7,875'],
  'wp-unknown-principal-or-rate': ['₱8,000', '6%'],
  'wp-solve-constant': ['27', '8'],
  'wp-translate-age': ['17 years', '6 years from now'],
  'wp-geometry-constraint': ['8 m', '10 m'],
  'wp-units-and-formulas': ['20 Ω', '1.8 W'],
  'bin-factorial': ['56', '55'],
  'bin-parents': ['126', '56'],
  'bin-index-count': ['13', '10'],
  'bin-scaled-coefficient': ['720', '128'],
  'bin-position': ['18x⁵y', '−8xy³'],
  'bin-balance-powers': ['160', '4'],
  'bin-negative-factor': ['Negative', '560'],
  'bin-at-one': ['27', '−243'],
  'bin-at-negative-one': ['−8', '1'],
  'bin-first-order': ['1.09', '0.88'],
  'bin-quadratic-correction': ['60', '48'],
  'bin-estimate-error': ['0.0025', '0.128'],
  'ap-term': ['41', '−3'],
  'ap-difference': ['4', '−3'],
  'ap-first': ['9', '16'],
  'ap-midpoint': ['6', '8'],
  'ap-insert': ['9, 15, 21', '23, 16, 9'],
  'ap-endpoint': ['9', '20'],
  'ap-endpoint-sum': ['72', '56'],
  'ap-subsum': ['48', '26'],
  'ap-count': ['5', '8'],
  'ap-offset-stage': ['10.5 V', '7.5 mA'],
  'ap-reading': ['55 °C', '14 dB'],
  'ap-average': ['19 V', '15.5 mV'],
  'gp-ratio': ['−3', '−1/4'],
  'gp-power': ['224', '6'],
  'gp-first': ['5', '−7'],
  'gp-mean': ['14', '3'],
  'gp-insert': ['10 and 20', '27 and 9'],
  'gp-endpoint': ['4', '9'],
  'gp-grow-sum': ['80', '124'],
  'gp-alt-sum': ['−20', '42'],
  'gp-special-sum': ['15', '0'],
  'gp-limit-sum': ['28', '8'],
  'gp-boundary': ['r = −3/4', 'It grows without bound'],
  'gp-decimal': ['7/9', '4/33'],
  'gp-stage-output': ['6 V', '4 mV'],
  'gp-stage-count': ['4', '5'],
  'gp-gain': ['4', '1/3'],
  'hp-reciprocal-step': ['3', '−4'],
  'hp-missing': ['1/8', '1/12'],
  'hp-zero': ['4', '6'],
  'hp-mean': ['12', '16'],
  'hp-product': ['48/5', '5'],
  'hp-order': ['Arithmetic', 'The inputs are equal'],
  'hp-distance': ['4.5 m/s', '32/3 m/s'],
  'hp-batches': ['72/7 units/s', '8 units/s'],
  'hp-equal-time': ['7 m/s', '10 m/s'],
  'pf-degree': ['Polynomial division', '6'],
  'pf-quotient': ['x', '2x + 1'],
  'pf-remainder': ['15', '18'],
  'pf-factor-template': ['A/(x + 4) + B/(x − 3)', 'A/(x − 5) + B/(x + 3)'],
  'pf-isolate': ['−2/3', '3/2'],
  'pf-three-quanta': ['(x − 1)(x − 3)', '(x + 2)(x − 3)'],
  'pf-required-powers': ['4', '5'],
  'pf-highest': ['7', '11'],
  'pf-missing-power': ['(x − 6)²', '(x + 7)²'],
  'pf-discriminant': ['x² + 6x + 10', 'x² − 4x + 1'],
  'pf-quadratic-degree': ['1', '4'],
  'pf-real-root-and-match': ['3', '−5'],
  'pf-term-and-unknown-count': ['5', '6'],
  'pf-quadratic-multiplier': ['(x − 4)²', 'x(x² + 5)'],
  'pf-factor-count': ['(x + 2)²(x² + 3)', '(x − 5)(x² + 2)²'],
  'pf-match-system': ['37/5', '19/5'],
  'pf-expand-numerator': ['3x − 29', '−x − 22'],
  'pf-retain-restriction': ['x ≠ −5', 'x ≠ 6'],
  'pf-laplace-coefficient': ['−4', '3'],
  'pf-pole-time': ['7e⁻⁵ᵗ', '2te⁻⁷ᵗ'],
  'pf-combine-domain': ['6s + 14', '4s + 28'],
  'mat-transpose-position': ['Row 1, column 4', 'Row 5, column 2'],
  'mat-missing-entry': ['11', '3'],
  'mat-entry-linear-combination': ['−2', '−17'],
  'mat-rectangular-order': ['2×2', '3×3'],
  'mat-inner-product': ['−2', '0'],
  'mat-identity-factor': ['−3', '−4'],
  'mat-compare-row-scalings': ['−21', '10'],
  'mat-triangular-product': ['10', '0'],
  'mat-det-parameter': ['4', '−3'],
  'mat-inverse-entry-sign': ['1/5', '2/7'],
  'mat-check-identity': ['[[1, −3], [0, 1]]', '[[1, 0], [2, 1]]'],
  'mat-inverse-scaling': ['1/2', '−2'],
  'mat-missing-coefficients': ['[1, 0, −6 | −4]', '[0, 3, 1 | 7]'],
  'mat-row-replacement': ['[0, 8 | −9]', '[0, 8 | 7]'],
  'mat-reduced-system-classification': ['None', '(t, 4) for all real t'],
  'mat-mesh-sign': ['−3 Ω', '0 Ω'],
  'mat-output-vector': ['−5 V', '−10 V'],
  'mat-mesh-double-source': ['[6, −3]ᵀ A', '[3, −5]ᵀ A'],
  'cx-coordinates': ['−7', '−6i'],
  'cx-cycle': ['−i', '2 + i'],
  'cx-rotate': ['−5 − 3i', '−7 − 4i'],
  'cx-midpoint': ['−6', '5'],
  'cx-norm': ['5', '7'],
  'cx-scale-conjugate': ['5 − 2i', '4 − i'],
  'cx-principal-root': ['7i', '5i'],
  'cx-discriminant': ['Two', 'None'],
  'cx-recover-pair': ['5', '25'],
  'cx-quadrant': ['120°', '315°'],
  'cx-project': ['−5', '4'],
  'cx-combine': ['10∠50°', '4∠270°'],
  'cx-power': ['−27', '−8i'],
  'cx-spacing': ['72°', '60°'],
  'cx-candidate': ['2∠135°', '4∠150°'],
  'cx-phase': ['45°', '−45°'],
  'cx-phasor-sum': ['0 V', '2 + j2 V'],
  'cx-voltage-impedance': ['7∠40° Ω', '5∠−35° Ω'],
  'sys-substitute': ['−1', '14'],
  'sys-cancel': ['2', '−2'],
  'sys-triple': ['2', '4'],
  'sys-slope': ['−5/2', '3/4'],
  'sys-contradiction': ['−16', '4'],
  'sys-line-pair': ['Infinitely many', '(−3, 3)'],
  'sys-singular': ['6', '−4'],
  'sys-column': ['21', '−37'],
  'sys-ratio': ['−24', '4'],
  'sys-product': ['6', '−3'],
  'sys-tangent': ['3', '7'],
  'sys-circle-line': ['(5, 5)', '(−2, 4)'],
  'sys-node': ['9 mA', '7 mA'],
  'sys-loops': ['3 A', '2 A'],
  'sys-calibration': ['4', '3'],
  'negative-scale': ['4', '−3'],
  'cancel-variable': ['∅', 'All real numbers'],
  'integer-intersection': ['6', '0'],
  'factored-regions': ['(−4, 1/2)', '(−∞, −2/3) ∪ (5, ∞)'],
  'even-root': ['6', '−4'],
  'quotient-bound': ['(1, 4]', '(−∞, −4) ∪ (−2, ∞)'],
  'distance-sum': ['5', '−25'],
  'recover-radius': ['5', '−3'],
  'two-distances': ['x > 4', 'x ≤ −3'],
  'current-budget': ['33 mA', '4'],
  'decaying-signal': ['10 s', '8 s'],
  'quantizer-window': ['[0, 8)', '(6, 14]'],
  'branch-product': ['−16', '−5'],
  'equidistant': ['−2', '6.5'],
  'variable-right': ['x = 2', 'x = −1'],
  'shifted-window': ['[−7, −1]', '(4, 8)'],
  'negative-multiplier': ['x < −3 or x > 3', 'x ≤ −2 or x ≥ 2'],
  'zero-distance': ['None', 'x = 2 only'],
  'voltage-center': ['|V − 3.2| ≤ 0.4', '|G − 22| < 4'],
  'percent-error': ['3.5%', '1.25%'],
  'offset-calibration': ['4.9 V', '8.1 V'],
  'root-output': ['(−∞, 7]', '[3, ∞)'],
  'finite-image': ['8', '{2, 10}'],
  'missing-height': ['5', '−2'],
  'missing-coordinate': ['−1', '1'],
  'intercept': ['3/2', '−4'],
  'normal-line': ['y = x/3', 'y = 1 − 4x'],
  'matching-branches': ['5', '2'],
  'two-branches': ['−3', '3'],
  'branch-solutions': ['−2 and 1', 'No solution'],
  'input-map': ['8', '2'],
  'recover-shift': ['−5', '−4'],
  'output-span': ['[−10, −1]', '[−3, 7]'],
  'nested-rule': ['26', '27'],
  'nested-domain': ['(−3, 3)', '|x| > 4'],
  'inverse-parameter': ['−8', '3'],
  'two-exclusions': ['−4 and 3', '−3 and 5'],
  'missing-point': ['(3, 6/5)', '(−4, 8/5)'],
  'multiplicity': ['Hole, vertical asymptote', 'x = 5 and −1/8'],
};
const prompts = new Set(baseline.map(q => q.prompt));
const seenQuestionIds=new Set();const seenFamily=new Set();
for(const q of INDEPENDENT_ALGEBRA_QUESTIONS){
  assert.ok(!ids.has(q.id)&&!seenQuestionIds.has(q.id),`Independent question duplicates baseline or another item: ${q.id}`);
  seenQuestionIds.add(q.id);seenFamily.add(q.familyId);
  assert.equal(q.correctIndex,0);
  assert.equal(new Set(q.options.map(x=>x.toLowerCase())).size,4);
  assert.ok(q.explanation.length>=30);
  const v=q.check.values;
  switch(q.check.kind){
    case 'monic-factor':{const [a,b]=v;assert.equal(q.options[0],`x = ${a} or ${b}`);assert.equal((a+b)**2-4*a*b,(a-b)**2);break;}
    case 'root-square':{const [h,r]=v;assert.equal(q.options[0],`x = ${h-r} or ${h+r}`);break;}
    case 'nonmonic-factor':{const [a,b]=v;assert.equal(q.options[0],`x = ${a} or ${b}`);break;}
    case 'discriminant-class':{const [a,b,c]=v,d=b*b-4*a*c;assert.ok(q.options[0].includes(d>0?'two distinct real':d===0?'one repeated real':'two nonreal'));break;}
    case 'discriminant-value':{const [a,b,c]=v;assert.equal(q.options[0],String(b*b-4*a*c));break;}
    case 'repeated-coefficient':{const [a,b,c]=v;assert.equal(b*b-4*a*c,0);assert.equal(q.options[0],`c = ${c}`);break;}
    case 'radical-domain':{const [k]=v;assert.equal(q.options[0],`x ≤ ${k}`);break;}
    case 'rational-domain':{const [k]=v;assert.equal(q.options[0],`all real x except x = ${k}`);break;}
    case 'log-domain':{const [k]=v;assert.equal(q.options[0],`x > ${k}`);break;}
    case 'linear-isolate':{const [a,x,b,rhs]=v;assert.equal(a*x+b,rhs);assert.equal(q.options[0],`x = ${x}`);break;}
    case 'linear-bracket':{const [a,x,b,rhs]=v;assert.equal(a*(x+b),rhs);assert.equal(q.options[0],`x = ${x}`);break;}
    case 'linear-two-sides':{const [a,c,x,b,d]=v;assert.equal(a*x+b,c*x+d);assert.notEqual(a,c);assert.equal(q.options[0],`x = ${x}`);break;}
    case 'exponent-product':{const [m,n]=v;assert.equal(q.options[0],`x^${m+n}`);break;}
    case 'exponent-quotient':{const [m,n]=v;assert.equal(q.options[0],`x^${m-n}`);break;}
    case 'exponent-power':{const [m,n]=v;assert.equal(q.options[0],`x^${m*n}`);break;}
    case 'graph-answer-ledger': {
      const family = q.familyId.slice('ind-graph-'.length);
      const variant = Number(q.id.split('-v').at(-1));
      assert.equal(q.options[q.correctIndex], graphAnswers[family][variant - 1], q.id);
      assert(!prompts.has(q.prompt), q.id);
      prompts.add(q.prompt);
      break;
    }
    default:throw Error(`Unvalidated family ${q.id}`);
  }
  const skillId=canonicalSkillId(q.topicId,q.subskill);
  assert.ok(allSkills.some(s=>s.skillId===skillId));
}
assert.equal(INDEPENDENT_ALGEBRA_QUESTIONS.length,910);assert.equal(seenFamily.size,455);
// No live duplicates. A synthetic repeat must still count as one exposure.
const byPrompt=new Map();
for(const question of baseline){const key=question.prompt.trim().replace(/\s+/g,' ').toLowerCase();byPrompt.set(key,[...(byPrompt.get(key)??[]),question.id]);}
const duplicatePrompts=[...byPrompt.values()].filter(ids=>ids.length>1);
assert.deepEqual(duplicatePrompts,[]);
const exponentTopic=ALGEBRA_REFERENCE_CONTENT['top-laws-exponents'];
const original=exponentTopic.practiceQuestions.find(q=>q.id==='q-exp-2');
const exponents={...exponentTopic,practiceQuestions:[...exponentTopic.practiceQuestions,{...original,id:'synthetic-copy'}]};
let duplicatePractice=emptyReferencePracticeEvidence();
const repeated=exponents.practiceQuestions.filter(q=>['q-exp-2','synthetic-copy'].includes(q.id));
for(const q of repeated)duplicatePractice=recordReferencePracticeAttempt(duplicatePractice,q,true);
const stDup=getReferenceSubskillStats(exponents,duplicatePractice).find(s=>s.subskill==='Exponent and radical rules');
assert.equal(stDup.attemptedQuestions,1,'Duplicate prompt must not create multiple unique exposures');
// Shuffle grading is invariant across all independent items, including answer-order changes.
const bank=INDEPENDENT_ALGEBRA_QUESTIONS.map(q=>({questionId:q.id,topicId:q.topicId,subjectId:'subj-math-algebra',questionFamilyId:q.familyId,skillId:canonicalSkillId(q.topicId,q.subskill),options:q.options.map((text,id)=>({id:String(id),text})),correctOptionId:String(q.correctIndex)}));
for(let repeat=0;repeat<25;repeat++){
  const orders=buildOptionOrders(bank.map(q=>({...q,id:q.questionId})));
  const full=gradeResponses(bank,Object.fromEntries(bank.map(q=>[q.questionId,q.correctOptionId])),orders);
  assert.equal(full.grade.correct,bank.length);assert.equal(full.grade.scorePercent,100);
  assert.equal(new Set(full.results.map(r=>r.questionFamilyId)).size,seenFamily.size);
  for(const result of full.results)assert.deepEqual(orderedChoices(bank.find(q=>q.questionId===result.questionId).options,orders[result.questionId]).map(c=>c.id),orders[result.questionId]);
}

const questionsByTopic = new Map();
for (const item of INDEPENDENT_ALGEBRA_QUESTIONS) {
  const items = questionsByTopic.get(item.topicId) ?? [];
  items.push(item);
  questionsByTopic.set(item.topicId, items);
}
const expectedFamilies = {'top-functions':24, 'top-quadratics':18, 'top-real-numbers':18, 'top-signed-numbers':18, 'top-order-operations':18, 'top-algebraic-expressions':18, 'top-inequalities':12, 'top-absolute-value':9, 'top-simultaneous-linear':15, 'top-complex-numbers':18, 'top-matrices':18, 'top-partial-fractions':21, 'top-arithmetic-seq':12, 'top-geometric-seq':15, 'top-harmonic-seq':9, 'top-binomial-theorem':12, 'top-word-problems':15, 'top-logarithms':20, 'top-polynomial-functions':15, 'top-factoring':15, 'top-polynomial-eq':12, 'top-rational-radical-eqs':12, 'top-laws-exponents':15, 'top-alg-fractions':15, 'top-linear-eq':18};
expectedFamilies['top-ratios-proportions'] = 18;
expectedFamilies['top-scientific-notation'] = 18;
expectedFamilies['top-inverse-functions'] = 15;
expectedFamilies['top-rational-functions'] = 12;
for(const [topic,items] of questionsByTopic){
  assert.equal(countReservedFamilies(items),expectedFamilies[topic] ?? 3);
  for(let i=0;i<30;i++){
    const chosen=selectReservedQuestionIds(items,3);
    assert.equal(chosen.length,3);
    assert.equal(new Set(chosen.map(id=>items.find(q=>q.id===id).familyId)).size,3);
  }
  const chosen=selectReservedQuestionIds(items,3,()=>0.6);
  const remaining=items.filter(item=>!chosen.includes(item.id));
  assert.ok(countReservedFamilies(remaining)>=3);
  assert.equal(selectReservedQuestionIds(remaining,3,()=>0.3).length,3);
}
// One correct practice answer, including repeated attempts, never generates a strong label.
const quad=ALGEBRA_REFERENCE_CONTENT['top-quadratics'];let practice=emptyReferencePracticeEvidence();
for(let i=0;i<9;i++)practice=recordReferencePracticeAttempt(practice,quad.practiceQuestions[0],true);
const st=getReferenceSubskillStats(quad,practice).find(s=>s.subskill==='Solving quadratics');
assert.equal(st.attemptedQuestions,1);assert.equal(st.level,'Practiced once');
// Repeated questions, study, manual, and legacy records cannot count as independent families.
const skillId=canonicalSkillId('top-quadratics','Factoring');
const t=Date.parse('2026-10-01T08:00:00Z');
const record=(qid,at,mode='strict')=>({provenance:'automatic',assessmentMode:mode,assistanceUsed:false,pausedSeconds:0,selfAttested:true,questions:1,curriculumVersion:'v10.11',startedAt:new Date(at).toISOString(),itemResults:[{questionId:qid,questionFamilyId:qid.replace(/-v[12]$/,''),skillId,topicId:'top-quadratics',selectedOptionId:'0',correctOptionId:'0'}]});
let tests=[record('ind11-quadratic-monic-factor-v1',t),record('ind11-quadratic-monic-factor-v1',t+10_000),record('ind11-quadratic-square-root-v1',t+20_000),record('ind11-quadratic-nonmonic-factor-v1',t+30_000),record('ind11-quadratic-monic-factor-v2',t+60_000,'study'),{...record('ind11-quadratic-monic-factor-v2',t+60_000),provenance:'manual'}];
let evidence=getIndependentSkillEvidence(skillId,tests,new Date(t+70_000));
assert.equal(evidence.attemptedFamilyCount,3);assert.equal(evidence.status,'Developing (self-attested)');assert.equal(evidence.delayedRecheck,false);
tests.push(record('ind11-quadratic-monic-factor-v2',t+25*3600_000));
evidence=getIndependentSkillEvidence(skillId,tests,new Date(t+26*3600_000));
assert.equal(evidence.attemptedFamilyCount,3);assert.equal(evidence.status,'Consistent (self-attested)');assert.equal(evidence.delayedRecheck,true);
assert.equal(getIndependentSkillEvidence(skillId,[],new Date()).status,'Not assessed');
// One-time Absolute Value/inequalities split with immutable legacy backup.
const db=new Map();const store={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,String(v))};
const legacy={version:1,questions:{'q-abs-1':{attempts:2,correct:1,lastCorrect:false,lastAttemptAt:'2026-10-01'},'q-ineq-1':{attempts:3,correct:2,lastCorrect:true,lastAttemptAt:'2026-10-01'}},misconceptionMisses:{'ABS_INSIDE_OUTSIDE':2,'INEQ_SIGN':1}};
store.setItem('ece_reference_practice_evidence_v1:top-inequalities',JSON.stringify(legacy));
assert.equal(migrateAbsoluteValuePracticeEvidence(store),'migrated');
assert.equal(migrateAbsoluteValuePracticeEvidence(store),'already');
assert.deepEqual(JSON.parse(store.getItem('ece_reference_practice_evidence_v1:legacy-inequalities-abs-backup-v10.11')),legacy);
const moved=JSON.parse(store.getItem('ece_reference_practice_evidence_v1:top-absolute-value'));
const retained=JSON.parse(store.getItem('ece_reference_practice_evidence_v1:top-inequalities'));
assert.deepEqual(Object.keys(moved.questions),['q-abs-1']);
assert.deepEqual(Object.keys(retained.questions),['q-ineq-1']);
assert.equal(moved.misconceptionMisses.ABS_INSIDE_OUTSIDE,2);
assert.equal(retained.misconceptionMisses.INEQ_SIGN,1);
const fresh={getItem:()=>null,setItem:()=>{throw Error('Must not be called')}};
assert.equal(migrateAbsoluteValuePracticeEvidence(fresh),'not-needed');
// Coverage denominator is explicitly the app's catalog; never calculated as a PRC syllabus percentage.
assert.match(ALGEBRA_COVERAGE_CATALOG_VERSION,/v10.11/);
const ratioSkills = allSkills.filter(skill => skill.topicId === 'top-ratios-proportions');
assert.equal(ratioSkills.length, 6);
assert(ratioSkills.every(skill => skill.distinctPracticeProblems === 4 && skill.assessmentFamilyIds.length === 3));
const notationSkills = allSkills.filter(skill => skill.topicId === 'top-scientific-notation');
assert.equal(notationSkills.length, 6);
assert(notationSkills.every(skill => skill.distinctPracticeProblems === 4 && skill.assessmentFamilyIds.length === 3));
for (const [topicId, skillCount] of [['top-inverse-functions', 5], ['top-rational-functions', 4]]) {
  const topicSkills = allSkills.filter(skill => skill.topicId === topicId);
  assert.equal(topicSkills.length, skillCount);
  assert(topicSkills.every(skill => skill.distinctPracticeProblems >= 5 && skill.assessmentFamilyIds.length === 3));
  const topicQuiz = questionsByTopic.get(topicId);
  assert.equal(topicQuiz.length, skillCount * 6);
  for (const familyId of new Set(topicQuiz.map(item => item.familyId))) {
    assert.equal(topicQuiz.filter(item => item.familyId === familyId).length, 2);
  }
}
const functionSkills = allSkills.filter(skill => skill.topicId === 'top-functions');
assert.equal(functionSkills.length, 7);
for (const name of ['Function fundamentals', 'Function operations', 'Applied functions']) {
  const skill = functionSkills.find(item => item.name === name);
  assert.equal(skill?.assessmentFamilyIds.length, 3, name);
  const items = questionsByTopic.get('top-functions').filter(q => skill.assessmentFamilyIds.includes(q.familyId));
  assert.equal(items.length, 6, name);
  for (const familyId of skill.assessmentFamilyIds) {
    assert.equal(items.filter(q => q.familyId === familyId).length, 2, familyId);
  }
}
assert.equal(allSkills.filter(s=>s.assessmentFamilyIds.length>=3).length,146);
console.log(`PASS v10.11: ${all.length} topics; ${baseline.length} practice questions structurally checked; ${beforeGroups} original subskill tags -> ${afterGroups} grouped skills; ${INDEPENDENT_ALGEBRA_QUESTIONS.length} original variants in ${seenFamily.size} families checked; 25 rounds shuffle+grading; independent/duplicate/delayed evidence and conservative absolute-value migration rules.`);
console.log(`NOTE: structural/reference-bank checks do NOT constitute a human mathematics and explanation audit of all ${baseline.length} questions.`);
console.log(`COVERAGE: ${allSkills.filter(s=>s.assessmentFamilyIds.length>=3).length}/${afterGroups} grouped skills have 3+ reserved original assessment families; denominator ${ALGEBRA_COVERAGE_CATALOG_VERSION}.`);
