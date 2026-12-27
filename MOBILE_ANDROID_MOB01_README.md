# BSECE Board Reviewer — Mobile foundation (MOB-01)

Source basis: **v10.69.0 Probability/Statistics Integrity**. Original mathematical content, questions, review status, and assessment guards are preserved. This is a **mobile-ready source batch**, not an APK or Android Studio project yet. The native `android/` project is created by Capacitor on your Windows PC.

## What was implemented

- Responsive, 5-item mobile tab bar: Today, Subjects, Practice, Progress and More. The full existing sidebar remains available through More or the header menu. A phone-oriented catalog links to all four existing board-subject sections.
- Strict-assessment, Deep Focus, and active Learn Reader modes suppress bottom navigation as appropriate. `setCurrentScreen` retains the app's existing examination and focus interception. Sidebar supports Escape dismissal.
- Mobile viewport safe areas and scrolling; KaTeX long display equations can scroll horizontally instead of clipping.
- Offline connection banner. No educational data changed and no development questions were promoted to scored status.
- A PWA manifest, icons from the existing project artwork, and an optional versioned precache service worker. The full Vite-built public content is available offline *after initial successful installation/precache*.
- Capacitor 8 configuration and an Android setup script. The Android package is a client; it does not bundle or run the Express server.
- An explicit optional `VITE_API_BASE_URL` for a future HTTPS AI backend. Android AI calls fail with a clear message when no backend is configured, instead of silently calling `https://localhost/api`.

## Start with the ZIP on Windows (PowerShell)

1. Extract the ZIP; open its `ece-board-review-v10.69.0` folder in VS Code or PowerShell.
2. Install Node.js 22 or newer and run `node --version` and `npm --version`.
3. Run `npm ci` to install the **existing pinned web dependencies**.
4. Run `npm run dev` for the current local server-backed desktop app. For frontend-only mobile preview, run `npm run build:mobile` then `npm run preview`.
5. To test a mobile viewport, open Chrome DevTools > Toggle device toolbar; choose a narrow Android phone screen. This is a responsive preview, not a real-device test.
6. Run `npm run verify:mobile` for the small MOB-01 source consistency check.

## Create the Android app on Windows

1. Install Android Studio (2025.2.1+ for Capacitor 8) and an Android SDK API level 24+; let Android Studio install the JDK. Make sure you have network access for npm and Gradle dependencies.
2. In PowerShell, inside the extracted project root, run:

```powershell
npm ci
npm run mobile:android:setup
npm run mobile:android:open
```

3. In Android Studio, wait for Gradle sync, connect an Android phone with USB debugging or use an emulator, and press Run.
4. For later web-source edits, run `npm run mobile:android:sync` and rerun from Android Studio.
5. For an APK: Android Studio > Build > Build Bundle(s) / APK(s) > Build APK(s). Signing and release packaging remain follow-up work.

**Do not** run `npm ci` again *during* the initial Capacitor installation after it modifies package.json and lockfile; `npm run mobile:android:setup` updates both files as a matched pair. After that, future `npm ci` uses the updated lockfile normally.

## Optional installable PWA (online on first install)

```powershell
npm ci
npm run build:pwa
npm run preview
```

PWA installation and worker caching require HTTPS in production (localhost is allowed for development). Deploy the generated `dist/` static folder to HTTPS hosting. The service worker precaches all local static assets and never stores `/api` results or AI responses. The service worker is not used in the Android WebView. Publishing the PWA on a non-root subpath requires adjustments to `base`, manifest URLs and worker scope.

## AI / server security constraints

The current `server.ts` intentionally restricts AI access using same-origin and LAN token policy. **Setting `VITE_API_BASE_URL` is not enough to enable remote mobile AI**: an authenticated, mobile-aware server endpoint, correct CORS/WebSocket origin protection and HTTPS transport must be implemented and reviewed first. No API secrets or bearer tokens belong in the APK, PWA bundle or any `VITE_*` variable. Until then, chat/voice are online-only and may be unavailable in the APK. The existing flashcard client fallback remains functional without AI.

## What still needs verification / follow-up

- **Android** `android/` scaffold, Gradle build, APK installation and physical-phone testing are not included in this ZIP; run setup locally. Android back-button handling, safe-area behavior on edge-to-edge devices, keyboard interactions and permission prompts need device tests.
- **PWA offline** precache and update semantics need browser verification after a successful Vite build. Updates are designed to avoid forcing a reload during an active exam.
- Verify long tables/formulas in algebra, differential calculus, Probability & Statistics, GEAS, Electronics and EST at 320–430 CSS px; check portrait/tablet and landscape.
- Confirm local learner storage availability, backup/restore and strict-assessment interruption/resume behavior on a physical phone.
- Do not interpret cosmetic changes or development-only calculator instructions as device-certified.

## Original build remains unchanged

`npm run build` still builds the Vite web client and the Express server. `npm run build:mobile` builds *only* the static web client that Capacitor packages (with native-mode API safeguards). `npm run build:pwa` builds static web assets plus the offline service worker; the default server build does not register a nonexistent worker.
