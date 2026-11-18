// Headless check of sim.js: turning the device 90° clockwise must move the water to +x (device frame),
// keep it in the tank, and let the loop go idle. Run: node test/check-sim.js
const fs = require('fs');
const src = fs.readFileSync(require('path').join(__dirname, '../sim.js'), 'utf8');
let arcs = [], handlers = {}, rafs = [];
const ctx = { fillRect(){}, beginPath(){ arcs = []; }, moveTo(){}, arc(x, y){ arcs.push([x, y]); }, fill(){} };
const el = (id) => ({ id, width: 336, style: {}, getContext: () => ctx, setAttribute(){},
  addEventListener: (t, f) => { handlers[id + t] = f; }, setPointerCapture(){},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }) });
const els = { fluid: el('fluid'), dial: el('dial'), knob: el('knob') };
global.document = { getElementById: id => els[id], documentElement: {} };
global.getComputedStyle = () => ({ getPropertyValue: () => '#112233' });
global.matchMedia = () => ({ matches: false, addEventListener(){} });
global.requestAnimationFrame = f => rafs.push(f);
const warn = console.warn; let warned = false; console.warn = (...a) => { warned = true; warn(...a); };
eval(src);
const com = () => { let x = 0, y = 0; for (const [a, b] of arcs) { x += a; y += b; } return [x / arcs.length / 336 - .5, y / arcs.length / 336 - .5]; };
const run = k => { for (let i = 0; i < k && rafs.length; i++) rafs.shift()(); };
console.log('particles', arcs.length, 'settled com', com().map(v => v.toFixed(3)));
// Turn 90° clockwise over ~0.25 s with keyboard steps (15° each).
for (let i = 0; i < 6; i++) { handlers.knobkeydown({ key: 'ArrowRight', preventDefault(){} }); run(2); }
let f = 0; while (rafs.length && f < 3000) { run(1); f++; } console.log("frames until stop", f);
const c = com();
console.log('after 90° CW com', c.map(v => v.toFixed(3)));
const inside = arcs.every(([x, y]) => Math.hypot(x / 336 - .5, y / 336 - .5) < .5);
console.log('inside', inside, 'nan', arcs.some(([x]) => isNaN(x)), 'warn', warned, 'stopped', rafs.length === 0);
if (!(c[0] > 0.15 && Math.abs(c[1]) < 0.08 && inside)) { console.log('FAIL'); process.exit(1); }
console.log('PASS');
