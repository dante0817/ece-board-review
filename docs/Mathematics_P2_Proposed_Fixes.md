# Mathematics P2 proposed fixes and verification

Reviewed all **52 P2 flags** and drafted a revision or clarification for each. Independent recomputation confirmed **one valid choice per draft for all 40 multiple-choice items** and verified **all 12 checkpoint model answers**. All **52 proposed explanations** passed. The question bank and original review queue stayed unchanged.

The [draft and decision register](Mathematics_P2_Proposed_Fixes_Register.csv) records the original flag, base revision, proposed content, independent result, and open human decisions for every item.

## Findings for review

- **DE-05.** The live stem and explanation already agree on the sixth power of y′. The reported discrepancy was not reproduced. The draft keeps the order at 5 and offers an optional clarity edit for reviewer disposition.
- **EM-04 and EM-05.** The keyed geometry and circulation integrand stand. The proposed explanations make the absolute value and boundary orientation explicit. Both items occur in the active Mathematics Form 2 and remain subject to the approved replacement workflow.
- **DE-06.** The reader checkpoint carries forward the verified P1 DE-01 clarification that pure water enters and well-mixed solution leaves. The model still gives a decay coefficient of 0.1 min⁻¹.
- **AEM-13 and AEM-14.** Each golden-section item had two equal distractors because τ² = 1−τ. The drafts replace one with half the original bracket width and retain the keyed contraction by τ.

## Open human decisions

| Decision | Flags | Scope |
| --- | --- | --- |
| P2-H01 · Scored mock revision | EM-04, EM-05 | Approve the rephrased items and corrected explanations as draft replacements for the active Form 2 revision. Preserve knowledge level and competencies 6.1 and 6.3, respectively. Obtain independent human reviewer signoff and use the established mock release workflow for a new scored revision. [Mock release workflow](Math_Mock_Release_Workflow.md) |
| P2-H02 · Disposition of the order-of-ODE flag | DE-05 | Confirm that the current stem and explanation both use exponent six, as the runtime bank and authored source show. Record the original exponent-mismatch finding as unsupported. Retain the current item or approve the optional clearer explanation on derivative order. |
| P2-H03 · Keep linked versions consistent | PS-02A, PS-02B, PS-01A, PS-01B, PS-05A, PS-05B, PS-04A, PS-04B, PS-06A, PS-06B, DE-06, ALG-04, AEM-05, AEM-01, AEM-03, DE-02 | Review the five guided/checkpoint pairs together. The DE-06 reader draft reuses the P1 DE-01 stem. Decide whether to synchronize the verified algebra mock mirror and the unflagged AEM and Differential Equations reader mirrors with the approved explanations or assumptions. [P1 draft packet](Mathematics_P1_Proposed_Fixes.md) |
| P2-H04 · Conventions and units | ALG-09, AEM-07, TRIG-01, DC-03, DC-04, DE-02, DE-04 | Confirm the positive time exponential used by the P1 phasor drafts, the separation of phase angle from time shift, and the right-continuous step convention at switching instants. Confirm metres and seconds for the acceleration checkpoint and a common distance unit per second for the speed checkpoint. |
| P2-H05 · Hypotheses and model interpretations | PS-02A, PS-02B, PS-01A, PS-01B, PS-05A, PS-05B, PS-07, PS-04A, PS-04B, PS-06A, PS-06B, PS-03, IC-02, IC-04, IC-05, IC-03, DE-03, AEM-05, AEM-01, AEM-08, AEM-03, DE-06 | Approve the stated mathematical and statistical hypotheses, including fixed Bernoulli conditions, continuation counts, paired measurements, conditional regression inference, finite-interval Riemann integrability, local ODE existence, piecewise-smooth Fourier-series convergence at a jump, and the mixed-tank outflow convention. |
| P2-H06 · Geometry and orientation | AG-05, AG-07, AG-08, SM-02, SM-03, SM-04, SM-05, SM-08, SM-09, SM-10, PG-01, EM-03, EM-04, EM-05 | Confirm the stand-alone geometry terms, measurement assumptions, and theorem orientations. Approve consistent rounding to 0.001 m³ for the two capacity drafts. |
| P2-H07 · Golden-section distractors | AEM-13, AEM-14 | Approve half the original width as the new distractor in both variants. It is distinct from the retained width, the discarded outer segment, and the expanded-width distractor. |
| P2-H08 · Shuffle-safe explanations and vector terminology | TRIG-05, ALG-07, ALG-08, TRIG-06, TRIG-PILOT-20 | Approve expression-based feedback in the three shuffled items and distinguish displacement magnitude from total path length in both vector-check variants. |

## Verification and change control

- Recomputed each result from a stem-only copy. Checked every choice or checkpoint response against the independent result and read each proposed explanation for mathematical accuracy and completeness. The same verifier drafted and checked the proposals. Human signoff remains open.
- Checked all 160 answer choices and tested all 24 choice orders for each multiple-choice draft with the repository grader. All 3,840 scoring checks passed, including 960 correct selections.
- Compared each proposed stem with the normalized 7,735-question inventory. No proposal reuses another bank item’s stem. Rechecked the live supplemental inventories for the affected checkpoint, guided, and held-out records.
- The repository structural and scoring validator passed. The canonical runtime inventory, 651 source-file hashes, and 38 existing document hashes matched before and after the work.

## Proposed questions and checkpoint responses

The blockquote in each entry records the independent verification.

### 30. PS-02A · Probability and Statistics

PS04-02-Q02 · Base revision 64241ab1727dc439 · P2-H03, P2-H05

Which setup gives the standard binomial model for the number of successes?

- **A.** A fixed number of independent success-or-failure trials, all with the same success probability.
- **B.** A series of continuous measurements with no success criterion.
- **C.** Independent trials whose success probabilities can differ by trial.
- **D.** Trials that continue until the first success.

