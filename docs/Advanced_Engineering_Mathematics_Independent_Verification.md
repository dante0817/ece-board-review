# Advanced Engineering Mathematics independent verification

The original audit covered **548 published entries across 499 distinct stems**, with **542 passing answers**, **539 passing explanations**, and 14 review flags. The follow-up reviews resolved those flags and seven additional content findings. All 21 dispositions in the register are resolved in the current source.

The [per-question register](Advanced_Engineering_Mathematics_Independent_Verification_Register.csv) preserves the audited stems, revisions, and answer and explanation statuses alongside current dispositions. A conditional match depends on the assumption in its review note.

## Coverage

| Bank | Entries reviewed | Audited answers passed | Audited explanations passed | Original flags |
| --- | ---: | ---: | ---: | ---: |
| Practice library | 113 | 110 | 107 | 9 |
| Reserved lesson check | 294 | 291 | 291 | 5 |
| Reserved module review | 42 | 42 | 42 | 0 |
| Timed form | 20 | 20 | 20 | 0 |
| Board-style diagnostic | 30 | 30 | 30 | 0 |
| Reader checkpoint | 49 | 49 | 49 | 0 |
| **Total** | **548** | **542** | **539** | **14** |

The 469 entries in the Mathematics bank cover the practice library, all 49 reserved lesson banks, seven reserved module reviews, and both 10-question timed forms. The additional scope includes the two nonoverlapping 15-question board-style diagnostic forms and the 49 reader checkpoints. Each checkpoint repeats a practice stem and has a separate register row for its published model answer and explanation.

All 98 native practice stems, choices, keys and explanations matched the catalog. The library includes 15 additional core practice items.

## Findings from the audited revisions

### AEM-01 · Published condition · Low

aem02-01-q01 · Revision kp2ldt

The geometric series diverges because its ratio is 2, as the worked step says. Replace “zero terms alone do not guarantee convergence” with “Terms tending to zero are necessary but insufficient for convergence.” The harmonic series illustrates the distinction.

### AEM-02 · Stem · Low

aem02-05-q01 · Revision qzyc3v

The differential equation is second order, and matching ν²=4 gives nonnegative Bessel order 2. Both readings happen to give the keyed 2. Specify “nonnegative Bessel order” to match the explanation.

### AEM-03 · Stem · Low

aem03-04-q01 · Revision gt0cbm

The Fourier sum is 4 under the Dirichlet conditions, which are supplied in the published conditions and the lesson. The standalone stem gives only the one-sided limits. State the convergence hypotheses, for example by specifying a piecewise smooth periodic function.

### AEM-04 · Stem, answer and explanation · Moderate

aem06-03-q01 · Revision 1mx06tx

The normalized centered second-derivative stencil is [f(x+h)−2f(x)+f(x−h)]/h²=6. The unscaled centered second difference instead equals 6h². Specify the quotient or ask for the centered approximation to f″. The reader supplies the quotient in its lesson formula.

### AEM-05 · Published condition · Low

aem06-04-q01 · Revision qpbg9w

The trapezoid gives 1/2 exactly for f(x)=x. The claim that a single-panel trapezoid “has large error on curved functions” is too broad. For f(x)=x+εx² on [0,1], the error is ε/6 and can be arbitrarily small. Describe its dependence on interval width and curvature.

### AEM-06 · Stem, answer and explanation · Moderate

aem07-03-q01 · Revision ju4782

Newton on the stationary equation f′=0 gives 5. Newton applied directly to f=0 gives 3. Both are listed. Specify the stationary equation or the Newton optimization update in the standalone practice stem. The reader supplies that update in its lesson formula.

### AEM-07 · Explanation · Low

aem01-06-q02 · Revision cjrrqy

The rms current phasor is 2∠36.87° as keyed. Interpreting this positive phasor angle as a time lead requires the e^(+iωt) convention. Name the convention or stop at the signed phasor angle.

### AEM-08 · Published condition · Low

aem02-01-q02 · Revision jh68v5

The geometric sum is 1. Replace the repeated “zero terms alone” wording with “Terms tending to zero are necessary but insufficient for convergence.”

### AEM-09 · Answer coverage · Moderate

core-math-tos-4-02 · Revision 1aq0k7j

The explanation gives the modulus and the four arguments. The keyed choice gives only the two positive-real-part roots. The full set is √2(1+i), √2(−1+i), √2(−1−i), and √2(1−i). Either ask only for the positive-real-part roots or provide a choice covering the entire requested set.

### AEM-10 · Stem, answer and explanation · Moderate

aem01-06:purely-capacitive-phase:v2 · Revision 28348bcae16565c5

Dividing by 8i makes the current phasor angle 90° below the voltage angle. The current lags under e^(+iωt) and leads under e^(−iωt). Both choices are listed. Specify the time convention or ask for the signed phasor angle difference.

### AEM-11 · Stem, answer and explanation · Moderate

aem03-06:inverse-normalization:v1 · Revision 2d6b7f1642951355

At t=3 the factor is e^(3iω) inside the integral when 1/(2π) is outside. Folding that normalization into the integrand gives the keyed e^(3iω)/(2π). Both forms are listed. Write the inverse as a single integral with no outside prefactor, or ask for the exponential factor alone.

### AEM-12 · Stem, answer and explanation · Moderate

aem03-06:inverse-normalization:v2 · Revision e6c1bf231789fc3d

At t=5 the exponential factor is e^(5iω). It becomes e^(5iω)/(2π) when the normalization is placed inside the integral. Both forms are listed. State where the normalization is to appear.

