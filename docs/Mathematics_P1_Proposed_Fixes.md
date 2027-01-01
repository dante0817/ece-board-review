# Mathematics P1 proposed fixes and verification

All **29 P1 flags** have a draft stem, four choices, a key, and a worked explanation. Independent recomputation found **one valid choice per draft**, and all 29 explanations passed. The proposals remain open for human review. The question bank and the original review queue stayed unchanged.

The [draft register](Mathematics_P1_Proposed_Fixes_Register.csv) includes the original finding, proposed content, independent result, option check, base revision, and decision reference for every flag.

## Changes requiring review

Three drafts change what the keyed choice contains. **PG-03** replaces an impossible polygon premise and changes the area to 196 m². **AEM-09** supplies the complete fourth-root set and its positive-real-part subset. **DC-01** supplies the linearization and the 4.02 estimate. The other 26 drafts preserve their intended mathematical result or method.

| Human decision | Flags | Decision for the reviewer |
| --- | --- | --- |
| H01 · Active mock release | CS-02 | Approve the proper-transfer clarification as a replacement for Form 2 item math-mock-holdout-b-093. The active item is competency 8.1 at comprehension level in math-held-out-form-2-v2. Keep that blueprint slot and obtain independent reviewer signoff through the mock release workflow before preparing a new scored revision. [Mock release workflow](Math_Mock_Release_Workflow.md) |
| H02 · Replace impossible measurements | PG-03 | Approve perimeter 56 m and apothem 7 m, which a square of side 14 m realizes. This changes the keyed numerical answer from 315 m² to 196 m² and replaces the distractors. |
| H03 · Require both requested results | AEM-09, DC-01 | Approve complete option sets that preserve both parts of each task. AEM-09 requires all four roots and the positive-real-part subset, and also appears in the unscored Mathematics TOS practice form as competency 4.1 at application level. DC-01 requires the tangent-line formula and the estimate. |
| H04 · Use one time convention | TRIG-02, TRIG-03, TRIG-09, TRIG-10, ALG-02, ALG-03, AEM-10 | Confirm exp(+jωt), written exp(+iωt) where the item uses i, as the common convention for these phasor items. ALG-09 and AEM-07 are related P2 flags for a later pass. |
| H05 · Synchronize reader versions | AEM-04, AEM-06, DE-01 | Approve whether to copy the clarified stems and model reasoning into the matching reader checkpoints aem06-03-checkpoint, aem07-03-checkpoint, and de03-07-checkpoint. The Differential Equations mirror is separately tracked as P2 flag DE-06. |
| H06 · Confirm intended geometry | AG-01, AG-04, PG-02, PG-06, PG-07, SM-01, SM-06, SM-07 | Confirm the intended segment, translation, sightline, scale direction, level-ground shadow geometry, prism, and edge-axis interpretations. These explicit premises preserve the intended numerical or positional results. |
| H07 · Confirm the Fourier convention | AEM-11, AEM-12 | Confirm that both variants ask for the full multiplier inside the inverse integral, including 1/(2π). This keeps the keyed expressions while ruling out the mathematically equivalent external-prefactor reading. |
| H08 · Confirm the intended condition or method | ALG-01, ALG-06, EM-02, IC-01, SP-01 | Confirm the assessed distinction in each clarified stem and explanation. The drafts specify the full integer monomial GCF, a zero-product disjunction, the full divergence solution set, local Riemann integrability, and finite support of both sequences, respectively. |

## Verification and change control

- Recomputed results from a stem-only copy, then compared those results with every proposed choice and checked each worked explanation against the derivation. The same verifier drafted and checked the proposals. A separate human signoff remains open.
- Checked all 116 choice texts, including equivalent expressions where the stem requires a specific form. Tested all 24 option orders per draft against the repository grader. All 2,784 response checks passed, including 696 correct selections.
- Checked that each proposed stem is distinct from all 7,735 current normalized bank stems and from the other proposals. The bank’s structural and scoring validator passed again.
- The canonical bank inventory, 651 source-file hashes, and 30 original audit artifact hashes matched before and after the work.

## Proposed questions

Each block includes the proposed key and explanation. The blockquote gives the independent recomputation and the check of the choices.

### 01. CS-02 · Control Systems

math-mock-holdout-b-093 · Base revision math-held-out-form-2-v2 · Decision H01

