# Analytic Geometry independent verification

The independent audit covered all **290 distinct Analytic Geometry questions**. The original audit reported **288 answers**, **286 published explanations**, and eight flags. Follow-up review found a second defensible answer to a reserved coordinate-change item previously marked as passing. All nine flagged questions are resolved in the current source.

The [per-question register](Analytic_Geometry_Independent_Verification_Register.csv) preserves the audited stems and revisions, records both defensible choices for the reserved item, and gives the current disposition for each flag.

## Coverage

| Bank | Reviewed | Audited answers passed | Audited explanations passed | Flags in audited revisions |
| --- | ---: | ---: | ---: | ---: |
| Practice library | 54 | 52 | 51 | 5 |
| Reserved lesson check | 162 | 161 | 160 | 4 |
| Reserved unit review | 54 | 54 | 54 | 0 |
| Timed form | 20 | 20 | 20 | 0 |
| **Total** | **290** | **287** | **285** | **9** |

The review covers all 27 lessons, nine unit reviews, and both 10-question timed forms. All 54 native practice stems, choices and explanations matched the catalog. The numeric expected values matched the keyed choices at display precision. The reader’s 27 checkpoints use the practice stems, keys and worked steps. Each mirrored question is counted once.

## Findings from the audited revisions

### AG-01 · Stem, answer and explanation · Moderate

AG-Q081-02 · Revision 18z1eil

For distinct A and B in the plane, AP=PB specifies the entire perpendicular bisector. With A=(0,0) and B=(2,0), both (1,0) and (1,1) satisfy the ratio. Add that P lies on segment AB to make the keyed midpoint unique.

### AG-02 · Stem · Low

AG-Q086-02 · Revision 1imfe1a

The keyed reason is correct for the point-to-line distance formula. The stem refers to “the numerator” without identifying the formula. Name or show the point-to-line distance formula in the standalone question.

### AG-03 · Stem · Low

AG-Q088-02 · Revision cjvwo6

A circle is correct for a fixed positive distance in the plane. When r=0, the locus is the center alone. State that the points are in the plane and r>0.

### AG-04 · Stem, answer and explanation · Moderate

AG-Q095-01 · Revision 1vuzd98

Pure translation gives the keyed x′=5. The same new origin with both axes rotated 180° gives x′=−5, another listed value. State that the axes retain their original directions. The explanation uses that assumption when it subtracts 3 from x.

### AG-05 · Explanation · Low

AG-Q104-02 · Revision 1a1v0sw

The keyed z=x²+y² is the entire surface. The explanation calls it a cross-section. Refer to z=x²+y² as the surface and identify its horizontal traces x²+y²=c at z=c>0 as circles.

### AG-06 · Explanation · Low

GEO-090:tangent-length-coordinate:v2 · Revision 5cf073d5b0729313

The numerical result 60 is correct. The phrase “Its length” follows a sentence mentioning both the radius and the tangent. Say explicitly that the tangent segment has length √(61²−11²)=60, with 61 as the hypotenuse and 11 as the radius.

### AG-07 · Stem · Low

GEO-092:ellipse-eccentricity:v1 · Revision 68f42687b65de1fa

The lesson uses “focal distance” for c, the center-to-focus distance, which gives e=33/55=3/5. A reader encountering the stem alone could interpret 33 as the distance between the two foci and obtain 3/10. Name the center-to-focus distance explicitly.

### AG-08 · Stem · Low

GEO-094:parabolic-classification:v2 · Revision 8c09965bb79a6c5f

The conic discriminant B²−4AC is zero, while the univariate discriminant of x²−9 is 36. The keyed locus x=±3 is correct. Name the conic discriminant in the premise so the convention is explicit.

### AG-09 · Stem, answer and explanation · Moderate

GEO-095:translate-to-new-origin:v1 · Revision 5e488ba9f28a0a2e

For old point (14,2) and new origin (11,−4), keeping the original axis directions gives (3,6). Rotating both axes 180° leaves their lines parallel and gives (−3,−6), another listed choice. The revised stem explicitly keeps both directions and unit lengths unchanged. The explanation subtracts the new origin to obtain (3,6).

The original eight corrections were verified in the published items. The native questions now specify segment membership, the point-to-line formula and its nonzero normal, the positive radius and plane, unchanged coordinate directions and units, and the difference between a quadric surface and its circular traces. The three reserved items now name tangent segment PT, center-to-focus distance, and the conic discriminant.

## Module follow-up

- The perpendicular-line, tangent, parabola, rotated-axis, and vector-addition schematics were corrected. Browser checks measure the relevant geometry in the rendered SVGs.
- The formula cards now state the nonnegative polar-radius convention, the origin case, and the nonzero direction needed for a parametric line. Challenge feedback was checked against each question it accompanies.
- The practice panel reports failed saves and lets the learner retry. First-pass practice uses the current topic filter. Browser checks cover both cases, the corrected reserved item, and the unaffected reader, tracking, skill-check and timed-practice flows.

## Verification method

- Solved the stems in five batches before opening their shuffled choices. Recorded the choice matches before opening the stored keys and explanations. The same verifier performed all stages.
- Used exact arithmetic, equation substitution, coordinate transformations, conic classification, vector products, and signed determinants. Checked counterexamples for missing hypotheses, distinguished rotated axes from a translated origin, and applied the requested polar range.
- Read every explanation against the independent result. Used the relevant lesson context when accepting four answers with standalone wording issues. Flagged explanations that rely on a missing premise or use an imprecise geometric description.
- Ran a secondary SymPy comparison on 951 of 1,160 choices across 240 questions, including scalar, vector, and equation equivalence. It found two pairs of opposite-direction distractors in GEO-085. Both directions in each pair are invalid for the requested normals. It found no additional equivalent correct choices. Manual comparison covered the full choice inventory.
- The structural and scoring audit passed for all 7,735 Mathematics entries. The before-and-after Analytic Geometry inventory fingerprint and all 14 subject source hashes matched.

## Audit fingerprints

- Original audited content SHA-256 `f2fd2d665e30ee37372b43fb66f3ed86d6d3c22eba8592afc73ac45275bf0b6c`
- Original precomparison batch evidence SHA-256 `dffb3f3cc5c55a82b4aeff4496dd1ca0d869352d63c973fe9301067633707a56`
- Original register SHA-256 `8360882b2db7073a4238c5b2dfb8ee7f253d63e3982dc77b3bf6974a7e4a387f`
- Register with current dispositions SHA-256 `56556242f58a7630f5b4dad2d7c347860a528c152f8ddfc0f5d5a75574c0abdb`
