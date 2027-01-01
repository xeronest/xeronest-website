import { THREE, clamp, ease, mix, v3, shopLight } from './kit.js';
import { buildShop } from './shop.js';
import { VIEWS, TALK, openView } from './views.js';
import { STEPS, END, STATIONS, PAGES, DOCS, SLIDES, TABS } from './content.js';
import { hit as tally } from './count.js';

const $ = s => document.querySelector(s), root = document.documentElement, stage = $('#stage');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, small = Math.min(innerWidth, innerHeight) < 600 || (navigator.deviceMemory || 8) <= 4;

// ---------- load everything first, with the real bytes on the bar
const FILES = { inbox: ['h7-inbox.jpg', 119094], read: ['part-read.jpg', 132977], send: ['t7-send.jpg', 83698], summary: ['q7-summary.jpg', 52478], nest: ['t7-nest.jpg', 158806], op: ['t7-laser.jpg', 80987], bend: ['t7-bend.jpg', 116632], jobs: ['jobs-wall.jpg', 82327], word: ['logo-word.png', 30755], mark: ['logo-mark-t.png', 29236], sheet: ['fn-sheet.jpg', 76729], station: ['dl7-station.jpg', 56269] };
const total = Object.values(FILES).reduce((a, f) => a + f[1], 0); let got = 0, shown = 0;
const bar = k => { shown = Math.max(shown, k); $('#load i').style.transform = `scaleX(${shown})`; $('#load').setAttribute('aria-valuenow', Math.round(shown * 100)); };
const say = t => { $('#loadmsg').textContent = t; };
async function grab([name]) { const r = await fetch('./img/' + name); if (!r.ok) throw new Error(name); const rd = r.body.getReader(), parts = []; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; bar(.1 + .55 * Math.min(1, got / total)); } return createImageBitmap(new Blob(parts)); }
const nap = () => new Promise(r => setTimeout(r, 0));

boot().catch(e => { console.error(e); root.classList.add('flat'); tally('flat'); ready(); });

function ready() { root.classList.add('ready'); setTimeout(() => $('#loader').remove(), 900); }

