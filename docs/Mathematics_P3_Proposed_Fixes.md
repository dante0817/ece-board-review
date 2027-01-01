# Mathematics P3 proposed fixes and verification

All **16 P3 flags** have verified drafts. Each of the **15 multiple-choice drafts** has one valid choice, and the **checkpoint model answer** and all **16 explanations** passed. The drafts preserve the original intended results. The question bank and consolidated review queue stayed unchanged.

The [draft and decision register](Mathematics_P3_Proposed_Fixes_Register.csv) records the original flags, revised questions and explanations, independent results, and open human decisions. With P3 complete, the P1, P2, and P3 registers contain drafts for all 97 flags in the consolidated queue.

## Open human decisions

| Decision | Flags | Reviewer decision |
| --- | --- | --- |
| P3-H01 · Specify the assessed quantity | AEM-02, ALG-05, IC-06 | Confirm that the questions ask for the nonnegative Bessel parameter, the number of partial-fraction template terms before solving for coefficients, and the positive-scale tangent substitution. The checkpoint draft also shows the simplified radical on the stated branch. |
| P3-H02 · Clarify geometry and local flux | AG-02, AG-03, AG-06, EM-01 | Confirm the distance formula and Euclidean-plane conditions, name the tangent segment in the derivation, and align the limiting outward flux per enclosed volume language with the P1 EM-02 divergence draft. |
| P3-H03 · Clarify the response comparison | CS-01, DC-02, SP-02 | Confirm the nonzero initial deviation and positive residual fraction, the comparison of voltage with its value at I₀, and the fixed LTI input-output relationship. These revisions preserve the intended conclusions. |
| P3-H04 · Choose the horizontal reflection family | TRIG-04, TRIG-PILOT-08 | Approve making both stems ask specifically for a horizontal mirror line. The vertical distractor is replaced by a horizontal one in each variant. Both existing midline keys remain correct. |
| P3-H05 · Match numeric presentation to the key | PG-04, PG-05, TRIG-07, TRIG-08 | Confirm four-decimal area precision in both Plane Geometry variants. In both Trigonometry variants, retain the existing shortest lag and state the full period and one-quarter calculation separately. |
| P3-H06 · Synchronize linked publications | AEM-02, DC-02, SP-02 | Decide whether to synchronize the unflagged aem02-05-checkpoint with the revised Bessel wording. Review the DC-02 and SP-02 wording in the unscored Mathematics TOS practice form, which uses their catalog items. |

The two reflection variants now ask for a horizontal line and offer horizontal alternatives. The Plane Geometry drafts match their keyed four-decimal precision. The two phase-lag explanations distinguish the full period from the requested quarter-period offset. The voltage-calibration draft states exactly what follows from a derivative at one current.

## Verification and integrity

- Recomputed the results from a stem-only copy and compared them with every proposed answer choice or model answer. Checked each worked explanation against the result. The same verifier drafted and checked the items. Human signoff remains open.
- Checked all 60 choices and tested every one of the 24 option orders for each of the 15 multiple-choice drafts. The repository grader passed all 1,440 response checks, with 360 correct selections. The linked TOS practice copies are unscored.
- The structural and scoring validator passed for the 7,735-question bank. The canonical runtime inventory, all 651 source-file hashes, and all 40 existing document hashes matched before and after the work.

## Proposed questions and checkpoint response

The blockquote in each entry records the independent verification.

### 82. AEM-02 · Advanced Engineering Mathematics

aem02-05-q01 · Base revision qzyc3v · P3-H01, P3-H06

For x > 0, the equation $x^2y''+xy'+(x^2-4)y=0$ has standard Bessel form. What is the nonnegative Bessel order ν?

- **A.** $2$
- **B.** $4$
- **C.** $1$
- **D.** $0$

**Key A.** $2$

The standard Bessel equation is x²y″ + xy′ + (x²−ν²)y = 0. Matching the coefficient of y gives ν² = 4. The nonnegative Bessel order is therefore 2.

> Matching the coefficient x²−ν² to x²−4 gives ν²=4. Restricting ν≥0 selects 2. The independent variable restriction places the question in the ordinary Bessel form.

Related reader checkpoint · aem02-05-checkpoint

### 83. AG-02 · Analytic Geometry

AG-Q086-02 · Base revision 1imfe1a · P3-H02

