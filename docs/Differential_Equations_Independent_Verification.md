# Differential Equations independent verification

The original audit covered **563 published entries across 512 distinct stems**, with **561 passing answers**, **559 passing explanations**, and six review flags. The correction to DE-05 brings the explanation count to **560** for those audited entries. Across the original audit and follow-up, six findings are resolved in the current source and DE-05 is closed as unsupported.

The [per-question register](Differential_Equations_Independent_Verification_Register.csv) preserves the audited stems, revisions, and results alongside current dispositions. A choice listed for a conditional item matches under the assumption in its review note.

## Coverage

| Bank | Entries reviewed | Audited answers passed | Audited explanations passed | Original flags |
| --- | ---: | ---: | ---: | ---: |
| Practice library | 123 | 122 | 121 | 4 |
| Reserved lesson check | 324 | 324 | 323 | 1 |
| Reserved module review | 42 | 42 | 42 | 0 |
| Timed form | 20 | 20 | 20 | 0 |
| Reader checkpoint | 54 | 53 | 53 | 1 |
| **Total** | **563** | **561** | **559** | **6** |

The 509 multiple-choice entries cover the practice library, all 54 reserved lesson banks, seven reserved module reviews, and both 10-question timed forms. All 108 native practice stems, choices, keys and explanations agreed with the catalog. The library includes 15 supplemental items.

The 54 reader checkpoints include 51 repetitions of practice stems and three distinct pilot prompts. Each repeated stem counts once in the distinct-question total. Each published answer and explanation has a separate register row with its matching practice ID where applicable.

## Findings from the audited revisions

### DE-01 · Stem, answer and explanation · Moderate

de03-07-q01 · Revision 18zqa1h

For 50 L at constant volume with pure-water inflow and well-mixed solution leaving at 5 L/min, A′=−(5/50)A and the decay coefficient is 0.1 min⁻¹. The wording “pure inflow/outflow” can describe a pure-water outlet, which removes no salt. Specify pure-water inflow and well-mixed solution outflow.

### DE-02 · Stem · Low

de07-03-q01 · Revision mlg8d

The keyed 3[1−u(t−4)] gives zero at t=4 under the reader’s right-continuous convention u(0)=1. A half-height convention gives 1.5 there. Specify u(0)=1 when this practice question appears on its own.

### DE-03 · Explanation · Low

de01-05-q02 · Revision 185ctkq

Continuity of f on a neighborhood gives local existence under Peano’s theorem. The local Lipschitz condition is sufficient for uniqueness. Its failure alone leaves uniqueness undecided. For example, y′=1+√|y| with y(0)=0 is locally unique by separation even though the right-hand side is not locally Lipschitz at zero. Clarify the difference between the theorem’s guarantee and uniqueness for a particular equation.

### DE-04 · Stem · Low

de07-03-q02 · Revision jxfgs2

The keyed 2[u(t−1)−u(t−3)] gives the stated endpoint values with u(0)=1, as defined in the reader. State that convention in the standalone stem because other definitions change the values at the two switches.

### DE-05 · Explanation · Low

de01-01:highest-derivative:v2 · Revision 7ba14fae1530b58e

The original note misread the exponent as 3. The sealed stem and explanation both use the sixth power. The highest derivative has order 5. [Decision 15](Mathematics_Human_Review_Packet.md#decision-15-disposition-of-the-unsupported-exponent-finding)

### DE-06 · Stem, model answer and explanation · Moderate

de03-07-checkpoint · Revision bffb8598ccc79834

The reader checkpoint repeats the practice stem’s “pure inflow/outflow” wording. The 0.1 min⁻¹ result assumes pure water enters and well-mixed solution leaves at 5 L/min. Specify both flows in this version too.

## Follow-up verification

- **DE-01 and DE-06.** The native question and reader checkpoint both specify pure-water inflow and well-mixed outflow. The revised explanation derives 0.1 min⁻¹ from 5 L/min divided by 50 L. The separate 100 L worked example now states its own mixing assumption.
- **DE-02, DE-04, and DE-07.** Both practice pulse questions and the reader checkpoint define the right-continuous step. The checkpoint explains why the signal is already zero at t = 4.
- **DE-03.** The revised existence question states continuity on a neighborhood and explains that failure of the local Lipschitz condition leaves uniqueness undecided.
- **DE-05.** The audited reserved item matches the current source. The sixth power applies to the first derivative, and the highest derivative has order 5.
- The Cauchy–Euler reference uses |x|ᵐ on intervals separated by zero and gives ln|x| for a repeated real root. The resonance reader distinguishes a damped steady response from the growing forced response and persistent homogeneous motion in the undamped example.
- The unilateral impulse lesson uses positive impulse time throughout and states that an impulse at the origin requires an endpoint convention. The integrating-factor conditions show μ, and the Wronskian challenge explains the determinant using the given sine and cosine.
- Native practice displays a save failure and lets learners retry their original answer. First-pass practice carries across the current lesson, module, or all-module selection. Six revised questions retain their previous library revisions for saved sessions.

## Regression coverage

- `npm run validate:differential-equations` checks curriculum and reader mappings, 123 library items, 54 reserved lesson checks, seven module banks, two timed forms, delayed rechecks, preserved question revisions, and the revised explanations and conditions.
- `npm run verify:differential-equations:math` covers the three pilot lessons and independently checks negative-interval Euler solutions, resonance, the Wronskian, the tank model, the pulse endpoints, and a positive-time impulse.
- `npm run smoke:differential-equations` checks all 162 reader sections and 54 formula cards in desktop and mobile Chromium, plus save recovery, scope changes, cross-tab reading progress, strict skill checks, both timed forms, and the three challenges.

## Original verification method

- Solved stems in seven batches before opening their shuffled choices. Recorded choice matches before comparing with the stored keys and explanations. Compared checkpoint models against the independently recorded solutions. The same verifier performed the stages.
- Checked regularity and solution intervals, lost equilibrium branches, ODE residuals, initial conditions, resonance, circuit and rate units, and Laplace shift, impulse, convergence and final-value conditions. Used the reader’s right-continuous unit-step definition for the two keyed pulse answers and flagged the standalone wording.
- Ran a secondary SymPy comparison of 1,630 of the 2,036 listed choices across 416 questions and 30 reader checkpoint models. It found no equivalent correct-choice pairs among the parsed choices. Additional direct checks used ODE residuals, initial data and forward Laplace transforms of inverses. Manual review covered the complete inventory.
- The structural and scoring audit passed for all 7,735 Mathematics questions. The expanded Differential Equations and pilot validators passed, including the symbolic pilot checks. The before-and-after runtime fingerprint and all 14 source file hashes matched.

## Audit fingerprints

- Original audited content SHA-256 4372b9e50cf88d634d1377193be64b804907f46ccaa973991bc23eeefa34fcd1
- Original precomparison batch evidence SHA-256 1a14ca7a88c9e523e6c6dae712d4d5e01c08af488045868bcef15989a11ba1e1
- Original register SHA-256 4ee47ad410d2199b62de18995c3c23c7a576561809ee033fb24a9d128e8422b5
- Register with current dispositions SHA-256 adc3cf65a03a33eba6e1e20923c4121b44be61a0f48a0d7c4d8477cdb24dda73
