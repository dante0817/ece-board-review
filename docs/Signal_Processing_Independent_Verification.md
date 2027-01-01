# Signal Processing independent verification

The original audit covered **88 distinct question records**, with **87 passing answers**, **87 passing explanations**, and two flags. The follow-up matched all 88 current answer keys and checked all six worked examples. Both question flags are resolved in the current practice bank.

The [per-question register](Signal_Processing_Independent_Verification_Register.csv) records each ID and revision, the independent result, matching choice, stored key, separate answer and explanation statuses, and review disposition. The matching choice for the conditional answer reflects the intended interpretation.

## Coverage

| Bank | Original records reviewed | Answers originally passed | Explanations originally passed | Original flags |
| --- | ---: | ---: | ---: | ---: |
| Practice library | 16 | 15 | 15 | 2 |
| Reserved lesson check | 18 | 18 | 18 | 0 |
| Reserved module review | 18 | 18 | 18 | 0 |
| Timed form | 20 | 20 | 20 | 0 |
| Active held-out mock | 16 | 16 | 16 | 0 |
| **Total** | **88** | **87** | **87** | **2** |

The 72 regular subject entries cover both practice sets, three reserved lesson banks, three reserved module banks, and both 10-question timed forms. Z-transforms, convolution, and correlation are represented in each bank. All 16 native practice items matched their catalog stems, choices, keys, and explanations. Eight are also delivered unchanged in the Mathematics TOS practice form and are counted once. The three reader lessons contain worked examples and have zero standalone checkpoints.

The original audit covered eight Signal Processing questions in each of `math-held-out-v1` and `math-held-out-form-2-v2`. The active forms are now `math-held-out-v1` and `math-held-out-form-2-v3`. All eight Signal Processing items in Form 2 v3 match those in the audited Form 2 v2.

## Findings from the audited revisions

### SP-01 · Stem, answer, and explanation · Moderate

shared-math-a-17 · Revision 18titcu

The keyed lag 3 and value −4 follow when y is zero outside indices 0 and 1. The stem supplies zero extension for x and leaves the other y samples unspecified. For example, setting y[3]=100 and all its remaining unspecified samples to zero changes rₓᵧ[1] to −199 while rₓᵧ[3] stays −4. Specify that the reference is zero elsewhere before reducing the correlation to x[ℓ]+x[ℓ+1].

### SP-02 · Stem wording · Low

shared-math-b-13 · Revision sme3m8

Time invariance gives the output y[n+3]. Remove the word “independent” from “produces independent output y[n].” It suggests a relationship between signals that the stem does not define and the solution does not use.

## Follow-up verification

- **SP-01.** Current revision `1a1bkn0` zero-extends both sequences. The unique largest magnitude is 4 at lag 3, with signed correlation −4. Revision `18titcu` remains available for saved attempts.
- **SP-02.** Current revision `t6wr5n` states the input-output relation directly and uses time invariance for the three-sample advance. Revision `sme3m8` remains available for saved attempts.
- In the annular Z-transform example, \(1/4\) and \(2\) lie on the inner and outer boundaries respectively. In the annulus, the first term uses its exterior expansion and the second uses its interior expansion.
- Each challenge hint now explains the operation asked for, including the distinction between a time advance and delay, reversal and conjugation when swapping sequences, and selecting a correlation peak by magnitude while reporting its signed value.
- If a scoped first-pass or timed-practice request cannot be written, the study tools stay on the current screen and show an alert. They clear request data left by the failed launch, and pressing the original button again retries the same scope.

Run `npm run validate:signal-processing-math` for the bank, active and archived mock forms, study coverage, and challenge feedback. Run `npm run smoke:signal-processing-math` against the running app for desktop and mobile checks. The browser suite covers both failed launches and successful retries, both timed forms, all three challenges, skill checks, and practice-save recovery.

## Original verification method

- Solved all stems before loading shuffled choices. Recorded which choices fit before opening stored keys and explanations. The independent selections matched all 88 stored keys. The same verifier performed all stages.
- Recomputed bilateral Z-transform coefficients and regions of convergence, including pole cancellation and stability. Checked linear and circular convolution, finite support and step responses, correlation lag polarity, conjugation, and peak ties.
- Recomputed 70 answer results with exact SymPy operations. The secondary comparison normalized 279 numeric or symbolic choices across 72 questions and found zero equivalent choices among them. Direct checks included the correlation counterexample for the unspecified reference samples, the left-sided impulse response coefficient, the finite pulse endpoint, and circular wraparound.
- The repository structural and scoring audit passed for all 7,735 Mathematics questions. The engineering Mathematics coverage validator and study upgrades validator passed. The before-and-after runtime fingerprint and all 31 audited source-file hashes matched.

## Audit fingerprints

- Signal Processing content SHA-256 1632b542e506741082a6d980a3d9ae30999015eb76aa79b414ab6a50eda591e3
- Independent answer evidence SHA-256 e58cdb7e84a6ad2e89e02b380297ba6be3bac616ed6cffefc6ae1280498fdc3f
- Precomparison choice evidence SHA-256 8bef5f0cbfcc35b5d16bb0cdef8537189b7e50144154f9f4b55ef0ea345aaf47
- Original register SHA-256 0d19a0cd40f6d707ca21dd78ddcbf4c01e5816db3a0e4b87b9f76f66772eb447
- Register with current dispositions SHA-256 4e6853db617e737eb69a3d6a61de3fc4f82c8a55ea583608b132cf470e61f75a