For the distance from (x₀, y₀) to the line Ax+By+C=0 with (A,B) ≠ (0,0), why does the formula |Ax₀+By₀+C|/√(A²+B²) use an absolute value in the numerator?

- **A.** The line is vertical
- **B.** The slope is always positive
- **C.** The normal has length one
- **D.** Distance is nonnegative

**Key D.** Distance is nonnegative

The quantity (Ax₀+By₀+C)/√(A²+B²) is the signed perpendicular separation measured along the unit normal to the line. Its sign depends on which side the point lies. Taking the magnitude gives the nonnegative geometric distance.

> The signed projection on the unit normal can change sign. For the line 3x=0 the signed values at x=−2 and x=2 are −2 and +2, but both geometric distances equal 2.

### 84. AG-03 · Analytic Geometry

AG-Q088-02 · Base revision cjvwo6 · P3-H02

In the Euclidean plane, which locus consists of all points at a fixed distance r > 0 from a given point O?

- **A.** A straight line
- **B.** A circle
- **C.** A parabola
- **D.** A pair of points

**Key B.** A circle

For O = (a,b), the distance condition is (x−a)²+(y−b)² = r². This is the circle with center O and radius r.

> Squared Euclidean distance from (a,b) is (x−a)²+(y−b)². Equating it to r² with positive r defines the circle, including every point at that distance.

### 85. ALG-05 · Algebra

ind-graph-pf-required-powers-v2 · Base revision 813ff3d669904aa1 · P3-H01

In the standard partial-fraction template for a proper rational function, the reduced denominator has the linear factor 3x+4 with multiplicity exactly 5. How many terms are assigned to this factor before solving for the coefficients?

- **A.** 5
- **B.** 1
- **C.** 3
- **D.** 6

**Key A.** 5

The template assigns one constant numerator to each denominator power (3x+4)ᵏ for k = 1, 2, 3, 4, and 5. That gives five terms.

> Clearing (3x+4)⁵ from the part assigned to this factor leaves the five independent powers (3x+4)⁰ through (3x+4)⁴ in the numerator. The corresponding fraction terms use denominator powers 5 through 1.

### 86. CS-01 · Control Systems

shared-math-a-20 · Base revision 1tss4qr · P3-H03

A stable first-order linear time-invariant system has a constant input for t ≥ 0 and starts with a nonzero output deviation from its final value. For a fixed fraction f with 0 < f < 1, how does doubling the time constant affect the time needed for the deviation magnitude to reach f times its initial magnitude?

- **A.** It leaves that time unchanged.
- **B.** It halves that time.
- **C.** It always adds exactly one second to that time.
- **D.** It doubles that time.

**Key D.** It doubles that time.

The deviation magnitude divided by its initial magnitude is e^(−t/τ). For a target fraction f, solving e^(−t/τ) = f gives t = −τ ln f. At fixed f, doubling τ doubles this time.

> Subtracting the constant-input equilibrium gives τd′+d=0. If d₁(t) solves this equation, d₂(t)=d₁(t/2) solves the equation with time constant 2τ and the same initial deviation. Thus every first hitting time for a fraction 0<f<1 doubles. For f=e⁻¹ and τ=3 s, the times are 3 s and 6 s.

### 87. DC-02 · Differential Calculus

core-math-tos-1-03 · Base revision npnj8j · P3-H03, P3-H06

A calibration law V(I) is differentiable at a positive current I₀, and V′(I₀) < 0. Which conclusion is guaranteed?

- **A.** V(I₀) must be negative.
- **B.** The circuit necessarily supplies power.
- **C.** The calibration curve is concave down.
- **D.** V(I₀+h) < V(I₀) for all sufficiently small h > 0.

**Key D.** V(I₀+h) < V(I₀) for all sufficiently small h > 0.

As h approaches zero from above, [V(I₀+h)−V(I₀)]/h approaches the negative number V′(I₀). Hence this quotient is negative for every sufficiently small positive h. Multiplying by h gives V(I₀+h) < V(I₀). The conclusion compares those voltages with V(I₀).

> Let L=V′(I₀)<0. The positive-increment difference quotient lies within −L/2 of L for all sufficiently small h>0, so it is at most L/2<0. Since h is positive, V(I₀+h) is then below the single base value V(I₀).

Related unscored Mathematics TOS practice item · math-tos-study