A causal continuous-time LTI system has a proper rational transfer function in reduced form. Its only poles are s = −2 and s = −5, and it has a zero at s = +1. What follows for its input-output behavior?

- **A.** It has a sustained sinusoidal response because its poles are real.
- **B.** It is BIBO stable because it is causal and proper and all its poles lie in the open left half-plane.
- **C.** It is BIBO unstable because it has a right-half-plane zero.
- **D.** Its impulse response contains a growing eᵗ term because of the zero.

**Key B.** It is BIBO stable because it is causal and proper and all its poles lie in the open left half-plane.

For a causal proper rational LTI transfer, BIBO stability follows when all reduced poles lie strictly in the left half-plane. Here the only dynamic modes decay as e^(−2t) and e^(−5t). If the transfer has direct feedthrough, it contributes only a constant multiple of the bounded input. The zero at +1 affects the response shape and does not add a growing mode.

> Each proper rational term has a finite impulse-response norm. The denominator gives decays at rates 2 and 5, and a possible constant polynomial term acts by feedthrough. For the simple one-zero representative, partial fractions give −1/(s+2)+2/(s+5).
>
> The four choices respectively attribute a sustained mode to real poles, give the proper-system pole criterion, attribute instability to a zero, or mistake the zero for a growing mode. Only the pole criterion follows.

Related form · math-tos-held-out-mock-form-2

### 02. AEM-06 · Advanced Engineering Mathematics

aem07-03-q01 · Base revision ju4782 · Decision H05

Use Newton’s method on the stationarity equation f′(x) = 0 for f(x) = (x − 5)². Starting from x₀ = 1, what is the first iterate x₁?

- **A.** 9
- **B.** 5
- **C.** 1
- **D.** 3

**Key B.** 5

For g(x) = f′(x) = 2(x − 5), Newton’s update is x₁ = x₀ − g(x₀)/g′(x₀). At x₀ = 1, g(1) = −8 and g′(1) = 2, so x₁ = 1 − (−8)/2 = 5.

> The residual for the stated stationarity equation is 2x−10. Its tangent at x=1 is the entire residual line and crosses zero at x=5.
>
> Substitution into 2x−10 leaves zero only at 5. The choice 3 solves a different Newton update, on f rather than f′.

Reader publication for review · aem07-03-checkpoint

### 03. AG-01 · Analytic Geometry

AG-Q081-02 · Base revision 18z1eil · Decision H06

A and B are distinct points, and P lies on segment AB. If AP:PB = 1:1, where is P?

- **A.** Beyond B
- **B.** At A
- **C.** At the midpoint of AB
- **D.** At infinity

**Key C.** At the midpoint of AB

The ratio gives AP = PB. Since P lies on segment AB, AP + PB = AB, so AP = PB = AB/2. Thus P is the midpoint.

> Write P=A+p(B−A), with 0≤p≤1. Equal distances imply p=1−p, hence p=1/2.
>
> The segment excludes the beyond-B and infinity options. At A the distances are unequal, so only the midpoint works.

### 04. AG-04 · Analytic Geometry

AG-Q095-01 · Base revision 1vuzd98 · Decision H06

Translate the coordinate axes so the new origin is (3, 1) in the old coordinates. Keep the axis directions and unit lengths. For a point with old coordinates (8, 6), find its new x-coordinate.

- **A.** 11
- **B.** −5
- **C.** 3
- **D.** 5

**Key D.** 5

With unchanged axis directions and units, the new coordinate vector is the old point minus the old coordinate vector of the new origin. It is (8, 6) − (3, 1) = (5, 5), so x′ = 5.

> Reconstruct the old point from the new origin, (3,1)+(5,5)=(8,6). The new x-basis vector retains its old direction and length.
>
> Adding the new origin back to x′=5 recovers x=8. The other x-values give old x-coordinates 14, −2, and 6.

### 05. SM-06 · Solid Mensuration

SMP-070-C1 · Base revision m9jadk · Decision H06

A filled rectangle is 4 cm high and 7 cm long. Rotate it through 360° about the line containing one of its 7 cm sides. What volume does it sweep out, to the nearest 0.001 cm³?

- **A.** 615.752 cm³
- **B.** 351.858 cm³
- **C.** 87.965 cm³
- **D.** 112.000 cm³

**Key B.** 351.858 cm³

