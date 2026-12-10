// Xeronest hero, 3D version (test page only until approved). One loop tells the product story on a fiber laser:
// 1 the drawings arrive and nest onto the sheet, 2 the gantry laser cuts each part (glowing kerf that cools, sparks),
// 3 the parts lift out as the Xeronest mark and the quote card counts up, 4 the pallet changes and the next sheet comes in.
// Only on desktop-size screens with WebGL and no "reduce motion"; everyone else keeps the existing card.
const stage = document.querySelector('.stage');
const ok = stage && matchMedia('(min-width: 980px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches && (() => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (_) { return false; }
})();
if (ok) start().catch(e => { console.warn('hero3d off:', e); document.documentElement.classList.remove('x3d'); });

async function start() {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');

  // ---- part outlines: the same six pieces as the card's nest (SVG units, 500 x 250 sheet, group shifted 74 right)
  const P = [...document.querySelectorAll('.qcard svg path.pt')].map(p => p.getAttribute('d'));
  if (P.length !== 6) throw new Error('nest paths not found');
  const pts = d => d.replace(/[MLz]/g, ' ').trim().split(/\s+/).map(Number).reduce((a, v, i, arr) => (i % 2 ? a : a.concat([[arr[i] + 74, arr[i + 1]]])), []);
  const S = 0.01, W = 5, H = 2.5;
  const toW = ([x, y]) => [x * S - W / 2, -(y * S - H / 2)];

  // ---- layout + status readout
  document.documentElement.classList.add('x3d');
  const host = document.createElement('div'); host.className = 'x3d-host'; host.setAttribute('aria-hidden', 'true');
  stage.prepend(host);
  const css = document.createElement('style');
  css.textContent = `.x3d-host canvas{-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 14%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent 0,#000 14%,#000 92%,transparent)}
.x3d-hud{position:absolute;left:4px;top:372px;display:flex;flex-direction:column;gap:9px;font:500 12px/1.2 Inter,system-ui,sans-serif;color:#33415c;z-index:2}
.x3d-hud .row{display:flex;align-items:center;gap:8px;opacity:.38;transition:opacity .35s}
.x3d-hud .row.on{opacity:1}.x3d-hud .row.done{opacity:.7}
.x3d-hud .n{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;border:1px solid #c5d0e0;background:#fff;font:600 11px/1 'JetBrains Mono',ui-monospace,monospace;color:#5a6b85;transition:all .35s}
.x3d-hud .row.on .n{background:#1f6bff;border-color:#1f6bff;color:#fff;box-shadow:0 0 0 4px rgba(31,107,255,.14)}
.x3d-hud .row.done .n{background:#e8f0ff;border-color:#bcd2ff;color:#1f6bff}
.x3d-hud b{font-weight:600;color:#0d1b35}.x3d-hud i{font-style:normal;color:#6b7a93;font:12px/1 'JetBrains Mono',ui-monospace,monospace;min-width:7ch}`;
  document.head.appendChild(css);
  const hud = document.createElement('div'); hud.className = 'x3d-hud';
  hud.innerHTML = [['1', 'Nest'], ['2', 'Cut'], ['3', 'Quote']].map(([n, l]) => `<div class="row"><span class="n">${n}</span><b>${l}</b><i></i></div>`).join('');
  host.appendChild(hud);
  const rows = [...hud.querySelectorAll('.row')], notes = rows.map(r => r.querySelector('i'));
  let hudKey = '';
  const setHud = (step, note) => {
    const k = step + note; if (k === hudKey) return; hudKey = k;
    rows.forEach((r, i) => { r.classList.toggle('on', i === step); r.classList.toggle('done', i < step); notes[i].textContent = i === step ? note : ''; });
  };

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.insertBefore(renderer.domElement, hud);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-2, 7, 3); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 3, bottom: -3 }); key.shadow.radius = 6; key.shadow.bias = -0.0005; scene.add(key);

  const dark = new THREE.MeshStandardMaterial({ color: 0x1b2433, metalness: 0.7, roughness: 0.38 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xe9edf3, metalness: 0.2, roughness: 0.55 });
  const blue = new THREE.MeshStandardMaterial({ color: 0x1f6bff, metalness: 0.3, roughness: 0.4, emissive: 0x0b3a9e, emissiveIntensity: 0.25 });
  const box = (w, h, d, mat, x, y, z, parent = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  // ---- machine: frame, toothed support slats, rails, moving bridge and carriage
  const RZ = H / 2 + 0.24, LX = W + 1.3;
  box(LX, 0.42, 0.12, frameMat, 0, -0.14, RZ); box(LX, 0.42, 0.12, frameMat, 0, -0.14, -RZ);
  box(0.12, 0.42, 2 * RZ, frameMat, -LX / 2, -0.14, 0); box(0.12, 0.42, 2 * RZ, frameMat, LX / 2, -0.14, 0);
  box(LX - 0.1, 0.02, 0.06, blue, 0, 0.075, RZ + 0.031);                     // accent stripe on the front of the frame
  const slatMat = new THREE.MeshStandardMaterial({ color: 0x55606f, metalness: 0.8, roughness: 0.5 });
  for (let x = -W / 2 + 0.2; x < W / 2; x += 0.3) box(0.012, 0.09, 2 * RZ - 0.12, slatMat, x, -0.08, 0);
  const rail = new THREE.MeshStandardMaterial({ color: 0xaab4c2, metalness: 1, roughness: 0.2 });
  box(LX, 0.05, 0.07, rail, 0, 0.1, RZ); box(LX, 0.05, 0.07, rail, 0, 0.1, -RZ);
  const bridge = new THREE.Group(); scene.add(bridge);
  box(0.2, 0.16, 2 * RZ + 0.2, dark, 0, 0.66, 0, bridge);
  box(0.012, 0.05, 2 * RZ - 0.2, blue, 0.104, 0.68, 0, bridge);
  box(0.22, 0.6, 0.14, frameMat, 0, 0.37, RZ, bridge); box(0.22, 0.6, 0.14, frameMat, 0, 0.37, -RZ, bridge);   // light legs: the parked gantry reads as machine, not a black block
  const carriage = box(0.26, 0.22, 0.22, frameMat, 0, 0.56, 0, bridge);

  // ---- the pallet: sheet, parts, holes, plans and cuts all ride on it
  const bed = new THREE.Group(); scene.add(bed);
  const brushed = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#8c96a5'; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 2600; i++) { const y = Math.random() * 256, l = 30 + Math.random() * 200, x = Math.random() * 512, v = 120 + Math.random() * 60 | 0;
      g.strokeStyle = `rgba(${v},${v + 6},${v + 14},.18)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  })();
  const sheetMat = new THREE.MeshStandardMaterial({ map: brushed, metalness: 0.92, roughness: 0.42, color: 0xb9c3d1 });
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, H), sheetMat);
  sheet.position.y = -0.015; sheet.receiveShadow = true; bed.add(sheet);

  const doneMat = new THREE.MeshStandardMaterial({ color: 0x1f6bff, metalness: 0.55, roughness: 0.35, emissive: 0x0a2a7a, emissiveIntensity: 0.35, transparent: true });
  const HOT = new THREE.Color(0xffb24a), WARM = new THREE.Color(0xd9361a), COLD = new THREE.Color(0x262b33);
  const ribbon = (path, w) => {                          // a flat strip along the outline: a cut line with real width
    const segs = path.length - 1, pos = new Float32Array(segs * 12), idx = [];
    for (let s = 0; s < segs; s++) {
      const a = path[s], b = path[s + 1], d = b.clone().sub(a).normalize(), nx = -d.z * w / 2, nz = d.x * w / 2;
      [[a.x + nx, a.z + nz], [a.x - nx, a.z - nz], [b.x + nx, b.z + nz], [b.x - nx, b.z - nz]].forEach(([x, z], q) => pos.set([x, 0.0016, z], (s * 4 + q) * 3));
      const o = s * 4; idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
    g.userData.orig = pos.slice(); g.userData.w = w; return g;
  };
  const parts = P.map((d, i) => {
    const w = pts(d).map(toW);
    const shape = new THREE.Shape(w.map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2); geo.translate(0, -0.0288, 0);
    const m = new THREE.Mesh(geo, sheetMat); m.castShadow = true; bed.add(m);
    const hg = new THREE.ShapeGeometry(shape); hg.rotateX(-Math.PI / 2);
    const hole = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: 0x0a1222, transparent: true, opacity: 0 })); hole.position.y = 0.0006; bed.add(hole);
    const path = w.concat([w[0]]).map(([x, z]) => new THREE.Vector3(x, 0, -z));
    const plan = new THREE.Line(new THREE.BufferGeometry().setFromPoints(path.map(p => p.clone().setY(0.004))),
      new THREE.LineDashedMaterial({ color: 0x4da3ff, dashSize: 0.05, gapSize: 0.035, transparent: true, opacity: 0 }));
    plan.computeLineDistances(); bed.add(plan);
    const kerf = new THREE.Mesh(ribbon(path, 0.018), new THREE.MeshBasicMaterial({ color: HOT.clone(), side: THREE.DoubleSide, transparent: true }));
    kerf.geometry.setDrawRange(0, 0); bed.add(kerf);
    // the incoming drawing: a glowing outline that flies in from above and snaps into its nested place
    const c = path.slice(0, -1).reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(path.length - 1);
    const fly = new THREE.Group(); fly.position.copy(c); scene.add(fly);
    const fl = new THREE.Line(new THREE.BufferGeometry().setFromPoints(path.map(p => p.clone().sub(c))),
      new THREE.LineBasicMaterial({ color: 0x2f7dff, transparent: true, opacity: 0 }));
    fly.add(fl);
    const r = (k) => Math.sin(i * 12.9898 + k * 78.233) * 0.5 + 0.5;   // fixed scatter per part, the same every loop
    const from = { x: c.x * 0.55 + (r(1) - 0.5) * 1.6, y: 1.5 + r(2) * 0.7, z: c.z * 0.4 - 0.6 + (r(3) - 0.5), ry: (r(4) - 0.5) * 2.2, rx: (r(5) - 0.5) * 0.9 };
    const len = path.reduce((a, p, k) => (k ? a + p.distanceTo(path[k - 1]) : 0), 0);
    return { m, hole, plan, kerf, fly, fl, c, from, path, len, n: path.length, phase: i * 0.7 };
  });

  // ---- laser head under the carriage: body, nozzle, beam, hot spot, sparks
  const head = new THREE.Group(); scene.add(head);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.34, 32), dark); body.position.y = 0.32; body.castShadow = true; head.add(body);
  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 32), new THREE.MeshStandardMaterial({ color: 0xc9a46a, metalness: 1, roughness: 0.25 }));
  nozzle.rotation.x = Math.PI; nozzle.position.y = 0.09; head.add(nozzle);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.03, 8), new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  beam.position.y = 0.017; head.add(beam);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,240,210,1)'); r.addColorStop(.25, 'rgba(255,150,60,.8)'); r.addColorStop(1, 'rgba(255,90,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.set(0.2, 0.2, 1); glow.position.y = 0.01; head.add(glow);
  const hot = new THREE.PointLight(0xff8a3a, 0, 1.4, 2); hot.position.y = 0.05; head.add(hot);
  const NS = 90, sp = new Float32Array(NS * 3).fill(-9), sv = [], sl = new Float32Array(NS);
  for (let i = 0; i < NS; i++) sv.push(new THREE.Vector3());
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffb060, size: 0.024, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })));
  let lastNow = 0;
  const stepSparks = (now, on) => {
    const dt = Math.min(0.05, (now - lastNow) / 1000 || 0.016); lastNow = now;
    for (let i = 0; i < NS; i++) {
      sl[i] -= dt;
      if (sl[i] <= 0) {
        if (!on) { sp[i * 3 + 1] = -9; continue; }
        sl[i] = 0.15 + Math.random() * 0.4; const a2 = Math.random() * Math.PI * 2, v = 0.5 + Math.random() * 1.5;
        sp[i * 3] = head.position.x; sp[i * 3 + 1] = 0.01; sp[i * 3 + 2] = head.position.z;
        sv[i].set(Math.cos(a2) * v, 0.5 + Math.random() * 1.0, Math.sin(a2) * v);
      }
      sv[i].y -= 6 * dt;
      sp[i * 3] += sv[i].x * dt; sp[i * 3 + 1] = Math.max(0.002, sp[i * 3 + 1] + sv[i].y * dt); sp[i * 3 + 2] += sv[i].z * dt;
    }
    sg.attributes.position.needsUpdate = true;
  };

  // ---- the card: numbers count up when the cutting is done (first loop only; the real figures show otherwise)
  const money = [...document.querySelectorAll('.qcard .mono')].filter(e => /\$[\d,]+\.\d\d/.test(e.textContent));
  const orig = money.map(e => e.textContent);
  const setMoney = f => money.forEach((e, i) => { e.textContent = orig[i].replace(/\$([\d,]+\.\d\d)/g, (_, v) => '$' + (Number(v.replace(/,/g, '')) * f).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })); });

  // ---- timeline (seconds)
  const IN = 0.8, T_FLY = 1.0, FLY = 1.1, T_CUT = 3.1, MOVE = 0.22, CUT = 0.95, SLOT = MOVE + CUT,
        T_LIFT = T_CUT + 6 * SLOT + 0.25, T_GONE = T_LIFT + 4.2, T_OUT = T_GONE + 0.7, LOOP = T_OUT + 1.1;
  const ease = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
  const easeIO = t => { t = Math.min(Math.max(t, 0), 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const at = (p, d) => {
    let acc = 0;
    for (let k = 1; k < p.n; k++) { const s = p.path[k].distanceTo(p.path[k - 1]); if (acc + s >= d) return [k, p.path[k - 1].clone().lerp(p.path[k], (d - acc) / s)]; acc += s; }
    return [p.n - 1, p.path[p.n - 1].clone()];
  };
  const cutTo = (p, k, pt) => {                          // draw segments 0..k-1, the last one ending at pt
    const g = p.kerf.geometry, pos = g.attributes.position, o = g.userData.orig;
    pos.array.set(o);
    if (k > 0 && pt) {
      const a = p.path[k - 1], d = p.path[k].clone().sub(a).normalize(), w = g.userData.w / 2, b = (k - 1) * 4;
      pos.setXYZ(b + 2, pt.x - d.z * w, 0.0016, pt.z + d.x * w); pos.setXYZ(b + 3, pt.x + d.z * w, 0.0016, pt.z - d.x * w);
    }
    pos.needsUpdate = true; g.setDrawRange(0, k * 6);
  };
  const PARK = new THREE.Vector3(-W / 2 - 0.35, 0, 0);

  // ---- sizing, parallax, visibility
  let mx = 0, my = 0, visible = true, counted = false, t0 = performance.now();
  const size = () => { const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(host); size();
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const t = ((now - t0) / 1000) % LOOP;
    const a = -0.55 + mx * 0.22 + Math.sin(now / 9000) * 0.04;
    cam.position.set(Math.sin(a) * 9.0, 5.2 - my * 0.6, Math.cos(a) * 9.0);
    cam.lookAt(0.25, -0.95, 0.2);

    // pallet: the new sheet slides in, the cut sheet slides out
    bed.position.x = t < IN ? -6.5 * (1 - easeIO(t / IN)) : t > T_OUT ? 6.5 * easeIO((t - T_OUT) / (LOOP - T_OUT - 0.05)) : 0;

    // 1. nest: drawings fly in and snap into place, the planned outline appears as each one lands
    parts.forEach((p, i) => {
      const f = easeIO((t - T_FLY - i * 0.12) / FLY), seen = t > T_FLY - 0.3 + i * 0.12;
      p.fly.position.set(p.c.x + (p.from.x - p.c.x) * (1 - f), 0.006 + p.from.y * (1 - f), p.c.z + (p.from.z - p.c.z) * (1 - f));
      p.fly.rotation.set(p.from.rx * (1 - f), p.from.ry * (1 - f), 0);
      p.fl.material.opacity = seen ? Math.min(1, (t - (T_FLY - 0.3 + i * 0.12)) * 3) * (1 - ease((t - T_FLY - i * 0.12 - FLY) / 0.4)) : 0;
      p.plan.material.opacity = ease((t - T_FLY - i * 0.12 - FLY * 0.85) / 0.35) * (1 - ease((t - T_LIFT) / 0.8)) * 0.9;
    });

    // 2. cut: rapid move to the part, cut its outline; the kerf glows hot then cools
    const cIdx = Math.floor((t - T_CUT) / SLOT), inSlot = (t - T_CUT) - cIdx * SLOT;
    const cutting = t >= T_CUT && cIdx < 6 && inSlot >= MOVE;
    let target = PARK;
    parts.forEach((p, i) => {
      const s0 = T_CUT + i * SLOT + MOVE, doneAt = s0 + CUT;
      if (t < s0) cutTo(p, 0);
      else if (t >= doneAt) cutTo(p, p.n - 1);
      else { const [k, pt] = at(p, ((t - s0) / CUT) * p.len); cutTo(p, k, pt); target = pt; }
      const age = t - doneAt;
      p.kerf.material.color.copy(t < doneAt ? HOT : age < 0.5 ? HOT.clone().lerp(WARM, age / 0.5) : WARM.clone().lerp(COLD, Math.min(1, (age - 0.5) / 1.2)));
      p.kerf.material.opacity = 1 - ease((t - T_GONE) / 0.5);
    });
    if (t >= T_CUT && cIdx < 6 && inSlot < MOVE) {       // rapid traverse between parts
      const from = cIdx === 0 ? PARK : parts[cIdx - 1].path[0], to = parts[cIdx].path[0];
      target = from.clone().lerp(to, easeIO(inSlot / MOVE));
    }
    head.position.set(target.x, 0, target.z);             // the gantry is part of the machine: it never rides out with the pallet
    bridge.position.x = head.position.x; carriage.position.z = head.position.z;
    beam.visible = glow.visible = cutting;
    if (cutting) glow.material.opacity = 0.75 + Math.random() * 0.25;
    hot.intensity = cutting ? 2.4 + Math.random() * 0.9 : 0;
    stepSparks(now, cutting);

    // 3. lift: parts rise as the Xeronest mark, then leave before the pallet changes
    parts.forEach((p, i) => {
      const lift = ease((t - T_LIFT - i * 0.06) / 1.0), gone = easeIO((t - T_GONE - i * 0.04) / 0.6);
      p.m.position.y = lift * (0.58 + Math.sin(now / 900 + p.phase) * 0.03 * lift) + gone * 1.6;
      p.m.material = lift > 0.6 ? doneMat : sheetMat;
      p.m.visible = gone < 0.98;
      p.hole.material.opacity = Math.min(1, lift * 4) * 0.92;
    });
    doneMat.opacity = 1 - easeIO((t - T_GONE) / 0.6);

    // status readout
    if (t < T_CUT) setHud(0, t < T_FLY ? 'new sheet' : '6 parts');
    else if (t < T_LIFT) setHud(1, `${Math.min(6, cIdx + 1)} / 6`);
    else if (t < T_OUT) setHud(2, 'ready');
    else setHud(0, 'new sheet');

    if (!counted && t >= T_LIFT) { setMoney(ease((t - T_LIFT) / 1.2)); if (t >= T_LIFT + 1.2) { setMoney(1); counted = true; } }
    renderer.render(scene, cam);
    if (!host.classList.contains('ready')) host.classList.add('ready');   // fade the machine in once the first frame is drawn
  }
  requestAnimationFrame(frame);
}