### AEM-13 · Distractors · Low

aem07-02:golden-retained-width:v1 · Revision 5cce2ad7a3c94012

The retained width is 3τ. Since τ²=1−τ, the listed distractors 3τ² and 3(1−τ) are the same width. Replace one distractor with a distinct value.

### AEM-14 · Distractors · Low

aem07-02:golden-retained-width:v2 · Revision 09f38df95c6139ae

The retained width is 5τ. Since τ²=1−τ, the listed distractors 5τ² and 5(1−τ) are the same width. Replace one distractor with a distinct value.

## Follow-up verification

- **AEM-01 and AEM-08.** The series material distinguishes the necessary zero-term limit from sufficient convergence conditions.
- **AEM-02 through AEM-06.** The reader checkpoints now use the corrected practice stems, answers, and explanations for Bessel order, Fourier jumps, the normalized centered stencil, trapezoidal integration, and the Newton stationarity equation. The Bessel and Fourier worked examples also state their assumptions.
- **AEM-07 and AEM-09 through AEM-14.** The phasor items specify the time convention, the fourth-root item gives the full set and the requested subset, the inverse Fourier items put the normalization inside the integral, and the golden-section distractors have distinct values.
- **AEM-15 and AEM-16.** The forward-difference question and reader checkpoint both request the quotient. They distinguish the sample change 0.21 from the derivative estimate 2.1.
- **AEM-17.** The Hessian test now states the stationary-point hypothesis and distinguishes the inconclusive semidefinite case. The trapezoid reference gives the error bound under a continuous second derivative, and the heat-mode challenge explains how to find the half-life.
- The native panel keeps a correction in the saved mistake list until storage succeeds. Retry submits the pending answers to the latest saved history. First-pass practice carries across the selected topic or module, diagnostic navigation focuses the chosen solution, and conditions render their math notation.
- The library keeps five prior revisions from these follow-ups for saved sessions. The diagnostic still has 30 candidates in two disjoint forms, and the scored selector has zero approved AEM items.

## Numerical Methods follow-up

This review covered AEM05–AEM07. It checked the 20 lessons and their formula references, and independently checked 217 keys across native and supplemental practice, reserved checks, diagnostics, timed practice, and held-out forms.

- **AEM-18 and AEM-19.** With the original choices for `aem06-02-q01`, the distractor $h$ could equal the key at $h=2$. The practice and reader now explicitly request the centered first-derivative quotient in exact arithmetic. The numerator is $4h$ and the denominator is $2h$. The practice choices are four distinct constants.
- **AEM-20.** The Gauss–Seidel lesson, formula card, and practice conditions name strict row diagonal dominance as a sufficient condition for convergence. The worked sweep checks that the residual infinity norm decreases from $9$ to $19/12$.
- **AEM-21.** The error lesson, variable legend, formula card, and practice conditions distinguish actual absolute error with an exact reference, discrepancy with an approximate reference, and an upper bound on the actual error.
- Supplemental practice and skill checks follow the selected AEM module. Supplemental grading survives changes of module. Formula recall, flashcards, and notes follow the lesson in the reader, with unsaved note edits kept under their own lessons while the study-aids panel is open.

## Regression coverage

- `npm run validate:advanced-engineering-math` checks the 49 synchronized reader checkpoints, 98 native questions, 113 library items, 294 reserved lesson items, seven module reviews, both timed forms, both diagnostic forms, the updated conditions, and saved revision compatibility. It evaluates the centered quotient at positive and negative step sizes and checks the supplemental inventory for AEM05–AEM07.
- `npm run smoke:advanced-engineering-math` runs against the running app in desktop and mobile Chromium. It exercises all 147 reader sections and 49 formula cards, save failure and retry, cross-tab history, practice scope, strict skill checks, both timed forms, all three challenges, and both diagnostic forms. The Numerical Methods case checks keyboard selection, the four centered-difference choices, module scope in practice and skill checks, and lesson scope in study aids.

## Original verification method

- Solved stems in seven batches before opening the shuffled choices. Recorded which choices fit before opening the stored keys and explanations. Compared the reader checkpoints with the recorded independent solutions. The same verifier performed all stages.
- Checked exact arithmetic, sign and phase conventions, series and transform normalization, PDE residuals and boundary conditions, matrix solutions, numerical stencil definitions, and optimization conditions. Accepted the reader’s explicitly defined stencil and Newton optimization conventions for the contextual checkpoint responses.
- Ran a secondary SymPy comparison of 1,642 of the 1,996 choices across 422 questions and 33 reader checkpoint models. The comparison found two pairs of equivalent incorrect choices in the golden-section questions. Manual review covered every choice. Direct symbolic checks also corroborated complex roots, Fourier integrals, a heat equation solution, a nodal solve, finite differences, and the two Newton interpretations.
- The repository’s structural and scoring audit passed for all 7,735 Mathematics questions. The Advanced Engineering Mathematics validator also passed. The before-and-after runtime fingerprint and all 19 source file hashes matched.

## Audit fingerprints

- Original audited content SHA-256 72129dc872fb8a04658f778242fac987fc6bbcee28aef6c64aa40988c32186f8
- Original precomparison batch evidence SHA-256 398dbc78f292870cfb3b669763e1d65bfa6c7a646cb99055e294e92aea78088a
- Original register SHA-256 845e753c60e859799490df9b5bd2e8317850d6179508b5a31544f07e323afd35
- Register with current dispositions SHA-256 854832de9f108de7fecbafbc1cf2209c43b9c317d7f1569198b43077ae7f0ac3