**Key A.** A fixed number of independent success-or-failure trials, all with the same success probability.

A binomial count sums n independent Bernoulli indicators with a common success probability p. Every sequence with k successes then has probability pᵏ(1−p)ⁿ⁻ᵏ, and counting the ways to place the successes gives the binomial probability.

> With two success probabilities p₁ and p₂, the probabilities of success/failure and failure/success differ by p₁−p₂. A common p with independent Bernoulli trials gives the binomial mass after counting the placements among a fixed n.

Related publication · ps04-02-checkpoint

### 31. PS-02B · Probability and Statistics

ps04-02-checkpoint · Base revision dd6a0cbfbd7a0fb5 · P2-H03, P2-H05

What conditions on the trials give the standard binomial model for the number of successes?

**Model answer.** A fixed number of independent success-or-failure trials with the same success probability on every trial.

A binomial count sums n independent Bernoulli indicators with common success probability p. That common p makes all outcome sequences with the same number of successes equally probable.

> With two success probabilities p₁ and p₂, the probabilities of success/failure and failure/success differ by p₁−p₂. A common p with independent Bernoulli trials gives the binomial mass after counting the placements among a fixed n.

Related publication · PS04-02-Q02

### 32. IC-05 · Integral Calculus

ic03-04-checkpoint · Base revision d9c6d0f10d6e0d75 · P2-H05

Suppose f is Riemann integrable on every finite interval [1,R] and 0 ≤ f(x) ≤ 1/x³ for x ≥ 1. Does ∫₁^∞ f(x) dx converge?

**Model answer.** Yes. The improper integral converges to a value in the closed interval [0, 1/2].

The finite-cutoff integral exists by the local integrability assumption. Since f ≥ 0, the cutoff integral is nondecreasing as R increases. Comparison bounds it above by ∫₁^∞ x⁻³ dx = 1/2. A nondecreasing bounded quantity has a finite limit.

> The substitution u=1/x turns the upper comparison integral into ∫₀¹ u du = 1/2. Nonnegative locally integrable f gives nondecreasing cutoffs. The examples f=0 and f(x)=x⁻³ attain 0 and 1/2, respectively.

### 33. DE-06 · Differential Equations

de03-07-checkpoint · Base revision bffb8598ccc79834 · P2-H03, P2-H05

Matches the P1 DE-01 proposed stem and retains the 0.1 min⁻¹ result.

A perfectly mixed tank contains 50 L of liquid. Pure water flows in at 5 L/min, and well-mixed solution flows out at 5 L/min, so the volume stays constant. If the salt amount A(t) satisfies dA/dt = −kA, what is k?

**Model answer.** k = 0.1 min⁻¹.

Pure water brings in no salt. The mixed solution contains A/50 units of salt per litre, so outflow removes 5(A/50) units of salt per minute. Therefore dA/dt = −(5/50)A and k = 0.1 min⁻¹.

> Outflow removes 1/10 of the mixed tank volume per minute. With zero input of salt, dA/dt=−A/10.

Related publication · de03-07-q01

### 34. PS-01A · Probability and Statistics

PS02-01-Q02 · Base revision 45d97c6fd6e55d39 · P2-H03, P2-H05

When can the total number of outcomes be found by multiplying fixed counts for successive stages?

- **A.** When each stage has its stated number of choices for every admissible partial outcome from earlier stages.
- **B.** Only when the outcomes of the stages are mutually exclusive.
- **C.** Only when the choices are made from continuous data.
- **D.** Only when the same object is used at every stage.

**Key A.** When each stage has its stated number of choices for every admissible partial outcome from earlier stages.

If every partial outcome reaching stage j has exactly nⱼ extensions, there are n₁n₂⋯nₖ complete sequences. If continuation counts vary, count extensions along each branch and add the disjoint branch totals. This is a statement about available choices.

> Two first-stage choices with three continuations each give six outcomes. If one has only one continuation, the total is 3+1=4. The uniform-continuation requirement is what justifies multiplication of fixed stage counts.

Related publication · ps02-01-checkpoint

### 35. PS-01B · Probability and Statistics

ps02-01-checkpoint · Base revision 0f24d0bfdcd16da3 · P2-H03, P2-H05

What condition guarantees that multiplying the stated stage counts gives the total number of admissible choice sequences?

**Model answer.** When each stage has the stated number of choices for every admissible partial outcome that reaches it.

The next-stage total is the sum of the continuation counts over all admissible partial outcomes. If every partial outcome has nⱼ continuations at stage j, the total is nⱼ times the previous total. Applying this at each stage gives the product of the stated stage counts. If the counts vary, add the totals of the disjoint branches, multiplying within cases that have fixed continuation counts.

> Two branches with three continuations each give 2×3 = 6 paths. Two branches with one and three continuations give 1+3 = 4 paths, which happens to equal 2×2. Uniform counts guarantee the product formula, and summing the disjoint branch counts works in both cases.

Related publication · PS02-01-Q02

### 36. PS-05A · Probability and Statistics

PS07-01-Q02 · Base revision b2a2501ac72b297b · P2-H03, P2-H05

What does a Pearson sample correlation r close to zero primarily indicate?

- **A.** Little or no linear association in the sample.
- **B.** No relationship of any kind in the population.
- **C.** A perfect negative linear association.
- **D.** A causal effect of one variable on the other.

**Key A.** Little or no linear association in the sample.

Pearson r measures sample linear association. A value near zero may be nonzero, and even an exact zero can coexist with a nonlinear pattern. The sample coefficient alone cannot establish the population correlation or causation.

> The defined Pearson coefficient standardizes sample covariance. The symmetric samples x=−2,−1,0,1,2 and y=x² give zero covariance with positive variances, despite exact nonlinear dependence.

Related publication · ps07-01-checkpoint

### 37. PS-05B · Probability and Statistics

