# Plane Geometry independent verification

The independent audit covered all **336 Plane Geometry questions**. In the audited revisions, **332 answers** and **329 published explanations** passed. All seven flagged questions are resolved in the current source. The current stems and explanations were checked against the reviewed corrections in the [Mathematics review packet](Mathematics_Human_Review_Packet.md).

The [per-question register](Plane_Geometry_Independent_Verification_Register.csv) lists the independent result, matching choices, stored key, separate answer and explanation statuses, and review disposition for each ID and revision.

## Coverage

| Bank | Reviewed | Answers passed | Explanations passed | Flags in audited revisions |
| --- | ---: | ---: | ---: | ---: |
| Practice library | 70 | 66 | 63 | 7 |
| Reserved lesson check | 210 | 210 | 210 | 0 |
| Reserved unit review | 36 | 36 | 36 | 0 |
| Timed form | 20 | 20 | 20 | 0 |
| **Total** | **336** | **332** | **329** | **7** |

The inventory covers all 35 lessons, all six unit reviews, and both 10-question timed forms. All 70 native practice keys, stems and explanations agreed with their catalog entries. The native numeric expected values agreed at the precision shown in the choices.

## Findings from the audited revisions

### PG-01 · Explanation · Low

PG-Q008-02 · Revision ad00l

SSA can give one or two triangles even when the data are feasible. For an angle of 30°, with opposite side 6 and the other known side 5, only one triangle fits. Replace “generally permits more than one triangle” with “can permit two noncongruent triangles.”

### PG-02 · Answer and explanation · Moderate

PG-Q015-02 · Revision 1mkqh60

At horizontal distance 18 m, 18 tan 45° gives an 18 m rise above the technician’s eye. The wall is 19.5 m tall if the eye is 1.5 m above its foot. Specify a horizontal distance and a ground-level sightline, provide the sightline elevation, or ask for the rise above the sightline.

### PG-03 · Stem, answer and explanation · Moderate

PG-Q023-02 · Revision u7rssy

For a regular n-gon, P/a = 2n tan(π/n) ≤ 6√3 ≈ 10.3923 for n ≥ 3. The stated ratio 90/7 ≈ 12.8571 exceeds that bound. The displayed 315 m² is the formal product Pa/2. Use a realizable pair of measurements and recompute the choices and explanation.

### PG-04 · Explanation · Low

PG-Q024-01 · Revision 1gxbzkc

The exact expression 120−4π m² and keyed choice 107.4336 m² agree. The explanation prints 107.434 m², which is correct at three decimals. Use the same four-decimal approximation in the explanation as in the keyed choice.

### PG-05 · Explanation · Low

PG-Q024-02 · Revision zqcwsn

The exact expression 300−9π m² and keyed choice 271.7257 m² agree. The explanation prints 271.726 m², which is correct at three decimals. Use the same four-decimal approximation in the explanation as in the keyed choice.

### PG-06 · Stem, answer and explanation · Moderate

PG-Q025-02 · Revision 1j01qm0

Scaling from the 6 cm drawing to the 15 cm drawing gives (15/6)² = 6.25. Scaling the other way gives (6/15)² = 0.16. Both values are listed. Specify the starting drawing and use that direction in the explanation.

### PG-07 · Stem, answer and explanation · Moderate

PG-Q035-01 · Revision 3ouzya

With vertical objects on level ground, equal solar elevation gives similar right triangles and height 20.4 m. The same time alone does not establish that their grounds have the same slope. State level ground and vertical objects as in the reserved shadow questions.

The current items give an explicit two-triangle SSA example, state the sightline and shadow assumptions, and specify the direction of the area ratio. The courtyard measurements fit a regular square, and both composite-area explanations display the keyed four-decimal precision. The register records the resolved dispositions against the original review rows.

## Verification method

- Solved the stems in four batches before opening their shuffled choices. Recorded matching choices before revealing the stored keys and explanations. The same verifier performed all stages.
- Used exact arithmetic, theorem hypotheses, coordinate transformations, and geometric feasibility checks. For example, the regular-polygon bound follows because tan(x)/x increases for 0 < x ≤ π/3, giving the maximum perimeter-to-apothem ratio at n = 3. The final register reflects that applicability check and clarifies the excluded upper bound in PG-Q009-01.
- Checked every published explanation for its theorem or calculation, required assumptions, units, and precision. Accepted concise explanations that state the applicable rule, and opened review items for missing premises, ambiguous direction, overstatement, and inconsistent displayed precision.
- Ran a secondary SymPy check on 1,139 of 1,344 choices across 287 questions. It corroborated 11 computed choices that required display rounding and surfaced no additional equivalent-choice pairs. The staged manual review covered the full choice inventory.
- Re-ran the structural and scoring audit for all 7,735 Mathematics entries. The before-and-after Plane Geometry inventory fingerprints and all 11 native Plane Geometry source file hashes matched.

## Audit fingerprints

- Plane Geometry content SHA-256 776cf22251a0862f56c4ca16b3398e70b0f14df822a72ac37c9772d9be1158d5
- Precomparison batch evidence SHA-256 96e9d2df8a0383f3a0ec06ad6eb54eb447dbe0b69b484164616b5269ac19ea26
- Original register SHA-256 `f8cc5b26f4c8577e58a0adf07ad9c29c9270bed05badbf6270dc28a790b4625c`
- Register with current dispositions SHA-256 `c7497ac0be5a88c22357d2eca7ffb9a2fbae02e4e92867905c8dba5b664efe91`