Each section perpendicular to the rotation axis sweeps a full disk of radius 4 cm. The cylinder is 7 cm long, so its volume is π(4 cm)²(7 cm) = 112π cm³ ≈ 351.858 cm³.

> Integrating cylindrical shells about the specified edge gives 2π(7)∫₀^4 r dr = 112*pi cm³. Rounding to 0.001 cm³ gives 351.858.
>
> The specified long-edge axis fixes the radius at 4 cm. The centerline distractor uses radius 2 cm. The result to three decimals is unique.

### 06. AEM-11 · Advanced Engineering Mathematics

aem03-06:inverse-normalization:v1 · Base revision 2d6b7f1642951355 · Decision H07

Use the Fourier transform F(ω) = ∫ℝ f(t)e^(−iωt) dt, and assume inversion applies at t = 3. Write the inverse at that point as f(3) = ∫ℝ F(ω)m(ω) dω, with all normalization absorbed into m(ω). What is m(ω)?

- **A.** (1/(2π))e^(i3ω)
- **B.** e^(i3ω)
- **C.** (1/(2π))e^(−i3ω)
- **D.** 2πe^(i3ω)

**Key A.** (1/(2π))e^(i3ω)

The inverse for this forward convention is f(t) = (1/(2π))∫ℝ F(ω)e^(+iωt) dω. Move the constant inside the integral and substitute t = 3. This gives m(ω) = (1/(2π))e^(i3ω).

> The forward kernel uses −iωt, so the inverse uses +iωt. For f(t)=exp(−(t−1)²), the unnormalized positive-sign integral at 3 is 2πf(3); the negative-sign integral gives 2πf(−3), a different value.
>
> The correct coefficient is 1/(2π), and the exponent is +3iω. The other choices omit or invert the coefficient or use the wrong sign.

### 07. AEM-12 · Advanced Engineering Mathematics

aem03-06:inverse-normalization:v2 · Base revision e6c1bf231789fc3d · Decision H07

Use the Fourier transform F(ω) = ∫ℝ f(t)e^(−iωt) dt, and assume inversion applies at t = 5. Write the inverse at that point as f(5) = ∫ℝ F(ω)m(ω) dω, with all normalization absorbed into m(ω). What is m(ω)?

- **A.** (1/(2π))e^(i5ω)
- **B.** e^(i5ω)
- **C.** (1/(2π))e^(−i5ω)
- **D.** 2πe^(i5ω)

**Key A.** (1/(2π))e^(i5ω)

The inverse for this forward convention is f(t) = (1/(2π))∫ℝ F(ω)e^(+iωt) dω. Move the constant inside the integral and substitute t = 5. This gives m(ω) = (1/(2π))e^(i5ω).

> The forward kernel uses −iωt, so the inverse uses +iωt. For f(t)=exp(−(t−1)²), the unnormalized positive-sign integral at 5 is 2πf(5); the negative-sign integral gives 2πf(−5), a different value.
>
> The correct coefficient is 1/(2π), and the exponent is +5iω. The other choices omit or invert the coefficient or use the wrong sign.

### 08. PG-03 · Plane Geometry

PG-Q023-02 · Base revision u7rssy · Decision H02

A regular courtyard polygon has perimeter 56 m and apothem 7 m. What is its area?

- **A.** 196 m²
- **B.** 392 m²
- **C.** 49 m²
- **D.** 98 m²

**Key A.** 196 m²

Join the center to each vertex. The resulting triangles have altitude 7 m and their base lengths sum to 56 m, so the total area is (1/2)(56 m)(7 m) = 196 m².

> The givens are realizable by a square of side 14 m. Independently, the inradius times the semiperimeter is 7×28 = 196 m².
>
> A square with side 14 m satisfies both measurements. The four distinct area values only include one that equals (56)(7)/2.

### 09. PG-06 · Plane Geometry

PG-Q025-02 · Base revision 1j01qm0 · Decision H06

A drawing with a 6 cm length is enlarged to a similar drawing in which the corresponding length is 15 cm. What is the ratio of the enlarged area to the original area?

- **A.** 2.5
- **B.** 0.4
- **C.** 6.25
- **D.** 0.16

**Key C.** 6.25

The linear enlargement factor is 15/6 = 2.5. Area scales in two dimensions, so the ratio of enlarged area to original area is (15/6)² = 6.25.

