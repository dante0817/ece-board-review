# Electromagnetics independent verification

The original audit covered **92 distinct question records**, with **91 passing answers**, **90 passing explanations**, and five flags. Follow-up verified that all five corrections are live and clarified one additional practice stem and explanation. All six findings in the register are resolved in the current bank.

The [per-question register](Electromagnetics_Independent_Verification_Register.csv) records each ID and revision, the independent result, matching choice, stored key, separate answer and explanation statuses, and review disposition. The matching choice for the conditional answer reflects the intended interpretation.

## Coverage

| Bank | Original records reviewed | Answers originally passed | Explanations originally passed | Original flags |
| --- | ---: | ---: | ---: | ---: |
| Practice library | 18 | 17 | 18 | 3 |
| Reserved lesson check | 18 | 18 | 18 | 0 |
| Reserved module review | 18 | 18 | 18 | 0 |
| Timed form | 20 | 20 | 20 | 0 |
| Active held-out mock | 18 | 18 | 16 | 2 |
| **Total** | **92** | **91** | **90** | **5** |

The 74 regular subject entries cover both practice sets, three reserved lesson banks, three reserved module banks, and both 10-question timed forms. Vector analysis, field derivatives, and vector integral theorems are represented in each bank. All 18 native practice items matched their catalog stems, choices, keys, and explanations. Nine are also delivered unchanged in the Mathematics TOS practice form and are counted once. The three reader lessons contain worked examples and have zero standalone checkpoints.

The original audit covered nine Electromagnetics questions in each of `math-held-out-v1` and `math-held-out-form-2-v2`. The follow-up verified the active Form 1 at `math-held-out-v1` and active Form 2 at `math-held-out-form-2-v3`. Form 2 v3 contains both corrected explanations and its complete delivered form passes the release verifier.

## Findings from the audited revisions

### EM-01 · Stem terminology · Low

shared-math-a-04 · Revision 100r3ap

The keyed divergence and its explanation are correct. In electromagnetics, “flux density” commonly names a vector field such as B or D. Ask for the scalar net outward flux per unit volume in the local limit, as the explanation already does.

### EM-02 · Stem and answer · Moderate

shared-math-a-06 · Revision g5bw1h

The keyed a=0 with b arbitrary follows from ∇·F=0. The phrase “zero local flux density” can instead be read as requiring a zero flux-density field. No parameters make F identically zero because its second component contains x with coefficient 1. Specify that the divergence vanishes everywhere.

### EM-03 · Stem assumptions · Low

shared-math-a-08 · Revision 1cg0689

The first surface gives the keyed method under the standard Stokes assumptions used in the explanation. A smooth spanning surface need not be orientable. Specify orientable spanning surfaces so that a compatible normal exists on the first surface.

### EM-04 · Explanation · Low

math-mock-holdout-b-076 · Revision math-held-out-form-2-v2

The explanation stops at base area times signed height. Explicitly take the absolute value of the signed scalar triple product to obtain the nonnegative parallelepiped volume.

### EM-05 · Explanation · Low

math-mock-holdout-b-082 · Revision math-held-out-form-2-v2

The keyed integrand ∂Q/∂x−∂P/∂y follows from the positively oriented boundary in the stem. The explanation mentions only counterclockwise outer boundaries. For regions with holes, also state that inner boundaries run clockwise so the region stays on the left.

### EM-06 · Stem and explanation · Low

shared-math-a-03 · Audited revision p0gqzq · Current revision rnbooe

The two product-rule terms are 11 and 4. The measured field along the probe path can change because of spatial variation, so the two terms do not isolate intrinsic field variation from motion. The new stem requests the ordered terms explicitly, and the explanation states what the derivative of the measured field means.

## Follow-up verification

- **EM-01 to EM-03.** Current practice asks for the limiting flux-to-volume ratio, explicitly requires zero divergence throughout the given domain, and states that both Stokes surfaces are orientable. The prior practice revisions remain available for saved attempts.
- **EM-04 and EM-05.** Active Form 2 v3 uses `math-mock-holdout-b-076-r3` and `math-mock-holdout-b-082-r3`. The first solution takes the absolute value for volume. The second states both boundary orientations for Green’s theorem.
- **EM-06.** The probe question keeps the original answer choices and key. Its previous revision remains available for saved attempts.
- Independent checks covered all 92 current keys and all seven worked examples. Challenge feedback now coaches the corresponding vector products, directional derivatives, field operators, and boundary orientations.
- Study tools follow the selected practice competency. In-page tab changes preserve graded answers and any pending save retry. The browser checks cover that behavior, cross-tab progress, strict skill checks, and both timed forms and all three challenges on desktop and mobile.

Run `npm run validate:electromagnetic-math` for the bank, current and historical held-out mock checks, study coverage, and challenge feedback. Run `npm run smoke:electromagnetic-math` against the running app for the desktop and mobile workflows.

## Original verification method

- Solved all stems before loading shuffled choices. Recorded which choices fit before opening stored keys and explanations. The independent selections matched all 92 stored keys. The same verifier performed all stages.
- Recomputed vector products and projections, field derivatives, potential differences, and constrained directions. For the vector integral theorems, followed the boundary orientation and normals, checked applicability of the theorem, and verified signs for excluded boundary pieces.
- Recomputed 74 answer results with exact SymPy operations. The secondary comparison normalized 295 numeric or vector choices across 74 questions and found zero equivalent choices among those values. Direct checks included clockwise line integrals, the annular integral, reflection, force and moment, and cylinder flux.
- The repository structural and scoring audit passed for all 7,735 Mathematics questions. The engineering Mathematics coverage validator and study upgrades validator passed. The before-and-after runtime fingerprint and all 31 audited source-file hashes matched.

## Audit fingerprints

- Electromagnetics content SHA-256 801a58acd3a0523f67344fd3a5fb55f240bf78920ea290478db9282c74d807ef
- Independent answer evidence SHA-256 91ea74055604563c26249b47bc825363c5aeefedb3e23d3410b19acd75e1b691
- Precomparison choice evidence SHA-256 a7b4228d65ec72615cef2fc732c36ae1ef76327052f500902f63f2fbba95e11d
- Original register SHA-256 cf1618e29cac026c445077ebf2870f30f39c31f705e30c19c42ab327045174b9
- Register with current dispositions SHA-256 c2a0a39458d40f5d283d3778e46f74e24e56945bd6c10c0f74146eeb4b28f4ee
