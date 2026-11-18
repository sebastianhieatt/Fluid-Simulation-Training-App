// Tiny FLIP water tank in the round sidebar canvas, simulated in the device's frame like the real build.
// Dragging the ball on the bezel turns the "device" about z (screen axis): gravity rotates, and the spin
// adds Euler, centrifugal and Coriolis forces (module 7.2). Frame order follows Ten Minute Physics #18.
(function () {
  const cv = document.getElementById('fluid'), dial = document.getElementById('dial'), knob = document.getElementById('knob');
  if (!cv || !dial || !knob) return;

  // Units: tank diameter = 1, y points down the screen, angles positive clockwise (same as CSS rotate).
  const n = 32, h = 1 / n, inv = n, h2 = h / 2, NC = n * n;
  const G = 10, dt = 1 / 60, FLIP = 0.9, ITERS = 40, OVER = 1.9;
  // Cells with centre beyond Rw are solid. Particles stay within Rp, so they never sit in a solid cell
  // (where pressure can't hold them up and the water would slowly collapse).
  const Rw = 0.5 - h / 2, pr = 0.3 * h, Rp = Rw - 0.71 * h - pr;
  const zoom = 0.5 / (Rp + pr); // draw so the water still touches the rim
  const SOLID = 0, FLUID = 1, AIR = 2;

  const F = k => new Float32Array(k);
  const u = F(NC), v = F(NC), du = F(NC), dv = F(NC), pu = F(NC), pv = F(NC), s = F(NC), dens = F(NC);
  const type = new Int32Array(NC);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
    s[i * n + j] = Math.hypot((i + 0.5) * h - 0.5, (j + 0.5) * h - 0.5) < Rw ? 1 : 0;

  // Fill the lower ~40% of the circle with particles on a hex lattice.
  const xs = [], ys = [];
  for (let row = 0, y = 0.55; y < 1; row++, y += 2 * pr * 0.87)
    for (let x = row % 2 ? 2 * pr : pr; x < 1; x += 2 * pr)
      if (Math.hypot(x - 0.5, y - 0.5) < Rp) { xs.push(x); ys.push(y); }
  const NP = xs.length, px = Float32Array.from(xs), py = Float32Array.from(ys), vx = F(NP), vy = F(NP);

  // Spatial hash for pushing particles apart.
  const pInv = 1 / (2.2 * pr), pn = Math.floor(pInv) + 1, PNC = pn * pn;
  const cnt = new Int32Array(PNC), first = new Int32Array(PNC + 1), ids = new Int32Array(NP);
  const clampI = (a, lo, hi) => a < lo ? lo : a > hi ? hi : a;
  const pcell = i => clampI(Math.floor(px[i] * pInv), 0, pn - 1) * pn + clampI(Math.floor(py[i] * pInv), 0, pn - 1);

  // Device state: angle th (rad), smoothed angular velocity w and acceleration a.
  let th = 0, thPrev = 0, w = 0, a = 0;

  function integrate() {
    const gx = G * Math.sin(th), gy = G * Math.cos(th); // world "down" seen from a device turned by th
    const cap = 4 * G;
    for (let i = 0; i < NP; i++) {
      const rx = px[i] - 0.5, ry = py[i] - 0.5;
      // Euler (a ry, -a rx) + centrifugal w^2 r + Coriolis (2w vy, -2w vx), written for y-down, clockwise-positive.
      let fx = a * ry + w * w * rx + 2 * w * vy[i], fy = -a * rx + w * w * ry - 2 * w * vx[i];
      fx = clampI(fx, -cap, cap); fy = clampI(fy, -cap, cap);
      vx[i] += (gx + fx) * dt; vy[i] += (gy + fy) * dt;
      px[i] += vx[i] * dt; py[i] += vy[i] * dt;
    }
  }

  function pushApart(iters) {
    cnt.fill(0);
    for (let i = 0; i < NP; i++) cnt[pcell(i)]++;
    let sum = 0;
    for (let c = 0; c < PNC; c++) { sum += cnt[c]; first[c] = sum; }
    first[PNC] = sum;
    for (let i = 0; i < NP; i++) ids[--first[pcell(i)]] = i;
    const md = 2 * pr, md2 = md * md;
    for (let it = 0; it < iters; it++) for (let i = 0; i < NP; i++) {
      const cx = Math.floor(px[i] * pInv), cy = Math.floor(py[i] * pInv);
      for (let xi = Math.max(cx - 1, 0); xi <= Math.min(cx + 1, pn - 1); xi++)
        for (let yi = Math.max(cy - 1, 0); yi <= Math.min(cy + 1, pn - 1); yi++) {
          const c = xi * pn + yi;
          for (let k = first[c]; k < first[c + 1]; k++) {
            const id = ids[k];
            if (id === i) continue;
            let dx = px[id] - px[i], dy = py[id] - py[i];
            const d2 = dx * dx + dy * dy;
            if (d2 > md2 || d2 === 0) continue;
            const d = Math.sqrt(d2), sc = 0.5 * (md - d) / d;
            dx *= sc; dy *= sc;
            px[i] -= dx; py[i] -= dy; px[id] += dx; py[id] += dy;
          }
        }
    }
  }

  function collide() {
    const lim = Rp;
    for (let i = 0; i < NP; i++) {
      const dx = px[i] - 0.5, dy = py[i] - 0.5, d = Math.hypot(dx, dy);
      if (d <= lim) continue;
      const nx = dx / d, ny = dy / d;
      px[i] = 0.5 + nx * lim; py[i] = 0.5 + ny * lim;
      const vn = vx[i] * nx + vy[i] * ny;
      if (vn > 0) { vx[i] -= vn * nx; vy[i] -= vn * ny; }
    }
  }

  // Bilinear weights of point (x, y) on a grid offset by (ox, oy); calls fn(cellIndex, weight) 4 times.
  function splat(x, y, ox, oy, fn) {
    x = clampI(x, h, (n - 1) * h); y = clampI(y, h, (n - 1) * h);
    const x0 = Math.min(Math.floor((x - ox) * inv), n - 2), tx = (x - ox - x0 * h) * inv, x1 = Math.min(x0 + 1, n - 2);
    const y0 = Math.min(Math.floor((y - oy) * inv), n - 2), ty = (y - oy - y0 * h) * inv, y1 = Math.min(y0 + 1, n - 2);
    const sx = 1 - tx, sy = 1 - ty;
    fn(x0 * n + y0, sx * sy); fn(x1 * n + y0, tx * sy); fn(x1 * n + y1, tx * ty); fn(x0 * n + y1, sx * ty);
  }

  let rest = 0;
  function density() {
    dens.fill(0);
    for (let i = 0; i < NP; i++) splat(px[i], py[i], h2, h2, (c, wt) => { dens[c] += wt; });
    if (!rest) {
      let sum = 0, k = 0;
      // Interior cells only: half-empty surface and wall cells would make rest too low.
      for (let c = n; c < NC - n; c++)
        if (type[c] === FLUID && type[c - 1] === FLUID && type[c + 1] === FLUID && type[c - n] === FLUID && type[c + n] === FLUID) { sum += dens[c]; k++; }
      if (k) rest = sum / k;
    }
  }

  function toGrid() {
    pu.set(u); pv.set(v); u.fill(0); v.fill(0); du.fill(0); dv.fill(0);
    for (let c = 0; c < NC; c++) type[c] = s[c] ? AIR : SOLID;
    for (let i = 0; i < NP; i++) {
      const c = clampI(Math.floor(px[i] * inv), 0, n - 1) * n + clampI(Math.floor(py[i] * inv), 0, n - 1);
      if (type[c] === AIR) type[c] = FLUID;
    }
    for (let i = 0; i < NP; i++) {
      splat(px[i], py[i], 0, h2, (c, wt) => { u[c] += vx[i] * wt; du[c] += wt; });
      splat(px[i], py[i], h2, 0, (c, wt) => { v[c] += vy[i] * wt; dv[c] += wt; });
    }
    for (let c = 0; c < NC; c++) { if (du[c]) u[c] /= du[c]; if (dv[c]) v[c] /= dv[c]; }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const c = i * n + j, solid = type[c] === SOLID;
      if (solid || (i > 0 && type[c - n] === SOLID)) u[c] = pu[c];
      if (solid || (j > 0 && type[c - 1] === SOLID)) v[c] = pv[c];
    }
  }

  function solve() {
    pu.set(u); pv.set(v);
    for (let it = 0; it < ITERS; it++)
      for (let i = 1; i < n - 1; i++) for (let j = 1; j < n - 1; j++) {
        const c = i * n + j;
        if (type[c] !== FLUID) continue;
        const sx0 = s[c - n], sx1 = s[c + n], sy0 = s[c - 1], sy1 = s[c + 1], ss = sx0 + sx1 + sy0 + sy1;
        if (!ss) continue;
        let div = u[c + n] - u[c] + v[c + 1] - v[c];
        if (rest > 0 && dens[c] > rest) div -= dens[c] - rest; // drift: push water out of crowded cells
        const p = -div / ss * OVER;
        u[c] -= sx0 * p; u[c + n] += sx1 * p; v[c] -= sy0 * p; v[c + 1] += sy1 * p;
      }
  }

  function toParticles() {
    for (const [f, prev, ox, oy, vel, off] of [[u, pu, 0, h2, vx, n], [v, pv, h2, 0, vy, 1]])
      for (let i = 0; i < NP; i++) {
        let ws = 0, pic = 0, corr = 0;
        splat(px[i], py[i], ox, oy, (c, wt) => {
          if (type[c] === AIR && type[c - off] === AIR) return; // face touches no water
          ws += wt; pic += wt * f[c]; corr += wt * (f[c] - prev[c]);
        });
        if (ws > 0) { pic /= ws; vel[i] = (1 - FLIP) * pic + FLIP * (vel[i] + corr / ws); }
      }
  }

  function step() {
    integrate(); pushApart(2); collide();
    toGrid(); density(); solve(); toParticles();
  }

  // Rendering: overlapping dots read as one body of water.
  const ctx = cv.getContext('2d'), W = cv.width;
  const rgb = name => {
    const m = getComputedStyle(document.documentElement).getPropertyValue(name).trim().match(/\w\w/g);
    return m ? `rgb(${m.map(x => parseInt(x, 16))})` : '#000';
  };
  let bg, dye;
  const readColors = () => { bg = rgb('--sim-bg'); dye = rgb('--sim-dye'); };
  readColors();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { readColors(); draw(); });
  function draw() {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, W);
    ctx.fillStyle = dye; ctx.beginPath();
    const r = 1.8 * pr * W * zoom, X = i => (0.5 + (px[i] - 0.5) * zoom) * W, Y = i => (0.5 + (py[i] - 0.5) * zoom) * W;
    for (let i = 0; i < NP; i++) { ctx.moveTo(X(i) + r, Y(i)); ctx.arc(X(i), Y(i), r, 0, 2 * Math.PI); }
    ctx.fill();
  }

  // Input: the ball on the bezel sets the device angle.
  let dragging = false;
  const show = () => {
    dial.style.transform = `rotate(${th}rad)`;
    const deg = Math.round(((th * 180 / Math.PI) % 360 + 540) % 360 - 180);
    knob.setAttribute('aria-valuenow', deg);
    knob.setAttribute('aria-valuetext', `${deg} degrees`);
  };
  function turnTo(raw) { // keep th continuous so a full turn doesn't jump by 2π
    const d = ((raw - th + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    th += d; show(); wake();
  }
  knob.addEventListener('pointerdown', e => { dragging = true; knob.setPointerCapture(e.pointerId); e.preventDefault(); });
  knob.addEventListener('pointermove', e => {
    if (!dragging) return;
    const r = dial.getBoundingClientRect();
    turnTo(Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) + Math.PI / 2);
  });
  const release = () => { dragging = false; };
  knob.addEventListener('pointerup', release);
  knob.addEventListener('pointercancel', release);
  knob.addEventListener('keydown', e => {
    const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!k) return;
    e.preventDefault(); turnTo(th + k * Math.PI / 12);
  });

  let running = false, calm = 0, com = [0, 0], comSpeed = 1;
  function frame() {
    // Gyro-like signals from the angle, low-pass filtered as the lesson recommends.
    const wRaw = (th - thPrev) / dt; thPrev = th;
    const wNew = w + 0.3 * (wRaw - w);
    a += 0.3 * ((wNew - w) / dt - a); w = wNew;
    step(); draw();
    // Idle test on the water's centre of mass: FLIP particles keep milling about inside a still body.
    let cx = 0, cy = 0;
    for (let i = 0; i < NP; i++) { cx += px[i]; cy += py[i]; }
    cx /= NP; cy /= NP;
    comSpeed += 0.05 * (Math.hypot(cx - com[0], cy - com[1]) / dt - comSpeed); com = [cx, cy];
    calm = !dragging && comSpeed < 0.04 && Math.abs(w) < 0.01 ? calm + 1 : 0;
    if (calm > 60) { running = false; w = a = 0; comSpeed = 1; return; } // stop burning CPU once the water is still
    requestAnimationFrame(frame);
  }
  function wake() { if (!running) { running = true; calm = 0; requestAnimationFrame(frame); } }

  for (let k = 0; k < 90; k++) step(); // settle before first paint so nothing moves on load
  show(); draw();

  // Self-check: after settling, every particle is still inside the tank.
  if (!px.every((x, i) => Math.hypot(x - 0.5, py[i] - 0.5) <= Rp + 1e-6)) console.warn('sim: particle escaped tank');
})();