async function boot() {
  const ui = makeUI();
  const test = document.createElement('canvas').getContext('webgl2'); if (!test) { ui.flat(); throw new Error('This browser has no WebGL 2, so the still picture is shown.'); }
  bar(.06);
  const bmp = Object.fromEntries(await Promise.all(Object.entries(FILES).map(async ([k, f]) => [k, await grab(f)]))); await document.fonts.ready.catch(() => 0);
  say('Setting up the machines'); await nap();
  const ren = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); let dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
  ren.setPixelRatio(dpr); ren.toneMapping = THREE.NeutralToneMapping; ren.toneMappingExposure = 1.1; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; stage.prepend(ren.domElement);
  const aniso = ren.capabilities.getMaxAnisotropy();
  // app screens sit whole on a dark 16:9 monitor; pictures keep their own shape
  const screen = (b, w = 1600, h = 900, fill = false) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#0f1a24'; g.fillRect(0, 0, w, h); const k = fill ? Math.max(w / b.width, h / b.height) : Math.min(w / b.width, h / b.height), W = b.width * k, H = b.height * k; g.drawImage(b, (w - W) / 2, fill ? 0 : (h - H) / 2, W, H); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
  const pic = b => { const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
  const tex = { inbox: screen(bmp.inbox), read: screen(bmp.read), send: screen(bmp.send), summary: screen(bmp.summary), nest: screen(bmp.nest), op: screen(bmp.op, 1200, 800, true), bend: screen(bmp.bend, 1320, 800, true), jobs: screen(bmp.jobs, 1600, 900, true), partT: screen(bmp.read, 1080, 680), word: pic(bmp.word), mark: pic(bmp.mark) };
  bar(.7); await nap();

  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a1730); scene.fog = new THREE.Fog(0x0a1730, 95, 170);
  scene.environment = new THREE.PMREMGenerator(ren).fromScene(shopLight(), .025).texture; scene.environmentIntensity = .95;
  scene.add(new THREE.HemisphereLight(0xdfeaff, 0x59647a, .42));
  const sun = new THREE.DirectionalLight(0xfff4e6, 2.7); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 2048 : 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 3; scene.add(sun, sun.target);
  const cam = new THREE.PerspectiveCamera(34, 1, .08, 120);
  say('Opening the shop'); const shop = buildShop(scene, tex, small); bar(.82); await nap();

  // the blue floor panel under the station you point at
  const hl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x0066e6, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); hl.rotation.x = -Math.PI / 2; hl.position.y = .006; scene.add(hl);

  // ---------- camera: one continuous flight [time, position, look-at]
  // the whole site, yard included, always fits the window: step back until every corner is inside, and look down more steeply when the window is narrow
  const CORNERS = [-36.6, 21.3].flatMap(x => [[x, 0, 9.6], [x, 0, -11.6], [x, x < 0 ? 4.4 : 5.4, -11.6]]).map(c => v3(...c)).concat([v3(-21, 5.4, -11.6), v3(-21, 5.3, 9.4)]), fc = new THREE.PerspectiveCamera(), fv = v3(0, 0, 0); let fitFor = 0, fit = null;
  const wide = () => { const A = cam.aspect; if (A < 1) return [38, 34, 1, -2.5, 0, -1.2]; if (Math.abs(A - fitFor) < .004) return fit; fitFor = A; fc.fov = cam.fov; fc.aspect = A; fc.near = .1; fc.far = 200; fc.updateProjectionMatrix(); const el = THREE.MathUtils.degToRad(clamp(35 + (1.8 - A) * 30, 33, 50)), top = H > 0 ? 1 - 2 * Math.min(.34, 150 / H) : .6, bot = H > 0 ? -1 + 2 * Math.min(.2, 72 / H) : -.8; let t = v3(-7.6, 0, -1), d = 40;
    for (let n = 0; n < 40; n++) { fc.position.set(t.x + 1.5, t.y + Math.sin(el) * d, t.z + Math.cos(el) * d); fc.lookAt(t); fc.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const c of CORNERS) { fv.copy(c).project(fc); x0 = Math.min(x0, fv.x); x1 = Math.max(x1, fv.x); y0 = Math.min(y0, fv.y); y1 = Math.max(y1, fv.y); } const s = Math.max((x1 - x0) / 1.95, (y1 - y0) / (top - bot)); const k = d * Math.tan(fc.fov * Math.PI / 360); t.x += (x0 + x1) / 2 * k * A * .7; const off = (y0 + y1) / 2 - (top + bot) / 2; t.z -= off * k / Math.sin(el) * .7; d *= 1 + (s - 1) * .7; }
    return fit = [t.x + 1.5, Math.sin(el) * d, t.z + Math.cos(el) * d, t.x, 0, t.z]; };
  const FULL = [
    [0, 0, 30, 40, -7, 0, -2],
    [2.9, -2, 15, 19, -6, 0.8, -4.5],
    [5.2, -11.6, 4.4, 1.2, -14.9, 1.2, -8.4],
    [7.4, -14.1, 1.72, -6.6, -14.95, 1.2, -9.45],
    [10.6, -14.2, 1.5, -7.6, -15, 1.2, -9.45],
    [14, -14.6, 1.47, -7.65, -15.15, 1.19, -9.45],
    [16.4, -14.5, 1.6, -7.1, -14.7, 1.3, -9.4],
    [18.6, -12.3, 2.7, -3.2, -8, 1.3, -7],
    [20.6, -9.6, 2.5, -2.5, -6.8, 1.1, -7],
    [22.8, -4.9, 3.1, -2.6, -4.4, 1.5, -7.1],
    [25, -1.3, 4.15, -4.1, -1.2, 1.15, -7.15],
    [28.4, -0.9, 4.2, -4.2, -1.15, 1.1, -7.2],
    [30.6, 2.3, 2.5, -2.7, -0.9, 1.3, -7.3],
    [32.6, 3, 1.75, -4.7, 1.6, 0.95, -7],
    [34.3, 2.3, 1.36, -6.3, 1.38, 0.9, -6.78],
    [36.4, 2.5, 1.5, -6.25, 1.6, 0.88, -6.95],
    [38.3, 3.2, 3, -5.9, 2.5, 0.88, -7.1],
    [40.6, 3.9, 3.3, -4.6, 2.5, 0.86, -7.2],
    [42.4, 1.5, 2.5, -2.9, -1.9, 0.8, -6.3],
    [45.6, -0.3, 2.1, -2.7, -2.7, 0.65, -5.6],
    [47.6, 0.6, 2.2, -0.6, -2.8, 0.75, -3.9],
    [49.4, 3.4, 2.2, 0.9, -1.6, 0.8, -2.1],
    [50.9, 8.4, 2.1, 1.3, 5, 0.8, -1.9],
    [52.2, 11.8, 2.5, 2, 12.6, 0.85, -1],
    [54, 13.4, 2.2, 7.3, 13.3, 0.95, 3.4],
    [55.4, 12.7, 1.75, 5.9, 12, 0.95, 3.9],
    [58, 10.9, 1.9, 6.6, 11, 0.85, 3.7],
    [59.8, 8, 1.85, 6.5, 5.8, 1.05, 3.9],
    [61.4, 6.62, 1.3, 4.3, 5.62, 1.04, 3.84],
    [67.8, 6.55, 1.27, 4.22, 5.62, 1.05, 3.84],
    [69.6, 5.9, 1.9, 6.5, 4.4, 0.85, 4.3],
    [71.6, 2.2, 1.65, 5.7, 0.7, 0.85, 3.8],
    [75.4, 0.7, 1.9, 6.5, -0.6, 0.5, 3.8],
    [77.4, -4.5, 1.9, 6.6, -7, 1, 4],
    [79, -6.75, 1.38, 5.15, -7.6, 0.97, 3.95],
    [82.6, -6.95, 1.34, 5.05, -7.6, 0.97, 3.95],
    [84.8, -12.5, 8, 9.4, -22.5, 0.8, 0.4],
    [86.6, -20.6, 8.6, 8.8, -26.4, 0.6, -1.4],
    [89.4, -24.6, 3.6, 4.4, -31, 1.1, -4.4],
    [92.6, -29.4, 2.5, -1.6, -33.3, 1.35, -7.8],
    [95, -23, 7, 7.4, -19, 1, 3.4],
    [98.4, -15.5, 1.75, 6.9, -16, 1.15, 4.85],
    [99.6, -15.82, 1.62, 5.78, -16, 1.16, 4.92],
    [102, -15.85, 1.6, 5.75, -16, 1.16, 4.92],
    [104, -15.2, 2, 7.9, -16, 1.05, 4.4],
    [106.6, -14.2, 2.5, 9.4, -15.8, 0.9, 3.8],
    [111, 0, 30, 40, -7, 0, -2]];
  // the short flight: six moments at a calm pace, and a quick straight glide between them. The full job plays every step.
  const KS = [...FULL.filter(r => r[0] <= 40.6 || (r[0] > 61 && r[0] < 68) || r[0] >= 98.4), [43, 5.4, 3.2, -3.4, -1.6, 1, -4.4], [46, 8.2, 3.5, -1.8, 1.5, 1, 1.6], [49.5, 11, 3.3, 2.6, 5.5, 1, 4], [53.5, 10.2, 2.8, 6.9, 5.8, 1, 4.5], [57.5, 8.4, 2.2, 6.7, 5.6, 1.05, 4], [72, 6.5, 2.6, 8, 3, 1, 4], [84, -5, 2.8, 9.5, -11, 1, 4.5], [95.5, -13.4, 2.2, 8.4, -16, 1.1, 4.7]].sort((a, b) => a[0] - b[0]);
  const PACE = [[0, 1.7], [6, 1.3], [11, 1.25], [17.2, 4.2], [23.6, 1.3], [29.4, 2], [33, 1.7], [41, 8.5], [60.3, 1.35], [68.6, 9.5], [97.2, 1.35], [103.6, 2.3]]; let brief = true, rate = 1.7;
  const ends = () => { const w = wide(); FULL[0].splice(1, 6, ...w); FULL[FULL.length - 1].splice(1, 6, ...w); FULL[1].splice(1, 6, ...(cam.aspect < 1 ? [10, 15, 9, -7, .8, -4.5] : [-2, 15, 19, -6, .8, -4.5])); };       // tall screens look down the length of the shop
  const camAt = (t, p, l) => { const K = brief ? KS : FULL; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const a = K[i], b = K[i + 1], z = K[Math.max(0, i - 1)], c = K[Math.min(K.length - 1, i + 2)], h = b[0] - a[0], u = clamp((t - a[0]) / h), u2 = u * u, u3 = u2 * u; const f = n => { const m0 = i === 0 ? 0 : slope(z, a, b, n), m1 = i === K.length - 2 ? 0 : slope(a, b, c, n); return (2 * u3 - 3 * u2 + 1) * a[n] + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * b[n] + (u3 - u2) * h * m1; }; p.set(f(1), f(2), f(3)); l.set(f(4), f(5), f(6)); };
  const slope = (a, b, c, n) => { const s0 = (b[n] - a[n]) / (b[0] - a[0]), s1 = (c[n] - b[n]) / (c[0] - b[0]); return s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1); };       // never overshoots a stop

  // ---------- state
  let mode = 'tour', t = 0, clock = 0, live = 0, paused = false, open = null, hover = null, shift = 0, W = 1, H = 1; const P = v3(0, 0, 0), L = v3(0, 0, 0), cp = v3(0, 0, 0), cl = v3(0, 0, 0), ptr = { x: 0, y: 0 };
  let zoom = 1, moved = 0; const pan = { x: 0, z: 0 }, fingers = new Map(); const fix = () => { const r = clamp((zoom - 1) * 1.4); pan.x = clamp(pan.x, -29 * r, 27 * r); pan.z = clamp(pan.z, -9 * r, 10 * r); root.classList.toggle('zoomed', zoom > 1.12); }; const zoomTo = z => { zoom = clamp(z, 1, 5); fix(); };
  const fly = { k: 1, d: 1, p: v3(0, 0, 0), l: v3(0, 0, 0) };
  const START = { office: 6, cell: 19, qc: 51, brake: 59.5, pack: 70.5, weld: 77, yard: 84, dispatch: 96.5 }, LEAD = { office: 6, cell: 5, qc: 8, brake: 8, pack: 8, weld: 8, yard: 7, dispatch: 12 }, HOLD = { office: 1, cell: 3, qc: 0, brake: 0, pack: 2.5, weld: 0, yard: 0, dispatch: 2 };
  const pose = () => { for (const n in START) { const len = shop.len[n], per = len + HOLD[n]; let s; if (mode === 'tour' && t >= START[n] - LEAD[n]) s = clamp(t - START[n], 0, n === 'qc' ? 99 : len); else if (mode === 'tour') s = Math.min(len, (clock + len * .4) % per); else s = Math.min(len, (live + len) % per); shop[n](s); } };
  const size = () => { fitFor = 0; W = stage.clientWidth; H = stage.clientHeight; ren.setSize(W, H, false); cam.aspect = W / H; cam.fov = Math.min(62, Math.max(34, THREE.MathUtils.radToDeg(2 * Math.atan(.45 / cam.aspect)))); cam.updateProjectionMatrix(); ends(); };
  new ResizeObserver(size).observe(stage); size();
  const light = (f, r) => { sun.target.position.copy(f); sun.position.copy(f).add(v3(7.5, 17, 9.5)); const s = sun.shadow.camera; if (Math.abs(s.right - r) > .05) { s.left = s.bottom = -r; s.right = s.top = r; s.near = 1; s.far = 60; s.updateProjectionMatrix(); } };
  const station = id => STATIONS.find(s => s.id === id);
  const goal = (p, l) => { if (mode === 'tour') return camAt(t, p, l); if (open) { const c = open.cam, k = cam.aspect < 1 ? 1.35 : 1; l.set(c[3], c[4], c[5]); p.set(c[0], c[1], c[2]).sub(l).multiplyScalar(k).add(l); } else { const w = wide(); l.set(w[3], w[4], w[5]); p.set(w[0] + ptr.x * 1.6 / zoom, w[1] - ptr.y * .8 / zoom, w[2]).sub(l).multiplyScalar(1 / zoom); l.x += pan.x; l.z += pan.z; l.y = mix(w[4], .8, clamp((zoom - 1) * 1.5)); p.add(l); } };
  let lit = null; const glowAt = s => { const z = s.zone; hl.scale.set(z[2] - z[0], z[3] - z[1], 1); hl.position.set((z[0] + z[2]) / 2, s.id === 'office' ? .034 : .006, (z[1] + z[3]) / 2); };
  const startFly = d => { fly.k = 0; fly.d = d; fly.p.copy(cp); fly.l.copy(cl); };

  let drawn = 0, slow = 0, cnt = 0, acc = 0;
  const frame = (dt, warm) => {
    clock += dt; if (mode === 'tour') { if (!paused) { const want = brief ? PACE.findLast(r => r[0] <= t)[1] : 1; rate += (want - rate) * (1 - Math.exp(-dt * 6)); t += dt * rate; } if (t >= END && !warm) { t = END; setMode('shop', false); } } else live += dt;
    pose(); shop.ambient(clock, Math.min(dt, .05));
    goal(P, L); if (fly.k < 1 && !warm) { fly.k = Math.min(1, fly.k + dt / fly.d); const e = ease(fly.k); cp.lerpVectors(fly.p, P, e); cp.y += Math.sin(e * Math.PI) * Math.min(2.2, fly.p.distanceTo(P) * .1); cl.lerpVectors(fly.l, L, e); } else { const k = mode === 'tour' || warm ? 1 : 1 - Math.exp(-dt * 4); cp.lerp(P, k); cl.lerp(L, k); }
    cam.position.copy(cp); cam.lookAt(cl);
    const want = open ? 1 : 0, sh = W > 820; shift += (want - shift) * (1 - Math.exp(-dt * 5)); if (shift > .002) cam.setViewOffset(W, H, sh ? shift * 210 : 0, sh ? 0 : shift * H * .31, W, H); else cam.clearViewOffset();
    const far = clamp((cp.distanceTo(cl) - 4) / 24); light(far > .5 ? v3(mix(cl.x, -7.5, far * far), 0, mix(cl.z, -1, far)) : cl, mix(6.5, 32, far));
    hl.material.opacity += ((open || mode !== 'shop' ? 0 : hover ? .46 : lit ? .3 : 0) - hl.material.opacity) * (1 - Math.exp(-dt * 12)); hl.visible = hl.material.opacity > .01;
    sun.shadow.autoUpdate = slow < 2 || (drawn & 1) === 0; ren.render(scene, cam); drawn++;
  };
  // a slower machine gets fewer pixels, never a stutter
  const tune = dt => { acc += dt; if (++cnt < 45) return; const ms = acc / cnt * 1000; cnt = acc = 0; if (ms > 23 && dpr > .8) { dpr = Math.max(.8, dpr * .82); slow++; ren.setPixelRatio(dpr); size(); } };

  // ---------- hover and click
  const ray = new THREE.Raycaster(), m2 = new THREE.Vector2(), boxes = STATIONS.map(s => new THREE.Box3(v3(s.zone[0], 0, s.zone[1]), v3(s.zone[2], 2.3, s.zone[3]))), hit = v3(0, 0, 0);
  const pick = e => { const r = stage.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ptr.x = m2.x; ptr.y = m2.y; if (mode !== 'shop' || open) return null; ray.setFromCamera(m2, cam); let best = null, bd = 1e9; boxes.forEach((b, i) => { if (ray.ray.intersectBox(b, hit)) { const d = hit.distanceTo(ray.ray.origin); if (d < bd) { bd = d; best = STATIONS[i]; } } }); return best; };
  const setHover = s => { if (hover === s) return; hover = s; ui.hover(s); stage.style.cursor = s ? 'pointer' : ''; if (s || lit) glowAt(s || lit); };
  const can = e => mode === 'shop' && !open && !ui.busy() && !e.target.closest('button,a,.hero');
  stage.addEventListener('wheel', e => { if (!can(e)) return; e.preventDefault(); const g = ground(e), z0 = zoom; zoomTo(zoom * Math.exp(-e.deltaY * .0013)); if (g && zoom > z0) { const k = 1 - z0 / zoom; pan.x += (g.x - L.x) * k; pan.z += (g.z - L.z) * k; fix(); } }, { passive: false });
  const ground = e => { const r = stage.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(m2, cam); const o = ray.ray.origin, d = ray.ray.direction; return d.y < -.01 ? o.clone().addScaledVector(d, -o.y / d.y) : null; };
  stage.addEventListener('pointerdown', e => { moved = 0; if (can(e)) fingers.set(e.pointerId, [e.clientX, e.clientY]); });
  stage.addEventListener('pointermove', e => { const f = fingers.get(e.pointerId); if (!f) return; const gap = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }, two = fingers.size === 2, g0 = two ? gap() : 0, dx = e.clientX - f[0], dy = e.clientY - f[1]; f[0] = e.clientX; f[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); if (two) { zoomTo(zoom * gap() / (g0 || 1)); return; } if (zoom > 1.01 && moved > 5) { const u = 2 * cp.distanceTo(cl) * Math.tan(cam.fov * Math.PI / 360) / H, a = Math.atan2(cp.x - cl.x, cp.z - cl.z), fx = -dx * u, fz = -dy * u * 1.5; pan.x += fx * Math.cos(a) + fz * Math.sin(a); pan.z += -fx * Math.sin(a) + fz * Math.cos(a); fix(); setHover(null); } });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) stage.addEventListener(n, e => fingers.delete(e.pointerId));
  stage.addEventListener('pointermove', e => { if (fingers.size) return; if (e.pointerType !== 'touch') setHover(pick(e)); }); stage.addEventListener('pointerleave', () => setHover(null));
  stage.addEventListener('click', e => { if (e.target.closest('button,a') || moved > 6) return; const s = pick(e); if (s) show(s); });
  const show = s => { setHover(null); if (mode === 'tour') setMode('shop', false); open = s; ui.panel(s); startFly(1.5); };
  const hide = () => { if (!open) return; open = null; ui.panel(null); startFly(1.4); };
  function setMode(m, jump) { if (mode === m && !jump) return; mode = m; root.dataset.mode = m; if (m === 'shop') { live = 0; if (t < END) startFly(1.8); else fly.k = 1; } ui.mode(m); }
  const seek = x => { ui.blink(() => { open = null; ui.panel(null); setHover(null); paused = false; ui.paused(false); t = x; fly.k = 1; setMode('tour', true); }); };
  ui.on({ show: id => { ui.page(null); show(station(id)); }, hide, skip: () => { t = Math.min(t, END - .01); setMode('shop', false); }, replay: full => { ui.page(null); brief = !full; rate = 1; ui.brief(brief); seek(brief ? 0 : 2.2); }, seek, pause: () => { paused = !paused; ui.paused(paused); }, zoom: d => { if (d) zoomTo(zoom * (d > 0 ? 1.45 : 1 / 1.45)); else { zoom = 1; pan.x = pan.z = 0; fix(); } }, light: id => { lit = id ? station(id) : null; if (lit && !hover) { hl.material.opacity = 0; glowAt(lit); } }, hover: id => { if (mode === 'shop' && !open) setHover(id ? station(id) : null); } });

  // ---------- warm every view once behind the loading screen, so nothing stalls during the flight
  say('Warming up the lasers'); await ren.compileAsync(scene, cam);
  const warm = [1, 8, 13, 21, 27, 31, 38, 44, 48, 51, 54, 64, 73, 80, 88, 92, 101, 106]; for (let i = 0; i < warm.length; i++) { brief = i % 2 === 1; t = warm[i]; frame(.016, true); bar(.84 + .16 * (i + 1) / warm.length); await nap(); }
  t = 0; clock = 0; brief = true; ui.brief(true); root.dataset.mode = 'tour'; if (reduce) { t = END; setMode('shop', false); goal(cp, cl); } else ui.mode('tour');
  const pv = v3(0, 0, 0); let last = performance.now(), on = false;
  const loop = now => { const dt = Math.min(.1, (now - last) / 1000); last = now; if (!window.__shop.hold && !(ui.busy() && drawn > 40)) { frame(dt, false); if (dt < .09) tune(dt); }
    ui.step(mode === 'tour' ? t : -1); if (mode === 'shop' && !open) ui.pins(s => { pv.set(...s.pin).project(cam); return [(pv.x * .5 + .5) * W, (-pv.y * .5 + .5) * H, pv.z < 1]; }, W, H);
    if (mode === 'shop' && !open && !ui.busy()) ui.say(dt, id => { const q = shop.talk[id]; if (!q.o.visible) return null; q.head.getWorldPosition(pv); pv.y += .26; pv.project(cam); return pv.z < 1 ? [(pv.x * .5 + .5) * W, (-pv.y * .5 + .5) * H] : null; }, W, H);
    if (!on) { on = true; ready(); tally('ready'); ui.live(); } requestAnimationFrame(loop); };
  window.__shop = { hold: false, at(x, full = true) { this.hold = true; brief = !full; ui.brief(brief); mode = 'tour'; root.dataset.mode = 'tour'; open = null; t = x; ui.mode('tour'); paused = true; clock = x; for (let i = 0; i < 8; i++) frame(.03, true); ui.step(x); }, info: () => ren.info.render, dpr: () => dpr };
  requestAnimationFrame(x => { last = x; loop(x); });
}