### 88. EM-01 · Electromagnetics

shared-math-a-04 · Base revision 100r3ap · P3-H02

For a continuously differentiable vector field in three-dimensional Cartesian space, which scalar operator gives the limit of the net outward flux through a small sphere divided by its enclosed volume, as the sphere shrinks to a point?

- **A.** Gradient
- **B.** Curl
- **C.** Divergence
- **D.** Cross product with the position vector

**Key C.** Divergence

The divergence theorem identifies the ratio as the average of ∇·F over the enclosed ball. As the ball shrinks to the point, continuity makes that average approach ∇·F there. The operator is divergence.

> The divergence theorem gives the limit as the value of ∇·F at the center. For F=(x,y,z), the ratio of outward flux 4πr³ to ball volume (4/3)πr³ is 3, matching ∇·F=3.

### 89. IC-06 · Integral Calculus

ic02-05-checkpoint · Base revision bfea5915f215235c · P3-H01

Find a substitution of the form x = k tan θ with k > 0 that simplifies √(16+x²) to a positive constant times sec θ on −π/2 < θ < π/2. Give the substitution and the simplified radical.

**Model answer.** x = 4 tan θ, giving √(16+x²) = 4 sec θ.

With x = 4 tan θ, the radicand is 16(1+tan²θ) = 16 sec²θ. On −π/2 < θ < π/2, cos θ > 0 and hence sec θ > 0, so the principal square root is 4 sec θ.

> After squaring the desired form, compare 16+k²tan²θ with c²(1+tan²θ). The constant and tan²θ coefficients force k=c=4. Secant is positive throughout the stated interval, so the principal radical equals 4 sec θ.

### 90. TRIG-04 · Trigonometry

reserved-trig-graphs-reflections-and-combined-transformations-check-reflection-around-midline-1 · Base revision 87b711a8cf8e6fff · P3-H04

Across which horizontal line can the graph y = sin x + 3 be reflected to obtain y = −sin x + 3?

- **A.** Across y = 3
- **B.** Across the x-axis
- **C.** Across y = 6
- **D.** Across y = −3

**Key A.** Across y = 3

A reflection across y = k changes an ordinate y to 2k−y. Taking k = 3 sends sin x+3 to 6−(sin x+3) = −sin x+3, so the horizontal reflection line is y = 3.

> In a horizontal reflection, corresponding ordinates have midpoint (sin x+3−sin x+3)/2=3, so only the line y=3 generates the target.

### 91. TRIG-PILOT-08 · Trigonometry

reserved-trig-graphs-reflections-and-combined-transformations-check-reflection-around-midline-2 · Base revision c95aeb80e30c4f9e · P3-H04

Across which horizontal line can the graph y = sin x + 5 be reflected to obtain y = −sin x + 5?

- **A.** Across y = 5
- **B.** Across the x-axis
- **C.** Across y = 10
- **D.** Across y = −5

**Key A.** Across y = 5

A reflection across y = k changes an ordinate y to 2k−y. Taking k = 5 sends sin x+5 to 10−(sin x+5) = −sin x+5, so the horizontal reflection line is y = 5.

> In a horizontal reflection, corresponding ordinates have midpoint (sin x+5−sin x+5)/2=5, so only the line y=5 generates the target.

### 92. SP-02 · Signal Processing

shared-math-b-13 · Base revision sme3m8 · P3-H03, P3-H06

A fixed LTI filter maps $x[n]$ to $y[n]$. What is the filter output for the input $x[n+3]$?

- **A.** It becomes $y[n-3]$.
- **B.** It stays $y[n]$ because the filter did not change.
- **C.** Its magnitude triples at each index.
- **D.** It becomes $y[n+3]$.

**Key D.** It becomes $y[n+3]$.

The input is advanced by three samples. Time invariance applies the same shift to the output, yielding y[n+3].

> An advance by three replaces each input index n by n+3. Time invariance applies that same replacement to the output. As a direct check, advancing x=[1,3] three indices before convolution with [2,1] advances y=[2,7,3] by three indices.

Related unscored Mathematics TOS practice item · math-tos-study

### 93. AG-06 · Analytic Geometry

GEO-090:tangent-length-coordinate:v2 · Base revision 5cf073d5b0729313 · P3-H02

A point lies 61 units from the center of a circle of radius 11. Find the length of a tangent segment from that point.

