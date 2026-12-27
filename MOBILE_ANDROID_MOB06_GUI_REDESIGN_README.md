# MOB-06 — Mobile GUI redesign and review

Base: `BSECE_Board_Reviewer_v10.69.0_MOB05R3_Windows_Gradle_Launch_Fix_SOURCE.zip`.

## What changed

- **Phone header:** compact TopNotch ECE branding, 44px search launcher, expandable accessible topic search, larger notification/profile targets, and overflow-safe search panel. Desktop search remains.
- **Bottom navigation:** five large destinations, active state on child Mathematics/GEAS/Electronics/EST subject screens, and clear More state. Existing guarded `setCurrentScreen` is used unchanged.
- **Subjects:** the original `subjects` route now shows the compact hub on phone/tablet and retains the desktop catalog on wide screens, so breadcrumbs return to the expected mobile page; 2-column board-area cards, direct Mathematics module shortcuts, functional local search/clear/empty states, clear developmental status notice. Does not pretend incomplete content is approved.
- **Today:** compact subject/practice quick-start tiles, stronger recommendation CTA, full-width priority review start on phone; desktop secondary shortcuts retained. No synthetic learner progress.
- **Practice/Exams:** improved small-phone spacing and tap targets; exam mode tabs wrap without width overflow. Grading, timed-session states, and evidence remain untouched.
- **Learn Reader:** clearer typography spacing, larger forward/back controls, formula horizontal scrolling, TOC safe-area handling. Reading does not become certified mastery evidence.
- **More drawer & deep navigation:** inert off-canvas links when closed; keyboard focus containment, Escape dismiss and focus restoration, larger menu/breadcrumb/back targets, side safe-area support.
- **Responsive design:** small-phone and tablet rules, focus outlines, reduced-motion support, reflowing tables or code regions, readable KaTeX. Desktop layouts remain intact.
- **Calculator reminder:** concise expandable notice on mobile, full desktop text retained. Exam instructions/gates not altered.

## Exact reviewed source delta

Only the 11 paths in `scripts/MOB06_UI_APPROVED_SHA256.json` have changed under `src/`. The original `scripts/MOB04_SOURCE_BASELINE_SHA256.json` is intentionally **not** overwritten. The source test accepts only the original SHA-256 or the precisely pinned reviewed GUI SHA-256 for whitelisted files. All other 394 protected files must equal the original baseline. The full question bank, lesson content, learner stores, and assessment rules are not edited.

## Existing Windows project — small patch workflow

1. Back up the existing `ece-board-review-v10.69.0` directory (especially your `android/` project, local configurations, and any local modifications).
2. Extract the **MOB-06 GUI PATCH** into your current project root, preserving paths. Only included files are overwritten. **The patch deliberately does not contain `package.json`**, because Capacitor Android setup may have installed native dependencies there; replacing it would remove those records. The patch also includes the MOB-05R3 corrected Gradle launcher scripts for users who have not yet applied R3, but contains no `android/`, `node_modules/`, `dist/`, learner backups, APKs, or signing keys.
3. In PowerShell, in the project root:

```powershell
$env:PYTHONUTF8 = '1'
npm run verify:mobile:mob05
node .\scripts\verifyMobileMOB06.mjs
npm run mobile:android:debug
```

4. If the build passes, inspect `android\app\build\outputs\apk\debug\app-debug.apk` and `MOB05_ANDROID_BUILD_RECEIPT.json`. This remains a **debug** APK, not a signed production release or certified phone-tested version.

The separate full-source ZIP includes the new `npm run verify:mobile:mob06` shortcut in its `package.json`. The small patch uses the direct Node command instead, preserving your existing native dependency declarations. The separate full-source ZIP is for clean extraction. Do not extract a complete source ZIP over your configured local project when the small patch will do. If another developer has modified any of the same 11 source files, compare and merge those edits first; do not overwrite blindly.

## Required physical-device GUI checks (all PENDING)

- Android viewport 320/360/390/430 CSS pixels, portrait and landscape: no body-level horizontal overflow; math/table scrolling only where needed.
- System status bar, keyboard open, gesture navigation, display/font scaling, small-height phones: header/search/nav and input fields remain usable.
- Today: quick-start, recommendation and priority CTA are visible, correctly labeled, and respect assessment locks.
- Subjects: search and clear, cards and direct math shortcuts, back navigation, developmental status.
- More: open, outside-tap close, Escape, focus trap, returning focus; no hidden focusable links while closed.
- Reader: long equations, 200% text, table overflow, TOC open/close, next/previous and persistence after reopening.
- Practice: one-question phone view, answer hit targets, safe scoring and timed-session navigation.
- Mock Exams: compact tabs, back restrictions during strict attempts, correct summary and review states.
- Offline: lessons, locally bundled practice, save/reopen learner progress, native backup import/export after airplane-mode test.
- Dark theme and reduced-motion preference, accessibility labels, contrast, and speech-reader order.

## Verification performed for this source package

`verifyMobileFoundation.mjs`, `verifyMobileMOB03.mjs`, `verifyMobileMOB04.mjs`, `verifyMobileMOB05.mjs`, `verifyMobileMOB06.mjs`, JS Probability & Statistics content integrity, and Python numerical integrity. These are source / mocked-environment tests. Real Vite/Capacitor compilation, browser screenshots, a physical Android installation and visual QA **could not** be performed here because npm registry access and installed dependencies are unavailable.
