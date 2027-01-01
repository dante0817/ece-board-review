# Control Systems independent verification

The original audit reviewed **88 distinct question records**. **87 answers** and **87 explanations** passed, with two flags. Both original flags and one follow-up explanation finding are resolved. A follow-up check matched all **88 current answer keys** and verified all **six reader worked examples**.

The [per-question register](Control_Systems_Independent_Verification_Register.csv) records each ID and revision, the independent result, matching choice, stored key, separate answer and explanation statuses, and review disposition. The matching choice for the conditional answer reflects the intended interpretation.

## Coverage

| Bank | Records reviewed | Answers passed | Explanations passed | Original flags |
| --- | ---: | ---: | ---: | ---: |
| Practice library | 16 | 16 | 16 | 1 |
| Reserved lesson check | 18 | 18 | 18 | 0 |
| Reserved module review | 18 | 18 | 18 | 0 |
| Timed form | 20 | 20 | 20 | 0 |
| Active held-out mock | 16 | 15 | 15 | 1 |
| **Total** | **88** | **87** | **87** | **2** |

The 72 regular subject entries cover both practice sets, three reserved lesson banks, three reserved module banks, and both 10-question timed forms. Poles and zeros, transient response, and block diagrams and signal-flow graphs are represented in each bank. All 16 native practice items matched their catalog stems, choices, keys, and explanations. Eight are also delivered unchanged in the Mathematics TOS practice form and are counted once. The three reader lessons contain worked examples and have zero standalone checkpoints.

The original audit covered eight Control Systems questions per held-out form in `math-held-out-v1` and `math-held-out-form-2-v2`. The active forms are now `math-held-out-v1` and `math-held-out-form-2-v3`, each with eight Control Systems questions. Form 2 v3 replaces the item flagged in CS-02.

## Findings from the audited revisions

### CS-01 · Stem and answer wording · Low

shared-math-a-20 · Revision 1tss4qr

The time to reach a residual fraction f is −τ ln f, so doubling τ doubles that time for a nonzero initial deviation and 0<f<1. State those conditions in the question or narrow “any fixed fraction” to an attainable positive fraction below 1.

### CS-02 · Stem, answer, and explanation · Moderate

math-mock-holdout-b-093 · Revision math-held-out-form-2-v2

The keyed BIBO-stable answer follows for a causal proper rational transfer with the listed poles. The stem says the transfer has a zero at +1 and leaves properness unstated. For example, (s−1)(s+1)(s+3)/[(s+2)(s+5)] has the listed poles and a zero at +1, but its polynomial part s−4 contains a differentiator, so a bounded step produces an impulse. Add “proper” to the stem, as the explanation already assumes.

## Follow-up verification

- **CS-01.** Current practice revision `19xese7` specifies a nonzero initial deviation and a residual fraction strictly between zero and one. Revision `1tss4qr` remains available for saved attempts.
- **CS-02.** Active Form 2 v3 item `math-mock-holdout-b-093-r3` says the causal transfer is proper. Its explanation ties BIBO stability to the two left-half-plane poles and distinguishes the effect of the right-half-plane zero. The original Form 2 v2 remains available by revision.
- **CS-03.** Digital-filter item `shared-math-b-19` now uses $H(1)=0$ to select $a=1$ before identifying the pole at $z=0.8$. The explanation also shows that $a=0.8$ cancels the factor and passes DC. The keyed alternating-input gain is still $10/9$. Revision `eehjtz` remains available alongside current revision `ztk60j`.
- The peak-time and overshoot guidance specifies a step response from rest, including in the worked example and formula variable notes. The feedback guidance preserves the algebraic sign of (H) and applies the stated summing-junction sign separately.
- All 15 curated challenge hints now address their assigned questions. The checks cover sustained oscillation from simple imaginary-axis poles, digital-filter gains at $z=1$ and $z=-1$, damping and free decay, and block and signal-flow reductions.
- Scheduled review stays in the catalog and shows a retry alert if writing its request fails. Partial request data is cleared, and retry opens the same due scope. Desktop and mobile smoke checks exercise failures early and late in the write sequence.

`npm run validate:control-systems-math` passed all 25 shared Mathematics subtests, the active and historical held-out mock checks, the subject coverage checks, and the study upgrades. `npm run smoke:control-systems-math` passed five checks each on desktop and mobile, covering the reader and blueprint, scheduled review, scoped practice and save recovery, feedback for all three challenges, a strict skill check, and both timed forms. The full Mathematics bank validator also passed all 7,735 questions.

## Original verification method

- Solved all stems before loading shuffled choices. Recorded which choices fit before opening stored keys and explanations. The independent selections matched all 88 stored keys. The same verifier performed all stages.
- Recomputed transfer poles and zeros, BIBO and internal-stability distinctions, first- and second-order transients, and peak and settling measures. Checked feedback signs, disturbance and feedforward injection points, graph determinants, and non-touching loop products.
- Recomputed 71 answer results with exact SymPy operations. The secondary comparison normalized 273 numeric or symbolic choices across 71 questions and found zero equivalent choices among them. Direct checks included the improper-transfer counterexample, an inverse-Laplace overshoot calculation, the two feedback gains that give the same damped frequency, and independent signal equations for the graph gains.
- The repository structural and scoring audit passed for all 7,735 Mathematics questions. The engineering Mathematics coverage validator and study upgrades validator passed. The before-and-after runtime fingerprint and all 31 audited source-file hashes matched.

## Audit fingerprints

- Control Systems content SHA-256 852aa350ee0d5a783b2624f77d2060230f2406b6270cf1101abca3cbad98fbad
- Independent answer evidence SHA-256 61420be3ae4763c134225dd93720992f4af16376554121d8bbfc7e7d152e7436
- Precomparison choice evidence SHA-256 dc9f692b6c3aca5cd99eea66949cb5c8386a2f6f7f1ecca62b22998adfe1e1cc
- Original register SHA-256 fa186c0cf508ad9a76cd4afc88a106730f34157725a1bc8467927a4f657673e3
- Register with current dispositions SHA-256 d5aecb5c778e20d461b0f17915900bbf8d480c7c4295bba7d63c0f7c2b421f5a
