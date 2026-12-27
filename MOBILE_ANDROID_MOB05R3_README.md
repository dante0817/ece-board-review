# MOB-05R3 — Windows Gradle batch-launch repair

## Observed failure

The Vite production build and Capacitor `sync android` succeed, then the Node launcher sends an absolute quoted `gradlew.bat` command to `cmd.exe`, which reports that the command is not recognized. No APK is generated because Gradle never starts.

## Repair

`buildAndroidDebug.mjs` now launches `cmd.exe /d /c gradlew.bat --no-daemon :app:assembleDebug` with its working directory set explicitly to `<project>/android`. This avoids embedding a quoted path (which contains spaces) in the `cmd.exe /c` command line. The non-Windows path also uses the generated `android` directory as its working directory. `androidGradleCommand.mjs` keeps the command construction testable. The MOB-05 verifier now runs `testAndroidGradleCommand.mjs`, which checks the invocation and its handling of paths with spaces.

No files inside `src/`, protected Probability & Statistics question/lesson data, assessment rules, or content-baseline manifests were changed. Existing Android projects, node_modules, and user progress are not included in or modified by the small patch.

## Recommended for an already configured Windows folder

The small R3 PATCH archive is sufficient. From the project root extract the `scripts/` paths and choose overwrite for those four script files only. Do not replace or delete your existing `android/` project or `node_modules/`.

```powershell
Set-Location 'X:\2M\000\my Projects2\BSECE Board Reviewer\ece-board-review-v10.69.0'
$env:PYTHONUTF8 = '1'
node .\scripts\testAndroidGradleCommand.mjs
npm run verify:mobile:mob05
npm run mobile:android:debug
```

If no additional Android/Gradle compilation errors occur, the output is `android\app\build\outputs\apk\debug\app-debug.apk`. The build command then runs the verifier and creates `MOB05_ANDROID_BUILD_RECEIPT.json` only on full verification success.

## Immediate workaround without any source changes

The previous successful Vite build and Capacitor sync do not need to be repeated:

```powershell
Set-Location 'X:\2M\000\my Projects2\BSECE Board Reviewer\ece-board-review-v10.69.0'
Push-Location .\android
try { & .\gradlew.bat --no-daemon :app:assembleDebug; if ($LASTEXITCODE -ne 0) { throw 'Gradle compilation failed.' } }
finally { Pop-Location }
python scripts/verifyAndroidApk.py --apk android/app/build/outputs/apk/debug/app-debug.apk --dist dist --receipt MOB05_ANDROID_BUILD_RECEIPT.json --require-signature
```

If Gradle fails, read its error lines rather than interpreting missing APK as a separate error. If it passes, the debug APK is still not phone-tested or production-ready.

## Verification scope

The source/invocation checks can run on non-Windows systems, but no real Windows Gradle build or physical Android phone test was performed for this package. The user must compile and test on their Windows development machine.
