# Cybersecurity Lab
Beginner cybersecurity course in the browser, built on the same engine pattern as UAT Lab's Data Lab (lessons, quizzes, labs, checkpoints, exam, career page). No install, no server; progress is kept in the browser (`cy-v1`).

- 8 modules, 16 lessons, 16 guided exercises, 8 practice labs (8 tasks each, 5 to complete), 96-question bank, 40-question mock.
- Pages: `index.html` (home), `module.html?m=N`, `lab.html?lab=id`, `exam.html`, `career.html` (with sources and caveats).
- Content files: `cy-mods.js` (modules, Start-here, exercises), `cy-lessons.js`, `cy-q.js`, `cy-labs.js`. Engine: `cy-core.js`, `cy-module.js`, `cy-lab.js`.
- Tests (Playwright): `python3 tests/smoke.py` (every page, no errors), `python3 tests/full.py` (completes all 8 modules through the UI).
- Defensive teaching only. Facts checked against public sources on 2026-11-26; see career.html "Where this came from".