> A similarity mapping multiplies each coordinate direction by 5/2. The area multiplier is the absolute determinant, (5/2)² = 25/4.
>
> The listed 0.16 is the inverse area ratio. The values 2.5 and 0.4 are linear ratios. Only 6.25 is the requested area ratio.

### 10. TRIG-02 · Trigonometry

TRI48-138-006 · Base revision 1wx2sp0 · Decision H04

An ideal inductor has inductance L > 0 and angular frequency ω > 0. Use the passive sign convention and represent sinusoids as the real part of their phasors times exp(+jωt). Let X_L = ωL. What is its impedance?

- **A.** −jX_L
- **B.** +jX_L
- **C.** +X_L
- **D.** 0

**Key B.** +jX_L

Under exp(+jωt), differentiation multiplies a phasor by +jω. Applying v = L di/dt with the passive sign convention gives V = jωLI, so Z = V/I = +jωL = +jX_L.

> For test current e^(jωt), the induced voltage is L(jω)e^(jωt). Dividing by the test current gives +jωL.
>
> The negative imaginary choice uses the opposite time convention. The real and zero choices disagree with the inductive constitutive relation.

### 11. TRIG-03 · Trigonometry

TRI48-138-007 · Base revision 1e5dgpv · Decision H04

An ideal capacitor has capacitance C > 0 and angular frequency ω > 0. Use the passive sign convention and represent sinusoids as the real part of their phasors times exp(+jωt). What is the sign of the imaginary part of its impedance?

- **A.** Positive
- **B.** Zero
- **C.** Negative
- **D.** Undefined

**Key C.** Negative

Under exp(+jωt), the capacitor relation i = C dv/dt becomes I = jωCV. Therefore Z = V/I = 1/(jωC) = −j/(ωC). Since ω and C are positive, its imaginary part is negative.

> For test voltage e^(jωt), current is jωC times the voltage. The quotient is −j/(ωC), whose imaginary part is strictly negative.
>
> Since ωC is strictly positive, the impedance is defined with strictly negative imaginary part. Positive and zero are excluded.

### 12. TRIG-09 · Trigonometry

reserved-trig-waves-phase-introductory-ac-waveforms-and-phasor-connections-check-inductor-reactance-1 · Base revision e5684a5c4f109048 · Decision H04

An ideal 2 H inductor operates at 3 rad/s. Use the passive sign convention and represent sinusoids as the real part of their phasors times exp(+jωt). What is its impedance?

- **A.** j6 Ω
- **B.** −j6 Ω
- **C.** 6 Ω
- **D.** j/6 Ω

**Key A.** j6 Ω

For an inductor, v = L di/dt. The chosen convention gives Z = jωL, so Z = j(3 rad/s)(2 H) = j6 Ω.

> Applying the inductor to e^(j3t) gives 2·j3·e^(j3t). The voltage-to-current quotient is j6 Ω.
>
> Only j6 Ω has both the positive imaginary sign and magnitude ωL = 6 Ω.

### 13. TRIG-10 · Trigonometry

reserved-trig-waves-phase-introductory-ac-waveforms-and-phasor-connections-check-inductor-reactance-2 · Base revision 111f17d7ba1d94dd · Decision H04

An ideal 2 H inductor operates at 5 rad/s. Use the passive sign convention and represent sinusoids as the real part of their phasors times exp(+jωt). What is its impedance?

- **A.** j10 Ω
- **B.** −j10 Ω
- **C.** 10 Ω
- **D.** j/10 Ω

**Key A.** j10 Ω

For an inductor, v = L di/dt. The chosen convention gives Z = jωL, so Z = j(5 rad/s)(2 H) = j10 Ω.

> Applying the inductor to e^(j5t) gives 2·j5·e^(j5t). The voltage-to-current quotient is j10 Ω.
>
> Only j10 Ω has both the positive imaginary sign and magnitude ωL = 10 Ω.

### 14. ALG-02 · Algebra

reference:top-complex-numbers:q-cx-49 · Base revision 1bgfcax · Decision H04

At a common angular frequency ω > 0, the voltage phasor has phase −170° and the current phasor has phase 170°. Represent each sinusoid as the real part of its phasor times exp(+jωt). Using the current-minus-voltage phase difference in (−180°, 180°], how does the current compare with the voltage?

- **A.** Current lags by 20°.
- **B.** Current leads by 20°.
- **C.** Current lags by 170°.
- **D.** Current leads by 170°.

