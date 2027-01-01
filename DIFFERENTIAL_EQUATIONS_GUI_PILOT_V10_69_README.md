# Differential Equations in BSECE Reviewer v10.69.0

The expanded Differential Equations module is available under Mathematics → Core Engineering Mathematics. It has 54 draft lessons in seven modules, 54 formula cards, and 108 native developmental practice questions. The shared practice library includes those questions and 15 supplemental items. Two 10-question timed forms save results to study history.

The original GUI pilot introduced three readers. The current app preserves their lesson and section IDs so earlier reading progress still opens the same material.

- **DE02-02** Separable solutions and initial conditions
- **DE04-02** Distinct real characteristic roots
- **DE06-02** Transform table and linearity

Review status displays the TOS allocation grid and **zero approved scored questions**. The source references identify textbook sections for editorial review. The [independent verification report](docs/Differential_Equations_Independent_Verification.md) records the audit and follow-up checks.

## Run the checks

Install the application dependencies with `npm ci`. The symbolic check requires Python with SymPy. The browser suite requires Python with Playwright and Chromium. Install Chromium with `python -m playwright install chromium` or set `CHROMIUM_PATH` to an existing Chromium executable.

```bash
npm run validate:differential-equations:pilot
npm run validate:differential-equations
npm run verify:differential-equations:math
npm run validate:math-study-upgrades
npm run validate:math:banks
npx tsc --noEmit
npm run build
```

With the app running at `http://127.0.0.1:3000`, run `npm run smoke:differential-equations`. Set `BSECE_SMOKE_URL` if the app is running at another address.

`DIFFERENTIAL_EQUATIONS_GUI_PILOT_INTEGRITY.json` records the original pilot package and its baseline.
