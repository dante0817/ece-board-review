# MOB-07 — Restore GM11 Mathematics subjects into MOB-06 mobile reviewer

## Starting sources

- Destination (retained): `BSECE_Board_Reviewer_v10.69.0_MOB06_Mobile_GUI_Redesign_COMPLETE_SOURCE.zip`
- User-provided educational donor: `BSECE_Board_Reviewer_v10.69.0_GM11_QA_FIX01_v2_COMPLETE_SOURCE(1).zip`

This is a **selective source integration**, not a blanket replacement of the mobile app with the desktop GM11 build.

## Restored content (developmental, not board-certified)

| Subject | Authored draft lessons | Ordinary developmental practice questions | Other isolated draft bank |
|---|---:|---:|---:|
| Differential Calculus | 45 | 65 | — |
| Integral Calculus | 45 | 65 | — |
| Differential Equations | 54 | 108 | — |
| Advanced Engineering Mathematics | 49 | 98 | 30 board-style candidates for two unscored 15-question demonstration forms |
| **Total** | **193** | **336** | **30** |

All these questions are developmental. No eligible scored PRC questions are introduced. Original Probability & Statistics content, approvals and editorial fingerprints remain unchanged; the 140 independent items remain outside scored exams.

## Integration details

- Copies the original GM11 Calculus, DE and AEM modules and their curriculum/question/review data. Calculus search-launch handling is adapted in one of those screens; core authored lesson/question JSON remains exactly the GM11 donor data.
- Adds four `ScreenType` destinations, guarded app routes (lazy-loaded), catalog availability and correct counts, direct mobile shortcuts, and Subject-tab/Sidebar active grouping.
- Adds lazy search for those Mathematics lessons on desktop and mobile. Launch uses the existing guarded screen switch and in-app session handler. Search does not unlock strict exams.
- Adds validated AEM developmental practice history to the existing JSON learner backup/restore system, and clears it during learner reset. No database migration or new account is required.
- Retains the MOB-06 Android shell, navigation, offline cache generator, assessment locks, protected Probability & Statistics data, and prior GUI changes.
- `scripts/MOB07_RESTORED_SOURCE_SHA256.json` permits exactly 24 added files and 8 integration edits relative to the protected MOB-06 baseline. All other 397 original MOB-04 source files remain in their exact reviewed MOB-06 state.

## Verification

Run from the **project root** after extracting the small patch over your existing MOB-06 source (back up first):

```powershell
$env:PYTHONUTF8 = "1"
npm run verify:mobile:mob07
npm run mobile:android:diagnose-regression
```

Both must pass. The MOB-07 command also runs the prior MOB-01–MOB-06 verification chain, Probability & Statistics integrity checks, plus GM11 DE/AEM structural checks.

Build the Android debug APK on your Windows computer with Node.js and Android SDK already configured:

```powershell
npm run mobile:android:debug
```

Expected output:

`android\app\build\outputs\apk\debug\app-debug.apk`

Native Android compilation and physical device testing were **not** performed during this source integration. The source-level checks do not certify mathematical correctness; an expert verification and device QA stage is still needed.

## What was intentionally not imported

GM11 also contains unrelated changes to the calculator simulator, GEAS/Physics, communications, geometry consolidation, trigonometry styles, global prose renderers, and other QA scripts. Importing these wholesale could override MOB-06's mobile interface and content-integrity baseline. They remain separate for later focused merges.

## Patch files

The patch contains only approved additions/edits: 24 new Math-module files; 8 reviewed integration changes; the exact-hash allowlist; updated release checks; GM11 DE/AEM validators; and this README. It does not contain `android/`, `node_modules/`, the secret environment file, or an APK.
