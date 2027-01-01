# Algebra independent verification

Reviewed **2,350 distinct Algebra entries**, including 278 lesson checkpoints. **2,346 answers** and **2,344 published explanations or worked responses** passed. **Nine issues** were recorded in the audited revisions. All nine are addressed in the current source. The before-and-after content fingerprints of the original audit match.

The [per-question register](Algebra_Independent_Verification_Register.csv) records every reviewed ID and revision, the independent result, the matching choices or model answer, separate answer and reasoning statuses, and the review disposition.

## Coverage

| Bank | Reviewed | Answer passed | Published reasoning passed | Issues in audited revisions |
| --- | ---: | ---: | ---: | ---: |
| Practice library | 1,082 | 1,079 | 1,079 | 4 |
| Mock | 28 | 28 | 28 | 0 |
| Timed | 15 | 15 | 15 | 0 |
| Speed drill | 8 | 8 | 8 | 0 |
| Rational quiz | 5 | 5 | 5 | 0 |
| Reserved check | 910 | 909 | 908 | 4 |
| Real Numbers check | 24 | 24 | 24 | 0 |
| Lesson checkpoint | 278 | 278 | 277 | 1 |
| **Total** | **2,350** | **2,346** | **2,344** | **9** |

The inventory also confirmed that 198 mock appearances match their library originals in stem, choices, key and explanation. Each mirrored question is counted once. The 278 checkpoints include 103 with a separate explanation and 175 where the published model answer contains the available reasoning.

## Findings from the audited revisions

### ALG-01 · Answer convention · Low

`reference:top-factoring:q-fac-7` · Revision `1hstmab`

The keyed factorization 3x²(2x−3) extracts the full integer monomial GCF. The listed x²(6x−9) is also a product of real linear factors, counting multiplicity, if nonzero constants are left absorbed into the factors. Specify that the full integer GCF should be extracted, or use a distractor with a remaining nonlinear reducible factor.

### ALG-02 · Answer and explanation · Moderate

`reference:top-complex-numbers:q-cx-49` · Revision `1bgfcax`

The wrapped phase difference is −20°. It means the current lags under exp(+jωt) and leads under exp(−jωt). Both choices appear, and the stem gives the order of subtraction without giving the time convention. State the intended convention in the stem and explanation.

### ALG-03 · Answer and explanation · Moderate

`reference:top-complex-numbers:q-cx-52` · Revision `3f0pt0`

The stated phasors give Z=6∠−30°=3√3−j3 Ω. Its reactance is capacitive under exp(+jωt) and inductive under exp(−jωt). Only the first convention has an exact listed option. State exp(+jωt) when asking for the reactance type.

### ALG-04 · Explanation · Low

`reference:top-polynomial-functions:q-pfun-3` · Revision `18w4j4z`

The explanation says “synthetic division by 1.” The divisor is x−1. The synthetic input is 1. The quotient and remainder agree with the calculation.

### ALG-05 · Stem · Low

`ind-graph-pf-required-powers-v2` · Revision `813ff3d669904aa1`

The stem names the template “for (3x + 4)⁵” without placing the expression in a denominator. State that the denominator contains (3x + 4)⁵ as a factor. Its five powers each supply a term in the standard template.

### ALG-06 · Keyed choice wording · Low

`ind-graph-quadeq-direct-factor-choice-v2` · Revision `046f75ca7b15a235`

The keyed instruction says to set “both factors equal to zero.” As simultaneous conditions, 3x=0 and x−5=0 have no common solution. Use “set each factor equal to zero separately” or explicitly connect the branches with “or.” The worked reasoning gives the intended two roots.

### ALG-07 · Explanation · Low

`ind-graph-ordop-recognize-a-swap-v1` · Revision `083dbb3ccacab746`

The explanation refers to “the last choice” when it means 7q=(7q)·1. The app can shuffle these choices, so the explanation can point to a different statement. Name the equation directly.

### ALG-08 · Explanation · Low

`ind-graph-ordop-recognize-regrouping-v1` · Revision `de585a5dc4c30f5a`

The explanation says “the first move” when it means (2·3)·5=2·(3·5). The app can shuffle the choices. Identify the regrouped expression directly.

### ALG-09 · Explanation · Low

`cx-ac-check` · Revision `26a6e74b9495e786`

Dividing the given voltage by the substituted impedance gives 2∠90° A RMS. The current leads under exp(+jωt) and lags under exp(−jωt). State the convention when interpreting the phase.

The current references specify the full integer GCF, the positive-exponential phasor convention, and the synthetic input. The reserved questions now identify the denominator power, solve the two zero-product branches separately, and refer to equations directly in feedback. The Complex Numbers checkpoint now states the phasor convention. The register retains the original stems, revisions, and verification results with the updated dispositions.

## Verification method

- Reconciled the scope with the repository’s Algebra bank audit. The review covered all 2,072 multiple-choice items and 278 checkpoints in the distinct inventory.
- Worked in 15 batches. Recorded an independent result from each stem before comparing its shuffled choices with the stored key. The work combined exact arithmetic, symbolic algebra and direct derivation. Read the surrounding lesson for checkpoints that refer to a graph or previous worked example. The same verifier performed the stages, and earlier repository work exposed some examples.
- Checked the published explanation or worked response against the independent result, including domain exclusions, branch selection, units, matrix dimensions, phase conventions and intermediate algebra. Recomputed discrepancies directly when a parser result or a recorded simplification disagreed.
- Ran a secondary SymPy comparison on 5,232 of the 8,288 listed choices. It surfaced 20 candidate pairs. Manual review distinguished form-sensitive cases, such as incomplete factorizations, matrix dimensions and repeating decimals, and retained the factorization wording flag.
- Reproduced both choice-order issues using the application’s option shuffle. The repository’s structural and scoring audit passed for all 7,735 Mathematics entries.
- Compared runtime inventory snapshots by item ID, revision, stem, key, explanation and choice texts. Canonical ordering removed variation from mock generation. The 198 mirror records also matched.

## Audit fingerprints

- Algebra content SHA-256 `6997cf89b47c70be1cf208155a6fabd57286018a4bf5d3a4276a8c209d26289f`
- Precomparison batch evidence SHA-256 `70adf9d3bed25965002d19e09073f6137ec7786916ea1a6ac4074105065e942f`
- Original register SHA-256 `81b9edf44335e0f68b7679744c5befb212cf8fb79b1dfa9d467a99271abb6401`
- Register with current dispositions SHA-256 `dfa6a5541be1be4781eaafc8d58b13441666aca409a203344a28be9530620155`
