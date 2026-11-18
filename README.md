# Fluid Sim Trainer

Study app for building a water-and-air tank simulation on the Waveshare ESP32-S3-Touch-AMOLED-1.43(-B), steered by tilting the board: first in 2D, then in 3D.

The course is two projects. Each project is split into milestones: lessons to pass first, then something to build and commit to GitHub, graded against a rubric. Each lesson has a short summary, links to the real sources (Khan Academy, 3Blue1Brown, Stam's papers, Espressif docs, Waveshare demos), and a quiz. Scores and missed questions are saved in the browser; "Review missed" re-asks the ones you got wrong.

## Run

```sh
open index.html
```

No install or server needed. Math rendering (KaTeX) loads from a CDN, so it needs internet; without it, equations show as raw LaTeX.

## Long answers (AI grading)

Most lessons end with an "Explain it" prompt: either an explanation or a word problem. Click **Claude API key** in the sidebar and paste a key from https://console.anthropic.com. Your answer is then graded by Claude (`claude-opus-5-5`), and you get:

- a score out of 100
- what you got right
- corrections to wrong claims
- missing points
- lessons to relearn or study next

Each grading is one API call, billed to your key at a few cents at most. The key is stored only in this browser's localStorage and is sent only to `api.anthropic.com`. Without a key, the button shows the key points and suggested lessons instead.

## Projects

**Project 1: 2D water tank** (C with ESP-IDF)

1. Toolchain and first pixels: git and GitHub, ESP-IDF, C for simulations, ESP32-S3 memory and compute, the round display
2. Calculus to code: AP Calc AB ideas as code, gradient/divergence/Laplacian, Navier–Stokes, finite differences, CFL
3. The pressure solve: Stam's stable fluids
4. FLIP water in a round tank: free surfaces, FLIP (SPH optional)
5. Tilt it: reading the QMI8658 IMU, forces in the device's frame (final)

**Project 2: 3D water tank**

1. 3D water simulation
2. See the water: vectors, cameras and rays, finding the surface
3. Light and shadow
4. Make it look like water: reflection, refraction, Fresnel, absorption
5. 3D on the board: fitting the renderer on the ESP32-S3 (final)

## Deadline and pacing

Set a due date on a project's page. The app spreads the work evenly up to 90% of the time you have, keeping the last 10% spare: one unit per lesson, a few units per build, and a readiness exam. Every lesson is scheduled before the final build. The sidebar shows whether you're on track or how many days behind you are. The readiness exam asks one random question from every required lesson; pass it with 80% before you start the final build.

## Grading a GitHub repo

On each milestone page, paste your public repo link (or a tag link like `github.com/you/tank/tree/m2`). The app:

1. Asks GitHub's API (`api.github.com`) for the commit and file list, then downloads text files (code, CMake, README; not `build/` or binaries; about 200 KB at most) from `raw.githubusercontent.com`.
2. Sends those files, the milestone spec and the rubric to Claude, which marks each rubric item met / partly / not yet with evidence and a fix, lists bugs, and suggests lessons.

The grade is saved with the commit it read. Claude can't run your code or see your board, so put measurements (fps, test output) and a video link in your README. GitHub allows 60 unauthenticated API requests an hour, and each grading uses 2–3 of them. Only public repos work.

## Add content

Edit `content.js`. Lessons live in `window.CURRICULUM`; `window.PROJECTS` (at the end) lists which lessons each milestone needs, its build spec, rubric and `buildDays`. Every lesson must be in exactly one milestone. Each lesson is `{id, title, body, links, quiz}`. Quiz items look like this:

```js
{ q: 'Question', choices: ['right', 'wrong', 'wrong'], answer: 0, explain: 'why' }
{ q: 'Question', numeric: 4, tol: 0.1, explain: 'why' }
```

Choices are shuffled when shown, so the right answer can go first. A long-answer prompt goes in a lesson's `long` array:

```js
long: [{ prompt: 'Explain…', points: ['key point', ...], related: ['lesson-id', ...] }]
``` Write math as `\( inline \)` or `$$ display $$` inside `R\`...\`` strings.

Check the content after editing:

```sh
node test/check-content.js
node test/check-sim.js   # sidebar water demo: tilt response and idle stop
```