// ---------- everything in HTML
function makeUI() {
  let act = {}; const cap = $('#cap'), card = $('#card'), panel = $('#panel'), pageBox = $('#page'), pins = $('#pins'), rail = $('#rail'); let cur = -2, back = null;
  rail.innerHTML = STEPS.map((s, i) => `<button type="button" data-i="${i}"><i><b></b></i><span>${s.name}</span></button>`).join('');
  pins.innerHTML = STATIONS.map(s => `<button type="button" class="pin" data-id="${s.id}"><span class="nm">${s.name}</span><span class="pop"><strong>${s.name}</strong>${s.sub}<em>Click to step inside</em></span></button>`).join('');
  const BRIEF = { Email: [6, 11], Quote: [11, 17.2], Nesting: [23.6, 29.4], Laser: [29.4, 41], Bending: [60.3, 68.6], Dispatch: [97.2, 104.6] }; let brief = true; const win = n => brief ? BRIEF[STEPS[n].name] || [1e9, 1e9 + 1] : [STEPS[n].t, STEPS[n + 1]?.t ?? 107];
  const segs = [...rail.querySelectorAll('b')], pinEl = Object.fromEntries([...pins.children].map(b => [b.dataset.id, b]));
  rail.onclick = e => { const b = e.target.closest('button'); if (b) act.seek?.(Math.max(0, win(b.dataset.i)[0] - .1)); };
  pins.onclick = e => { const b = e.target.closest('.pin'); if (b) { back = b; act.show?.(b.dataset.id); } }; pins.addEventListener('focusin', e => act.hover?.(e.target.dataset.id)); pins.addEventListener('focusout', () => act.hover?.(null)); pins.addEventListener('pointerover', e => { const b = e.target.closest('.pin'); if (b) act.hover?.(b.dataset.id); });
  $('#skip').onclick = () => act.skip?.(); $('#pause').onclick = () => act.pause?.();
  const menu = o => { $('#nav').classList.toggle('open', o); $('#menu').setAttribute('aria-expanded', o); }; $('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
  const nums = a => (a || []).map(([b, t]) => `<div><b>${b}</b><span>${t}</span></div>`).join('');
  // ---------- windows: everything opens here, with a way back
  let hist = [], at = null, token = 0; const cache = {};
  const load = k => cache[k] ||= fetch(`./docs/${k}.txt`).then(r => { if (!r.ok) throw 0; return r.text(); });
  const page = (id, keep) => {
    menu(false); const was = pageBox.classList.contains('on'); if (!keep) hist = id && was && at !== id && id[0] !== '@' ? [...hist, at] : []; at = id; const my = ++token; pageBox.classList.toggle('on', !!id); pageBox.inert = !id;
    document.querySelectorAll('nav [data-open],#tabs [data-open]').forEach(b => b.setAttribute('aria-current', b.dataset.open === id || (id && id[0] !== '@' && b.dataset.open === '@guides'))); if (!id) return; tally(id.startsWith('@see:') ? 'see.' + id.slice(5) : 'page.' + id.replace('@', ''));
    const box = $('#pagein'); box.onclick = null; pageBox.classList.toggle('full', id.startsWith('@see:')); if (id.startsWith('@see:')) { openView(id.slice(5), box, go); $('#pageback').hidden = !hist.length; $('#pagebody').scrollTop = 0; $('#pagex').focus({ preventScroll: true }); return; }
    box.innerHTML = id[0] === '@' ? PAGES[id.slice(1)] : `<h2>${DOCS[id]}</h2>${id === 'tablet' ? '<p class="row"><a class="btn p" href="https://app.xeronest.com/stationapp/xeronest-station.apk" target="_blank" rel="noopener">Download the app, 1.2 MB</a></p>' : ''}<div class="prose" data-doc="${id}"></div>`;
    $('#pageback').hidden = !hist.length; $('#pagebody').scrollTop = 0; $('#pagex').focus({ preventScroll: true }); $('#tabs [aria-current=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    const d = box.querySelector('[data-doc]'); if (d) { d.textContent = 'Opening…'; load(d.dataset.doc).then(t => { if (my === token) d.innerHTML = t; }, () => { delete cache[d.dataset.doc]; if (my === token) d.textContent = 'This page didn’t load. Close it and open it again.'; }); }
    wire();
  };
  const go = to => { if (to === '!replay' || to === '!full') { page(null); act.replay?.(to === '!full'); } else if (to === '@home') { page(null); act.hide?.(); act.skip?.(); } else if (to[0] === '#') { page(null); act.show?.(to.slice(1)); } else page(to); };
  document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (a?.href.includes('/start-trial')) tally('signup'); if (a?.matches('.xsw')) tally('off'); }, true);
  document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) { menu(false); go(b.dataset.open); } });
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button type="button" data-open="${k}">${n}</button>`).join('');
  $('#pagex').onclick = () => page(null); pageBox.onclick = e => { if (e.target === pageBox) page(null); }; $('#pageback').onclick = () => { const p = hist.pop(); page(p, true); };
  // ---------- calculators and the booking form
  const money = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'), val = id => { const e = $('#' + id), v = parseFloat(e.value); return clamp(Number.isFinite(v) ? v : 0, +e.min || 0, +e.max || 1e9); };
  const remember = (k, ids, run) => { try { const s = JSON.parse(localStorage.getItem(k) || '{}'); ids.forEach(i => { if (s[i] != null) $('#' + i).value = s[i]; }); } catch {} ids.forEach(i => $('#' + i).addEventListener('input', () => { try { localStorage.setItem(k, JSON.stringify(Object.fromEntries(ids.map(x => [x, $('#' + x).value])))); } catch {} run(); })); run(); };
  const wire = () => {
    if ($('#pcPlan')) remember('xn-plan', ['pcPlan', 'pcUsers'], () => { const u = Math.round(val('pcUsers')) || 1, p = +$('#pcPlan').value, x = p * .9; $('#pcTot').textContent = '$' + (p + x * (u - 1)).toLocaleString('en-US', { maximumFractionDigits: 2 }); $('#pcHow').textContent = u > 1 ? `$${p} for the first user, then ${u - 1} at $${x}` : 'One user. Every extra user costs 10% less.'; });
    if ($('#rq')) remember('xn-save', ['rq', 'rm', 'rr', 'rh', 'rd', 'rp'], () => { const per = Math.max(0, val('rm') - val('rr')), h = val('rq') * per / 60 * val('rd'), w = h * val('rh'), p = +$('#rp').value, each = per / 60 * val('rh'); $('#roM').textContent = money(w - p); $('#roH').textContent = Math.round(h).toLocaleString('en-US') + ' h'; $('#roV').textContent = money(w); $('#roY').textContent = money((w - p) * 12); $('#roB').textContent = each > 0 ? Math.ceil(p / each).toLocaleString('en-US') : 'None to gain'; });
    const f = $('#demoF'); if (f) f.onsubmit = e => { e.preventDefault(); const g = i => $('#' + i).value.trim(), t = `Hi Xeronest team,\n\nI would like a demo on one of our own jobs.\n\nName: ${g('dName')}\nCompany: ${g('dComp')}\nCountry or time zone: ${g('dWhere') || '-'}\nDays and times: ${g('dWhen') || '-'}\nMachines: ${g('dMach') || '-'}\n\nI have attached one real request for quote.\n`; $('#dText').value = t; const link = () => $('#dMail').href = 'mailto:info@xeronest.com?subject=' + encodeURIComponent('Xeronest demo: ' + g('dComp')) + '&body=' + encodeURIComponent($('#dText').value); link(); $('#dText').oninput = link; $('#demoOut').hidden = false; $('#demoOut').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); $('#dCopy').onclick = async () => { try { await navigator.clipboard.writeText($('#dText').value); $('#dCopy').textContent = 'Copied'; } catch { $('#dText').select(); $('#dCopy').textContent = 'Press Ctrl+C'; } }; };
  };
  // ---------- the banner
  let si = 0, held = reduce, over = false, tick = 0; const sl = $('#slide'), hero = document.querySelector('.hero');
  $('#dots').innerHTML = SLIDES.map((s, i) => `<button type="button" data-n="${i}" aria-label="Message ${i + 1} of ${SLIDES.length}: ${s.h}"><i></i></button>`).join('');
  const put = () => { const s = SLIDES[si]; sl.querySelector('h1').textContent = s.h; sl.querySelector('p').textContent = s.p; $('#slideAct').textContent = s.act[0]; $('#slideAct').dataset.open = s.act[1]; [...$('#dots').children].forEach((d, n) => d.setAttribute('aria-current', n === si)); act.light?.(s.s); };
  const turn = n => { tick = 0; si = (n + SLIDES.length) % SLIDES.length; sl.classList.add('out'); setTimeout(() => { put(); sl.classList.remove('out'); sl.classList.add('in'); void sl.offsetWidth; sl.classList.remove('in'); }, reduce ? 0 : 260); };
  $('#prev').onclick = () => turn(si - 1); $('#next').onclick = () => turn(si + 1); $('#dots').onclick = e => { const b = e.target.closest('button'); if (b) turn(+b.dataset.n); };
  // ---------- zoom, and what people on the floor are saying
  document.querySelectorAll('[data-zoom]').forEach(b => b.onclick = () => act.zoom?.(+b.dataset.zoom));
  const bub = $('#say'); let ti = -1, tt = 2, showing = false; const talk = (dt, at, W, H) => { tt -= dt; if (tt <= 0) { if (showing) { showing = false; tt = 2.2; } else { ti = (ti + 1) % TALK.length; bub.textContent = TALK[ti][1]; showing = true; tt = 5; } } const p = showing && at(TALK[ti][0]), ok = p && p[0] > 110 && p[0] < W - 110 && p[1] > 90 && p[1] < H - 70 && !pins.querySelector('.on'); bub.classList.toggle('on', !!ok); if (ok) bub.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`; else if (showing && !p) tt = Math.min(tt, .3); };
  const hold = h => { held = h; $('#hold').textContent = h ? 'Play' : 'Stop'; sl.setAttribute('aria-live', h ? 'polite' : 'off'); }; $('#hold').onclick = () => hold(!held); hold(held);
  hero.addEventListener('pointerenter', () => over = true); hero.addEventListener('pointerleave', () => over = false); hero.addEventListener('focusin', () => over = true); hero.addEventListener('focusout', () => over = false);
  let x0 = null; hero.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true }); hero.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 45) turn(si - Math.sign(d)); });
  setInterval(() => { if (held || over || document.hidden || root.dataset.mode !== 'shop' || root.classList.contains('open') || pageBox.classList.contains('on')) return; if (++tick >= 8) turn(si + 1); }, 1000); put();
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (pageBox.classList.contains('on')) page(null); else if (panel.classList.contains('on')) act.hide?.(); else if (root.dataset.mode === 'tour') act.skip?.(); } });
  panel.onclick = e => { const b = e.target.closest('[data-go]'); if (e.target.closest('#panelx')) act.hide?.(); else if (b) act.show?.(b.dataset.go); };
  return {
    on: a => act = a, page, say: talk, busy: () => pageBox.classList.contains('on'), live: () => act.light?.(SLIDES[si].s), flat() { root.dataset.mode = 'shop'; },
    mode(m) { if (m === 'tour') cur = -2; else { cap.classList.remove('on'); card.classList.remove('on'); } },
    paused(p) { $('#pause').textContent = p ? 'Play' : 'Pause'; },
    blink(fn) { const c = $('#cut'); c.classList.add('on'); setTimeout(() => { fn(); setTimeout(() => c.classList.remove('on'), 60); }, 190); },
    brief(b) { brief = b; cur = -2; root.classList.toggle('short', b); rail.querySelectorAll('button').forEach((x, n) => x.hidden = b && !BRIEF[STEPS[n].name]); },
    step(t) { if (t < 0) return; let i = -1; STEPS.forEach((s, n) => { const [a, b] = win(n); if (t >= a && t < b) i = n; segs[n].style.transform = `scaleX(${clamp((t - a) / (b - a))})`; }); root.classList.toggle('intro', i < 0 && t < 2.6); if (i === cur) return; cur = i; rail.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-current', n === i)); const s = STEPS[i]; cap.classList.remove('on'); card.classList.remove('on'); if (!s) return;
      setTimeout(() => { if (cur !== i) return; $('#cap h2').textContent = s.h; $('#cap p').textContent = s.p; $('#cap .nums').innerHTML = nums(s.facts); cap.classList.add('on'); if (s.img) { $('#card img').src = 'img/' + s.img; $('#card img').alt = s.cap; $('#card span').textContent = s.cap; card.classList.add('on'); } }, 180); },
    hover(s) { for (const id in pinEl) pinEl[id].classList.toggle('on', s?.id === id); },
    pins(f, W, H) { for (const s of STATIONS) { const [x, y, ok] = f(s), b = pinEl[s.id]; b.style.visibility = ok && x > -20 && x < W + 20 && y > 20 && y < H + 20 ? '' : 'hidden'; b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; b.classList.toggle('r', x > W - 190); b.classList.toggle('l', x < 190); b.classList.toggle('d', y < 190); } },
    panel(s) { panel.classList.toggle('on', !!s); panel.inert = !s; root.classList.toggle('open', !!s); if (s) tally('area.' + s.id); if (!s) { back?.focus({ preventScroll: true }); return; } const i = STATIONS.indexOf(s), n = STATIONS[(i + 1) % STATIONS.length], p = STATIONS[(i + STATIONS.length - 1) % STATIONS.length];
      $('#panelin').innerHTML = `<p class="where">${s.name}</p><h2>${s.h}</h2><p>${s.p}</p><div class="today"><b>Without it</b>${s.today}</div><div class="nums">${nums(s.nums)}</div><p><button type="button" class="btn p wideb" data-open="@see:${s.id}">${VIEWS[s.id].b}</button></p>${s.files ? `<div class="files"><b>${s.id === 'office' ? 'Files you can drop in' : s.id === 'outsource' ? 'Files it works with' : 'What goes in and out'}</b><dl>${s.files.map(([a, t]) => `<div><dt>${a}</dt><dd>${t}</dd></div>`).join('')}</dl></div>` : ''}${s.img ? `<figure><img src="img/${s.img}" alt="${s.cap}"><figcaption>${s.cap}</figcaption></figure>` : ''}<ul>${s.li.map(x => `<li>${x}</li>`).join('')}</ul><p class="inplan">${s.plan}</p><p><button type="button" class="btn s" data-open="${s.link[1]}">${s.link[0]}</button></p>`;
      $('#panelnav').innerHTML = `<button type="button" data-go="${p.id}">Back: ${p.name}</button><button type="button" data-go="${n.id}">Next: ${n.name}</button>`; panel.querySelector('#panelin').scrollTop = 0; $('#panelx').focus({ preventScroll: true }); },
  };
}