ps07-01-checkpoint · Base revision 4f6632f5df328c25 · P2-H03, P2-H05

How should a Pearson sample correlation r near zero be interpreted?

**Model answer.** It indicates little or no sample linear association. A nonlinear relationship can still be present.

The coefficient summarizes how strongly the paired data follow a linear pattern. For symmetric x values and y = x², positive and negative contributions to the covariance can cancel even though y depends on x.

> The defined Pearson coefficient standardizes sample covariance. The symmetric samples x=−2,−1,0,1,2 and y=x² give zero covariance with positive variances, despite exact nonlinear dependence.

Related publication · PS07-01-Q02

### 38. PS-07 · Probability and Statistics

ps06-08-checkpoint · Base revision 27ce2f315b45a829 · P2-H05

Why pair measurements taken before and after calibration on the same instruments?

**Model answer.** Each before reading is matched with the after reading from the same instrument so that the change is measured within that instrument.

Compute one difference, after minus before, for each instrument. A shared additive instrument baseline cancels in that difference. The pairing follows instrument identity, regardless of the measurement-error correlation.

> For a shared instrument offset B, the difference (B+after)−(B+before) removes B. This follows from pairing by instrument identity and does not imply a relationship between the before and after measurement errors.

### 39. DC-03 · Differential Calculus

dc03-05-checkpoint · Base revision d7bfbecf9a8c3019 · P2-H04

An object's position is s(t) = 5t² metres, where t is the numerical time in seconds. What is its acceleration?

**Model answer.** 10 m/s².

Differentiate position with respect to time to get v(t) = 10t m/s. Differentiating again gives the constant acceleration 10 m/s².

> Two time derivatives yield 10. Metres divided by seconds squared follow from the units specified in the revised stem.

### 40. DC-04 · Differential Calculus

dc04-07-checkpoint · Base revision bfc82fe029fef650 · P2-H04

A moving point has coordinates x = 5t and y = 12t in the same distance unit, where t is measured in seconds. What is its speed?

**Model answer.** 13 distance units per second.

The velocity components are 5 and 12 distance units per second. Their vector magnitude is √(5²+12²) = √169 = 13 distance units per second.

> The displacement over an interval Δt has magnitude 13|Δt|, so the speed is 13 in distance units per second.

### 41. AEM-05 · Advanced Engineering Mathematics

aem06-04-q01 · Base revision qpbg9w · P2-H03, P2-H05

What is the one-panel trapezoidal approximation to ∫₀¹ x dx?

- **A.** $1$
- **B.** $1/4$
- **C.** $2$
- **D.** $1/2$

**Key D.** $1/2$

The panel has width 1 and endpoint heights 0 and 1, so its estimate is (1/2)(0+1) = 1/2. The trapezoidal rule is exact for a linear integrand. More generally, if f has a continuous second derivative, the absolute one-panel error is bounded by (b−a)³ max|f″|/12, so it depends on both panel width and curvature.

> The endpoint chord coincides with f(x)=x, so the panel area is the exact integral 1/2. For a quadratic perturbation εx² on [0,1], T−I=ε/6, consistent with the curvature bound max|f″|/12.

Related publication · aem06-04-checkpoint

### 42. AG-05 · Analytic Geometry

AG-Q104-02 · Base revision 1a1v0sw · P2-H06

Which equation describes an elliptic paraboloid opening upward?

- **A.** x²+y²+z²=1
- **B.** z=x²+y²
- **C.** x²−y²=1
- **D.** z²=x²+y²

**Key B.** z=x²+y²

The equation z = x²+y² describes the entire surface, with vertex at (0,0,0) and opening toward positive z. Its horizontal trace at z = c > 0 is a circle x²+y² = c of radius √c. The radius increases with height.

> Horizontal traces for this surface are circles of radius √c at height c>0, the origin at c=0, and empty at c<0. A sphere, a cylinder, and a double cone do not have that trace pattern.

### 43. ALG-04 · Algebra

reference:top-polynomial-functions:q-pfun-3 · Base revision 18w4j4z · P2-H03

After dividing x³−6x²+11x−6 by x−1, the quotient is:

- **A.** x²−5x+6
- **B.** x²−7x+18
- **C.** x²−6x+11
- **D.** x²+5x+6

**Key A.** x²−5x+6

The divisor is x−1, so use 1 as the synthetic number. On coefficients 1, −6, 11, −6, synthetic division gives quotient coefficients 1, −5, 6 and remainder 0. Thus the quotient is x²−5x+6.

> Multiplying the candidate quotient by x−1 reproduces the dividend with no remainder. The number 1 is the zero of that divisor and is the entry used in synthetic division.

Related publication · ref-assess-q-pfun-3

### 44. TRIG-05 · Trigonometry

reserved-trig-basic-identities-quotient-identities-check-quotient-axis-exclusion-1 · Base revision daa5214c41275017 · P2-H08

At θ = 3π, which of the listed expressions is undefined?

- **A.** cos θ/sin θ
- **B.** sin θ/cos θ
- **C.** cos θ/cos θ
- **D.** sin θ times cos θ

**Key A.** cos θ/sin θ

At θ = 3π, sin θ = 0 and cos θ = −1. The expression cos θ/sin θ divides by zero. The other two quotients have denominator −1, and the product is defined.

> At 3π the evaluated numerators and denominators give −1/0, 0/(−1), (−1)/(−1), and the product 0. Only the first listed expression is undefined.

### 45. ALG-07 · Algebra

ind-graph-ordop-recognize-a-swap-v1 · Base revision 083dbb3ccacab746 · P2-H08

Which equation uses commutativity to swap the factors of 7q?

- **A.** 7q=q·7
- **B.** 7q=7+q
- **C.** 7q=7(q+1)
- **D.** 7q=(7q)·1

**Key A.** 7q=q·7

