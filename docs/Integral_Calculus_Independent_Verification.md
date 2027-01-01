# Integral Calculus independent verification

The independent audit covered **445 published Integral Calculus entries and 443 distinct stems**. It originally recorded **443 passing answers**, **441 passing explanations**, and six review flags. Follow-up review identified four more items with an unspecified region or time unit. All ten flagged items are resolved in the current source.

The [per-question register](Integral_Calculus_Independent_Verification_Register.csv) lists the independent result, matching choices or published model answer, separate answer and explanation statuses, and review disposition for each ID and revision. For a conditional item, a matching choice is valid under the documented assumption.

## Coverage

| Bank | Entries reviewed | Audited answers passed | Audited explanations passed | Flags in audited revisions |
| --- | ---: | ---: | ---: | ---: |
| Practice library | 80 | 77 | 78 | 4 |
| Reserved lesson check | 270 | 270 | 270 | 1 |
| Reserved module review | 30 | 30 | 30 | 0 |
| Timed form | 20 | 20 | 20 | 0 |
| Reader checkpoint | 45 | 42 | 42 | 5 |
| **Total** | **445** | **439** | **440** | **10** |

The 400 multiple-choice entries cover the library, all 45 reserved lesson banks, five reserved module reviews, and both 10-question timed forms. All 65 native practice stems, choice texts, keys and explanations matched the catalog. The library includes 15 supplemental questions.

The reader has 43 checkpoint stems unique to the reader and two repeated from practice. `ic02-07-checkpoint` repeats `ic02-q038`, and `ic02-09-checkpoint` repeats `ic02-q039`. The independent and published answers agree for both pairs. Each published explanation has a row in the register, and each repeated stem counts once in the distinct total.

## Findings from the audited revisions

### IC-01 · Stem, answer and explanation · Moderate

ic03-q039 · Revision 179diod

The upper bound establishes convergence if f is Riemann integrable on every finite subinterval. The stated inequalities alone allow f(x)=x⁻⁴ on rational inputs and f(x)=0 on irrational inputs, so a finite-interval Riemann integral need not exist. State the local integrability assumption.

### IC-02 · Explanation · Low

ic03-q047 · Revision 84gvj5

The keyed criterion p>1 is correct. The antiderivative x^(1−p)/(1−p) used in the explanation is valid only for p≠1. Handle p=1 separately with ln x, whose limit at infinity is unbounded.

### IC-03 · Stem · Low

ic03-04:divergent-lower-bound:v1 · Revision 0ff7b752240b16e9

The harmonic lower bound rules out a finite integral. To conclude that the finite-cutoff integrals diverge to +∞ in the ordinary improper-integral sense, state that f is integrable on every finite subinterval.

### IC-04 · Explanation · Low

ic03-01-checkpoint · Revision 0a239020027f9a77

The model value 1/2 is correct. The explanation instructs the reader to integrate −1/(2x²) again. Use −1/(2x²) as the antiderivative of 1/x³, then evaluate it from 1 to a finite cutoff and let the cutoff tend to infinity.

### IC-05 · Stem, model answer and explanation · Moderate

ic03-04-checkpoint · Revision d9c6d0f10d6e0d75

The comparison with 1/x³ proves convergence when f is locally Riemann integrable. The bound also permits f(x)=x⁻³ on rational inputs and f(x)=0 on irrational inputs. State integrability on each finite subinterval.

### IC-06 · Stem · Low

ic02-05-checkpoint · Revision bfea5915f215235c

The model substitution x=4 tan θ is correct for √(16+x²). The condition a>0 refers to no variable in the stem. Remove it, or state the general form √(a²+x²) and use x=a tan θ. For the stated radical, choosing −π/2<θ<π/2 gives 4 sec θ.

### IC-07 · Stem, model answer and explanation · Moderate

ic04-02-checkpoint · Revision 8e6c946715db235e

The line segment traces a surface when rotated. The keyed volume 9π assumes the region 0≤y≤x, 0≤x≤3. The revised prompt specifies that region, and its explanation derives the volume from disks of radius x.

### IC-08 and IC-09 · Stem and answer units · Low

ic01-q035 · Revision 1nkih40 and ic01-q038 · Revision lc2qpf

The position 10 m and velocity 11 m/s require time in seconds. The revised stems give the time convention before grading. The archived revisions remain available for previously saved practice sets.

### IC-10 · Stem and model answer units · Low

ic01-09-checkpoint · Revision f7016a27b4b8c3c6

The position is 16 m after three seconds. The revised checkpoint and the corresponding worked example both specify seconds.

The six original corrections were verified in the current source. The comparison questions and checkpoint state the finite-interval integrability conditions, the power-tail solution treats p=1 separately, the infinite-interval checkpoint evaluates the antiderivative at a cutoff, and the tangent substitution checkpoint supplies its scale and angle range.

## Module follow-up

- The order-of-integration lesson states a Fubini condition and uses continuous functions in its examples. Both comparison cards require Riemann integrability on finite cutoff intervals and a separate check of any earlier interval.
- The pressure lesson uses actual plate area and identifies the vertical-strip shortcut. The inverse-trigonometric reference includes both antiderivatives and their domains. The radical reference includes sine, tangent, and secant substitutions with branch conditions.
- The two logarithmic worked examples and checkpoint answers render their mathematical notation. The timed challenge uses the right-hand limit for the lower-endpoint singularity.
- The validator checks review fingerprints for all 45 Integral Calculus lessons and 65 native questions. Updated fingerprints retain the existing draft flags.

## Regression coverage

- `npm run validate:integral-calculus` covers the two timed forms, 45 reserved lesson banks, five module banks, delayed rechecks, review fingerprints, the revised mathematical conditions, and archived attempts.
- `npm run smoke:integral-calculus` checks all 180 reader sections and 45 formula cards in desktop and mobile Chromium. It also covers the corrected checkpoint displays, Riemann-sum slider, practice save recovery and scope, cross-tab tracking, strict skill checks, both timed forms, and all three challenge presets.

## Verification method

- Solved stems in five batches before opening shuffled choices, then recorded choice matches before comparing them with the stored keys and explanations. Compared the reader checkpoints against their published model answers and reasoning after recording independent solutions. The same verifier performed all stages.
- Used differentiation to verify antiderivatives, exact integration and independent substitutions for definite integrals, one-sided limits for improper integrals, geometric region checks, and dimensional analysis for applications.
- Ran a secondary SymPy check on 1,272 of 1,600 listed choices across 328 questions and on 30 of 45 checkpoint models. It found no equivalent-choice pairs among the parsed choices. The manual comparison covered the entire inventory.
- The structural and scoring audit passed for all 7,735 Mathematics questions. The calculus validator passed its timed-form, lesson-bank and recheck checks. The before-and-after Integral Calculus runtime fingerprint and all 19 source file hashes matched.

## Audit fingerprints

- Original audited content SHA-256 855ddd48a29ef407778d073301c667cc034ccf50c121576c450e9f790d0bf1cd
- Original precomparison batch evidence SHA-256 a615441fd30033e8b7507c86e8ea6dc4499fd710f67d1044181fc6da9be5e9db
- Original register SHA-256 c303a827d6abe828ff8163f77d6240f8bc3619bca571868b67ec0fd166369551
- Register with current dispositions SHA-256 ba54400bc9f4d0af05ad63885e1bfe08835d99c06ff16fc0b8a00c8a3757c039
