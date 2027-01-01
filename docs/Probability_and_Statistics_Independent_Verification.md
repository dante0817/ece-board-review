# Probability and Statistics independent verification

The original audit covered **847 records across 815 distinct stems**. It recorded **840 passing answers**, **841 passing explanations**, and 12 flags across seven stems. The follow-up verified those 12 corrections and repaired two additional practice stems. All 14 flagged records in the register are resolved in the current source.

The [per-question register](Probability_and_Statistics_Independent_Verification_Register.csv) preserves the audited stems, revisions, and answer and explanation statuses alongside current dispositions. A conditional match depends on the stated assumptions.

## Coverage

| Bank | Records reviewed | Audited answers passed | Audited explanations passed | Original flags |
| --- | ---: | ---: | ---: | ---: |
| Practice library | 155 | 155 | 155 | 0 |
| Reserved lesson check | 480 | 480 | 480 | 0 |
| Reserved module review | 48 | 48 | 48 | 0 |
| Timed form | 20 | 20 | 20 | 0 |
| Legacy guided question | 64 | 61 | 61 | 6 |
| Reader checkpoint | 80 | 76 | 77 | 6 |
| **Total** | **847** | **840** | **841** | **12** |

The 703 Mathematics bank entries cover 155 library questions, all 80 reserved lesson banks, eight reserved module reviews, and both 10-question timed forms. All 140 native practice stems, choices, keys, and explanations matched the catalog. The other 15 library questions come from core Mathematics. The Probability and Statistics board exam pool contains zero approved questions.

The reader scope adds 64 legacy guided question records and 80 checkpoints. Thirty-two checkpoints repeat the second guided question from their lesson and have separate register rows for their model responses and explanations. Each mirror links back to its guided question ID. The first guided question of each of those lessons appears as a worked question.

## Findings from the audited revisions

### PS-01A · Answer and explanation · Low

PS02-01-Q02 · Revision 45d97c6fd6e55d39

Multiplying fixed stage counts requires the stated number of continuations at each stage for every prior partial outcome. If the counts vary by path, split into cases and add the path counts. The lesson teaches this condition. Include it in the answer or its explanation.

### PS-01B · Model answer and explanation · Low

ps02-01-checkpoint · Revision 0f24d0bfdcd16da3

The checkpoint repeats the guided source item. State the continuation-count condition explicitly and distinguish multiplication within cases from summing across cases.

### PS-02A · Answer · Moderate

PS04-02-Q02 · Revision 64241ab1727dc439

A fixed number of independent Bernoulli trials can have different success probabilities. Their count is generally Poisson-binomial. The explanation correctly says identical Bernoulli trials. Add a common success probability to the keyed response.

### PS-02B · Model answer · Moderate

ps04-02-checkpoint · Revision dd6a0cbfbd7a0fb5

Add a common success probability to the checkpoint model answer. Its explanation already specifies identical Bernoulli trials.

### PS-03 · Stem · Low

PS04-03-Q01 · Revision 5e1bd71da4f84ca6

The Poisson-count lesson supplies the model and the keyed e^(−2) ≈ 0.1353 is correct in context. The stem gives only the mean. A count that is always two also has mean two and has zero probability of no defects. Include “Assume the defect count is Poisson” in the worked question.

### PS-04A · Explanation · Low

PS04-04-Q02 · Revision 9f28a413b053f4f7

The sign explains why the value is below the mean. The magnitude |z|=1 explains why it is exactly one standard deviation below. Include both parts of z=(x−μ)/σ.

### PS-04B · Explanation · Low

ps04-04-checkpoint · Revision 7c8de1a2e79fd122

The reader checkpoint repeats the same reasoning gap. Connect −1 to being one standard deviation below the mean.

### PS-05A · Answer · Low

PS07-01-Q02 · Revision b2a2501ac72b297b

An r near zero indicates weak sample linear association and may be nonzero. It cannot determine the population correlation. Use “Little or no sample linear association.”

### PS-05B · Model answer · Low

ps07-01-checkpoint · Revision 4f6632f5df328c25

Qualify the checkpoint model as “Little or no sample linear association.” Its explanation correctly allows a nonlinear pattern.

### PS-06A · Explanation · Low

PS07-04-Q02 · Revision 2cd89edc363e01e8

The explanation supplies the causal limit. Also explain the inference that a significant slope is evidence against a zero population slope under the fitted model and test assumptions.

### PS-06B · Explanation · Low

ps07-04-checkpoint · Revision abae6792c11f4632

