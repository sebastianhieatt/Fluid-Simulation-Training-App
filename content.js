// Curriculum: modules -> lessons. Each lesson: body (HTML, math in \( \) or $$ $$), links, quiz.
// Quiz item: {q, choices, answer: index, explain} or {q, numeric, tol, explain}.
// String.raw keeps LaTeX backslashes intact.
const R = String.raw;

window.CURRICULUM = [
{
  id: 'calc', title: '0. Calculus bridge (from AP Calc AB)',
  lessons: [
  {
    id: 'calc-deriv', title: 'Derivatives in code: limits become finite differences',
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
    ],
  },
  {
    id: 'calc-second', title: 'Second derivatives, concavity, and neighbours',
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
    ],
  },
  {
    id: 'calc-integral', title: 'Integrals as accumulation: adding up every frame',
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
    ],
  },
  {
    id: 'math-divcurl', title: 'Divergence, curl, Laplacian',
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
    ],
  },
  {
    id: 'math-3b1b-ode', title: 'Differential equations & stepping time (3Blue1Brown)',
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
    ],
  },
  {
    id: 'math-3b1b-heat', title: 'PDEs and the heat equation (3Blue1Brown)',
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
<p>That's the 1D version of the 5-point Laplacian from <a href="#disc-fd">Grids and finite differences</a>, and of Stam's <code>diffuse()</code> for dye and viscosity.</p>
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
    ],
  }],
},
{
  id: 'phys', title: '2. Fluid physics',
  lessons: [
  {
    id: 'phys-basics', title: 'Pressure, density, viscosity',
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
    ],
  },
  {
    id: 'phys-ns', title: 'Navier–Stokes, term by term',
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
    ],
  }],
},
{
  id: 'disc', title: '3. Discretization',
  lessons: [
  {
    id: 'disc-fd', title: 'Grids and finite differences',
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
    ],
  },
  {
    id: 'disc-cfl', title: 'Timesteps and stability (CFL)',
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
<p><b>Semi-Lagrangian advection</b> (next module) is unconditionally stable too, so Stam's solver never explodes. The trade-off is numerical dissipation: the fluid looks thicker than it should.</p>
<p>On a microcontroller, stability matters: a NaN spreading across the grid ends your demo. Prefer methods that cannot blow up.</p>`,
    links: [
      { label: 'Wikipedia: Courant–Friedrichs–Lewy condition', url: 'https://en.wikipedia.org/wiki/Courant%E2%80%93Friedrichs%E2%80%93Lewy_condition' },
      { label: 'Bridson & Müller course notes (PDF)', url: 'https://www.cs.ubc.ca/~rbridson/fluidsimulation/fluids_notes.pdf', note: 'section on time steps' },
    ],
    quiz: [
      { q: 'Cell size h = 0.01, max speed 2, C = 1. Largest stable Δt by CFL?', numeric: 0.005, tol: 0.00001, explain: '0.01 / 2.' },
      { q: 'If max velocity doubles, the CFL timestep limit…', choices: ['Halves', 'Doubles', 'Stays the same', 'Quarters'], answer: 0 },
      { q: 'Why does Stam solve diffusion implicitly?', choices: ['Stable for any timestep', 'It is more accurate', 'It uses less memory', 'It removes divergence'], answer: 0 },
      { q: 'Main downside of semi-Lagrangian advection?', choices: ['Numerical dissipation (blurring)', 'It explodes at large Δt', 'It needs a MAC grid', 'It cannot handle boundaries'], answer: 0 },
      { q: 'Explicit diffusion limit Δt ≤ h²/(4ν). If h halves, the limit becomes…', choices: ['4× smaller', '2× smaller', '2× larger', 'Unchanged'], answer: 0 },
    ],
  }],
},
{
  id: 'stam', title: '4. Stable Fluids (2D grid solver)',
  lessons: [
  {
    id: 'stam-overview', title: 'The Stable Fluids algorithm',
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
    ],
  },
  {
    id: 'stam-advect', title: 'Semi-Lagrangian advection',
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
    ],
  },
  {
    id: 'stam-project', title: 'Diffusion, projection, linear solvers',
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
    ],
  }],
},
{
  id: 'part', title: '5. Water in a tank (your sim)',
  lessons: [
  {
    id: 'water-freesurface', title: 'Water and air: free surfaces',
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
    ],
  },
  {
    id: 'part-lague', title: 'Coding Adventure: Simulating Fluids (Sebastian Lague)',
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
    ],
  }],
},
{
  id: 'esp', title: '6. ESP32-S3 platform',
  lessons: [
  {
    id: 'esp-mem', title: 'Memory: SRAM, PSRAM, budgets',
    long: [{
      prompt: R`<b>Word problem.</b> Plan the memory for a Stam 2D sim at N = 128 (6 float fields of (N+2)²) plus a full-screen 466×466 RGB565 framebuffer. Calculate each size, decide what goes in internal SRAM vs PSRAM, and say what you would change if it does not fit or runs too slowly.`,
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
<p>Budget formula for a Stam grid: <code>fields × (N+2)² × 4 bytes</code>. Stam needs 6 float fields (u, v, u0, v0, dens, dens0).</p>
<p>Plan: keep hot sim arrays in internal SRAM if they fit, put the framebuffer in PSRAM, or vice versa. Allocate with <code>heap_caps_malloc(size, MALLOC_CAP_SPIRAM)</code> or <code>MALLOC_CAP_INTERNAL</code>.</p>`,
    links: [
      { label: 'Waveshare wiki: ESP32-S3-Touch-AMOLED-1.43', url: 'https://www.waveshare.com/wiki/ESP32-S3-Touch-AMOLED-1.43', note: 'specs, pinout, demos' },
      { label: 'ESP-IDF: Memory types (ESP32-S3)', url: 'https://docs.espressif.com/projects/esp-idf/en/latest/esp32s3/api-guides/memory-types.html' },
      { label: 'ESP-IDF: Support for external RAM (PSRAM)', url: 'https://docs.espressif.com/projects/esp-idf/en/latest/esp32s3/api-guides/external-ram.html' },
    ],
    quiz: [
      { q: 'Stam grid N = 128, 6 float fields of (N+2)². Total size in KB (1 KB = 1024 B), roughly?', numeric: 396, tol: 3, explain: '130² = 16900 × 4 B × 6 = 405600 B ≈ 396 KB.' },
      { q: 'Does that N = 128 grid fit comfortably in 512 KB internal SRAM alongside everything else?', choices: ['No — too tight, use PSRAM or smaller N', 'Yes, easily', 'Only with doubles', 'SRAM is not usable for data'], answer: 0 },
      { q: 'Full-screen RGB565 framebuffer for 466×466: size in KB, roughly?', numeric: 424, tol: 3, explain: '466·466·2 = 434312 B ≈ 424 KB.' },
      { q: 'Which is faster for random access?', choices: ['Internal SRAM', 'PSRAM', 'Flash', 'All equal'], answer: 0 },
      { q: 'Which heap capability flag allocates in PSRAM?', choices: ['MALLOC_CAP_SPIRAM', 'MALLOC_CAP_INTERNAL', 'MALLOC_CAP_DMA', 'MALLOC_CAP_EXEC'], answer: 0 },
      { q: 'How much PSRAM does the board have, in MB?', numeric: 8, tol: 0 },
    ],
  },
  {
    id: 'esp-compute', title: 'Compute: cores, floats, fixed-point, SIMD',
    body: R`
<p>The ESP32-S3 has a hardware <b>single-precision FPU</b>. <code>double</code> is done in software and is many times slower. Write <code>1.0f</code>, not <code>1.0</code>, or C promotes to double silently.</p>
<p><b>Fixed-point</b>: store reals as scaled integers. Q16.16 = 16 integer bits + 16 fraction bits, value = int / 65536. Useful on chips without FPU; on the S3 float is usually fine, but fixed-point int16 data halves memory and enables SIMD.</p>
<p><b>SIMD</b>: the S3 has 128-bit vector (PIE) instructions; Espressif's <code>esp-dsp</code> library uses them for dot products, FFT, matrix ops.</p>
<p><b>Dual core + FreeRTOS</b>: <code>xTaskCreatePinnedToCore()</code>. Typical split: sim on one core, display transfer and IMU reads on the other. Or split the grid rows across both cores (needs Jacobi or red-black ordering).</p>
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
    ],
  }],
},
{
  id: 'disp', title: '7. Display & motion input',
  lessons: [
  {
    id: 'disp-screen', title: 'Drawing water on the round AMOLED',
    long: [{
      prompt: R`Describe the complete per-frame pipeline on the board, from reading the IMU to updated pixels on the round AMOLED. Say how you'd draw the water, what runs on which core, and where you'd expect the bottlenecks.`,
      points: [
        'Read the QMI8658 over I2C: accelerometer (gravity/tilt) and gyro (spin); filter the readings',
        'Turn them into the gravity vector and spin forces in screen axes',
        'Run one FLIP step: integrate particles, collisions, particles → grid, pressure solve, grid → particles',
        'Draw: colour fluid cells (or particle dots) on a black background, upscale to 466×466, mask outside the circle',
        'Send pixels with DMA over QSPI (SH8601) in strips, double-buffered so the CPU keeps working while a strip transfers',
        'Core split: e.g. sim on one core, drawing + display transfer + IMU reads on the other, synchronised per frame',
        'Bottlenecks: pressure iterations, particle count, and display bandwidth (~424 KB per full frame)',
      ],
      related: ['disp-screen', 'imu-forces', 'part-flip', 'esp-compute'],
    }],
    body: R`
<p><b>Display</b>: 1.43" round AMOLED, 466×466, SH8601 driver over <b>QSPI</b> (4 data lines). Pixel format usually RGB565 (2 bytes/pixel). AMOLED pixels emit light; black pixels are off, so air can simply be black. That saves power and makes the water pop.</p>
<p><b>Don't simulate at 466×466.</b> Run the grid at e.g. 48–96 cells and upscale. To draw the water, colour each fluid cell (shade by speed or depth for a nicer look), or draw each particle as a small dot.</p>
<p>Send pixels with DMA in strips/chunks via <code>esp_lcd_panel_draw_bitmap()</code>. Double buffer: compute the next strip while the previous transfers.</p>
<p>The screen is <b>round</b>: the tank <i>is</i> the circle. Mark cells outside it as solid, so water sloshes against the visible edge.</p>
<p><b>Input</b>: only the <b>QMI8658 IMU</b> (accelerometer + gyroscope, over I2C). The board also has an FT3168 touch controller, but your sim doesn't use it. Next lesson: turning IMU readings into forces.</p>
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
      { q: 'How to make water respect the round screen edge?', choices: ['Mark cells outside the circle as solid boundary', 'Clip pixels only at draw time', 'Use a smaller timestep', 'Rotate the grid'], answer: 0, explain: 'Clipping only hides water that still flows in the invisible corners.' },
      { q: 'Which part of the board is your sim\'s only input?', choices: ['QMI8658 IMU (accelerometer + gyro)', 'FT3168 touch', 'PCF85063 RTC', 'SH8601'], answer: 0 },
      { q: 'Main benefit of DMA for screen transfers?', choices: ['CPU keeps simulating while pixels are sent', 'Higher colour depth', 'Less RAM', 'Lower resolution'], answer: 0 },
    ],
  },
  {
    id: 'imu-forces', title: 'Tilt and spin: forces in the device\'s frame',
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
    ],
  }],
},
{
  id: 'render', title: '9. Rendering water in 3D',
  lessons: [
  {
    id: 'r-vectors', title: 'Vectors, dot and cross products for light',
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
    ],
  },
  {
    id: 'r-camera', title: 'Cameras, rays and perspective',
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
    ],
  },
  {
    id: 'r-surface', title: 'Finding the water surface',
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
    ],
  },
  {
    id: 'r-lighting', title: 'Shading: diffuse light, highlights, gamma',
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
    ],
  },
  {
    id: 'r-shadows', title: 'Shadows',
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
    ],
  },
  {
    id: 'r-reflect', title: 'Reflection, refraction and Fresnel',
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
    ],
  },
  {
    id: 'r-absorb', title: 'Water colour, depth and foam',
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
    ],
  },
  {
    id: 'r-esp', title: 'Fitting a renderer on the ESP32-S3',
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
    ],
  }],
},
{
  id: 'tools', title: 'Tools: git, ESP-IDF, C, IMU',
  lessons: [
  {
    id: 'tool-git', title: 'Git, GitHub and a repo that can be graded',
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
    ],
  },
  {
    id: 'tool-idf', title: 'ESP-IDF: build, flash, monitor',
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
    ],
  },
  {
    id: 'tool-c', title: 'C for simulations, tested on your Mac first',
    long: [{
      prompt: R`Explain how you'll write the fluid code in C so the exact same file runs on your Mac and on the ESP32-S3. Cover how you store grid and particle data, float vs double, memory allocation on each machine, how you see the result on the Mac, and how you test it.`,
      points: [
        'components/sim/fluid.c includes only standard headers (math.h, string.h); no ESP or Mac headers, so it compiles on both',
        'Grids as flat float arrays indexed with IX(i,j) = i + (N+2)*j; particles as separate arrays (px[], py[], vx[], vy[])',
        'Use float and f-suffixed constants (1.0f, sqrtf): double maths is slow on the ESP32-S3, which only has a single-precision FPU',
        'The caller passes in memory (or the sim uses static arrays), so the ESP32 side can allocate with heap_caps_malloc in internal RAM or PSRAM',
        'Desktop: compile with cc -O2 -Wall, write PPM frames, and turn them into a video with ffmpeg; -fsanitize=address catches out-of-bounds writes',
        'Tests: a test program asserts physical facts (divergence near zero after projection, particle count constant, particles stay inside the circle) and prints PASS/FAIL',
      ],
      related: ['tool-c', 'esp-mem', 'esp-compute', 'disc-fd'],
    }],
    body: R`
<p>You'll write the sim in <b>C</b>. It runs fast on the ESP32 and the board's tools expect it. The trick is to write it <b>once</b> and run it on your Mac first, where debugging is easy.</p>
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
<p><b>Test physics, not pixels.</b> <code>test/test_sim.c</code> runs the sim for a few steps and checks facts: divergence is near zero after projection, the particle count never changes, every particle is inside the tank. It prints PASS or FAIL, and you paste that into the README.</p>`,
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
      { q: 'A good automatic test for the pressure step checks that…', choices: ['Divergence is near zero afterwards', 'The output image looks blue', 'The code compiles', 'The file is under 100 lines'], answer: 0 },
    ],
  },
  {
    id: 'imu-read', title: 'Reading the QMI8658 motion sensor',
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
    ],
  }],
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
      id: 'p2d-m1', title: 'Toolchain and first pixels', buildDays: 4,
      lessons: ['tool-git', 'tool-idf', 'tool-c', 'esp-mem', 'esp-compute', 'disp-screen'],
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
      id: 'p2d-m2', title: 'Calculus to code', buildDays: 4,
      lessons: ['calc-deriv', 'calc-second', 'calc-integral', 'calc-diffeq', 'math-grad', 'math-divcurl', 'math-3b1b-ode', 'math-3b1b-heat', 'phys-basics', 'phys-ns', 'disc-fd', 'disc-cfl'],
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
      id: 'p2d-m3', title: 'The pressure solve', buildDays: 5,
      lessons: ['stam-overview', 'stam-advect', 'stam-project'],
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
      id: 'p2d-m4', title: 'FLIP water in a round tank', buildDays: 6,
      lessons: ['water-freesurface', 'part-flip'], optional: ['part-sph', 'part-lague'],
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
      id: 'p2d-m5', title: 'Tilt it: the finished device', buildDays: 7,
      lessons: ['imu-read', 'imu-forces'],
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
      id: 'p3d-m1', title: '3D water simulation', buildDays: 7,
      lessons: ['3d-grid'],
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
      id: 'p3d-m2', title: 'See the water', buildDays: 5,
      lessons: ['r-vectors', 'r-camera', 'r-surface'],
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
      id: 'p3d-m3', title: 'Light and shadow', buildDays: 4,
      lessons: ['r-lighting', 'r-shadows'],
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
      id: 'p3d-m4', title: 'Make it look like water', buildDays: 5,
      lessons: ['r-reflect', 'r-absorb'],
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
      id: 'p3d-m5', title: '3D on the board', buildDays: 8,
      lessons: ['r-esp'],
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