**Key A.** Current lags by 20°.

The current-minus-voltage phase is 170° − (−170°) = 340°, which wraps to −20° in the stated interval. With exp(+jωt), a negative principal phase difference means the current lags the voltage by 20°.

> The relative phasor angle of I/V is 340°, equivalent to −20°. For cos(ωt+φ), a negative phase shift delays the corresponding peak by (π/9)/ω.
>
> The signed phase differences encoded by the choices are −20°, +20°, −170°, and +170°. Only −20° matches.

### 15. AEM-10 · Advanced Engineering Mathematics

aem01-06:purely-capacitive-phase:v2 · Base revision 28348bcae16565c5 · Decision H04

At a positive angular frequency ω, a load has impedance Z = 8i Ω, with Z = V/I. Represent voltage and current as the real parts of their phasors times exp(+iωt). What is the current phase relative to the voltage?

- **A.** Current lags by 90°.
- **B.** Current leads by 90°.
- **C.** They are in phase.
- **D.** They differ by 180°.

**Key A.** Current lags by 90°.

Since I = V/Z, the current-minus-voltage phase is −arg(8i) = −90°. With exp(+iωt), this phase difference means the current lags the voltage by 90°.

> I/V=−i/8, so choosing a zero-phase voltage makes the current proportional to cos(ωt−π/2). The peaks are delayed by π/(2ω).
>
> The relative current phase is −90°. The other choices encode +90°, 0°, and 180°.

### 16. SM-01 · Solid Mensuration

SMP-041-01 · Base revision dhrbbl · Decision H06

A right rectangular prism has a 6 cm by 4 cm base. A plane parallel to the base cuts through the interior of the prism. What is the area of the complete cross-section?

- **A.** 24 cm²
- **B.** 20 cm²
- **C.** 10 cm²
- **D.** 12 cm²

**Key A.** 24 cm²

A full section parallel to the base of a prism is congruent to the base. Its area is (6 cm)(4 cm) = 24 cm².

> A right prism is the Cartesian product of its rectangular base and an interval. Every complete section at an interior axial coordinate has dimensions 6 cm by 4 cm.
>
> Every complete parallel section has the same 6 cm by 4 cm dimensions. The four listed areas are numerically distinct.

### 17. ALG-01 · Algebra

reference:top-factoring:q-fac-7 · Base revision 1hstmab · Decision H08

Which factorization of 6x³ − 9x² extracts the full greatest common monomial factor with a positive integer coefficient and factors the remaining polynomial over the integers?

- **A.** 3x²(2x − 3)
- **B.** 3x(2x² − 3x)
- **C.** x²(6x − 9)
- **D.** 3x²(2x + 3)

**Key A.** 3x²(2x − 3)

The greatest common integer coefficient of 6 and 9 is 3, and the lowest power of x in the two terms is x². Factoring out 3x² gives 3x²(2x − 3). The remaining linear factor has relatively prime integer coefficients.

> The coefficient gcd is 3 and the least power of x is 2. Dividing the polynomial by 3x² leaves 2x−3, which is primitive and linear. Equivalent expansions alone do not satisfy the requested form.
>
> Two distractors expand correctly but fail different parts of the specified full-GCF form. The last distractor expands with the wrong sign. Only one option has coefficient 3 and power x² factored out and reconstructs the polynomial.

### 18. AEM-04 · Advanced Engineering Mathematics

aem06-03-q01 · Base revision 1mx06tx · Decision H05

For f(x) = 3x² and real h ≠ 0, evaluate the normalized centered second difference [f(x+h) − 2f(x) + f(x−h)]/h².

- **A.** 0
- **B.** 9
- **C.** 6
- **D.** 3

**Key C.** 6

The numerator is 3[(x+h)² − 2x² + (x−h)²] = 6h². Dividing by h² gives 6 for every h ≠ 0.

> The first-order terms cancel under the symmetric shifts and the two h² terms each contribute 3h². Normalizing the numerator gives 6.
>
> The normalized quotient is identically 6 for h≠0. Each other option is a distinct constant.

Reader publication for review · aem06-03-checkpoint

### 19. AEM-09 · Advanced Engineering Mathematics

core-math-tos-4-02 · Base revision 1aq0k7j · Decision H03