The equation 7q = q·7 interchanges the two factors while leaving the product unchanged. That uses commutativity. The equation 7q = (7q)·1 instead uses the multiplicative identity.

> The factor sequence (7,q) is reversed only in q·7. Multiplication by 1 is an identity and does not perform that swap.

### 46. ALG-08 · Algebra

ind-graph-ordop-recognize-regrouping-v1 · Base revision de585a5dc4c30f5a · P2-H08

Which equation changes only the grouping in (2·3)·5?

- **A.** (2·3)·5=2·(3·5)
- **B.** (2·3)·5=2·(5·3)
- **C.** (2·3)·5=(3·2)·5
- **D.** (2·3)·5=5·(2·3)

**Key A.** (2·3)·5=2·(3·5)

The expression 2·(3·5) changes the grouping while keeping the factor order 2, 3, 5. That is associativity. The other expressions change the order of at least two factors.

> Read the factor order before comparing values. All four products equal 30, but only 2·(3·5) retains the ordered factors 2,3,5 and changes the parentheses.

### 47. SM-04 · Solid Mensuration

SMP-050-C1 · Base revision 184y62m · P2-H06

A right regular square pyramid has base perimeter 24 m and a common triangular-face slant height of 5 m. Find lateral area (exclude base).

- **A.** 120 m²
- **B.** 60 m²
- **C.** 30 m²
- **D.** 96 m²

**Key B.** 60 m²

The lateral faces are triangles with base lengths that sum to 24 m. Each face has perpendicular altitude 5 m measured in its own plane. Summing their areas gives (1/2)(24)(5) = 60 m². The common-altitude formula needs the same perpendicular face altitude on each edge.

> Four triangular faces each have area (1/2)(6)(5), totaling 60 m². The right regular geometry is feasible since the face altitude exceeds the base apothem. The area formula uses the common perpendicular face altitude.

### 48. SM-05 · Solid Mensuration

SMP-050-C2 · Base revision 5edayi · P2-H06

A right regular square pyramid has base perimeter 32 m and a common triangular-face slant height of 5 m. Find lateral area (exclude base).

- **A.** 80 m²
- **B.** 160 m²
- **C.** 40 m²
- **D.** 144 m²

**Key A.** 80 m²

Each lateral triangle has perpendicular face altitude 5 m, and their base edges total 32 m. The sum of the face areas is therefore (1/2)(32)(5) = 80 m². This calculation uses the common face altitude and excludes the base.

> Four triangular faces each have area (1/2)(8)(5), totaling 80 m². The right regular geometry is feasible since the face altitude exceeds the base apothem. The area formula uses the common perpendicular face altitude.

### 49. DE-03 · Differential Equations

de01-05-q02 · Base revision 185ctkq · P2-H05

In the initial-value problem y′ = f(x,y), y(x₀) = y₀, suppose f is continuous on a neighborhood of (x₀,y₀) but fails the local Lipschitz-in-y hypothesis there. What follows from those facts alone?

- **A.** A unique solution is always guaranteed.
- **B.** Every solution is global.
- **C.** At least one local solution exists. These assumptions alone do not determine uniqueness.
- **D.** No solution exists.

**Key C.** At least one local solution exists. These assumptions alone do not determine uniqueness.

Peano’s existence theorem gives at least one local solution under continuity near the initial point. A local Lipschitz condition in y is sufficient for the usual uniqueness guarantee. Its failure leaves uniqueness undecided for a particular equation.

> Continuity near the initial point gives local existence by Peano. For y′=√|y| at y(0)=0, zero and a branch that starts t²/4 at t=0 are both solutions. For y′=1+√|y|, separation instead yields a strictly increasing time-versus-state map and local uniqueness. Both right-hand sides fail local Lipschitz in y at zero.

### 50. DE-05 · Differential Equations

de01-01:highest-derivative:v2 · Base revision 7ba14fae1530b58e · P2-H02

The live question and explanation both show the sixth power. This draft is an optional clarity edit; the reported mismatch was not reproduced.

What is the order of d^5y/dx^5 + (y′)⁶ = x²?

- **A.** 5
- **B.** 1
- **C.** 6
- **D.** 11

**Key A.** 5

The term d⁵y/dx⁵ is a fifth derivative, so the equation has order 5. The exponent 6 in (y′)⁶ is a power applied to a first derivative.

> The explicitly listed derivative orders are 5 and 1. The sixth power on y′ applies to the value of the first derivative.

### 51. TRIG-06 · Trigonometry

reserved-trig-vectors-scalars-and-vectors-check-identify-displacement-vector-2 · Base revision 138bc4a9be76eae1 · P2-H08

Which report specifies both magnitude and direction for a 5-meter displacement?

- **A.** 5 meters south
- **B.** 5 meters
- **C.** 25 square meters
- **D.** 5 seconds

**Key A.** 5 meters south

A displacement is a vector with magnitude and direction, so 5 meters south specifies both. For example, moving 7 meters south and then 2 meters north gives a displacement of 5 meters south and a total path length of 9 meters.

> With south positive, the sample route has net displacement 7−2=5 m and total distance 7+2=9 m. A displacement report gives both signed direction and magnitude.

### 52. TRIG-PILOT-20 · Trigonometry

reserved-trig-vectors-scalars-and-vectors-check-identify-displacement-vector-1 · Base revision 5b63c6b767282694 · P2-H08

Which report specifies both magnitude and direction for a 3-meter displacement?

- **A.** 3 meters south
- **B.** 3 meters
- **C.** 9 square meters
- **D.** 3 seconds

**Key A.** 3 meters south

The phrase 3 meters south gives the displacement magnitude and its direction. A path 5 meters south followed by 2 meters north has this displacement, with a total path length of 7 meters.

> With south positive, the sample route has net displacement 5−2=3 m and total distance 5+2=7 m. A displacement report gives both signed direction and magnitude.

