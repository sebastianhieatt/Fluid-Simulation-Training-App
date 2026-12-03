// Curriculum: modules -> lessons. Each lesson: topics (what to understand), body (HTML, math in \( \) or $$ $$), links, quiz.
// Quiz item: {q, choices, answer: index, explain}, {q, numeric, tol, explain},
// {q, typed: [regex...], show, explain} or {q, order: [steps in the right order], explain}.
// String.raw keeps LaTeX backslashes intact.
const R = String.raw;
// Typed answers: loose('model', ...) -> regexes that ignore spaces and accept 2 / 2.0 / 2.0f for numbers.
const loose = (...models) => models.map(m => new RegExp('^' + m.replace(/;$/, '').replace(/\s+/g, '')
  .split(/(\d+(?:\.\d+)?f?)/).map((part, k) => k % 2
    ? part.replace(/f$/, '').replace('.', '\\.') + (part.includes('.') ? '' : '(\\.0*)?') + 'f? ?'
    : part.split('').map(c => c.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + ' ?').join('')).join('') + ';?$'));

window.CURRICULUM = [
{
  id: 'calc', title: '0. Calculus bridge (from AP Calc AB)',
  lessons: [
  {
    id: 'calc-deriv', title: 'Derivatives in code: limits become finite differences',
    topics: ['The derivative as a limit, and why code stops before the limit with a small fixed h', 'Forward, backward and central differences, and when each is usable', 'Why the central difference is more accurate (errors on each side cancel)', 'How grid spacing h plays the role of the limit\'s h', 'Partial derivatives: the same idea along one axis with the other held fixed'],
    body: R`
<p>In AP Calc AB you define the derivative with a limit:
$$f'(x) = \lim_{h\to 0}\frac{f(x+h) - f(x)}{h}$$
It's the slope of the tangent line, or the instantaneous rate of change.</p>
<p>A computer can't take a limit. It stores numbers at separate points, like grid cells 1 cm apart. So a simulation stops <i>before</i> the limit and uses a small, fixed \(h\):
$$f'(x) \approx \frac{f(x+h) - f(x)}{h}\quad\text{(forward difference)}\qquad f'(x) \approx \frac{f(x+h) - f(x-h)}{2h}\quad\text{(central difference)}$$
This is the difference quotient from the start of your class. In a fluid sim, \(h\) is the grid spacing.</p>
<p>The central difference is usually much more accurate. It's the average of the slopes just left and just right, so the errors on each side mostly cancel.</p>
<p><b>Rates of change everywhere:</b> velocity is the derivative of position, so position changes by velocity × time each frame. In 2D, a <b>partial derivative</b> is the same AB derivative with the other variable held still (<a href="#math-grad">Vectors, partial derivatives, gradient</a>).</p>`,
    links: [
      { label: '3Blue1Brown: The essence of calculus, ch. 1 (video)', url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM' },
      { label: '3Blue1Brown: The paradox of the derivative, ch. 2 (video)', url: 'https://www.youtube.com/watch?v=9vKqVkMQHKk' },
      { label: 'Khan Academy AP Calc AB: Differentiation, definition and basic rules', url: 'https://www.khanacademy.org/math/ap-calculus-ab/ab-differentiation-1-new' },
    ],
    quiz: [
      { q: R`For \(f(x) = x^2\), what is \(f'(3)\)?`, numeric: 6, tol: 0, explain: R`Power rule: \(f'(x) = 2x\).` },
      { q: R`Forward difference for \(f(x) = x^2\) at \(x = 3\) with \(h = 0.1\): \((f(3.1) - f(3))/0.1\) = ?`, numeric: 6.1, tol: 0.0001, explain: '(9.61 − 9) / 0.1 = 6.1. Close to 6 but off by h.' },
      { q: R`Central difference for \(f(x) = x^2\) at \(x = 3\) with \(h = 0.1\): \((f(3.1) - f(2.9))/0.2\) = ?`, numeric: 6, tol: 0.0001, explain: '(9.61 − 8.41) / 0.2 = 6. Exact for a parabola: the left and right errors cancel.' },
      { q: 'Why can\'t simulation code just take the limit as h goes to 0?', choices: ['Values are only stored at separate grid points, so h can\'t be smaller than the grid spacing', 'Computers can\'t divide', 'Limits don\'t exist for fluids', 'It would make the fluid compressible'], answer: 0 },
      { q: R`What is the derivative of \(3x^4\) at \(x = 1\)?`, numeric: 12, tol: 0, explain: R`\(12x^3\) at 1.` },
      { q: 'A particle has position 2 m and velocity 3 m/s. After a 0.1 s frame, roughly where is it, in m?', numeric: 2.3, tol: 0.0001, explain: 'New position ≈ old position + velocity × Δt.' },
      { q: 'Velocity is the derivative of…', choices: ['Position', 'Acceleration', 'Force', 'Mass'], answer: 0 },
      { q: 'Type the C line that sets <code>dfdx</code> to the <b>central</b> difference of array <code>f</code> at index <code>i</code>, grid spacing <code>h</code>.', typed: loose('dfdx = (f[i+1] - f[i-1]) / (2*h);', 'dfdx = (f[i+1] - f[i-1]) / (h*2);', 'dfdx = (f[i+1] - f[i-1]) * 0.5 / h;', 'dfdx = 0.5 * (f[i+1] - f[i-1]) / h;'), show: 'dfdx = (f[i+1] - f[i-1]) / (2*h);', explain: 'Right neighbour minus left neighbour, over the distance between them (2h).' },
      { q: 'Your forward-difference slope is off by about 5%. What is the cheapest way to make it much more accurate without a finer grid?', choices: ['Switch to the central difference', 'Use double instead of float', 'Make h bigger', 'Run more frames per second'], answer: 0, explain: 'Central differences are 2nd-order: the left and right errors mostly cancel.' },
      { q: R`Spot the bug: <pre><code>for (int i = 0; i &lt; n; i++)
    d[i] = (f[i+1] - f[i-1]) / (2*h);</code></pre>`, choices: ['At i = 0 and i = n − 1 it reads outside the array (f[-1] and f[n])', 'A central difference divides by h², not 2h', 'The loop should count down', 'Nothing is wrong'], answer: 0, explain: 'Loop over 1 … n−2, and handle the ends with a one-sided difference or a boundary rule.' },
    ],
    long: [{
      code: true,
      prompt: 'You record a falling particle\'s height <code>y[k]</code> every frame, with frame time <code>dt</code>. Write C code that estimates its velocity at frame <code>k</code> from the stored heights. Say which difference you used and why, and what you must do differently at the newest frame.',
      points: [
        'Central difference v ≈ (y[k+1] − y[k−1]) / (2·dt), more accurate (errors on each side cancel)',
        'dt plays the role of h: the spacing between samples',
        'At the newest frame there is no y[k+1], so use a backward difference (y[k] − y[k−1]) / dt',
        'One-sided differences are only 1st-order: error shrinks in proportion to dt, not dt²',
      ],
      related: ['calc-deriv', 'disc-fd', 'calc-diffeq'],
    }],
  },
  {
    id: 'calc-second', title: 'Second derivatives, concavity, and neighbours',
    topics: ['The second derivative as the change in slope (concavity)', 'f[i+1] − 2f[i] + f[i−1] over h²: a value compared with the average of its neighbours', 'The Laplacian as the 2D version of the second derivative', 'Why updates read from an old array and write to a new one', 'Why an explicit diffusion step goes unstable when k is above about 0.5'],
    body: R`
<p>The <b>second derivative</b> \(f''(x)\) is the rate of change of the slope. In AB you use it for concavity: \(f'' > 0\) means concave up (a cup), \(f'' < 0\) means concave down (a cap). For motion, it's acceleration.</p>
<p>Apply the difference idea twice and you get a formula that uses only a point and its two neighbours:
$$f''(x) \approx \frac{f(x+h) - 2f(x) + f(x-h)}{h^2}$$
Rearranged, the top is \(2\left[\tfrac{f(x+h)+f(x-h)}{2} - f(x)\right]\), twice the gap between the <b>average of the neighbours</b> and the point itself.</p>
<p>So concave up at a point means the point sits <i>below</i> its neighbours' average, like the bottom of a cup.</p>
<p>This one idea runs the whole course. The 2D version is the <b>Laplacian</b> (<a href="#math-divcurl">Divergence, curl, Laplacian</a>). Diffusion and viscosity nudge each cell toward its neighbours' average, which fills cups and flattens caps.</p>`,
    links: [
      { label: '3Blue1Brown: Higher order derivatives, ch. 10 (video)', url: 'https://www.youtube.com/watch?v=BLkz5LGWihw' },
      { label: 'Khan Academy AP Calc AB: Analytical applications of differentiation (concavity, second derivative test)', url: 'https://www.khanacademy.org/math/ap-calculus-ab/ab-diff-analytical-applications-new' },
    ],
    quiz: [
      { q: R`For \(f(x) = x^3\), what is \(f''(2)\)?`, numeric: 12, tol: 0, explain: R`\(f' = 3x^2\), \(f'' = 6x\) = 12.` },
      { q: R`Grid values with \(h = 1\): \(f(0) = 1\), \(f(1) = 4\), \(f(2) = 9\). Estimate \(f''(1)\).`, numeric: 2, tol: 0, explain: '(9 − 2·4 + 1) / 1² = 2. These are values of (x+1)², whose second derivative is exactly 2.' },
      { q: 'If a graph is concave up at a point, the point is…', choices: ['Below the average of its neighbours', 'Above the average of its neighbours', 'Equal to its neighbours', 'Always zero'], answer: 0 },
      { q: 'Second derivative of position with respect to time is…', choices: ['Acceleration', 'Velocity', 'Distance', 'Jerk'], answer: 0 },
      { q: 'Diffusion moves each value toward its neighbours\' average. A cell at the bottom of a "cup" (f″ > 0) will…', choices: ['Increase', 'Decrease', 'Stay the same', 'Become negative'], answer: 0 },
      { q: R`Values \(f(x-h) = 5\), \(f(x) = 5\), \(f(x+h) = 5\). What is the second-difference estimate of \(f''(x)\)?`, numeric: 0, tol: 0, explain: 'A flat line has no curvature, so diffusion leaves it alone.' },
      { q: R`Type the C line that sets <code>d2</code> to the second-difference estimate of \(f''\) at index <code>i</code>, spacing <code>h</code>.`, typed: loose('d2 = (f[i+1] - 2*f[i] + f[i-1]) / (h*h);', 'd2 = (f[i-1] - 2*f[i] + f[i+1]) / (h*h);', 'd2 = (f[i+1] + f[i-1] - 2*f[i]) / (h*h);', 'd2 = (f[i+1] - 2*f[i] + f[i-1]) / h / h;'), show: 'd2 = (f[i+1] - 2*f[i] + f[i-1]) / (h*h);', explain: 'Neighbours minus twice the centre, over h².' },
      { q: R`Your test feeds in \(f(x) = x^2\) (so \(f'' = 2\)) with \(h = 0.1\) and prints 0.2. Which bug?<pre><code>d2 = (f[i+1] - 2*f[i] + f[i-1]) / h;</code></pre>`, choices: ['It divides by h instead of h², so the answer is h times too small', 'The signs of the neighbours are wrong', 'x² has no second derivative', 'It should use the central first difference'], answer: 0, explain: '2 × 0.1 = 0.2: exactly one factor of h missing.' },
    ],
    long: [{
      code: true,
      prompt: 'Write a C loop that applies one explicit smoothing step to a 1D array <code>f[0..n-1]</code>: each interior value moves toward its neighbours\' average by a factor <code>k</code>. Write it using the second difference, explain why you need a second output array, what you do at the two ends, and what happens if <code>k</code> is too large.',
      points: [
        'out[i] = f[i] + k·(f[i+1] − 2f[i] + f[i−1]) for i = 1 … n−2 (k = ν·Δt/h²)',
        'A second array keeps every update using old neighbour values; updating in place mixes new and old values',
        'The ends need a boundary rule, e.g. copy the neighbour (no flow) or hold a fixed value',
        'If k is above about 0.5 in 1D, values overshoot and oscillate: the explicit step goes unstable',
      ],
      related: ['calc-second', 'math-3b1b-heat', 'disc-cfl'],
    }],
  },
  {
    id: 'calc-integral', title: 'Integrals as accumulation: adding up every frame',
    topics: ['Each frame adding rate × Δt is a left Riemann sum', 'The Fundamental Theorem of Calculus: integrating velocity gives change in position', 'Summing density × cell area as a Riemann sum over space', 'Using a total that should stay constant as a bug check', 'How Δt trades accuracy against work per second'],
    body: R`
<p>AB unit 6: a definite integral adds up a rate over time.
$$\text{change in position} = \int_a^b v(t)\,dt$$
You approximate it with a <b>Riemann sum</b>: slice time into pieces of width \(\Delta t\) and add \(v \cdot \Delta t\) for each slice.</p>
<p>A simulation <i>is</i> a Riemann sum running live. Every frame it does <code>position += velocity * dt</code>, a left Riemann sum. Smaller \(\Delta t\) = closer to the true integral, but more frames of work.</p>
<p>Integrals over <b>space</b> matter too. Total dye in the box ≈ sum over all cells of (density × cell area). A good solver keeps that total roughly constant as the dye moves around. Checking it is a great debugging test for your ESP32 code.</p>
<p>The <b>Fundamental Theorem of Calculus</b> ties it together: integrating a rate gives the total change. Watch 3Blue1Brown ch. 8–9 for why area and slope are inverse ideas.</p>`,
    links: [
      { label: '3Blue1Brown: Integration and the fundamental theorem of calculus, ch. 8 (video)', url: 'https://www.youtube.com/watch?v=rfG8ce4nNh0' },
      { label: '3Blue1Brown: What does area have to do with slope?, ch. 9 (video)', url: 'https://www.youtube.com/watch?v=FnJqaIESC2s' },
      { label: 'Khan Academy AP Calc AB: Integration and accumulation of change', url: 'https://www.khanacademy.org/math/ap-calculus-ab/ab-integration-new' },
    ],
    quiz: [
      { q: R`Velocity \(v(t) = 2t\) on \([0, 2]\). Left Riemann sum with \(\Delta t = 0.5\) (samples at t = 0, 0.5, 1, 1.5)?`, numeric: 3, tol: 0.0001, explain: '0.5 × (0 + 1 + 2 + 3) = 3.' },
      { q: R`Exact value of \(\int_0^2 2t\,dt\)?`, numeric: 4, tol: 0, explain: R`\(t^2\) from 0 to 2.` },
      { q: 'The left sum (3) underestimates the exact answer (4) here because…', choices: ['v is increasing, so the left end of each slice is the smallest value', 'Δt is negative', 'Riemann sums always underestimate', 'The function is concave down'], answer: 0 },
      { q: 'What does `position += velocity * dt` every frame compute?', choices: ['A left Riemann sum of velocity, i.e. approximate position', 'The derivative of velocity', 'The average velocity', 'The pressure'], answer: 0 },
      { q: 'Grid of 64×64 cells on a 1×1 box. Every cell has dye density 0.5. Total dye (density × cell area, summed)?', numeric: 0.5, tol: 0.0001, explain: '4096 cells × 0.5 × (1/64)² = 0.5.' },
      { q: 'Halving Δt in a Riemann sum generally…', choices: ['Brings it closer to the exact integral, but doubles the steps', 'Makes it less accurate', 'Has no effect', 'Changes the integral\'s true value'], answer: 0 },
      { q: 'Type the C line for one left-Riemann-sum step of particle <code>i</code>\'s x position from its velocity (arrays <code>px</code>, <code>vx</code>, timestep <code>dt</code>).', typed: loose('px[i] += vx[i] * dt;', 'px[i] += dt * vx[i];', 'px[i] = px[i] + vx[i] * dt;', 'px[i] = px[i] + dt * vx[i];'), show: 'px[i] += vx[i] * dt;', explain: 'Add rate × Δt each frame: a Riemann sum running live.' },
      { q: 'Your debug print of total water (sum of density × cell area) drops by 1% every frame, and nothing drains. What does that tell you?', choices: ['The solver is losing mass: a bug or numerical leak to track down', 'Normal: integrals always shrink over time', 'The timestep is too small', 'The screen is clipping the edges'], answer: 0, explain: 'Without sources or sinks the total should stay about constant. That check is a cheap, powerful test.' },
      { q: 'A sensor reads velocity 2, 4 and 6 m/s at t = 0, 0.5 and 1.0 s. Left Riemann sum of the distance from t = 0 to 1.5 s with Δt = 0.5, in m?', numeric: 6, tol: 0.0001, explain: '(2 + 4 + 6) × 0.5 = 6.' },
    ],
    long: [{
      prompt: R`Explain how the Fundamental Theorem of Calculus and Riemann sums show up inside a fluid simulation's main loop. Use the line <code>position += velocity * dt</code> and the idea of checking total dye as your examples.`,
      points: [
        'Each frame adds rate × Δt: a left Riemann sum building up the integral of velocity',
        'FTC: integrating velocity (a rate) gives the change in position (the accumulated quantity)',
        'Smaller Δt = more accurate, but more frames/work per second of simulated time',
        'Total dye ≈ sum of density × cell area, a Riemann sum over space (a double integral)',
        'Total dye should stay about constant (only sources and fading change it), which makes a useful bug check',
      ],
      related: ['calc-integral', 'calc-deriv', 'disc-cfl'],
    }],
  },
  {
    id: 'calc-diffeq', title: 'Differential equations, slope fields, stepping time',
    topics: ['What a differential equation and its slope field describe', 'Euler\'s method: new value = old value + slope × Δt', 'Why big steps overshoot and can go unstable', 'Comparing an Euler result with the exact exponential solution', 'Choosing Δt or substeps for a real-time sim'],
    body: R`
<p>AB unit 7: a <b>differential equation</b> gives a rule for the rate of change, like \(\frac{dy}{dt} = ky\). A <b>slope field</b> draws that rule as a little tangent segment at every point. A solution curve follows the segments.</p>
<p>For \(\frac{dy}{dt} = ky\), separation of variables gives \(y = y_0 e^{kt}\): exponential growth (\(k>0\)) or decay (\(k<0\)).</p>
<p>A simulator does what you'd do by hand on a slope field. Stand at a point, read the slope, take a small step along it, repeat. That's <b>Euler's method</b> (officially a BC topic, but it's just "slope × step"):
$$y_{new} = y + \frac{dy}{dt}\,\Delta t$$</p>
<p>The Navier–Stokes equations are a giant differential equation with a value at every grid cell instead of a single \(y\). Same idea, many more numbers.</p>
<p>You've already seen exponential decay in this app. The demo circle multiplies dye by 0.998 every frame, and in the heat equation lesson each wave pattern decays like \(e^{-kt}\).</p>`,
    links: [
      { label: 'Khan Academy AP Calc AB: Differential equations (slope fields, separation of variables, exponential models)', url: 'https://www.khanacademy.org/math/ap-calculus-ab/ab-differential-equations-new' },
      { label: '3Blue1Brown: Differential equations, a tourist\'s guide | DE1 (video)', url: 'https://www.youtube.com/watch?v=p_di4Zn4wz4', note: 'goes beyond AB; watch for the intuition' },
    ],
    quiz: [
      { q: R`Slope field for \(\frac{dy}{dx} = x - y\). What is the slope of the segment drawn at (2, 1)?`, numeric: 1, tol: 0 },
      { q: R`Solution of \(\frac{dy}{dt} = ky\) with \(y(0) = y_0\)?`, choices: [R`\(y_0 e^{kt}\)`, R`\(y_0 + kt\)`, R`\(k e^{y_0 t}\)`, R`\(y_0 t^k\)`], answer: 0 },
      { q: R`\(\frac{dy}{dt} = -0.5y\), \(y(0) = 8\). One Euler step with \(\Delta t = 1\) gives \(y(1) \approx\)?`, numeric: 4, tol: 0, explain: '8 + 1·(−0.5·8) = 4.' },
      { q: R`Exact \(y(1)\) for that equation (\(8e^{-0.5}\)), to 2 decimals?`, numeric: 4.85, tol: 0.01, explain: 'Euler with a big step undershot. Smaller steps get closer.' },
      { q: 'Dye is multiplied by 0.998 every frame. Which kind of change is that?', choices: ['Exponential decay', 'Linear decay', 'Exponential growth', 'No change'], answer: 0 },
      { q: 'How is a fluid sim like following a slope field?', choices: ['Each frame it reads the current rate of change and takes a small step along it', 'It draws arrows on the screen', 'It solves for an exact formula', 'It only works for one variable'], answer: 0 },
      { q: R`\(\frac{dy}{dt} = -0.5\,y\). Type the C line for one Euler step of <code>y</code> with timestep <code>dt</code>.`, typed: loose('y += -0.5f * y * dt;', 'y -= 0.5f * y * dt;', 'y = y - 0.5f * y * dt;', 'y += -0.5f * dt * y;', 'y -= 0.5f * dt * y;', 'y = y - 0.5f * dt * y;', 'y = y + -0.5f * y * dt;'), show: 'y -= 0.5f * y * dt;', explain: 'New value = old value + slope × step.' },
      { q: 'Dye fades nicely at 60 fps, but at 30 fps it fades at half the speed. You multiply it by 0.998 every frame. Fix?', choices: [R`Make the factor depend on the time step, e.g. multiply by \(e^{-k\,\Delta t}\)`, 'Multiply by 0.998 twice per frame forever', 'Switch to double', 'Lower the screen brightness'], answer: 0, explain: 'A per-frame factor ties the decay to the frame rate. Tie it to time instead.' },
    ],
    long: [{
      prompt: R`<b>Word problem.</b> A dye blob in your sim fades by the rule \(\frac{dD}{dt} = -0.12D\) (D = dye amount, t in seconds), starting at \(D = 100\). (1) Solve it exactly and find D after 5 s. (2) Do one Euler step of 5 s and compare. (3) Do five 1-second Euler steps and compare. (4) Explain what this tells you about choosing \(\Delta t\) in a real-time simulation.`,
      points: [
        'Exact: D = 100 e^(−0.12t); D(5) = 100 e^(−0.6) ≈ 54.9',
        'One Euler step of 5 s: 100 + 5·(−12) = 40, a big undershoot',
        'Five 1 s steps: multiply by 0.88 five times → 100·0.88⁵ ≈ 52.8, much closer',
        'Smaller Δt = more accurate but more steps (more computation per second)',
        'Too large a step can overshoot badly or even go unstable (e.g. negative dye if k·Δt > 1)',
        'In real time you pick the largest Δt that stays stable/accurate enough, or use substeps',
      ],
      related: ['calc-diffeq', 'math-3b1b-ode', 'disc-cfl'],
    }],
  }],
},
{
  id: 'math', title: '1. Math foundations',
  lessons: [
  {
    id: 'math-grad', title: 'Vectors, partial derivatives, gradient',
    topics: ['Scalar fields versus vector fields', 'Partial derivatives on a grid with central differences', 'The gradient points uphill; −∇p pushes water from high to low pressure', 'The dot product and what it measures', 'Why gradient loops run over interior cells and leave the border to set_bnd'],
    body: R`
<p>A fluid is described by <b>fields</b>: a value at every point in space. Density \(\rho(x,y)\) is a <b>scalar field</b>; velocity \(\mathbf{u}(x,y) = (u, v)\) is a <b>vector field</b>.</p>
<p>A <b>partial derivative</b> \(\partial f/\partial x\) measures how \(f\) changes when only \(x\) moves and every other variable is held fixed. If you know AB derivatives, you already know how: treat \(y\) as a constant number and use the usual rules.</p>
<p>The <b>gradient</b> collects all partials into a vector:
$$\nabla f = \left(\frac{\partial f}{\partial x}, \frac{\partial f}{\partial y}\right)$$
It points in the direction of steepest increase. In fluids, \(-\nabla p\) pushes fluid from high pressure toward low pressure.</p>
<p>The <b>dot product</b> \(\mathbf{a}\cdot\mathbf{b} = a_x b_x + a_y b_y\) appears in the advection term \((\mathbf{u}\cdot\nabla)\mathbf{u}\).</p>`,
    links: [
      { label: '3Blue1Brown: Vectors | Essence of linear algebra, ch. 1 (video)', url: 'https://www.youtube.com/watch?v=fNk_zzaMoSs' },
      { label: 'Khan Academy: Introduction to partial derivatives', url: 'https://www.khanacademy.org/math/multivariable-calculus/multivariable-derivatives/partial-derivative-and-gradient-articles/a/introduction-to-partial-derivatives' },
      { label: 'Khan Academy: The gradient', url: 'https://www.khanacademy.org/math/multivariable-calculus/multivariable-derivatives/partial-derivative-and-gradient-articles/a/the-gradient' },
      { label: 'Khan Academy: Multivariable calculus (full course)', url: 'https://www.khanacademy.org/math/multivariable-calculus', note: 'reference, not required' },
    ],
    quiz: [
      { q: R`For \(f(x,y) = x^2 y\), what is \(\partial f/\partial x\)?`, choices: [R`\(2xy\)`, R`\(x^2\)`, R`\(2x\)`, R`\(x^2 + 2xy\)`], answer: 0, explain: R`Treat \(y\) as a constant: derivative of \(x^2\) is \(2x\), times \(y\).` },
      { q: R`For \(f(x,y) = x^2 + y^2\), what is the <b>y</b> component of \(\nabla f\) at the point (1, 2)?`, numeric: 4, tol: 0, explain: R`\(\nabla f = (2x, 2y)\) = (2, 4) at (1,2).` },
      { q: 'Density in a fluid sim is which kind of field?', choices: ['Scalar field', 'Vector field', 'Tensor field', 'Not a field'], answer: 0, explain: 'One number per point.' },
      { q: 'The gradient of a scalar field points in the direction of…', choices: ['Steepest increase', 'Steepest decrease', 'Zero change', 'The velocity'], answer: 0, explain: 'Its magnitude is the rate of that increase.' },
      { q: R`What is \((3, -1)\cdot(2, 4)\)?`, numeric: 2, tol: 0, explain: '3·2 + (−1)·4 = 2.' },
      { q: R`Fluid is pushed by the force term \(-\nabla p\). Which way does it push?`, choices: ['From high pressure toward low pressure', 'From low pressure toward high pressure', 'Perpendicular to pressure contours always clockwise', 'It does not move the fluid'], answer: 0, explain: R`\(\nabla p\) points uphill in pressure; the minus sign flips it downhill.` },
      { q: 'Pressure is stored in <code>p[IX(i,j)]</code> with spacing <code>h</code>. Type the C line for the x part of its gradient, <code>gx</code>, using a central difference.', typed: loose('gx = (p[IX(i+1,j)] - p[IX(i-1,j)]) / (2*h);', 'gx = (p[IX(i+1,j)] - p[IX(i-1,j)]) / (h*2);', 'gx = (p[IX(i+1,j)] - p[IX(i-1,j)]) * 0.5 / h;', 'gx = 0.5 * (p[IX(i+1,j)] - p[IX(i-1,j)]) / h;'), show: 'gx = (p[IX(i+1,j)] - p[IX(i-1,j)]) / (2*h);', explain: 'A partial derivative is the AB derivative along x with j held fixed.' },
    ],
    long: [{
      code: true,
      prompt: R`In milestone 3's pressure step you will subtract the pressure gradient from the velocity. Write the C loop that does \(u \leftarrow u - \partial p/\partial x\) and \(v \leftarrow v - \partial p/\partial y\) over the interior cells of Stam's \((N+2)\times(N+2)\) grid, with <code>IX(i,j)</code> and spacing <code>h</code>. Then explain what the gradient means physically here and why the loop skips the border cells.`,
      points: [
        'Loop i and j from 1 to N (interior only)',
        'u[IX(i,j)] −= (p[IX(i+1,j)] − p[IX(i−1,j)]) / (2h), and the same for v with j±1',
        '−∇p pushes water from high to low pressure; subtracting it removes the divergence',
        'The border is the boundary layer: set_bnd fills it afterwards (Stam writes 0.5·N·(…) since h = 1/N)',
      ],
      related: ['math-grad', 'stam-project', 'disc-fd'],
    }],
  },
  {
    id: 'math-divcurl', title: 'Divergence, curl, Laplacian',
    topics: ['Divergence as net outflow from a point (source or sink)', 'Why incompressible water needs zero divergence', 'Curl as local spin, and why the sim keeps it', 'The Laplacian and its 5-point stencil', 'That projection removes only the divergent part of the velocity'],
    long: [{
      prompt: R`Explain in your own words what divergence and curl measure for a 2D velocity field. Why must a fluid simulation force divergence to zero, but leave curl alone?`,
      points: [
        'Divergence = net outflow per unit area at a point (source if positive, sink if negative)',
        'Curl = local rotation / spin of the flow',
        'Incompressible fluid (water, smoke at low speed) cannot be created or destroyed, so divergence must be zero',
        'Curl is the interesting swirling motion; removing it would kill vortices, so it is kept (even boosted by vorticity confinement)',
        'The projection step removes only the divergent part of the velocity',
      ],
      related: ['math-divcurl', 'stam-project'],
    }],
    body: R`
<p><b>Divergence</b> measures net outflow from a point:
$$\nabla\cdot\mathbf{u} = \frac{\partial u}{\partial x} + \frac{\partial v}{\partial y}$$
Positive = source, negative = sink. An <b>incompressible</b> fluid has \(\nabla\cdot\mathbf{u} = 0\) everywhere. Enforcing this is the hardest step of a fluid sim (the "projection").</p>
<p><b>Curl</b> (in 2D a scalar) measures local spin:
$$\omega = \frac{\partial v}{\partial x} - \frac{\partial u}{\partial y}$$
Used for <i>vorticity confinement</i>, a trick to keep swirls alive.</p>
<p>The <b>Laplacian</b> is the divergence of the gradient:
$$\nabla^2 f = \frac{\partial^2 f}{\partial x^2} + \frac{\partial^2 f}{\partial y^2}$$
It compares a value with the average of its neighbours. It drives diffusion (viscosity) and appears in the pressure Poisson equation \(\nabla^2 p = \nabla\cdot\mathbf{u}\) (up to constants).</p>`,
    links: [
      { label: '3Blue1Brown: Divergence and curl — the language of Maxwell\'s equations, fluid flow, and more (video)', url: 'https://www.youtube.com/watch?v=rB83DpBJQsE', note: 'watch first; Grant Sanderson also wrote the Khan articles below' },
      { label: 'Khan Academy: Divergence', url: 'https://www.khanacademy.org/math/multivariable-calculus/multivariable-derivatives/divergence-and-curl-articles/a/divergence' },
      { label: 'Khan Academy: Curl', url: 'https://www.khanacademy.org/math/multivariable-calculus/multivariable-derivatives/divergence-and-curl-articles/a/curl' },
      { label: 'Khan Academy: Laplacian', url: 'https://www.khanacademy.org/math/multivariable-calculus/multivariable-derivatives/laplacian/a/laplacian' },
    ],
    quiz: [
      { q: R`What is the divergence of \(\mathbf{u} = (x, y)\)?`, numeric: 2, tol: 0, explain: '∂x/∂x + ∂y/∂y = 1 + 1.' },
      { q: R`What is the 2D curl of \(\mathbf{u} = (-y, x)\)?`, numeric: 2, tol: 0, explain: R`\(\partial v/\partial x - \partial u/\partial y = 1 - (-1) = 2\). This field is a pure rotation.` },
      { q: R`An incompressible velocity field satisfies…`, choices: [R`\(\nabla\cdot\mathbf{u} = 0\)`, R`\(\nabla\times\mathbf{u} = 0\)`, R`\(\nabla p = 0\)`, R`\(\mathbf{u} = 0\)`], answer: 0, explain: 'Zero divergence: what flows in flows out.' },
      { q: 'A point where divergence is positive acts like a…', choices: ['Source', 'Sink', 'Vortex', 'Wall'], answer: 0 },
      { q: 'The Laplacian of f at a point is positive when f there is…', choices: ['Lower than the average of its neighbours', 'Higher than the average of its neighbours', 'Equal to its neighbours', 'Negative'], answer: 0, explain: 'Diffusion then raises it toward the neighbour average.' },
      { q: R`What is \(\nabla^2 f\) for \(f = x^2 + 3y^2\)?`, numeric: 8, tol: 0, explain: '2 + 6 = 8.' },
      { q: 'Which quantity is used for vorticity confinement?', choices: ['Curl', 'Divergence', 'Density', 'Pressure'], answer: 0 },
      { q: 'Type the C line for the divergence <code>div</code> at cell (i,j) with central differences, using <code>u</code>, <code>v</code>, <code>IX</code> and spacing <code>h</code>. Write the u part first.', typed: loose('div = (u[IX(i+1,j)] - u[IX(i-1,j)] + v[IX(i,j+1)] - v[IX(i,j-1)]) / (2*h);', 'div = (u[IX(i+1,j)] - u[IX(i-1,j)] + v[IX(i,j+1)] - v[IX(i,j-1)]) / (h*2);', 'div = (u[IX(i+1,j)] - u[IX(i-1,j)] + v[IX(i,j+1)] - v[IX(i,j-1)]) * 0.5 / h;', 'div = 0.5 * (u[IX(i+1,j)] - u[IX(i-1,j)] + v[IX(i,j+1)] - v[IX(i,j-1)]) / h;'), show: 'div = (u[IX(i+1,j)] - u[IX(i-1,j)] + v[IX(i,j+1)] - v[IX(i,j-1)]) / (2*h);', explain: R`\(\partial u/\partial x + \partial v/\partial y\), each as a central difference.` },
      { q: 'The step that should make the velocity divergence-free (the projection) runs, but your test prints the maximum divergence as 0.8 before it and still 0.8 after. What does that suggest?', choices: ['That step isn\'t changing u and v at all: check that it really runs and writes its result back', 'All fine: projection never changes divergence', 'The grid is too fine', 'Gravity is too strong'], answer: 0, explain: 'Projection exists to drive divergence to about 0. If the number doesn\'t move, that step is broken.' },
    ],
  },
  {
    id: 'math-3b1b-ode', title: 'Differential equations & stepping time (3Blue1Brown)',
    topics: ['Turning a second-order equation into a first-order system (θ, ω)', 'Phase space and what a spiral toward (0, 0) means', 'Simulating an ODE by stepping time with Euler', 'Why plain Euler can gain energy with a big Δt', 'Damping and its effect on the motion'],
    body: R`
<p>Watch 3Blue1Brown's <i>Differential equations, a tourist's guide</i>. Key ideas you'll reuse in every simulator:</p>
<p>A <b>differential equation</b> gives a rule for how something changes, not the thing itself. The pendulum:
$$\ddot\theta = -\mu\dot\theta - \frac{g}{L}\sin\theta$$</p>
<p>A 2nd-order equation becomes a <b>first-order system</b> by tracking state \((\theta, \dot\theta)\). That state is a point in <b>phase space</b>; the equation defines a vector field there, and the system flows along it.</p>
<p>Most real equations have no closed-form solution, so we <b>simulate</b>: take a tiny \(\Delta t\), compute the change, add it, repeat. This is <b>Euler's method</b>:
$$\theta \mathrel{+}= \dot\theta\,\Delta t, \qquad \dot\theta \mathrel{+}= \ddot\theta\,\Delta t$$
A fluid sim is the same idea with millions of coupled values instead of two.</p>`,
    links: [
      { label: '3Blue1Brown: Differential equations, a tourist\'s guide | DE1 (video)', url: 'https://www.youtube.com/watch?v=p_di4Zn4wz4' },
      { label: '3Blue1Brown lesson page (text version)', url: 'https://www.3blue1brown.com/lessons/differential-equations' },
    ],
    quiz: [
      { q: 'What does a differential equation describe?', choices: ['How a quantity changes, in terms of its current state', 'The exact value at every time', 'Only equilibrium points', 'Only linear systems'], answer: 0 },
      { q: R`To simulate \(\ddot\theta = f(\theta, \dot\theta)\), what state must you track at each step?`, choices: [R`Both \(\theta\) and \(\dot\theta\)`, R`Only \(\theta\)`, R`Only \(\ddot\theta\)`, 'Only time'], answer: 0 },
      { q: 'A point in phase space represents…', choices: ['The full state of the system at one moment', 'One frame of video', 'A force', 'An energy level only'], answer: 0 },
      { q: R`Euler step: \(\theta = 1\), \(\dot\theta = 2\), \(\Delta t = 0.1\). New \(\theta\)?`, numeric: 1.2, tol: 0.0001 },
      { q: R`Why can the pendulum with \(\sin\theta\) not be solved the easy way?`, choices: ['It is nonlinear, with no simple closed-form solution', 'It has too many variables', 'It is a PDE', 'Gravity is unknown'], answer: 0 },
      { q: 'Making Δt smaller in Euler\'s method generally…', choices: ['Improves accuracy but costs more steps', 'Always reduces accuracy', 'Changes the physics', 'Has no effect'], answer: 0 },
      { q: 'Put one simulation step of the pendulum in order:', order: ['Read the current state (θ, θ̇)', 'Compute θ̈ from the equation', 'Add the changes × Δt to θ and θ̇', 'Draw it, then repeat'], explain: 'Rule → change → step → repeat: the loop of every simulator.' },
      { q: R`You write the pendulum as \(\ddot\theta = -\frac{g}{L}\theta\) instead of \(-\frac{g}{L}\sin\theta\). When does it still look right?`, choices: [R`Small swings, where \(\sin\theta \approx \theta\)`, 'Large swings', 'Never', 'Only with friction turned on'], answer: 0, explain: 'For big angles the linear version swings too fast and can\'t go over the top.' },
      { q: 'θ = 0.5 rad, θ̇ = 2 rad/s, Δt = 0.01 s. θ after one Euler step?', numeric: 0.52, tol: 0.0001, explain: '0.5 + 2 × 0.01.' },
    ],
    long: [{
      code: true,
      prompt: R`Write C code that simulates the damped pendulum \(\ddot\theta = -\mu\dot\theta - \frac{g}{L}\sin\theta\) with Euler steps for 10 s at \(\Delta t = 0.01\) s, printing θ every 0.1 s. Then explain what phase space is for this system, what path you'd expect there, and what happens if Δt is much bigger.`,
      points: [
        'The state is two numbers (θ, ω = θ̇): the 2nd-order equation becomes a first-order system',
        'Loop 1000 steps: acc = −μω − (g/L)·sinf(θ); θ += ω·dt; ω += acc·dt; print every 10 steps (floats)',
        'Phase space is the (θ, ω) plane; with damping the point spirals in to (0, 0)',
        'A big Δt makes plain Euler gain energy: the swing grows or the sim blows up',
      ],
      related: ['math-3b1b-ode', 'calc-diffeq', 'disc-cfl'],
    }],
  },
  {
    id: 'math-3b1b-heat', title: 'PDEs and the heat equation (3Blue1Brown)',
    topics: ['The heat equation: each point moves toward its neighbours\' average', 'The discrete version and the 5-point Laplacian in 2D', 'Initial conditions and boundary conditions', 'Why high-frequency detail fades fastest', 'How Stam uses the same equation for diffusion and viscosity'],
    long: [{
      prompt: R`Using the heat equation as your example, explain how the second derivative relates to "the average of the neighbours", how this becomes the diffusion step of a grid fluid sim, and why sharp, fine details disappear first when viscosity is high.`,
      points: [
        'Second derivative ≈ (neighbour average − own value) × constant; discrete version uses the neighbour values',
        'Each point moves toward its neighbour average over time',
        'In 2D this is the 5-point Laplacian; Stam applies it to dye (diffusion) and velocity (viscosity)',
        'Boundary conditions needed (e.g. no flux at insulated/solid walls)',
        'Sine components decay exponentially with rate ∝ frequency², so high-frequency (fine) detail fades fastest',
      ],
      related: ['math-divcurl', 'disc-fd', 'stam-project'],
    }],
    body: R`
<p>The <b>heat equation</b> is the diffusion step of your fluid sim in disguise:
$$\frac{\partial T}{\partial t} = \alpha\,\frac{\partial^2 T}{\partial x^2}$$
3Blue1Brown builds it from a <b>discrete</b> picture: a rod as a row of points. Each point warms or cools toward the <b>average of its neighbours</b>. The second derivative measures exactly that difference.</p>
<p>That's the 1D version of the 5-point Laplacian from <a href="#math-divcurl">Divergence, curl, Laplacian</a>, and of Stam's <code>diffuse()</code> for dye and viscosity.</p>
<p>A PDE alone isn't enough: you need <b>initial conditions</b> and <b>boundary conditions</b>. Insulated ends mean no heat flows out, so \(\partial T/\partial x = 0\) at the ends. That's what <code>set_bnd</code> does for density in Stam's code (copy the neighbour value).</p>
<p>Sine waves are special: their second derivative is proportional to themselves, so a sine profile keeps its shape and just decays exponentially. <b>Higher frequencies decay faster</b>, with rate \(\propto\) frequency². Diffusion kills fine detail first, which is why a viscous sim loses small swirls.</p>`,
    links: [
      { label: '3Blue1Brown: But what is a partial differential equation? | DE2 (video)', url: 'https://www.youtube.com/watch?v=ly4S0oi3Yz8' },
      { label: '3Blue1Brown: Solving the heat equation | DE3 (video)', url: 'https://www.youtube.com/watch?v=ToIXSwZ1pJU' },
      { label: '3Blue1Brown: But what is a Fourier series? | DE4 (video)', url: 'https://www.youtube.com/watch?v=r6sGWTCMz2k', note: 'optional' },
      { label: '3Blue1Brown lesson pages: PDEs / heat equation', url: 'https://www.3blue1brown.com/lessons/pdes' },
    ],
    quiz: [
      { q: 'In the discrete heat picture, each point moves toward…', choices: ['The average of its neighbours', 'The hottest point', 'Zero', 'The left neighbour only'], answer: 0 },
      { q: 'Which part of your fluid sim is the heat equation?', choices: ['Diffusion (dye spreading, viscosity)', 'Advection', 'Projection', 'Adding forces'], answer: 0 },
      { q: R`1D discrete heat step: \(T_i = 10\), neighbours 4 and 8, \(\alpha\Delta t/h^2 = 0.25\). New \(T_i = T_i + 0.25(T_{i-1} + T_{i+1} - 2T_i)\)?`, numeric: 8, tol: 0, explain: '10 + 0.25·(4 + 8 − 20) = 8.' },
      { q: R`Insulated rod ends correspond to which boundary condition?`, choices: [R`\(\partial T/\partial x = 0\) at the ends`, R`\(T = 0\) at the ends`, R`\(T\) = room temperature`, 'No condition needed'], answer: 0 },
      { q: 'Sine-wave temperature profiles under the heat equation…', choices: ['Keep their shape and decay exponentially', 'Travel sideways', 'Grow over time', 'Turn into square waves'], answer: 0 },
      { q: 'If the sine frequency doubles, its decay rate multiplies by…', numeric: 4, tol: 0, explain: 'Rate ∝ frequency².' },
      { q: 'Besides the PDE, what else must you specify to get a unique solution?', choices: ['Initial and boundary conditions', 'Only the timestep', 'Only the grid size', 'Nothing'], answer: 0 },
      { q: 'Type the C line for one explicit heat step at rod point <code>i</code>: new array <code>Tn</code>, old array <code>T</code>, coefficient <code>k</code> = αΔt/h².', typed: loose('Tn[i] = T[i] + k * (T[i+1] - 2*T[i] + T[i-1]);', 'Tn[i] = T[i] + k * (T[i-1] - 2*T[i] + T[i+1]);', 'Tn[i] = T[i] + k * (T[i+1] + T[i-1] - 2*T[i]);', 'Tn[i] = T[i] + k * (T[i-1] + T[i+1] - 2*T[i]);'), show: 'Tn[i] = T[i] + k * (T[i+1] - 2*T[i] + T[i-1]);', explain: 'Old value plus k times the second difference.' },
      { q: R`What's subtly wrong with this heat step?<pre><code>for (i = 1; i &lt; n - 1; i++)
    T[i] = T[i] + k * (T[i+1] - 2*T[i] + T[i-1]);</code></pre>`, choices: ['T[i-1] was already updated this sweep, so new and old values mix: write into a second array', 'The loop should start at 0', 'k must be negative', 'Nothing'], answer: 0, explain: 'Updating in place changes the method (it becomes Gauss–Seidel-like), and the result depends on loop direction.' },
    ],
  }],
},
{
  id: 'phys', title: '2. Fluid physics',
  lessons: [
  {
    id: 'phys-basics', title: 'Pressure, density, viscosity',
    topics: ['Density, pressure and viscosity, and what each does to water', 'Continuity: water is neither created nor destroyed', 'Eulerian (grid) versus Lagrangian (particle) views', 'Storing grids and particles as separate float arrays', 'Rough memory cost of grid fields and particles'],
    body: R`
<p><b>Density</b> \(\rho\): mass per volume. Water ≈ 1000 kg/m³. Air ≈ 1.2 kg/m³. In smoke sims "density" often means dye concentration instead. In your water tank it really is mass, and the huge gap between water and air is what lets you treat the air as empty (<a href="#water-freesurface">Water and air: free surfaces</a>).</p>
<p><b>Pressure</b> \(p\): force per area. Only pressure <i>differences</i> (gradients) move fluid.</p>
<p><b>Viscosity</b>: internal friction. Honey high, water low. Kinematic viscosity \(\nu = \mu/\rho\).</p>
<p><b>Continuity</b>: for incompressible flow, volume flow rate \(Q = A v\) is constant along a pipe, so a narrower pipe means faster flow.</p>
<p><b>Eulerian</b> view: watch fixed points in space (a grid). <b>Lagrangian</b> view: follow fluid parcels (particles). Grid methods are Eulerian; SPH is Lagrangian.</p>`,
    links: [
      { label: 'Khan Academy: Fluids unit', url: 'https://www.khanacademy.org/science/physics/fluids' },
      { label: 'Khan Academy: What is volume flow rate?', url: 'https://www.khanacademy.org/science/physics/fluids/fluid-dynamics/a/what-is-volume-flow-rate' },
    ],
    quiz: [
      { q: 'Water flows at 2 m/s through a pipe of area 0.1 m². The pipe narrows to 0.05 m². New speed in m/s?', numeric: 4, tol: 0, explain: 'A₁v₁ = A₂v₂ → 0.1·2 = 0.05·v₂.' },
      { q: 'What actually accelerates fluid?', choices: ['Pressure differences (gradient)', 'Absolute pressure value', 'Density alone', 'Temperature alone'], answer: 0 },
      { q: 'A uniform grid that stores velocity at fixed points is which viewpoint?', choices: ['Eulerian', 'Lagrangian', 'Hamiltonian', 'Newtonian'], answer: 0 },
      { q: 'SPH particles that move with the fluid are which viewpoint?', choices: ['Lagrangian', 'Eulerian', 'Spectral', 'Static'], answer: 0 },
      { q: 'Which has higher viscosity?', choices: ['Honey', 'Water', 'Air', 'They are equal'], answer: 0 },
      { q: 'Kinematic viscosity ν equals…', choices: ['μ / ρ', 'μ · ρ', 'ρ / μ', 'p / ρ'], answer: 0 },
      { q: 'Your water sloshes like honey. Which knob do you turn first?', choices: ['Lower the viscosity, and check for numerical blur (the solver itself can smear motion)', 'Raise gravity', 'Raise the density', 'Lower the frame rate'], answer: 0, explain: 'Viscosity is internal friction. In grid sims the solver itself also adds hidden "numerical" viscosity.' },
      { q: 'You read a smoke-sim tutorial where "density" fades away over time. Can your water\'s density do that?', choices: ['No: in the tank it is real mass, which must stay constant; in smoke sims it means dye concentration', 'Yes, water should slowly fade', 'Only when the board is tilted', 'Only in 3D'], answer: 0, explain: 'Same word, different meaning. Losing water mass in your tank is a bug.' },
    ],
    long: [{
      code: true,
      prompt: 'Your tank uses a grid for pressure and particles for the water. Explain which parts of your program use the Eulerian view and which use the Lagrangian view. Then write the C declarations you\'d use for a 64×64 grid and 2000 particles, and estimate their memory.',
      points: [
        'Grid = Eulerian: fixed cells storing u, v, pressure and a cell type',
        'Particles = Lagrangian: px, py, vx, vy follow the water as it moves',
        'Separate float arrays (e.g. float u[64*64]; float px[2000];), not one struct per particle',
        'Memory: about 64² × 4 B per grid field plus 2000 × 16 B for particles, roughly tens of KB',
        'FLIP moves velocities between the two views every frame',
      ],
      related: ['phys-basics', 'part-flip', 'tool-c'],
    }],
  },
  {
    id: 'phys-ns', title: 'Navier–Stokes, term by term',
    topics: ['Each Navier–Stokes term: advection, pressure, viscosity, external force', 'Which sim function handles each term', 'The incompressibility constraint ∇·u = 0', 'Operator splitting: applying the terms one after another', 'Where device tilt enters as the external force'],
    long: [{
      prompt: R`Walk through each term of the incompressible Navier–Stokes equations. For each, say what it means physically and which step of a Stam-style solver handles it.`,
      points: [
        R`Time derivative \(\partial\mathbf{u}/\partial t\): how velocity changes per step`,
        'Advection −(u·∇)u: velocity carried by the flow → advect() (semi-Lagrangian)',
        'Pressure −(1/ρ)∇p: enforces incompressibility → project()',
        'Viscosity ν∇²u: smoothing / internal friction → diffuse()',
        'External force f: gravity (direction set by device tilt) → add_source() in Stam, or the particle integrate step in FLIP',
        '∇·u = 0 constraint, enforced by projection',
        'Operator splitting applies these one after another each frame',
      ],
      related: ['phys-ns', 'stam-overview', 'math-divcurl'],
    }],
    body: R`
<p>Incompressible Navier–Stokes, the equations every grid fluid sim solves:
$$\frac{\partial \mathbf{u}}{\partial t} = -(\mathbf{u}\cdot\nabla)\mathbf{u} - \frac{1}{\rho}\nabla p + \nu\nabla^2\mathbf{u} + \mathbf{f}$$
$$\nabla\cdot\mathbf{u} = 0$$</p>
<ul>
<li>\(-(\mathbf{u}\cdot\nabla)\mathbf{u}\) — <b>advection</b>: velocity carries itself along.</li>
<li>\(-\frac{1}{\rho}\nabla p\) — <b>pressure</b>: the force that keeps the flow divergence-free.</li>
<li>\(\nu\nabla^2\mathbf{u}\) — <b>viscosity / diffusion</b>: smooths velocity.</li>
<li>\(\mathbf{f}\) — <b>external forces</b>: gravity, which your device's tilt points in different directions.</li>
</ul>
<p>Dye density obeys a simpler advection–diffusion equation: \(\partial\rho/\partial t = -(\mathbf{u}\cdot\nabla)\rho + \kappa\nabla^2\rho + S\).</p>
<p><b>Splitting</b>: solvers handle each term in turn per timestep (add force → advect → diffuse → project), rather than all at once.</p>`,
    links: [
      { label: 'Wikipedia: Navier–Stokes equations', url: 'https://en.wikipedia.org/wiki/Navier%E2%80%93Stokes_equations', note: 'read the intro and "Incompressible flow"' },
      { label: 'Bridson & Müller: Fluid Simulation SIGGRAPH course notes (PDF)', url: 'https://www.cs.ubc.ca/~rbridson/fluidsimulation/fluids_notes.pdf', note: 'chapter 1' },
    ],
    quiz: [
      { q: R`In Navier–Stokes, which term is advection?`, choices: [R`\(-(\mathbf{u}\cdot\nabla)\mathbf{u}\)`, R`\(\nu\nabla^2\mathbf{u}\)`, R`\(-\frac{1}{\rho}\nabla p\)`, R`\(\mathbf{f}\)`], answer: 0 },
      { q: 'Which term makes the flow smooth out / lose small swirls?', choices: ['Viscosity (diffusion)', 'Advection', 'External force', 'Incompressibility constraint'], answer: 0 },
      { q: 'Tilting your device enters the equations as…', choices: [R`External force \(\mathbf{f}\) (gravity in a new direction)`, 'Viscosity', 'Pressure', 'Divergence'], answer: 0 },
      { q: 'What is the role of the pressure term in incompressible flow?', choices: ['Enforce zero divergence', 'Add swirl', 'Add dye', 'Slow the fluid uniformly'], answer: 0 },
      { q: 'Operator splitting means…', choices: ['Applying each term of the equation as a separate step per frame', 'Running two simulations in parallel', 'Splitting the grid into tiles', 'Using two CPU cores'], answer: 0 },
      { q: 'How many scalar equations does 2D incompressible NS give (momentum components + continuity)?', numeric: 3, tol: 0, explain: 'x-momentum, y-momentum, and ∇·u = 0.' },
      { q: 'To save time, you delete the pressure step. What do you see?', choices: ['The water squashes into a thin layer and loses volume: nothing keeps it incompressible', 'Nothing changes', 'The water freezes in place', 'It just runs slower'], answer: 0, explain: 'The pressure term is what enforces ∇·u = 0.' },
      { q: 'Your water keeps swirling forever and never settles after you stop tilting. Which term is missing or too small?', choices: ['Viscosity, the ν∇²u term (plus any damping)', 'Pressure', 'Advection', 'Gravity'], answer: 0, explain: 'Viscosity smooths velocity and drains energy from swirls.' },
    ],
  }],
},
{
  id: 'disc', title: '3. Discretization',
  lessons: [
  {
    id: 'disc-fd', title: 'Grids and finite differences',
    topics: ['Storing a grid as a flat array with IX(i,j) = i + (N+2)·j', 'The boundary layer of cells around the interior', 'Finite-difference stencils for gradient, divergence and Laplacian', 'The staggered (MAC) grid and why velocities sit on faces', 'Testing a stencil against a field with a known answer'],
    body: R`
<p>Computers can't store a continuous field, so we sample it on a grid with spacing \(h\). Derivatives become <b>finite differences</b>:</p>
$$\frac{\partial f}{\partial x} \approx \frac{f_{i+1} - f_{i-1}}{2h} \quad\text{(central)}$$
$$\nabla^2 f \approx \frac{f_{i+1,j} + f_{i-1,j} + f_{i,j+1} + f_{i,j-1} - 4f_{i,j}}{h^2} \quad\text{(5-point stencil)}$$
<p>Central differences are 2nd-order accurate: halving \(h\) cuts error ~4×. Forward differences \((f_{i+1}-f_i)/h\) are only 1st-order.</p>
<p>Stam's code uses an \((N+2)\times(N+2)\) array: an \(N\times N\) interior plus a 1-cell <b>boundary layer</b> all round, indexed with <code>IX(i,j) = i + (N+2)*j</code>.</p>
<p>A <b>MAC (staggered) grid</b> stores pressure at cell centres and each velocity component on cell faces. It avoids checkerboard pressure artifacts. Bridson's notes use it; Stam's simpler "games" code uses a collocated grid.</p>`,
    links: [
      { label: 'Wikipedia: Finite difference', url: 'https://en.wikipedia.org/wiki/Finite_difference' },
      { label: 'Bridson & Müller course notes (PDF)', url: 'https://www.cs.ubc.ca/~rbridson/fluidsimulation/fluids_notes.pdf', note: 'chapter 2: the MAC grid' },
    ],
    quiz: [
      { q: R`With \(h = 0.5\), \(f_{i-1} = 1\), \(f_{i+1} = 3\), what is the central difference \(\partial f/\partial x\)?`, numeric: 2, tol: 0, explain: '(3 − 1) / (2·0.5) = 2.' },
      { q: R`5-point Laplacian with \(h = 1\): centre 1, neighbours 2, 2, 3, 3. Value?`, numeric: 6, tol: 0, explain: '(2+2+3+3 − 4·1)/1 = 6.' },
      { q: 'Halving h with a 2nd-order method reduces error by about…', choices: ['4×', '2×', '8×', 'No change'], answer: 0 },
      { q: 'Stam uses N=64. How many floats in ONE field array of size (N+2)²?', numeric: 4356, tol: 0, explain: '66² = 4356.' },
      { q: 'With IX(i,j) = i + (N+2)*j and N = 10, what is IX(3, 2)?', numeric: 27, tol: 0, explain: '3 + 12·2 = 27.' },
      { q: 'On a MAC grid, where is pressure stored?', choices: ['Cell centres', 'Cell faces', 'Cell corners', 'On particles'], answer: 0 },
      { q: 'Main reason to use a staggered (MAC) grid?', choices: ['Avoids checkerboard pressure artifacts / decoupling', 'Uses less memory', 'Makes advection unconditionally stable', 'Required for SPH'], answer: 0 },
      { q: 'Type the C line for the 5-point Laplacian <code>lap</code> of <code>f</code> at (i,j), with <code>IX</code> and spacing <code>h</code>. List the neighbours as i+1, i−1, j+1, j−1.', typed: loose('lap = (f[IX(i+1,j)] + f[IX(i-1,j)] + f[IX(i,j+1)] + f[IX(i,j-1)] - 4*f[IX(i,j)]) / (h*h);', 'lap = (f[IX(i+1,j)] + f[IX(i-1,j)] + f[IX(i,j+1)] + f[IX(i,j-1)] - 4*f[IX(i,j)]) / h / h;'), show: 'lap = (f[IX(i+1,j)] + f[IX(i-1,j)] + f[IX(i,j+1)] + f[IX(i,j-1)] - 4*f[IX(i,j)]) / (h*h);', explain: 'Four neighbours minus four times the centre, over h².' },
      { q: R`Spot the bug, for Stam's \((N+2)\times(N+2)\) layout:<pre><code>#define IX(i, j) ((i) + N * (j))
float u[(N + 2) * (N + 2)];</code></pre>`, choices: ['The row stride must be N + 2, otherwise rows overlap and different cells share memory', 'The array should be N × N', 'i and j must be swapped', 'Nothing'], answer: 0, explain: 'Each row holds N + 2 values, so moving one row up skips N + 2 entries.' },
    ],
    long: [{
      code: true,
      prompt: 'Write a C function <code>void laplacian(const float *f, float *out, int N, float h)</code> for Stam\'s grid layout. Explain which cells it fills, why it writes to a separate output array, and how you\'d test it on your Mac with a function whose Laplacian you know.',
      points: [
        'Loops i and j over 1 … N only; the border is the boundary layer',
        'out = (four neighbours − 4·centre) / h² using IX(i,j) = i + (N+2)·j',
        'A separate output keeps every cell reading unchanged neighbour values',
        'Test: fill f = x² + y² (Laplacian exactly 4) or a linear f (Laplacian 0) and print PASS if the max error is tiny',
      ],
      related: ['disc-fd', 'calc-second', 'tool-c'],
    }],
  },
  {
    id: 'disc-cfl', title: 'Timesteps and stability (CFL)',
    topics: ['The CFL condition: move at most about one cell per step', 'Working out the largest stable Δt from h and the top speed', 'Substeps, clamping speed and stable methods as fixes', 'Why semi-Lagrangian advection and implicit diffusion stay stable', 'The cost of stability: extra blur'],
    long: [{
      prompt: R`<b>Word problem.</b> Your ESP32 sim uses a 96×96 grid over a unit square and runs at 30 frames/s with one step per frame (\(\Delta t = 1/30\) s). A hard shake of the device sloshes the water at up to 3 units/s. Would an explicit advection scheme satisfy CFL (C = 1)? Show the numbers, then explain what you would do about it and why Stam's solver behaves differently.`,
      points: [
        'h = 1/96 ≈ 0.0104',
        'CFL limit Δt ≤ h / u_max ≈ 0.0104 / 3 ≈ 0.0035 s',
        'Δt = 1/30 ≈ 0.033 s is ~10× too large, so an explicit scheme would be unstable',
        'Options: ~10 substeps per frame, clamp max velocity, or use an unconditionally stable method',
        'Stam uses semi-Lagrangian advection and implicit diffusion, which stay stable at large Δt (at the cost of extra dissipation/blur)',
      ],
      related: ['disc-cfl', 'stam-advect'],
    }],
    body: R`
<p>Explicit schemes blow up if information travels more than about one cell per step. The <b>CFL condition</b>:
$$\Delta t \le C\,\frac{h}{u_{max}}$$
with Courant number \(C\) around 1.</p>
<p>Explicit diffusion has an even stricter limit: in 2D roughly \(\Delta t \le h^2/(4\nu)\). That's why Stam solves diffusion <b>implicitly</b>, which is stable for any \(\Delta t\).</p>
<p><b>Semi-Lagrangian advection</b> (next milestone) is unconditionally stable too, so Stam's solver never explodes. The trade-off is numerical dissipation: the fluid looks thicker than it should.</p>
<p>On a microcontroller, stability matters: a NaN spreading across the grid ends your demo. Prefer methods that cannot blow up.</p>`,
    links: [
      { label: 'Wikipedia: Courant–Friedrichs–Lewy condition', url: 'https://en.wikipedia.org/wiki/Courant%E2%80%93Friedrichs%E2%80%93Lewy_condition' },
      { label: 'Bridson & Müller course notes (PDF)', url: 'https://www.cs.ubc.ca/~rbridson/fluidsimulation/fluids_notes.pdf', note: 'section on time steps' },
    ],
    quiz: [
      { q: 'Cell size h = 0.01, max speed 2, C = 1. Largest stable Δt by CFL?', numeric: 0.005, tol: 0.00001, explain: '0.01 / 2.' },
      { q: 'If max velocity doubles, the CFL timestep limit…', choices: ['Halves', 'Doubles', 'Stays the same', 'Quarters'], answer: 0 },
      { q: 'Why does Stam solve diffusion implicitly?', choices: ['Stable for any timestep', 'It is more accurate', 'It uses less memory', 'It removes divergence'], answer: 0 },
      { q: 'Why can Stam\'s solver take Δt = 1/30 s without exploding, even when the CFL limit is smaller?', choices: ['Its advection and diffusion steps are built to stay stable for any Δt (at the cost of some blurring)', 'It ignores the CFL condition and hopes', 'It uses double precision', 'It clamps every velocity to zero'], answer: 0, explain: 'Implicit diffusion and semi-Lagrangian advection never overshoot; the price is extra smoothing.' },
      { q: 'Explicit diffusion limit Δt ≤ h²/(4ν). If h halves, the limit becomes…', choices: ['4× smaller', '2× smaller', '2× larger', 'Unchanged'], answer: 0 },
      { q: 'The water is fine when you tilt gently, but turns into NaNs when you shake the board hard. What do you check first?', choices: ['Whether Δt breaks the CFL limit at the higher speeds: clamp velocities or take substeps', 'The display driver', 'Your git tags', 'The gyro bias'], answer: 0, explain: 'Faster water means a smaller stable timestep.' },
      { q: 'Type the C line that sets <code>steps</code>, the number of substeps per frame so each one obeys CFL with C = 1: frame time <code>dt</code>, spacing <code>h</code>, top speed <code>umax</code>. Round up.', typed: loose('steps = (int)ceilf(dt * umax / h);', 'steps = (int)ceilf(umax * dt / h);', 'int steps = (int)ceilf(dt * umax / h);', 'int steps = (int)ceilf(umax * dt / h);', 'steps = ceilf(dt * umax / h);', 'steps = ceilf(umax * dt / h);'), show: 'steps = (int)ceilf(dt * umax / h);', explain: 'Distance moved per frame in cells, rounded up. Keep at least 1.' },
    ],
  }],
},
{
  id: 'stam', title: '4. Stable Fluids (2D grid solver)',
  lessons: [
  {
    id: 'stam-overview', title: 'The Stable Fluids algorithm',
    topics: ['The order of vel_step and dens_step', 'Why project() runs before and after advection', 'What set_bnd does at the walls', 'SWAP and reading old arrays while writing new ones', 'Why Stam alone can\'t show a free surface, and which parts carry over to FLIP'],
    body: R`
<p>Jos Stam's <i>Stable Fluids</i> (SIGGRAPH 1999) and his short GDC 2003 paper <i>Real-Time Fluid Dynamics for Games</i> give ~100 lines of C that run on tiny hardware.</p>
<p><b>Why learn it if your tank uses FLIP?</b> Stam's solver assumes the box is completely full of fluid, so on its own it can't show water with air above it (<a href="#water-freesurface">Water and air: free surfaces</a>). But its <code>project()</code> step is the same pressure solve FLIP uses, and its grid, boundary and advection ideas carry over directly. It's also the easiest fluid code to get running first on the ESP32 as a test.</p>
<p>Per frame:</p>
<pre>vel_step(u, v, u0, v0, visc, dt):
  add_source(u, u0); add_source(v, v0)   // forces
  diffuse(u), diffuse(v)                  // viscosity
  project(u, v)                           // make divergence-free
  advect(u), advect(v)                    // self-advection
  project(u, v)
dens_step(x, x0, u, v, diff, dt):
  add_source; diffuse; advect</pre>
<p><code>set_bnd</code> enforces walls: the velocity component normal to a wall is mirrored (negated) so nothing leaks through.</p>
<p>The "<code>SWAP</code>" macro swaps pointers between current and previous arrays, so no copying is needed.</p>`,
    links: [
      { label: 'Stam: Real-Time Fluid Dynamics for Games (GDC 2003, PDF)', url: 'http://graphics.cs.cmu.edu/nsp/course/15-464/Fall09/papers/StamFluidforGames.pdf', note: 'read all of it, short' },
      { label: 'Stam: Stable Fluids (SIGGRAPH 1999, PDF)', url: 'https://graphics.stanford.edu/courses/cs448-01-spring/papers/stam.pdf', note: 'the theory behind it' },
      { label: 'GPU Gems ch. 38: Fast Fluid Dynamics Simulation on the GPU', url: 'https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu', note: 'same method, very clear maths' },
      { label: 'Gonkee: But How DO Fluid Simulations Work? (video)', url: 'https://www.youtube.com/watch?v=qsYE1wMEMPA', note: 'visual walkthrough of this grid method' },
    ],
    quiz: [
      { q: 'In Stam\'s vel_step, why is project() called twice?', choices: ['Advection works best on a divergence-free field, and advection reintroduces divergence', 'To double the accuracy of diffusion', 'Once per velocity component', 'It is a bug'], answer: 0 },
      { q: 'What does set_bnd do for the velocity component normal to a wall?', choices: ['Negates (mirrors) it so the wall has zero normal flow', 'Copies it unchanged', 'Sets it to 1', 'Adds gravity'], answer: 0 },
      { q: 'What does the SWAP macro avoid?', choices: ['Copying whole arrays each step', 'Division by zero', 'Boundary leaks', 'Floating point error'], answer: 0 },
      { q: 'Which step is NOT in dens_step?', choices: ['project', 'add_source', 'diffuse', 'advect'], answer: 0, explain: 'Density is a passive scalar; only velocity must be divergence-free.' },
      { q: 'Stable Fluids was presented at which conference in 1999?', choices: ['SIGGRAPH', 'GDC', 'CVPR', 'NeurIPS'], answer: 0 },
      { q: 'Order of the first operations in vel_step?', choices: ['add source → diffuse → project → advect → project', 'advect → diffuse → add source', 'project → add source → advect', 'diffuse → advect → add source'], answer: 0 },
      { q: 'Put the whole of Stam\'s vel_step in order:', order: ['Add forces (gravity from the tilt)', 'Diffuse the velocity (viscosity)', 'Project: make it divergence-free', 'Advect the velocity by itself', 'Project again'], explain: 'Advection works best on a divergence-free field, so project before and after it.' },
      { q: 'Dye and velocity leak out through the walls of your Stam sim. Which function do you check?', choices: ['set_bnd: the velocity component normal to a wall must be mirrored (negated)', 'add_source', 'SWAP', 'The drawing code'], answer: 0, explain: 'Mirroring the normal component makes the flow into the wall cancel at the wall.' },
    ],
    long: [{
      code: true,
      prompt: 'Before writing FLIP, you get Stam\'s solver running on the ESP32 as a test. Write the C calls for one frame, then explain what you\'d draw, what you\'d measure, and which pieces of this code you will keep when you switch to FLIP water.',
      points: [
        'Per frame: vel_step(u, v, u0, v0, visc, dt) then dens_step(dens, dens0, u, v, diff, dt), then draw',
        'Draw the density field upscaled to the round screen',
        'Measure frame time with esp_timer_get_time(); the Gauss–Seidel iteration count is the speed knob',
        'Keep the IX grid layout, set_bnd/solid-wall ideas, interpolation and the project() pressure solve',
        'Stam assumes a full box, so it cannot show a free surface: FLIP is needed for the water itself',
      ],
      related: ['stam-overview', 'stam-project', 'water-freesurface', 'tool-idf'],
    }],
  },
  {
    id: 'stam-advect', title: 'Semi-Lagrangian advection',
    topics: ['Tracing back from each cell instead of pushing forward', 'Scaling by dt0 = dt·N and clamping inside the grid', 'Bilinear interpolation from four cells', 'Why it is unconditionally stable', 'Numerical blur, and fixes like MacCormack and vorticity confinement'],
    long: [{
      prompt: R`Explain semi-Lagrangian advection step by step as you would implement it in C on the grid. Why is it unconditionally stable, and what is its main downside?`,
      points: [
        'For each cell centre, trace backward: x_prev = x − Δt·u(x) (scaled to grid units, dt0 = dt·N)',
        'Clamp the back-traced position inside the grid',
        'Bilinearly interpolate the old field from the 4 surrounding cells',
        'Write the result to the new array (read old, write new; then swap)',
        'Stable because interpolation never creates values outside the neighbouring range, so nothing can grow without bound',
        'Downside: numerical dissipation / blurring; fixes include MacCormack/BFECC and vorticity confinement',
      ],
      related: ['stam-advect', 'disc-cfl'],
    }],
    body: R`
<p>Instead of pushing values forward (unstable), <b>trace backward</b>: for each cell centre \(\mathbf{x}\), ask "where was this fluid \(\Delta t\) ago?"
$$\mathbf{x}_{prev} = \mathbf{x} - \Delta t\,\mathbf{u}(\mathbf{x})$$
then set the new value to the old field sampled at \(\mathbf{x}_{prev}\) with <b>bilinear interpolation</b>.</p>
<p>Interpolation never produces a value outside the range of its 4 neighbours, so the result can't blow up: <b>unconditionally stable</b>.</p>
<p>In Stam's code, \(\Delta t\) is scaled by \(N\) (<code>dt0 = dt*N</code>) because velocity is in domain units and the grid index runs 0…N. The back-traced position is clamped to [0.5, N+0.5].</p>
<p>Improvements later: MacCormack / BFECC (less blur), vorticity confinement (restores swirls).</p>`,
    links: [
      { label: 'Stam GDC 2003 paper (PDF)', url: 'http://graphics.cs.cmu.edu/nsp/course/15-464/Fall09/papers/StamFluidforGames.pdf', note: 'section "Moving densities"' },
      { label: 'GPU Gems ch. 38', url: 'https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu', note: 'section 38.3.1 Advection' },
      { label: 'Ten Minute Physics 17: How to write an Eulerian fluid simulator with 200 lines of code (video)', url: 'https://www.youtube.com/watch?v=iKAVRgIrUOU' },
      { label: 'Ten Minute Physics tutorials page (code + slides)', url: 'https://matthias-research.github.io/pages/tenMinutePhysics/' },
    ],
    quiz: [
      { q: 'Semi-Lagrangian advection traces…', choices: ['Backward in time from each cell', 'Forward in time from each cell', 'Along pressure gradients', 'Along the boundary'], answer: 0 },
      { q: R`Cell at x = 10 (grid units), u = 3 cells/s, Δt = 0.5 s. Back-traced position?`, numeric: 8.5, tol: 0, explain: '10 − 0.5·3.' },
      { q: 'Why can semi-Lagrangian advection not blow up?', choices: ['Interpolated values stay within the range of neighbouring values', 'It uses doubles', 'It uses small timesteps', 'It is implicit in pressure'], answer: 0 },
      { q: 'Bilinear interpolation in 2D blends how many samples?', numeric: 4, tol: 0 },
      { q: 'Bilinear interpolation between values 2 (at 0) and 6 (at 1) in 1D at position 0.25?', numeric: 3, tol: 0, explain: '2 + 0.25·(6−2).' },
      { q: 'Which technique reduces advection blurring?', choices: ['MacCormack / BFECC', 'More Gauss–Seidel iterations', 'Bigger timesteps', 'set_bnd'], answer: 0 },
      { q: 'Type the C line for the back-traced x position <code>x</code> of cell (i,j) in Stam\'s advect, using <code>dt0</code> and <code>u</code>.', typed: loose('x = i - dt0 * u[IX(i,j)];', 'x = i - u[IX(i,j)] * dt0;', 'float x = i - dt0 * u[IX(i,j)];', 'float x = i - u[IX(i,j)] * dt0;'), show: 'x = i - dt0 * u[IX(i,j)];', explain: 'Step backwards along the velocity: x_prev = x − Δt·u.' },
      { q: R`What can go wrong for cells next to the wall?<pre><code>x = i - dt0 * u[IX(i,j)];
i0 = (int)x;  i1 = i0 + 1;
s1 = x - i0;  s0 = 1 - s1;</code></pre>`, choices: ['x can land outside the grid, so i0 or i1 index outside the array: clamp x to [0.5, N + 0.5] first', 'The weights s0 and s1 don\'t add to 1', '(int) rounds to the nearest whole number', 'Nothing'], answer: 0, explain: 'Stam clamps before interpolating. Without it you read garbage memory.' },
      { q: 'Your sharp dye edges blur into fog within seconds. Cause and fix?', choices: ['Numerical dissipation from bilinear interpolation: try MacCormack/BFECC or a finer grid', 'Too many Gauss–Seidel iterations', 'A missing SWAP', 'Using float instead of double'], answer: 0, explain: 'Every interpolation averages neighbours a little, so detail fades step by step.' },
    ],
  },
  {
    id: 'stam-project', title: 'Diffusion, projection, linear solvers',
    topics: ['Implicit diffusion and the 1 + 4a denominator', 'Gauss–Seidel versus Jacobi, and which splits across cores', 'Projection: divergence, Poisson solve, subtract the gradient', 'Iteration count as the speed versus quality knob', 'Why the pressure solve is the most expensive step'],
    long: [{
      prompt: R`Explain why the projection step is needed and how it works, step by step. Include what the Gauss–Seidel iterations are doing and how you would trade iteration count against frame rate on the ESP32.`,
      points: [
        'After forces/advection the velocity field has divergence (it compresses/expands), which is unphysical',
        'Helmholtz–Hodge: velocity = divergence-free part + gradient of a scalar (pressure)',
        'Step 1: compute divergence per cell; Step 2: solve Poisson equation ∇²p = ∇·u; Step 3: subtract ∇p from velocity',
        'Gauss–Seidel repeatedly updates each p from its neighbours, converging toward the exact solution',
        'More iterations = more accurate incompressibility but more time; fewer = faster, slightly compressible / bouncy fluid',
        'On the ESP32: tune iterations (e.g. 4–20) to hit the target frame rate; Jacobi or red-black ordering lets both cores share the work',
      ],
      related: ['stam-project', 'math-divcurl', 'esp-compute'],
    }],
    body: R`
<p><b>Implicit diffusion</b> solves for the new field \(x\) such that diffusing it backward gives the old field \(x_0\):
$$x_{i,j} = \frac{x0_{i,j} + a\,(x_{i-1,j}+x_{i+1,j}+x_{i,j-1}+x_{i,j+1})}{1+4a}, \quad a = \Delta t\,\nu\,N^2$$
Stam solves this with ~20 <b>Gauss–Seidel</b> iterations (update in place, using new values immediately). <b>Jacobi</b> uses only old values: slower to converge but parallel-friendly (GPU, two cores).</p>
<p><b>Projection</b> (Helmholtz–Hodge decomposition): any field = divergence-free part + gradient of a scalar. Steps:
<ol><li>Compute divergence of \(\mathbf{u}\).</li>
<li>Solve the Poisson equation \(\nabla^2 p = \nabla\cdot\mathbf{u}\) (same Gauss–Seidel solver).</li>
<li>Subtract: \(\mathbf{u} \leftarrow \mathbf{u} - \nabla p\).</li></ol>
This is the most expensive part of the sim. Iteration count is your speed vs quality knob on the ESP32.</p>`,
    links: [
      { label: 'Stam GDC 2003 paper (PDF)', url: 'http://graphics.cs.cmu.edu/nsp/course/15-464/Fall09/papers/StamFluidforGames.pdf', note: 'diffuse() and project()' },
      { label: 'GPU Gems ch. 38', url: 'https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu', note: 'Helmholtz–Hodge, Jacobi iteration' },
      { label: 'Bridson & Müller course notes (PDF)', url: 'https://www.cs.ubc.ca/~rbridson/fluidsimulation/fluids_notes.pdf', note: 'pressure solve chapter (deeper)' },
    ],
    quiz: [
      { q: 'Gauss–Seidel vs Jacobi: which uses freshly updated neighbour values in the same sweep?', choices: ['Gauss–Seidel', 'Jacobi', 'Both', 'Neither'], answer: 0 },
      { q: 'Which is easier to split across two CPU cores without data races?', choices: ['Jacobi (or red-black Gauss–Seidel)', 'Plain Gauss–Seidel', 'Neither can be split', 'Semi-Lagrangian only'], answer: 0 },
      { q: R`One Jacobi diffusion update with a = 1, x0 = 5, neighbours all 0. New x?`, numeric: 1, tol: 0, explain: '(5 + 1·0) / (1 + 4) = 1.' },
      { q: 'After projection the velocity field is…', choices: ['Divergence-free', 'Curl-free', 'Zero', 'Uniform'], answer: 0 },
      { q: 'Projection solves which kind of equation for pressure?', choices: ['Poisson equation', 'Wave equation', 'Heat equation with source', 'Ordinary differential equation'], answer: 0 },
      { q: 'Final projection step?', choices: [R`Subtract \(\nabla p\) from velocity`, R`Add \(\nabla p\) to density`, 'Negate boundary values', 'Swap arrays'], answer: 0 },
      { q: 'Biggest single cost in a Stam step, usually?', choices: ['Iterative linear solves (diffuse/project)', 'add_source', 'set_bnd', 'SWAP'], answer: 0 },
      { q: 'Put the projection steps in order:', order: [R`Compute the divergence of \(\mathbf{u}\) in every cell`, R`Solve \(\nabla^2 p = \nabla\cdot\mathbf{u}\) with Gauss–Seidel iterations`, R`Subtract \(\nabla p\) from \(\mathbf{u}\)`, 'Apply set_bnd to the new velocity'], explain: 'Measure the divergence, find the pressure that explains it, remove its gradient, fix the walls.' },
      { q: 'Your sim runs at 12 fps and 70% of the time is in project(). What is the cheapest speed-up to try first?', choices: ['Fewer Gauss–Seidel iterations (e.g. 20 → 10), then check how it looks', 'Switch to double', 'Use a bigger grid', 'Call project() a third time'], answer: 0, explain: 'Iterations are the speed vs quality knob. Fewer iterations leave a little divergence.' },
      { q: 'Why can\'t you just split Gauss–Seidel rows between the two cores?', choices: ['Each update uses neighbours already updated this sweep, so order matters: use red–black ordering or Jacobi', 'The ESP32-S3 has only one core', 'Floats can\'t be shared between cores', 'It would use too much flash'], answer: 0, explain: 'Red–black splits cells like a chessboard, so each colour can update in parallel.' },
    ],
  }],
},
{
  id: 'part', title: '5. Water in a tank (your sim)',
  lessons: [
  {
    id: 'water-freesurface', title: 'Water and air: free surfaces',
    topics: ['Treating air as empty space with pressure 0', 'Labelling cells solid, fluid or air every frame', 'Running the pressure solve only on fluid cells', 'Why cells outside the round screen are solid', 'Why a full box with dye can\'t slosh'],
    body: R`
<p>Your tank holds water <i>and</i> air. Water is about 800× denser than air, so the air barely pushes on the water. Nearly every real-time liquid sim uses that fact: <b>treat the air as empty space with pressure 0</b>, and only simulate the water. The boundary between them is a <b>free surface</b>.</p>
<p>Each frame, every grid cell gets a label:</p>
<ul>
<li><b>Solid</b>: tank wall, including every cell outside the round screen. Water can't flow through it.</li>
<li><b>Fluid</b>: contains water (in FLIP, at least one water particle is in it).</li>
<li><b>Air</b>: empty. Its pressure is fixed at 0.</li>
</ul>
<p>The pressure solve (the projection from <a href="#stam-project">Diffusion, projection, linear solvers</a>) runs only over <b>fluid</b> cells. Next to an air cell it uses \(p = 0\); next to a solid cell it allows no flow through the wall. That's the whole trick that makes a surface appear and slosh.</p>
<p><b>Why Stam's dye solver can't do this:</b> it assumes the whole box is full of fluid. Dye is just colour carried along, so it doesn't fall. And in a completely full, closed box, uniform gravity is cancelled exactly by a pressure gradient, so nothing moves at all. You need empty space for water to slosh into.</p>
<p><b>True two-phase</b> (simulating the air too) gives bubbles and air drag, but the 800:1 density jump makes the pressure solve slow and fragile. Skip it on the ESP32.</p>`,
    links: [
      { label: 'Ten Minute Physics 18: How to write a FLIP water / fluid simulation (video)', url: 'https://www.youtube.com/watch?v=XmzBREkK8kY', note: 'water + empty air in a tank, exactly your setup' },
      { label: 'Bridson & Müller course notes (PDF)', url: 'https://www.cs.ubc.ca/~rbridson/fluidsimulation/fluids_notes.pdf', note: 'free surface boundary conditions, in the pressure chapter' },
      { label: 'Wikipedia: Free surface', url: 'https://en.wikipedia.org/wiki/Free_surface' },
    ],
    quiz: [
      { q: 'In a free-surface water sim, what pressure do air cells get?', numeric: 0, tol: 0 },
      { q: 'Water ≈ 1000 kg/m³, air ≈ 1.2 kg/m³. About how many times denser is water?', numeric: 833, tol: 15, explain: '1000 / 1.2 ≈ 833.' },
      { q: 'Which cells does the pressure solve run over?', choices: ['Only fluid (water) cells', 'Every cell', 'Only air cells', 'Only solid cells'], answer: 0 },
      { q: 'A closed box completely full of water, with uniform gravity. What happens?', choices: ['Nothing moves: pressure balances gravity', 'Water sloshes to the bottom', 'Water spins', 'Pressure becomes zero'], answer: 0, explain: 'That is why you need air (empty space) for sloshing.' },
      { q: 'How should cells outside the round screen be labelled?', choices: ['Solid', 'Air', 'Fluid', 'Ignored'], answer: 0, explain: 'Labelling them air would let water fall out of the visible tank into the corners.' },
      { q: 'Main reason to skip true two-phase (air + water) on the ESP32?', choices: ['The huge density jump makes the pressure solve slow and fragile', 'Air is compressible so it cannot be simulated', 'Air has no velocity', 'The screen cannot show air'], answer: 0 },
      { q: 'Your water slowly shrinks over a minute even though no particles are lost. Likely cause?', choices: ['Volume drift: particles slowly bunch up; add the drift term that pushes water out of over-full cells', 'Air cells have p = 0', 'The CFL number is below 1', 'Cells outside the circle are solid'], answer: 0, explain: 'Pressure keeps velocity divergence-free, but small errors still pack particles closer each frame.' },
      { q: R`The water floats as a blob with no surface and doesn't fall properly. Which bug fits?<pre><code>for each cell:
    if (type == SOLID) continue;
    solve pressure here</code></pre>`, choices: ['Air cells are solved like water: skip AIR too, and use p = 0 next to it', 'SOLID cells should be solved too', 'The loop should run backwards', 'Nothing is wrong'], answer: 0, explain: 'The pressure solve runs only over fluid cells. Air is fixed at 0.' },
    ],
    long: [{
      prompt: R`Explain how a sim can show water and air in your tank while only simulating the water. Cover cell labelling, what the pressure solve does at the water surface and at the tank wall, and why a dye-based Stam sim can't show sloshing water.`,
      points: [
        'Air is ~800× less dense, so its effect on the water is tiny; treat it as empty with p = 0',
        'Label cells each frame: solid (walls, outside the circle), fluid (has water), air (empty)',
        'Pressure solve only over fluid cells; p = 0 next to air (free surface), no normal flow into solid cells',
        'The surface shape comes from which cells are fluid, which comes from where the water (particles) are',
        'Stam assumes the box is full; dye is passive and does not fall; in a full closed box gravity is balanced by pressure, so no slosh',
        'Full two-phase is possible but expensive/unstable at a 800:1 density ratio',
      ],
      related: ['water-freesurface', 'part-flip', 'stam-project'],
    }],
  },
  {
    id: 'part-flip', title: 'FLIP water: one frame, step by step',
    topics: ['Particles carry the water; the grid solves pressure', 'The six steps of one FLIP frame, in order', 'Transferring the change in velocity (FLIP) versus the velocity (PIC)', 'Choosing a FLIP/PIC blend', 'Drift compensation to keep the volume', 'Where the IMU gravity enters'],
    body: R`
<p><b>Recommended method for your tank.</b> FLIP is a hybrid: <b>particles carry the water</b> (where it is and how fast it moves, with no blur), and a <b>grid solves pressure</b> (easy incompressibility and the free surface from the last lesson).</p>
<p>One frame, in the order Ten Minute Physics #18 uses:</p>
<ol>
<li><b>Integrate particles</b>: add gravity to each particle's velocity, then move it. <i>Your IMU's tilt goes in here</i> as the gravity vector, plus the spin forces from <a href="#imu-forces">Tilt and spin: forces in the device&#39;s frame</a>.</li>
<li><b>Push particles apart</b> so they don't clump (a cheap fix, using a spatial hash grid).</li>
<li><b>Handle collisions</b> with the tank wall (the circle).</li>
<li><b>Particles → grid</b>: average nearby particle velocities onto the grid, and mark cells fluid/air/solid.</li>
<li><b>Solve incompressibility</b> on fluid cells (Gauss–Seidel with over-relaxation, about 1.9). A <i>drift</i> term pushes water out of cells that have too many particles, so the volume stays constant.</li>
<li><b>Grid → particles</b>: add the <i>change</i> in grid velocity to each particle (FLIP), blended with copying the grid velocity (PIC).</li>
</ol>
<p><b>PIC</b> on its own is stable but syrupy. <b>FLIP</b> on its own is lively but noisy. Use a blend, e.g. 0.9 FLIP + 0.1 PIC.</p>
<p>Budget for the ESP32: a 2D grid of ~48–64 cells across and roughly 1000–3000 particles. Draw each particle as a small dot, or colour the fluid cells.</p>`,
    links: [
      { label: 'Ten Minute Physics 18: How to write a FLIP water / fluid simulation (video)', url: 'https://www.youtube.com/watch?v=XmzBREkK8kY', note: 'your main reference; port its code to C' },
      { label: 'Ten Minute Physics tutorials page (code)', url: 'https://matthias-research.github.io/pages/tenMinutePhysics/' },
      { label: 'Wikipedia: Particle-in-cell', url: 'https://en.wikipedia.org/wiki/Particle-in-cell' },
      { label: 'Bridson & Müller course notes (PDF)', url: 'https://www.cs.ubc.ca/~rbridson/fluidsimulation/fluids_notes.pdf', note: 'PIC/FLIP section' },
    ],
    quiz: [
      { q: 'In FLIP, what is transferred from grid back to particles?', choices: ['The change in grid velocity', 'The full grid velocity', 'Pressure only', 'Nothing'], answer: 0 },
      { q: 'Which is more dissipative (syrupy)?', choices: ['PIC', 'FLIP', 'Equal', 'Depends on Δt only'], answer: 0 },
      { q: 'In FLIP, where is incompressibility enforced?', choices: ['On the grid', 'On the particles', 'In the kernel', 'Nowhere'], answer: 0 },
      { q: 'A blend of 0.9 FLIP means what fraction PIC?', numeric: 0.1, tol: 0.0001 },
      { q: 'In which step does the tilt of your device enter?', choices: ['Integrate particles (gravity vector)', 'Grid → particles', 'Pressure solve', 'Collision handling'], answer: 0 },
      { q: 'What decides whether a grid cell is "fluid" this frame?', choices: ['Whether any water particle is inside it', 'Its pressure', 'Its colour', 'It is fixed at startup'], answer: 0 },
      { q: 'What does the drift (particle density) term fix?', choices: ['Water slowly losing or gaining volume', 'Noisy colours', 'Slow neighbour search', 'IMU drift'], answer: 0 },
      { q: 'Put one FLIP frame in order:', order: ['Integrate particles: add gravity from the IMU and move them', 'Push particles apart', 'Handle collisions with the tank wall', 'Particles → grid: transfer velocities and label cells', 'Solve incompressibility on the fluid cells', 'Grid → particles: FLIP/PIC blend'], explain: 'The order used by Ten Minute Physics #18 and the sidebar demo.' },
      { q: 'Type the C line for the velocity blend of particle <code>i</code>: <code>pic</code> is the grid velocity at the particle, <code>flip</code> is its old velocity plus the grid change. Use 0.9 FLIP.', typed: loose('vx[i] = 0.9f * flip + 0.1f * pic;', 'vx[i] = 0.1f * pic + 0.9f * flip;', 'vx[i] = flip * 0.9f + pic * 0.1f;', 'vx[i] = pic * 0.1f + flip * 0.9f;'), show: 'vx[i] = 0.9f * flip + 0.1f * pic;', explain: '90% FLIP for liveliness, 10% PIC to calm the noise.' },
      { q: 'Your water jitters and sparkles with noise. Which change helps?', choices: ['Lower the FLIP ratio a little (more PIC), e.g. 0.99 → 0.9', 'Raise it to 1.0', 'Remove the pressure solve', 'Increase gravity'], answer: 0, explain: 'PIC damps the noise; too much makes it syrupy.' },
    ],
    long: [{
      prompt: R`<b>Word problem.</b> You hold the board upright and tip it 45° to the left. Walk through one FLIP frame for your tank from IMU reading to updated particles. Say what each step does with the water near the new "downhill" wall and near the surface, and why the result conserves the amount of water.`,
      points: [
        'Read accelerometer, convert to the gravity vector in screen axes (now pointing 45° toward the lower-left)',
        'Integrate: every particle gains velocity along that gravity and moves',
        'Push apart and collide with the circular wall; particles pile against the downhill side',
        'Particles → grid: average velocities, mark cells fluid/air/solid',
        'Pressure solve over fluid cells: p = 0 at the surface, no flow into walls; removes compression so water stays incompressible',
        'Drift compensation pushes out of over-full cells, so volume stays constant',
        'Grid → particles with FLIP/PIC blend; surface tilts toward perpendicular to the new gravity direction over a few frames (sloshing)',
      ],
      related: ['part-flip', 'water-freesurface', 'imu-forces'],
    }],
  },
  {
    id: 'part-sph', title: 'SPH: Smoothed Particle Hydrodynamics',
    topics: ['How SPH computes density from neighbours with a smoothing kernel', 'Pressure from an equation of state, and why SPH water is a bit springy', 'Neighbour search with a spatial hash grid', 'Cost and stability compared with FLIP', 'Why FLIP is built first for this tank'],
    long: [{
      prompt: R`For your tilt-controlled water tank, compare FLIP and SPH. Explain how each represents the water and enforces incompressibility, what each costs on the ESP32, and which you'd build first and why.`,
      points: [
        'Both use particles for the water, so both handle the free surface and air-as-empty naturally',
        'FLIP: grid pressure solve gives near-exact incompressibility; cost ~ grid cells × iterations + particles',
        'SPH: density from neighbour sums, pressure from an equation of state; water is slightly springy/compressible unless stiff (needs small Δt)',
        'SPH cost ~ particles × neighbours; needs a spatial hash grid',
        'IMU gravity enters both the same way (add to particle velocity)',
        'Reasonable choice: FLIP first (Ten Minute Physics #18 is a direct template); SPH is simpler to code but harder to make look like firm water',
      ],
      related: ['part-sph', 'part-flip', 'part-lague'],
    }],
    body: R`
<p>SPH is <b>Lagrangian</b>: fluid is a set of particles. Any quantity at a point is a weighted sum over nearby particles using a <b>smoothing kernel</b> \(W\) with radius \(h\):
$$\rho_i = \sum_j m_j\,W(\mathbf{x}_i - \mathbf{x}_j, h)$$
Pressure comes from an equation of state, e.g. \(p = k(\rho - \rho_0)\). Forces from pressure gradient and viscosity are summed over neighbours.</p>
<p>Müller et al. 2003 use the <b>poly6</b> kernel for density, the <b>spiky</b> kernel for pressure (its gradient doesn't vanish at the centre), and a special viscosity kernel.</p>
<p>Neighbour search is the bottleneck: use a <b>uniform spatial hash grid</b> with cell size \(h\), so each particle checks only its 3×3 neighbouring cells in 2D.</p>
<p>SPH is the other common choice for a sloshing tank: particles only, no pressure grid. It's simpler to code than FLIP, but the water tends to look springy unless you take small timesteps.</p>`,
    links: [
      { label: 'Müller, Charypar, Gross: Particle-Based Fluid Simulation for Interactive Applications (2003, PDF)', url: 'https://matthias-research.github.io/pages/publications/sca03.pdf' },
      { label: 'Wikipedia: Smoothed-particle hydrodynamics', url: 'https://en.wikipedia.org/wiki/Smoothed-particle_hydrodynamics' },
    ],
    quiz: [
      { q: 'SPH is which kind of method?', choices: ['Lagrangian (particles)', 'Eulerian (grid)', 'Spectral', 'Lattice Boltzmann'], answer: 0 },
      { q: 'In Müller 2003, which kernel is used for the pressure force?', choices: ['Spiky', 'Poly6', 'Gaussian', 'Box'], answer: 0 },
      { q: 'Why spiky instead of poly6 for pressure?', choices: ['Poly6 gradient goes to zero near the centre, so particles clump', 'Spiky is cheaper', 'Poly6 is negative', 'Spiky has infinite support'], answer: 0 },
      { q: 'With a spatial hash of cell size h, how many cells does a 2D particle check?', numeric: 9, tol: 0, explain: '3×3.' },
      { q: R`Equation of state \(p = k(\rho-\rho_0)\), k = 2, ρ = 1100, ρ₀ = 1000. p?`, numeric: 200, tol: 0 },
      { q: 'Which suits a tilt-to-slosh liquid with a free surface better?', choices: ['SPH', 'Stam smoke solver', 'Both identical', 'Neither'], answer: 0 },
      { q: 'Put one SPH step in order:', order: ['Build the spatial hash grid', 'Compute each particle\'s density from its neighbours', R`Compute pressure from density, \(p = k(\rho - \rho_0)\)`, 'Sum pressure and viscosity forces', 'Integrate velocity and position'], explain: 'Density needs neighbours, pressure needs density, forces need pressure.' },
      { q: R`Type the C line for the equation of state for particle <code>i</code>: arrays <code>p</code>, <code>rho</code>, constants <code>k</code>, <code>rho0</code>.`, typed: loose('p[i] = k * (rho[i] - rho0);', 'p[i] = (rho[i] - rho0) * k;'), show: 'p[i] = k * (rho[i] - rho0);', explain: 'Too dense means positive pressure, which pushes particles apart.' },
      { q: 'Your SPH water looks springy and bounces like jelly. First fix to try?', choices: ['Smaller timesteps (more substeps per frame)', 'Fewer particles', 'Turn off neighbour search', 'Remove viscosity'], answer: 0, explain: 'SPH pressure is stiff, and stiff springs need small steps.' },
    ],
  },
  {
    id: 'part-lague', title: 'Coding Adventure: Simulating Fluids (Sebastian Lague)',
    topics: ['Smoothing radius and kernels', 'Pressure from density error', 'Neighbour search with a spatial grid instead of all pairs', 'Symmetric forces between particle pairs', 'Stability tricks such as substeps'],
    body: R`
<p>Sebastian Lague builds an SPH fluid from scratch, starting with bouncing balls and ending with a 3D liquid on the GPU. It shows the practical problems the Müller paper skips. Watch it after the SPH lesson.</p>
<p>Ideas to take away:</p>
<ul>
<li><b>Smoothing radius</b> trade-off: bigger radius = smoother, more stable fluid but more neighbours per particle (slower) and less detail.</li>
<li><b>Pressure from density error</b>: particles in a crowded region (density above target) push apart; sparse regions pull in.</li>
<li><b>Neighbour search with a spatial grid</b>: hash each particle's cell, sort by cell key, then look up only the 3×3 cells around a particle. That turns an \(O(n^2)\) all-pairs loop into roughly \(O(n)\).</li>
<li><b>Symmetric forces</b>: use the average of both particles' pressures so that A pushes B exactly as hard as B pushes A (Newton's third law).</li>
<li><b>Stability tricks</b>: compute forces from <i>predicted</i> positions, add viscosity, and run several substeps per frame.</li>
</ul>
<p>For the ESP32: a few hundred to ~1000 particles in 2D is a realistic target. His gravity vector is exactly where your IMU tilt plugs in.</p>`,
    links: [
      { label: 'Sebastian Lague: Coding Adventure: Simulating Fluids (video)', url: 'https://www.youtube.com/watch?v=rSKMYc1CQHE' },
      { label: 'Müller 2003 SPH paper (PDF), for reference', url: 'https://matthias-research.github.io/pages/publications/sca03.pdf' },
    ],
    quiz: [
      { q: 'Increasing the SPH smoothing radius generally…', choices: ['Smooths and stabilises, but costs more neighbours per particle and loses detail', 'Makes it faster and more detailed', 'Has no effect on cost', 'Removes the need for pressure'], answer: 0 },
      { q: 'A particle in a region denser than the target density feels…', choices: ['A push away from the crowd', 'A pull toward the crowd', 'No force', 'Only gravity'], answer: 0 },
      { q: 'All-pairs neighbour checking for n particles scales as…', choices: [R`\(O(n^2)\)`, R`\(O(n)\)`, R`\(O(\log n)\)`, R`\(O(1)\)`], answer: 0 },
      { q: '1000 particles, all-pairs: how many distinct pairs, i.e. n(n−1)/2?', numeric: 499500, tol: 0 },
      { q: 'Why average the two particles\' pressures when computing the force between them?', choices: ['So the forces are equal and opposite (momentum conserved)', 'To save memory', 'To speed up neighbour search', 'To make kernels positive'], answer: 0 },
      { q: 'Which of these is a stability trick from the video?', choices: ['Compute forces using predicted positions', 'Use a larger timestep', 'Remove viscosity', 'Skip neighbour search'], answer: 0 },
      { q: 'Particle A pushes B harder than B pushes A, and your water slowly drifts sideways by itself. Fix?', choices: ['Symmetric forces: use the average of both pressures so the pair forces are equal and opposite', 'A bigger smoothing radius', 'More gravity', 'Switch to double'], answer: 0, explain: 'Newton\'s third law: unequal pairs create momentum from nothing.' },
      { q: 'Put grid-based neighbour search in order:', order: ['Compute each particle\'s cell key', 'Sort the particles by cell key', 'Record where each cell\'s run of particles starts', 'For each particle, loop over the 3×3 cells around it'], explain: 'After sorting, each cell\'s particles sit together, so a lookup is one index.' },
    ],
    long: [{
      code: true,
      prompt: 'You want SPH on the ESP32 with about 800 particles. Write the C data layout and the neighbour loop using a spatial grid with cell size h. Explain how the cost compares with checking all pairs, how many substeps you would take, and where the IMU gravity goes.',
      points: [
        'Separate arrays px, py, vx, vy, rho (struct of arrays)',
        'A grid of cell size h; sort or count particles per cell and store each cell\'s start index',
        'Each particle loops over the 3×3 cells around it and keeps neighbours closer than h',
        'Cost drops from all pairs, O(n²), to roughly O(n)',
        'A few substeps per frame for stability; IMU gravity is added when integrating velocities',
      ],
      related: ['part-lague', 'part-sph', 'imu-forces'],
    }],
  }],
},
{
  id: 'esp', title: '6. ESP32-S3 platform',
  lessons: [
  {
    id: 'esp-mem', title: 'Memory: SRAM, PSRAM, budgets',
    topics: ['512 KB internal SRAM versus 8 MB PSRAM: speed and size', 'Working out the bytes for grids, particles and framebuffers', 'Choosing what goes in internal RAM, PSRAM or DMA memory', 'Drawing in strips instead of a full framebuffer', 'heap_caps_malloc with capability flags, and checking for NULL'],
    long: [{
      prompt: R`<b>Word problem.</b> Plan the memory for a 2D grid sim at N = 128 (6 float fields of (N+2)²) plus a full-screen 466×466 RGB565 framebuffer. Calculate each size, decide what goes in internal SRAM vs PSRAM, and say what you would change if it does not fit or runs too slowly.`,
      points: [
        'Sim: 130² × 4 B × 6 = 405,600 B ≈ 396 KB',
        'Framebuffer: 466 × 466 × 2 B = 434,312 B ≈ 424 KB',
        'Total ≈ 820 KB > 512 KB internal SRAM (which is also shared with stacks, Wi-Fi, DMA buffers), so both cannot be internal',
        'Option: sim arrays in internal SRAM (hot, random access), framebuffer in PSRAM — or skip a full framebuffer and render strips into a small DMA-capable internal buffer',
        'Reduce N (e.g. 64–96), use int16/fixed-point fields to halve memory',
        'Allocate with heap_caps_malloc and MALLOC_CAP_INTERNAL / MALLOC_CAP_SPIRAM / MALLOC_CAP_DMA',
      ],
      related: ['esp-mem', 'esp-compute', 'disp-screen'],
    }],
    body: R`
<p>Your board (Waveshare ESP32-S3-Touch-AMOLED-1.43): ESP32-S3, dual-core Xtensa LX7 up to 240 MHz, <b>512 KB internal SRAM</b>, <b>8 MB PSRAM</b>, 16 MB flash. (The "-B" variant may differ in screen driver/case; check your exact wiki page.)</p>
<p><b>Internal SRAM</b> is fast but small, shared with Wi-Fi, stacks, DMA buffers. <b>PSRAM</b> is large but slower, accessed through a cache over SPI (octal). Random access patterns over a large PSRAM array cause cache misses.</p>
<p>The sim stores numbers on a square grid of N×N cells plus a border cell on each side, so each <b>field</b> (one number per cell, e.g. horizontal speed) is \((N+2)^2\) floats. Budget formula: <code>fields × (N+2)² × 4 bytes</code>. Stam's solver (milestone 3) needs 6 fields (u, v, u0, v0, dens, dens0).</p>
<p>Plan: keep hot sim arrays in internal SRAM if they fit, put the framebuffer in PSRAM, or vice versa. Allocate with <code>heap_caps_malloc(size, MALLOC_CAP_SPIRAM)</code> or <code>MALLOC_CAP_INTERNAL</code>.</p>`,
    links: [
      { label: 'Waveshare wiki: ESP32-S3-Touch-AMOLED-1.43', url: 'https://www.waveshare.com/wiki/ESP32-S3-Touch-AMOLED-1.43', note: 'specs, pinout, demos' },
      { label: 'ESP-IDF: Memory types (ESP32-S3)', url: 'https://docs.espressif.com/projects/esp-idf/en/latest/esp32s3/api-guides/memory-types.html' },
      { label: 'ESP-IDF: Support for external RAM (PSRAM)', url: 'https://docs.espressif.com/projects/esp-idf/en/latest/esp32s3/api-guides/external-ram.html' },
    ],
    quiz: [
      { q: 'Sim grid N = 128, 6 float fields of (N+2)². Total size in KB (1 KB = 1024 B), roughly?', numeric: 396, tol: 3, explain: '130² = 16900 × 4 B × 6 = 405600 B ≈ 396 KB.' },
      { q: 'Does that N = 128 grid fit comfortably in 512 KB internal SRAM alongside everything else?', choices: ['No — too tight, use PSRAM or smaller N', 'Yes, easily', 'Only with doubles', 'SRAM is not usable for data'], answer: 0 },
      { q: 'Full-screen RGB565 framebuffer for 466×466: size in KB, roughly?', numeric: 424, tol: 3, explain: '466·466·2 = 434312 B ≈ 424 KB.' },
      { q: 'Which is faster for random access?', choices: ['Internal SRAM', 'PSRAM', 'Flash', 'All equal'], answer: 0 },
      { q: 'Which heap capability flag allocates in PSRAM?', choices: ['MALLOC_CAP_SPIRAM', 'MALLOC_CAP_INTERNAL', 'MALLOC_CAP_DMA', 'MALLOC_CAP_EXEC'], answer: 0 },
      { q: 'How much PSRAM does the board have, in MB?', numeric: 8, tol: 0 },
      { q: 'Type the C line that allocates <code>n</code> floats for array <code>u</code> in PSRAM.', typed: [/^(float ?\* ?)?u ?= ?(\( ?float ?\* ?\) ?)?heap_caps_malloc\( ?(n ?\* ?sizeof\( ?(float|\*u) ?\)|sizeof\( ?(float|\*u) ?\) ?\* ?n) ?, ?MALLOC_CAP_SPIRAM ?\) ?;?$/], show: 'float *u = heap_caps_malloc(n * sizeof(float), MALLOC_CAP_SPIRAM);', explain: 'heap_caps_malloc with the SPIRAM capability flag.' },
      { q: '<code>heap_caps_malloc(..., MALLOC_CAP_INTERNAL)</code> returns NULL for your 400 KB grid. Best response?', choices: ['Put it in PSRAM or shrink the grid, and always check for NULL before using a pointer', 'Call it again until it works', 'Ignore it: the ESP32 will cope', 'Make the task stack bigger'], answer: 0, explain: 'Internal SRAM is 512 KB in total, shared with everything else.' },
      { q: '64×64 grid, 5 float fields. Size in KB (1 KB = 1024 B)?', numeric: 80, tol: 0.01, explain: '64 × 64 × 5 × 4 B = 81,920 B = 80 KB.' },
    ],
  },
  {
    id: 'esp-compute', title: 'Compute: cores, floats, fixed-point, SIMD',
    topics: ['Single-precision FPU: always float and f-suffixed constants', 'Avoiding division and double promotion in hot loops', 'Fixed-point and SIMD as options', 'Running the sim on its own core with FreeRTOS', 'Measuring speed with esp_timer_get_time or cycle counts'],
    body: R`
<p>The ESP32-S3 has a hardware <b>single-precision FPU</b>. <code>double</code> is done in software and is many times slower. Write <code>1.0f</code>, not <code>1.0</code>, or C promotes to double silently.</p>
<p><b>Fixed-point</b>: store reals as scaled integers. Q16.16 = 16 integer bits + 16 fraction bits, value = int / 65536. Useful on chips without FPU; on the S3 float is usually fine, but fixed-point int16 data halves memory and enables SIMD.</p>
<p><b>SIMD</b>: the S3 has 128-bit vector (PIE) instructions; Espressif's <code>esp-dsp</code> library uses them for dot products, FFT, matrix ops.</p>
<p><b>Dual core + FreeRTOS</b>: <code>xTaskCreatePinnedToCore()</code>. Typical split: sim on one core, display transfer and IMU reads on the other. Or split the grid rows across both cores (only works if each update reads last step's values, not ones the other core is writing; see <a href="#stam-project">the pressure solve</a>).</p>
<p>Speed tips: <code>-O2</code>, put hot functions in IRAM (<code>IRAM_ATTR</code>), 240 MHz CPU clock, avoid division in inner loops (multiply by a precomputed reciprocal).</p>`,
    links: [
      { label: 'ESP-IDF: Maximizing execution speed', url: 'https://docs.espressif.com/projects/esp-idf/en/latest/esp32s3/api-guides/performance/speed.html' },
      { label: 'ESP-IDF: FreeRTOS (IDF) — task pinning', url: 'https://docs.espressif.com/projects/esp-idf/en/latest/esp32s3/api-reference/system/freertos_idf.html' },
      { label: 'esp-dsp library (GitHub)', url: 'https://github.com/espressif/esp-dsp' },
      { label: 'Wikipedia: Fixed-point arithmetic', url: 'https://en.wikipedia.org/wiki/Fixed-point_arithmetic' },
    ],
    quiz: [
      { q: 'Does the ESP32-S3 have hardware double-precision floating point?', choices: ['No, only single-precision', 'Yes', 'Only on core 1', 'Only with PSRAM'], answer: 0 },
      { q: 'In Q16.16 fixed-point, what integer represents 1.5?', numeric: 98304, tol: 0, explain: '1.5 × 65536.' },
      { q: 'In Q8.8, what integer represents 1.0?', numeric: 256, tol: 0 },
      { q: 'Which FreeRTOS call runs a task on a chosen core?', choices: ['xTaskCreatePinnedToCore', 'xTaskCreate', 'vTaskDelay', 'xQueueSend'], answer: 0 },
      { q: R`In C, <code>x * 0.5</code> with float x does what?`, choices: ['Promotes to double (slow on S3)', 'Stays float', 'Compile error', 'Uses fixed-point'], answer: 0, explain: 'Write 0.5f.' },
      { q: 'Max CPU clock of the ESP32-S3, MHz?', numeric: 240, tol: 0 },
      { q: 'Why replace division by a reciprocal multiply in inner loops?', choices: ['Division is much slower than multiplication', 'Division is inaccurate', 'Multiplication uses SIMD automatically', 'Division is not supported'], answer: 0 },
      { q: 'Type the FreeRTOS call that starts task function <code>sim_task</code>, named "sim", with an 8192-byte stack, no parameter, priority 5, no handle, on core 1.', typed: loose('xTaskCreatePinnedToCore(sim_task, "sim", 8192, NULL, 5, NULL, 1);'), show: 'xTaskCreatePinnedToCore(sim_task, "sim", 8192, NULL, 5, NULL, 1);', explain: 'Arguments: function, name, stack, parameter, priority, handle, core.' },
      { q: 'Two Q16.16 numbers are multiplied as <code>(int64_t)a * b</code>. To get a Q16.16 result, shift right by how many bits?', numeric: 16, tol: 0, explain: 'The product has 32 fraction bits; shift 16 away to get back to 16.' },
      { q: 'The sim takes 25 ms and the display transfer 15 ms per frame, both on core 0 (25 fps). Best plan?', choices: ['Run the sim on one core and display/IMU on the other so they overlap: about 40 fps', 'Use double precision', 'Lower the CPU clock', 'Add vTaskDelay(100)'], answer: 0, explain: 'Overlapped, the frame takes as long as the slower part: 25 ms → 40 fps.' },
    ],
    long: [{
      code: true,
      prompt: 'Your inner loop is <code>p[k] = (p[k-1] + p[k+1] + p[k-W] + p[k+W] - d[k]) / 4.0;</code> and it runs too slowly on the S3. Rewrite it for speed, explain each change, and describe how you\'d measure that it actually got faster.',
      points: [
        'Multiply by 0.25f instead of dividing by 4.0: no double maths and no division',
        'Keep every literal float (f suffix) so C never promotes to double',
        'Compile with -O2, and put the hot function in IRAM (IRAM_ATTR)',
        'Run the sim on its own core, pinned with xTaskCreatePinnedToCore',
        'Measure: average esp_timer_get_time() (or esp_cpu_get_cycle_count()) over many frames, before and after',
      ],
      related: ['esp-compute', 'tool-idf', 'stam-project'],
    }],
  }],
},
{
  id: 'disp', title: '7. Display & motion input',
  lessons: [
  {
    id: 'disp-screen', title: 'Drawing water on the round AMOLED',
    topics: ['The 466×466 round AMOLED, SH8601 over QSPI, RGB565', 'Simulating on a small grid and upscaling', 'Masking pixels outside the circle', 'Sending strips by DMA with double buffering', 'How reading the sensor, stepping the sim and drawing share one frame'],
    long: [{
      prompt: R`Your sim has just finished a step and holds a 64×64 grid of numbers saying how much water is in each square. Describe how one frame gets from that grid to pixels on the 466×466 round AMOLED: how you colour and upscale it, what you do outside the circle, how strips, DMA and double buffering work together, what runs on which core, and where you'd expect the bottlenecks.`,
      points: [
        'Colour each grid square from its value (black for no water, so air pixels stay off) and convert to RGB565',
        'Upscale: each square covers about 466 / 64 ≈ 7 × 7 pixels',
        'Outside the circle: skip those pixels or write black, using each row\'s start and end x from the circle equation',
        'Fill one strip (e.g. 466 × 40 px) while DMA sends the previous one over QSPI to the SH8601; wait for a transfer to finish before reusing its buffer',
        'Core split: e.g. the sim on one core, drawing and display transfers on the other, synchronised once per frame',
        'Bottlenecks: the sim step itself and display bandwidth (~424 KB per full frame); strips keep RAM use small',
      ],
      related: ['disp-screen', 'esp-mem', 'esp-compute', 'code-display'],
    }],
    body: R`
<p><b>Display</b>: 1.43" round AMOLED, 466×466, SH8601 driver over <b>QSPI</b> (4 data lines). Pixel format usually RGB565 (2 bytes/pixel). AMOLED pixels emit light; black pixels are off, so air can simply be black. That saves power and makes the water pop.</p>
<p><b>Don't simulate at 466×466.</b> The sim you build in milestone 2 stores the water as a small <b>grid</b> of numbers, e.g. 48–96 squares (cells) across, each saying how much water is there. To draw it, colour each cell by its value and scale it up, so one cell covers a block of pixels. (In milestone 4 the water becomes particles, and you can also draw each one as a small dot.)</p>
<p>Send pixels with DMA in strips/chunks via <code>esp_lcd_panel_draw_bitmap()</code>. Double buffer: compute the next strip while the previous transfers.</p>
<p>The screen is <b>round</b>: the tank <i>is</i> the circle. Pixels outside it are never seen, so skip them (or write black) while filling each strip: for row \(y\), only \(x\) between \(c - \sqrt{r^2 - (y-c)^2}\) and \(c + \sqrt{r^2 - (y-c)^2}\) is visible. The sim will also treat the circle as the tank's wall, so no water hides in the corners (<a href="#code-wall">Code: the round tank wall</a>).</p>
<p><b>Input</b>: only the <b>QMI8658 IMU</b> (accelerometer + gyroscope, over I2C). The board also has an FT3168 touch controller, but your sim doesn't use it. Milestone 5 turns IMU readings into forces on the water.</p>
<p><b>LVGL</b> is a GUI library: good for menus/sliders; for the sim itself, drawing directly (or an LVGL canvas) is simpler and faster.</p>`,
    links: [
      { label: 'Waveshare wiki: ESP32-S3-Touch-AMOLED-1.43', url: 'https://www.waveshare.com/wiki/ESP32-S3-Touch-AMOLED-1.43', note: 'SH8601 display and QMI8658 IMU demos' },
      { label: 'ESP-IDF: LCD peripheral / esp_lcd', url: 'https://docs.espressif.com/projects/esp-idf/en/latest/esp32s3/api-reference/peripherals/lcd/index.html' },
      { label: 'LVGL documentation', url: 'https://docs.lvgl.io/master/' },
    ],
    quiz: [
      { q: 'Grid N = 93 upscaled to the 466-px screen: about how many pixels per cell side?', numeric: 5, tol: 0.1, explain: '466 / 93 ≈ 5.01.' },
      { q: 'Bytes per pixel in RGB565?', numeric: 2, tol: 0 },
      { q: 'Which interface drives the AMOLED panel?', choices: ['QSPI', 'I2C', 'UART', 'Parallel RGB'], answer: 0 },
      { q: 'Which interface does the QMI8658 IMU use on this board?', choices: ['I2C', 'QSPI', 'UART', 'USB'], answer: 0 },
      { q: 'Why draw the air as black on this screen?', choices: ['Black AMOLED pixels are switched off: less power, more contrast', 'Black uses fewer bytes', 'The driver requires it', 'Air cannot be coloured'], answer: 0 },
      { q: 'Pixels outside the round screen are never visible. Cheapest way to handle them while filling a strip?', choices: ['Skip them: for each row, only fill x between the circle\'s left and right edge', 'Draw them anyway and let the panel crop', 'Send a separate mask image every frame', 'Shrink the whole picture to a square inside the circle'], answer: 0, explain: R`Row \(y\) is visible only for \(|x - c| \le \sqrt{r^2 - (y-c)^2}\): work out those two ends once per row.` },
      { q: 'Which part of the board is your sim\'s only input?', choices: ['QMI8658 IMU (accelerometer + gyro)', 'FT3168 touch', 'PCF85063 RTC', 'SH8601'], answer: 0 },
      { q: 'Main benefit of DMA for screen transfers?', choices: ['CPU keeps simulating while pixels are sent', 'Higher colour depth', 'Less RAM', 'Lower resolution'], answer: 0 },
      { q: 'The screen shows a torn picture: half old frame, half new. Likely cause?', choices: ['You change the buffer while DMA is still sending it: double-buffer and wait for each transfer to finish', 'The IMU is noisy', 'A wrong git tag', 'Too few particles'], answer: 0, explain: 'DMA runs in the background, so the buffer must not change until it\'s done.' },
      { q: 'A strip 466 pixels wide and 40 rows high, in RGB565. How many bytes?', numeric: 37280, tol: 0, explain: '466 × 40 × 2 B.' },
      { q: 'Type the C line that packs 8-bit <code>r</code>, <code>g</code>, <code>b</code> into a 16-bit RGB565 value <code>c</code>.', typed: loose('c = ((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3);', 'c = ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3);'), show: 'c = ((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3);', explain: 'Keep the top 5 bits of red, 6 of green, 5 of blue. Some panels also need the two bytes swapped.' },
    ],
  },
  {
    id: 'imu-forces', title: 'Tilt and spin: forces in the device\'s frame',
    topics: ['Simulating in the device\'s frame', 'Effective gravity g_eff = −f from the accelerometer', 'Euler, centrifugal and Coriolis forces from the gyro', 'Low-pass filtering, and filtering ω before differencing', 'Scaling real units to sim units'],
    body: R`
<p>Simulate in the <b>device's own frame</b>: the tank never moves relative to the screen. The device's motion shows up instead as forces on the water. Screen axes: \(x\) right, \(y\) up, \(z\) out of the screen.</p>
<p><b>1. Effective gravity (start here).</b> An accelerometer measures <i>specific force</i>: \(\mathbf{f} = \mathbf{a} - \mathbf{g}\). At rest it reads +9.81 m/s² pointing <i>up</i>. The force on the water in the device's frame is the opposite:
$$\mathbf{g}_{\text{eff}} = -\mathbf{f}$$
That one reading covers tilting <i>and</i> shaking. In 2D, use its \(x, y\) parts and ignore \(z\). The axis signs depend on how the chip is mounted, so check with the board standing still.</p>
<p><b>2. Spin (gyro).</b> The gyro gives the angular velocity \(\omega\) (rad/s). For 2D, use \(\omega_z\), the spin in the screen's plane. Rotating frames add three <b>fictitious forces</b> per unit mass, for water at position \(\mathbf{r}\) from the screen centre moving at \(\mathbf{v}\):</p>
<ul>
<li><b>Euler</b> (when spin speeds up or slows down, \(\alpha = d\omega/dt\)): \((\alpha\,r_y,\; -\alpha\,r_x)\). This is why water "stays behind" when you flick the device.</li>
<li><b>Centrifugal</b>: \(\omega^2\,\mathbf{r}\), pointing outward.</li>
<li><b>Coriolis</b>: \((2\omega\,v_y,\; -2\omega\,v_x)\), sideways to the motion.</li>
</ul>
<p>Add them to gravity in the "integrate particles" step of FLIP. For hand motion the Euler force is the one you'll see. Centrifugal and Coriolis are small unless you spin it fast.</p>
<p><b>3. Clean the signal.</b> Raw IMU data is noisy. Smooth it with a low-pass filter, \(g \leftarrow g + \beta\,(g_{\text{raw}} - g)\) with \(\beta \approx 0.1\)–\(0.3\). Smooth \(\omega\) before taking its difference to get \(\alpha\), because differences amplify noise.</p>
<p><b>Scale</b>: the real screen is ~3.5 cm across. Real gravity in "screen widths per second²" makes the water look fast and tiny. Choose a sim gravity that looks right, then scale the IMU readings by the same factor.</p>`,
    links: [
      { label: 'Waveshare wiki: QMI8658 demo (03_I2C_QMI8658)', url: 'https://www.waveshare.com/wiki/ESP32-S3-Touch-AMOLED-1.43', note: 'reading the accelerometer and gyro' },
      { label: 'Wikipedia: Fictitious force', url: 'https://en.wikipedia.org/wiki/Fictitious_force' },
      { label: 'Wikipedia: Euler force', url: 'https://en.wikipedia.org/wiki/Euler_force' },
      { label: 'Wikipedia: Coriolis force', url: 'https://en.wikipedia.org/wiki/Coriolis_force' },
      { label: 'Wikipedia: Accelerometer', url: 'https://en.wikipedia.org/wiki/Accelerometer', note: 'what it actually measures' },
      { label: 'Wikipedia: Low-pass filter', url: 'https://en.wikipedia.org/wiki/Low-pass_filter', note: 'the "discrete-time realization" section' },
    ],
    quiz: [
      { q: 'Board standing still, screen vertical. The accelerometer reads (0, +9.81) in screen axes. What gravity should the water feel?', choices: ['(0, −9.81): down the screen', '(0, +9.81): up the screen', '(0, 0)', '(9.81, 0)'], answer: 0, explain: R`\(\mathbf{g}_{\text{eff}} = -\mathbf{f}\).` },
      { q: 'Board lying flat on a table, screen facing up. Size of the in-plane (x, y) gravity, in m/s²?', numeric: 0, tol: 0.01, explain: 'All of gravity points into the screen (z), which a 2D sim ignores.' },
      { q: 'Board tipped up so the screen makes 30° with the table. In-plane gravity = 9.81 · sin 30°, in m/s²?', numeric: 4.9, tol: 0.03 },
      { q: R`Spin \(\omega = 2\) rad/s, water 0.02 m from the centre. Centrifugal acceleration \(\omega^2 r\), in m/s²?`, numeric: 0.08, tol: 0.0001 },
      { q: R`Spin \(\omega = 3\) rad/s, water moving at 0.1 m/s. Coriolis size \(2\omega v\), in m/s²?`, numeric: 0.6, tol: 0.0001 },
      { q: 'You suddenly twist the device clockwise (in the screen plane). In the device\'s frame, the water first appears to…', choices: ['Swing anticlockwise: it lags behind (Euler force)', 'Spin clockwise with the tank instantly', 'Stay perfectly still on screen', 'Fly to the centre'], answer: 0 },
      { q: 'Why low-pass filter the IMU readings?', choices: ['Raw readings are noisy and make the water jitter', 'To make the I2C bus faster', 'The sensor needs it to start', 'To convert units'], answer: 0 },
      { q: 'Which force should you implement first?', choices: ['Effective gravity from the accelerometer', 'Coriolis', 'Centrifugal', 'Euler'], answer: 0 },
      { q: 'Put the IMU-to-water steps of a frame in order:', order: ['Read the raw accelerometer and gyro', 'Scale and remap them to screen axes', 'Low-pass filter them', R`Compute \(\mathbf{g}_{\text{eff}} = -\mathbf{f}\) and the spin forces`, 'Add them to particle velocities in the integrate step'], explain: 'Clean numbers in screen axes first, then physics.' },
      { q: R`Type the C line for the low-pass filter on <code>gx</code> with raw reading <code>gx_raw</code> and \(\beta = 0.2\).`, typed: loose('gx += 0.2f * (gx_raw - gx);', 'gx = gx + 0.2f * (gx_raw - gx);', 'gx += (gx_raw - gx) * 0.2f;'), show: 'gx += 0.2f * (gx_raw - gx);', explain: 'Move 20% of the way toward the new reading each frame.' },
    ],
    long: [{
      prompt: R`<b>Word problem.</b> You hold the board upright and turn it like a steering wheel: 90° clockwise in 0.25 s, then stop. (1) Estimate the average \(\omega\). (2) Compute the centrifugal acceleration for water 2 cm from the centre and the Coriolis acceleration for water moving at 0.1 m/s, and compare both with g. (3) Describe what the water should look like during and after the turn, and which IMU readings and force terms produce each part of that motion.`,
      points: [
        'ω ≈ (π/2) / 0.25 ≈ 6.3 rad/s',
        'Centrifugal ω²r ≈ 39.5 × 0.02 ≈ 0.79 m/s² (~8% of g)',
        'Coriolis 2ωv ≈ 2 × 6.3 × 0.1 ≈ 1.26 m/s² (~13% of g)',
        'During the turn the water lags (stays roughly still in the world), so on screen it swings anticlockwise: Euler force from α at start and stop',
        'The accelerometer\'s gravity direction rotates 90° in screen axes, so the water ends up piled on the new "bottom" wall',
        'After stopping, the water sloshes back and forth and settles (pressure solve + damping)',
        'Readings: accelerometer → effective gravity; gyro ω_z → centrifugal, Coriolis; filtered dω/dt → Euler',
      ],
      related: ['imu-forces', 'part-flip', 'calc-deriv'],
    }],
  }],
},
{
  id: '3d', title: '8. Going 3D',
  lessons: [
  {
    id: '3d-grid', title: '3D grids, cost, rendering',
    topics: ['Extending the grid, stencils and interpolation to 3D', 'Why cost grows as N³', 'Working out how large a 3D grid fits in memory', 'Ways to show a volume: projection, slices, ray marching', 'Why particle counts grow fast in 3D'],
    long: [{
      prompt: R`<b>Word problem.</b> You budget 4 MB of PSRAM for a 3D Stam grid with 8 float fields of \((N+2)^3\) cells. Find the largest round N that fits (show your working), estimate how much slower a step is than the 2D N = 64 sim, and explain how you would display the result on the 2D round screen.`,
      points: [
        '4 MB = 4,194,304 B; each cell costs 8 fields × 4 B = 32 B, so (N+2)³ ≤ 131,072',
        '∛131,072 ≈ 50.8, so N + 2 ≤ 50 → N ≈ 48 (50³ × 32 = 4,000,000 B fits)',
        'Work scales with cell count: 50³ = 125,000 vs 66² = 4,356 → roughly 29× more cells per step, plus a 7-point stencil instead of 5',
        'PSRAM is slower than internal SRAM, so expect worse than linear; reduce N or iterations to hit frame rate',
        'Display: sum/max projection along the view axis (cheap), slice view, or ray marching with front-to-back compositing (best looking, most expensive)',
        'IMU gyro can rotate the view',
      ],
      related: ['3d-grid', 'esp-mem', 'esp-compute'],
    }],
    body: R`
<p>Stam's solver extends to 3D directly: add \(w\) and a z index, the Laplacian stencil becomes 7-point (6 neighbours), the Gauss–Seidel denominator becomes \(1+6a\), and bilinear becomes <b>trilinear</b> (8 samples). Mike Ash's article is exactly this port.</p>
<p><b>Cost scales as \(N^3\)</b>: doubling N gives 8× memory and work. Memory: <code>fields × N³ × 4 B</code>. 3D needs u, v, w, u0, v0, w0, dens, dens0 = 8 fields.</p>
<p><b>Rendering a volume on a 2D screen</b>:
<ul><li>Projection: sum or max density along each view ray (cheap, axis-aligned).</li>
<li>Ray marching: step along rays, accumulate colour with absorption (front-to-back compositing). Looks best, costs most.</li>
<li>Slice view: show one z-slice.</li></ul>
Use the IMU gyro to rotate the view.</p>
<p>Realistic ESP32 target: N ≈ 24–48, a few iterations, PSRAM for fields, int16 or float storage.</p>
<p><b>Your tank in 3D</b>: FLIP works the same way in 3D, but particles scale too (several per fluid cell), so memory and time grow fast. To show the water, draw particles as soft dots projected onto the screen, or ray-march to the water surface. In 3D the accelerometer's \(z\) part and all three gyro axes finally matter.</p>
<p>Lighting, shadows, reflections and water colour get their own module: <a href="#r-vectors">9. Rendering water in 3D</a>.</p>`,
    links: [
      { label: 'Mike Ash: Fluid Simulation for Dummies (3D Stam port)', url: 'https://mikeash.com/pyblog/fluid-simulation-for-dummies.html' },
      { label: 'Wikipedia: Volume ray casting', url: 'https://en.wikipedia.org/wiki/Volume_ray_casting' },
      { label: 'Bridson & Müller course notes (PDF)', url: 'https://www.cs.ubc.ca/~rbridson/fluidsimulation/fluids_notes.pdf', note: '3D MAC grid' },
    ],
    quiz: [
      { q: 'Doubling N in 3D multiplies memory by…', numeric: 8, tol: 0 },
      { q: 'Memory for 8 float fields at N = 64 (ignore boundaries), in MB (1 MB = 1048576 B)?', numeric: 8, tol: 0, explain: '64³ = 262144 × 4 B × 8 = 8 MB — the whole PSRAM. Too big.' },
      { q: 'Same 8 fields at N = 32: size in KB?', numeric: 1024, tol: 0, explain: '32³ × 4 × 8 = 1048576 B = 1024 KB.' },
      { q: 'Gauss–Seidel denominator in the 3D diffuse step?', choices: ['1 + 6a', '1 + 4a', '1 + 8a', '6a'], answer: 0 },
      { q: 'Trilinear interpolation blends how many samples?', numeric: 8, tol: 0 },
      { q: 'Cheapest way to show 3D density on the 2D screen?', choices: ['Sum/max projection along one axis', 'Full ray marching with lighting', 'Marching cubes mesh', 'Path tracing'], answer: 0 },
      { q: 'Neighbours used by the 3D Laplacian stencil?', numeric: 6, tol: 0 },
      { q: R`Type the C macro for a 3D index on an \((N+2)^3\) grid, extending Stam's 2D one: <code>#define IX(i, j, k) …</code>`, typed: loose('#define IX(i, j, k) ((i) + (N + 2) * (j) + (N + 2) * (N + 2) * (k))', '#define IX(i, j, k) ((i) + (N + 2) * ((j) + (N + 2) * (k)))', '#define IX(i, j, k) ((i) + (N + 2) * (j) + (N + 2) * (N + 2) * (k));'), show: '#define IX(i, j, k) ((i) + (N + 2) * (j) + (N + 2) * (N + 2) * (k))', explain: 'Each z-slice holds (N+2)² values.' },
      { q: 'Your 3D sim at N = 32 runs at 6 fps and you need 24. Biggest single lever?', choices: ['Lower N: work scales as N³, so N = 20 is about 4× faster', 'Switch to double', 'Add vorticity confinement', 'More Gauss–Seidel iterations'], answer: 0, explain: '(32/20)³ ≈ 4.1.' },
    ],
  }],
},
{
  id: 'render', title: '9. Rendering water in 3D',
  lessons: [
  {
    id: 'r-vectors', title: 'Vectors, dot and cross products for light',
    topics: ['Vectors, unit vectors and normalising', 'The dot product as a cosine and its use for brightness', 'The cross product and perpendicular directions', 'Surface normals', 'Why you must normalise before taking dot products for light'],
    long: [{
      prompt: R`A patch of water surface has normal \(\mathbf{n} = (0, 0, 1)\). Light arrives from direction \(\mathbf{l} = (1, 2, 2)\) (pointing from the surface toward the light). Normalize \(\mathbf{l}\), find \(\mathbf{n}\cdot\mathbf{l}\), the angle between them, and explain what that number means for how bright the patch looks.`,
      points: [
        '|l| = √(1 + 4 + 4) = 3, so the unit vector is (1/3, 2/3, 2/3)',
        'n · l = 0·1/3 + 0·2/3 + 1·2/3 = 2/3 ≈ 0.667',
        'angle = arccos(2/3) ≈ 48.2°',
        'For unit vectors the dot product is the cosine of the angle between them: 1 = facing the light, 0 = edge-on, negative = facing away',
        'Brightness of a matte surface is proportional to n · l (Lambert), so the patch gets about 67% of full brightness',
        'You must normalize first: with the unnormalized (1, 2, 2) the dot product would be 2, which is not a cosine',
      ],
      related: ['r-vectors', 'r-lighting', 'math-grad'],
    }],
    body: R`
<p>Everything in rendering is arrows in 3D. A <b>vector</b> \(\mathbf{v} = (x, y, z)\) has a length \(|\mathbf{v}| = \sqrt{x^2 + y^2 + z^2}\) (the Pythagorean theorem twice). Dividing by the length gives a <b>unit vector</b>, length 1, that only stores a direction. Renderers normalize almost every direction they use.</p>
<p>The <b>dot product</b> multiplies matching parts and adds them:
$$\mathbf{a}\cdot\mathbf{b} = a_x b_x + a_y b_y + a_z b_z = |\mathbf{a}||\mathbf{b}|\cos\theta$$
For unit vectors it <i>is</i> \(\cos\theta\): a single number for "how much do these two directions agree?" That is the question behind lighting (does the surface face the light?), highlights (does the reflection point at the eye?) and Fresnel (how steeply am I looking at the water?).</p>
<p>The <b>cross product</b> \(\mathbf{a}\times\mathbf{b}\) gives a vector at right angles to both:
$$\mathbf{a}\times\mathbf{b} = (a_y b_z - a_z b_y,\; a_z b_x - a_x b_z,\; a_x b_y - a_y b_x)$$
Use it to get a surface's <b>normal</b> (the direction straight out of it) from two edges of a triangle. Order matters: \(\mathbf{b}\times\mathbf{a} = -\,\mathbf{a}\times\mathbf{b}\).</p>
<p><b>Normals</b> are the key input to every lighting formula in this module. For the water surface you'll get them from the gradient of a field (<a href="#r-surface">Finding the water surface</a>), which is the same gradient from <a href="#math-grad">Vectors, partial derivatives, gradient</a>.</p>
<p>Beyond AB: vectors are in AP Physics and precalculus, not Calc AB. Watch the two 3Blue1Brown videos for the geometric picture before the formulas.</p>`,
    links: [
      { label: '3Blue1Brown: Dot products and duality (video)', url: 'https://www.youtube.com/watch?v=LyGKycYT2v0', note: 'Why the dot product measures alignment' },
      { label: '3Blue1Brown: Cross products (video)', url: 'https://www.youtube.com/watch?v=eu6i7WJeinw' },
      { label: 'Scratchapixel: Math operations on points and vectors', url: 'https://www.scratchapixel.com/lessons/mathematics-physics-for-computer-graphics/geometry/math-operations-on-points-and-vectors.html', note: 'Normalize, dot, cross, written for graphics code' },
    ],
    quiz: [
      { q: R`Length of \((3, 4, 12)\)?`, numeric: 13, tol: 0, explain: '√(9 + 16 + 144) = √169 = 13.' },
      { q: R`\((1, 2, 3)\cdot(4, -1, 2)\) = ?`, numeric: 8, tol: 0, explain: '4 − 2 + 6 = 8.' },
      { q: 'Two unit vectors have dot product 0. The angle between them is…', choices: ['90°', '0°', '180°', '45°'], answer: 0, explain: 'cos 90° = 0: perpendicular.' },
      { q: 'Two unit vectors have dot product −1. They point…', choices: ['In opposite directions', 'The same way', 'At right angles', 'Nowhere: impossible'], answer: 0 },
      { q: R`\((1, 0, 0)\times(0, 1, 0)\) = ?`, choices: ['(0, 0, 1)', '(0, 0, −1)', '(1, 1, 0)', '0'], answer: 0, explain: 'x × y = z (right-hand rule).' },
      { q: 'Why normalize a direction before using it in a dot product for lighting?', choices: ['So the dot product equals the cosine of the angle', 'It makes the vector point the other way', 'Dot products only work on integers', 'To save memory'], answer: 0 },
      { q: R`Angle in degrees between unit vectors with \(\mathbf{a}\cdot\mathbf{b} = 0.5\)?`, numeric: 60, tol: 0.5, explain: 'arccos 0.5 = 60°.' },
      { q: 'Type the C line for the dot product <code>d</code> of vectors <code>a</code> and <code>b</code> (fields x, y, z).', typed: loose('d = a.x*b.x + a.y*b.y + a.z*b.z;', 'float d = a.x*b.x + a.y*b.y + a.z*b.z;'), show: 'd = a.x*b.x + a.y*b.y + a.z*b.z;' },
      { q: R`\(\mathbf{n} = (0, 1, 0)\), \(\mathbf{l}\) = normalize\((1, 1, 0)\). What is \(\mathbf{n}\cdot\mathbf{l}\), to 3 decimals?`, numeric: 0.707, tol: 0.001, explain: R`\(\mathbf{l} = (0.707, 0.707, 0)\), so the dot is 0.707: the light is 45° from the normal.` },
      { q: 'Surfaces that face the light come out dark and the backs come out bright. Likely bug?', choices: ['The normal points the wrong way: flip it (or swap the cross product order)', 'Gamma is off', 'Too many particles', 'Wrong focal length'], answer: 0, explain: 'b × a = −(a × b), so the edge order decides which way the normal points.' },
    ],
  },
  {
    id: 'r-camera', title: 'Cameras, rays and perspective',
    topics: ['The pinhole camera: eye point and image plane', 'Building one ray per pixel', 'Perspective: dividing by depth', 'Skipping pixels outside the round screen', 'Why the camera is fixed to the device'],
    long: [{
      prompt: R`Describe how a ray tracer turns your 3D tank into the 466×466 round image: where the camera sits, how a pixel becomes a ray, how a 3D point lands on the screen, and why the round display lets you skip work. Include the projection of the point \((2, 1, 4)\) with focal length 1.`,
      points: [
        'Pinhole camera: an eye point and an image plane at distance f in front of it',
        'For each pixel, the ray starts at the eye and goes through that pixel on the image plane; normalize its direction',
        'Perspective projection divides by depth: screen x = f·x/z, y = f·y/z',
        '(2, 1, 4) with f = 1 lands at (0.5, 0.25): farther things shrink',
        'Pixels outside the inscribed circle are never seen: skip them, saving 1 − π/4 ≈ 21% of the work',
        'The camera is fixed to the device, so the tank is always in the same place on screen and the view never needs to rotate; only the water (and light direction) changes',
      ],
      related: ['r-camera', 'r-vectors', 'imu-forces'],
    }],
    body: R`
<p>A <b>pinhole camera</b> is an eye point and a flat image plane a distance \(f\) (the focal length) in front of it. There are two ways to fill the image:</p>
<ul>
<li><b>Projection</b> (how games draw triangles): take each 3D point and find where it lands. Similar triangles give the perspective divide:
$$x_{\text{screen}} = \frac{f\,x}{z},\qquad y_{\text{screen}} = \frac{f\,y}{z}$$
Dividing by depth \(z\) is why far things look small.</li>
<li><b>Ray casting</b> (what this module uses): go the other way. For each pixel, shoot a ray from the eye through that pixel and ask what it hits first. A ray is \(\mathbf{p}(t) = \mathbf{o} + t\,\mathbf{d}\): origin plus distance along a unit direction. Water surfaces, glass and reflections are all natural with rays.</li>
</ul>
<p><b>Your screen is round.</b> Only pixels inside the circle exist on the AMOLED, so test \(x^2 + y^2 \le r^2\) first and skip the rest: the circle covers \(\pi/4 \approx 78.5\%\) of the square, so you save about 21%.</p>
<p><b>Your camera is glued to the tank.</b> Like the 2D sim, render in the <b>device frame</b>: the eye looks into the tank from the front glass and never moves relative to it. Tilting the device changes the water (through gravity, <a href="#imu-forces">Tilt and spin: forces in the device&#39;s frame</a>) and the direction the light comes from, but not the camera. That makes the next lessons much cheaper: the container itself looks the same every frame.</p>`,
    links: [
      { label: 'Scratchapixel: Computing the 2D coordinates of a 3D point', url: 'https://www.scratchapixel.com/lessons/3d-basic-rendering/computing-pixel-coordinates-of-3d-point/mathematics-computing-2d-coordinates-of-3d-points.html', note: 'The perspective divide step by step' },
      { label: 'Scratchapixel: Introduction to ray tracing', url: 'https://www.scratchapixel.com/lessons/3d-basic-rendering/introduction-to-ray-tracing/how-does-it-work.html' },
      { label: 'Ray Tracing in One Weekend (book)', url: 'https://raytracing.github.io/books/RayTracingInOneWeekend.html', note: 'Build a ray tracer from scratch; read chapters 1–6' },
      { label: 'Wikipedia: Pinhole camera model', url: 'https://en.wikipedia.org/wiki/Pinhole_camera_model' },
    ],
    quiz: [
      { q: R`Focal length 1. Where does the point \((2, 1, 4)\) land? Give the screen x.`, numeric: 0.5, tol: 0.001, explain: 'x = 2/4 = 0.5 (and y = 1/4 = 0.25).' },
      { q: 'Moving an object twice as far from the camera makes it appear…', choices: ['Half the size', 'Twice the size', 'The same size', 'A quarter the size'], answer: 0, explain: 'Screen size ∝ 1/z.' },
      { q: R`A ray is \(\mathbf{p}(t) = \mathbf{o} + t\,\mathbf{d}\). What is \(\mathbf{o}\)?`, choices: ['The ray origin (the eye)', 'The surface normal', 'The light direction', 'The pixel colour'], answer: 0 },
      { q: 'Fraction of a square screen inside its inscribed circle (to 3 decimals)?', numeric: 0.785, tol: 0.002, explain: 'π/4 ≈ 0.785.' },
      { q: 'How many pixels are in a full 466×466 frame?', numeric: 217156, tol: 0 },
      { q: 'Why does the container look the same every frame in your build?', choices: ['The camera is fixed to the device, so the tank never moves relative to it', 'The container is invisible', 'The IMU stops updating', 'Containers are always drawn last'], answer: 0 },
      { q: 'Put per-pixel ray casting in order:', order: ['Skip the pixel if it\'s outside the round screen', 'Build the ray direction from the eye through the pixel', 'Normalize the direction', 'Find what the ray hits first', 'Shade that hit and write the pixel'], explain: 'Skipping first saves about 21% of the work.' },
      { q: 'Type the C line that skips pixels outside the round screen (offsets <code>x</code>, <code>y</code> from the centre, radius <code>r</code>, inside a loop).', typed: loose('if (x*x + y*y > r*r) continue;', 'if (x*x + y*y >= r*r) continue;', 'if (r*r < x*x + y*y) continue;'), show: 'if (x*x + y*y > r*r) continue;', explain: 'Compare squared distances: no square root needed.' },
    ],
  },
  {
    id: 'r-surface', title: 'Finding the water surface',
    topics: ['The water surface as a level set of a density field', 'Fixed-step ray marching with refinement', 'Sphere tracing with a signed distance field', 'The normal from the gradient, pointing out of the water', 'Screen-space fluid as a cheaper alternative'],
    long: [{
      prompt: R`Your 3D FLIP sim gives you a few thousand particles. Explain how you get from those particles to a surface a ray can hit and a normal you can light. Compare fixed-step ray marching with sphere tracing, and name one cheaper screen-space alternative.`,
      points: [
        'Splat particles onto a grid as a smooth density (like the P2G step); the surface is where density crosses a threshold (a level set / isosurface)',
        'Fixed-step ray marching: walk along the ray in small steps (e.g. half a cell) until the density crosses the threshold, then refine between the last two samples',
        'Sphere tracing needs a signed distance field: each sample says how far the nearest surface is, so the ray can safely jump that far; far fewer steps in open air',
        'Normal = normalized gradient of the field, estimated with central differences (6 extra samples), pointing out of the water',
        'Screen-space alternative: draw each particle as a sphere into a depth buffer, blur the depths to smooth them, and compute normals from the blurred depth',
        'Particles alone look like beads: the surface step is what makes them read as one body of water',
      ],
      related: ['r-surface', 'math-grad', 'part-flip', 'calc-deriv'],
    }],
    body: R`
<p>FLIP gives you particles, but light bounces off a <b>surface</b>. Build one in three steps:</p>
<ol>
<li><b>Particles → field.</b> Splat each particle onto a 3D grid as a soft blob, exactly like the particle-to-grid step in FLIP. Now every point has a density \(\phi(\mathbf{x})\). The water surface is the <b>level set</b> \(\phi(\mathbf{x}) = c\) for a threshold \(c\). (Blobs that merge smoothly like this are called metaballs.)</li>
<li><b>Ray → hit.</b> <b>Ray marching</b>: walk along the ray in steps of about half a cell, sampling \(\phi\) with trilinear interpolation, until it crosses \(c\). Then refine between the last two samples (linear interpolation or a few bisection steps). <b>Sphere tracing</b> is faster if you have a <b>signed distance</b> instead (how far to the nearest surface): you can jump that whole distance safely, so rays cross empty air in a few big steps.</li>
<li><b>Hit → normal.</b> The normal is the direction \(\phi\) changes fastest: the <b>gradient</b> from <a href="#math-grad">Vectors, partial derivatives, gradient</a>, computed with central differences from <a href="#calc-deriv">Derivatives in code: limits become finite differences</a>:
$$\mathbf{n} \propto -\left(\frac{\phi(x{+}h) - \phi(x{-}h)}{2h},\; \frac{\phi(y{+}h) - \phi(y{-}h)}{2h},\; \frac{\phi(z{+}h) - \phi(z{-}h)}{2h}\right)$$
The minus sign makes it point out of the water (density falls outward). Normalize it.</li>
</ol>
<p><b>Cheaper alternative: screen-space fluid.</b> Skip the 3D field. Draw every particle as a little sphere into a depth image, blur the depths so the beads melt together, then get normals from neighbouring depths. This is what Sebastian Lague's <i>Rendering Fluids</i> builds, and what many games do.</p>
<p><b>For the ESP32</b>, the cheapest of all is a <b>heightfield</b>: store one water height per column (<a href="#r-esp">Fitting a renderer on the ESP32-S3</a>). It can't show water folding over, but sloshing in a small tank mostly stays a single sheet.</p>`,
    links: [
      { label: 'Sebastian Lague: Coding Adventure: Rendering Fluids (video)', url: 'https://www.youtube.com/watch?v=kOkfC5fLfgE', note: 'Particles to a smooth water surface, with refraction' },
      { label: 'Inigo Quilez: Distance functions', url: 'https://iquilezles.org/articles/distfunctions/', note: 'Signed distances for shapes like your cylinder tank' },
      { label: 'Inigo Quilez: Normals for an SDF', url: 'https://iquilezles.org/articles/normalsSDF/', note: 'Gradient by finite differences, and a 4-sample trick' },
      { label: 'Wikipedia: Metaballs', url: 'https://en.wikipedia.org/wiki/Metaballs' },
    ],
    quiz: [
      { q: 'The water surface in a density field is…', choices: ['Where the density crosses a threshold (a level set)', 'Every grid cell with a particle', 'The highest particle', 'The container wall'], answer: 0 },
      { q: 'The surface normal at a point comes from the field\'s…', choices: ['Gradient', 'Divergence', 'Curl', 'Average'], answer: 0, explain: 'The gradient points the way the field changes fastest, which is straight across the surface.' },
      { q: 'Sphere tracing can take big steps because each sample tells you…', choices: ['The distance to the nearest surface', 'The light colour', 'The particle count', 'The time step'], answer: 0 },
      { q: 'Ray marching a 1-unit-deep tank in steps of half a cell, with 32 cells across, takes at most how many steps?', numeric: 64, tol: 0, explain: 'Cell = 1/32, step = 1/64, so 64 steps.' },
      { q: 'How many extra density samples does a central-difference gradient need in 3D?', numeric: 6, tol: 0, explain: 'Two per axis.' },
      { q: 'Screen-space fluid rendering smooths…', choices: ['A depth image of particle spheres', 'The FLIP velocities', 'The pressure field', 'The IMU signal'], answer: 0 },
      { q: 'What can a heightfield (one height per column) NOT show?', choices: ['Water folding over itself, like a breaking wave', 'A tilted surface', 'Ripples', 'Shallow water'], answer: 0 },
      { q: 'Put the steps from particles to a surface normal in order:', order: [R`Splat particles onto a 3D density grid \(\phi\)`, R`March the ray in half-cell steps until \(\phi\) crosses c`, 'Refine the hit between the last two samples', R`Normal = \(-\nabla\phi\) by central differences, normalized`], explain: 'Field, hit, refine, normal.' },
      { q: 'Your water looks like separate beads instead of one smooth surface. Fix?', choices: ['Bigger blobs or a lower threshold c so they merge (or blur the depths in screen space)', 'Fewer particles', 'Turn off gamma', 'A sharper highlight'], answer: 0, explain: 'Metaballs only melt together when their fields overlap enough.' },
      { q: 'Rays step 4 cells at a time and thin sheets of water flicker in and out. Why?', choices: ['Big steps jump right over thin water: march about half a cell at a time, then refine', 'The normals are wrong', 'Fresnel is too strong', 'There are too few lights'], answer: 0, explain: 'A sample must land inside the water for the crossing to be seen.' },
    ],
  },
  {
    id: 'r-lighting', title: 'Shading: diffuse light, highlights, gamma',
    topics: ['Ambient, Lambert diffuse and Blinn–Phong specular terms', 'The half vector and the shininess exponent', 'Rotating the world-fixed light with the device tilt', 'Lighting in linear light and gamma-encoding for the screen', 'Clamping dot products at zero'],
    long: [{
      prompt: R`Write out the colour computation for one pixel of water surface: ambient, diffuse and specular terms, with the vectors each one uses. Explain why the highlight slides across the water when you tilt the device even though the camera is fixed, and why you apply gamma before writing RGB565.`,
      points: [
        'Ambient: a small constant so shadowed water is not pure black',
        'Diffuse (Lambert): k_d · max(0, n · l), with n the surface normal and l the unit direction to the light',
        'Specular (Blinn–Phong): k_s · max(0, n · h)^k, with h = normalize(l + v) the half vector between light and eye; large k gives a small sharp highlight',
        'The light is fixed in the world, so in the device frame its direction rotates with tilt (same rotation as g_eff); l and h change, so the highlight moves',
        'Lighting maths happens in linear light; screens expect gamma-encoded values (about value^(1/2.2)), otherwise midtones look too dark',
        'RGB565 has only 32 red/blue and 64 green levels; quantize after gamma, and dither to hide banding in smooth gradients',
      ],
      related: ['r-lighting', 'r-vectors', 'imu-forces', 'disp-screen'],
    }],
    body: R`
<p>Once a ray hits the water you know the point, its normal \(\mathbf{n}\), the direction to the eye \(\mathbf{v}\) and the direction to the light \(\mathbf{l}\) (all unit vectors). The classic <b>Blinn–Phong</b> model adds three terms:</p>
<ul>
<li><b>Ambient</b> \(k_a\): light bounced around the room, so shadows aren't pure black.</li>
<li><b>Diffuse</b> \(k_d \max(0, \mathbf{n}\cdot\mathbf{l})\): Lambert's law. A surface tilted away from the light gets the light spread over more area. The <code>max</code> stops surfaces facing away from going negative.</li>
<li><b>Specular</b> \(k_s \max(0, \mathbf{n}\cdot\mathbf{h})^{k}\), with \(\mathbf{h} = \text{normalize}(\mathbf{l} + \mathbf{v})\): the <b>highlight</b>, a mirror-like glint where the surface would bounce light into the eye. Bigger \(k\) = tighter, shinier highlight. Water is very shiny: try \(k\) of 100 or more.</li>
</ul>
<p>Water is mostly see-through, so the diffuse term matters less than for paint; the highlight and the reflection (<a href="#r-reflect">Reflection, refraction and Fresnel</a>) are what make it read as water.</p>
<p><b>Tilt moves the highlights.</b> Put the light in the world (a lamp above you). In the device frame, its direction rotates when you tilt, exactly like \(\mathbf{g}_{\text{eff}}\) in <a href="#imu-forces">Tilt and spin: forces in the device&#39;s frame</a>: use the same rotation for both. The highlight then slides across the surface as you move the device, which sells the effect.</p>
<p><b>Gamma.</b> Do the maths in linear light, then encode for the screen with roughly \(c^{1/2.2}\) before converting to RGB565. Skip it and everything looks too dark and contrasty. RGB565 has only 32 levels of red and blue (64 green), so smooth water gradients show bands: add a tiny ordered-dither pattern before rounding.</p>`,
    links: [
      { label: 'LearnOpenGL: Basic lighting', url: 'https://learnopengl.com/Lighting/Basic-Lighting', note: 'Ambient, diffuse and specular with diagrams' },
      { label: 'LearnOpenGL: Advanced lighting (Blinn–Phong)', url: 'https://learnopengl.com/Advanced-Lighting/Advanced-Lighting' },
      { label: 'LearnOpenGL: Gamma correction', url: 'https://learnopengl.com/Advanced-Lighting/Gamma-Correction' },
      { label: 'Scratchapixel: Diffuse and Lambertian shading', url: 'https://www.scratchapixel.com/lessons/3d-basic-rendering/introduction-to-shading/diffuse-lambertian-shading.html' },
      { label: 'Wikipedia: Ordered dithering', url: 'https://en.wikipedia.org/wiki/Ordered_dithering', note: 'Hides RGB565 banding' },
    ],
    quiz: [
      { q: R`Lambert diffuse brightness when the light is 60° from the normal (fraction of full)?`, numeric: 0.5, tol: 0.001, explain: 'cos 60° = 0.5.' },
      { q: R`Why \(\max(0, \mathbf{n}\cdot\mathbf{l})\) rather than just \(\mathbf{n}\cdot\mathbf{l}\)?`, choices: ['Surfaces facing away from the light would get negative light', 'It is faster', 'Normals can be longer than 1', 'To add the highlight'], answer: 0 },
      { q: R`Specular term with \(\mathbf{n}\cdot\mathbf{h} = 0.95\) and \(k = 32\) (to 2 decimals)?`, numeric: 0.19, tol: 0.01, explain: '0.95³² ≈ 0.194. With k = 128 it drops to 0.0014: a higher k means a tighter highlight.' },
      { q: R`The half vector \(\mathbf{h}\) is halfway between…`, choices: ['The light direction and the eye direction', 'The normal and the eye', 'Red and blue', 'Two pixels'], answer: 0 },
      { q: 'You tilt the device; the camera is fixed to it. Why does the highlight move?', choices: ['The world-fixed light rotates in the device frame', 'The camera moves', 'The normal formula changes', 'Gamma changes with tilt'], answer: 0 },
      { q: R`Linear 0.5 after gamma encoding \(c^{1/2.2}\) (to 2 decimals)?`, numeric: 0.73, tol: 0.01 },
      { q: 'How many red levels does RGB565 have?', numeric: 32, tol: 0, explain: '5 bits → 2⁵ = 32. Green gets 6 bits (64).' },
      { q: 'Type the C line for the diffuse term <code>diff</code> with coefficient <code>kd</code>, unit vectors <code>n</code>, <code>l</code> and a function <code>dot(a, b)</code>.', typed: loose('diff = kd * fmaxf(0.0f, dot(n, l));', 'diff = kd * fmaxf(dot(n, l), 0.0f);', 'diff = fmaxf(0.0f, dot(n, l)) * kd;', 'diff = fmaxf(dot(n, l), 0.0f) * kd;'), show: 'diff = kd * fmaxf(0.0f, dot(n, l));', explain: 'fmaxf keeps surfaces facing away at 0 instead of negative.' },
      { q: 'Smooth water gradients show visible stripes on the AMOLED. Fix?', choices: ['Add a tiny ordered-dither pattern before rounding to RGB565', 'A sharper highlight', 'Remove gamma encoding', 'Render at a lower resolution'], answer: 0, explain: 'RGB565 has only 32 red and blue levels; dither hides the steps.' },
    ],
  },
  {
    id: 'r-shadows', title: 'Shadows',
    topics: ['Shadow rays toward the light', 'Shadow acne and offsetting the ray start', 'Soft shadows from light size', 'Why shadows under water are gradual (absorption, caustics)', 'Cheap shadow substitutes for the ESP32'],
    long: [{
      prompt: R`Explain how to add shadows to the 3D tank with a ray tracer. Cover hard shadows, soft shadows, and why shadows inside water look different from shadows in air. What would you skip on the ESP32, and what cheap tricks could replace it?`,
      points: [
        'Hard shadow: from the hit point, cast a shadow ray toward the light; if anything blocks it, drop the diffuse and specular terms (keep ambient)',
        'Start the shadow ray slightly off the surface (along the normal) to avoid hitting itself ("shadow acne")',
        'Soft shadow: real lights have size, so the edge is a blur; with sphere tracing, track the closest miss along the shadow ray (k·d/t) for a cheap penumbra (Quilez)',
        'Water is not opaque: light passing through it is absorbed gradually (Beer–Lambert), so the shadow under deep water is a darkening, not a cutout',
        'On the ESP32: skip per-pixel shadow rays; instead darken the floor by the water depth above it (one heightfield lookup), and bake the container\'s shadows into its pre-rendered image',
        'Contact darkening where water meets glass, and a darker meniscus line, add depth cheaply',
      ],
      related: ['r-shadows', 'r-absorb', 'r-esp', 'r-surface'],
    }],
    body: R`
<p>A point is in shadow if something sits between it and the light. With rays that's one more question: from the hit point, cast a <b>shadow ray</b> toward the light. If it hits anything first, leave out the diffuse and specular terms and keep only ambient.</p>
<p>Two practical details:</p>
<ul>
<li><b>Shadow acne.</b> Rounding errors make the shadow ray hit the surface it starts on. Start it a tiny distance out along the normal.</li>
<li><b>Soft shadows.</b> Real lights have size, so shadow edges blur (the penumbra). The true answer needs many rays per pixel. With sphere tracing there's a famous one-ray trick: track how closely the shadow ray grazes things, \(\min(k\,d/t)\), and use that as the light fraction (Inigo Quilez's article).</li>
</ul>
<p><b>Shadows in water are different.</b> Water isn't a solid blocker; it absorbs light gradually with depth (Beer–Lambert, <a href="#r-absorb">Water colour, depth and foam</a>). So the floor under deep water is darker and more tinted than under shallow water, with no sharp edge. Bright rippling patterns on the floor are <b>caustics</b> (light focused by the curved surface): beautiful but expensive, so treat them as a stretch goal.</p>
<p><b>Cheap shadows for your build.</b> Per-pixel shadow rays double the work. Instead:</p>
<ul>
<li>Bake the container's own shadows and shading into its pre-rendered image (it never moves on screen).</li>
<li>Darken the tank floor by the water depth above it: one heightfield lookup per pixel.</li>
<li>Add a thin dark line where water touches glass. It reads as contact and meniscus.</li>
</ul>`,
    links: [
      { label: 'Inigo Quilez: Soft shadows in ray-marched SDFs', url: 'https://iquilezles.org/articles/rmshadows/', note: 'The one-ray penumbra trick' },
      { label: 'Ray Tracing in One Weekend (book)', url: 'https://raytracing.github.io/books/RayTracingInOneWeekend.html', note: 'See "shadow acne" in the diffuse materials chapter' },
      { label: 'Wikipedia: Shadow mapping', url: 'https://en.wikipedia.org/wiki/Shadow_mapping', note: 'How rasterizers do shadows instead' },
      { label: 'GPU Gems ch. 2: Rendering water caustics', url: 'https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-2-rendering-water-caustics', note: 'Stretch goal' },
    ],
    quiz: [
      { q: 'A point is in hard shadow when…', choices: ['A ray from it toward the light hits something first', 'Its normal points up', 'It is far from the camera', 'Its density is high'], answer: 0 },
      { q: 'In shadow, which lighting term do you usually keep?', choices: ['Ambient', 'Specular', 'Diffuse', 'None'], answer: 0 },
      { q: '"Shadow acne" is caused by…', choices: ['The shadow ray hitting the surface it starts on, due to rounding', 'Too many particles', 'Gamma correction', 'A slow IMU'], answer: 0, explain: 'Fix it by starting the ray a small distance along the normal.' },
      { q: 'Soft shadow edges happen because…', choices: ['Real lights have size, so points can see part of the light', 'Water is soft', 'Pixels are square', 'The camera moves'], answer: 0 },
      { q: 'Why is the shadow under water a gradual darkening instead of a cutout?', choices: ['Water absorbs light gradually with depth', 'Water reflects all light', 'Light can\'t enter water', 'Shadows never form under water'], answer: 0 },
      { q: 'Cheapest way to shade the tank floor under the water on the ESP32?', choices: ['Darken by the water depth above, from the heightfield', 'One shadow ray per pixel per light', 'Path tracing', 'Shadow maps at 466×466'], answer: 0 },
      { q: 'Put shading with a hard shadow in order:', order: ['Find the ray\'s hit point and normal', 'Move the point slightly out along the normal', 'Cast a shadow ray toward the light', 'If it hits something, keep only ambient; otherwise add diffuse and specular'], explain: 'The small offset prevents shadow acne.' },
      { q: 'Per-pixel shadow rays halve your frame rate on the ESP32. What do you do?', choices: ['Bake the container\'s shadows into its image and darken the floor by the water depth from the heightfield', 'Cast two shadow rays per pixel', 'Remove the ambient term', 'Raise the resolution'], answer: 0, explain: 'The container never moves on screen, so its shadows can be pre-rendered.' },
    ],
  },
  {
    id: 'r-reflect', title: 'Reflection, refraction and Fresnel',
    topics: ['The reflection formula r = d − 2(d·n)n', 'Refraction with Snell\'s law, η = 1.33 for water', 'The critical angle and total internal reflection', 'Fresnel with Schlick\'s approximation, F₀ ≈ 0.02', 'Blending reflected and refracted colour'],
    long: [{
      prompt: R`Your tank is a glass container half full of water. Explain what a ray from the eye does when it hits the water surface: what fraction reflects (with a number for looking straight down and at 60° from the normal), where the rest goes, and how you'd get the reflections of the container itself without tracing the whole scene every frame.`,
      points: [
        'Reflected direction r = d − 2(d·n)n; transmitted (refracted) direction from Snell\'s law n₁ sin θ₁ = n₂ sin θ₂ with n_air = 1, n_water ≈ 1.33',
        'Fresnel: the reflected fraction depends on angle; Schlick: F = F₀ + (1 − F₀)(1 − cos θ)⁵ with F₀ = ((1.33 − 1)/(1.33 + 1))² ≈ 0.02',
        'Looking straight down F ≈ 2%: you mostly see through the water; at 60° F ≈ 5%; near grazing it climbs to 100%, which is why the far surface looks like a mirror',
        'Colour = F · reflected colour + (1 − F) · refracted colour (tinted by absorption)',
        'From inside the water, rays steeper than the critical angle (≈ 48.8°) cannot leave: total internal reflection, so the underside of the surface looks mirror-like',
        'The container never moves relative to the camera, so pre-render what it looks like from inside (an environment map) and look up reflected/refracted directions in it instead of tracing',
        'Glass walls: another interface (n ≈ 1.5); a thin wall barely bends rays, so a baked highlight and edge tint are enough',
      ],
      related: ['r-reflect', 'r-vectors', 'r-absorb', 'r-esp'],
    }],
    body: R`
<p>When a ray hits water, it splits: some light <b>reflects</b> and the rest <b>refracts</b> (bends) into the water.</p>
<p><b>Reflection</b> mirrors the ray direction \(\mathbf{d}\) about the normal:
$$\mathbf{r} = \mathbf{d} - 2(\mathbf{d}\cdot\mathbf{n})\,\mathbf{n}$$
<b>Refraction</b> follows <b>Snell's law</b>, \(n_1 \sin\theta_1 = n_2 \sin\theta_2\), with refractive index \(n \approx 1\) for air, 1.33 for water and about 1.5 for glass. Going into water, rays bend toward the normal. Going out of water, they bend away, and beyond the <b>critical angle</b> \(\theta_c = \arcsin(1/1.33) \approx 48.8°\) they can't leave at all: <b>total internal reflection</b>. That's why the underside of the surface, seen from inside the tank, looks like a mirror.</p>
<p><b>How much reflects?</b> The <b>Fresnel</b> effect: looking straight down into water you see through it; looking across it at a low angle it turns into a mirror. Schlick's approximation:
$$F = F_0 + (1 - F_0)(1 - \cos\theta)^5,\qquad F_0 = \left(\frac{n_1 - n_2}{n_1 + n_2}\right)^2 \approx 0.02$$
Then blend: \(\text{colour} = F\cdot\text{reflected} + (1 - F)\cdot\text{refracted}\). This single blend is most of what makes water look like water.</p>
<p><b>Reflections of the container.</b> Tracing reflected rays through the whole scene is expensive. But your container never moves relative to the camera. So pre-render what the inside of the tank looks like in every direction (an <b>environment map</b>, like a cube map) once, on your Mac. At run time, a reflected or refracted ray just looks up its direction in that image. Do the same for the outside "room" seen through the glass, or use a simple gradient sky.</p>
<p><b>The glass.</b> A thin wall shifts rays slightly but barely changes their direction. Bake its edge highlight and tint into the container image instead of tracing it.</p>`,
    links: [
      { label: 'Scratchapixel: Reflection, refraction and Fresnel', url: 'https://www.scratchapixel.com/lessons/3d-basic-rendering/introduction-to-shading/reflection-refraction-fresnel.html', note: 'Derives the reflect and refract formulas, with code' },
      { label: 'Sebastian Lague: Coding Adventure: Ray Tracing (video)', url: 'https://www.youtube.com/watch?v=Qz0KTGYJtUk' },
      { label: 'Wikipedia: Schlick\'s approximation', url: 'https://en.wikipedia.org/wiki/Schlick%27s_approximation' },
      { label: 'Wikipedia: Snell\'s law', url: 'https://en.wikipedia.org/wiki/Snell%27s_law' },
      { label: 'Wikipedia: Total internal reflection', url: 'https://en.wikipedia.org/wiki/Total_internal_reflection' },
      { label: 'Wikipedia: Cube mapping', url: 'https://en.wikipedia.org/wiki/Cube_mapping', note: 'The environment-map lookup' },
    ],
    quiz: [
      { q: R`Reflect \(\mathbf{d} = (0.6, -0.8, 0)\) about \(\mathbf{n} = (0, 1, 0)\). What is the y part of \(\mathbf{r}\)?`, numeric: 0.8, tol: 0.001, explain: 'd·n = −0.8, so r = d + 1.6n = (0.6, 0.8, 0).' },
      { q: 'A ray enters water from air at 45° from the normal. Angle inside the water, in degrees?', numeric: 32.1, tol: 0.3, explain: 'sin θ₂ = sin 45° / 1.33 ≈ 0.532 → θ₂ ≈ 32.1°. It bends toward the normal.' },
      { q: 'Critical angle for light going from water (1.33) into air, in degrees?', numeric: 48.8, tol: 0.2, explain: 'arcsin(1/1.33) ≈ 48.75°.' },
      { q: 'Schlick F₀ for water in air (to 2 decimals)?', numeric: 0.02, tol: 0.003, explain: '((1.33 − 1)/(2.33))² ≈ 0.0201.' },
      { q: 'Fresnel reflectance of water at 60° from the normal, Schlick (to 2 decimals)?', numeric: 0.05, tol: 0.005, explain: '0.02 + 0.98 × (1 − 0.5)⁵ ≈ 0.0507.' },
      { q: 'Why does a lake look like a mirror near the horizon but clear at your feet?', choices: ['Fresnel: reflection rises toward 100% at grazing angles', 'The water is deeper near the horizon', 'Refraction stops at long distances', 'Gamma correction'], answer: 0 },
      { q: 'Cheapest way to show the container in reflections on the ESP32?', choices: ['Look up the ray direction in a pre-rendered environment map', 'Trace every reflected ray through the full scene', 'Ignore reflections entirely', 'Render the container twice per frame'], answer: 0 },
      { q: 'Type the C line for Schlick\'s Fresnel <code>F</code>, with <code>F0</code> and <code>c</code> = cos θ, using <code>powf</code>.', typed: loose('F = F0 + (1 - F0) * powf(1 - c, 5);', 'F = F0 + powf(1 - c, 5) * (1 - F0);'), show: 'F = F0 + (1 - F0) * powf(1 - c, 5);', explain: 'Small looking straight in, rising to 1 at grazing angles.' },
      { q: 'Looking straight down, your water looks like a mirror; at low angles it\'s see-through. Most likely bug?', choices: ['cos θ has the wrong sign: use cos θ = −d·n (the ray points toward the surface)', 'F₀ should be 0.5', 'The refractive index should be 1', 'Gamma'], answer: 0, explain: 'With the wrong sign, (1 − cos θ) is large looking straight down, so F is near 1.' },
    ],
  },
  {
    id: 'r-absorb', title: 'Water colour, depth and foam',
    topics: ['Beer–Lambert absorption as the exponential-decay ODE', 'Per-channel absorption that makes deep water blue-green', 'Measuring the distance light travels through the water', 'Why this beats a flat blue colour', 'Cheap foam from fast FLIP particles'],
    long: [{
      prompt: R`Use the Beer–Lambert law to explain why deep water looks blue-green. Connect it to the differential equation \(dI/dx = -\sigma I\) from AP Calc AB, compute how much red light survives 0.5 tank-widths of water if \(\sigma_{\text{red}} = 2\) per tank-width, and say how you'd use it (and FLIP particles) to colour the water.`,
      points: [
        'Light loses a fixed fraction per distance travelled: dI/dx = −σI, the same exponential-decay DE as AB unit 7',
        'Solution: I = I₀ e^(−σx)',
        'Red: e^(−2·0.5) = e^(−1) ≈ 0.37, so about 37% of red survives',
        'Water absorbs red more than green and blue (larger σ for red), so long paths leave blue-green light',
        'Per pixel: measure the distance the refracted ray travels in water (to the floor or far wall), and multiply each colour channel by e^(−σ_c·d)',
        'Foam/spray: FLIP particles that are fast, isolated, or near the surface can be drawn white on top, which adds splash cheaply',
      ],
      related: ['r-absorb', 'calc-diffeq', 'r-reflect', 'part-flip'],
    }],
    body: R`
<p>As light travels through water, each centimetre absorbs the same <i>fraction</i> of what's left. That's a rate proportional to the amount, the AB unit 7 differential equation:
$$\frac{dI}{dx} = -\sigma I \quad\Rightarrow\quad I = I_0\,e^{-\sigma x}$$
This is the <b>Beer–Lambert law</b>. \(\sigma\) is the absorption coefficient. Water's \(\sigma\) is biggest for red, so over long paths red fades first and what's left is <b>blue-green</b>. Use a separate \(\sigma\) for each colour channel:
$$\text{colour}_c = \text{background}_c \cdot e^{-\sigma_c d}$$
where \(d\) is how far the refracted ray travels through water before reaching the floor or wall.</p>
<p>In a tank a few centimetres wide, real water barely absorbs anything. Pick \(\sigma\) for the look you want, per tank-width rather than per metre. This is the same kind of choice as picking a gravity scale in <a href="#imu-forces">Tilt and spin: forces in the device&#39;s frame</a>.</p>
<p><b>Why this beats a flat blue:</b> shallow water at the edges stays clear, the deep middle goes rich, and both change live as the water sloshes. With a heightfield, \(d\) is roughly the water height above the floor at that pixel, so it's nearly free.</p>
<p><b>Foam and spray.</b> Your FLIP sim already knows which particles are flying through the air or moving fast. Draw those as small white dots over the rendered surface. It's a cheap way to make splashes visible.</p>`,
    links: [
      { label: 'Wikipedia: Beer–Lambert law', url: 'https://en.wikipedia.org/wiki/Beer%E2%80%93Lambert_law' },
      { label: 'Sebastian Lague: Coding Adventure: Rendering Fluids (video)', url: 'https://www.youtube.com/watch?v=kOkfC5fLfgE', note: 'Uses exactly this per-channel absorption, plus foam' },
      { label: 'Khan Academy: Exponential models with differential equations', url: 'https://www.khanacademy.org/math/ap-calculus-ab/ab-differential-equations-new', note: 'AB unit 7: the dy/dt = ky model' },
    ],
    quiz: [
      { q: R`Solve \(dI/dx = -\sigma I\) with \(I(0) = I_0\). Which is right?`, choices: [R`\(I = I_0 e^{-\sigma x}\)`, R`\(I = I_0 - \sigma x\)`, R`\(I = I_0 / (\sigma x)\)`, R`\(I = I_0 e^{\sigma x}\)`], answer: 0 },
      { q: R`Fraction of red light left after \(d = 0.5\) with \(\sigma = 2\) (to 2 decimals)?`, numeric: 0.37, tol: 0.01, explain: 'e^(−1) ≈ 0.368.' },
      { q: R`Fraction left after \(d = 0.2\) with \(\sigma = 2\) (to 2 decimals)?`, numeric: 0.67, tol: 0.01, explain: 'e^(−0.4) ≈ 0.670. Shallow water stays clear.' },
      { q: 'Deep water looks blue-green because…', choices: ['Red is absorbed fastest, so it fades first over long paths', 'Water reflects the sky only', 'Blue light is heavier', 'The screen is blue'], answer: 0 },
      { q: 'Doubling the path length through water multiplies the surviving fraction by…', choices: ['Itself (it gets squared)', '2', '½', 'Nothing: it stays the same'], answer: 0, explain: 'e^(−2σd) = (e^(−σd))².' },
      { q: 'Which FLIP particles are good candidates to draw as foam?', choices: ['Fast-moving or isolated ones near the surface', 'The ones at the bottom', 'All of them', 'None: foam needs a separate sim'], answer: 0 },
      { q: 'Type the C line for the red channel seen through water: background <code>bg_r</code>, absorption <code>sig_r</code>, distance <code>d</code>, result <code>r</code>.', typed: loose('r = bg_r * expf(-sig_r * d);', 'r = bg_r * expf(-d * sig_r);', 'r = expf(-sig_r * d) * bg_r;'), show: 'r = bg_r * expf(-sig_r * d);', explain: 'Beer–Lambert, one channel at a time.' },
      { q: 'The deep middle of the tank and the shallow edges are the same flat blue. Fix?', choices: [R`Make the colour depend on the depth d, with \(e^{-\sigma_c d}\) per channel`, 'A brighter blue', 'More specular', 'Fewer particles'], answer: 0, explain: 'Then shallow water stays clear and deep water goes rich, live as it sloshes.' },
    ],
  },
  {
    id: 'r-esp', title: 'Fitting a renderer on the ESP32-S3',
    topics: ['A per-frame cycle budget and the render size it allows', 'Rendering small and upscaling to 466×466', 'Heightfield water instead of full 3D marching', 'Pre-baking static images and using lookup tables', 'Pipelining sim and render on the two cores'],
    long: [{
      prompt: R`<b>Word problem.</b> Your water shading costs about 400 CPU cycles per pixel and runs on one 240 MHz core, while the other core runs FLIP. You want 30 fps and only draw pixels inside the round mask. What is the largest square render resolution N×N that fits? Pick a practical N for upscaling to 466×466, check it fits, and list three other tricks that cut the per-pixel cost.`,
      points: [
        'Budget per frame: 240,000,000 / 30 = 8,000,000 cycles; at 400 cycles/pixel that is 20,000 pixels',
        'Only π/4 of the square is drawn: (π/4)·N² ≤ 20,000 → N ≤ √(25,465) ≈ 159.6',
        'Pick N = 155 so the upscale is a clean 3× (466/155 ≈ 3.01): (π/4)·155² ≈ 18,870 pixels × 400 × 30 ≈ 226 M cycles/s, under 240 M',
        'Leave headroom: memory stalls, display DMA and the interrupt load eat cycles too',
        'Heightfield water: one height per column replaces ray marching through a 3D field',
        'Pre-baked container image and environment map: reflections and glass become lookups',
        'Lookup tables for e^(−σd), Fresnel and the specular power; fixed-point maths; render the next frame on one core while the other simulates',
      ],
      related: ['r-esp', 'esp-compute', 'esp-mem', 'disp-screen'],
    }],
    body: R`
<p>Start with the budget. One core at 240 MHz, 30 fps, full 466×466:
$$\frac{240{,}000{,}000}{466^2 \times 30} \approx 37\ \text{cycles per pixel}$$
One square root alone can take a good part of that. Full-resolution ray tracing won't fit, so the renderer has to be designed around the board.</p>
<ul>
<li><b>Render small, upscale.</b> At 116×116 the budget becomes about 595 cycles/pixel. At 155×155, upscale exactly 3×. Water is smooth, so bilinear upscaling looks fine. Draw crisp things (container rim, UI) at full resolution from a stored image.</li>
<li><b>Skip outside the circle</b> (about 21% saved, <a href="#r-camera">Cameras, rays and perspective</a>).</li>
<li><b>Heightfield water.</b> Store one surface height per column (from the FLIP particles). Then a ray only has to find where it crosses a 2D height map, not march a 3D field. Normals come from neighbouring heights.</li>
<li><b>Pre-bake everything that doesn't move.</b> The container, its shading and shadows, and the environment map for reflections are all rendered on your Mac once and stored in flash.</li>
<li><b>Lookup tables</b> for \(e^{-\sigma d}\), Fresnel vs \(\cos\theta\) and \(x^k\) for highlights. Use fixed-point or <code>float</code> (never <code>double</code>, <a href="#esp-compute">Compute: cores, floats, fixed-point, SIMD</a>).</li>
<li><b>Pipeline the two cores.</b> Core 0 simulates frame \(n+1\) while core 1 renders frame \(n\). Send finished strips over DMA as in <a href="#disp-screen">Drawing water on the round AMOLED</a>.</li>
</ul>
<p>Write and debug the renderer on your Mac first (C, or JavaScript like the sidebar demo), with the same resolution and tricks, then port. Count cycles on the board with <code>esp_cpu_get_cycle_count()</code>.</p>`,
    links: [
      { label: 'Wikipedia: Heightmap', url: 'https://en.wikipedia.org/wiki/Heightmap' },
      { label: 'Inigo Quilez: Distance functions', url: 'https://iquilezles.org/articles/distfunctions/', note: 'If you do ray-march: cheap shapes for the tank' },
      { label: 'Sebastian Lague: Coding Adventure: Rendering Fluids (video)', url: 'https://www.youtube.com/watch?v=kOkfC5fLfgE', note: 'Watch for which tricks are GPU-only and which could port' },
    ],
    quiz: [
      { q: 'Cycles per pixel at 466×466, 30 fps, one 240 MHz core (to 1 decimal)?', numeric: 36.8, tol: 0.2, explain: '240e6 / (217,156 × 30) ≈ 36.8.' },
      { q: 'Cycles per pixel at 116×116, same budget (nearest whole number)?', numeric: 595, tol: 2, explain: '240e6 / (13,456 × 30) ≈ 595.' },
      { q: 'Halving the render resolution in each direction multiplies the per-pixel budget by…', numeric: 4, tol: 0 },
      { q: 'What does a heightfield replace?', choices: ['Ray marching through a 3D density field', 'The FLIP simulation', 'The display driver', 'Gamma correction'], answer: 0 },
      { q: 'Which of these should be pre-baked, not rendered each frame?', choices: ['The container and its reflections/shadows', 'The water surface', 'The highlight position', 'Foam particles'], answer: 0, explain: 'Only things that move relative to the camera need live rendering.' },
      { q: 'Good split of work across the two cores?', choices: ['One simulates the next frame while the other renders the current one', 'Both render the same pixels', 'One core idles to save power', 'Split red and green channels'], answer: 0 },
      { q: 'Render at 155×155, 240 MHz, 30 fps, one core: cycles per pixel, to the nearest whole number?', numeric: 333, tol: 1, explain: '240,000,000 / (155² × 30) ≈ 333.' },
      { q: R`Calling expf() for \(e^{-\sigma d}\) on every pixel eats your budget. Fix?`, choices: ['A lookup table indexed by depth, filled once at start-up', 'Call it in double precision', 'Call it twice and average', 'Skip the gamma step'], answer: 0, explain: 'A table read costs a few cycles; expf costs many.' },
      { q: 'Type the C line that reads the CPU cycle counter into <code>t0</code>.', typed: [/^((uint32_t|esp_cpu_cycle_count_t) )?t0 ?= ?esp_cpu_get_cycle_count\( ?\) ?;?$/], show: 'uint32_t t0 = esp_cpu_get_cycle_count();', explain: 'Read again after the work; the difference is the cycles used.' },
    ],
  }],
},
{
  id: 'tools', title: 'Tools: git, ESP-IDF, C, IMU',
  lessons: [
  {
    id: 'tool-git', title: 'Git, GitHub and a repo that can be graded',
    topics: ['Commits, pushes and what GitHub stores', 'The course folder layout', 'What .gitignore leaves out and why', 'Tagging milestones (git tag m2 && git push --tags)', 'What the grader can and can\'t see, so the README carries your measurements'],
    long: [{
      prompt: R`Describe the repo you'll submit for Project 1: its folder layout, what goes in the README, what you leave out with <code>.gitignore</code>, and the exact git commands to finish milestone 2 and mark it. Explain what the grader can and can't see.`,
      points: [
        'Layout: components/sim/ (portable fluid code), desktop/ (Mac program), main/ (ESP-IDF app_main), test/ (tests), top-level CMakeLists.txt and README.md',
        'README: what works, how to build and run (desktop and board), measured numbers (fps, particle count, test results) and a video or GIF link',
        '.gitignore build/, managed_components/, sdkconfig.old and desktop binaries/frames: generated files make the repo huge and hide your code',
        'git add -A; git commit -m "..."; git push; then git tag m2 and git push --tags',
        'The repo must be public so the app can fetch it without a login',
        'The grader reads code, tests and README text; it cannot run anything or see your board, so put measurements and test output in the README',
      ],
      related: ['tool-git', 'tool-c', 'tool-idf'],
    }],
    body: R`
<p><b>Git</b> saves snapshots of your project called <b>commits</b>. If you break something, you can see exactly what changed and go back. <b>GitHub</b> hosts a copy online, and this app grades your project from that copy.</p>
<p>The everyday loop:</p>
<pre><code>git init                        # once, in the project folder
git add -A                      # stage every change
git commit -m "Add Euler step"  # save a snapshot with a message
git push                        # upload to GitHub</code></pre>
<p>To connect a new folder to GitHub: create an empty <b>public</b> repo on github.com, then <code>git remote add origin https://github.com/YOU/water-tank.git</code> and <code>git push -u origin main</code>. The repo must be public: the app downloads it without logging in.</p>
<p><b>Layout for this course</b> (the milestone specs assume it):</p>
<pre><code>README.md
CMakeLists.txt          ESP-IDF project file
main/                   app_main(): display, IMU, timing
components/sim/         fluid.c, fluid.h: the simulation, no ESP or Mac headers
desktop/                main.c + Makefile: runs the same sim on your Mac
test/                   test_sim.c: checks that print PASS/FAIL</code></pre>
<p>ESP-IDF finds anything in <code>components/</code> automatically, and the desktop Makefile compiles the same <code>components/sim/fluid.c</code>. One copy of the sim, two places it runs.</p>
<p><b>.gitignore</b> the generated stuff: <code>build/</code>, <code>managed_components/</code>, <code>sdkconfig.old</code>, desktop binaries and frame images. Commit <code>sdkconfig.defaults</code> (your settings) instead of relying on someone rebuilding <code>sdkconfig</code> by hand.</p>
<p><b>Milestones are tags.</b> When a milestone works: commit, push, then <code>git tag m2 &amp;&amp; git push --tags</code>. You can paste a link to the tag (<code>…/tree/m2</code>) for grading, and keep working on <code>main</code>.</p>
<p><b>How grading works.</b> The app downloads your text files (code, CMake files, README; not <code>build/</code> or binaries), then sends them to Claude with the milestone's rubric. <b>Claude can't run your code or see your board.</b> So the README must say what you measured: fps, particle count, test output, and a link to a short video. The grade is tied to the exact commit it read.</p>`,
    links: [
      { label: 'Pro Git: About version control', url: 'https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control', note: 'What git is, from the official book' },
      { label: 'Pro Git: Tagging', url: 'https://git-scm.com/book/en/v2/Git-Basics-Tagging' },
      { label: 'GitHub Docs: Quickstart for repositories', url: 'https://docs.github.com/en/repositories/creating-and-managing-repositories/quickstart-for-repositories' },
      { label: 'GitHub Docs: Hello World', url: 'https://docs.github.com/en/get-started/start-your-journey/hello-world', note: 'Branches, commits and pull requests in the browser' },
    ],
    quiz: [
      { q: 'What does <code>git commit</code> do?', choices: ['Saves a snapshot of the staged changes in your local history', 'Uploads to GitHub', 'Deletes old files', 'Builds the firmware'], answer: 0, explain: '<code>git push</code> is what uploads.' },
      { q: 'Why put <code>build/</code> in <code>.gitignore</code>?', choices: ['It is generated by the build, huge, and can be recreated', 'Git cannot store binary files', 'The grader needs it hidden for security', 'ESP-IDF deletes it otherwise'], answer: 0 },
      { q: 'Which command marks the current commit as milestone 3?', choices: ['git tag m3', 'git commit m3', 'git push m3', 'git branch -d m3'], answer: 0, explain: 'Then <code>git push --tags</code> to upload the tag.' },
      { q: 'Why must the repo be public for this app?', choices: ['The app downloads it from GitHub without logging in', 'GitHub forbids private C code', 'Claude only reads public websites', 'Tags only work on public repos'], answer: 0 },
      { q: 'The grader can…', choices: ['Read your code, tests and README', 'Flash your board and watch it', 'Run your desktop program', 'See your serial monitor'], answer: 0, explain: 'So write measured results and a video link in the README.' },
      { q: 'Where does the simulation code live so both the Mac and the ESP32 build it?', choices: ['components/sim/', 'main/', 'build/', 'desktop/ only'], answer: 0 },
      { q: 'You\'ve finished a milestone. Type the command that stages every change.', typed: [/^git add (-A|\.|--all)$/], show: 'git add -A', explain: '<code>git add .</code> also works from the top folder.' },
      { q: 'Type the command that commits with a short message (any message in quotes).', typed: [/^git commit -m (".+"|'.+')$/], show: 'git commit -m "M2: divergence test passes"', explain: 'Say what changed and why, in one line.' },
      { q: 'Type the command(s) that tag the current commit as m2 and upload the tag.', typed: [/^git tag m2 ?(&&|;) ?git push( origin)? (--tags|m2)$/], show: 'git tag m2 && git push --tags', explain: 'Tags aren\'t uploaded by a plain git push.' },
      { q: 'Put the end-of-session routine in order:', order: ['Run your tests and update the README numbers', 'git add -A', 'git commit -m "…"', 'git push'], explain: 'Stage, snapshot, upload. The README numbers must be in the commit the grader reads.' },
      { q: 'After <code>git add -A</code>, <code>git status</code> shows 3000 files from <code>build/</code> staged. What do you do?', choices: ['Add build/ to .gitignore, then run git rm -r --cached build', 'Commit them anyway', 'Delete the repo and start again', 'Push quickly'], answer: 0, explain: '<code>--cached</code> unstages them without deleting your local files.' },
    ],
  },
  {
    id: 'tool-idf', title: 'ESP-IDF: build, flash, monitor',
    topics: ['Installing ESP-IDF and proving the tools with an unchanged demo', 'set-target, build, flash and monitor', 'menuconfig settings: PSRAM, flash size, CPU speed, sdkconfig.defaults', 'app_main, components and the build system', 'Timing with esp_timer and keeping the watchdog fed'],
    long: [{
      prompt: R`Starting from a Mac with nothing installed, list the steps to get your own program printing a frame rate from the ESP32-S3 board. Include how you install the tools, which demo you run first and why, the <code>idf.py</code> commands, the settings to check in menuconfig, and how you'd measure fps.`,
      points: [
        'Install VS Code + the Espressif ESP-IDF extension (or the command-line installer) and pick an IDF 5.x version close to what the Waveshare demos were made with (5.3.1)',
        'Download Waveshare\'s demo package and build/flash an unchanged demo first (e.g. 03_I2C_QMI8658 or 07_LVGL_Test) to prove the tools, cable and board work before changing anything',
        'idf.py set-target esp32s3, then idf.py build, then idf.py -p PORT flash monitor (Ctrl+] exits the monitor)',
        'menuconfig: enable PSRAM, check flash size and CPU frequency 240 MHz; save the choices in sdkconfig.defaults',
        'Code starts in app_main(); print with printf or ESP_LOGI',
        'Measure: esp_timer_get_time() returns microseconds; count frames per second or average frame time; yield with vTaskDelay so the task watchdog does not fire',
      ],
      related: ['tool-idf', 'esp-compute', 'esp-mem', 'disp-screen'],
    }],
    body: R`
<p><b>ESP-IDF</b> is Espressif's official toolkit for the ESP32: compiler, build system and drivers. You write C, it builds firmware, and it flashes the board over USB.</p>
<p><b>Install.</b> The easiest route on a Mac is VS Code with the <b>ESP-IDF extension</b>; its setup wizard downloads everything. Waveshare's guide uses this too. Pick an IDF 5.x release: their demos were created with 5.3.1, so 5.3.x is the safe choice. (The command-line route works too: clone <code>esp-idf</code>, run <code>./install.sh esp32s3</code>, then <code>. ./export.sh</code> in each new terminal.)</p>
<p><b>Run a demo before writing anything.</b> Download Waveshare's demo package and build one demo unchanged, e.g. <code>03_I2C_QMI8658</code> (prints IMU readings) or <code>07_LVGL_Test</code> (draws on the screen). If that works, your tools, USB cable and board are fine, so any later problem is in your code.</p>
<p><b>The commands</b> (from the project folder):</p>
<pre><code>idf.py set-target esp32s3   # once per project
idf.py menuconfig           # settings (text menu)
idf.py build
idf.py -p /dev/cu.usbmodem1101 flash monitor   # your port name will differ
# Ctrl+] leaves the monitor</code></pre>
<p><b>Settings to check</b> in menuconfig: PSRAM enabled (Component config → ESP PSRAM), the right flash size, and CPU frequency 240 MHz. Put the lines you changed in <code>sdkconfig.defaults</code> and commit that file.</p>
<p><b>Your program</b> starts in <code>void app_main(void)</code>. <code>printf</code> and <code>ESP_LOGI(TAG, ...)</code> print to the monitor. Each folder of code is a <b>component</b> with a small <code>CMakeLists.txt</code>:</p>
<pre><code>idf_component_register(SRCS "fluid.c" INCLUDE_DIRS ".")</code></pre>
<p><b>Timing.</b> <code>esp_timer_get_time()</code> returns microseconds since boot. Read it before and after a frame to get frame time; print the average every second. Numbers in your README should come from this.</p>
<p><b>Watchdog.</b> If one task loops forever without pausing, the <i>task watchdog</i> resets the board ("Task watchdog got triggered"). Call <code>vTaskDelay(1)</code> once per frame so other tasks get a turn.</p>`,
    links: [
      { label: 'ESP-IDF Get Started (ESP32-S3)', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/get-started/index.html' },
      { label: 'ESP-IDF VS Code extension docs', url: 'https://docs.espressif.com/projects/vscode-esp-idf-extension/en/latest/' },
      { label: 'ESP-IDF: idf.py', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-guides/tools/idf-py.html', note: 'build, flash, monitor, menuconfig' },
      { label: 'ESP-IDF: Build system and components', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-guides/build-system.html' },
      { label: 'ESP-IDF: esp_timer', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/system/esp_timer.html', note: 'esp_timer_get_time() for measuring fps' },
      { label: 'Waveshare demo package (ZIP)', url: 'https://files.waveshare.com/wiki/ESP32-S3-Touch-AMOLED-1.43/ESP32-S3-AMOLED-1.43-Demo-V3.zip', note: 'ESP-IDF and Arduino demos for this board' },
    ],
    quiz: [
      { q: 'Which command tells ESP-IDF which chip you\'re building for?', choices: ['idf.py set-target esp32s3', 'idf.py flash', 'idf.py monitor', 'git init'], answer: 0 },
      { q: 'How do you leave <code>idf.py monitor</code>?', choices: ['Ctrl+]', 'Ctrl+C twice', 'Type exit', 'Unplug the board'], answer: 0 },
      { q: 'Where does your ESP-IDF program start?', choices: ['app_main()', 'main()', 'setup()', 'loop()'], answer: 0, explain: '<code>setup()</code>/<code>loop()</code> are Arduino.' },
      { q: 'Why build an unchanged Waveshare demo first?', choices: ['To prove tools, cable and board work before your code is involved', 'Demos unlock the flash', 'It is required by GitHub', 'It erases PSRAM'], answer: 0 },
      { q: R`<code>esp_timer_get_time()</code> returns 1,250,000 at the start of a frame and 1,275,000 at the end. Frame time in milliseconds?`, numeric: 25, tol: 0, explain: '25,000 µs = 25 ms, i.e. 40 fps.' },
      { q: '"Task watchdog got triggered" usually means…', choices: ['A task looped without ever pausing, starving other tasks', 'The IMU is unplugged', 'PSRAM is full', 'The display is too bright'], answer: 0, explain: 'Add <code>vTaskDelay(1)</code> per frame.' },
      { q: 'Which file should you commit to save your menuconfig choices?', choices: ['sdkconfig.defaults', 'build/config', 'sdkconfig.old', 'Nothing: settings are global'], answer: 0 },
      { q: 'Type the command that sets the chip, once per project.', typed: [/^idf\.py set-target esp32s3$/], show: 'idf.py set-target esp32s3' },
      { q: 'Type the command that flashes and opens the monitor in one go, on port <code>/dev/cu.usbmodem1101</code>.', typed: [/^idf\.py (-p \/dev\/cu\.usbmodem1101 (build )?flash monitor|(build )?flash monitor -p \/dev\/cu\.usbmodem1101)$/], show: 'idf.py -p /dev/cu.usbmodem1101 flash monitor', explain: 'flash builds first if anything changed. Ctrl+] leaves the monitor.' },
      { q: 'Put the steps for a new project in order:', order: ['idf.py set-target esp32s3', 'idf.py menuconfig (PSRAM on, 240 MHz)', 'idf.py build', 'idf.py -p PORT flash monitor'], explain: 'Target first: it resets the configuration.' },
      { q: 'Flashing fails with "Failed to connect". First fix to try?', choices: ['Check the cable and port name, then hold BOOT while pressing RESET to enter download mode', 'Reinstall macOS', 'Change the FLIP ratio', 'Edit sdkconfig.defaults'], answer: 0, explain: 'Charge-only cables and a busy port cause most connection failures.' },
    ],
  },
  {
    id: 'c-from-cpp', title: 'C for C++ programmers: what\'s missing',
    topics: ['What C lacks: classes, methods, references, overloading, templates, namespaces, new/delete, the STL', 'Replacing a class with a typedef struct and functions that take a pointer to it', 'Name prefixes (sim_, parts_) instead of namespaces and overloading', 'bool from <stdbool.h> and designated initialisers', 'Why malloc needs no cast in C but does in C++'],
    body: R`
<p>You already know most of C: it is roughly the part of C++ without classes, templates and the standard library. The sim is written in C because ESP-IDF's examples and the component code are C, and plain C makes it obvious where every byte lives. This lesson is the list of things you'll reach for and not find.</p>
<p><b>No classes or methods.</b> Data goes in a <code>struct</code>; behaviour goes in plain functions that take a pointer to it as their first argument. That pointer is your <code>this</code>.</p>
<pre><code>// C++                                  // C
class Sim {                             typedef struct { float *u, *v; int n; } sim_t;
public:                                 void sim_init(sim_t *s, int n);
  Sim(int n);                           void sim_step(sim_t *s, float dt);
  void step(float dt);                  void sim_free(sim_t *s);
};                                      sim_t s; sim_init(&s, 64); sim_step(&s, 0.01f);</code></pre>
<p>Without <code>typedef</code> you would have to write <code>struct sim</code> everywhere; the typedef gives it a one-word name. There are no constructors or destructors: you call <code>sim_init</code> and <code>sim_free</code> yourself.</p>
<p><b>No references.</b> <code>float &amp;x</code> doesn't exist. To let a function change a value, pass its address: <code>void f(float *x)</code>, called as <code>f(&amp;x)</code> (next lesson).</p>
<p><b>No overloading, templates or namespaces.</b> Every function needs a unique name, so use a prefix per module: <code>sim_step</code>, <code>parts_integrate</code>, <code>imu_read</code>. The maths library does the same: <code>sqrtf</code> is the float version and <code>sqrt</code> the double one.</p>
<p><b>No <code>new</code>, <code>delete</code>, <code>std::vector</code> or <code>std::string</code>.</b> Memory comes from <code>malloc</code> and goes back with <code>free</code> (two lessons on). Arrays have a fixed size or you carry the length yourself.</p>
<p><b>Small things that do exist:</b> <code>bool</code>, <code>true</code> and <code>false</code> after <code>#include &lt;stdbool.h&gt;</code>; <code>//</code> comments; declaring variables anywhere, including <code>for (int i = 0; …)</code>; designated initialisers, which C++ only got partly in C++20:</p>
<pre><code>forces_t f = { .gx = 0.0f, .gy = 9.81f, .w = 0.0f };   // unnamed fields become 0</code></pre>
<p><b>One C-only freedom:</b> <code>void *</code> converts to any pointer type without a cast, so <code>float *u = malloc(n * sizeof *u);</code> is normal C. C++ would need a cast.</p>`,
    links: [
      { label: 'cppreference: C language reference', url: 'https://en.cppreference.com/w/c/language', note: 'the same site you use for C++, C section' },
      { label: 'Wikipedia: Compatibility of C and C++', url: 'https://en.wikipedia.org/wiki/Compatibility_of_C_and_C%2B%2B', note: 'the exact differences, with examples' },
      { label: 'Beej\'s Guide to C Programming', url: 'https://beej.us/guide/bgc/', note: 'free, friendly, complete' },
    ],
    quiz: [
      { q: 'Type the C declaration of <code>sim_step</code>: returns nothing, takes a pointer <code>s</code> to <code>sim_t</code> and a float <code>dt</code>.', typed: loose('void sim_step(sim_t *s, float dt);'), show: 'void sim_step(sim_t *s, float dt);', explain: 'The struct pointer plays the role of this.' },
      { q: 'Spot the C++ habit that won\'t compile in C:<pre><code>sim_t s;\nsim_init(&s, 64);\ns.step(0.01f);</code></pre>', choices: ['Structs have no methods: call sim_step(&s, 0.01f)', 'sim_init needs a reference, not &s', '0.01f is C++ only', 'Nothing'], answer: 0 },
      { q: 'Which line is valid C but an error in C++?', choices: ['float *u = malloc(64 * sizeof *u);', 'float *u = (float *)malloc(64 * sizeof *u);', 'int n = 64;', 'for (int i = 0; i < n; i++) {}'], answer: 0, explain: 'C converts void * implicitly; C++ needs the cast.' },
      { q: 'Put the conversion of a small C++ class to C in order:', order: ['Move the data members into a typedef struct', 'Turn each method into a function taking a pointer to the struct first', 'Give every function the module prefix', 'Replace the constructor and destructor with _init and _free functions', 'Replace member calls obj.f(x) with prefix_f(&obj, x)'], explain: 'Data first, then behaviour, then names, then lifetime, then call sites.' },
      { q: 'You need both a float and a double square root. In C you call…', choices: ['sqrtf for float and sqrt for double', 'sqrt for both: C overloads it', 'std::sqrt', 'pow(x, 0.5) always'], answer: 0, explain: 'No overloading, so the type is in the name. sqrt on a float silently uses slow double maths.' },
    ],
    long: [{
      code: true,
      prompt: 'Convert this C++ class to C: <pre><code>class Particles {\n  std::vector&lt;float&gt; x, y, vx, vy;\npublic:\n  Particles(int n);\n  void step(float gx, float gy, float dt);\n};</code></pre> Write the struct, parts_init, parts_step and parts_free. Then explain what replaced the constructor, the destructor, std::vector and the implicit this.',
      points: [
        'typedef struct { float *x, *y, *vx, *vy; int n; } parts_t;',
        'parts_init(parts_t *p, int n) allocates the four arrays with malloc, checks for NULL and sets n',
        'parts_step(parts_t *p, float gx, float gy, float dt) loops i < p->n with p->vx[i] += gx * dt etc.',
        'parts_free frees each array; the caller must call it (no destructor)',
        'std::vector became a pointer plus a count; the struct pointer replaces this; the prefix replaces the class scope',
      ],
      related: ['c-from-cpp', 'c-memory', 'tool-c'],
    }],
  },
  {
    id: 'c-pointers', title: 'Pointers, arrays and out-parameters',
    topics: ['Arrays decay to pointers when passed, so functions need the length', 'sizeof on an array versus on a pointer', 'Out-parameters (float *out) in place of references', 'const pointers for read-only inputs', 'Pointer arithmetic, -> on struct pointers, and what restrict promises'],
    body: R`
<p>In C++ you could hide pointers behind references, <code>std::vector</code> and iterators. In C they're everywhere, so it's worth being exact about them.</p>
<p><b>Arrays decay.</b> Pass an array to a function and the function receives only a pointer to its first element. The size is gone:</p>
<pre><code>float u[64];
printf("%zu\n", sizeof u);           // 256: the whole array (64 × 4 bytes)
void clear(float a[]) {              // a is really float *a
  memset(a, 0, sizeof a);            // BUG: sizeof a is 8 (a pointer on your Mac):
}                                    //      only 2 floats are cleared
void clear_n(float *a, int n) { memset(a, 0, n * sizeof *a); }   // pass the length</code></pre>
<p><b>Out-parameters replace references.</b> To return two values, pass addresses:</p>
<pre><code>// C++: void minmax(const std::vector&lt;float&gt;&amp; a, float&amp; lo, float&amp; hi);
void minmax(const float *a, int n, float *lo, float *hi);
float lo, hi;
minmax(u, 64, &amp;lo, &amp;hi);</code></pre>
<p><b><code>const float *a</code></b> means "I won't write through this pointer": use it for every input array, like <code>const std::vector&amp;</code>. <code>float *const a</code> is the rarely useful opposite (the pointer itself can't change).</p>
<p><b>Struct pointers</b> use <code>-&gt;</code> just as in C++: <code>s-&gt;u[IX(i,j)]</code> is <code>(*s).u[IX(i,j)]</code>.</p>
<p><b>Pointer arithmetic</b> counts in elements, not bytes: <code>a + 3</code> is <code>&amp;a[3]</code>. A row of the grid starts at <code>u + IX(0, j)</code>.</p>
<p><b><code>restrict</code></b> (<code>float *restrict out</code>) promises the compiler that no other pointer touches the same memory, which lets it vectorise loops. Only use it when it's true: <code>advect(d, d0, …)</code> with <code>d == d0</code> would break the promise.</p>`,
    links: [
      { label: 'Beej\'s Guide: Pointers', url: 'https://beej.us/guide/bgc/html/split/pointers.html' },
      { label: 'Beej\'s Guide: Arrays and pointers', url: 'https://beej.us/guide/bgc/html/split/pointers2.html' },
      { label: 'cppreference: restrict (C)', url: 'https://en.cppreference.com/w/c/language/restrict' },
    ],
    quiz: [
      { q: 'Type the C call to <code>minmax</code> on array <code>u</code> of length <code>n</code>, storing the results in floats <code>lo</code> and <code>hi</code>.', typed: loose('minmax(u, n, &lo, &hi);'), show: 'minmax(u, n, &lo, &hi);', explain: 'Pass addresses so the function can write the results.' },
      { q: '<code>float a[64];</code> What is <code>sizeof a</code> in bytes?', numeric: 256, tol: 0 },
      { q: 'Inside <code>void f(float a[])</code> on your 64-bit Mac, what is <code>sizeof a</code>?', numeric: 8, tol: 0, explain: 'a is a pointer there: 8 bytes on a 64-bit Mac, 4 on the ESP32.' },
      { q: 'Spot the bug:<pre><code>void scale(float *a, float k) {\n  for (int i = 0; i < sizeof a / sizeof a[0]; i++) a[i] *= k;\n}</code></pre>', choices: ['sizeof a is the pointer size, so the loop covers 2 elements: pass the length n', 'k should be a pointer', 'a[i] *= k is C++ only', 'Nothing'], answer: 0 },
      { q: 'Which signature tells the reader (and compiler) that <code>u</code> is only read?', choices: ['void divergence(const float *u, const float *v, float *div, float h);', 'void divergence(float *u, float *v, float *div, float h);', 'void divergence(float u, float v, float div, float h);', 'void divergence(float &u, float &v, float &div, float h);'], answer: 0, explain: 'const on inputs, plain pointer on the output. References don\'t exist in C.' },
    ],
    long: [{
      code: true,
      prompt: 'Write <code>void minmax(const float *a, int n, float *lo, float *hi)</code> and a call to it on the sim\'s <code>dens</code> array of (N+2)² floats. Then explain why the length has to be passed in, and why the outputs are pointers.',
      points: [
        'Start lo = hi = a[0] (guard n > 0), loop i = 1 … n−1, update *lo and *hi',
        'Write results through the pointers with *lo = …, *hi = …',
        'Call: float lo, hi; minmax(dens, (N + 2) * (N + 2), &lo, &hi);',
        'The array decays to a pointer, so sizeof inside the function is the pointer size and the length is lost',
        'C has no references; passing addresses lets the function write to the caller\'s variables',
      ],
      related: ['c-pointers', 'c-from-cpp', 'disc-fd'],
    }],
  },
  {
    id: 'c-memory', title: 'Memory without RAII',
    topics: ['malloc, calloc and free, and always checking for NULL', 'Deciding who owns each allocation and who frees it', 'Cleaning up with a single exit (goto cleanup) instead of destructors', 'Why big arrays must not go on the stack, especially in ESP32 tasks', 'static arrays and heap_caps_malloc on the board'],
    body: R`
<p>In C++ a <code>std::vector</code> frees itself when it goes out of scope (RAII). C has no destructors: every <code>malloc</code> needs a matching <code>free</code>, written by you.</p>
<pre><code>float *u = malloc(n * sizeof *u);     // uninitialised memory
float *v = calloc(n, sizeof *v);      // zero-filled
if (!u || !v) { free(u); free(v); return -1; }   // free(NULL) is allowed and does nothing
…
free(u); free(v);
u = v = NULL;                         // so a second free or a late use fails loudly</code></pre>
<p><code>sizeof *u</code> means "the size of what u points to", so the line stays right if you change the type.</p>
<p><b>Always check for NULL.</b> On the Mac malloc almost never fails. On the ESP32 it fails often (512 KB of internal RAM shared with everything), and using a NULL pointer crashes with a "LoadProhibited" panic.</p>
<p><b>Ownership.</b> Decide which function owns each block and frees it. The course pattern: <code>main.c</code> allocates the sim's arrays and hands them to <code>sim_t</code>; the sim never allocates or frees. One owner, one place to look.</p>
<p><b>Cleanup without destructors</b>: one exit at the bottom with labels, so every early failure frees what came before it.</p>
<pre><code>int sim_create(sim_t *s) {
  s-&gt;u = malloc(SZ * sizeof *s-&gt;u);   if (!s-&gt;u) goto fail;
  s-&gt;v = malloc(SZ * sizeof *s-&gt;v);   if (!s-&gt;v) goto fail;
  return 0;
fail:
  free(s-&gt;u); free(s-&gt;v); s-&gt;u = s-&gt;v = NULL;   // (set both to NULL before the first malloc)
  return -1;
}</code></pre>
<p><b>Not on the stack.</b> <code>float u[66*66];</code> inside a function is 17 KB on the stack. On the Mac that's fine (8 MB stack); in an ESP32 task with an 8 KB stack it overflows and resets the board. Use <code>static float u[66*66];</code> (lives for the whole program, outside the stack) or the heap.</p>
<p><b>On the board</b> use <code>heap_caps_malloc(size, MALLOC_CAP_INTERNAL)</code>, <code>MALLOC_CAP_SPIRAM</code> or <code>MALLOC_CAP_DMA</code> to choose the RAM, and <code>heap_caps_free</code> or <code>free</code> to release it (<a href="#esp-mem">Memory</a>).</p>
<p><b>Never return a pointer to a local array</b>: it disappears when the function returns.</p>`,
    links: [
      { label: 'Beej\'s Guide: Manual memory allocation', url: 'https://beej.us/guide/bgc/html/split/manual-memory-allocation.html' },
      { label: 'ESP-IDF: Heap memory allocation', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/system/mem_alloc.html' },
    ],
    quiz: [
      { q: 'Type the C line that allocates <code>n</code> floats for a new pointer <code>u</code>, using <code>sizeof</code>.', typed: [/^(float ?\* ?)?u ?= ?(\( ?float ?\* ?\) ?)?malloc\( ?(n ?\* ?sizeof ?(\( ?(float|\* ?u) ?\)|\* ?u)|sizeof ?(\( ?(float|\* ?u) ?\)|\* ?u) ?\* ?n) ?\) ?;?$/], show: 'float *u = malloc(n * sizeof *u);', explain: 'sizeof *u follows the pointer\'s type, so it stays right if the type changes.' },
      { q: 'Put an allocation\'s life in order:', order: ['Allocate with malloc or calloc', 'Check the pointer is not NULL', 'Use the memory', 'free it exactly once', 'Set the pointer to NULL'], explain: 'Setting it to NULL turns a later use or double free into an obvious crash.' },
      { q: 'Spot the bug:<pre><code>float *make_grid(void) {\n  float g[66 * 66] = {0};\n  return g;\n}</code></pre>', choices: ['g lives on the stack and is gone after the return: allocate it, or make it static', 'The initialiser should be {}', 'void must be removed', 'Nothing'], answer: 0 },
      { q: 'An ESP32 task has an 8 KB stack. How many KB does <code>float u[66*66];</code> need as a local variable (1 decimal)?', numeric: 17, tol: 0.1, explain: '66 × 66 × 4 = 17,424 B ≈ 17.0 KB: more than twice the stack.' },
      { q: 'Which call gives you zero-filled memory?', choices: ['calloc(n, sizeof(float))', 'malloc(n * sizeof(float))', 'free(n)', 'realloc(NULL, 0)'], answer: 0 },
    ],
    long: [{
      code: true,
      prompt: 'Write <code>int sim_create(sim_t *s)</code> that allocates six (N+2)² float arrays and cleans up correctly if any allocation fails, plus <code>void sim_destroy(sim_t *s)</code>. Then explain what RAII did for you in C++ and how this code replaces it.',
      points: [
        'Set every pointer to NULL first, then malloc each array with sizeof *ptr',
        'On any NULL: goto a single cleanup label that frees all six (free(NULL) is safe) and returns an error',
        'sim_destroy frees all six and sets them to NULL',
        'In C++ vector destructors freed memory automatically on scope exit or exceptions',
        'In C the single exit path and the explicit destroy call do that job; the caller must remember to call it',
      ],
      related: ['c-memory', 'c-from-cpp', 'esp-mem'],
    }],
  },
  {
    id: 'c-build-debug', title: 'Headers, macros and finding C bugs',
    topics: ['Splitting code into .h declarations and .c definitions, with include guards', 'static for file-local functions and extern for shared globals', 'Macros versus static inline functions', 'printf format specifiers, integer division and the f suffix', 'Catching undefined behaviour with -Wall -Wextra, sanitizers and assert'],
    body: R`
<p><b>Headers.</b> As in C++, a <code>.h</code> file declares and a <code>.c</code> file defines. Guard every header so a double include is harmless:</p>
<pre><code>// fluid.h
#ifndef FLUID_H
#define FLUID_H
#define N 64
#define IX(i, j) ((i) + (N + 2) * (j))
typedef struct { float *u, *v, *dens; } sim_t;
void sim_step(sim_t *s, float dt);
#endif</code></pre>
<p><code>#pragma once</code> also works with every compiler you'll use. <code>static</code> on a function in a <code>.c</code> file makes it private to that file (like an anonymous namespace). A global shared between files is declared <code>extern float g_dt;</code> in the header and defined once in one <code>.c</code>.</p>
<p><b>Macros are text substitution.</b> Put brackets around every parameter and the whole body, or <code>IX(i+1, j)</code> expands wrongly. For anything bigger than an index, prefer <code>static inline</code> functions in the header: they are type-checked and just as fast.</p>
<p><b>Traps that bite C++ programmers too, but harder here:</b></p>
<ul>
<li><code>1 / 2</code> is 0 (integer division). Write <code>0.5f</code> or <code>1.0f / 2</code>.</li>
<li><code>0.5</code> is a double: <code>x * 0.5</code> promotes x and runs slow double maths on the ESP32. Use <code>0.5f</code>.</li>
<li><code>printf</code> has no type safety: <code>%d</code> for int, <code>%f</code> for float or double, <code>%zu</code> for <code>size_t</code>, <code>%p</code> for pointers. A wrong specifier prints garbage.</li>
<li>Uninitialised local variables hold whatever was there before.</li>
</ul>
<p><b>Let the tools find bugs.</b> On the Mac:</p>
<pre><code>cc -std=c11 -Wall -Wextra -g -fsanitize=address,undefined -o sim_dbg desktop/main.c components/sim/fluid.c -lm</code></pre>
<p>AddressSanitizer stops at the first out-of-bounds read or write with the file and line; UndefinedBehaviorSanitizer catches signed overflow and bad shifts. <code>#include &lt;assert.h&gt;</code> and <code>assert(i &gt;= 0 &amp;&amp; i &lt;= N + 1);</code> checks your own assumptions in debug builds. Fix every warning: in C most warnings are real bugs.</p>
<p><b>On the board</b> a crash prints a "Guru Meditation" panic with a backtrace; <code>idf.py monitor</code> turns the addresses into file and line numbers.</p>`,
    links: [
      { label: 'Beej\'s Guide: Multifile projects', url: 'https://beej.us/guide/bgc/html/split/multifile-projects.html' },
      { label: 'Clang: AddressSanitizer', url: 'https://clang.llvm.org/docs/AddressSanitizer.html' },
      { label: 'cppreference: printf format specifiers', url: 'https://en.cppreference.com/w/c/io/fprintf' },
      { label: 'ESP-IDF: Fatal errors (Guru Meditation)', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-guides/fatal-errors.html' },
    ],
    quiz: [
      { q: 'Type the <code>printf</code> call that prints the float <code>dt</code> with the format <code>"%f\\n"</code>.', typed: [/^printf\( ?"%f\\n" ?, ?dt ?\) ?;?$/], show: 'printf("%f\\n", dt);', explain: '%f prints a float (it is promoted to double in printf).' },
      { q: 'What does <code>float k = 1 / 2 * 10.0f;</code> set k to?', numeric: 0, tol: 0, explain: '1 / 2 is integer division = 0, so the whole product is 0.' },
      { q: 'Spot the bug:<pre><code>#define IX(i, j) i + (N + 2) * j\nu[IX(i, j + 1)] = 0;</code></pre>', choices: ['Without brackets it expands to i + (N + 2) * j + 1, the wrong cell: bracket every parameter and the body', 'Macros cannot take two arguments', 'N must be a variable', 'Nothing'], answer: 0 },
      { q: 'Put a C build in order:', order: ['The preprocessor pastes in headers and expands macros', 'Each .c file is compiled to an object file', 'The linker joins the object files and libraries such as -lm', 'You run the program'], explain: 'A missing -lm shows up only at the link step, as "undefined symbol sqrtf".' },
      { q: 'Your desktop sim prints nonsense after a few hundred steps but never crashes. Best first step?', choices: ['Rebuild with -fsanitize=address,undefined and -Wall -Wextra and rerun', 'Switch to double', 'Add more printf calls everywhere', 'Run it on the ESP32 instead'], answer: 0, explain: 'Silent out-of-bounds writes are the usual cause; the sanitizer names the line.' },
    ],
    long: [{
      code: true,
      prompt: 'Write <code>components/sim/fluid.h</code> with an include guard, N, a correctly bracketed IX macro (or a static inline function instead), the sim_t struct and the public function declarations. Then explain how you would track down a write past the end of an array on the Mac, and what the same bug does on the ESP32.',
      points: [
        '#ifndef FLUID_H / #define FLUID_H / #endif (or #pragma once)',
        '#define IX(i, j) ((i) + (N + 2) * (j)), or static inline int ix(int i, int j)',
        'typedef struct with the field pointers, and declarations only (definitions in fluid.c)',
        'Rebuild with -g -fsanitize=address: it stops at the bad write with the file and line',
        'On the ESP32 the write silently corrupts other data or crashes later with a Guru Meditation panic, far from the cause',
      ],
      related: ['c-build-debug', 'tool-c', 'disc-fd'],
    }],
  },
  {
    id: 'tool-c', title: 'C for simulations, tested on your Mac first',
    topics: ['One portable sim file that compiles on the Mac and the ESP32', 'Flat float arrays with IX and particles as separate arrays', 'Always float, never double', 'Seeing the sim on the Mac with PPM frames and ffmpeg', 'Catching bugs with -fsanitize=address and physics tests'],
    long: [{
      prompt: R`Explain how you'll write the fluid code in C so the exact same file runs on your Mac and on the ESP32-S3. Cover how you store grid and particle data, float vs double, memory allocation on each machine, how you see the result on the Mac, and how you test it.`,
      points: [
        'components/sim/fluid.c includes only standard headers (math.h, string.h); no ESP or Mac headers, so it compiles on both',
        'Grids as flat float arrays indexed with IX(i,j) = i + (N+2)*j; particles as separate arrays (px[], py[], vx[], vy[])',
        'Use float and f-suffixed constants (1.0f, sqrtf): double maths is slow on the ESP32-S3, which only has a single-precision FPU',
        'The caller passes in memory (or the sim uses static arrays), so the ESP32 side can allocate with heap_caps_malloc in internal RAM or PSRAM',
        'Desktop: compile with cc -O2 -Wall, write PPM frames, and turn them into a video with ffmpeg; -fsanitize=address catches out-of-bounds writes',
        'Tests: a test program asserts physical facts (particle count constant, particles stay inside the circle, total water constant) and prints PASS/FAIL',
      ],
      related: ['tool-c', 'esp-mem', 'esp-compute', 'disc-fd'],
    }],
    body: R`
<p>You'll write the sim in <b>C</b>. It runs fast on the ESP32 and the board's tools expect it. Coming from C++? Read <a href="#c-from-cpp">C for C++ programmers</a>, <a href="#c-pointers">Pointers, arrays and out-parameters</a>, <a href="#c-memory">Memory without RAII</a> and <a href="#c-build-debug">Headers, macros and finding C bugs</a> first. The trick is to write it <b>once</b> and run it on your Mac first, where debugging is easy.</p>
<p><b>Grids are flat arrays.</b> C has no built-in 2D array that resizes, so store an \((N+2)\times(N+2)\) grid in one block and index it with a macro, exactly like Stam's code:</p>
<pre><code>#define N 64
#define IX(i, j) ((i) + (N + 2) * (j))
static float u[(N + 2) * (N + 2)];
u[IX(3, 5)] = 1.0f;</code></pre>
<p><b>Particles as separate arrays</b> (<code>px[]</code>, <code>py[]</code>, <code>vx[]</code>, <code>vy[]</code>), not one struct per particle. Loops that touch only positions then read memory in order, which caches better.</p>
<p><b>Always float.</b> The ESP32-S3 has hardware for <code>float</code> only. <code>1.0</code> is a <code>double</code> in C and silently makes the whole expression slow. Write <code>1.0f</code>, and use <code>sqrtf</code>, <code>floorf</code>, <code>fabsf</code>.</p>
<p><b>Keep the sim portable.</b> <code>components/sim/fluid.c</code> includes only <code>&lt;math.h&gt;</code> and <code>&lt;string.h&gt;</code>. Anything board-specific (display, IMU, <code>heap_caps_malloc</code>) lives in <code>main/</code>. Let the caller hand the sim its memory, so on the ESP32 you can choose fast internal RAM or big PSRAM (<a href="#esp-mem">Memory</a>).</p>
<p><b>See it on the Mac.</b> The simplest picture format is <b>PPM</b>: a text header, then raw RGB bytes.</p>
<pre><code>fprintf(f, "P6\n%d %d\n255\n", w, h);
fwrite(rgb, 1, w * h * 3, f);</code></pre>
<p>Write one file per frame, then make a video: <code>ffmpeg -framerate 30 -i frame_%04d.ppm -pix_fmt yuv420p out.mp4</code>. (SDL can show a live window if you want, but PPM needs no libraries.)</p>
<p><b>Compile and catch bugs:</b></p>
<pre><code>cc -O2 -Wall -o sim desktop/main.c components/sim/fluid.c -lm
cc -g -fsanitize=address -o sim_dbg desktop/main.c components/sim/fluid.c -lm</code></pre>
<p>The second build stops with a clear report the moment you write past the end of an array, the most common C bug in grid code. On the ESP32 the same bug just corrupts memory silently.</p>
<p><b>Test physics, not pixels.</b> <code>test/test_sim.c</code> runs the sim for a few steps and checks facts: the particle count never changes, every particle is inside the tank, the total amount of water stays the same. (Milestones 2 and 3 add a divergence test.) It prints PASS or FAIL, and you paste that into the README.</p>`,
    links: [
      { label: "Beej's Guide to C Programming", url: 'https://beej.us/guide/bgc/', note: 'Free, friendly C book; read arrays, pointers, structs' },
      { label: 'CS50 Week 1: C (lecture and notes)', url: 'https://cs50.harvard.edu/x/2024/weeks/1/' },
      { label: 'Wikipedia: Netpbm (PPM format)', url: 'https://en.wikipedia.org/wiki/Netpbm' },
      { label: 'SDL3 wiki', url: 'https://wiki.libsdl.org/SDL3/FrontPage', note: 'Optional: a live window on the Mac' },
    ],
    quiz: [
      { q: R`With <code>N = 4</code> and <code>IX(i,j) = i + (N+2)*j</code>, what is <code>IX(2, 3)</code>?`, numeric: 20, tol: 0, explain: '2 + 6 × 3 = 20.' },
      { q: 'How many bytes is a <code>float</code>?', numeric: 4, tol: 0 },
      { q: 'Why write <code>0.5f</code> instead of <code>0.5</code> in sim code?', choices: ['0.5 is a double, which is slow on the ESP32-S3', 'The f makes it more accurate', 'C requires it for all numbers', 'It saves flash space for strings'], answer: 0 },
      { q: 'Memory for 2000 particles with 4 float arrays (px, py, vx, vy), in bytes?', numeric: 32000, tol: 0, explain: '2000 × 4 arrays × 4 B.' },
      { q: R`What does <code>-fsanitize=address</code> do?`, choices: ['Stops the program with a report when it reads or writes outside an array', 'Makes the program faster', 'Removes unused code', 'Encrypts the binary'], answer: 0 },
      { q: R`Why does <code>components/sim/fluid.c</code> avoid ESP-IDF headers?`, choices: ['So the same file also compiles and runs on the Mac', 'ESP-IDF headers are slow', 'Git cannot store them', 'The grader rejects them'], answer: 0 },
      { q: 'A good automatic test for the simulation checks that…', choices: ['Something physics says can\'t change (like the particle count) stays the same', 'The output image looks blue', 'The code compiles', 'The file is under 100 lines'], answer: 0 },
      { q: 'Type the command that compiles the desktop sim with -O2 and -Wall into <code>sim</code>.', typed: [/^(cc|gcc|clang) (-O2 -Wall|-Wall -O2) -o sim desktop\/main\.c components\/sim\/fluid\.c -lm$/], show: 'cc -O2 -Wall -o sim desktop/main.c components/sim/fluid.c -lm' },
      { q: R`Spot the bug:<pre><code>#define N 64
#define IX(i, j) ((i) + (N + 2) * (j))
static float u[(N + 2) * (N + 2)];
for (int i = 0; i &lt;= N + 2; i++) u[IX(i, 0)] = 0.0f;</code></pre>`, choices: ['<code>i &lt;= N + 2</code> runs one past the last column: use <code>i &lt; N + 2</code>', 'The IX macro is wrong', '<code>0.0f</code> should be <code>0</code>', '<code>static</code> is not allowed here'], answer: 0, explain: 'Columns are 0 … N+1. The extra write lands in the next row.' },
      { q: 'The sim works on your Mac but glitches randomly on the ESP32. Most useful next step?', choices: ['Rebuild on the Mac with -fsanitize=address and run the same steps: it catches the out-of-bounds writes the ESP32 hides', 'Assume the board is broken', 'Turn off compiler warnings', 'Switch to double'], answer: 0, explain: 'Silent memory corruption is the classic cause.' },
    ],
  },
  {
    id: 'imu-read', title: 'Reading the QMI8658 motion sensor',
    topics: ['I2C basics: bus, address, registers', 'The QMI8658 start-up sequence and WHO_AM_I', 'Burst-reading 12 bytes and building little-endian int16 values', 'Scaling raw values to m/s² and rad/s', 'Mapping sensor axes to screen axes and removing gyro bias'],
    long: [{
      prompt: R`Write out how your firmware starts the QMI8658 and turns its raw numbers into an acceleration in m/s² and a spin rate in rad/s. Use ±4 g and ±512 °/s, convert a raw accel reading of 4096 and a raw gyro reading of 640, and explain how you'd find which sensor axis is the screen's x and y, and how you remove gyro bias.`,
      points: [
        'I2C on GPIO47 (SDA) / GPIO48 (SCL); the IMU answers at 0x6A or 0x6B (Waveshare\'s demo tries both); WHO_AM_I (register 0x00) must read 0x05',
        'CTRL1 (0x02) = 0x40 for address auto-increment; CTRL2 (0x03) = accel range | data rate; CTRL3 (0x04) = gyro range | data rate; CTRL7 (0x08) = 0x03 enables accel and gyro',
        'Read 12 bytes from 0x35: ax, ay, az, gx, gy, gz as little-endian int16 (low byte first)',
        'Sensitivity = 32768 / full-scale: ±4 g → 8192 LSB/g, so 4096 → 0.5 g = 4.905 m/s²; ±512 °/s → 64 LSB/(°/s), so 640 → 10 °/s ≈ 0.175 rad/s',
        'Axis mapping: lay the board in known poses (flat, each edge up); the axis reading +9.81 points up in that pose; write a fixed table of axis swaps and signs into the screen frame',
        'Gyro bias: average a few hundred readings at startup while the board is still and subtract it; otherwise the water slowly spins by itself',
      ],
      related: ['imu-read', 'imu-forces', 'tool-idf'],
    }],
    body: R`
<p>The QMI8658 measures acceleration (3 axes) and spin rate (3 axes). Your sim needs both: gravity from the accelerometer, and spin forces from the gyro (<a href="#imu-forces">Tilt and spin</a>). This lesson is the part in between: getting numbers out of the chip.</p>
<p><b>I2C in one paragraph.</b> Two wires, SDA (data) and SCL (clock), on <b>GPIO47 and GPIO48</b> on this board. They're shared with the touch chip and the clock chip. Each chip has a 7-bit address; the QMI8658 is at <b>0x6A or 0x6B</b> (Waveshare's demo tries both). Inside the chip are numbered <b>registers</b>. To read, you send the register number, then read bytes back. Waveshare's demo wraps this as <code>i2c_master_write_read_device()</code>.</p>
<p><b>Start-up sequence</b> (register numbers from the chip's datasheet, matching Waveshare's and ESPHome's drivers):</p>
<ol>
<li>Read <code>WHO_AM_I</code> (0x00). It must be <b>0x05</b>, or you're talking to the wrong address.</li>
<li><code>CTRL1</code> (0x02) = 0x40: turn on address auto-increment, so one read returns every axis.</li>
<li><code>CTRL2</code> (0x03) = accelerometer range in bits 4–6 (±2/4/8/16 g = 0x00/0x10/0x20/0x30), plus a data-rate code in the low bits.</li>
<li><code>CTRL3</code> (0x04) = gyro range in bits 4–6 (±16 … ±2048 °/s = 0x00 … 0x70; ±512 is 0x50), plus a data-rate code.</li>
<li><code>CTRL7</code> (0x08) = 0x03: enable the accelerometer (bit 0) and gyro (bit 1).</li>
</ol>
<p>Pick a data rate of a couple of hundred readings per second: plenty for a 30–60 fps sim. The exact codes are in the datasheet's table.</p>
<p><b>Reading.</b> Burst-read 12 bytes from <code>0x35</code>: ax, ay, az, gx, gy, gz, each a 16-bit signed number, <b>low byte first</b>:</p>
<pre><code>int16_t ax = (int16_t)((b[1] &lt;&lt; 8) | b[0]);</code></pre>
<p><b>Scaling.</b> A 16-bit reading spans ±32768, so the <b>sensitivity</b> is \(32768 / \text{full scale}\):
$$a\,[\text{m/s}^2] = \frac{\text{raw}}{32768/4}\times 9.81 \quad(\pm 4\,g),\qquad \omega\,[\text{rad/s}] = \frac{\text{raw}}{32768/512}\times\frac{\pi}{180}\quad(\pm 512\ °/\text{s})$$
Choose ranges for hand motion: ±4 g covers shakes; ±512 or ±1024 °/s covers a flick of the wrist. A smaller range gives finer steps but clips sooner.</p>
<p><b>Which axis is which?</b> The chip's axes are printed on the chip, not the screen. Find out by experiment. At rest the accelerometer reads <b>+9.81 on whichever axis points up</b> (it measures the push of the table; see <a href="#imu-forces">Tilt and spin</a>). Lay the board face up, then stand it on each edge, and note which raw axis reads +9.81 and with what sign. Write the result as a fixed mapping, e.g. screen x = −sensor y. Getting a sign wrong makes water flow uphill, which is easy to spot.</p>
<p><b>Gyro bias.</b> A still gyro doesn't read exactly 0. Integrated over time, that offset makes the water drift round by itself. At start-up, average a few hundred readings while the board is still, and subtract that average from every later reading. Then low-pass filter both sensors as in <a href="#imu-forces">Tilt and spin</a>.</p>`,
    links: [
      { label: 'Waveshare demo package (03_I2C_QMI8658)', url: 'https://files.waveshare.com/wiki/ESP32-S3-Touch-AMOLED-1.43/ESP32-S3-AMOLED-1.43-Demo-V3.zip', note: 'ESP-IDF/03_I2C_QMI8658: a working driver for this exact board' },
      { label: 'QMI8658A datasheet (Waveshare mirror, PDF)', url: 'https://files.waveshare.com/wiki/common/QMI8658A.pdf', note: 'Register map, data-rate table' },
      { label: 'ESPHome QMI8658 driver header', url: 'https://github.com/esphome/esphome/blob/dev/esphome/components/qmi8658/qmi8658.h', note: 'Every register and setting value in one short file' },
      { label: 'ESP-IDF: I2C driver', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/peripherals/i2c.html' },
      { label: 'Waveshare wiki: ESP32-S3-Touch-AMOLED-1.43', url: 'https://www.waveshare.com/wiki/ESP32-S3-Touch-AMOLED-1.43', note: 'Pinout' },
    ],
    quiz: [
      { q: 'What value must WHO_AM_I (register 0x00) return? (decimal)', numeric: 5, tol: 0, explain: '0x05.' },
      { q: 'Accelerometer sensitivity at ±4 g, in LSB per g?', numeric: 8192, tol: 0, explain: '32768 / 4.' },
      { q: R`Raw accel reading 4096 at ±4 g. Acceleration in m/s² (use 9.81)?`, numeric: 4.905, tol: 0.01, explain: '4096 / 8192 = 0.5 g = 4.905 m/s².' },
      { q: R`Raw gyro reading 640 at ±512 °/s. Spin rate in rad/s (3 decimals)?`, numeric: 0.175, tol: 0.002, explain: '640 / 64 = 10 °/s × π/180 ≈ 0.1745 rad/s.' },
      { q: 'Why turn on address auto-increment (CTRL1 = 0x40)?', choices: ['One burst read returns all six axes in order', 'It doubles the sensor range', 'It is needed for the gyro to work', 'It saves battery'], answer: 0 },
      { q: R`Bytes <code>b[0] = 0x00</code>, <code>b[1] = 0x10</code> (low byte first). The int16 value?`, numeric: 4096, tol: 0, explain: '(0x10 << 8) | 0x00 = 0x1000 = 4096.' },
      { q: 'The board lies still, face up. Which reading is about +9.81 m/s²?', choices: ['The axis pointing out of the screen (up)', 'Every axis', 'None: still means zero', 'The axis pointing down'], answer: 0, explain: 'The accelerometer measures the table pushing up on it.' },
      { q: 'What goes wrong if you skip gyro bias calibration?', choices: ['The water slowly spins on its own even when the board is still', 'The screen stays black', 'The accelerometer reads zero', 'Nothing'], answer: 0 },
      { q: 'Type the C line that builds the signed 16-bit <code>ax</code> from bytes <code>b[0]</code> (low) and <code>b[1]</code> (high).', typed: loose('int16_t ax = (int16_t)((b[1] << 8) | b[0]);', 'ax = (int16_t)((b[1] << 8) | b[0]);', 'int16_t ax = (int16_t)(b[0] | (b[1] << 8));', 'ax = (int16_t)(b[0] | (b[1] << 8));'), show: 'int16_t ax = (int16_t)((b[1] << 8) | b[0]);', explain: 'High byte shifted up 8 bits, OR the low byte, then cast to signed.' },
      { q: 'WHO_AM_I reads 0x00 instead of 0x05. First thing to check?', choices: ['The I2C address (try 0x6A and 0x6B) and the SDA/SCL pins', 'The gyro range', 'The FLIP ratio', 'PSRAM settings'], answer: 0, explain: 'A wrong address or pin means you aren\'t talking to the chip at all.' },
    ],
  }],
},
{
  id: 'code', title: 'Build steps (code only)',
  lessons: [
  {
    id: 'code-repo', title: 'Code: the repo and both builds',
    topics: ['The course folder layout and what each folder holds', 'Registering components/sim with ESP-IDF', 'A desktop Makefile that builds the same sim file', 'Keeping build output out of git', 'Checking a fresh clone builds from the README alone'],
    body: R`
<p>No theory here: this step only sets up the code. Background is in <a href="#tool-git">Git, GitHub and a repo that can be graded</a>, <a href="#tool-idf">ESP-IDF</a> and <a href="#tool-c">C for simulations</a>.</p>
<p><b>Files.</b></p>
<pre><code>README.md
.gitignore              build/ managed_components/ sdkconfig.old desktop/sim *.ppm *.mp4
CMakeLists.txt          ESP-IDF project file
sdkconfig.defaults      your settings (PSRAM on, CPU 240 MHz)
main/main.c             board code: display, IMU, tasks
components/sim/         fluid.c, fluid.h, CMakeLists.txt  (portable C only)
desktop/main.c, Makefile
test/test_sim.c</code></pre>
<p><b>Steps.</b></p>
<ol>
<li>Create the public repo on GitHub, clone it, add the folders above.</li>
<li><code>components/sim/CMakeLists.txt</code>: <code>idf_component_register(SRCS "fluid.c" INCLUDE_DIRS ".")</code>.</li>
<li><code>desktop/Makefile</code> compiles <code>../components/sim/fluid.c</code> with <code>desktop/main.c</code>, plus a <code>test</code> target for <code>test/test_sim.c</code>.</li>
<li>Build both: <code>make -C desktop</code> and <code>idf.py set-target esp32s3 build</code>.</li>
<li>Commit, push, and check on github.com that no build output got in.</li>
</ol>
<p><b>Done when:</b> a fresh clone builds on the Mac and with ESP-IDF using only the README's commands; <code>git status</code> is clean after both builds.</p>
<p><b>Common bugs:</b> committing <code>build/</code> (hundreds of MB); a private repo the grader can't download; the sim component including <code>esp_*.h</code>, which breaks the Mac build.</p>`,
    links: [
      { label: 'ESP-IDF: Build system (components and CMakeLists)', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-guides/build-system.html' },
      { label: 'GitHub Docs: Ignoring files', url: 'https://docs.github.com/en/get-started/getting-started-with-git/ignoring-files' },
    ],
    quiz: [
      { q: 'Type the line for <code>components/sim/CMakeLists.txt</code> that registers <code>fluid.c</code> with its own folder as the include directory.', typed: [/^idf_component_register\( ?SRCS ?"fluid\.c" ?INCLUDE_DIRS ?"\." ?\)$/], show: 'idf_component_register(SRCS "fluid.c" INCLUDE_DIRS ".")', explain: 'ESP-IDF finds the component in components/ and builds it with this file.' },
      { q: 'Put the first-day setup in order:', order: ['Create the public repo on GitHub and clone it', 'Add the folder layout and .gitignore', 'Build the desktop program with make', 'Build the firmware with idf.py', 'Commit and push, then check github.com for build output'], explain: 'Ignore rules go in before the first build, so nothing generated gets committed.' },
      { q: 'Your first push took 4 minutes and uploaded 300 MB. What went wrong?', choices: ['build/ was committed: add it to .gitignore, then git rm -r --cached build', 'The repo is public', 'sdkconfig.defaults is too big', 'GitHub is slow today'], answer: 0, explain: 'Build output is generated; it never belongs in git.' },
      { q: 'Which file must NOT include <code>esp_timer.h</code>?', choices: ['components/sim/fluid.c', 'main/main.c', 'Neither', 'Both'], answer: 0, explain: 'The sim must compile on the Mac too.' },
    ],
    long: [{
      code: true,
      prompt: 'Write the desktop Makefile with a default target that builds desktop/sim and a test target that builds and runs test/test_sim.c, both from the shared components/sim/fluid.c. Then explain why the sim lives in components/ rather than main/.',
      points: [
        'CFLAGS like -O2 -Wall and -lm for math.h',
        'The default target compiles desktop/main.c with ../components/sim/fluid.c into sim',
        'The test target compiles test/test_sim.c with the same fluid.c and runs it',
        'One copy of the sim: ESP-IDF auto-builds components/, and the Makefile points at the same file',
        'main/ holds board-only code, so the sim stays portable',
      ],
      related: ['tool-c', 'tool-idf', 'tool-git'],
    }],
  },
  {
    id: 'code-display', title: 'Code: a circle every frame, with fps',
    topics: ['Allocating a DMA-capable strip buffer and checking for NULL', 'Filling strips and testing whether a pixel is inside a circle', 'Sending strips with esp_lcd_panel_draw_bitmap, including the short last strip', 'Measuring fps with esp_timer_get_time in microseconds', 'Strip versus full-framebuffer memory'],
    body: R`
<p>Background: <a href="#disp-screen">Drawing water on the round AMOLED</a>, <a href="#esp-mem">Memory</a>. Start from Waveshare's display demo for the panel set-up, then write the frame loop yourself.</p>
<p><b>File:</b> <code>main/main.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>static void draw_frame(esp_lcd_panel_handle_t panel, uint16_t *strip, int frame);
void app_main(void);</code></pre>
<p><b>Steps.</b></p>
<ol>
<li>Allocate one strip buffer, 466 × 40 pixels of RGB565, with <code>heap_caps_malloc(…, MALLOC_CAP_DMA)</code>. Check for NULL.</li>
<li>For each strip of 40 rows: fill each pixel black, or blue if \((x-233)^2 + (y-233)^2 < r^2\).</li>
<li>Send it with <code>esp_lcd_panel_draw_bitmap(panel, 0, y0, 466, y0 + 40, strip)</code>.</li>
<li>Time each frame with <code>esp_timer_get_time()</code> (microseconds) and print fps once a second.</li>
<li>Change \(r\) a little each frame so you can see it redrawing.</li>
</ol>
<p><b>Test:</b> on the board, a circle that grows and shrinks, and a serial log like <code>fps: 31.2</code>.</p>
<p><b>Done when:</b> fps is measured with <code>esp_timer_get_time()</code> and written in the README; the buffer size is explained (strip vs full frame).</p>
<p><b>Common bugs:</b> colours look wrong because the panel wants the two bytes swapped; the last strip runs past row 466 (466 isn't a multiple of 40, so clamp it); <code>printf</code> every frame slows the loop.</p>`,
    links: [
      { label: 'ESP-IDF: LCD (esp_lcd)', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/peripherals/lcd/index.html' },
      { label: 'ESP-IDF: High resolution timer (esp_timer)', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/system/esp_timer.html' },
      { label: 'Waveshare wiki: ESP32-S3-Touch-AMOLED-1.43', url: 'https://www.waveshare.com/wiki/ESP32-S3-Touch-AMOLED-1.43', note: 'display demo to start from' },
    ],
    quiz: [
      { q: 'Type the C test for "pixel (x, y) is inside a circle of radius <code>r</code> centred at (233, 233)", as an expression.', typed: loose('(x - 233) * (x - 233) + (y - 233) * (y - 233) < r * r', 'dx * dx + dy * dy < r * r'), show: '(x - 233) * (x - 233) + (y - 233) * (y - 233) < r * r', explain: 'Compare squared distance with r²: no square root needed.' },
      { q: 'The strips are 40 rows. How many strips cover 466 rows?', numeric: 12, tol: 0, explain: '466 / 40 = 11.65, so 12; the last one is only 26 rows.' },
      { q: 'Spot the bug:<pre><code>int64_t t0 = esp_timer_get_time();\ndraw_frame(panel, strip, f);\nfloat fps = 1.0f / (esp_timer_get_time() - t0);</code></pre>', choices: ['The time is in microseconds: fps = 1e6f / (t1 − t0)', 'esp_timer_get_time() returns seconds', 'fps should be an int', 'Nothing'], answer: 0 },
      { q: 'Put one frame in order:', order: ['Read the start time with esp_timer_get_time()', 'Fill a strip of pixels', 'Send the strip with esp_lcd_panel_draw_bitmap()', 'Repeat until all 466 rows are sent', 'Read the end time and update the fps average'], explain: 'Time the whole frame, not just one strip.' },
    ],
    long: [{
      code: true,
      prompt: 'Write draw_frame(): fill and send the 466×466 screen in 40-row RGB565 strips, drawing a filled circle. Handle the short last strip. Then explain why you draw in strips instead of one full framebuffer, and how you measure the frame rate.',
      points: [
        'Loop y0 from 0 to 466 in steps of 40, with rows = min(40, 466 − y0)',
        'Inside test (x−233)² + (y−233)² < r² chooses blue or black, packed as RGB565',
        'esp_lcd_panel_draw_bitmap(panel, 0, y0, 466, y0 + rows, strip)',
        'A strip is 466·40·2 ≈ 37 KB and can sit in DMA-capable internal RAM; a full frame is ~424 KB and needs PSRAM',
        'Frame time from esp_timer_get_time() in microseconds; fps = 1e6 / Δt, averaged and printed about once a second',
      ],
      related: ['disp-screen', 'esp-mem', 'tool-idf'],
    }],
  },
  {
    id: 'code-sim-stub', title: 'Code: a portable sim and PPM output',
    topics: ['The sim_t struct and caller-owned memory', 'Keeping fluid.c free of board headers', 'Writing a P6 PPM file the right way up', 'Making a video from frames with ffmpeg', 'Building the same stub on the Mac and the ESP32'],
    body: R`
<p>Background: <a href="#tool-c">C for simulations, tested on your Mac first</a>.</p>
<p><b>Files:</b> <code>components/sim/fluid.h</code>, <code>fluid.c</code>, <code>desktop/main.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>// fluid.h
#define N 64
#define IX(i, j) ((i) + (N + 2) * (j))
typedef struct { float *u, *v, *u0, *v0, *dens, *dens0; } sim_t;
void sim_init(sim_t *s);                       // zero everything
void sim_step(sim_t *s, float gx, float gy, float dt);  // stub for now
// desktop/main.c
void write_ppm(const char *path, const sim_t *s, int scale);</code></pre>
<p><b>Steps.</b></p>
<ol>
<li>The caller allocates the six arrays of \((N+2)^2\) floats and puts them in <code>sim_t</code>. The sim never calls <code>malloc</code>.</li>
<li><code>sim_step</code> does something visible for now: e.g. add a blob of density at the centre.</li>
<li><code>write_ppm</code> writes the <code>P6</code> header, then for each pixel the density of its cell as grey bytes, each cell drawn as <code>scale</code>×<code>scale</code> pixels.</li>
<li>Desktop: run 60 steps, write <code>frame_0000.ppm</code>…, make a video with ffmpeg.</li>
<li>Firmware: call <code>sim_init</code> and <code>sim_step</code> from <code>main.c</code> so the ESP32 build compiles the same file.</li>
</ol>
<p><b>Done when:</b> <code>fluid.c</code> includes only <code>&lt;math.h&gt;</code> and <code>&lt;string.h&gt;</code>, builds on both machines, and the desktop program writes at least one PPM.</p>
<p><b>Common bugs:</b> PPM upside down or skewed (rows must be written top to bottom, exactly width × 3 bytes each); grey values above 255 wrap around (clamp first); writing the file in text mode on some systems (use <code>"wb"</code>).</p>`,
    links: [
      { label: 'Netpbm: PPM format specification', url: 'https://netpbm.sourceforge.net/doc/ppm.html' },
      { label: 'Stam GDC 2003 paper (PDF)', url: 'http://graphics.cs.cmu.edu/nsp/course/15-464/Fall09/papers/StamFluidforGames.pdf', note: 'the IX layout you will fill in next' },
    ],
    quiz: [
      { q: 'Type the C line that writes a PPM header for width <code>w</code> and height <code>h</code> to file <code>f</code>.', typed: [/^fprintf\( ?f ?, ?"P6\\n%d %d\\n255\\n" ?, ?w ?, ?h ?\) ?;?$/], show: 'fprintf(f, "P6\\n%d %d\\n255\\n", w, h);', explain: 'Magic number P6, the size, the max value, then raw RGB bytes.' },
      { q: 'N = 64 and scale = 7. How many pixels wide is the PPM if you draw the interior cells only?', numeric: 448, tol: 0, explain: '64 × 7.' },
      { q: 'Why does the caller allocate the arrays instead of <code>sim_init</code>?', choices: ['So the ESP32 can choose internal RAM or PSRAM with heap_caps_malloc while the sim stays portable', 'malloc does not exist in C', 'It makes the sim faster on the Mac', 'Arrays can\'t be in a struct'], answer: 0 },
      { q: 'Put the desktop program in order:', order: ['Allocate the arrays and fill sim_t', 'Call sim_init', 'Loop: sim_step, then write_ppm for that frame', 'Turn the frames into a video with ffmpeg'], explain: 'ffmpeg runs after the program, from the terminal.' },
    ],
    long: [{
      code: true,
      prompt: 'Write write_ppm(path, s, scale): one P6 file showing the density of every interior cell as grey, each cell drawn as a scale×scale block. Then explain how you would check the image is the right way up and how you would turn 60 frames into a video.',
      points: [
        'fopen(path, "wb"), fprintf the P6 header with width = height = N·scale, max 255',
        'Rows from top to bottom: for each pixel row, cell j = row / scale + 1, cell i = col / scale + 1',
        'Clamp density·255 to 0..255 before writing 3 equal bytes',
        'Check orientation with a test pattern, e.g. density only in the top-left cell',
        'ffmpeg -framerate 30 -i frame_%04d.ppm -pix_fmt yuv420p out.mp4',
      ],
      related: ['tool-c', 'disc-fd'],
    }],
  },
  {
    id: 'code-particles', title: 'Code: particles under gravity',
    topics: ['Particles as separate float arrays', 'Gravity from an angle parameter, in radians', 'Semi-implicit Euler: velocity first, then position', 'Writing a unit test with an exact expected answer', 'f-suffixed constants'],
    body: R`
<p>Background: <a href="#calc-diffeq">Differential equations, slope fields, stepping time</a>, <a href="#phys-basics">Pressure, density, viscosity</a>.</p>
<p><b>File:</b> <code>components/sim/particles.c</code> (add it to the component's <code>SRCS</code>).</p>
<p><b>Write:</b></p>
<pre><code>#define NP 500
typedef struct { float px[NP], py[NP], vx[NP], vy[NP]; int n; } parts_t;
void parts_init(parts_t *p, float fill);       // a block of particles in the lower part of the tank
void parts_integrate(parts_t *p, float angle, float g, float dt);</code></pre>
<p>Coordinates: tank diameter 1, centre (0.5, 0.5), y pointing down, angle 0 = straight down, positive clockwise (the same conventions as the demo in the sidebar).</p>
<p><b>Steps in <code>parts_integrate</code>.</b></p>
<ol>
<li>Gravity vector from the angle: \(g_x = g\sin\theta,\ g_y = g\cos\theta\).</li>
<li>For every particle: \(v \mathrel{+}= g\,\Delta t\), then \(p \mathrel{+}= v\,\Delta t\) (semi-implicit Euler: velocity first).</li>
</ol>
<p><b>Test</b> (<code>test/test_sim.c</code>): one particle, angle 0, g = 9.81, dt = 0.01, 100 steps from rest: \(v_y\) should be 9.81 (to 1e-3) and \(y\) should have moved about 4.95.</p>
<p><b>Done when:</b> the angle is a parameter (no hard-coded "down"), dt is documented, the test passes.</p>
<p><b>Common bugs:</b> using degrees in <code>sinf</code> (it wants radians); updating position before velocity, which is plain Euler and drifts; <code>double</code> constants like <code>9.81</code> instead of <code>9.81f</code>.</p>`,
    links: [
      { label: 'Ten Minute Physics tutorials page (code)', url: 'https://matthias-research.github.io/pages/tenMinutePhysics/', note: 'the integrate step of #18' },
      { label: 'Wikipedia: Semi-implicit Euler method', url: 'https://en.wikipedia.org/wiki/Semi-implicit_Euler_method' },
    ],
    quiz: [
      { q: 'Type the C line that adds gravity <code>gy</code> to particle <code>i</code>\'s velocity over one step <code>dt</code>.', typed: loose('vy[i] += gy * dt;', 'vy[i] += dt * gy;', 'vy[i] = vy[i] + gy * dt;'), show: 'vy[i] += gy * dt;', explain: 'Δv = a·Δt.' },
      { q: 'One particle from rest, g = 9.81, dt = 0.01, 100 steps of semi-implicit Euler. Its speed?', numeric: 9.81, tol: 0.001, explain: '100 × 9.81 × 0.01.' },
      { q: 'Spot the bug:<pre><code>float a = 30;   // degrees\nfloat gx = g * sinf(a), gy = g * cosf(a);</code></pre>', choices: ['sinf takes radians: use a * (float)M_PI / 180.0f', 'gx and gy are swapped', 'sinf needs a double', 'Nothing'], answer: 0 },
      { q: 'Put one integrate step in order:', order: ['Compute (gx, gy) from the gravity angle', 'Add gravity × dt to each velocity', 'Add velocity × dt to each position', 'Handle collisions with the wall'], explain: 'Semi-implicit Euler updates velocity first, then position with the new velocity.' },
    ],
    long: [{
      code: true,
      prompt: 'Write parts_integrate(p, angle, g, dt) and the unit test for it. Then explain why the gravity direction is an angle parameter and where the IMU will plug in later.',
      points: [
        'gx = g·sinf(angle), gy = g·cosf(angle) with the angle in radians, y down, clockwise positive',
        'Loop over p->n particles: vx += gx·dt, vy += gy·dt, then px += vx·dt, py += vy·dt',
        'Test: from rest, after k steps v = k·g·dt within a small tolerance; prints PASS/FAIL',
        'The angle is a parameter so tilting the board only changes an input, not the sim',
        'Later the IMU supplies the gravity vector (and spin forces) instead of a fixed angle',
      ],
      related: ['calc-diffeq', 'phys-basics', 'imu-forces'],
    }],
  },
  {
    id: 'code-wall', title: 'Code: the round tank wall',
    topics: ['The outward normal from the tank centre', 'Projecting a particle back onto the circle', 'Removing only the outward part of the velocity', 'Guarding the r = 0 case', 'A containment test over many steps'],
    body: R`
<p>Background: <a href="#math-grad">Vectors, partial derivatives, gradient</a>, <a href="#part-flip">FLIP water</a> (step 3, collisions).</p>
<p><b>File:</b> <code>components/sim/particles.c</code>.</p>
<p><b>Write:</b> <code>void parts_collide(parts_t *p, float radius);</code> where <code>radius</code> is the tank radius minus the particle radius (e.g. 0.5 − 0.01).</p>
<p><b>Steps, for each particle.</b></p>
<ol>
<li>\(d = (p_x - 0.5,\ p_y - 0.5)\), \(r = |d|\).</li>
<li>If \(r > R\): the outward normal is \(n = d / r\).</li>
<li>Move it back onto the wall: \(p = c + R\,n\).</li>
<li>Remove only the outward part of its velocity: \(s = v\cdot n\); if \(s > 0\), \(v \mathrel{-}= s\,n\).</li>
</ol>
<p><b>Test:</b> a particle at (0.5, 1.2) moving down with v = (0.3, 2) ends up exactly on the circle, with \(v\cdot n = 0\) and \(v_x\) unchanged in the tangent direction. After 1000 steps of the full loop, no particle is outside \(R + 10^{-5}\).</p>
<p><b>Done when:</b> particles stay inside and slide along the wall instead of sticking or bouncing forever.</p>
<p><b>Common bugs:</b> zeroing the whole velocity (water sticks to the wall); removing the inward part too (particles stick); dividing by r when r = 0 at the exact centre.</p>`,
    links: [
      { label: 'Ten Minute Physics tutorials page (code)', url: 'https://matthias-research.github.io/pages/tenMinutePhysics/', note: 'handleParticleCollisions in #18' },
      { label: 'Khan Academy: Dot products', url: 'https://www.khanacademy.org/math/linear-algebra/vectors-and-spaces/dot-cross-products/v/vector-dot-product-and-vector-length' },
    ],
    quiz: [
      { q: 'Type the C line for <code>s</code>, the velocity component along the unit normal <code>(nx, ny)</code>.', typed: loose('s = vx[i] * nx + vy[i] * ny;', 's = nx * vx[i] + ny * vy[i];', 'float s = vx[i] * nx + vy[i] * ny;'), show: 's = vx[i] * nx + vy[i] * ny;', explain: 'A dot product with the unit normal.' },
      { q: 'Spot the bug:<pre><code>if (r > R) {\n  px[i] = 0.5f + R * nx;  py[i] = 0.5f + R * ny;\n  vx[i] = 0;  vy[i] = 0;\n}</code></pre>', choices: ['It kills the sliding motion too: remove only the outward component, v −= (v·n)n when v·n > 0', 'The position should not be moved', 'R should be squared', 'Nothing'], answer: 0, explain: 'Water should flow along the wall.' },
      { q: 'Particle at distance 0.6 from the centre, R = 0.49. How far is it moved back (2 decimals)?', numeric: 0.11, tol: 0.001 },
      { q: 'Put the collision steps in order:', order: ['Find the offset from the centre and its length r', 'Skip the particle if r ≤ R', 'Compute the outward normal n = d / r', 'Place the particle on the circle at the centre + R·n', 'Remove the outward part of its velocity'], explain: 'Position fix first, then velocity.' },
    ],
    long: [{
      code: true,
      prompt: 'Write parts_collide(p, R) for the round tank and the containment test. Then explain why you remove only the outward part of the velocity and what the water would look like if you zeroed the whole velocity instead.',
      points: [
        'Offset from (0.5, 0.5), r = sqrtf(dx² + dy²), skip if r ≤ R, guard r = 0',
        'n = d / r; position = centre + R·n',
        's = v·n; if s > 0 then v −= s·n',
        'Test: after many steps every particle has distance ≤ R + small epsilon; prints PASS/FAIL',
        'Keeping the tangential part lets water slide along the wall; zeroing everything makes it stick like glue',
      ],
      related: ['math-grad', 'part-flip'],
    }],
  },
  {
    id: 'code-divergence', title: 'Code: divergence and its tests',
    topics: ['Writing the central-difference divergence into an array', 'Leaving the border cells alone', 'Filling test fields at cell centres, not indices', 'Known answers: 2 for (x, y), 0 for a swirl, 2x for x²', 'Reporting PASS/FAIL from the largest error'],
    body: R`
<p>Background: <a href="#math-divcurl">Divergence, curl, Laplacian</a>, <a href="#disc-fd">Grids and finite differences</a>.</p>
<p><b>Files:</b> <code>components/sim/fluid.c</code>, <code>test/test_sim.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>void  divergence(const float *u, const float *v, float *div, float h);
float max_abs_interior(const float *f);</code></pre>
<p><b>Steps.</b></p>
<ol>
<li>For every interior cell \(1 \le i, j \le N\): central differences for \(\partial u/\partial x + \partial v/\partial y\), divided by \(2h\).</li>
<li>Leave the border cells of <code>div</code> at 0.</li>
<li><code>max_abs_interior</code> returns the largest \(|f|\) over the interior, for tests and logging.</li>
</ol>
<p><b>Test</b>, with \(h = 1/N\) and the cell centre \(x = (i - 0.5)h\), \(y = (j - 0.5)h\):</p>
<ul>
<li>\(u = x,\ v = y\): divergence is 2 in every interior cell (to 1e-4).</li>
<li>\(u = -y,\ v = x\) (a pure swirl): divergence is 0.</li>
<li>\(u = x^2,\ v = 0\): divergence is \(2x\); central differences are exact for a parabola.</li>
</ul>
<p><b>Done when:</b> all three tests print PASS, and the README shows the output.</p>
<p><b>Common bugs:</b> dividing by 2 but not by \(h\); filling test fields with the index <code>i</code> instead of the position \(x\); reading <code>i+1</code> at <code>i = N+1</code>; mixing up which of u and v goes with i.</p>`,
    links: [
      { label: 'Stam GDC 2003 paper (PDF)', url: 'http://graphics.cs.cmu.edu/nsp/course/15-464/Fall09/papers/StamFluidforGames.pdf', note: 'the div line inside project()' },
      { label: 'Khan Academy: Divergence', url: 'https://www.khanacademy.org/math/multivariable-calculus/multivariable-derivatives/divergence-and-curl-articles/a/divergence' },
    ],
    quiz: [
      { q: 'Type the C line that sets <code>div[IX(i,j)]</code> with central differences and spacing <code>h</code>. Write the u part first.', typed: loose('div[IX(i,j)] = (u[IX(i+1,j)] - u[IX(i-1,j)] + v[IX(i,j+1)] - v[IX(i,j-1)]) / (2*h);', 'div[IX(i,j)] = (u[IX(i+1,j)] - u[IX(i-1,j)] + v[IX(i,j+1)] - v[IX(i,j-1)]) * 0.5 / h;', 'div[IX(i,j)] = 0.5 * (u[IX(i+1,j)] - u[IX(i-1,j)] + v[IX(i,j+1)] - v[IX(i,j-1)]) / h;'), show: 'div[IX(i,j)] = (u[IX(i+1,j)] - u[IX(i-1,j)] + v[IX(i,j+1)] - v[IX(i,j-1)]) / (2*h);', explain: 'The same line as the theory lesson, now writing into the array.' },
      { q: 'Test field u = x, v = y. What should every interior cell print?', numeric: 2, tol: 0 },
      { q: 'Your u = x, v = y test prints 128 instead of 2 with N = 64. What went wrong?', choices: ['The test filled u and v with the cell index i instead of the position x = (i − 0.5)h', 'v should be negated', 'x needs clamping', 'set_bnd was not called'], answer: 0, explain: 'Index steps are 1, not h: (2 + 2) / (2h) = 2N = 128.' },
      { q: 'Put the divergence test in order:', order: ['Fill u and v from a formula at each cell centre', 'Call divergence()', 'Compare each interior cell with the exact answer', 'Print PASS if the largest error is below the tolerance, else FAIL'], explain: 'Known input, known answer, measured error.' },
    ],
    long: [{
      code: true,
      prompt: 'Write divergence() and a test that checks it with u = x, v = y (answer 2) and u = −y, v = x (answer 0). Then explain why the swirl has zero divergence and why central differences give these exactly.',
      points: [
        'Loop i, j from 1 to N; div = (u(i+1) − u(i−1) + v(j+1) − v(j−1)) / (2h)',
        'Fill the test fields at cell centres x = (i − 0.5)h, y = (j − 0.5)h',
        'Compare against the exact value with a tolerance and print PASS/FAIL',
        'Swirl: ∂u/∂x = 0 and ∂v/∂y = 0, so nothing flows in or out of any cell',
        'Linear (and quadratic) fields have central differences equal to the true derivative',
      ],
      related: ['math-divcurl', 'disc-fd', 'calc-deriv'],
    }],
  },
  {
    id: 'code-cfl', title: 'Code: choosing dt with CFL',
    topics: ['Finding the fastest particle speed', 'dt = C·h / vmax, clamped to dt_max', 'Equal substeps to cover a frame', 'Handling the all-still case without dividing by zero', 'Documenting the chosen C and dt_max'],
    body: R`
<p>Background: <a href="#disc-cfl">Timesteps and stability (CFL)</a>.</p>
<p><b>File:</b> <code>components/sim/particles.c</code>.</p>
<p><b>Write:</b> <code>float cfl_dt(const parts_t *p, float h, float cfl, float dt_max);</code></p>
<p><b>Steps.</b></p>
<ol>
<li>Find the fastest particle speed \(v_{max}\) (compare squared speeds, take one square root at the end).</li>
<li>\(\Delta t = C\,h / v_{max}\), with \(C\) about 1 for FLIP (or 0.5 to be safe).</li>
<li>Clamp to <code>dt_max</code> (e.g. 1/60 s), and return <code>dt_max</code> if nothing is moving.</li>
<li>Per frame: run <code>ceil(frame_time / dt)</code> substeps of equal size.</li>
</ol>
<p><b>Test:</b> h = 1/64, C = 1, fastest particle at 2 m/s gives dt = 0.0078 (to 1e-4); all particles still gives dt_max.</p>
<p><b>Done when:</b> the README or a comment explains the chosen C and dt_max, and how many substeps a hard shake needs.</p>
<p><b>Common bugs:</b> dividing by zero when everything is at rest; recomputing dt inside the particle loop; a dt that changes every frame without substeps, so the animation speed wobbles.</p>`,
    links: [
      { label: 'Wikipedia: Courant–Friedrichs–Lewy condition', url: 'https://en.wikipedia.org/wiki/Courant%E2%80%93Friedrichs%E2%80%93Lewy_condition' },
      { label: 'Bridson & Müller course notes (PDF)', url: 'https://www.cs.ubc.ca/~rbridson/fluidsimulation/fluids_notes.pdf', note: 'time step section' },
    ],
    quiz: [
      { q: 'Type the C line for <code>dt</code> from the CFL number <code>cfl</code>, cell size <code>h</code> and fastest speed <code>vmax</code>.', typed: loose('dt = cfl * h / vmax;', 'dt = h * cfl / vmax;', 'dt = cfl * (h / vmax);'), show: 'dt = cfl * h / vmax;', explain: 'Move at most C cells per step.' },
      { q: 'h = 1/64, C = 1, vmax = 2. dt in seconds (4 decimals)?', numeric: 0.0078, tol: 0.0001 },
      { q: 'Frame time 1/30 s, dt from CFL = 0.012 s. How many equal substeps?', numeric: 3, tol: 0, explain: 'ceil(0.0333 / 0.012) = 3, each 0.0111 s.' },
      { q: 'Put the per-frame time stepping in order:', order: ['Find the fastest particle speed', 'Compute dt from CFL and clamp it to dt_max', 'Work out the number of substeps to cover the frame', 'Run the sim that many times with equal steps'], explain: 'Equal substeps keep the animation speed steady.' },
    ],
    long: [{
      code: true,
      prompt: 'Write cfl_dt() and the frame loop that uses substeps. Then explain what would happen to the water if you used one fixed dt = 1/30 s during a hard shake.',
      points: [
        'Track the largest v² over all particles, vmax = sqrtf at the end',
        'dt = C·h / vmax clamped to dt_max; dt_max when vmax is 0',
        'steps = ceilf(frame_time / dt); step size = frame_time / steps',
        'With a fixed large dt, fast particles jump several cells per step, so transfers and collisions miss them',
        'Result: particles tunnel through the wall or the sim explodes',
      ],
      related: ['disc-cfl', 'part-flip'],
    }],
  },
  {
    id: 'code-advect', title: 'Code: advect()',
    topics: ['The advect() signature and reading d0 while writing d', 'Back-tracing with dt0 = dt·N', 'Clamping to [0.5, N + 0.5] before indexing', 'Bilinear weights s0, s1, t0, t1', 'Testing that a bright cell moves exactly one cell'],
    body: R`
<p>Background: <a href="#stam-advect">Semi-Lagrangian advection</a>. Port Stam's GDC 2003 code; this page lists what your version must do.</p>
<p><b>File:</b> <code>components/sim/fluid.c</code>.</p>
<p><b>Write:</b> <code>void advect(int b, float *d, const float *d0, const float *u, const float *v, float dt);</code></p>
<p><b>Steps, for every interior cell (i, j).</b></p>
<ol>
<li><code>dt0 = dt * N</code> (velocity in tank widths per second, positions in cells).</li>
<li>Trace back: \(x = i - dt_0\,u_{ij}\), \(y = j - dt_0\,v_{ij}\).</li>
<li>Clamp \(x\) and \(y\) to \([0.5,\ N + 0.5]\).</li>
<li><code>i0 = (int)x, i1 = i0 + 1</code>, weights <code>s1 = x - i0, s0 = 1 - s1</code>; the same for y.</li>
<li>Bilinear blend of the 4 values of <code>d0</code> into <code>d[IX(i,j)]</code>.</li>
<li>Finish with <code>set_bnd(b, d)</code>.</li>
</ol>
<p><b>Test:</b> a uniform field stays uniform (to 1e-6); with u = 1, v = 0 and dt chosen so dt0 = 1, a single bright cell moves exactly one cell to the right.</p>
<p><b>Done when:</b> it reads <code>d0</code> and writes <code>d</code> (never the same array), clamps before indexing, and the tests pass.</p>
<p><b>Common bugs:</b> advecting in place (<code>d == d0</code>) so the field smears in one direction; clamping after computing <code>i0</code>; using <code>N</code> instead of <code>N + 0.5</code> as the clamp limit.</p>`,
    links: [
      { label: 'Stam GDC 2003 paper (PDF)', url: 'http://graphics.cs.cmu.edu/nsp/course/15-464/Fall09/papers/StamFluidforGames.pdf', note: 'advect() source' },
      { label: 'GPU Gems ch. 38', url: 'https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu', note: '38.3.1 Advection' },
    ],
    quiz: [
      { q: 'Type the C line that clamps the back-traced <code>x</code> to its lower limit, Stam style.', typed: loose('if (x < 0.5) x = 0.5;', 'if (x < 0.5f) x = 0.5f;', 'x = fmaxf(x, 0.5);', 'if(x<0.5)x=0.5;'), show: 'if (x < 0.5f) x = 0.5f;', explain: 'Half a cell from the edge keeps i0 and i1 inside the array.' },
      { q: 'N = 64, dt = 0.01, u = 2 at cell i = 10. The back-traced x?', numeric: 8.72, tol: 0.001, explain: 'dt0 = 0.64; 10 − 0.64·2 = 8.72.' },
      { q: 'For that x = 8.72, what is the weight <code>s1</code> on cell i0 + 1?', numeric: 0.72, tol: 0.001 },
      { q: 'Spot the bug:<pre><code>advect(0, dens, dens, u, v, dt);</code></pre>', choices: ['The source and destination are the same array: advect from dens0 into dens (SWAP first)', 'b should be 1', 'dt must be negative', 'Nothing'], answer: 0, explain: 'Cells read neighbours that were already overwritten this pass.' },
      { q: 'Put advect\'s inner loop in order:', order: ['Trace back from the cell centre by dt0 times the velocity', 'Clamp the position inside the grid', 'Find i0, i1, j0, j1 and the weights', 'Blend the four old values into the new cell'], explain: 'Clamp before you turn the position into array indices.' },
    ],
    long: [{
      code: true,
      prompt: 'Write advect(b, d, d0, u, v, dt) for Stam\'s (N+2)×(N+2) grid, and the "one bright cell moves one cell" test. Then explain why the clamp limits are 0.5 and N + 0.5.',
      points: [
        'dt0 = dt·N; x = i − dt0·u, y = j − dt0·v for interior i, j',
        'Clamp x, y to [0.5, N + 0.5] before computing integer indices',
        'i0 = (int)x, i1 = i0 + 1, s1 = x − i0, s0 = 1 − s1; same in y; bilinear blend from d0',
        'set_bnd(b, d) at the end; d and d0 are different arrays',
        'Test: with dt0 = 1 and u = 1 the peak moves exactly one cell',
        'At 0.5 and N + 0.5, i0 and i1 stay within 0…N+1, so no out-of-bounds read',
      ],
      related: ['stam-advect', 'disc-fd'],
    }],
  },
  {
    id: 'code-diffuse-bnd', title: 'Code: set_bnd(), lin_solve() and diffuse()',
    topics: ['set_bnd: copying border cells and negating the normal component', 'Corner cells as averages', 'lin_solve as a reusable Gauss–Seidel loop', 'diffuse() with a = dt·diff·N² and c = 1 + 4a', 'Testing that diffusion keeps the total and lowers the peak'],
    body: R`
<p>Background: <a href="#stam-overview">The Stable Fluids algorithm</a>, <a href="#stam-project">Diffusion, projection, linear solvers</a>.</p>
<p><b>File:</b> <code>components/sim/fluid.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>void set_bnd(int b, float *x);     // b = 1: u, b = 2: v, b = 0: scalars
void lin_solve(int b, float *x, const float *x0, float a, float c, int iters);
void diffuse(int b, float *x, const float *x0, float diff, float dt);</code></pre>
<p><b>Steps.</b></p>
<ol>
<li><code>set_bnd</code>: copy each border cell from its inside neighbour, but negate it for the velocity component normal to that wall (u at the left and right walls, v at the top and bottom). Corners: the average of their two neighbours.</li>
<li><code>lin_solve</code>: repeat <code>iters</code> times: every interior cell becomes <code>(x0 + a·(four neighbours)) / c</code>, then <code>set_bnd</code>.</li>
<li><code>diffuse</code>: <code>a = dt * diff * N * N</code>, then <code>lin_solve(b, x, x0, a, 1 + 4*a, 20)</code>.</li>
</ol>
<p><b>Test:</b> after <code>set_bnd(1, u)</code> with u = 1 inside, <code>u[IX(0,j)] == -1</code>; diffusing a single spike keeps the total amount the same (to 1e-3) and lowers the peak.</p>
<p><b>Done when:</b> velocity can't leak through any wall and the three functions match Stam's.</p>
<p><b>Common bugs:</b> negating the wrong component at the wall; forgetting <code>set_bnd</code> inside the iteration loop; <code>c = 1 + a</code> instead of <code>1 + 4a</code>.</p>`,
    links: [
      { label: 'Stam GDC 2003 paper (PDF)', url: 'http://graphics.cs.cmu.edu/nsp/course/15-464/Fall09/papers/StamFluidforGames.pdf', note: 'set_bnd() and diffuse() source' },
    ],
    quiz: [
      { q: 'Type the C line that sets the left wall cell <code>x[IX(0,j)]</code> in <code>set_bnd</code>, mirrored when <code>b == 1</code>.', typed: loose('x[IX(0,j)] = b == 1 ? -x[IX(1,j)] : x[IX(1,j)];', 'x[IX(0,j)] = (b == 1) ? -x[IX(1,j)] : x[IX(1,j)];', 'x[IX(0,j)] = b==1 ? -x[IX(1,j)] : x[IX(1,j)];'), show: 'x[IX(0,j)] = b == 1 ? -x[IX(1,j)] : x[IX(1,j)];', explain: 'u is normal to the left wall, so it is negated: the average at the wall is zero.' },
      { q: 'dt = 0.01, diff = 0.0001, N = 64. The diffusion coefficient a (5 decimals)?', numeric: 0.0041, tol: 0.00002, explain: '0.01 × 0.0001 × 4096 = 0.004096.' },
      { q: 'Spot the bug:<pre><code>void diffuse(int b, float *x, const float *x0, float diff, float dt) {\n  float a = dt * diff * N * N;\n  lin_solve(b, x, x0, a, 1 + a, 20);\n}</code></pre>', choices: ['c must be 1 + 4a: the centre is balanced against four neighbours', 'a should not use N', 'The iteration count must be 1', 'Nothing'], answer: 0 },
      { q: 'Put one lin_solve iteration in order:', order: ['Loop over the interior cells', 'Set each cell to (x0 + a × the sum of its four neighbours) / c', 'Call set_bnd to fix the border', 'Repeat for the next iteration'], explain: 'The walls are refreshed after every sweep.' },
    ],
    long: [{
      code: true,
      prompt: 'Write set_bnd(b, x) including the corners, and lin_solve(). Then explain what the sign flip does physically and how lin_solve is reused by both diffuse() and project().',
      points: [
        'Left/right walls: x[0][j] = ±x[1][j], x[N+1][j] = ±x[N][j], negated when b == 1',
        'Top/bottom walls: negated when b == 2',
        'Corners: average of the two neighbouring border cells',
        'lin_solve: Gauss–Seidel sweeps of (x0 + a·neighbours) / c with set_bnd each sweep',
        'Mirrored values average to zero at the wall, so no flow goes through it',
        'diffuse uses a = dt·diff·N², c = 1 + 4a; project uses a = 1, c = 4 for the pressure',
      ],
      related: ['stam-overview', 'stam-project'],
    }],
  },
  {
    id: 'code-project', title: 'Code: project() and the divergence test',
    topics: ['Stam\'s divergence line and why it is scaled by −h/2', 'lin_solve(0, p, div, 1, 4) as the Poisson solve', 'Subtracting the pressure gradient and fixing the walls', 'Measuring divergence before and after for several iteration counts', 'Timing vel_step on the Mac and the board'],
    body: R`
<p>Background: <a href="#stam-project">Diffusion, projection, linear solvers</a>, <a href="#math-divcurl">Divergence, curl, Laplacian</a>.</p>
<p><b>Files:</b> <code>components/sim/fluid.c</code>, <code>test/test_sim.c</code>.</p>
<p><b>Write:</b> <code>void project(float *u, float *v, float *p, float *div);</code> and <code>vel_step</code>, <code>dens_step</code> from <a href="#stam-overview">the overview</a>.</p>
<p><b>Steps.</b></p>
<ol>
<li><code>h = 1.0f / N</code>. For interior cells: <code>div = -0.5f * h * (u(i+1) - u(i-1) + v(j+1) - v(j-1))</code>, <code>p = 0</code>.</li>
<li><code>set_bnd(0, div); set_bnd(0, p);</code> then <code>lin_solve(0, p, div, 1, 4, iters)</code>.</li>
<li>Subtract the gradient: <code>u -= 0.5f * (p(i+1) - p(i-1)) / h</code>, and the same for v with j.</li>
<li><code>set_bnd(1, u); set_bnd(2, v);</code></li>
</ol>
<p><b>Test:</b> fill u, v with random numbers, print the largest divergence (your <code>divergence()</code> from milestone 2), call <code>project</code>, print it again. It should drop by at least 10× at 20 iterations; print the numbers for 5, 10, 20 and 40 iterations.</p>
<p><b>Timing:</b> measure the time per <code>vel_step</code> at N = 48 and N = 64 (Mac: <code>clock()</code>; board: <code>esp_timer_get_time()</code>) and put a small table in the README.</p>
<p><b>Common bugs:</b> the sign of <code>div</code> (Stam stores minus the divergence times h/2); forgetting <code>p = 0</code> before solving; mixing h = 1/N with grid units in the gradient.</p>`,
    links: [
      { label: 'Stam GDC 2003 paper (PDF)', url: 'http://graphics.cs.cmu.edu/nsp/course/15-464/Fall09/papers/StamFluidforGames.pdf', note: 'project() source' },
      { label: 'GPU Gems ch. 38', url: 'https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu', note: 'projection' },
    ],
    quiz: [
      { q: 'Type the C line that subtracts the pressure gradient from <code>u</code> at (i,j), Stam style, with spacing <code>h</code>.', typed: loose('u[IX(i,j)] -= 0.5 * (p[IX(i+1,j)] - p[IX(i-1,j)]) / h;', 'u[IX(i,j)] -= (p[IX(i+1,j)] - p[IX(i-1,j)]) / (2*h);', 'u[IX(i,j)] -= 0.5 * (p[IX(i+1,j)] - p[IX(i-1,j)]) * N;'), show: 'u[IX(i,j)] -= 0.5f * (p[IX(i+1,j)] - p[IX(i-1,j)]) / h;', explain: 'A central difference of p, removed from the velocity.' },
      { q: 'Put project() in order:', order: ['Compute the divergence of every interior cell and set p to 0', 'Fix the borders of div and p with set_bnd', 'Solve for p with lin_solve', 'Subtract the gradient of p from u and v', 'Fix the velocity borders with set_bnd'], explain: 'Measure, solve, subtract, then the walls.' },
      { q: 'Your test prints max divergence 3.1 before and 2.9 after project(). What is the most likely cause?', choices: ['The gradient is subtracted with the wrong sign or scale, so it does not cancel the divergence', 'Too many iterations', 'The test used random numbers', 'set_bnd was called'], answer: 0, explain: 'A correct project at 20 iterations removes most of it; check the signs against Stam.' },
      { q: 'Which call makes the Gauss–Seidel solver solve for pressure?', choices: ['lin_solve(0, p, div, 1, 4, iters)', 'lin_solve(1, u, u0, a, 1 + 4 * a, iters)', 'set_bnd(0, p)', 'advect(0, p, div, u, v, dt)'], answer: 0, explain: 'a = 1 and c = 4 turn the same solver into the Poisson solve.' },
    ],
    long: [{
      code: true,
      prompt: 'Write project(u, v, p, div) and a test that prints the largest divergence before and after it for several iteration counts. Then explain what the numbers should look like and how you will pick the iteration count on the ESP32.',
      points: [
        'div = −0.5·h·(u(i+1) − u(i−1) + v(j+1) − v(j−1)), p = 0, then set_bnd(0, …) on both',
        'lin_solve(0, p, div, 1, 4, iters)',
        'u −= 0.5·(p(i+1) − p(i−1))/h, v −= 0.5·(p(j+1) − p(j−1))/h, then set_bnd(1, u), set_bnd(2, v)',
        'The test reuses divergence() from milestone 2 on random fields and prints a table of iterations vs remaining divergence',
        'Divergence drops more with more iterations, with diminishing returns',
        'On the ESP32 pick the fewest iterations that still look incompressible at the target frame rate',
      ],
      related: ['stam-project', 'math-divcurl', 'esp-compute'],
    }],
  },
  {
    id: 'code-mac-labels', title: 'Code: the staggered grid and cell labels',
    topics: ['The staggered grid\'s array sizes for u and v', 'Marking cells outside the circle as solid with s = 0', 'Resetting labels each frame and marking fluid from particles', 'Clamping particle cell indices', 'Testing that no fluid cell is outside the tank'],
    body: R`
<p>Background: <a href="#water-freesurface">Water and air: free surfaces</a>, <a href="#part-flip">FLIP water</a>. Port the grid part of Ten Minute Physics #18 to C.</p>
<p><b>File:</b> <code>components/sim/flip.c</code> (and <code>flip.h</code>).</p>
<p><b>Write:</b></p>
<pre><code>#define G 64                         // cells across the tank, h = 1.0f / G
enum { FLUID = 0, AIR = 1, SOLID = 2 };
typedef struct {
  float u[(G + 1) * G], v[G * (G + 1)];   // u on vertical faces, v on horizontal faces
  float du[(G + 1) * G], dv[G * (G + 1)]; // weight sums for the transfer
  float prev_u[(G + 1) * G], prev_v[G * (G + 1)];
  float s[G * G];                     // 0 = solid, 1 = open
  unsigned char type[G * G];
  float density[G * G];
} grid_t;
void grid_init(grid_t *g);           // s from the circle
void grid_label(grid_t *g, const parts_t *p);</code></pre>
<p><b>Steps.</b></p>
<ol>
<li><code>grid_init</code>: a cell is solid (<code>s = 0</code>) if its centre \(((i+0.5)h,\ (j+0.5)h)\) is farther than \(0.5\) from (0.5, 0.5); otherwise <code>s = 1</code>.</li>
<li><code>grid_label</code>, every frame: each cell becomes SOLID if <code>s == 0</code>, else AIR.</li>
<li>Then for each particle, the cell <code>(int)(px / h), (int)(py / h)</code> becomes FLUID if it was AIR.</li>
</ol>
<p><b>Test:</b> no cell outside the circle is ever FLUID; the number of FLUID cells is about (particle area) / h².</p>
<p><b>Done when:</b> solid, fluid and air are set every frame and the round wall is solid.</p>
<p><b>Common bugs:</b> labelling cells outside the circle as AIR (water falls into the corners); a particle exactly on the edge giving index G (clamp to G − 1); forgetting to reset FLUID to AIR each frame.</p>`,
    links: [
      { label: 'Ten Minute Physics 18: FLIP water (video)', url: 'https://www.youtube.com/watch?v=XmzBREkK8kY', note: 'grid set-up and cell types' },
      { label: 'Ten Minute Physics tutorials page (code)', url: 'https://matthias-research.github.io/pages/tenMinutePhysics/' },
    ],
    quiz: [
      { q: 'Type the C expression for the column index <code>i</code> of the cell holding particle <code>k</code>, with cell size <code>h</code>.', typed: loose('i = (int)(px[k] / h);', 'int i = (int)(px[k] / h);', 'i = (int)floorf(px[k] / h);'), show: 'i = (int)(px[k] / h);', explain: 'Divide by the cell size and drop the fraction.' },
      { q: 'G = 64. How many u values are stored (u lives on the vertical faces)?', numeric: 4160, tol: 0, explain: '(G + 1) × G = 65 × 64.' },
      { q: 'The water drains into the four corners of the square grid. Which label is wrong?', choices: ['Cells outside the circle must be SOLID, not AIR', 'Fluid cells must be SOLID', 'Air cells must be FLUID', 'None'], answer: 0 },
      { q: 'Put the labelling in order:', order: ['Mark every cell outside the circle as SOLID (once, at start-up)', 'Each frame, reset every non-solid cell to AIR', 'Mark each cell that holds a particle as FLUID', 'Run the pressure solve on the FLUID cells'], explain: 'Labels are recomputed every frame from where the particles are.' },
    ],
    long: [{
      code: true,
      prompt: 'Write grid_init() and grid_label() for the round tank on a G×G grid. Then explain why the cell types are recomputed every frame and where u and v live on a staggered (MAC) grid.',
      points: [
        'Cell centre ((i+0.5)h, (j+0.5)h); solid (s = 0) when its distance from (0.5, 0.5) is more than 0.5',
        'Each frame: SOLID where s == 0, else AIR; then FLUID for every cell containing a particle, with indices clamped to 0…G−1',
        'The water moves, so which cells are fluid changes each frame; this is what makes the free surface',
        'u lives on vertical faces ((G+1)×G values), v on horizontal faces (G×(G+1)), pressure at cell centres',
        'Staggering lets the divergence of a cell use the four faces directly',
      ],
      related: ['water-freesurface', 'part-flip', 'disc-fd'],
    }],
  },
  {
    id: 'code-p2g-g2p', title: 'Code: particles to grid and back (FLIP/PIC)',
    topics: ['The half-cell offset for each face grid', 'Bilinear weights and weight sums in the transfer', 'Saving prev before the pressure solve', 'FLIP = old velocity + grid change; PIC = new grid velocity', 'Testing that a uniform velocity survives the round trip'],
    body: R`
<p>Background: <a href="#part-flip">FLIP water: one frame, step by step</a> (steps 4 and 6).</p>
<p><b>File:</b> <code>components/sim/flip.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>void p2g(grid_t *g, const parts_t *p);
void g2p(const grid_t *g, parts_t *p, float flip_ratio);</code></pre>
<p><b>Steps for u in <code>p2g</code></b> (v is the same with the half-cell offset in x instead of y):</p>
<ol>
<li>Zero <code>u</code> and <code>du</code>.</li>
<li>For each particle: \(x = p_x\), \(y = p_y - h/2\) (u sits half a cell down from the face corner). <code>i0 = (int)(x / h)</code>, <code>tx = x / h - i0</code>, and the same in y; clamp the indices.</li>
<li>Weights <code>w00 = (1 - tx)(1 - ty)</code>, <code>w10 = tx(1 - ty)</code>, <code>w01 = (1 - tx)ty</code>, <code>w11 = tx·ty</code>. Add <code>w·vx</code> to <code>u</code> and <code>w</code> to <code>du</code> at the 4 faces.</li>
<li>Divide <code>u</code> by <code>du</code> wherever <code>du > 0</code>. Copy <code>u</code> to <code>prev_u</code> (for FLIP later).</li>
</ol>
<p><b>Steps in <code>g2p</code></b>, after the pressure solve: sample the grid at each particle with the same weights, using only faces next to a non-air cell. <code>pic</code> = the sampled new velocity; <code>flip = vx + (new − prev)</code> sampled; <code>vx = flip_ratio * flip + (1 - flip_ratio) * pic</code>.</p>
<p><b>Test:</b> all particles with the same velocity (1, 0): after p2g every face with weight has u = 1; after g2p with no pressure solve every particle still has vx = 1 for any flip ratio.</p>
<p><b>Common bugs:</b> forgetting the half-cell offset (water drifts sideways); dividing by a zero weight; computing FLIP from the new grid only, which is just PIC.</p>`,
    links: [
      { label: 'Ten Minute Physics 18: FLIP water (video)', url: 'https://www.youtube.com/watch?v=XmzBREkK8kY', note: 'transferVelocities' },
      { label: 'Bridson & Müller course notes (PDF)', url: 'https://www.cs.ubc.ca/~rbridson/fluidsimulation/fluids_notes.pdf', note: 'PIC/FLIP section' },
    ],
    quiz: [
      { q: 'Type the C line for the bilinear weight <code>w11</code> from fractions <code>tx</code> and <code>ty</code>.', typed: loose('w11 = tx * ty;', 'w11 = ty * tx;', 'float w11 = tx * ty;'), show: 'w11 = tx * ty;', explain: 'The far corner gets the product of both fractions.' },
      { q: 'A particle has tx = 0.25, ty = 0.5. What is its weight w00 on the near corner?', numeric: 0.375, tol: 0.0001, explain: '(1 − 0.25)(1 − 0.5).' },
      { q: 'Spot the bug:<pre><code>pic  = sample(g->u, px[k], py[k]);\nflip = sample(g->u, px[k], py[k]);\nvx[k] = 0.9f * flip + 0.1f * pic;</code></pre>', choices: ['flip must be the old particle velocity plus the grid change (new − prev), not the new grid value again', 'The ratio should be 0.1 FLIP', 'pic must use prev_u', 'Nothing'], answer: 0, explain: 'As written it is pure PIC: syrupy water.' },
      { q: 'Put the transfer steps in order:', order: ['Zero the grid velocities and weight sums', 'Splat each particle\'s velocity onto its 4 nearest faces', 'Divide by the weight sums and save a copy as prev', 'Run the pressure solve', 'Sample new and prev at each particle and blend FLIP with PIC'], explain: 'prev must be saved before the pressure solve changes the grid.' },
    ],
    long: [{
      code: true,
      prompt: 'Write the u half of p2g() and g2p() with the FLIP/PIC blend. Then explain why the half-cell offset is needed, and what the water looks like at flip_ratio 0, 0.9 and 1.',
      points: [
        'p2g: offset y by h/2 for u faces, i0 = (int)(x/h), tx = x/h − i0, clamp indices',
        'Accumulate w·vx and w into the 4 faces; divide where the weight sum > 0; save prev_u',
        'g2p: sample new and prev with the same weights, skipping faces that only touch air',
        'flip = vx + (new − prev), pic = new, vx = r·flip + (1 − r)·pic',
        'u is stored on faces, not cell centres, so positions must be shifted to the face grid',
        '0 = PIC: smooth and syrupy; 0.9: lively but stable; 1 = pure FLIP: noisy',
      ],
      related: ['part-flip', 'stam-advect'],
    }],
  },
  {
    id: 'code-pressure-fluid', title: 'Code: the pressure solve on fluid cells',
    topics: ['Updating only fluid cells', 'Counting open neighbours with s', 'Outflow div from the four faces, minus the drift term', 'pr = −div / st × over_relax and moving each face by ±s·pr', 'Why air acts as p = 0 and solid faces stay still'],
    body: R`
<p>Background: <a href="#water-freesurface">Water and air</a>, <a href="#stam-project">Diffusion, projection, linear solvers</a>. This is Ten Minute Physics' <code>solveIncompressibility</code>: Gauss–Seidel that updates the velocities directly.</p>
<p><b>File:</b> <code>components/sim/flip.c</code>.</p>
<p><b>Write:</b> <code>void solve_pressure(grid_t *g, int iters, float over_relax, float rest_density);</code></p>
<p><b>Steps, repeated <code>iters</code> times, for every cell that is FLUID:</b></p>
<ol>
<li>Open neighbours: <code>sx0 = s(i-1,j), sx1 = s(i+1,j), sy0 = s(i,j-1), sy1 = s(i,j+1)</code>; <code>st = sx0 + sx1 + sy0 + sy1</code>; skip if <code>st == 0</code>.</li>
<li>Outflow: <code>div = u(i+1,j) - u(i,j) + v(i,j+1) - v(i,j)</code>.</li>
<li>Drift (next lesson): if <code>rest_density > 0</code> and the cell's density is above it, <code>div -= k * (density - rest_density)</code>.</li>
<li><code>pr = -div / st * over_relax</code> (over_relax ≈ 1.9).</li>
<li><code>u(i,j) -= sx0 * pr; u(i+1,j) += sx1 * pr; v(i,j) -= sy0 * pr; v(i,j+1) += sy1 * pr;</code></li>
</ol>
<p>Air neighbours have <code>s = 1</code> but are never solved, so they act as pressure 0. Solid neighbours have <code>s = 0</code>, so their face never moves.</p>
<p><b>Test:</b> random velocities in a pool of fluid cells: the largest outflow drops at least 10× after 50 iterations.</p>
<p><b>Common bugs:</b> looping over AIR cells too (no surface forms); the sign of <code>pr</code>; an over-relaxation of 2 or more, which diverges.</p>`,
    links: [
      { label: 'Ten Minute Physics 18: FLIP water (video)', url: 'https://www.youtube.com/watch?v=XmzBREkK8kY', note: 'solveIncompressibility' },
      { label: 'Wikipedia: Successive over-relaxation', url: 'https://en.wikipedia.org/wiki/Successive_over-relaxation' },
    ],
    quiz: [
      { q: 'Type the C line for the pressure correction <code>pr</code> from <code>div</code>, the open-neighbour count <code>st</code> and <code>over_relax</code>.', typed: loose('pr = -div / st * over_relax;', 'pr = -over_relax * div / st;', 'float pr = -div / st * over_relax;'), show: 'pr = -div / st * over_relax;', explain: 'Share the correction among the open faces, pushed a little past exact (over-relaxation).' },
      { q: 'A fluid cell has outflow div = 0.6, all four neighbours open, over_relax = 1. How much does u(i+1,j) change?', numeric: -0.15, tol: 0.0001, explain: 'pr = −0.6 / 4 = −0.15, and u(i+1,j) += pr.' },
      { q: 'Your water has no surface and hangs in the air like jelly. Which bug fits?', choices: ['The loop solves AIR cells as well as FLUID cells', 'over_relax is 1.9', 'Solid cells have s = 0', 'The loop runs 40 times'], answer: 0, explain: 'Air must stay at pressure 0, so it is never solved.' },
      { q: 'Put one fluid-cell update in order:', order: ['Skip the cell unless it is FLUID', 'Count the open neighbours st', 'Compute the outflow div (minus the drift term)', 'Compute pr = −div / st × over_relax', 'Move the four face velocities by pr, scaled by each face\'s s'], explain: 'Faces next to solid cells are scaled by s = 0, so they stay put.' },
    ],
    long: [{
      code: true,
      prompt: 'Write solve_pressure() for the FLIP grid. Then explain how this one loop gives a free surface at air cells and no flow through the round wall, and how you would choose iters on the ESP32.',
      points: [
        'Only FLUID cells are updated; st = sum of the four neighbour s values; skip if 0',
        'div = u(i+1) − u(i) + v(j+1) − v(j), minus k·(density − rest) when over-full',
        'pr = −div / st · over_relax (≈1.9); faces move by ±s·pr',
        'Air neighbours have s = 1 and are never solved, so they behave as p = 0: the free surface',
        'Solid neighbours have s = 0, so their face velocity stays zero: no flow through the wall',
        'Fewer iterations are faster but leave the water slightly compressible; tune for the frame budget',
      ],
      related: ['water-freesurface', 'stam-project', 'esp-compute'],
    }],
  },
  {
    id: 'code-separate-drift', title: 'Code: keeping the water\'s volume',
    topics: ['Building a spatial hash grid with counts and prefix sums', 'Pushing overlapping pairs apart, half each', 'Splatting particles to get cell density', 'Measuring rest density after the water settles', 'Tests for count, containment and volume'],
    body: R`
<p>Background: <a href="#part-flip">FLIP water</a> (steps 2 and 5).</p>
<p><b>File:</b> <code>components/sim/flip.c</code>, tests in <code>test/test_sim.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>void push_apart(parts_t *p, float radius, int iters);   // uses a spatial hash grid
void update_density(grid_t *g, const parts_t *p);      // particles per cell, bilinear
float rest_density;                                     // average density of fluid cells on the first frame</code></pre>
<p><b>Steps.</b></p>
<ol>
<li><b>Hash grid:</b> cells of size \(2r\). Count particles per cell, prefix-sum the counts, then fill one array of particle indices sorted by cell.</li>
<li><b>Push apart:</b> for each particle, check its own and the 8 neighbouring hash cells; if two particles are closer than \(2r\), move each half the overlap apart along the line between them.</li>
<li><b>Density:</b> splat each particle onto cell centres with the bilinear weights from <a href="#code-p2g-g2p">the transfer lesson</a>.</li>
<li>On the first frame, <code>rest_density</code> = the average density over FLUID cells. <code>solve_pressure</code> uses it for the drift term.</li>
</ol>
<p><b>Tests</b> (1000 steps, gravity rotating slowly): the particle count never changes; every particle is inside the circle; the number of FLUID cells stays within 5% of its starting value. Print all three with PASS/FAIL and put the output in the README.</p>
<p><b>Common bugs:</b> checking all pairs (n² is far too slow on the ESP32); moving only one of the two particles; a rest density measured before the water settles.</p>`,
    links: [
      { label: 'Ten Minute Physics 11: Finding overlaps among thousands of objects (video)', url: 'https://www.youtube.com/watch?v=D2M8jTtKi44', note: 'the spatial hash' },
      { label: 'Ten Minute Physics 18: FLIP water (video)', url: 'https://www.youtube.com/watch?v=XmzBREkK8kY', note: 'pushParticlesApart and the drift term' },
    ],
    quiz: [
      { q: 'Two particles are 0.012 apart and r = 0.01. How far is each one moved?', numeric: 0.004, tol: 0.0001, explain: 'Overlap = 2r − d = 0.008; each moves half.' },
      { q: 'Type the C line for the overlap <code>s</code> of two particles at distance <code>d</code> with radius <code>r</code>, moved half each.', typed: loose('s = 0.5 * (2 * r - d) / d;', 's = 0.5f * (2.0f * r - d) / d;', 's = (2 * r - d) / (2 * d);'), show: 's = 0.5f * (2.0f * r - d) / d;', explain: 'Divided by d so that multiplying the offset vector (dx, dy) gives the move.' },
      { q: 'Why use a spatial hash grid instead of checking every pair?', choices: ['Each particle only checks a few neighbours, so the cost grows like n instead of n²', 'It makes particles bigger', 'It removes the need for collisions', 'C has no nested loops'], answer: 0 },
      { q: 'Put the volume-keeping steps in order:', order: ['Build the hash grid of particles', 'Push overlapping particles apart', 'Splat particles to get each cell\'s density', 'Use density minus rest density as extra outflow in the pressure solve'], explain: 'Separation fixes clumps; the drift term pushes water out of over-full cells.' },
    ],
    long: [{
      code: true,
      prompt: 'Write the three volume tests (count, containment, fluid-cell count within 5%) for a 1000-step run with rotating gravity. Then explain what each test would catch if it failed.',
      points: [
        'Run the full FLIP frame 1000 times while the gravity angle turns slowly',
        'Count: p->n equals its starting value after every step',
        'Containment: every particle\'s distance from the centre ≤ R + epsilon',
        'Volume: count FLUID cells after the water settles and compare to the start within 5%',
        'Count failure = particles lost or duplicated; containment = wall collision bug; volume = missing drift or push-apart',
      ],
      related: ['part-flip', 'water-freesurface', 'tool-c'],
    }],
  },
  {
    id: 'code-imu-driver', title: 'Code: the QMI8658 driver',
    topics: ['Finding the I2C address and checking WHO_AM_I', 'The control register writes and their order', 'One 12-byte burst read and int16 conversion', 'Scaling, axis mapping and gyro bias', 'Low-pass filtering the readings'],
    body: R`
<p>Background: <a href="#imu-read">Reading the QMI8658</a>. The register values are all in that lesson.</p>
<p><b>Files:</b> <code>main/imu.c</code>, <code>main/imu.h</code> (board code, not in the sim component).</p>
<p><b>Write:</b></p>
<pre><code>esp_err_t imu_init(void);                       // returns an error if WHO_AM_I != 0x05
void imu_read(float acc[3], float gyro[3]);     // m/s² and rad/s, screen axes, bias removed, filtered
void imu_calibrate(int samples);                // board must be still</code></pre>
<p><b>Steps.</b></p>
<ol>
<li>I2C master bus on the board's SDA/SCL pins; try address 0x6B, then 0x6A.</li>
<li>Check WHO_AM_I (0x00) = 0x05. Write CTRL1 (0x02) = 0x40, CTRL2 (0x03) = ±4 g | rate, CTRL3 (0x04) = ±512 °/s | rate, CTRL7 (0x08) = 0x03.</li>
<li>Burst-read 12 bytes from 0x35: ax, ay, az, gx, gy, gz, each low byte first.</li>
<li>Scale: acc × 9.81 / 8192, gyro / 64 × π/180.</li>
<li>Map sensor axes to screen axes with your measured signs.</li>
<li><code>imu_calibrate</code>: average 500 gyro readings at rest; subtract them from then on.</li>
<li>Low-pass both: <code>f += beta * (raw - f)</code>, beta ≈ 0.2.</li>
</ol>
<p><b>Test on the board:</b> face up and still, |acc| ≈ 9.81 on the axis out of the screen and the gyro reads about 0 after calibration. Log a line per second.</p>
<p><b>Common bugs:</b> the wrong I2C address; reading each axis with a separate transaction (slow and tearing between axes); casting to <code>int16_t</code> after the shift instead of on the combined value.</p>`,
    links: [
      { label: 'QMI8658A datasheet (Waveshare mirror, PDF)', url: 'https://files.waveshare.com/wiki/common/QMI8658A.pdf' },
      { label: 'ESP-IDF: I2C driver', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/peripherals/i2c.html' },
    ],
    quiz: [
      { q: 'Type the C line that converts raw accel <code>ax</code> (±4 g) to m/s² in <code>acc[0]</code>.', typed: loose('acc[0] = ax * 9.81 / 8192;', 'acc[0] = ax / 8192.0 * 9.81;', 'acc[0] = 9.81 * ax / 8192;', 'acc[0] = ax * (9.81 / 8192);'), show: 'acc[0] = ax * 9.81f / 8192.0f;', explain: '8192 LSB per g at ±4 g.' },
      { q: 'Put the driver start-up in order:', order: ['Set up the I2C bus and find the address', 'Check WHO_AM_I reads 0x05', 'Turn on auto-increment (CTRL1 = 0x40)', 'Set the ranges and rates (CTRL2, CTRL3)', 'Enable accel and gyro (CTRL7 = 0x03)', 'Average the gyro at rest for the bias'], explain: 'Check identity before writing settings; calibrate last.' },
      { q: 'After calibration the still board reads gyro z = 0.02 rad/s. What does that do to the water?', choices: ['It slowly spins: about 1.1°/s of fake rotation; recalibrate or average more samples', 'Nothing visible', 'The water freezes', 'Gravity doubles'], answer: 0 },
      { q: 'With beta = 0.2, the filter value is 0 and a raw reading of 10 arrives. The new value?', numeric: 2, tol: 0, explain: '0 + 0.2·(10 − 0).' },
    ],
    long: [{
      code: true,
      prompt: 'Write imu_read(): one 12-byte burst read from 0x35, conversion to int16, scaling to m/s² and rad/s, axis mapping, bias removal and low-pass filtering. Then explain how you found your axis mapping and what goes wrong if one sign is wrong.',
      points: [
        'One i2c_master_transmit_receive of register 0x35 into a 12-byte buffer',
        'Each value = (int16_t)((b[2k+1] << 8) | b[2k])',
        'acc × 9.81/8192 (±4 g), gyro / 64 × π/180 (±512 °/s)',
        'Map sensor axes to screen axes with fixed signs measured by standing the board on each edge',
        'Subtract the gyro bias, then f += β(raw − f) on every axis',
        'A wrong sign makes water flow uphill or spin the wrong way, which is easy to spot',
      ],
      related: ['imu-read', 'imu-forces', 'tool-idf'],
    }],
  },
  {
    id: 'code-imu-forces', title: 'Code: tilt and spin forces in the sim',
    topics: ['The forces_t inputs: g_eff, ω and α', 'Computing α from filtered ω', 'Adding gravity, Euler, centrifugal and Coriolis per particle', 'Scaling IMU values into sim units', 'Checking each force\'s sign on the real board'],
    body: R`
<p>Background: <a href="#imu-forces">Tilt and spin: forces in the device's frame</a>. The formulas are there; this page wires them in.</p>
<p><b>Files:</b> <code>components/sim/flip.c</code> (forces), <code>main/main.c</code> (feeding IMU data in).</p>
<p><b>Write:</b></p>
<pre><code>typedef struct { float gx, gy;   // effective gravity, sim units, already scaled
                 float w, alpha; // spin rate and its change, rad/s and rad/s²
} forces_t;
void parts_integrate_forces(parts_t *p, const forces_t *f, float dt);</code></pre>
<p><b>Steps.</b></p>
<ol>
<li>In <code>main.c</code>: \(\mathbf{g}_{\text{eff}} = -\mathbf{f}\) from the filtered accelerometer (x and y only), times your sim scale factor.</li>
<li>\(\omega\) = filtered gyro z; \(\alpha = (\omega - \omega_{prev}) / \Delta t\), filtered again.</li>
<li>In the integrate step, for each particle with \(\mathbf{r}\) = position minus the centre: add gravity, Euler \((\alpha r_y, -\alpha r_x)\), centrifugal \(\omega^2\mathbf{r}\) and Coriolis \((2\omega v_y, -2\omega v_x)\), all times dt, to the velocity.</li>
<li>Use the same axis and sign convention as the formulas in the lesson; flip signs only after a test shows they're wrong.</li>
</ol>
<p><b>Test:</b> desktop: w = 2 rad/s constant, no gravity: particles drift outward (centrifugal). Board: flick it clockwise and the water lags behind (Euler); tilt left and the surface stays level with the real ground.</p>
<p><b>Common bugs:</b> using the raw accelerometer as gravity without the minus sign (water floats up); \(\alpha\) from unfiltered gyro (jittery water); forgetting to scale the IMU into sim units.</p>`,
    links: [
      { label: 'Wikipedia: Fictitious force', url: 'https://en.wikipedia.org/wiki/Fictitious_force' },
      { label: 'Wikipedia: Rotating reference frame', url: 'https://en.wikipedia.org/wiki/Rotating_reference_frame' },
    ],
    quiz: [
      { q: 'Type the C line that adds the centrifugal force to <code>vx[k]</code> over <code>dt</code>, with spin <code>w</code> and offset <code>rx</code>.', typed: loose('vx[k] += w * w * rx * dt;', 'vx[k] += dt * w * w * rx;', 'vx[k] += rx * w * w * dt;'), show: 'vx[k] += w * w * rx * dt;', explain: 'ω²r points outward from the centre.' },
      { q: 'ω = 2 rad/s, a particle 0.3 from the centre. Centrifugal acceleration?', numeric: 1.2, tol: 0.0001, explain: '2² × 0.3.' },
      { q: 'The water climbs to the top of the screen when the board is upright. Most likely bug?', choices: ['The minus sign is missing: g_eff = −(accelerometer reading)', 'Coriolis is too strong', 'The low-pass beta is too small', 'The grid is too coarse'], answer: 0, explain: 'At rest the accelerometer points up, so gravity is its opposite.' },
      { q: 'Put the force pipeline in order:', order: ['Read and filter the IMU', 'Compute g_eff = −f and scale it to sim units', 'Compute α from the change in filtered ω', 'Add gravity, Euler, centrifugal and Coriolis to each particle\'s velocity', 'Move the particles'], explain: 'Forces change velocity first, then positions move.' },
    ],
    long: [{
      code: true,
      prompt: 'Write parts_integrate_forces() with gravity and the three spin forces, and the main.c code that fills forces_t from the IMU. Then explain how you will check each force\'s sign on the real board.',
      points: [
        'g_eff = −f (x, y), scaled by the chosen sim factor',
        'α from the difference of filtered ω over dt, filtered again',
        'Per particle: r = position − centre; add (g + Euler + ω²r + Coriolis)·dt to v using the lesson\'s formulas',
        'Gravity check: still board, the surface is level with the real ground at any tilt',
        'Euler check: flick clockwise, water lags behind; centrifugal: spin fast, water climbs the wall',
      ],
      related: ['imu-forces', 'imu-read', 'part-flip'],
    }],
  },
  {
    id: 'code-device-port', title: 'Code: the FLIP sim on the board',
    topics: ['Placing each buffer in internal RAM, PSRAM or DMA memory', 'Pinned sim and draw tasks', 'A snapshot copied under a lock so drawing never tears', 'Avoiding stack overflows and watchdog resets', 'Measuring and reporting fps, grid size and particle count'],
    body: R`
<p>Background: <a href="#esp-mem">Memory</a>, <a href="#esp-compute">Compute</a>, <a href="#disp-screen">Drawing water</a>.</p>
<p><b>File:</b> <code>main/main.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>static void sim_task(void *arg);      // core 1: IMU → forces → FLIP frame, at a fixed rate
static void draw_task(void *arg);     // core 0: copy particles, draw strips, send by DMA
static float draw_px[NP], draw_py[NP];
static SemaphoreHandle_t snap_lock;   // guards the copy</code></pre>
<p><b>Steps.</b></p>
<ol>
<li>Memory: allocate <code>grid_t</code> and <code>parts_t</code> with <code>heap_caps_malloc(…, MALLOC_CAP_INTERNAL)</code> if they fit; strips with <code>MALLOC_CAP_DMA</code>. Print the free heap at start-up and check every pointer.</li>
<li>Start both tasks with <code>xTaskCreatePinnedToCore</code>.</li>
<li>At the end of each sim frame: take <code>snap_lock</code>, copy positions into <code>draw_px/draw_py</code>, give it back.</li>
<li><code>draw_task</code>: take the lock, copy the snapshot locally, release; draw dots (or fluid cells) in strips, black outside the circle; send each strip.</li>
<li>Measure sim time and draw time separately; log fps, G and particle count.</li>
</ol>
<p><b>Done when:</b> the README gives fps, grid size, particle count, where each buffer lives and why, which core does what, plus a video.</p>
<p><b>Common bugs:</b> drawing straight from the arrays the sim is writing (tearing, half-moved water); a stack too small for <code>sim_task</code> (crash with "stack overflow"); the task watchdog firing because a task never yields (<code>vTaskDelay(1)</code> or block on the lock).</p>`,
    links: [
      { label: 'ESP-IDF: FreeRTOS (tasks, semaphores)', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/system/freertos_idf.html' },
      { label: 'ESP-IDF: Heap memory allocation', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/system/mem_alloc.html' },
    ],
    quiz: [
      { q: 'Type the FreeRTOS call that starts <code>draw_task</code>, named "draw", with a 6144-byte stack, no parameter, priority 4, no handle, on core 0.', typed: loose('xTaskCreatePinnedToCore(draw_task, "draw", 6144, NULL, 4, NULL, 0);'), show: 'xTaskCreatePinnedToCore(draw_task, "draw", 6144, NULL, 4, NULL, 0);', explain: 'Function, name, stack, parameter, priority, handle, core.' },
      { q: 'Particles: 2000, each with px, py, vx, vy as float. How many bytes?', numeric: 32000, tol: 0, explain: '2000 × 4 × 4 B.' },
      { q: 'The water on screen sometimes looks torn in half for one frame. Fix?', choices: ['Draw from a snapshot copied under a lock at the end of each sim frame', 'Use double', 'Lower the FLIP ratio', 'Use a bigger strip'], answer: 0, explain: 'The draw task was reading positions while the sim was updating them.' },
      { q: 'Put the board start-up in order:', order: ['Initialise the display and the IMU', 'Allocate the sim and strip buffers and check for NULL', 'Calibrate the gyro while the board is still', 'Create the lock and start both pinned tasks'], explain: 'Calibrate before the sim starts reading forces.' },
    ],
    long: [{
      code: true,
      prompt: 'Write sim_task and draw_task with the snapshot hand-off. Then explain your memory placement (which buffer in which RAM and why) and how you split the work between the two cores.',
      points: [
        'sim_task on one core: imu_read → forces → full FLIP frame → copy positions under the lock',
        'draw_task on the other: copy the snapshot under the lock, draw strips, esp_lcd_panel_draw_bitmap',
        'The lock is held only for the copy, so neither task waits long',
        'Hot sim arrays in internal SRAM if they fit; strip buffers DMA-capable; big or cold data in PSRAM',
        'Measured fps, sim and draw times are logged and reported',
      ],
      related: ['esp-mem', 'esp-compute', 'disp-screen'],
    }],
  },
  {
    id: 'code-3d-grid', title: 'Code: 3D grid and trilinear transfers',
    topics: ['Face array sizes and offsets for u, v and w', 'Trilinear weights from tx, ty, tz', 'A 3D tank shape marked solid', 'Using the full 3D gravity vector', 'Testing that the weights sum to 1 and uniform velocity survives'],
    body: R`
<p>Background: <a href="#3d-grid">3D grids, cost, rendering</a>. Start from your 2D <code>flip.c</code>; most of this step is adding a third index everywhere.</p>
<p><b>Files:</b> <code>components/sim3d/flip3d.c</code>, <code>flip3d.h</code>.</p>
<p><b>Write:</b></p>
<pre><code>#define G 32
#define CI(i, j, k) ((i) + G * ((j) + G * (k)))             // cell index
typedef struct { float *px, *py, *pz, *vx, *vy, *vz; int n; } parts3_t;
void p2g3(grid3_t *g, const parts3_t *p);
void g2p3(const grid3_t *g, parts3_t *p, float flip_ratio);
void grid3_init(grid3_t *g);   // solid outside the 3D tank shape
void parts3_integrate(parts3_t *p, const float gvec[3], float dt);</code></pre>
<p><b>Steps.</b></p>
<ol>
<li>Faces: u on x-faces (\((G+1)\,G\,G\)), v on y-faces, w on z-faces, each with its own half-cell offsets in the other two axes.</li>
<li>Trilinear weights from <code>tx, ty, tz</code>: 8 corners, e.g. <code>w000 = (1-tx)(1-ty)(1-tz)</code>, <code>w111 = tx·ty·tz</code>.</li>
<li>Tank shape: a cylinder (the round screen extruded to a depth) or a sphere; solid outside it.</li>
<li>Gravity is a full 3D vector from the accelerometer: x, y and z all used.</li>
<li>Allocate fields with the caller's allocator (PSRAM on the board).</li>
</ol>
<p><b>Test:</b> uniform particle velocity (1, 2, 3) survives p2g3 + g2p3 unchanged; the 8 weights of any particle add to 1 (to 1e-6).</p>
<p><b>Common bugs:</b> copying a 2D offset into the wrong axis; a cell index macro with the wrong stride (cells overlap); stack-allocating big 3D arrays (crash).</p>`,
    links: [
      { label: 'Mike Ash: Fluid Simulation for Dummies', url: 'https://mikeash.com/pyblog/fluid-simulation-for-dummies.html', note: 'Stam ported to 3D' },
      { label: 'Wikipedia: Trilinear interpolation', url: 'https://en.wikipedia.org/wiki/Trilinear_interpolation' },
    ],
    quiz: [
      { q: 'Type the C line for the trilinear weight <code>w000</code> from <code>tx</code>, <code>ty</code>, <code>tz</code>.', typed: loose('w000 = (1 - tx) * (1 - ty) * (1 - tz);', 'w000 = (1-tx)*(1-ty)*(1-tz);', 'float w000 = (1 - tx) * (1 - ty) * (1 - tz);'), show: 'w000 = (1 - tx) * (1 - ty) * (1 - tz);', explain: 'The near corner gets one minus each fraction.' },
      { q: 'tx = ty = tz = 0.5. What is each of the 8 weights?', numeric: 0.125, tol: 0 },
      { q: 'G = 32. How many u values on the x-faces?', numeric: 33792, tol: 0, explain: '33 × 32 × 32.' },
      { q: 'Put the 2D-to-3D port in order:', order: ['Add pz, vz and a k index to the particles and grid', 'Add the w faces with their own offsets', 'Switch the transfers to 8 trilinear weights', 'Use the full 3D gravity vector', 'Rerun the 2D tests in 3D'], explain: 'Data first, then transfers, then forces, then tests.' },
    ],
    long: [{
      code: true,
      prompt: 'Write the w-face part of p2g3() with trilinear weights. Then explain how the offsets differ for u, v and w faces, and why 3D needs much more memory than 2D.',
      points: [
        'w faces sit at z = k·h, centred in x and y: shift x and y by h/2, not z',
        'i0, j0, k0 = (int)(coord / h), fractions tx, ty, tz, clamped',
        'Add w·vz into the 8 faces and w into their weight sums; divide where the sum > 0',
        'u faces shift y and z; v faces shift x and z',
        'Memory scales as G³ per field: doubling G gives 8× the bytes',
      ],
      related: ['3d-grid', 'part-flip'],
    }],
  },
  {
    id: 'code-3d-pressure', title: 'Code: 7-point pressure solve and 3D tests',
    topics: ['Six open neighbours instead of four', 'Outflow over three axes', 'Moving all six faces by ±s·pr', '3D tests for count, containment and outflow', 'Why 3D may need more iterations'],
    body: R`
<p>Background: <a href="#3d-grid">3D grids</a>, <a href="#code-pressure-fluid">the 2D pressure solve</a>.</p>
<p><b>File:</b> <code>components/sim3d/flip3d.c</code>, tests in <code>test/test_sim3d.c</code>.</p>
<p><b>Write:</b> <code>void solve_pressure3(grid3_t *g, int iters, float over_relax, float rest_density);</code></p>
<p><b>Steps, for each FLUID cell:</b></p>
<ol>
<li>Six open-neighbour values: <code>sx0, sx1, sy0, sy1, sz0, sz1</code>; <code>st</code> = their sum; skip if 0.</li>
<li><code>div = u(i+1) - u(i) + v(j+1) - v(j) + w(k+1) - w(k)</code>, minus the drift term.</li>
<li><code>pr = -div / st * over_relax</code>, then move all six faces by <code>±s·pr</code>.</li>
</ol>
<p><b>Tests</b> (500 steps): particle count constant; every particle inside the tank; largest outflow after the solve at least 10× smaller than before. Print PASS/FAIL.</p>
<p><b>Done when:</b> it is the same algorithm as 2D with two more faces, and the tests are in the README.</p>
<p><b>Common bugs:</b> leaving <code>st</code> as a 4-neighbour count; forgetting the z faces in <code>div</code> (water leaks up and down); testing only in 2D-like set-ups where z never matters.</p>`,
    links: [
      { label: 'Bridson & Müller course notes (PDF)', url: 'https://www.cs.ubc.ca/~rbridson/fluidsimulation/fluids_notes.pdf', note: 'the pressure chapter covers 3D' },
    ],
    quiz: [
      { q: 'Type the C line for the 3D outflow <code>div</code> of cell (i,j,k) using face arrays read with <code>U(i,j,k)</code>, <code>V(…)</code>, <code>W(…)</code>.', typed: loose('div = U(i+1,j,k) - U(i,j,k) + V(i,j+1,k) - V(i,j,k) + W(i,j,k+1) - W(i,j,k);'), show: 'div = U(i+1,j,k) - U(i,j,k) + V(i,j+1,k) - V(i,j,k) + W(i,j,k+1) - W(i,j,k);', explain: 'Each axis: the far face minus the near face.' },
      { q: 'An interior fluid cell has all six neighbours open. What is st?', numeric: 6, tol: 0 },
      { q: 'Outflow 0.6, six open neighbours, over_relax 1. How much does each face change?', numeric: 0.1, tol: 0.0001, explain: '0.6 / 6; the far faces lose 0.1 and the near faces gain 0.1.' },
      { q: 'In your 3D test the water slowly sinks through the floor. Which bug fits?', choices: ['The w (z) faces are missing from div or are never moved', 'over_relax is 1.9', 'There are too many particles', 'The y axis is down'], answer: 0 },
    ],
    long: [{
      code: true,
      prompt: 'Write solve_pressure3() and the outflow test. Then explain what changes from the 2D version and why the iteration count may need to rise in 3D.',
      points: [
        'Six neighbour s values and st their sum; skip non-fluid cells and st == 0',
        'div over three axes, minus the drift term when over-full',
        'pr = −div / st · over_relax; six faces move by ±s·pr',
        'Test prints the largest outflow before and after and checks the drop',
        'More cells and neighbours mean information spreads more slowly, so more iterations for the same accuracy',
      ],
      related: ['3d-grid', 'stam-project', 'water-freesurface'],
    }],
  },
  {
    id: 'code-3d-budget', title: 'Code: the ESP32 memory budget and a slice view',
    topics: ['Counting every array a 3D FLIP allocates', 'How memory scales with G³', 'Fitting the sim into internal SRAM and PSRAM', 'Writing a slice image of a 3D grid', 'Showing the budget arithmetic in the README'],
    body: R`
<p>Background: <a href="#esp-mem">Memory</a>, <a href="#3d-grid">3D grids, cost, rendering</a>.</p>
<p><b>Files:</b> <code>desktop/main3d.c</code>, the README.</p>
<p><b>Write:</b></p>
<pre><code>size_t sim3_bytes(int G, int n_particles);   // every array you allocate
void write_slice_ppm(const char *path, const grid3_t *g, int k, int scale);  // one z-slice</code></pre>
<p><b>Steps.</b></p>
<ol>
<li><code>sim3_bytes</code>: add up every array: the face arrays and their weight sums and copies, cell types, density, particles (6 floats each).</li>
<li>Print a table for G = 24, 32, 40 with 4 to 8 particles per fluid cell.</li>
<li>Choose G and particle count for the ESP32: what fits in 8 MB PSRAM, and which hot arrays fit in internal SRAM.</li>
<li><code>write_slice_ppm</code>: draw the middle z-slice, fluid blue, air black, solid grey, for a video of the 3D sim.</li>
</ol>
<p><b>Done when:</b> the README shows the arithmetic, the chosen sizes and a slice (or projection) video.</p>
<p><b>Common bugs:</b> counting one field when you allocate three (u, prev_u, weights); forgetting the particles; ignoring the stacks and the display buffers in the budget.</p>`,
    links: [
      { label: 'ESP-IDF: Support for external RAM (PSRAM)', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-guides/external-ram.html' },
    ],
    quiz: [
      { q: 'One float per cell on a 32³ grid. How many KB?', numeric: 128, tol: 0, explain: '32768 × 4 B = 131072 B = 128 KB.' },
      { q: '8000 particles, each with 6 floats (position and velocity). How many bytes?', numeric: 192000, tol: 0 },
      { q: 'Type the C expression for the bytes of one cell-centred float field on a G³ grid.', typed: loose('G * G * G * sizeof(float)', '(size_t)G * G * G * sizeof(float)', 'sizeof(float) * G * G * G'), show: 'G * G * G * sizeof(float)', explain: 'Cells times bytes per value.' },
      { q: 'Going from G = 32 to G = 40 multiplies grid memory by about how much (2 decimals)?', numeric: 1.95, tol: 0.01, explain: '(40/32)³ = 1.953.' },
    ],
    long: [{
      code: true,
      prompt: 'Write sim3_bytes(G, n) counting every array your 3D FLIP allocates, and show the result for your chosen G and particle count. Then explain what goes in internal SRAM versus PSRAM and why.',
      points: [
        'Face arrays: 3 × (G+1)·G·G floats, times the copies kept (current, prev, weights)',
        'Cell arrays: types (1 byte), s, density (floats), G³ each',
        'Particles: n × 6 floats × 4 B',
        'Totals for G = 24/32/40 compared with ~512 KB internal and 8 MB PSRAM',
        'Hot, randomly accessed arrays in internal SRAM if they fit; large ones in PSRAM; DMA buffers internal',
      ],
      related: ['esp-mem', '3d-grid'],
    }],
  },
  {
    id: 'code-vec', title: 'Code: a small vec3 library',
    topics: ['A vec3 struct with inline helpers', 'Dot and cross products', 'Normalising safely when the length is 0', 'Rotating a vector with a 3×3 matrix', 'Testing each helper with known answers'],
    body: R`
<p>Background: <a href="#r-vectors">Vectors, dot and cross products for light</a>.</p>
<p><b>File:</b> <code>components/render/vec3.h</code> (header only, <code>static inline</code>).</p>
<p><b>Write:</b></p>
<pre><code>typedef struct { float x, y, z; } vec3;
static inline vec3  v3(float x, float y, float z);
static inline vec3  vadd(vec3 a, vec3 b), vsub(vec3 a, vec3 b), vscale(vec3 a, float s);
static inline float vdot(vec3 a, vec3 b);
static inline vec3  vcross(vec3 a, vec3 b);
static inline vec3  vnorm(vec3 a);     // returns a / |a|, guards |a| = 0
static inline vec3  vrot(const float m[9], vec3 a);  // 3×3 rotation matrix, row major</code></pre>
<p><b>Test</b> (<code>test/test_vec.c</code>): dot((1,2,3),(4,5,6)) = 32; cross(x̂, ŷ) = ẑ; |vnorm((3,4,0))| = 1; a rotation by 90° about z maps x̂ to ŷ.</p>
<p><b>Done when:</b> every renderer function uses these helpers (no hand-written dot products scattered around) and the tests pass.</p>
<p><b>Common bugs:</b> the cross product's middle term sign; normalising a zero vector (NaN spreads through the whole image); passing <code>double</code> constants.</p>`,
    links: [
      { label: 'Scratchapixel: Geometry (vectors, dot and cross products)', url: 'https://www.scratchapixel.com/lessons/mathematics-physics-for-computer-graphics/geometry/math-operations-on-points-and-vectors.html' },
    ],
    quiz: [
      { q: 'Type the C line for the z component of <code>c = a × b</code>.', typed: loose('c.z = a.x * b.y - a.y * b.x;', 'c.z = a.x*b.y - a.y*b.x;'), show: 'c.z = a.x * b.y - a.y * b.x;', explain: 'x·y minus y·x.' },
      { q: 'dot((1, 2, 3), (4, 5, 6))?', numeric: 32, tol: 0 },
      { q: 'Spot the bug:<pre><code>vec3 vnorm(vec3 a) {\n  float l = sqrtf(vdot(a, a));\n  return vscale(a, 1.0f / l);\n}</code></pre>', choices: ['If a is zero, 1/l is infinite and the result is NaN: guard l > 0', 'sqrtf should be sqrt', 'vdot is wrong here', 'Nothing'], answer: 0, explain: 'One NaN normal turns a pixel black and can spread through later maths.' },
      { q: 'Put the vec3 tests in order of what they depend on:', order: ['vdot on known vectors', 'vnorm (uses vdot) gives length 1', 'vcross of the axes', 'vrot by 90° about z (uses the matrix)'], explain: 'Test the building blocks before the functions built from them.' },
    ],
    long: [{
      code: true,
      prompt: 'Write vcross, vnorm (with the zero guard) and vrot. Then explain where each is used in the renderer: rays, normals, the light direction and the half vector.',
      points: [
        'cross: (a.y·b.z − a.z·b.y, a.z·b.x − a.x·b.z, a.x·b.y − a.y·b.x)',
        'vnorm divides by sqrtf(dot) and returns zero (or a default) when the length is 0',
        'vrot multiplies a row-major 3×3 matrix by the vector',
        'Rays: camera basis from cross products and normalised directions',
        'Normals from the gradient are normalised; the light is rotated into the device frame with vrot; the half vector is vnorm(l + v)',
      ],
      related: ['r-vectors', 'r-camera', 'r-lighting'],
    }],
  },
  {
    id: 'code-rays', title: 'Code: one ray per pixel',
    topics: ['Building the camera basis once with cross products', 'Pixel centres to screen coordinates from −1 to 1', 'Skipping pixels outside the circle', 'Combining the basis into a normalised ray direction', 'fov in radians for tanf'],
    body: R`
<p>Background: <a href="#r-camera">Cameras, rays and perspective</a>.</p>
<p><b>File:</b> <code>components/render/camera.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>typedef struct { vec3 pos, right, up, fwd; float tan_half_fov; } camera_t;
void camera_init(camera_t *c, vec3 pos, vec3 target, float fov_deg);
int  camera_ray(const camera_t *c, int px, int py, int W, vec3 *dir);  // 0 if outside the circle</code></pre>
<p><b>Steps.</b></p>
<ol>
<li><code>camera_init</code>: <code>fwd = vnorm(target - pos)</code>, <code>right = vnorm(vcross(fwd, world_up))</code>, <code>up = vcross(right, fwd)</code>. The camera is fixed to the tank, so this runs once.</li>
<li><code>camera_ray</code>: screen coordinates \(s_x = 2(p_x + 0.5)/W - 1\), \(s_y = 1 - 2(p_y + 0.5)/W\).</li>
<li>If \(s_x^2 + s_y^2 > 1\) return 0: the pixel is outside the round screen.</li>
<li>Otherwise \(d = \text{vnorm}(fwd + s_x\,t\,right + s_y\,t\,up)\) with \(t\) = tan(fov/2).</li>
</ol>
<p><b>Test:</b> the centre pixel's ray equals <code>fwd</code>; corner pixels return 0; on a desktop image, colour by the ray direction and check it changes smoothly.</p>
<p><b>Common bugs:</b> fov in degrees passed to <code>tanf</code>; y flipped (the image upside down); rays for pixels outside the circle wasting a fifth of the work.</p>`,
    links: [
      { label: 'Scratchapixel: Generating camera rays', url: 'https://www.scratchapixel.com/lessons/3d-basic-rendering/ray-tracing-generating-camera-rays/generating-camera-rays.html' },
    ],
    quiz: [
      { q: 'Type the C line for the screen coordinate <code>sx</code> of pixel <code>px</code> in a <code>W</code>-pixel-wide image, from −1 to 1, sampling pixel centres.', typed: loose('sx = 2 * (px + 0.5) / W - 1;', 'sx = (px + 0.5) * 2 / W - 1;', 'sx = 2.0f * (px + 0.5f) / W - 1.0f;'), show: 'sx = 2.0f * (px + 0.5f) / W - 1.0f;', explain: '+0.5 samples the pixel centre.' },
      { q: 'A round image fills a square. What fraction of pixels are inside the circle (2 decimals)?', numeric: 0.79, tol: 0.01, explain: 'π/4 ≈ 0.785, so skipping the rest saves about 21%.' },
      { q: 'fov = 60°. What is tan(fov/2) (3 decimals)?', numeric: 0.577, tol: 0.001 },
      { q: 'Put ray generation in order:', order: ['Build fwd, right and up once from the camera position and target', 'Turn the pixel into screen coordinates from −1 to 1', 'Skip the pixel if it is outside the circle', 'Combine fwd, right and up into the direction and normalise it'], explain: 'The basis is computed once; the rest runs per pixel.' },
    ],
    long: [{
      code: true,
      prompt: 'Write camera_init and camera_ray. Then explain why the camera is fixed to the tank rather than to the world, and what changes when the board tilts.',
      points: [
        'fwd = vnorm(target − pos), right = vnorm(fwd × world up), up = right × fwd',
        'sx, sy from pixel centres; y flipped so +y is up',
        'Return 0 when sx² + sy² > 1 (outside the round screen)',
        'dir = vnorm(fwd + sx·t·right + sy·t·up), t = tan(fov/2) in radians',
        'The screen moves with the tank, so the view of the tank never changes; tilt changes gravity and the light direction instead',
      ],
      related: ['r-camera', 'r-vectors'],
    }],
  },
  {
    id: 'code-surface', title: 'Code: finding the surface and its normal',
    topics: ['Trilinear density sampling with 0 outside', 'Marching until the density crosses 0.5', 'Bisection refinement of the crossing', 'The outward normal from −∇ρ', 'Testing against an analytic sphere'],
    body: R`
<p>Background: <a href="#r-surface">Finding the water surface</a>.</p>
<p><b>File:</b> <code>components/render/surface.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>float sample_density(const grid3_t *g, vec3 p);          // trilinear, 0 outside
int   march(const grid3_t *g, vec3 o, vec3 d, float tmax, float step, vec3 *hit);
vec3  surface_normal(const grid3_t *g, vec3 p, float eps);</code></pre>
<p><b>Steps.</b></p>
<ol>
<li>Density per cell (from particles, smoothed a little). The surface is where it crosses 0.5.</li>
<li><code>march</code>: start where the ray enters the tank; step <code>t += step</code> (about half a cell) until the density goes from below 0.5 to above.</li>
<li>Refine the crossing with 5 bisection steps between the last two t values.</li>
<li><code>surface_normal</code>: central differences of density in x, y, z with spacing <code>eps</code>; the normal is <code>vnorm(-gradient)</code> so it points out of the water.</li>
</ol>
<p><b>Test:</b> fill the density with a sphere of water; hits land on the sphere to within 0.01 of its radius, and normals point away from its centre. Write a desktop image shaded by <code>0.5 + 0.5·n</code>.</p>
<p><b>Common bugs:</b> a step bigger than a cell (rays skip thin water); the normal pointing into the water (lighting is inverted); no maximum distance, so missed rays loop forever.</p>`,
    links: [
      { label: 'Inigo Quilez: raymarching distance fields', url: 'https://iquilezles.org/articles/raymarchingdf/' },
      { label: 'Wikipedia: Bisection method', url: 'https://en.wikipedia.org/wiki/Bisection_method' },
    ],
    quiz: [
      { q: 'Type the C line for the midpoint <code>tm</code> between <code>t0</code> (outside) and <code>t1</code> (inside) in one bisection step.', typed: loose('tm = 0.5 * (t0 + t1);', 'tm = (t0 + t1) / 2;', 'tm = (t0 + t1) * 0.5;', 'float tm = 0.5 * (t0 + t1);'), show: 'tm = 0.5f * (t0 + t1);', explain: 'Then keep whichever half still brackets the crossing.' },
      { q: 'A step of 0.02 is refined with 5 bisection steps. How wide is the final bracket?', numeric: 0.000625, tol: 0.000001, explain: '0.02 / 2⁵.' },
      { q: 'Your lit water looks dark where it should be bright, and bright underneath. Likely bug?', choices: ['The normal is the gradient itself, which points into the water; use −gradient', 'The step is too small', 'Bisection needs more steps', 'The camera is fixed'], answer: 0, explain: 'Density increases into the water, so its gradient points inward.' },
      { q: 'Put the surface search in order:', order: ['Start the ray where it enters the tank', 'Step along the ray until the density crosses 0.5', 'Refine the crossing with bisection', 'Take the gradient there and turn it into an outward normal'], explain: 'Coarse search, then refine, then shade.' },
    ],
    long: [{
      code: true,
      prompt: 'Write march() with bisection refinement and surface_normal(). Then explain how you chose the step size and what you tested against.',
      points: [
        'Step t by about half a cell while density < 0.5, stop at tmax',
        'On the crossing, bisect between the last outside and first inside t for a few steps',
        'Normal from central differences of trilinear density: n = vnorm(−∇ρ)',
        'Step smaller than a cell so thin water is not skipped; larger steps are faster but miss detail',
        'Test against an analytic sphere: hit distance and normal direction checked numerically',
      ],
      related: ['r-surface', 'r-vectors', 'code-3d-grid'],
    }],
  },
  {
    id: 'code-shading', title: 'Code: diffuse and specular light',
    topics: ['Rotating the world light into the device frame once per frame', 'The light, view and half vectors', 'Clamped Lambert diffuse and Blinn–Phong specular', 'Combining ambient, diffuse and specular', 'Checking that highlights move correctly with tilt'],
    body: R`
<p>Background: <a href="#r-lighting">Shading: diffuse light, highlights, gamma</a>.</p>
<p><b>File:</b> <code>components/render/shade.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>typedef struct { vec3 light_world; float ambient, kd, ks, shininess; vec3 base; } material_t;
vec3 shade(const material_t *m, vec3 n, vec3 view_dir, vec3 light_dev);
vec3 light_in_device(const float tilt_rot[9], vec3 light_world);</code></pre>
<p><b>Steps.</b></p>
<ol>
<li>Each frame: rotate the world light into the device frame with the <b>same</b> rotation you use for gravity.</li>
<li>Per pixel: <code>l</code> = light direction (normalised), <code>v</code> = −ray direction, <code>h = vnorm(l + v)</code>.</li>
<li>Diffuse: \(k_d \max(0, n\cdot l)\). Specular: \(k_s \max(0, n\cdot h)^{s}\).</li>
<li>Colour = ambient·base + diffuse·base + specular (white).</li>
</ol>
<p><b>Test:</b> a sphere image on the desktop: the brightest diffuse point faces the light; the highlight moves when you change the light angle; nothing is negative.</p>
<p><b>Common bugs:</b> not clamping the dot products (negative light on the dark side); using the ray direction instead of −ray as v; the light rotated by the inverse of the gravity rotation.</p>`,
    links: [
      { label: 'LearnOpenGL: Basic lighting', url: 'https://learnopengl.com/Lighting/Basic-Lighting' },
      { label: 'Wikipedia: Blinn–Phong reflection model', url: 'https://en.wikipedia.org/wiki/Blinn%E2%80%93Phong_reflection_model' },
    ],
    quiz: [
      { q: 'Type the C line for the diffuse term <code>diff</code> from normal <code>n</code> and light <code>l</code>, with vdot and clamping at 0.', typed: loose('diff = fmaxf(0, vdot(n, l));', 'diff = fmaxf(vdot(n, l), 0);', 'diff = fmaxf(0.0f, vdot(n, l));'), show: 'diff = fmaxf(0.0f, vdot(n, l));', explain: 'Lambert: brightness is the cosine of the angle, never negative.' },
      { q: 'n·h = 0.9 and shininess 32. The specular term with ks = 1 (3 decimals)?', numeric: 0.034, tol: 0.001, explain: '0.9³² ≈ 0.0343: high shininess makes small, sharp highlights.' },
      { q: 'The highlight moves the opposite way to the real light when you tilt. Likely bug?', choices: ['The light was rotated with the inverse (transpose) of the gravity rotation', 'Shininess is too high', 'The normal is not normalised', 'Ambient is too low'], answer: 0 },
      { q: 'Put the per-pixel shading in order:', order: ['Get the normal n at the hit', 'Form l, v and the half vector h', 'Compute the clamped diffuse and specular terms', 'Add ambient, diffuse and specular into the colour'], explain: 'The light rotation happens once per frame, before any pixel.' },
    ],
    long: [{
      code: true,
      prompt: 'Write shade() with ambient, Lambert diffuse and Blinn–Phong specular, plus light_in_device(). Then explain why the light must rotate with the same matrix as gravity.',
      points: [
        'l = normalised device-frame light, v = −ray direction, h = vnorm(l + v)',
        'diffuse = kd·max(0, n·l); specular = ks·max(0, n·h)^shininess',
        'colour = ambient·base + diffuse·base + specular',
        'light_in_device multiplies the world light by the tilt rotation once per frame',
        'The light and gravity are both fixed in the world; using one rotation keeps the highlight and the water surface consistent',
      ],
      related: ['r-lighting', 'r-vectors', 'imu-forces'],
    }],
  },
  {
    id: 'code-gamma-shadow', title: 'Code: gamma, dithering, RGB565 and shadows',
    topics: ['A gamma lookup table applied after shading', 'Ordered (Bayer) dithering before cutting to 5/6/5 bits', 'Packing RGB565', 'Shadow rays started a little off the surface', 'A cheaper shadow substitute and when to use it'],
    body: R`
<p>Background: <a href="#r-lighting">Shading</a> (gamma), <a href="#r-shadows">Shadows</a>.</p>
<p><b>Files:</b> <code>components/render/pixel.c</code>, <code>shade.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>uint16_t to_rgb565(vec3 linear, int px, int py);     // gamma + ordered dither + pack
float    shadow(const grid3_t *g, vec3 hit, vec3 l);  // 1 = lit, 0 = in shadow</code></pre>
<p><b>Steps.</b></p>
<ol>
<li>Gamma encode each channel: \(c' = c^{1/2.2}\) (a 256-entry lookup table on the board).</li>
<li>Dither: add a 4×4 Bayer threshold, scaled to one 5-bit (or 6-bit) step, before cutting to 5/6/5 bits.</li>
<li>Pack as RGB565 (swap bytes if the panel needs it).</li>
<li><code>shadow</code>: march from the hit toward the light (start a little off the surface); return 0 if it enters water again. Or the cheaper version: darken the floor by the water depth above it, and say why in the README.</li>
</ol>
<p><b>Test:</b> a grey ramp from 0 to 1 shows no visible bands after dithering; a hit under an overhang of water is in shadow.</p>
<p><b>Common bugs:</b> gamma applied twice (washed out) or not at all (too dark); the shadow ray starting exactly on the surface and hitting itself (shadow acne).</p>`,
    links: [
      { label: 'Wikipedia: Ordered dithering', url: 'https://en.wikipedia.org/wiki/Ordered_dithering' },
      { label: 'Scratchapixel: Light and shadows', url: 'https://www.scratchapixel.com/lessons/3d-basic-rendering/introduction-to-shading/ligth-and-shadows.html' },
    ],
    quiz: [
      { q: 'Linear value 0.5. After gamma 2.2 encoding (3 decimals)?', numeric: 0.73, tol: 0.002, explain: '0.5^(1/2.2) ≈ 0.730.' },
      { q: 'Type the C line that starts a shadow ray a small step <code>eps</code> above the surface along the normal <code>n</code>.', typed: loose('o = vadd(hit, vscale(n, eps));', 'o = vadd(vscale(n, eps), hit);', 'vec3 o = vadd(hit, vscale(n, eps));'), show: 'o = vadd(hit, vscale(n, eps));', explain: 'Starting exactly on the surface makes the ray hit the same surface.' },
      { q: 'How many levels does the red channel have in RGB565?', numeric: 32, tol: 0 },
      { q: 'Put the colour output in order:', order: ['Shade in linear light', 'Apply the gamma lookup table', 'Add the dither threshold', 'Cut to 5/6/5 bits and pack into 16 bits'], explain: 'Light adds up in linear space; gamma and dither happen at the end.' },
    ],
    long: [{
      code: true,
      prompt: 'Write to_rgb565() with a gamma lookup table and 4×4 ordered dithering, and shadow() with an offset start. Then explain why dithering matters more on a 16-bit screen.',
      points: [
        'Gamma LUT of 256 entries for c^(1/2.2), applied per channel after shading',
        'Bayer 4×4 threshold indexed by (px & 3, py & 3), scaled to one quantisation step',
        'Pack (r >> 3) << 11 | (g >> 2) << 5 | (b >> 3) after dithering',
        'Shadow ray from hit + eps·n toward the light, returns 0 if it re-enters water',
        '5 or 6 bits per channel give visible bands in smooth gradients; dither trades bands for fine noise',
      ],
      related: ['r-lighting', 'r-shadows', 'disp-screen'],
    }],
  },
  {
    id: 'code-fresnel', title: 'Code: reflect, refract and Fresnel',
    topics: ['reflect3 and refract3 with η = 1/1.33 going in', 'Detecting total internal reflection', 'Schlick\'s Fresnel written with multiplications', 'Looking up a pre-baked environment image', 'Blending reflection and refraction by F'],
    body: R`
<p>Background: <a href="#r-reflect">Reflection, refraction and Fresnel</a>.</p>
<p><b>File:</b> <code>components/render/water.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>vec3  reflect3(vec3 d, vec3 n);
int   refract3(vec3 d, vec3 n, float eta, vec3 *t);   // 0 on total internal reflection
float schlick(float cos_theta, float f0);
vec3  env_lookup(const uint16_t *env, int w, int h, vec3 dir);  // pre-rendered container image</code></pre>
<p><b>Steps.</b></p>
<ol>
<li><code>reflect3</code>: \(r = d - 2(d\cdot n)\,n\).</li>
<li><code>refract3</code> with \(\eta = 1/1.33\) going into water: \(c = -d\cdot n\), \(k = 1 - \eta^2(1 - c^2)\); if \(k < 0\) return 0, else \(t = \eta d + (\eta c - \sqrt{k})\,n\).</li>
<li><code>schlick</code>: \(F = F_0 + (1 - F_0)(1 - \cos\theta)^5\), with \(F_0 = 0.02\) for water.</li>
<li>Colour = F·env(reflected) + (1 − F)·(refracted colour, from the next lesson).</li>
<li>Bake <code>env</code> once on the desktop: the container seen from the tank's centre in every direction.</li>
</ol>
<p><b>Test:</b> head-on (cos = 1) F = 0.02; grazing (cos = 0) F = 1; reflect of (1, −1, 0)/√2 off n = (0, 1, 0) is (1, 1, 0)/√2; from inside water at a steep angle, <code>refract3</code> reports total internal reflection.</p>
<p><b>Common bugs:</b> \(\eta\) upside down (1.33 instead of 1/1.33 going in); n facing the wrong side when the ray is inside the water; <code>powf(x, 5)</code> where multiplying is cheaper.</p>`,
    links: [
      { label: 'Scratchapixel: Reflection, refraction and Fresnel', url: 'https://www.scratchapixel.com/lessons/3d-basic-rendering/introduction-to-shading/reflection-refraction-fresnel.html' },
      { label: 'Wikipedia: Schlick\'s approximation', url: 'https://en.wikipedia.org/wiki/Schlick%27s_approximation' },
    ],
    quiz: [
      { q: 'Type the C line for Schlick\'s <code>F</code> from <code>f0</code> and <code>m = 1 - cos_theta</code>, using multiplications (no powf).', typed: loose('F = f0 + (1 - f0) * m * m * m * m * m;', 'F = f0 + (1 - f0) * (m * m * m * m * m);'), show: 'F = f0 + (1 - f0) * m * m * m * m * m;', explain: 'Five multiplies are much cheaper than powf on the ESP32.' },
      { q: 'Water, F0 = 0.02, viewed at cos θ = 0.5. F (3 decimals)?', numeric: 0.051, tol: 0.001, explain: '0.02 + 0.98 × 0.5⁵ ≈ 0.0506.' },
      { q: 'Going from water to air, what is the largest angle from the normal that still refracts (critical angle, degrees, 1 decimal)?', numeric: 48.8, tol: 0.2, explain: 'asin(1/1.33) ≈ 48.75°.' },
      { q: 'Put the water colour steps in order:', order: ['Find the reflected direction and look it up in the environment image', 'Find the refracted direction (or total internal reflection)', 'Compute the Fresnel factor with Schlick', 'Blend: F × reflected + (1 − F) × refracted'], explain: 'Fresnel decides how much of each you see.' },
    ],
    long: [{
      code: true,
      prompt: 'Write refract3() including total internal reflection, and schlick(). Then explain why water looks like a mirror at grazing angles and clear when you look straight down.',
      points: [
        'c = −d·n; k = 1 − η²(1 − c²); return 0 when k < 0 (total internal reflection)',
        't = η·d + (η·c − sqrtf(k))·n with η = 1/1.33 going into water',
        'schlick: F0 + (1 − F0)(1 − cosθ)^5 written with multiplications, F0 ≈ 0.02',
        'Head-on F ≈ 0.02, so you mostly see through the water',
        'At grazing angles F → 1, so it reflects almost everything',
      ],
      related: ['r-reflect', 'r-vectors'],
    }],
  },
  {
    id: 'code-absorb', title: 'Code: water colour by depth (and foam)',
    topics: ['Measuring the path length through the water along the refracted ray', 'Per-channel Beer–Lambert absorption', 'Choosing σ so red fades first', 'Replacing expf with a lookup table', 'Optional foam from fast particles'],
    body: R`
<p>Background: <a href="#r-absorb">Water colour, depth and foam</a>.</p>
<p><b>File:</b> <code>components/render/water.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>vec3  absorb(vec3 behind, float dist, vec3 sigma);  // per-channel Beer–Lambert
float water_path(const grid3_t *g, vec3 entry, vec3 t_dir);  // distance through water along the refracted ray
float foam(const parts3_t *p, vec3 hit);           // optional: fast particles near the hit</code></pre>
<p><b>Steps.</b></p>
<ol>
<li>Follow the refracted ray through the water until it leaves (density below 0.5) or hits the container; that distance is <code>d</code>.</li>
<li>The colour seen behind is the container (or floor) colour there.</li>
<li>Each channel: \(c \cdot e^{-\sigma d}\), with red absorbed most, e.g. \(\sigma = (4.5, 0.9, 0.6)\) per tank width.</li>
<li>On the board, replace <code>expf</code> with a lookup table over d.</li>
<li>Optional foam: whiten where FLIP particles near the surface move faster than a threshold.</li>
</ol>
<p><b>Test:</b> d = 0 leaves the colour unchanged; deeper water gets darker and bluer; before and after images in the README.</p>
<p><b>Common bugs:</b> the same σ for all channels (grey, not blue); using the straight ray instead of the refracted one; d in cells in one place and tank widths in another.</p>`,
    links: [
      { label: 'Wikipedia: Beer–Lambert law', url: 'https://en.wikipedia.org/wiki/Beer%E2%80%93Lambert_law' },
      { label: 'Wikipedia: Color of water', url: 'https://en.wikipedia.org/wiki/Color_of_water' },
    ],
    quiz: [
      { q: 'Type the C line that absorbs the red channel <code>c.x</code> over distance <code>d</code> with coefficient <code>sigma.x</code>.', typed: loose('c.x *= expf(-sigma.x * d);', 'c.x = c.x * expf(-sigma.x * d);', 'c.x *= expf(-d * sigma.x);'), show: 'c.x *= expf(-sigma.x * d);', explain: 'Beer–Lambert: the fraction left is e^(−σd).' },
      { q: 'σ = 0.45 and d = 2. Fraction of light left (3 decimals)?', numeric: 0.407, tol: 0.001, explain: 'e^(−0.9) ≈ 0.4066.' },
      { q: 'Your deep water turns grey instead of blue. Likely cause?', choices: ['σ is the same for every channel: red needs a much larger σ than blue', 'Gamma is missing', 'The Fresnel factor is wrong', 'Foam is on'], answer: 0 },
      { q: 'Put the refracted-colour steps in order:', order: ['Refract the ray into the water', 'March it until it leaves the water and record the distance d', 'Look up the container colour where it lands', 'Multiply each channel by e^(−σd)'], explain: 'Then Fresnel blends this with the reflection.' },
    ],
    long: [{
      code: true,
      prompt: 'Write absorb() and water_path(). Then explain how you chose sigma and how you would make expf cheap on the ESP32.',
      points: [
        'water_path marches the refracted ray until density < 0.5 or the tank wall, returning the distance',
        'absorb multiplies each channel by e^(−σ·d) with per-channel σ',
        'σ chosen so red fades first, blue last, tuned by eye from before/after images',
        'A lookup table of e^(−σd) over d (per channel) replaces expf on the board',
        'Distances in one consistent unit (tank widths or cells)',
      ],
      related: ['r-absorb', 'r-reflect', 'r-esp'],
    }],
  },
  {
    id: 'code-budget-res', title: 'Code: render resolution from a cycle budget',
    topics: ['Measuring cycles per pixel on the board', 'Pixels per frame from clock speed, fps and cycles per pixel', 'Render width for a round image', 'Upscaling strips to 466×466', 'Lookup tables and pre-baked images in fast memory'],
    body: R`
<p>Background: <a href="#r-esp">Fitting a renderer on the ESP32-S3</a>, <a href="#esp-compute">Compute</a>.</p>
<p><b>Files:</b> <code>main/render_task.c</code>, the README.</p>
<p><b>Write:</b></p>
<pre><code>int  pick_resolution(float cpu_hz, float fps, float cycles_per_px);   // returns W
void upscale_strip(const uint16_t *small, int W, uint16_t *strip, int y0, int rows);  // to 466 wide
extern const uint8_t gamma_lut[256];
extern const uint16_t absorb_lut[3][64];</code></pre>
<p><b>Steps.</b></p>
<ol>
<li>Measure cycles per pixel: render a frame at a known size on the board and time it with <code>esp_cpu_get_cycle_count()</code> or <code>esp_timer_get_time()</code>.</li>
<li><code>pick_resolution</code>: pixels per frame = cpu_hz / fps / cycles_per_px; the circle covers π/4 of W², so W = sqrt(pixels / (π/4)).</li>
<li>Upscale to 466×466 (nearest or bilinear) while filling the display strips.</li>
<li>Pre-bake everything that never moves: the environment image, the container, the gamma and exp tables.</li>
<li>Keep all render maths in <code>float</code> (or fixed-point), never <code>double</code>.</li>
</ol>
<p><b>Done when:</b> the README shows the measured cycles per pixel, the arithmetic for W and the frame rate on the board.</p>
<p><b>Common bugs:</b> measuring on the Mac and assuming the same speed; forgetting the sim's share of the time; a lookup table placed in slow PSRAM and read per pixel.</p>`,
    links: [
      { label: 'ESP-IDF: Performance (speed optimisation)', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-guides/performance/speed.html' },
    ],
    quiz: [
      { q: 'One 240 MHz core, 20 fps, 1000 cycles per pixel. How many pixels per frame?', numeric: 12000, tol: 0 },
      { q: 'Those 12000 pixels fill a circle. About how wide is the render (W, nearest whole pixel)?', numeric: 124, tol: 1, explain: 'W = sqrt(12000 / 0.785) ≈ 123.6.' },
      { q: 'Type the C expression for the pixels per frame from <code>cpu_hz</code>, <code>fps</code> and <code>cycles_per_px</code>.', typed: loose('cpu_hz / fps / cycles_per_px', 'cpu_hz / (fps * cycles_per_px)'), show: 'cpu_hz / fps / cycles_per_px', explain: 'Cycles per frame divided by cycles per pixel.' },
      { q: 'Put the budget steps in order:', order: ['Measure cycles per pixel on the board', 'Decide the target fps and the core\'s share', 'Compute the pixels per frame and the render width', 'Upscale to 466×466 and check the real fps'], explain: 'Measure first, then compute, then confirm on the board.' },
    ],
    long: [{
      code: true,
      prompt: 'Write pick_resolution() and a nearest-neighbour upscale_strip(). Then explain how you measured cycles per pixel and what you pre-baked to bring it down.',
      points: [
        'pixels = cpu_hz / fps / cycles_per_px; W = sqrtf(pixels / (π/4)) for the circle',
        'upscale: each output pixel reads small[(y·W/466)·W + x·W/466]',
        'Cycles measured on the board over a full frame, divided by the pixels rendered',
        'Static parts pre-baked: environment image, container, gamma and exp tables in internal RAM',
        'The README shows the arithmetic and the measured fps',
      ],
      related: ['r-esp', 'esp-compute', 'disp-screen'],
    }],
  },
  {
    id: 'code-dual-core', title: 'Code: simulate on one core, render on the other',
    topics: ['Why triple buffering lets the sim and renderer run at different rates', 'Swapping buffer indices under a mutex', 'Holding the lock only for the swap', 'Pinned tasks that block or yield', 'Checking for tearing'],
    body: R`
<p>Background: <a href="#esp-compute">Compute: cores</a>, <a href="#r-esp">Fitting a renderer on the ESP32-S3</a>, <a href="#code-device-port">the 2D board port</a>.</p>
<p><b>File:</b> <code>main/main.c</code>.</p>
<p><b>Write:</b></p>
<pre><code>static float *density_buf[3];      // three copies of the density grid
static int ready = -1;             // newest finished buffer, -1 = none yet
static int in_use = -1;            // buffer the renderer is reading
static SemaphoreHandle_t buf_lock;
static void sim3_task(void *arg);  // core 1
static void render_task(void *arg);// core 0</code></pre>
<p><b>Steps.</b></p>
<ol>
<li><code>sim3_task</code>: under the lock, pick the buffer that is neither <code>ready</code> nor <code>in_use</code>; release; write the density into it; then under the lock set <code>ready</code> to it.</li>
<li><code>render_task</code>: under the lock, set <code>in_use = ready</code>; release; render from it. Three buffers mean the sim always has a free one, even if it runs faster than the renderer.</li>
<li>Both read the IMU's latest rotation through the same lock, so the light and gravity match.</li>
<li>Log sim fps and render fps separately; they don't have to be equal.</li>
</ol>
<p><b>Done when:</b> the renderer never reads a buffer the sim is writing, both tasks are pinned, and the README reports both rates.</p>
<p><b>Common bugs:</b> one shared buffer, or two when the sim is faster (it overwrites the frame being drawn); holding the lock for the whole render (the sim stalls); the watchdog firing because a task never blocks.</p>`,
    links: [
      { label: 'ESP-IDF: FreeRTOS (tasks, semaphores)', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/system/freertos_idf.html' },
    ],
    quiz: [
      { q: 'Type the FreeRTOS line that creates the mutex <code>buf_lock</code>.', typed: loose('buf_lock = xSemaphoreCreateMutex();'), show: 'buf_lock = xSemaphoreCreateMutex();', explain: 'A mutex guards the short swap, not the whole render.' },
      { q: 'Density grid 32³ floats, three copies. How many KB?', numeric: 384, tol: 0 },
      { q: 'The sim runs at 30 fps and the renderer at 12 fps. What happens with the double buffer?', choices: ['The renderer always draws the newest finished frame; some sim frames are never drawn, which is fine', 'The sim must slow to 12 fps', 'The renderer draws half-finished frames', 'Nothing gets drawn'], answer: 0 },
      { q: 'Put one hand-off in order:', order: ['The sim picks the buffer that is neither ready nor in use', 'The sim writes the new density into it', 'The sim takes the lock and marks that buffer ready', 'The renderer takes the lock and marks the ready buffer in use', 'The renderer releases the lock and draws from that buffer'], explain: 'The lock is held only for swapping indices.' },
    ],
    long: [{
      code: true,
      prompt: 'Write the buffer hand-off between sim3_task and render_task. Then explain why three buffers are needed and how you checked that the renderer never reads a half-written frame.',
      points: [
        'Three density buffers; the sim writes the one that is neither ready nor in use, so it never touches the frame being drawn',
        'xSemaphoreTake/Give around the index swap only',
        'The renderer sets in_use = ready under the lock and renders without holding it',
        'Tasks pinned with xTaskCreatePinnedToCore, each blocking or yielding so the watchdog is fed',
        'Checked by logging frame ids or with a test pattern that would show tearing',
      ],
      related: ['esp-compute', 'r-esp', 'esp-mem'],
    }],
  },
  ],
},
];

// Projects: the order you learn and build in. Each milestone lists the lessons it needs (ids from CURRICULUM),
// what to commit, and the rubric Claude grades the GitHub repo against. buildDays weights the deadline schedule.
window.PROJECTS = [
{
  id: 'p2d', title: '2D water tank', exam: true,
  brief: R`<p>Build a water-and-air tank on the Waveshare ESP32-S3-Touch-AMOLED-1.43: FLIP water in a round tank, steered only by tilting and turning the board. You'll write it in C with ESP-IDF, test the simulation on your Mac first, then run it on the board with the motion sensor.</p>
<p>Each milestone lists the lessons to pass first, what to commit, and how it's graded. Submit your public GitHub repo on each milestone page. Lessons come before the build that needs them, and the readiness exam checks everything before the final build.</p>`,
  milestones: [
    {
      id: 'p2d-m1', title: 'Toolchain and first pixels', buildDays: 1,
      lessons: ['tool-git', 'tool-idf', 'c-from-cpp', 'c-pointers', 'c-memory', 'c-build-debug', 'tool-c', 'esp-mem', 'esp-compute', 'disp-screen', 'code-repo', 'code-display', 'code-sim-stub'],
      build: R`<p>Set up the repo and prove every tool works before any physics.</p>
<ul>
<li>A public GitHub repo with the course layout (<code>main/</code>, <code>components/sim/</code>, <code>desktop/</code>, <code>test/</code>), a <code>.gitignore</code> and a README.</li>
<li>An ESP-IDF app that draws a filled circle on the round screen every frame and prints the frame rate, measured with <code>esp_timer_get_time()</code>.</li>
<li><code>components/sim/</code> with a stub <code>sim_step()</code> that compiles on both the Mac (from <code>desktop/</code>) and the ESP32.</li>
<li>The desktop program writes at least one PPM image.</li>
<li>README: how to build both, the measured frame rate, and a photo or video link of the board.</li>
</ul>`,
      rubric: [
        'Repo follows the course layout, and generated files (build/, managed_components/, binaries) are ignored',
        'The ESP-IDF app initialises the display and redraws a filled circle each frame, with buffers sized sensibly for 466×466 (full frame or strips)',
        'Frame time is measured with esp_timer_get_time() and the result is reported in the README',
        'components/sim compiles for both the Mac and the ESP32 and includes no ESP-specific headers',
        'The README explains how to build and run the desktop program and the firmware',
      ],
    },
    {
      id: 'p2d-m2', title: 'Calculus to code', buildDays: 1,
      lessons: ['calc-deriv', 'calc-second', 'calc-integral', 'calc-diffeq', 'math-grad', 'math-divcurl', 'math-3b1b-ode', 'math-3b1b-heat', 'phys-basics', 'phys-ns', 'disc-fd', 'disc-cfl', 'code-particles', 'code-wall', 'code-divergence', 'code-cfl'],
      build: R`<p>On the Mac, turn the maths into the first moving pieces of the sim.</p>
<ul>
<li>A few hundred particles fall under gravity with an Euler step and bounce off a circular wall (push them back inside and remove the outward part of their velocity).</li>
<li>Gravity's direction is a parameter (an angle), not hard-coded "down".</li>
<li>A function that computes the divergence of a velocity grid with finite differences, and a test using fields with known answers (\(u = x, v = y\) has divergence 2; \(u = -y, v = x\) has divergence 0).</li>
<li>A time step chosen with the CFL condition, explained in the README or a comment.</li>
<li>README: a video or GIF of the particles and the test output.</li>
</ul>`,
      rubric: [
        'Particles update velocity from gravity and position from velocity with a correct Euler step at a documented dt',
        'Collision with the circular wall keeps particles inside and removes the outward velocity component',
        'Gravity direction is a parameter, not hard-coded',
        'The divergence function uses correct finite differences and is tested against fields with known divergence',
        'The time step is justified with the CFL condition',
        'The simulation code stays portable in components/sim',
      ],
    },
    {
      id: 'p2d-m3', title: 'The pressure solve', buildDays: 2,
      lessons: ['stam-overview', 'stam-advect', 'stam-project', 'code-advect', 'code-diffuse-bnd', 'code-project'],
      build: R`<p>Port Stam's stable-fluids solver to <code>components/sim</code> and run it on the Mac. The pressure step you build here is the heart of FLIP in the next milestone.</p>
<ul>
<li>Advection (semi-Lagrangian), diffusion, projection, boundary handling and a Gauss–Seidel solver on flat float arrays.</li>
<li>A test that prints the largest divergence before and after <code>project()</code> and checks it drops a lot.</li>
<li>A desktop video of dye pushed around by a force.</li>
<li>Time per step measured on the Mac (and on the board if you can) at N = 48–64, in the README.</li>
</ul>`,
      rubric: [
        'Advection traces backward from each cell (semi-Lagrangian) with bilinear interpolation and clamping',
        'Projection solves for pressure with Gauss–Seidel or Jacobi and subtracts its gradient',
        'Boundary handling reflects the normal velocity at the walls',
        'A test shows divergence dropping after projection, with the numbers in the README',
        'Grid indexing is safe (no out-of-bounds access) and uses flat float arrays',
        'Time per step is measured and reported',
      ],
    },
    {
      id: 'p2d-m4', title: 'FLIP water in a round tank', buildDays: 2,
      lessons: ['water-freesurface', 'part-flip', 'code-mac-labels', 'code-p2g-g2p', 'code-pressure-fluid', 'code-separate-drift'], optional: ['part-sph', 'part-lague'],
      build: R`<p>On the Mac, build the real thing: FLIP water with air, inside a circle.</p>
<ul>
<li>Particles plus a staggered (MAC) grid. Cells labelled solid (outside the circle), fluid or air.</li>
<li>Particle-to-grid, pressure solve on fluid cells only (air has zero pressure), grid-to-particle with a FLIP/PIC blend.</li>
<li>Particles pushed apart and kept inside the circle; drift compensation (or similar) so the water keeps its volume.</li>
<li>A gravity angle that rotates during the desktop demo, with the water settling level each time.</li>
<li>Tests: the particle count never changes, every particle stays inside the tank, and the water's volume stays within a few percent over 1000 steps. Video in the README.</li>
</ul>`,
      rubric: [
        'Cells are labelled solid, fluid or air, with the round tank wall as solid',
        'Particle-to-grid and grid-to-particle transfers use a staggered (MAC) grid with a FLIP/PIC blend',
        'The pressure solve runs only on fluid cells and treats air as zero pressure',
        'Particles are kept apart and inside the circle, and the volume stays roughly constant',
        'Gravity can rotate and the water settles level relative to it',
        'Tests cover particle count, containment and volume, with results in the README',
      ],
    },
    {
      id: 'p2d-m5', title: 'Tilt it: the finished device', buildDays: 4,
      lessons: ['imu-read', 'imu-forces', 'code-imu-driver', 'code-imu-forces', 'code-device-port'],
      build: R`<p>Put it all on the board, with the motion sensor as the only control.</p>
<ul>
<li>An IMU driver: identity check, ranges, burst read, conversion to m/s² and rad/s, axis mapping to the screen, gyro bias removed at start-up, low-pass filtering.</li>
<li>Gravity in the sim from the accelerometer (\(\mathbf{g}_{\text{eff}} = -\mathbf{f}\)); Euler, centrifugal and Coriolis forces from the gyro.</li>
<li>The FLIP sim from milestone 4 running on the ESP32-S3 and drawn inside the round screen.</li>
<li>Memory placement (internal RAM vs PSRAM) and use of the two cores chosen deliberately and explained.</li>
<li>README: frame rate, grid size, particle count, a video of tilting and spinning the board, and known issues.</li>
</ul>`,
      rubric: [
        'The IMU is set up correctly: identity check, ranges, burst read, little-endian conversion, scaling to SI units',
        'Sensor axes are mapped to screen axes, gyro bias is removed and readings are low-pass filtered',
        'Sim gravity comes from the accelerometer, and spin forces come from the gyro with correct signs',
        'The sim runs on the device at a reported frame rate, with the grid size and particle count documented',
        'Memory placement and core usage are deliberate and explained',
        'The README has a video link, measurements and honest known issues',
      ],
    },
  ],
},
{
  id: 'p3d', title: '3D water tank', exam: true,
  brief: R`<p>Take the tank into 3D: a 3D simulation and a ray-traced renderer with highlights, shadows, reflections and refraction, still steered by tilting the board. Develop on the Mac first, then fit it on the ESP32-S3.</p>
<p>Set its deadline after Project 1's. The readiness exam checks every 3D and rendering lesson before the final build.</p>`,
  milestones: [
    {
      id: 'p3d-m1', title: '3D water simulation', buildDays: 4,
      lessons: ['3d-grid', 'code-3d-grid', 'code-3d-pressure', 'code-3d-budget'],
      build: R`<p>Extend the simulation to 3D on the Mac.</p>
<ul>
<li>3D FLIP on a staggered grid (or a heightfield model, with the limits explained): trilinear transfers, a 7-point pressure solve, a 3D tank shape.</li>
<li>Gravity from a 3D direction; all three axes matter now.</li>
<li>Tests: particle count, containment, divergence after the pressure solve.</li>
<li>README: a memory budget for the ESP32 (grid size, particle count, bytes) and a video of the 3D sim (a simple projection or slice view is fine).</li>
</ul>`,
      rubric: [
        'The 3D grid and particle transfers are correct (staggered layout, trilinear weights) or the heightfield simplification is justified',
        'The pressure solve uses the 3D 7-point stencil and runs only on fluid cells',
        'Gravity direction is fully 3D',
        'Tests cover particle count, containment and divergence',
        'The README gives an ESP32 memory budget with the arithmetic',
      ],
    },
    {
      id: 'p3d-m2', title: 'See the water', buildDays: 2,
      lessons: ['r-vectors', 'r-camera', 'r-surface', 'code-vec', 'code-rays', 'code-surface'],
      build: R`<p>On the Mac, ray-cast the water surface.</p>
<ul>
<li>A camera fixed to the tank; one ray per pixel, only inside the round screen.</li>
<li>Find the water surface (density field, signed distance or heightfield) and its normal from the gradient.</li>
<li>Output images or video shaded by the normal so the shape is visible.</li>
</ul>`,
      rubric: [
        'Rays are generated correctly from a camera fixed to the device, and pixels outside the circle are skipped',
        'The surface is found reliably (ray marching, sphere tracing or a heightfield intersection), with refinement',
        'Normals come from the gradient and are normalised and point out of the water',
        'Vector maths is in clear helper functions (dot, cross, normalize) using float',
        'The README shows rendered output',
      ],
    },
    {
      id: 'p3d-m3', title: 'Light and shadow', buildDays: 2,
      lessons: ['r-lighting', 'r-shadows', 'code-shading', 'code-gamma-shadow'],
      build: R`<p>Light the surface.</p>
<ul>
<li>Ambient, Lambert diffuse and Blinn–Phong highlights, with the light fixed in the world and rotated into the device frame by tilt.</li>
<li>Gamma encoding and dithering before RGB565.</li>
<li>Shadows: shadow rays, or a cheaper approach (floor darkened by water depth, baked container shadows) with the reason.</li>
</ul>`,
      rubric: [
        'Diffuse and specular terms are correct (clamped dot products, half vector, normalised vectors)',
        'The light direction rotates with tilt using the same rotation as gravity',
        'Gamma is applied before quantising to RGB565, with dithering or a reason to skip it',
        'Shadows are implemented, or a cheaper substitute is implemented and justified',
        'The README shows lit output with highlights moving as the tank tilts',
      ],
    },
    {
      id: 'p3d-m4', title: 'Make it look like water', buildDays: 3,
      lessons: ['r-reflect', 'r-absorb', 'code-fresnel', 'code-absorb'],
      build: R`<p>Add what makes it read as water.</p>
<ul>
<li>Reflection and refraction directions, and the Fresnel blend between them (Schlick).</li>
<li>A pre-rendered environment image of the container used for reflected and refracted rays.</li>
<li>Per-channel Beer–Lambert absorption by the distance light travels through water; optional foam from fast FLIP particles.</li>
</ul>`,
      rubric: [
        'Reflect and refract (Snell, including total internal reflection) are correct',
        'The Fresnel blend uses Schlick with a sensible F0 for water',
        'Container reflections come from a pre-baked environment map or image',
        'Absorption uses e^(−σd) per colour channel with a sensible distance d',
        'The README compares before and after images',
      ],
    },
    {
      id: 'p3d-m5', title: '3D on the board', buildDays: 6,
      lessons: ['r-esp', 'code-budget-res', 'code-dual-core'],
      build: R`<p>Fit the 3D sim and renderer on the ESP32-S3.</p>
<ul>
<li>A render resolution chosen from a cycles-per-pixel budget and upscaled to 466×466.</li>
<li>Lookup tables and pre-baked images for everything that doesn't move; fixed-point or float, never double.</li>
<li>One core simulates while the other renders.</li>
<li>README: frame rate, render resolution, the budget arithmetic, and a video of the board.</li>
</ul>`,
      rubric: [
        'The render resolution is chosen from a stated per-pixel cycle budget and upscaled',
        'Static parts are pre-baked and expensive functions use lookup tables',
        'The work is split across both cores with safe hand-off between them',
        'The frame rate and budget are measured on the board and reported',
        'The README has a video and honest known issues',
      ],
    },
  ],
},
];