Which option gives both the complete set of complex fourth roots of −16 and the subset of those roots with positive real part?

- **A.** All roots {2, −2, 2i, −2i}. Positive-real-part subset {2}.
- **B.** All roots {1+i, 1−i, −1+i, −1−i}. Positive-real-part subset {1+i, 1−i}.
- **C.** All roots {√2(1+i), √2(−1+i), √2(−1−i), √2(1−i)}. Positive-real-part subset {√2(−1+i), √2(−1−i)}.
- **D.** All roots {√2(1+i), √2(−1+i), √2(−1−i), √2(1−i)}. Positive-real-part subset {√2(1+i), √2(1−i)}.

**Key D.** All roots {√2(1+i), √2(−1+i), √2(−1−i), √2(1−i)}. Positive-real-part subset {√2(1+i), √2(1−i)}.

Write −16 = 16 exp(iπ). The fourth roots have modulus 2 and arguments (π + 2kπ)/4 for k = 0, 1, 2, 3. In rectangular form they are √2(1+i), √2(−1+i), √2(−1−i), and √2(1−i). The first and last roots have positive real part.

> Factor z⁴+16=(z²−4i)(z²+4i). Taking each pair of square roots yields the four sign combinations. Substitution gives fourth power −16 for each, and only the two with positive real coordinate belong to the subset.
>
> The modulus-two axis roots solve z⁴=+16, and the unit-coordinate roots have the wrong modulus. The two complete sets in C and D are equal, but only D identifies the positive-real-part subset correctly.

Related form · math-tos-study

### 20. SM-07 · Solid Mensuration

SMP-070-C2 · Base revision 48u1dj · Decision H06

A filled rectangle is 2.5 cm high and 9 cm long. Rotate it through 360° about the line containing one of its 9 cm sides. What volume does it sweep out, to the nearest 0.001 cm³?

- **A.** 176.715 cm³
- **B.** 636.173 cm³
- **C.** 70.686 cm³
- **D.** 56.250 cm³

**Key A.** 176.715 cm³

The rotation gives a cylinder of radius 2.5 cm and axial length 9 cm. Its volume is π(2.5 cm)²(9 cm) = 56.25π cm³ ≈ 176.715 cm³.

> Integrating cylindrical shells about the specified edge gives 2π(9)∫₀^5/2 r dr = 225*pi/4 cm³. Rounding to 0.001 cm³ gives 176.715.
>
> The specified axis fixes radius 2.5 cm and axial length 9 cm. Only 176.715 cm³ rounds from the exact volume.

### 21. EM-02 · Electromagnetics

shared-math-a-06 · Base revision g5bw1h · Decision H08

Let F = (ax − y, x + by, (a − b)z), where a and b are real constants. The model requires ∇·F = 0 and the z-component of ∇×F to equal 2 throughout ℝ³. Which choice describes the full set of parameter pairs (a, b) that satisfy both requirements?

- **A.** All pairs (0, b) with b real.
- **B.** All pairs (a, −a) with a real.
- **C.** Only (0, 0).
- **D.** All pairs (a, 0) with a real.

**Key A.** All pairs (0, b) with b real.

The divergence is a + b + (a − b) = 2a, so zero divergence requires a = 0. The z-component of the curl is ∂(x+by)/∂x − ∂(ax−y)/∂y = 1 − (−1) = 2 for all a and b. Thus every pair (0, b) with b real works.

> The trace of the Jacobian is 2a, and the antisymmetric xy derivative difference is 2 identically. Solving both leaves the entire b-axis, including nonzero b values.
>
> The origin alone is an incomplete answer. The b-axis is the only listed full solution set. In particular (0,7) works and (7,0) does not.

### 22. PG-02 · Plane Geometry

PG-Q015-02 · Base revision 1mkqh60 · Decision H06

A survey instrument is 18 m horizontally from the foot of a vertical wall, and its sightline starts at the same elevation as the wall’s foot. The angle of elevation to the top of the wall is 45°. What is the wall’s height?

- **A.** 18 m
- **B.** 9 m
- **C.** 12.7279 m
- **D.** 25.4558 m

**Key A.** 18 m

The instrument and the foot of the wall are at the same elevation. The wall height is the opposite side of a right triangle with horizontal side 18 m, giving h = (18 m)tan 45° = 18 m.

