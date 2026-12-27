# MOB-05R1 — Windows regression diagnostics (non-destructive update)

This revision fixes the *diagnostic gap* in the MOB-05 Windows build script: previously it only printed `MOB-05 regression failed` after an earlier Node.js assertion, making the actual failing stage difficult to identify. **It does not suppress, bypass, or downgrade source/content/release checks.**

## What the user's report means

A final Node `diff: 'simple'` and the PowerShell `MOB-05 regression failed` line alone do not identify which assertion failed. The verified original MOB-05 ZIP passed its checks in the build environment on Node v22.16.0; the reported Windows environment runs Node v24.20.0. We have **not** reproduced the Windows fault or proven a Node 24 incompatibility. Common causes include a mixed folder from overlay extraction or locally edited/missing/extra source files. These are hypotheses, not a diagnosis.

## Read-only diagnostic, from the extracted root

```powershell
Set-Location 'X:\2M\000\my Projects2\BSECE Board Reviewer\ece-board-review-v10.69.0'
node .\scripts\diagnoseMob05Regression.mjs
```

Or, with npm scripts installed:

```powershell
npm run mobile:android:diagnose-regression
```

It reports unexpected, missing, and SHA-256-changed source files relative to the protected 405-file MOB-04 baseline, then runs each regression stage separately with its actual output visible. It exits with failure on ANY failed stage or source drift, and it does not edit any source files or user learner data. It does run existing tests that create and clean up disposable test fixtures in a temporary directory.

## What to do with the result

- If `Unexpected files`, `Missing files`, or `Changed file hashes` are nonzero, back up the current Windows folder. **Do not delete edits or modify baseline hashes.** Extract the **complete** updated ZIP to a **new, empty folder** instead of merging it over an older project. Run the verification there.
- If the source baseline matches but one stage fails, look for `FAILED: <stage>` and the assertion stack immediately above it. Capture the complete output without truncating lines above `diff: 'simple'`.
- If all stages pass, proceed with the normal MOB-05 build script. A successful verification does not prove compilation or Android/device qualification.

## PowerShell logging command

```powershell
node .\scripts\diagnoseMob05Regression.mjs *> .\MOB05R1_DIAGNOSTIC_LOG.txt
$LASTEXITCODE
Get-Content .\MOB05R1_DIAGNOSTIC_LOG.txt -Tail 100
```

The log records your **local project path**, device-independent build details, and potentially filenames. Review it before sharing; do not share passwords, API tokens, keystores, or credentials.

## Preserved gates

- All **405** MOB-04 `src` files are byte-for-byte unchanged.
- Probability & Statistics remains 80 lessons, 204 questions, with 140 independent questions excluded from scored examinations pending qualified review.
- Debug APK must still undergo actual Gradle compilation, offline asset and SHA-256 verification, and Android SDK signature verification before a receipt is written.
- Physical phone scenarios and separately signed production release still need actual verification.
