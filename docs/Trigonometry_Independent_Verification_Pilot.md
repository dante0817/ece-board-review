# Trigonometry independent verification pilot

## Results

The pilot covered **40 of 1,532** Trigonometry questions across all 14 topics. Every stored key matched the independently derived answer, and each question had exactly one valid listed choice. **Two issues were recorded in the audited revisions.** Both are resolved in the current source. The reflection stem now specifies a horizontal line, and the vector explanation distinguishes displacement magnitude from total path length.

| Bank | Reviewed | Answer passed | Explanation passed | Explanations flagged in audited revisions |
| --- | ---: | ---: | ---: | ---: |
| Practice | 20 | 20 | 20 | 0 |
| Reserved checks | 14 | 14 | 13 | 1 |
| Timed forms | 6 | 6 | 6 | 0 |
| **Total** | **40** | **40** | **39** | **1** |

The [follow-up audit](Trigonometry_Independent_Verification.md) covers the remaining **1,492 Trigonometry questions**.

## Findings from the audited revisions

| Flag | Question and revision | Category and severity | Evidence and proposed disposition | Review status |
| --- | --- | --- | --- | --- |
| 08 | `reserved-trig-graphs-reflections-and-combined-transformations-check-reflection-around-midline-2` · `c95aeb80e30c4f9e` | Stem specificity · Low | For `f(x) = sin x + 5`, the target is both `10-f(x)` and `f(-x)`. Reflection across `y = 5` is the only valid listed choice, and the explanation correctly describes it. Reflection across the y-axis also maps the original graph to the target. A reviewer can specify “across a horizontal line” if the item is intended to test reflection about the midline. | Resolved in current source |
| 20 | `reserved-trig-vectors-scalars-and-vectors-check-identify-displacement-vector-1` · `5b63c6b767282694` | Explanation terminology · Low | The explanation says “Displacement specifies both distance and direction.” A path that goes 5 m south and then 2 m north has a distance of 7 m and a displacement of 3 m south. Use “Displacement specifies both magnitude and direction.” The keyed choice is correct. | Resolved in current source |

## Method and scope

- Selected one practice question and one reserved check per topic, with six additional practice questions targeting inverse functions, equation intervals, SSA, polar representations, domain restrictions, and approximations. The six timed questions were drawn three per form. Within the chosen topic or prompt filters, candidates were ordered by a deterministic hash of the item ID and selection rule. This targeted sample is designed to exercise different checks and does not estimate the bank’s error rate.
- Recorded a solution and derivation from each stem before opening its shuffled choices. Recorded the valid choices before opening the selected batch’s keys and explanations. The same verifier performed both stages. Earlier source inspection had exposed examples from the timed forms, so the staged review does not qualify as a fully blinded external review.
- Compared all 160 listed choices with the independent solutions, then read all 40 stored explanations against the derivations. Ten targeted computational checks also passed, covering reflection, branch and root checks, SSA, polar equivalence, the asymptotes, and the signed half-angle case.
- The question inventory SHA-256 was `6e6076a61ca251f091657d5db3a55bf2b909389d76aa3d4da6281bbf75041535`. Practice items show their catalog revision. Reserved and timed items show the first 16 characters of a SHA-256 fingerprint of the reviewed item record. The solution and choice verdict digests were captured before comparison.
  - Stem solutions SHA-256 `1e0b2e8f8fefb27d1466f29c26945486d336f60695ad57c7b0a48a1faff53004`
  - Choice verdicts SHA-256 `bc6b7926db64465eb0b9c400c3ef7a27f108226106dcb920cb567e42413d917`

## Item results