> The horizontal run and rise from the wall-foot elevation are the legs of an isosceles right triangle at 45°. The rise is therefore the full wall height of 18 m.
>
> The horizontal leg and rise must both be 18 m at 45°. Every other listed height is distinct.

### 23. PG-07 · Plane Geometry

PG-Q035-01 · Base revision 3ouzya · Decision H06

A vertical 1.7 m pole casts a 2.5 m shadow on level ground. At the same solar elevation, a vertical tower casts a 30 m shadow on level ground. What is the tower’s height?

- **A.** 44.1176 m
- **B.** 12 m
- **C.** 17.6471 m
- **D.** 20.4 m

**Key D.** 20.4 m

The two vertical objects and their horizontal shadows form similar right triangles because the solar elevation is the same. Their height-to-shadow ratios are equal, so H = (1.7 m)(30 m)/(2.5 m) = 20.4 m.

> The measured pole fixes tan(elevation)=17/25. The tower’s vertical height is 30·17/25 m = 102/5 m.
>
> Only 20.4 m preserves the equal height-to-shadow ratio under the stated geometry.

### 24. IC-01 · Integral Calculus

ic03-q039 · Base revision 179diod · Decision H08

Let f be Riemann integrable on every finite interval [2, R] with R > 2, and suppose 0 ≤ f(x) ≤ 1/x⁴ for x ≥ 2. What follows about the improper integral ∫₂^∞ f(x) dx?

- **A.** It diverges.
- **B.** It equals 1/4.
- **C.** It must be zero.
- **D.** It converges.

**Key D.** It converges.

For every R > 2, 0 ≤ ∫₂ᴿ f(x) dx ≤ ∫₂ᴿ x⁻⁴ dx ≤ 1/24. The first integral is nondecreasing as R increases and is bounded above, so it has a finite limit. The improper integral converges.

> Every finite-cutoff integral exists, increases with its cutoff by nonnegativity, and is at most 1/24. Its limit is finite. The admissible f=x⁻⁴ has integral 1/24, so the integral need not vanish.
>
> Existence and the finite upper bound rule out divergence and equality to 1/4. Choosing f=x⁻⁴ rules out a forced value of zero.

### 25. DE-01 · Differential Equations

de03-07-q01 · Base revision 18zqa1h · Decision H05

A perfectly mixed tank contains 50 L of liquid. Pure water flows in at 5 L/min, and well-mixed solution flows out at 5 L/min, so the volume stays constant. If the salt amount A(t) satisfies dA/dt = −kA, what is k?

- **A.** 1 min⁻¹
- **B.** 10 min⁻¹
- **C.** 0.1 min⁻¹
- **D.** 0.01 min⁻¹

**Key C.** 0.1 min⁻¹

The inflow carries no salt. The perfectly mixed concentration is A/50, so the outflow removes 5(A/50) units of salt per minute. Therefore dA/dt = −(5/50)A = −0.1A, giving k = 0.1 min⁻¹.

> Salt inflow is zero. Over a small time Δt the removed fraction is (5 Δt)/50, which gives exponential decay per minute with coefficient 1/10.
>
> The four listed coefficients differ by powers of ten. Only 0.1 min⁻¹ equals the volume-normalized outflow rate.

Reader publication for review · de03-07-checkpoint

### 26. ALG-03 · Algebra

reference:top-complex-numbers:q-cx-52 · Base revision 3f0pt0 · Decision H04

A load in sinusoidal steady state has voltage 12 ∠40° V RMS and current 2 ∠70° A RMS under the passive sign convention. Use the exp(+jωt) phasor time convention, with ω > 0. Which rectangular impedance and net reactance type fit the measurements?

- **A.** 3√3 + j3 Ω, inductive
- **B.** 3 − j3√3 Ω, capacitive
- **C.** 6 − j3 Ω, capacitive
- **D.** 3√3 − j3 Ω, capacitive

**Key D.** 3√3 − j3 Ω, capacitive

Z = V/I = (12/2)∠(40° − 70°) = 6∠−30° Ω. Thus Z = 6[cos(−30°) + j sin(−30°)] Ω = 3√3 − j3 Ω. Under exp(+jωt), negative imaginary impedance means net capacitive reactance.

> In rectangular form, multiplying (3√3 − j3) Ω by 2∠70° A recovers 12∠40° V. The common √2 conversion from RMS to peak cancels in the quotient. For exp(+jωt), a capacitor has negative imaginary impedance.
>
> The capacitive label alone is insufficient. The option must reproduce both the rectangular voltage/current quotient and its negative imaginary sign.