### 53. EM-04 · Electromagnetics

math-mock-holdout-b-076 · Base revision math-held-out-form-2-v2 · P2-H01, P2-H06

Let a, b, and c be three noncoplanar vectors with a common tail. What geometric quantity does |a·(b×c)| represent?

- **A.** The volume of the parallelepiped formed by the three vectors.
- **B.** The length of the sum of a, b and c.
- **C.** The signed height along a regardless of base size.
- **D.** The area of the triangle spanned by b and c.

**Key A.** The volume of the parallelepiped formed by the three vectors.

The magnitude of b×c is the area of the base parallelogram. The dot product with a multiplies that area by the signed perpendicular height. Taking the absolute value makes the height contribution nonnegative, giving the volume of the parallelepiped.

> With a=(1,2,−4), b=(2,0,0), and c=(1,3,0), the base area is 6 and the perpendicular height is 4. The signed determinant is −24 and the volume is 24. Swapping b and c makes the determinant +24 and preserves its magnitude.

### 54. EM-05 · Electromagnetics

math-mock-holdout-b-082 · Base revision math-held-out-form-2-v2 · P2-H01, P2-H06

Let C be the complete boundary of a planar region D, oriented so that D lies to the left during traversal. In Green’s circulation theorem, which integrand over D gives the boundary integral ∮C (P dx + Q dy)?

- **A.** ∂Q/∂x−∂P/∂y
- **B.** P+Q
- **C.** ∂P/∂y−∂Q/∂x
- **D.** ∂P/∂x+∂Q/∂y

**Key A.** ∂Q/∂x−∂P/∂y

Green’s circulation theorem gives ∮C (P dx + Q dy) = ∬D (∂Q/∂x − ∂P/∂y) dA. Keeping the region on the left makes the outer boundary counterclockwise and the boundary of each hole clockwise.

> On the annulus 1≤r≤2, use P=−y/2 and Q=x/2. The outer counterclockwise circulation is 4π, and the inner clockwise contribution is −π. Their sum 3π agrees with integrating ∂Q/∂x−∂P/∂y=1 over the annulus.

### 55. IC-02 · Integral Calculus

ic03-q047 · Base revision 84gvj5 · P2-H05

∫_1^∞ x^(−p) dx converges when:

- **A.** p>1
- **B.** p<1
- **C.** p=1 only
- **D.** p≥0

**Key A.** p>1

For p ≠ 1, the integral from 1 to R equals (R^(1−p)−1)/(1−p). As R tends to infinity this approaches 1/(p−1) for p > 1 and grows without bound for p < 1. At p = 1 the cutoff integral is ln R, which also grows without bound. Thus convergence holds exactly when p > 1.

> The p≠1 cutoff antiderivative gives a finite upper limit exactly when 1−p<0. The p=1 case is logarithmic and diverges.

### 56. IC-04 · Integral Calculus

ic03-01-checkpoint · Base revision 0a239020027f9a77 · P2-H05

Evaluate integral from 1 to infinity of 1/x³ dx.

**Model answer.** 1/2.

An antiderivative of x⁻³ is −1/(2x²). Evaluating it between 1 and R gives 1/2 − 1/(2R²). The second term vanishes as R tends to infinity, so the improper integral is 1/2.

> Differentiate −1/(2x²) to confirm x⁻³, evaluate at 1 and R, then let R tend to infinity.

### 57. PS-04A · Probability and Statistics

PS04-04-Q02 · Base revision 9f28a413b053f4f7 · P2-H03, P2-H05

An observation has z-score −1. Where is it relative to the mean?

- **A.** One standard deviation below the mean
- **B.** One standard deviation above the mean
- **C.** At the median only if skewed
- **D.** One variance above the mean

**Key A.** One standard deviation below the mean

Using z = (x−μ)/σ with σ > 0, the value −1 gives x−μ = −σ. The negative sign puts the observation below the mean, and the magnitude 1 makes the difference exactly one standard deviation.

> Inverting the standardization with positive σ gives x=μ−σ. This independently recovers both the direction and distance.

Related publication · ps04-04-checkpoint

### 58. PS-04B · Probability and Statistics

ps04-04-checkpoint · Base revision 7c8de1a2e79fd122 · P2-H03, P2-H05

How far from the mean, and in which direction, is an observation with z-score −1?

**Model answer.** One standard deviation below the mean.

The relationship x−μ = zσ gives x−μ = −σ when z = −1. Thus the difference is one standard deviation in the negative direction.

> Inverting the standardization with positive σ gives x=μ−σ. This independently recovers both the direction and distance.

Related publication · PS04-04-Q02

### 59. AEM-01 · Advanced Engineering Mathematics

aem02-01-q01 · Base revision kp2ldt · P2-H03, P2-H05

Does $1+2+4+\cdots$ converge?

- **A.** $0$
- **B.** It diverges
- **C.** $2$
- **D.** $1$

**Key B.** It diverges

The terms 1, 2, 4, … form a geometric sequence with ratio 2. The terms grow without bound, so the necessary zero-term limit fails. The partial sums 2ⁿ−1 also grow without bound. Terms tending to zero are necessary for convergence. The divergent harmonic series shows why that condition alone is insufficient.

> The first n terms add to 2ⁿ−1, which tends to infinity. The terms grow, so they also fail the necessary zero-term limit.

Related publication · aem02-01-checkpoint

### 60. AEM-08 · Advanced Engineering Mathematics

aem02-01-q02 · Base revision jh68v5 · P2-H05

Find the infinite sum $\sum_{n=1}^{\infty}3(1/4)^n$.

- **A.** $3$
- **B.** $4$
- **C.** $3/4$
- **D.** $1$

**Key D.** $1$

The first term is 3/4 and the common ratio is 1/4. Its absolute value is less than 1, so the series converges. The geometric-series formula gives (3/4)/(1−1/4) = 1. Terms tending to zero are a necessary condition for any series to converge, and the divergent harmonic series satisfies that condition.

