# Solid Mensuration independent verification

The independent audit covered all **528 Solid Mensuration questions**. In the audited revisions, **525 answers** and **520 published explanations** passed. All ten flags are resolved in the current source. The published corrections were checked against the [Mathematics review packet](Mathematics_Human_Review_Packet.md).

The [per-question register](Solid_Mensuration_Independent_Verification_Register.csv) records the independent result, matching choices, stored key, separate answer and explanation statuses, and review disposition for each ID and revision. A listed match on a conditional item applies under the premise documented in that row.

## Coverage

| Bank | Reviewed | Answers passed | Explanations passed | Flags in audited revisions |
| --- | ---: | ---: | ---: | ---: |
| Standard practice | 86 | 85 | 85 | 1 |
| Challenge practice | 86 | 84 | 82 | 6 |
| Reserved lesson check | 258 | 258 | 256 | 2 |
| Reserved unit review | 78 | 78 | 78 | 0 |
| Timed form | 20 | 20 | 19 | 1 |
| **Total** | **528** | **525** | **520** | **10** |

The review covers all 43 lessons, 13 unit reviews, and two 10-question timed forms. All 172 native practice and challenge keys and explanations matched the catalog, and the native numeric expected values agreed at choice precision. The 43 formula regression cases are test fixtures outside the learner question inventory.

## Findings from the audited revisions

### SM-01 · Stem, answer and explanation · Moderate

SMP-041-01 · Revision dhrbbl

A section of a prism parallel to its 6 cm by 4 cm base is 24 cm². The half-height parallel section of a pyramid on the same base is 6 cm². Name the solid as a prism and specify a complete cut through its interior.

### SM-02 · Stem · Low

SMP-047-C1 · Revision 1fmv1x5

The right-cylinder lesson and worked condition support 75π m³ for the intended perpendicular height of 12 m. In the catalog stem, “axial height” could mean distance measured along an oblique axis. State that the cylinder is right or give the perpendicular distance between its bases.

### SM-03 · Stem · Low

SMP-047-C2 · Revision 1wft2m3

The right-cylinder lesson and worked condition support 122.5π m³ for the intended perpendicular height of 10 m. In the catalog stem, “axial height” could mean distance measured along an oblique axis. State that the cylinder is right or give the perpendicular distance between its bases.

### SM-04 · Explanation · Low

SMP-050-C1 · Revision 184y62m

The keyed 60 m² is correct. The condition says a common face slant height requires a right regular pyramid. A pyramid whose apex is directly above the incenter of a 3–4–5 triangle also has equal face slant heights. State that the formula requires a common perpendicular face altitude to the base edges.

### SM-05 · Explanation · Low

SMP-050-C2 · Revision 5edayi

The keyed 80 m² is correct. The condition says a common face slant height requires a right regular pyramid. An apex vertically above the incenter of a scalene triangular base is a counterexample. State the common face-altitude condition directly.

### SM-06 · Stem, answer and explanation · Moderate

SMP-070-C1 · Revision m9jadk

A long edge gives radius 4 cm and volume 112π cm³, listed as 351.858 cm³. The central lengthwise axis gives radius 2 cm and volume 28π cm³, listed as 87.9646 cm³. Specify that the axis coincides with a long edge in the stem.

### SM-07 · Stem, answer and explanation · Moderate

SMP-070-C2 · Revision 48u1dj

The keyed 56.25π cm³ follows from a long-edge axis. The central lengthwise axis instead gives 14.0625π cm³, approximately 44.1786 cm³. Specify that the axis coincides with a long edge in the stem.

### SM-08 · Explanation · Low

GEO-061:cap-base-radius-squared:v1 · Revision b4771cbc05481a54

The formula gives the squared radius of the circular section, 363. The phrase “base square” can be read as a square-shaped base. Name the quantity as the square of the base radius, r².

### SM-09 · Explanation · Low

GEO-061:cap-base-radius-squared:v2 · Revision 28ee591a6753d2ec

The formula gives the squared radius of the circular section, 507. The phrase “base square” can be read as a square-shaped base. Name the quantity as the square of the base radius, r².

### SM-10 · Explanation · Low

geometry-timed-solid-mensuration-circumscribed-sphere-cube-edge · Revision a5c372348cacef95

The worked explanation ends at the diameter 14√3. The stem asks for the radius. Add the final division by two to obtain the keyed 7√3.

The current questions specify the full prism section, perpendicular cylinder heights, and long-edge rotation axes. Both pyramid items explain that the perimeter formula uses a common perpendicular face altitude. The cap explanations identify the squared base radius, and the timed cube problem works through the final division by two. The register records all ten dispositions against the original reviewed revisions.

## Verification method

- Solved each stem independently in seven batches before opening its shuffled choices, then recorded choice matches before opening the stored key and explanation. The same verifier performed the stages.
- Used exact arithmetic, solid geometry, cross-section and revolution integrals, similarity, and dimensional analysis. Checked shape feasibility, axis location, perpendicular height, and which surfaces or volumes were included. Accepted the two cylindrical-vessel answers in their right-cylinder lesson context and flagged the standalone wording.
- Read every published explanation against the independent result. Accepted rounding appropriate to the interface and concise explanations that identify the needed calculation. Flagged missing assumptions, an overstated requirement, ambiguous notation, and one worked response that stops at the diameter.
- Ran a secondary SymPy check on 1,962 of 2,112 listed choices across 491 questions. It confirmed 80 independently rounded choices at six significant digits and found no additional equivalent-choice pairs. It separately checked five spherical segment volumes by integration. The manual comparison covered the entire inventory.
- The repository’s structural and scoring audit passed for all 7,735 Mathematics entries. Before-and-after runtime question fingerprints and hashes of all 16 Solid Mensuration source files matched.

## Audit fingerprints

- Solid Mensuration content SHA-256 3814a8a983a3d6c7868d031179350587c9c7dcf12ed098f6bb797ddd783e9fea
- Precomparison batch evidence SHA-256 ecc4c811f18c2d956dfd469e62e9340c456602054b60a02a2e5902daa5da0e6e
- Original register SHA-256 `0b127d5f3198e3382c51232e33f67b792c6a159b9f61d3826d0a94db3f9c6343`
- Register with current dispositions SHA-256 `210c6a9d09c06e6358c0569a6cd40d81b2357822a56407c6aabd24c2e9168ca7`
