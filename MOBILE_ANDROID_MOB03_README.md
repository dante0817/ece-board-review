# BSECE Board Reviewer v10.69.0 — MOB-03 Offline-First Study & Learner Persistence

**Source release:** MOB-03, based on MOB-02 (which includes MOB-01). This is a full updated source tree, NOT an Android APK and NOT a device-tested offline certification.

## Implemented (scope-limited)

1. **Deterministic bundled-asset inventory:** `scripts/generateStudyAssetManifest.mjs` produces `dist/study-assets.json`, with SHA-256, byte count, and a release ID for each static frontend asset. Both native and PWA builds generate the inventory after Vite. Developer Markdown, JS source maps, Express `server.cjs` and the worker itself are excluded. Missing or unrecognized frontend content fails the generator instead of silently creating a partial release.
2. **Offline PWA worker v2:** `scripts/generateMobileServiceWorker.mjs` reads this inventory and builds a release-specific, same-origin-only static allowlist. Cache installation must finish before worker activation; partial installation deletes its cache and fails, and `skipWaiting()` is *not* called (avoids replacing an active mock exam). Offline app navigation can fall back to cached `index.html`. API, voice endpoints and cross-origin fetches are never cached or intercepted. Old app caches are deleted only on activation of a fully installed new worker.
3. **Offline readiness inspection:** `src/mobilePwa.ts` queries the active PWA worker for cached-file presence. **Settings → Offline study and storage** shows readiness, local storage writability, origin disk estimate (if available), and browser persistence availability. Native mode checks that the bundled asset inventory can be opened, not a simulated PWA worker. Readiness means static study files are present; it does **not** independently attest scientific correctness, file content hashes at runtime, background sync or device installation.
4. **Learner-save failure warning:** Main context writes (subjects, tests, errors, daily target, profile and memorized formulas), Learn Reader, manual learning tracking and Practice Library now surface storage failures. The root app shows a persistent red banner when it detects a storage write failure or unwritable localStorage. Existing content validation and grading remain intact.
5. **Recovery access:** Settings now exposes **Preview saved pre-restore recovery (if available)**. It uses the existing strict `previewLearnerImport` validation and the existing confirmation-gated `restoreLearnerArchive`. The original export/import archive format and the pre-restore recovery snapshot are unchanged. A failed write or quota exhaustion cannot be repaired by the app automatically: preserve user data and alert instead.
6. **Offline connection wording:** A standard web page is no longer described as unquestionably cached. Offline lessons/practice are intended for the bundled Android installation or *successfully installed* PWA; the normal development website requires the dev server.

## Windows — source and PWA

Extract the ZIP, open `ece-board-review-v10.69.0` and run:

```powershell
node --version
npm ci
npm run verify:mobile:mob03
npm run dev
```

For PWA installation, run:

```powershell
npm run build:pwa
npm run preview
```

Open `http://localhost:4173` in Chrome/Edge on the **same PC** (or use HTTPS for other devices; service workers cannot install from an ordinary HTTP remote host). Wait for the first asset load, close/reopen the PWA or reload once the first worker activates, then open **Settings → Offline study and storage → Check offline files**. Only rely on offline operation after the control confirms that the study files are cached.

Test offline via DevTools **Network → Offline**, then reopen the installed PWA without a connection. Verify subject catalog, local lessons, KaTeX, Practice Library, stored scores, backups, and formula quick sheets. Verify AI chat/live voice do NOT claim offline access. Test bad connectivity, full storage and browser re-launch; confirm warning rather than fabricated saved results. The worker does not synchronize browser and Android learner data.

## Windows — Android package preparation

Install Node.js 22+, Android Studio + SDK, and a working JDK/Android toolchain. From the extracted source directory:

```powershell
npm ci
npm run verify:mobile:mob03
npm run mobile:android:setup   # Installs Capacitor 8 packages; generates Android platform once
npm run mobile:android:open    # Compile/run in Android Studio
```

After editing the source on the same Windows checkout, use `npm run mobile:android:sync`, then build/run again in Android Studio. The generated `study-assets.json` is bundled along with the Vite output. With airplane mode ON, confirm that lessons, built-in exercises, locally saved progress and mathematical content still load *after app restart*.

**Important Android limitation:** Existing browser-style JSON downloads and file inputs may not export/import reliably from an Android WebView; MOB-04 should use native Filesystem, Share and Document Picker integration, test with real device storage, and verify a recovery path. Do **not** assume learner backups exist until the JSON file has been opened outside the app. Avoid clearing Android app data or uninstalling until an external backup is verified. The platform has separate storage from the desktop browser. No encrypted cloud sync is in this batch.

## Verified in this environment

- `npm run verify:mobile:mob03`: **PASS**, including MOB-01 code guards; **391 untouched predecessor `src` files** SHA-256-checked against a full file-level MOB-02 baseline; **8 reviewed modifications**; **3 new TS/TSX files** syntactically parsed; synthetic PWA worker (install success/failure, offline route fallback, versioned cache/readiness, no API interception); and a simulated localStorage write failure.
- Probability & Statistics source and Python QA: **PASS**: 80 lessons and 204 questions unchanged, 220 fingerprints intact; 140 independent items still developmental and **zero scored questions**.
- Legacy Learn Reader, Practice Library and Manual Learn source QA: **PASS**.
- `npm ci --offline`: **NOT AVAILABLE** (npm registry package not in local cache). Full Vite build, actual Android/Gradle build, TypeScript project typecheck, browser UI smoke and physical phone tests: **NOT RUN**. These remain necessary for release readiness; source syntax tests do not replace them.

## Release safeguards

- No educational questions, answer keys, question grading, certified-scored pool, strict mock exam or Deep Focus guard was changed.
- No generated flashcards/online AI/voice responses are cached. `VITE_API_BASE_URL` is an optional secure backend URL only; never put a Gemini API key in the frontend.
- Android local assets are bundled by the Capacitor WebView build; on-device WebView behavior is **not** independently tested here.
- Explicit backups are still essential. Browser storage persistence permission is best-effort and may be denied even if requested. A cache is not a learner backup.

## Next

**MOB-04:** Capacitor Android integration and native file export/import (Filesystem/Share/Documents), proper back handling, secure network boundary, status bar/safe areas, and APK generation. **MOB-05:** device/offline evidence and release packaging.
