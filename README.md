# Fluid Sim Trainer

Study app for building a water-and-air tank simulation on the Waveshare ESP32-S3-Touch-AMOLED-1.43(-B), steered by tilting the board: first in 2D, then in 3D.

The course is two projects. Each project is split into milestones: lessons to pass first, then something to build and commit to GitHub, graded against a rubric. Each lesson has a short summary, links to the real sources (Khan Academy, 3Blue1Brown, Stam's papers, Espressif docs, Waveshare demos), and a quiz. Scores and missed questions are saved in the browser; "Review missed" re-asks the ones you got wrong.

## Run

```sh
node server.js      # then open http://localhost:8000
```

Progress is saved to `progress.json` in this folder (git ignores it), with a copy in the browser's storage as a backup. The server needs only Node, no installs, and only accepts connections from this computer. `open index.html` still works, but then progress lives only in that browser. The Claude API key always stays in browser storage, never in the file. Math rendering (KaTeX) loads from a CDN, so it needs internet; without it, equations show as raw LaTeX.

### Use it from another computer or phone

Keep one copy running on the Mac and reach it over [Tailscale](https://tailscale.com), so there is still only one `progress.json`:

1. Install Tailscale on the Mac and the other device, signed in to the same account. In the Tailscale admin console's DNS page, turn on MagicDNS and HTTPS certificates.
2. On the Mac: `ALLOW_HOST=<mac>.<tailnet>.ts.net node server.js`, then in another terminal `tailscale serve --bg 8000`.
3. On the other device, open `https://<mac>.<tailnet>.ts.net` and paste your Claude API key again (it stays per browser).

The Mac must be awake. Study on one device at a time: each save sends all your progress, so two open tabs overwrite each other; reload to pick up the other device's work. Don't use `tailscale funnel`: it would make the server public, and it has no login.

## Long answers (AI grading)

Most lessons end with an "Explain it" prompt: either an explanation or a word problem. Click **Claude API key** in the sidebar and paste a key from https://console.anthropic.com. Your answer is then graded by Claude (`claude-opus-5-5`), and you get:

- a score out of 100
- what you got right
- corrections to wrong claims
- missing points
- lessons to relearn or study next

Every grading is saved with your progress, including your answer. Under each prompt the latest result stays open, older attempts are folded with their date and score, and the box is pre-filled with your last answer so you can revise it.

Each grading is one API call, billed to your key at a few cents at most. The key is stored only in this browser's localStorage and is sent only to `api.anthropic.com`. Without a key, the button shows the key points and suggested lessons instead.

## Projects

**Project 1: 2D water tank** (C with ESP-IDF)

1. Toolchain and first pixels: git and GitHub, ESP-IDF, C for C++ programmers (pointers, memory without RAII, headers and debugging), C for simulations, ESP32-S3 memory and compute, the round display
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

After its theory lessons, each milestone has 2–4 **Code:** lessons with no theory, only the build broken into steps. Each one names the file and function signatures to write, the steps inside the function, the test to add and what "done" means, plus a quiz on the exact code and a Claude-graded "write this function" prompt. Together they cover every line of the milestone's rubric. A milestone's `buildDays` now counts only putting the pieces together, the README and the video.

## Deadline and pacing

Set a due date on a project's page, and optionally on single milestones in its table. Between two due dates the app spreads the work evenly up to 90% of that stretch, keeping the last 10% spare: one unit per lesson, a few units per build, and a readiness exam. Every lesson is scheduled before the final build. The sidebar shows whether you're on track or how many days behind you are. The readiness exam asks one random question from every required lesson; pass it with 80% before you start the final build.

## Grading a GitHub repo

On each milestone page, paste your public repo link (or a tag link like `github.com/you/tank/tree/m2`). The app:

1. Asks GitHub's API (`api.github.com`) for the commit and file list, then downloads text files (code, CMake, README; not `build/` or binaries; about 200 KB at most) from `raw.githubusercontent.com`.
2. Sends those files, the milestone spec and the rubric to Claude, which marks each rubric item met / partly / not yet with evidence and a fix, lists bugs, and suggests lessons.

The grade is saved with the commit it read. Claude can't run your code or see your board, so put measurements (fps, test output) and a video link in your README. GitHub allows 60 unauthenticated API requests an hour, and each grading uses 2–3 of them. Only public repos work.

## Add content

Edit `content.js`. Lessons live in `window.CURRICULUM`; `window.PROJECTS` (at the end) lists which lessons each milestone needs, its build spec, rubric and `buildDays`. Every lesson must be in exactly one milestone. Each lesson is `{id, title, topics, body, links, quiz}`; `topics` is the "What you should understand" list shown above the reading. Quiz items look like this:

```js
{ q: 'Question', choices: ['right', 'wrong', 'wrong'], answer: 0, explain: 'why' }
{ q: 'Question', numeric: 4, tol: 0.1, explain: 'why' }
{ q: 'Type the command', typed: [/^git add (-A|\.)$/], show: 'git add -A', explain: 'why' }
{ q: 'Type the C line', typed: loose('x = i - dt0 * u[IX(i,j)];'), show: 'x = i - dt0 * u[IX(i,j)];' }
{ q: 'Put these in order', order: ['first step', 'second step', 'third step'], explain: 'why' }
```

Choices and steps are shuffled when shown, so write them right answer first / in the right order. Ordering questions are answered by dragging each step into a numbered box (or tapping a step, then a box). Typed answers ignore extra spaces; `loose(...)` (top of `content.js`) turns model code lines into regexes that also ignore spaces and accept `2`, `2.0` or `2.0f` for numbers. Append new questions to the end of a lesson's `quiz`: question ids are their position, so inserting would mix up saved "missed" questions. A long-answer prompt goes in a lesson's `long` array:

```js
long: [{ prompt: 'Explain…', points: ['key point', ...], related: ['lesson-id', ...], code: true /* optional: code box, Claude checks the code */ }]
``` Write math as `\( inline \)` or `$$ display $$` inside `R\`...\`` strings.

Check the content after editing:

```sh
node test/check-content.js
node test/check-sim.js   # sidebar water demo: tilt response and idle stop
node test/check-server.js  # progress.json save/load
```