| # | Bank | Question ID | Revision | Independent answer and derivation | Answer | Published explanation |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | Practice | `TRP-RAD-004` | `6bkb0i` | **6 m.** Arc length is rθ = 4·1.5. | Pass | Pass. Uses radius and the angle in radians. |
| 2 | Reserved | `reserved-trig-angles-linear-and-angular-speed-check-angular-speed-from-rim-1` | `e7877698db1c626c` | **12 rad/s.** For the rim, v = rω, so ω = 3/0.25. | Pass | Pass. Uses the rim-speed relation with the stated units. |
| 3 | Practice | `TRF-SLV-008` | `1gqvd3n` | **65°.** The triangle angle sum gives 180° − 90° − 25°. | Pass | Pass. Uses the triangle angle sum. |
| 4 | Reserved | `reserved-trig-right-triangles-check-recover-side-2` | `958c0864b521c4fe` | **24.** The 8–15–17 reference triangle scales by 51/17 = 3, giving the opposite leg 8·3. | Pass | Pass. Recovers and scales the 8–15–17 ratio. |
| 5 | Practice | `TRC-CIR04-005` | `4014yz` | **−1/2.** 120° = 180° − 60°, and cosine is negative in quadrant II. | Pass | Pass. Uses the reference angle and quadrant sign. |
| 6 | Reserved | `reserved-trig-unit-circle-angles-in-standard-position-check-signed-terminal-quadrant-2` | `bc62b04ca1fc279e` | **Quadrant III.** Adding 360° gives 229°, between 180° and 270°. | Pass | Pass. Reduces the angle and identifies the correct quadrant. |
| 7 | Practice | `TRC-GPH03-004` | `thov1x` | **1.** At π/4, sine and cosine are equal and nonzero. | Pass | Pass. Uses the equal sine and cosine at π/4. |
| 8 | Reserved | `reserved-trig-graphs-reflections-and-combined-transformations-check-reflection-around-midline-2` | `c95aeb80e30c4f9e` | **Reflection across y = 5; reflection across x = 0 also maps the full graph to the target..** For f(x) = sin x + 5, the new function equals 10 − f(x) and f(−x). | Pass | Pass. Correctly identifies the midline reflection. See wording flag. |
| 9 | Practice | `TRI40-055-001` | `oqoijr` | **cos² θ.** Rearrange sin² θ + cos² θ = 1. | Pass | Pass. Subtracts sin² θ from the Pythagorean identity. |
| 10 | Reserved | `reserved-trig-basic-identities-pythagorean-identities-check-secant-square-from-tangent-1` | `55fdff3a35123fe2` | **10.** sec² x = 1 + tan² x = 1 + 9. | Pass | Pass. Applies the secant–tangent identity with the negative input squared. |
| 11 | Practice | `TRI41-063-005` | `1mrb890` | **Negative.** 90° < θ/2 < 180°, which is quadrant II. | Pass | Pass. Uses the half-angle quadrant to justify the sign. |
| 12 | Reserved | `reserved-trig-advanced-identities-sum-to-product-formulas-check-sine-sum-product-1` | `cb017d8507a456c6` | **2 sin(3x) cos(2x).** The sum-to-product identity uses the mean (5x+x)/2 = 3x and half-difference (5x−x)/2 = 2x. | Pass | Pass. Uses the correct mean and half-difference. |
| 13 | Practice | `TRI42-076-005` | `1o0i0as` | **x/√(1−x²).** arcsin x is strictly between −π/2 and π/2, so its cosine is the positive square root. | Pass | Pass. Uses the positive square root on the stated open interval. |
| 14 | Reserved | `reserved-trig-inverse-functions-compositions-with-inverse-functions-check-cosine-from-principal-sine-1` | `434a3d5cd5d86d37` | **√5/3.** The principal arcsine angle has positive cosine, so cos = √(1−4/9). | Pass | Pass. Uses the principal range and the correct radical. |
| 15 | Practice | `TRI43-086-007` | `ligd0x` | **{π/4, 3π/4, 5π/4, 7π/4}.** 4θ = π + 2kπ gives θ = π/4 + kπ/2 for k = 0, 1, 2, 3. | Pass | Pass. Finds the full family and limits it to the stated interval. |
| 16 | Reserved | `reserved-trig-equations-quadratic-type-equations-check-recover-tangent-branches-1` | `cd16af6ce1a74676` | **2.** tan x = ±3 gives arctan 3 and π − arctan 3 on [0,π). | Pass | Pass. Counts both tangent branches in one period. |
| 17 | Practice | `TRI44-093-007` | `ea2hcb` | **2.** The altitude is 8 sin 30° = 4, with 4 < a = 5 < b = 8; the two B values from sin B = 4/5 each satisfy B < 150°. | Pass | Pass. Applies the acute SSA altitude test. |
| 18 | Reserved | `reserved-trig-oblique-triangles-herons-formula-check-scaled-heron-area-2` | `1dd7121e332f6d38` | **150 square units.** The semiperimeter is 30 and Heron gives √(30·15·10·5) = 150. | Pass | Pass. Uses the correct semiperimeter and Heron product. |
| 19 | Practice | `TRI45-106-006` | `di3xm5` | **15 J.** Work is the dot product 5·3 + 0·4, in N·m. | Pass | Pass. Computes the force–displacement dot product in joules. |
| 20 | Reserved | `reserved-trig-vectors-scalars-and-vectors-check-identify-displacement-vector-1` | `5b63c6b767282694` | **A displacement of 3 m in a stated direction.** A vector specification needs one magnitude and a direction, such as a compass bearing. | Pass | Review. Uses “distance” in place of displacement magnitude. See terminology flag. |
| 21 | Practice | `TRI46-118-006` | `tuqlbn` | **{1, −1/2+i√3/2, −1/2−i√3/2}.** The unit-modulus roots have arguments 2kπ/3 for k = 0, 1, 2. | Pass | Pass. Uses all three root phases in order. |
| 22 | Reserved | `reserved-trig-complex-polar-multiplication-and-division-in-polar-form-check-rotate-with-unit-phasor-2` | `58c44e0923ce7875` | **cis(−85°) (equivalently cis 275°).** For cis multiplication, the needed angle is 30° − 115° modulo 360°. | Pass | Pass. Computes the signed angular difference with modulus preserved. |
| 23 | Practice | `TRI47-122-002` | `ob8cba` | **π.** The argument in [0,2π) of the point on the negative real axis is π. | Pass | Pass. Uses the negative x-axis and the specified principal angle. |
| 24 | Reserved | `reserved-trig-polar-parametric-common-polar-curves-check-equal-offset-cardioid-2` | `883016723cf99de5` | **Circle.** r² = 7r cos θ gives (x−7/2)²+y² = (7/2)²; the polar equation also attains the origin. | Pass | Pass. Converts to Cartesian form and identifies the circle through the origin. |
| 25 | Practice | `TRI48-134-005` | `1g9yk00` | **Cosine leads sine by π/2.** cos(ωt) = sin(ωt + π/2), and ω > 0 makes positive phase a lead. | Pass | Pass. Uses the stated reference and the correct lead convention. |
| 26 | Reserved | `reserved-trig-waves-phase-combining-same-frequency-sinusoids-check-resultant-quadrature-amplitude-2` | `ff6db29194067e9e` | **65.** Amplitude is √(25²+60²) = √4225 = 65. | Pass | Pass. Uses the Euclidean norm of the quadrature coefficients. |
| 27 | Practice | `TRI49-141-007` | `1mm63el` | **All x in [0,2π) except π/2 and 3π/2.** sec x = 1/cos x, and these are the only zeros of the denominator in the interval. | Pass | Pass. Excludes both zeros of the denominator. |
| 28 | Reserved | `reserved-trig-advanced-trigonometric-series-and-approximations-check-scaled-sine-cubic-2` | `75bac7c1a8f1dd4b` | **−1/750.** The cubic term in sin u is −u³/6; substituting u=x/5 gives −x³/(6·125). | Pass | Pass. Applies the inner scale to the cubic term. |
| 29 | Practice | `TRI42-075-003` | `uyialz` | **π/6.** tan(π/6)=1/√3 and π/6 lies in the principal arctangent range. | Pass | Pass. Uses the principal arctangent value. |
| 30 | Practice | `TRI43-083-003` | `1rllyak` | **{0, π/2, π, 3π/2}.** Sine zeros contribute 0 and π; cosine zeros contribute π/2 and 3π/2. | Pass | Pass. Uses both factors to obtain every axis angle in the interval. |
| 31 | Practice | `TRI44-093-003` | `175akza` | **2.** The altitude is 10 sin 30° = 5, with 5 < a = 6 < b = 10; both B values from sin B = 5/6 are below 150°. | Pass | Pass. Uses the two intersections in the acute SSA construction. |
| 32 | Practice | `TRI47-121-008` | `1v8t0m8` | **(−6, 5π/3), equivalently (−6, −π/3).** Negating the radius requires an angle change of π modulo 2π. | Pass | Pass. Negates the radius and shifts the angle by π. |
| 33 | Practice | `TRI40-051-006` | `1p7n6ka` | **An integer multiple of π (or 180°).** csc θ = 1/sin θ, so it is undefined precisely at the sine zeros. | Pass | Pass. Uses the reciprocal and the zero at the listed angle. |
| 34 | Practice | `TRI49-146-003` | `h67etc` | **0.98.** Substituting x = 0.2 gives 1 − 0.04/2 = 0.98. | Pass | Pass. Substitutes into the requested approximation. |
| 35 | Timed 1 | `trig-timed-trigonometry-shifted-tangent-asymptote` | `29dc6f8d167c0f08` | **π/3.** Set 2x − π/6 = π/2 + kπ, so x = π/3 + kπ/2; the previous value is −π/6. | Pass | Pass. Finds the first positive asymptote from the full family. |
| 36 | Timed 1 | `trig-timed-trigonometry-inverse-tangent-composed-cosine` | `ec9269db4dd4900c` | **15/17.** The principal angle is in quadrant IV. With adjacent 15 and opposite −8, the hypotenuse is 17. | Pass | Pass. Uses the principal quadrant and the correct reference triangle. |
| 37 | Timed 1 | `trig-timed-trigonometry-same-frequency-reference-lag` | `5e18de4888b6c411` | **Lags by 3π/7.** Phase difference relative to the second wave is −π/7 − 2π/7 = −3π/7 at positive ω. | Pass | Pass. Subtracts phases in the stated reference order. |
| 38 | Timed 2 | `trig-timed-trigonometry-multiple-angle-root-count` | `c9ef2b9cd04fe376` | **4.** The interval for 4x is [0,4π), two sine periods with two crossings of 1/3 each. | Pass | Pass. Counts two crossings in each of two complete periods. |
| 39 | Timed 2 | `trig-timed-trigonometry-polar-locus-horizontal-line` | `db7ec8a3554e2805` | **The horizontal line y = −6.** The polar-to-Cartesian identity is y = r sin θ, and every point on y = −6 has a polar representation. | Pass | Pass. Uses the polar-to-Cartesian y-coordinate. |
| 40 | Timed 2 | `trig-timed-trigonometry-sine-half-angle-sign` | `06e07b9551c15bcd` | **−3/5.** θ/2 is in (π,3π/2). Take the negative square root of (1−7/25)/2 = 9/25. | Pass | Pass. Applies the negative half-angle sign and correct magnitude. |
