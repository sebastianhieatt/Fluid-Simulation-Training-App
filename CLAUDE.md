# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static, no-build study app (plain HTML/CSS/JS, no package.json, no dependencies) that teaches a high-school student (first-semester AP Calc AB) to build a FLIP water tank sim on an ESP32-S3 round AMOLED, steered by the QMI8658 IMU. See README.md for the course outline and user-facing features.

## Commands

```sh
node server.js                # run the app at http://localhost:8000; saves progress to progress.json
open index.html               # also works, but progress then stays in browser localStorage only
node test/check-content.js    # validates content.js and the pure logic in app.js
node test/check-sim.js        # headless check of sim.js (tilt response, containment, idle stop)
node test/check-server.js     # server.js: progress round-trip, bad JSON, path traversal
```

There is no linter or test runner; each test is a plain Node script using `assert` that exits non-zero on failure. Run them after any change to `content.js`, `app.js` or `sim.js`.

## Architecture

Scripts load in order `content.js` → `app.js` → `sim.js` as classic scripts sharing `window` (no modules, no bundler).

- **`content.js`** — all course data. `window.CURRICULUM` is modules of lessons `{id, title, topics, body, links, quiz, long?}`; `window.PROJECTS` (at the end) groups lesson ids into milestones with build spec, rubric, `buildDays`, plus optional `optional` lessons and a project `exam`. Every lesson must appear in exactly one milestone; `check-content.js` enforces this, unique ids, ≥3 topics, ≥3 quiz items, ≥1 link, valid `related` ids, and that each quiz item's own answer grades correctly. Math is written as `\( \)` / `$$ $$` inside `R\`...\`` template strings. Quiz formats are in README.md.
- **`app.js`** — two halves:
  1. Top-level pure functions (`grade`, `schedule`, `gradeSchema`/`gradePrompt`, `repoSchema`/`repoPrompt`, `parseRepoUrl`, `pickFiles`, `fetchRepo`) exported via `module.exports` when run in Node — this is what the tests import. Keep testable logic here, DOM-free.
  2. An IIFE guarded by `typeof document !== 'undefined'` holding all UI: hash router (`route()`: `#review`, `#project/<id>`, `#exam/<id>`, `#milestone/<id>`, `#<lessonId>`), rendering, and progress (shape `{lessons, missed, long, graded, projects}`; `graded` keeps every Claude grading run per long prompt) saved to localStorage under key `fluid-trainer-progress-v1` and, when served over http, PUT to `/progress` (server.js writes `progress.json`; the file wins on load). Changing that shape breaks saved progress unless migrated or the key is bumped.
- **Claude grading** — the Anthropic SDK is dynamically imported from jsDelivr (`SDK_URL`) in the browser, using the user's key from localStorage. `MODEL` and the `COURSE` context string live at the top of the grading section. Responses use JSON schemas whose lesson-id fields are enums of real lesson ids; prompts wrap student input in tags and the system prompt says to ignore instructions inside it (tests assert this).
- **Repo grading** — `fetchRepo` uses the unauthenticated GitHub API plus `raw.githubusercontent.com`; `pickFiles` filters by `SKIP_DIRS`/`TEXT_EXT`/`TEXT_NAMES` and caps total size (~200 KB).
- **`sim.js`** — self-contained IIFE: a 32×32 FLIP sim in a circular tank, simulated in the device's rotating frame (gravity rotates; Euler, centrifugal and Coriolis forces added). Conventions: tank diameter = 1, y down, angles positive clockwise. The animation loop stops when the water settles. `check-sim.js` `eval`s the source with stubbed DOM/canvas, so `sim.js` must only touch the DOM via `getElementById('fluid'|'dial'|'knob')`, `getComputedStyle`, `matchMedia` and `requestAnimationFrame` (or extend the stubs).