- **A.** 60
- **B.** 50
- **C.** 61
- **D.** 72

**Key A.** 60

Let O be the circle center, P the exterior point, and T the point of tangency. The radius OT is perpendicular to the tangent PT, so OP = 61 is the hypotenuse and OT = 11 is one leg. The tangent segment has length PT = √(61²−11²) = 60 units.

> For the right triangle formed by the center, the point of tangency, and the external point, the center-to-external-point segment is the 61-unit hypotenuse. The radius is the 11-unit leg, giving tangent length √(3721−121)=60.

### 94. PG-04 · Plane Geometry

PG-Q024-01 · Base revision 1gxbzkc · P3-H05

A rectangular floor is 12 m by 10 m and contains a circular opening of radius 2 m. What is the remaining floor area, rounded to four decimal places in square metres?

- **A.** 107.4336 m²
- **B.** 116.8584 m²
- **C.** 132.5664 m²
- **D.** 120.0000 m²

**Key A.** 107.4336 m²

Subtract the area π(2 m)² of the opening from the rectangle’s area (12 m)(10 m). The remaining area is (120−4π) m², which rounds to 107.4336 m².

> Rectangle area less circle area is 12·10−π·2² = 120 - 4*pi m². Rounding once to four decimal places gives 107.4336 m².

### 95. PG-05 · Plane Geometry

PG-Q024-02 · Base revision zqcwsn · P3-H05

A rectangular courtyard is 20 m by 15 m and contains a circular planter of radius 3 m. What is the paving area outside the planter, rounded to four decimal places in square metres?

- **A.** 243.4513 m²
- **B.** 271.7257 m²
- **C.** 290.5752 m²
- **D.** 328.2743 m²

**Key B.** 271.7257 m²

Subtract the area π(3 m)² of the planter from the courtyard’s area (20 m)(15 m). The paving area is (300−9π) m², which rounds to 271.7257 m².

> Rectangle area less circle area is 20·15−π·3² = 300 - 9*pi m². Rounding once to four decimal places gives 271.7257 m².

### 96. TRIG-07 · Trigonometry

reserved-trig-waves-phase-phase-difference-and-leadlag-relationships-check-equal-frequency-delay-from-phase-1 · Base revision 3e35c441872d2d5d · P3-H05

A sinusoid lags its reference by π/2 at frequency 3 Hz. What is the corresponding shortest positive time offset in seconds?

- **A.** 1/12
- **B.** 1/6
- **C.** 1/3
- **D.** 3/4

**Key A.** 1/12

At 3 Hz, the period is T = 1/3 s. A lag of π/2 radians is one quarter of the 2π radians in a period, so the shortest positive time offset is T/4 = 1/12 s.

> Solve 2π·3·Δt = π/2 for the principal positive lag, giving Δt=1/12 s. Adding any positive integer multiple of the period 1/3 s gives a longer equivalent lag.

### 97. TRIG-08 · Trigonometry

reserved-trig-waves-phase-phase-difference-and-leadlag-relationships-check-equal-frequency-delay-from-phase-2 · Base revision f0998748f6bc6077 · P3-H05

A sinusoid lags its reference by π/2 at frequency 5 Hz. What is the corresponding shortest positive time offset in seconds?

- **A.** 1/20
- **B.** 1/10
- **C.** 1/5
- **D.** 5/4

**Key A.** 1/20

At 5 Hz, the period is T = 1/5 s. A lag of π/2 radians is one quarter of the 2π radians in a period, so the shortest positive time offset is T/4 = 1/20 s.

> Solve 2π·5·Δt = π/2 for the principal positive lag, giving Δt=1/20 s. Adding any positive integer multiple of the period 1/5 s gives a longer equivalent lag.

## Fingerprints

| Evidence | SHA-256 |
| --- | --- |
| Canonical current bank inventory | 7c94196ae12c3c7a871d9096e9a6bd13bc93371272de6581e741edefab786a3b |
| Stem-only verification input | 5c9bf0e74a20a741a30ac7107f577bfa5d18d10ac8aa03317b014bcd16a4add6 |
| Independent recomputation record | c660e6cd46df028297653616be125ec220fbae47c5f94522480e56dfca50a2d8 |
| Draft register | c92b0f2abffa2cf6908da3181c720158b8de5f96d1479c5941381507bc00e487 |