> The identity 3·4⁻ⁿ = 4^(1−n) − 4⁻ⁿ telescopes to partial sums 1 − 4⁻ⁿ, with limit 1. Consecutive partial sums give the necessary term limit. The harmonic series diverges since each dyadic block adds at least 1/2.

### 61. PS-06A · Probability and Statistics

PS07-04-Q02 · Base revision 2cd89edc363e01e8 · P2-H03, P2-H05

In an observational linear regression, a valid test rejects the null hypothesis that the population slope is zero. Which conclusion is justified?

- **A.** The predictor necessarily causes response change
- **B.** The data show evidence of association under model assumptions
- **C.** Every future value is predicted exactly
- **D.** There is no confounding

**Key B.** The data show evidence of association under model assumptions

Rejection gives evidence of a nonzero population slope under the regression and test assumptions. That supports an association in the specified model. Establishing a causal effect would require additional design or identification assumptions.

> The null tests zero population slope. Rejection is evidence against that null under the statistical assumptions. The observational design alone leaves causal effects and confounding unresolved.

Related publication · ps07-04-checkpoint

### 62. PS-06B · Probability and Statistics

ps07-04-checkpoint · Base revision abae6792c11f4632 · P2-H03, P2-H05

What does a statistically significant test of a zero slope justify in an observational linear regression?

**Model answer.** Evidence of association in the specified regression model, under its test assumptions.

Rejecting the zero-slope null gives evidence of a nonzero population slope under the fitted model and its assumptions. Causal interpretation requires additional design or identification assumptions.

> The null tests zero population slope. Rejection is evidence against that null under the statistical assumptions. The observational design alone leaves causal effects and confounding unresolved.

Related publication · PS07-04-Q02

### 63. PG-01 · Plane Geometry

PG-Q008-02 · Base revision ad00l · P2-H06

Two triangles have two equal sides and a nonincluded equal angle. Does this always prove congruence?

- **A.** Yes, by SAS
- **B.** No. SSA can be ambiguous.
- **C.** Yes, by AAA
- **D.** Yes, by a parallel-line theorem

**Key B.** No. SSA can be ambiguous.

Two sides and a nonincluded angle give SSA, which can admit two noncongruent triangles. For A = 30°, a = 5 opposite A, and b = 8, the sine law gives sin B = 0.8. Both B ≈ 53.13° and B ≈ 126.87° leave a positive third angle. Therefore SSA does not always establish congruence.

> With a=5, b=8, A=30°, sin B=4/5. Both B≈53.13° and its supplement ≈126.87° are below 150°, so each gives a positive third angle and the two triangles are not congruent.

### 64. TRIG-01 · Trigonometry

TRI48-134-001 · Base revision z5onjw · P2-H04

Relative to sin(ωt), how is sin(ωt+π/3) shifted in phase when ω>0 is in radians per second?

- **A.** leads by 60°
- **B.** lags by 60°
- **C.** leads by 30°
- **D.** lags by 120°

**Key A.** leads by 60°

The phase lead is +π/3 radians, or +60°. Writing sin(ωt+π/3) as sin(ω(t+π/(3ω))) shows a time advance of π/(3ω) seconds. Degrees describe the phase angle, and seconds describe the time advance.

> Replacing t by t+π/(3ω) reproduces the shifted waveform. The phase advance is π/3 rad=60° and the physical time advance is π/(3ω) s.

### 65. ALG-09 · Algebra

cx-ac-check · Base revision 26a6e74b9495e786 · P2-H04

At positive angular frequency, take V = 4∠0° V RMS and Z = 2∠−90° Ω. With the exp(+jωt) phasor convention, what is the current phasor and how does its time phase compare with the voltage?

**Model answer.** I = 2∠90° A RMS. The current leads the voltage by 90°.

Using I = V/Z, divide the magnitudes to obtain 2 A RMS and subtract the impedance phase from the voltage phase to obtain +90°. Under exp(+jωt), that positive relative angle means the current leads the voltage by 90°.

> Writing the replacement impedance as −2j Ω gives 4/(−2j)=2j A RMS. Multiplying it back by −2j gives 4 V. In the positive-time-exponential convention the current leads by a quarter period.

### 66. AEM-07 · Advanced Engineering Mathematics

aem01-06-q02 · Base revision cjrrqy · P2-H04

A $10\angle0^\circ$ V RMS supply feeds an impedance $Z=4-3i\ \Omega$. Use the exp(+iωt) phasor convention. What is the resulting current phasor?

- **A.** $2\angle36.87^\circ\ \mathrm{A}$
- **B.** $2\angle-36.87^\circ\ \mathrm{A}$
- **C.** $5\angle36.87^\circ\ \mathrm{A}$
- **D.** $2\angle53.13^\circ\ \mathrm{A}$

**Key A.** $2\angle36.87^\circ\ \mathrm{A}$

The current is I = V/Z = 10(4+3i)/25 = 1.6+1.2i A RMS. Its magnitude is 2 A RMS and its principal phase is arctan(1.2/1.6) ≈ +36.87°. With exp(+iωt), this positive current-minus-voltage phase means the current leads.

> The quotient is 8/5+6i/5. Its magnitude is 2 and its principal angle rounds to +36.87°, consistent with a time lead under exp(+iωt).

### 67. SM-10 · Solid Mensuration

geometry-timed-solid-mensuration-circumscribed-sphere-cube-edge · Base revision a5c372348cacef95 · P2-H06

A cube has face diagonal 14√2. Find the radius of a sphere passing through all its vertices.

- **A.** 7√3
- **B.** 14√3
- **C.** 7√2
- **D.** 14

**Key A.** 7√3