The reader checkpoint repeats the guidance on causality. Explain how the test result supports the keyed association before giving the causal qualification.

### PS-07 · Model answer · Low

ps06-08-checkpoint · Revision 27ce2f315b45a829

Before and after readings on the same instrument are linked by design. Within-instrument differencing uses that match and can remove a shared instrument effect. The stem does not establish correlated measurement errors, which the model currently asserts.

## Follow-up verification

- **PS-01A/B through PS-04A/B.** The guided questions and reader checkpoints explain fixed continuation counts, a common binomial success probability, the assumed Poisson model, and the sign and magnitude of a z-score. The reference also distinguishes a constant Poisson rate from a rate that varies over the exposure.
- **PS-05A/B through PS-07.** The revised correlation material describes sample linear association, the slope explanation states the evidence against a zero population slope, and the paired checkpoint explains matching by instrument. The paired worked test and checkpoint use after minus before.
- **PS-08.** The factorial interaction question now labels all four cell means. The specified difference-in-differences is 4. **PS-09.** The Welch question now specifies the signed difference of group 1 minus group 2, giving 2.683. Earlier revisions of both questions remain available to saved practice sessions.
- The paired and regression worked examples state two-sided alternatives and carry the t tests through p-values and decisions. The inference lesson uses the signed statistic for one-sided tests. Challenge feedback now addresses the mean, z-score, and ANOVA residual degrees of freedom the questions ask for.
- The native practice panel uses keyboard-operable radio inputs, reports failed saves with a retry, and passes the selected lesson or module to first-pass practice.
- Updated fingerprints identify the revised drafts and reset the affected review records to pending. The scored mock pool contains zero approved Probability & Statistics questions.

## Current regression suite

- `npm run validate:probability-statistics` checks content and review fingerprints, independently recomputes 99 numerical answers, and validates the practice catalog, reserved banks, delayed rechecks, and two timed forms.
- `npm run smoke:probability-statistics` checks all 240 reader sections and 80 formula cards on desktop and mobile Chromium. It also covers keyboard selection, persistence recovery, practice scope, the revised questions, cross-tab study progress, strict skill checks, both timed forms, and all three challenges.
- Run the smoke suite against the running app. Set `BSECE_SMOKE_URL` or `APP_URL` for a nondefault address. On this checkout the older versioned npm commands use the current suite. The release-specific source scripts retain their historical snapshot checks for archived releases.

## Original verification method

- Solved each stem in one of eight batches before opening shuffled choices. Recorded the matching choices before opening the stored keys and explanations. Then checked the model responses and reasoning against the independent results. The same verifier performed all stages.
- Recomputed descriptive summaries, combinatorial counts, conditional probabilities, distribution results, confidence intervals, test statistics, regression quantities, and experimental-design contrasts. Checked assumptions, tail direction, units, rounding, and what each result supports. Used the worked example to recompute the interval referenced by the paired-measurement checkpoint.
- The intended choices matched all 767 stored multiple-choice keys. A secondary SymPy comparison parsed 2,202 of the 3,068 choices across 551 questions and found zero equivalent numeric choices within a question. It compared 548 numeric or symbolic solved results against their keyed choices, plus 2 numeric checkpoint models. The one rounding comparison that required manual interpretation was 60.65 devices, which matches the choice “About 61.” The stem-by-stem review covered conceptual choices and all checkpoint models.
- Exact and numerical recomputations also checked the hypergeometric probability, batch investigation cost, exponential survival, normal tail area, paired and two-proportion intervals, an OLS prediction, and two ANOVA ratios.
- The repository structural and scoring audit passed for all 7,735 Mathematics questions. The Probability and Statistics integrity validator passed with the TypeScript loader, and the repository’s numerical verifier passed its 99 recomputations. The before-and-after runtime content fingerprint and all 26 source file hashes matched. The repository’s existing review and eligibility records stayed unchanged.

## Audit fingerprints

- Original audited content SHA-256 882ed59014eb1089588fdb40b9eb65d82c1f57b9bbc4bc4a0b5ab1d42773a814
- Original precomparison batch evidence SHA-256 6af7f7e13acf64d0513ee8ced5e6ffd589e5932b914a0da7760bcbfe8140e590
- Original register SHA-256 c79704139bb7083e6aef4eac500bfb17fad70e773852c541eecfbc0ec14c2064
- Register with current dispositions SHA-256 64e3fd0db4a1bfedac2e6e5f373e877c205a3c758fe1d5ae55005dd81b0bd676
