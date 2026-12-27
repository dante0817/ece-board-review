# BSECE Board Reviewer v10.69.0 — MOB-04 Android Native Integration

**Scope:** Full source continuation of MOB-01 → MOB-02 → MOB-03 → MOB-04. Not an APK, not an Android-device qualification, not proof of externally saved backups. The educational source remains v10.69.0.

## Implemented

1. **Native-only entry isolation:** `vite.config.ts` swaps `/src/main.tsx` for `/src/mobile/mainNative.tsx` ONLY when `VITE_NATIVE_APP=true`. Capacitor plugin imports live in `src/mobile/nativeRuntime.ts`, outside the normal web and PWA entry. Ordinary `npm ci` + web dev does **not** require Android plugins. `mobile:android:setup` installs Capacitor 8 core/android/cli, App, Filesystem, Share and Status Bar plugins into a synchronized `package.json` + `package-lock.json` on the user's Windows computer before generating the Android platform.
2. **Android external JSON backup via share sheet:** existing `exportLearnerArchive()` / strict `previewLearnerImport()` and confirmation-gated `restoreLearnerArchive()` are unchanged. Settings writes exported JSON to private `Directory.Cache`, obtains its file URI, opens the native `Share.share({ files:[uri] })` chooser, and deletes the temporary cached copy when the chooser completes. **Share-sheet completion does not prove a backup was saved** — manually verify the copy using Files, Drive or another destination. The file contains learner progress; handle it privately.
3. **Import from Android system picker:** existing HTML `<input type=file accept=.json,application/json>` triggers the Android WebView/system document chooser when installed in the Capacitor Android application (actual Android OS chooser/device behavior must still be tested). The 8 MB size restriction, strict schema/assessment provenance checks, preview, explicit overwrite checkbox, and pre-restore recovery snapshot are retained. No broad external-storage permission is requested.
4. **Recover before deleting:** Settings now provides separate export of the saved, validated **pre-restore recovery** JSON; exporting doesn't overwrite learner data. Legacy v10.8 backup export uses the same native share flow.
5. **Android system Back:** Native App plugin dispatches to a guarded React handler: block OS Back during strict/study assessments, active review, Learn Reader, or Deep Focus; close Settings/other known overlays first; return non-study screens to Today; minimize the app from Today instead of force-exiting. Unknown dialogs are never dismissed automatically. Warning messages explain blocked Back actions.
6. **Lifecycle and system UI:** App resume and restored-activity signals recheck offline storage/readiness when Settings is open. Status Bar is visible with light icons on the navy theme. On modern Android edge-to-edge behavior, OS/safe-area rendering needs physical device inspection.
7. **Transport/security:** `capacitor.config.json` retains HTTPS as the Android WebView scheme, explicitly disables mixed-content Android WebView loading, and disables the App plugin's default Back handling. Online AI still requires an explicitly configured HTTPS backend (`VITE_API_BASE_URL`). Never embed Gemini keys, bearer tokens or server secrets in Vite assets.

## What to install on Windows

- Node.js **22 or later**, npm and VS Code (optional editor).
- Current Android Studio, Android SDK packages and its required JDK (use Android Studio's bundled JDK where supported).
- A physical Android phone with developer/USB debugging enabled, or an Android emulator.
- Internet for one-time `npm ci`, Capacitor plugin install and Android SDK/Gradle download. The source archive intentionally does not contain `node_modules`, Android SDK, Gradle downloads or an unsigned APK.

## Developer instructions (PowerShell)

Extract the MOB-04 ZIP; open a PowerShell window **inside** `ece-board-review-v10.69.0`, the folder containing `package.json`:

```powershell
node --version
npm --version
npm ci
npm run verify:mobile:mob04
npm run dev
```

The web development UI runs separately from the Android build. To prepare and open Android:

```powershell
npm run mobile:android:setup
npm run mobile:android:open
```

The setup script: installs native packages; builds the frontend **without** bundling `server.ts` (the mobile APK does NOT host Express); runs the bundled static asset manifest generator; runs `npx cap add android` if necessary; syncs native plugin registration and built assets. In Android Studio, use **Run ▶** on a USB-connected device or emulator, or choose **Build → Build APK(s)** to produce a local debug APK. Exact APK paths and signing details should be checked in Android Studio (do not assume a release APK was created).

After any source code changes:

```powershell
npm run mobile:android:sync
npm run mobile:android:open
```

`npm ci` must be run **before** `mobile:android:setup` on a fresh MOB-04 extraction, because the ZIP retains the original compatible lockfile and setup must first install the new native plugins. On the prepared Windows checkout, `npm install` writes a lockfile containing the Capacitor dependencies; retain this matched lockfile with your development copy. In the source archive, standalone `npm run build:mobile` *before* setup is intentionally not supported by missing native plugin modules.

## Practical phone acceptance checklist — MOB-05

1. In airplane mode, relaunch Android APK: subjects, local lessons, math formulas, practice and saved learner progress open correctly. Validate storage readiness via Settings.
2. Open Settings → **Share learner backup JSON** → choose a real destination. Open the resulting JSON **outside the reviewer** and check its format and nonzero contents. Cancel sharing and confirm the UI does not claim the file was saved.
3. On another installation/device (or after secure external backup), use **Import learner backup from device Files**. Preview contents, require overwrite checkbox, restore and verify expected progress. Check the pre-restore recovery export. Never clear app data before confirming an external backup.
4. With a strict or study assessment active, press Android Back; it must NOT leave the active attempt. In Learn Reader and Deep Focus, it must not bypass study guards.
5. With Settings open, press Back: Settings closes; from a secondary screen it navigates to Today; from Today it minimizes the app. Check native back button, swipe gestures, and screen rotation.
6. Inspect 360–412 dp width, status bar/system navigation safe areas, keyboard overlays and long KaTeX equations.
7. With no HTTPS backend configured, AI chat/voice must clearly fail online only, without blocking offline study. When one is configured, verify SSL and backend authorization separately (the standalone backend is not deployed in this package).
8. Do not mark an APK production-ready until `npm ci`, full Vite/TypeScript build, Gradle compilation, on-device workflows and release signing are verified.

## Checks performed here

- `npm run verify:mobile:mob04`: source checks and Probability & Statistics integrity passing. 402 original MOB-03 `src` files compared by SHA-256, only 3 reviewed changes permitted. 3 native TS/TSX files added; syntax parse and mock native bridge tests pass.
- Mock tests cover native share success and cancel cleanup, no false success when native bridge missing, web export fallback, modal/Back block contract and lifecycle events.
- Existing MOB-03 offline service-worker simulation, save-warning check and original Probability & Statistics content/fingerprints pass.
- npm registry is unreachable in this runtime (`EAI_AGAIN`); native Capacitor packages not installed. No actual mobile Vite bundle, Android platform/Gradle build, signed APK, file-chooser device test or physical-phone offline test was performed.

## External platform docs

- https://capacitorjs.com/docs/apis/share (Android shares cache-folder files by default)
- https://capacitorjs.com/docs/apis/filesystem (Filesystem write/getUri/delete)
- https://capacitorjs.com/docs/apis/app (backButton, appStateChange and appRestoredResult)
- https://capacitorjs.com/docs/apis/status-bar (Android 16 edge-to-edge limitations)