If the cube edge is a, its face diagonal is a√2. Thus a = 14. The sphere is centered at the cube center, and its diameter equals the body diagonal 14√3. Halving the diameter gives the radius 7√3.

> The face diagonal fixes the edge at 14, so a vertex has offsets (±7,±7,±7) from the center. The distance is √147=7√3.

### 68. SM-08 · Solid Mensuration

GEO-061:cap-base-radius-squared:v1 · Base revision b4771cbc05481a54 · P2-H06

A sphere of radius 22 is cut to make a cap of height 11. Find the squared radius of its base.

- **A.** 363
- **B.** 121
- **C.** 242
- **D.** 484

**Key A.** 363

The plane of the cap is 22−11 = 11 units from the sphere’s center. In an axial cross-section, the square of the circular base radius is r² = 22²−11² = 363 square units.

> The section plane lies 11 units from the center. Using the meridian right triangle gives r²=22²−11²=363.

### 69. SM-09 · Solid Mensuration

GEO-061:cap-base-radius-squared:v2 · Base revision 28ee591a6753d2ec · P2-H06

A sphere of radius 26 is cut to make a cap of height 13. Find the squared radius of its base.

- **A.** 507
- **B.** 169
- **C.** 338
- **D.** 676

**Key A.** 507

The plane of the cap is 26−13 = 13 units from the sphere’s center. In an axial cross-section, the square of the circular base radius is r² = 26²−13² = 507 square units.

> The section plane lies 13 units from the center. Using the meridian right triangle gives r²=26²−13²=507.

### 70. AEM-03 · Advanced Engineering Mathematics

aem03-04-q01 · Base revision gt0cbm · P2-H03, P2-H05

A periodic function is piecewise smooth and has one-sided limits 2 and 6 at a jump. What value does its Fourier series converge to at that jump?

- **A.** $2$
- **B.** $6$
- **C.** $8$
- **D.** $4$

**Key D.** $4$

Under the piecewise-smooth convergence hypotheses, the Fourier series at a jump converges to the average of the two one-sided limits, (2+6)/2 = 4. This is the limit of the partial sums at the jump.

> The Dirichlet–Jordan jump rule applies to the stated piecewise-smooth periodic function. The limit is the half-sum of the two one-sided limits, 4.

Related publication · aem03-04-checkpoint

### 71. AG-07 · Analytic Geometry

GEO-092:ellipse-eccentricity:v1 · Base revision 68f42687b65de1fa · P2-H06

An ellipse has major semiaxis a = 55 and a distance of 33 from its center to either focus. What is its eccentricity?

- **A.** 3/5
- **B.** 5/3
- **C.** 2/5
- **D.** 4/5

**Key A.** 3/5

Eccentricity is c/a, with c the center-to-focus distance. Here e = 33/55 = 3/5.

> The stated 33 is c, the distance from center to focus. Divide by the major semiaxis 55 to obtain 3/5.

### 72. AG-08 · Analytic Geometry

GEO-094:parabolic-classification:v2 · Base revision 8c09965bb79a6c5f · P2-H06

For the conic x²−9 = 0 in the xy-plane, the conic discriminant B²−4AC is zero. What is its real locus?

- **A.** A pair of parallel lines
- **B.** A parabola
- **C.** A single point
- **D.** An ellipse

**Key A.** A pair of parallel lines

In the general conic form, A = 1 and B = C = 0, so B²−4AC = 0. Factoring x²−9 gives (x−3)(x+3) = 0. Since y is unrestricted, the locus is the pair of vertical parallel lines x = 3 and x = −3.

> For A=1 and B=C=0, the conic discriminant is zero. The equation gives x=−3 or x=3 independently of y. The univariate discriminant in x would instead be 36.

### 73. EM-03 · Electromagnetics

shared-math-a-08 · Base revision 1cg0689 · P2-H06

An oriented loop C is the boundary of two compact, smooth, orientable surfaces. The field F is continuously differentiable on a neighborhood of the first surface and has a singularity on the second. Which surface and orientation justify applying Stokes’ theorem to ∮C F·dr?

- **A.** Either surface is usable because the loop is the same.
- **B.** Use only the second surface because the singularity captures all circulation.
- **C.** Use the first surface with its normal oriented by the loop.
- **D.** Use the first surface with either normal because the loop is closed.

**Key C.** Use the first surface with its normal oriented by the loop.

The first surface is compact, smooth, and orientable, and F is continuously differentiable on a neighborhood of it. Choose its normal by the right-hand rule so that its induced boundary orientation matches C. The singularity on the second surface prevents direct application of Stokes’ theorem there.

> A compact upper unit hemisphere and the equatorial disk have the same boundary. For the rotational field (−y/2,x/2,0) plus the gradient of 1/r, the disk contains the singularity and the hemisphere lies in the smooth region. With the outward hemisphere normal, both the curl flux and counterclockwise rim circulation equal π. Reversing the normal changes the flux to −π.

### 74. AEM-13 · Advanced Engineering Mathematics

aem07-02:golden-retained-width:v1 · Base revision 5cce2ad7a3c94012 · P2-H07

In golden-section search let τ = (√5−1)/2. A bracket has width 3. What is its retained width after one standard update that discards one outer segment?

- **A.** 3τ
- **B.** 3(1 − τ)
- **C.** 3/2
- **D.** 3/τ

**Key A.** 3τ

The two interior points are at fractions 1−τ and τ of the bracket. Discarding either outer segment of fraction 1−τ leaves a retained fraction τ, so the new width is 3τ.

> An outer segment has length (1−τ)3. Subtracting that length from the original width gives 3τ. The half-width distractor is different from τ² times the width and from every other choice.

### 75. AEM-14 · Advanced Engineering Mathematics

aem07-02:golden-retained-width:v2 · Base revision 09f38df95c6139ae · P2-H07

In golden-section search let τ = (√5−1)/2. A bracket has width 5. What is its retained width after one standard update that discards one outer segment?