### 27. SP-01 · Signal Processing

shared-math-a-17 · Base revision 18titcu · Decision H08

The real reference has y[0] = y[1] = 1. The real trace has x[0] = x[1] = 1 and x[3] = x[4] = −2. Both sequences are zero at all other indices. Under rₓᵧ[ℓ] = ∑ₙ x[n]y[n−ℓ], which lag gives the largest absolute correlation, and what is its signed value?

- **A.** Lag 0, correlation 2
- **B.** Lag 3, correlation −4
- **C.** Lag −3, correlation −4
- **D.** Lag 3, correlation 4

**Key B.** Lag 3, correlation −4

Since y is nonzero only at 0 and 1, rₓᵧ[ℓ] = x[ℓ] + x[ℓ+1]. At lags −1, 0, 1, 2, 3, and 4, the signed values are 1, 2, 1, −2, −4, and −2, respectively. All other lags give zero. The unique largest magnitude is 4 at lag 3, where the signed correlation is −4.

> Enumerating all support-overlap lags gives {−1:1, 0:2, 1:1, 2:−2, 3:−4, 4:−2}. All other lags vanish, and |−4| is attained only at lag 3.
>
> Checking every overlapping lag excludes 0 and −3 as maxima. Lag 3 has value −4, so the positive-sign alternative is incorrect.

### 28. ALG-06 · Algebra

ind-graph-quadeq-direct-factor-choice-v2 · Base revision 046f75ca7b15a235 · Decision H08

Which factoring method finds both solutions of 3x² − 15x = 0?

- **A.** Factor out 3x, then solve 3x = 0 or x − 5 = 0 separately.
- **B.** Divide by x and keep only x = 5.
- **C.** Divide by x and keep only x = 0.
- **D.** Move 15x to the right and assume x is positive.

**Key A.** Factor out 3x, then solve 3x = 0 or x − 5 = 0 separately.

Factor the equation as 3x(x − 5) = 0. The zero-product property gives 3x = 0 or x − 5 = 0, so x = 0 or x = 5. Dividing by x at the outset would discard the solution x = 0.

> The roots 0 and 5 each make a different factor in 3x(x−5) zero. The zero-product rule is a disjunction. Division by x is undefined for one of the roots.
>
> Only the zero-product disjunction covers both roots. The other methods discard a root or impose an unjustified sign.

### 29. DC-01 · Differential Calculus

dc03-q013 · Base revision 1rlcy6v · Decision H03

Which option gives both the linearization L(x) of f(x) = √x at x = 16 and the estimate of √16.16 obtained from that linearization?

- **A.** L(x) = 4 + (x − 16)/2. Estimate 4.08.
- **B.** L(x) = 4 + (x − 16)/8. Estimate 4.02.
- **C.** L(x) = 4 + (x − 16)/4. Estimate 4.04.
- **D.** L(x) = 4 + (x − 16)/16. Estimate 4.01.

**Key B.** L(x) = 4 + (x − 16)/8. Estimate 4.02.

At x = 16, f(16) = 4 and f′(16) = 1/(2√16) = 1/8. Hence L(x) = 4 + (x − 16)/8. Evaluating at 16.16 gives L(16.16) = 4 + 0.16/8 = 4.02, the linear estimate.

> The difference quotient at 16 is 1/(√(16+δ)+4), which tends to 1/8. The linear approximation at increment 4/25 adds (1/8)(4/25)=1/50 to 4.
>
> Each option has the correct base value and an internally consistent estimate for its proposed slope. Only the 1/8 slope matches the derivative.

## Fingerprints

| Evidence | SHA-256 |
| --- | --- |
| Canonical current bank inventory | 7c94196ae12c3c7a871d9096e9a6bd13bc93371272de6581e741edefab786a3b |
| Stem-only verification input | 1b48f67044966a9779f3637ff9b9a9183643f5db7db0f3e195b96c3c0dff6516 |
| Independent recomputation record | e85f5ec79f08aba8ece5c3a88e30f6d38916abb2fe0cd37aeebf4e0c4e000665 |
| Draft register | 786178caeff8f65ae8ef75b6f728110aafdabad96514f0225ab8619539e8d00e |
