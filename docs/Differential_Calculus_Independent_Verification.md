# Differential Calculus independent verification

The independent audit covered **445 distinct Differential Calculus entries**, including 45 reader checkpoints. It originally recorded **442 passing answers**, **444 passing explanations**, and four review flags. Follow-up review reclassified two graded speed answers as conditional on the time unit. All six flagged items are resolved in the current source.

The [per-question register](Differential_Calculus_Independent_Verification_Register.csv) lists the independent result, matching choices or the published model answer, separate answer and explanation statuses, and review disposition for every ID and revision.

## Coverage

| Bank | Reviewed | Audited answers passed | Audited explanations passed | Flags in audited revisions |
| --- | ---: | ---: | ---: | ---: |
| Practice library | 80 | 78 | 79 | 3 |
| Reserved lesson check | 270 | 269 | 270 | 1 |
| Reserved module review | 30 | 30 | 30 | 0 |
| Timed form | 20 | 20 | 20 | 0 |
| Reader checkpoint | 45 | 43 | 45 | 2 |
| **Total** | **445** | **440** | **444** | **6** |

The 400 multiple-choice entries cover the library, all 45 reserved lesson banks, five reserved module reviews, and both 10-question timed forms. All 65 native practice stems, choice texts, keys, and explanations matched their catalog entries. The library includes 15 supplemental questions. All 45 reader checkpoints are distinct from the multiple-choice stems.

## Findings from the audited revisions

### DC-01 · Answer coverage and explanation · Low

dc03-q013 · Revision 1rlcy6v

The estimate 4.02 is correct. The stem also asks for the linearization itself. The choices supply estimates and the explanation substitutes the increment without writing L(x)=4+(x−16)/8. Supply the function with the estimate, or narrow the stem to the numerical estimate.

### DC-02 · Keyed choice wording · Low

core-math-tos-1-03 · Revision npnj8j

With the increase measured from I₀, the keyed choice follows: V(I₀+h)<V(I₀) for every sufficiently small h>0. The wording “decreases locally” can also suggest monotonic decrease throughout a neighborhood, which a negative derivative at one point does not imply. State the comparison to V(I₀) or explicitly describe the first-order change.

### DC-03 · Stem and model answer units · Low

dc03-05-checkpoint · Revision d7bfbecf9a8c3019

The second derivative is 10. The model answer uses m/s², which requires s in metres and t in seconds. The stem gives neither unit. State both units or express the model answer in position units per time unit squared.

### DC-04 · Stem and model answer units · Low

dc04-07-checkpoint · Revision bfc82fe029fef650

The speed magnitude is 13 coordinate units per unit of t. The model answer uses units/s without specifying that t is in seconds. State the time unit or express the answer per unit of t.

### DC-05 · Stem and answer units · Low

dc04-q027 · Revision 6ulzr8

At t=3, the derivative vector is (6,12) in coordinate units per unit of t, so its magnitude is 6√5 in those units. The old prompt requested a rate per second without specifying the unit of t. The current prompt gives t in seconds and identifies the common coordinate unit.

### DC-06 · Stem and answer units · Low

dc04-07:constant-velocity-speed:v1 · Revision b8f9d258df9f94da

The norm of (6,8) is 10 metres per unit of t. The current prompt specifies t in seconds, and the solution expresses the velocity components and speed in m/s.

The four original corrections were verified in the current source. The linearization question includes the linear model and the estimate, and the calibration question compares nearby voltages explicitly to V(I₀). Both previously flagged checkpoints give the time and position units needed for their answers. The revised native speed question keeps its earlier revision available for saved practice sets.

## Module follow-up

- Concavity is tested over an interval. The continuity card distinguishes an interior junction from a domain endpoint, the directional-derivative card requires differentiability, and the differentiation rules card includes the quotient rule.
- The parametric speed worked example now states metres and seconds. Curated challenge feedback addresses the right-hand limit, chain rule, circle curvature, and the already normalized direction in the corresponding questions.
- Native and supplemental practice report failed saves and offer a retry. The First-pass library follows the current lesson, module, or subject. The study total and individual lesson cards use the same section-aware progress data across tabs.
- The Differential Calculus validator checks the published review fingerprints for all 45 lessons and 65 native questions. The refreshed records retain their draft review status.

## Regression coverage

- `npm run validate:differential-calculus` checks the two timed forms, 45 lesson banks, five unit banks, formula conditions, and delayed lesson rechecks.
- `npm run smoke:differential-calculus` covers all 180 reader sections and 45 formula cards in desktop and mobile Chromium. It also checks the secant visualization, save failure and retry in both practice panels, lesson and module scope, cross-tab study totals, strict skill checks, both timed forms, and all three challenge presets.
- The all-math validator checked 7,735 current questions and 573 archived revisions, including the earlier version of dc04-q027.

## Verification method

- Solved stems in five batches before opening the shuffled choices. Recorded choice matches before comparing them with the stored keys and explanations. Compared the reader checkpoints against their published model answers and reasoning after the independent solutions were recorded. The same verifier performed all stages.
- Used exact limits, symbolic differentiation, interval and concavity checks, tangent geometry, Taylor errors, parametric derivatives, and constrained optimization. Checked units, feasible domains, and whether each response covered every part requested.
- Ran a secondary SymPy check on 1,304 of 1,600 choices across 334 questions and on 34 of the 45 checkpoint models. It found no equivalent-choice pairs among the parsed choices. The manual comparison covered the whole inventory, including the contextual meaning of the remaining checkpoint responses.
- The structural and scoring audit passed for all 7,735 Mathematics questions. The before-and-after Differential Calculus runtime fingerprint and source hashes matched.

## Audit fingerprints

- Original audited content SHA-256 `a579050e4d4fa389b7484263ea267d5ee507eb70addf5bcb1de4fdbb5819697d`
- Original precomparison batch evidence SHA-256 `a263bf2914a1b666e59e1d674a5b421ceecdfe50f3e99bae75b2ef58725387a0`
- Original register SHA-256 `26b07e43520af73c5e53dc3db564ede36731002da4e5e2a71a1bae0fd6a3cbaf`
- Register with current dispositions SHA-256 `3d2c7845519c81c01a45f6793b5a51a75e0bb6604f5018de5b710abdcdb175dc`