- **A.** 5τ
- **B.** 5(1 − τ)
- **C.** 5/2
- **D.** 5/τ

**Key A.** 5τ

The two interior points are at fractions 1−τ and τ of the bracket. Discarding either outer segment of fraction 1−τ leaves a retained fraction τ, so the new width is 5τ.

> An outer segment has length (1−τ)5. Subtracting that length from the original width gives 5τ. The half-width distractor is different from τ² times the width and from every other choice.

### 76. IC-03 · Integral Calculus

ic03-04:divergent-lower-bound:v1 · Base revision 0ff7b752240b16e9 · P2-H05

Suppose f is Riemann integrable on each finite interval [1,R] and f(x) ≥ 2/x for x ≥ 1. What follows about ∫₁^∞ f(x) dx?

- **A.** It diverges to +∞.
- **B.** It converges.
- **C.** Its value must be 2.
- **D.** The comparison gives no information.

**Key A.** It diverges to +∞.

For every R > 1 the finite-cutoff integral exists and is at least ∫₁ᴿ 2/x dx = 2 ln R. This lower bound tends to +∞, so the improper integral diverges to +∞.

> The finite-cutoff lower bound is 2ln R, which tends to +∞. The integrability premise makes the cutoff integrals of f well-defined.

### 77. PS-03 · Probability and Statistics

PS04-03-Q01 · Base revision 5e1bd71da4f84ca6 · P2-H05

The number X of defects per board is Poisson with mean λ = 2. What is P(X = 0), rounded to four decimal places?

- **A.** 0.1353
- **B.** 0.2707
- **C.** 0.5
- **D.** 0.8647

**Key A.** 0.1353

For a Poisson random variable, P(X=k) = e^(−λ)λᵏ/k!. At k = 0 and λ = 2 this is e^(−2) ≈ 0.1353.

> The zero-count probability in a Poisson model is e^(−λ), so e⁻² rounds to 0.1353.

### 78. SM-02 · Solid Mensuration

SMP-047-C1 · Base revision 1fmv1x5 · P2-H06

A right circular cylindrical storage vessel has internal radius 2.5 m and perpendicular internal height 12 m. What is its full capacity to the nearest 0.001 m³?

- **A.** 94.248 m³
- **B.** 188.496 m³
- **C.** 235.619 m³
- **D.** 75.000 m³

**Key C.** 235.619 m³

The perpendicular height is 12 m and each circular section has area π(2.5 m)². Multiplying gives 75π m³, or 235.619 m³ to the nearest 0.001 m³.

> Integrate the constant section area πr² along the perpendicular internal height. The exact volume is 75*pi m³ and rounds to 235.619 m³.

### 79. SM-03 · Solid Mensuration

SMP-047-C2 · Base revision 1wft2m3 · P2-H06

A right circular cylindrical storage vessel has internal radius 3.5 m and perpendicular internal height 10 m. What is its full capacity to the nearest 0.001 m³?

- **A.** 109.956 m³
- **B.** 384.845 m³
- **C.** 219.911 m³
- **D.** 96.211 m³

**Key B.** 384.845 m³

The perpendicular height is 10 m and each circular section has area π(3.5 m)². Multiplying gives 122.5π m³, or 384.845 m³ to the nearest 0.001 m³.

> Integrate the constant section area πr² along the perpendicular internal height. The exact volume is 245*pi/2 m³ and rounds to 384.845 m³.

### 80. DE-02 · Differential Equations

de07-03-q01 · Base revision mlg8d · P2-H03, P2-H04

For t ≥ 0, express the signal that is 3 for 0 ≤ t < 4 and 0 for t ≥ 4. Use the Heaviside step u(s) = 0 for s < 0 and u(s) = 1 for s ≥ 0.

- **A.** $3u(t-4)$
- **B.** $3[1+u(t-4)]$
- **C.** $3[1-u(t-4)]$
- **D.** $u(t-3)-4$

**Key C.** $3[1-u(t-4)]$

For 0 ≤ t < 4, u(t−4)=0, so 3[1−u(t−4)] is 3. For t ≥ 4, including the switch at t=4, u(t−4)=1, so the expression is 0.

> Evaluating before, at and after t=4 with u(0)=1 gives respectively 3, 0, and 0, with the domain starting at t=0.

Related publication · de07-03-checkpoint

### 81. DE-04 · Differential Equations

de07-03-q02 · Base revision jxfgs2 · P2-H04

For t ≥ 0, which signal equals 2 for 1 ≤ t < 3 and zero otherwise? Use u(s) = 0 for s < 0 and u(s) = 1 for s ≥ 0.

- **A.** $2u(t-1)$
- **B.** $2[u(t-3)-u(t-1)]$
- **C.** $u(t-1)+u(t-3)$
- **D.** $2[u(t-1)-u(t-3)]$

**Key D.** $2[u(t-1)-u(t-3)]$

In 2[u(t−1)−u(t−3)], both steps are zero before t=1. Only the first is on for 1 ≤ t < 3, so the value is 2, including at t=1. Both steps are on from t=3, so the value is 0 at t=3 and afterward.

> With u(0)=1, the value at t=1 is 2, the value at t=3 is 0, and the other intervals give the specified rectangular pulse.

## Fingerprints

| Evidence | SHA-256 |
| --- | --- |
| Canonical current bank inventory | 7c94196ae12c3c7a871d9096e9a6bd13bc93371272de6581e741edefab786a3b |
| Stem-only verification input | 07752d1a53a10d685ae8511ea50dcdb365916077f3bc94ad89faed1a5398579b |
| Independent recomputation record | c6591d5f9df0befd6afe0d682304e5436b92d5631d223bef3309598f7e65cbaf |
| Draft register | 28f8b399d00cc0097ac40cd1b2696130546561c3b7fa0f7b22646570f757ad28 |
