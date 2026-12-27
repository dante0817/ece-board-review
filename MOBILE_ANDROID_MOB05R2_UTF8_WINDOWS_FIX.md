# MOB-05R2 — Windows Python UTF-8 regression fix

## Reason

Python 3.10 on Windows often uses the system default code page (such as cp1252) for `Path.read_text()` without an explicit encoding. The Probability & Statistics verification script was reading UTF-8 JSON using that default, which raised `UnicodeDecodeError` before its integrity checks could finish.

## Change

Only `scripts/verifyProbabilityStatisticsV10690.py` was modified, and only by making five file reads explicitly use `encoding='utf-8'`. No `src/` files, lesson/question content, baseline hashes, or calculation rules were changed. The six extra files identified in the earlier user work tree are not included in this archive.

## On Windows

Extract this ZIP into a **new empty folder** and run the commands in `ece-board-review-v10.69.0`:

```powershell
npm ci
npm run mobile:android:diagnose-regression
```

If the diagnostic passes, run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\windows\build-mob05-debug.ps1
```

For an existing MOB-05R1 folder where the 405 source files match, the equivalent targeted repair is to edit `scripts/verifyProbabilityStatisticsV10690.py` so its five `.read_text()` calls explicitly use `.read_text(encoding='utf-8')`. This does not modify `src/` and does not change content hashes.

Temporary workaround without edits: `$env:PYTHONUTF8 = "1"` in the same PowerShell session before verifying/building.

## Verification status

The source-level regressions can be run without Android SDK. Producing an APK still requires Android Studio SDK and the Android build toolchain on Windows. Only an actual verified artifact may be called an APK.
