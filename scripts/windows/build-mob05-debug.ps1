# MOB-05 one-time Android debug build. Run PowerShell in project root.
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
if (!(Test-Path 'package.json') -or !(Test-Path 'capacitor.config.json')) { throw 'Open PowerShell inside ece-board-review-v10.69.0 first.' }
# The Android preflight checks the Java selected by JAVA_HOME or PATH.
# The JDK bundled with newer Android Studio releases may exceed Gradle's supported range.
Write-Host '[1/5] Installing lockfile dependencies...'
npm ci
if ($LASTEXITCODE -ne 0) { throw 'npm ci failed; check internet/registry access.' }
Write-Host '[2/5] Validating educational material and mobile source...'
npm run verify:mobile:mob05
if ($LASTEXITCODE -ne 0) {
    Write-Host 'MOB-05 regression failed. Running the read-only source/stage diagnostic (no files will be changed)...' -ForegroundColor Yellow
    node .\scripts\diagnoseMob05Regression.mjs
    throw 'MOB-05 regression failed. See the first FAILED stage or unexpected/changed source file above.'
}
node .\scripts\verifyMobileMOB06.mjs
if ($LASTEXITCODE -ne 0) { throw 'MOB-06 GUI approval failed. Examine the exact-hash UI changes before building.' }
Write-Host '[3/5] Installing native Android plugins and creating the Android project...'
npm run mobile:android:setup
if ($LASTEXITCODE -ne 0) { throw 'Capacitor Android setup failed.' }
Write-Host '[4/5] Checking native build environment...'
npm run mobile:android:doctor:strict
if ($LASTEXITCODE -ne 0) { throw 'Android preflight failed; install required Android Studio SDK components.' }
Write-Host '[5/5] Compiling Gradle APK and cryptographically verifying assets/signature...'
npm run mobile:android:debug
if ($LASTEXITCODE -ne 0) { throw 'Android APK compilation/verification failed.' }
Write-Host 'SUCCESS: android/app/build/outputs/apk/debug/app-debug.apk'
Write-Host 'Inspect MOB05_ANDROID_BUILD_RECEIPT.json; APK is not yet phone-qualified or production-signed.'
