# PRC Mathematics mocks · Form 1 and Form 2 audit

Both forms match the [PRC Mathematics Table of Specifications](https://www.prc.gov.ph/sites/default/files/EE2022-10%20TOS.pdf#page=1) across all 32 subtopics and four cognitive levels. The review compared problem structure, solution steps and concepts at each subtopic. A wording scan helped identify candidates, then manual comparison distinguished shared curriculum from questions that trained the same solution.

## Blueprint balance

| Course | Knowledge per form | Comprehension per form | Application per form | Analysis per form | Total per form |
|---|---:|---:|---:|---:|---:|
| Differential calculus | 1 | 3 | 8 | 3 | 15 |
| Integral calculus | 2 | 4 | 6 | 3 | 15 |
| Differential equations | 1 | 2 | 10 | 2 | 15 |
| Advanced engineering mathematics | 0 | 0 | 10 | 5 | 15 |
| Engineering data analysis | 2 | 3 | 6 | 4 | 15 |
| Electromagnetics | 3 | 1 | 0 | 5 | 9 |
| Signals and signal processing | 2 | 3 | 0 | 3 | 8 |
| Feedback and control | 0 | 3 | 0 | 5 | 8 |
| **Total** | **11** | **19** | **40** | **30** | **100** |

Each form has 30 easy, 40 moderate and 30 difficult slots and a four-hour timer. The clearest differences were concentrated in Form 2’s numerical integration, PDE and control analysis tasks. For example, Form 1 required comparing the decay rates of two eligible pole pairs, while Form 2 could be solved with the basic stability rule alone. In some other slots the original pair used different wording but tested closely related solution steps, such as Taylor polynomials and rational antiderivatives.

## Flagged items

Numbers are the authored bank slots. The interface shuffles the question order.

| Form 2 slot | Issue and Form 1 comparison | Revised problem |
|---|---|---|
| 007 | Both 007 items directly used a quadratic Taylor polynomial. Form 2 also stopped at identifying a coefficient. | Calculate the difference between quartic and quadratic approximations using higher derivatives of a periodic signal. |
| 021 | Both 021 items checked rational antiderivatives by identifying a logarithmic contribution. | Reconcile two reported integrals and endpoint readings by combining substitution and integration by parts. |
| 023 | Form 2 used a single power antiderivative. Form 1 used a substitution and two integration-by-parts steps. | Evaluate a convergent difference whose component integrals diverge separately. |
| 045 | Both 045 items inferred a parameter from the long-term response and inverted a rational transform. | Infer an LTI impulse response from a measured jump, final value and decay rate. |
| 048 | Form 2 extracted values from a supplied Fourier coefficient formula. Form 1 used a recurrence after identifying the polynomial degree. | Compute two Fourier coefficients by integration by parts. |
| 054 | Form 2 applied known modal decay rates directly. Form 1 tested whether two modes could satisfy the same PDE. | Use two sensor positions to identify a mode invisible at the midpoint and reconstruct both initial amplitudes. |
| 056 | Both 056 items reduced a generic three-variable linear system by substitution or elimination. | Estimate the slope, baseline and offset of a shielded sensor from paired calibration models. |
| 068 | Form 1 defined power and Form 2 defined its complement at the same alternative. Seeing either item could supply the other’s answer. | Identify a point null hypothesis. |
| 074 | Form 2 repeated the interaction concept assessed directly in its own 073. | Use replicated center runs to distinguish curvature from a corner interaction in a factorial design. |
| 081 | Form 2 only checked two supplied dot products. Form 1 optimized a directional derivative under a movement constraint. | Reconstruct a gradient from directional measurements and maximize it over the permitted half-plane. |
| 088 | Both 088 items interpreted filter behavior through sums of taps. Form 2 also used a tap sum in 085. | Determine convolution symmetry when one factor is even and the other is odd. |
| 094 | Form 2 only needed the standard signs of quadratic coefficients. Form 1 compared two different pole pairs after solving for gain. | Combine a strict left-half-plane margin with the requirement for complex poles. |
| 097 | The original Form 2 item extrapolated one exponential ratio. Form 1 compared the transient shapes of two models. | Reconstruct mode weights for two overdamped models and identify which exceeds a specified response threshold. |
| 099 | Both 099 items used disturbance-to-output gain at DC in a feedback loop. | Compare the pole and DC gain when an amplifier is moved from inside the loop to after the feedback pickoff. |

The review retained related items whose tasks differ in a material way. For example, Form 1 item 084 determines circulation from the orientation of an ellipse using Stokes’ theorem. Form 2 item 084 determines outward flux across an open cylinder and accounts for its missing caps. Both test integral theorems through different physical quantities and calculations. The high wording score for Form 1 item 038 and Form 2 item 034 reflects standard initial-value wording. The items require a repeated-root Euler equation and separation of a first-order nonlinear equation, respectively.

The difficulty judgment reflects the mathematics each item requires. Comparable performance by students has yet to be measured.

## Independent verification

A separate AI solver received only stems and shuffled choices. All 14 final choices matched the authored answers by option text, and the reviewer independently assigned the same cognitive levels. Follow-up blind checks covered the revised premises, the more demanding analysis tasks and the replacement Fourier pulse. Scoring was enabled only after those checks.

The revised questions carry new IDs and Form 2 has a new scoring revision. Original Form 2 attempts remain valid under their original revision.

| Slot | Cognitive level | Verified answer | Independent check |
|---|---|---|---|
| 007 | Application | 1/24 | Writing h = t-t_0 gives x(t) = cos(2h). The cubic term vanishes and the added fourth-degree term is (2h)^4/24 = 1/24 at h = 1/2. |
| 021 | Analysis | I=4 and J=3 | Substituting u = 1-x shows J = integral_0^1 f(x) dx. Integration by parts gives I = 7-J because the boundary term at zero vanishes. Solving with I-J = 1 gives I = 4 and J = 3. |
| 023 | Application | ln 4 | The antiderivative ln(x/(x+3)) approaches zero at infinity and is -ln(4) at x = 1. |
| 045 | Analysis | 3δ(t)−8e⁻⁴ᵗu(t) | The jump, final value, and half-life give step response [1+2exp(-4t)]u(t). Its distributional derivative is 3delta(t)-8exp(-4t)u(t). |
| 048 | Application | 2−2/π and 3/2 | Only 0<t<pi/2 contributes. Integration by parts gives b_n = (2/pi)[pi/n-(pi/2)cos(n pi/2)/n-sin(n pi/2)/n^2], so b_1 = 2-2/pi and b_2 = 3/2. |
| 054 | Analysis | π/4 and π/2, with A=4 and B=512 | Each outer sensor gives A/2+B/512 = 3. The midpoint gives A/2-B/512 = 1, independent of either outer sensor. The listed outer-midpoint pair gives A = 4 and B = 512. |
| 056 | Application | 4 and 24 | The unshielded readings give m = 3 and b = 2. The shield adds c = 15-11 = 4, giving 3(6)+2+4 = 24. |
| 068 | Knowledge | Point null hypothesis | The term for a null hypothesis fixing the parameter at a specified value is point null hypothesis. |
| 074 | Analysis | Curvature away from the fitted plane, with zero corner interaction contrast. | The corner interaction contrast is 8-12-12+16 = 0. The corner plane predicts 12 at the center, while the exact center mean is 15. |
| 081 | Analysis | (1,0), rate 2 | The two derivatives imply gradient (2,3). Since v_x <= 1 and v_y <= 0, the rate 2v_x+3v_y is at most 2, attained by (1,0). |
| 088 | Comprehension | Odd, because reversing time preserves the input and reverses the sign of the impulse response. | Reversal preserves the even input and negates the odd impulse response, so the reversed convolution is the negative of the original. |
| 094 | Analysis | 1<K<1+2√2 | Nonreal roots have real part -(K+3)/2, so K > 1. Their discriminant is (K-1)^2-8 and must be negative, giving 1 < K < 1+2sqrt(2). |
| 097 | Analysis | Only A, with 11/16. | Initial value and slope give a = b = 1/2 and c = 2/3, d = 1/3. At ln(2), y_A = 11/16 > 2/3 while y_B = 31/48 < 2/3. |
| 099 | Analysis | A: pole −9 and gain 8/9. B: pole −5 and gain 8/5. | The inside gain changes the feedback denominator, giving 8/(s+9). The outside gain only scales the reported transfer, giving 8/(s+5). |

