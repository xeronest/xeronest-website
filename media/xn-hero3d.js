// Xeronest hero, 3D version (test page only until approved). A steel sheet: the nest is planned, the laser cuts each part,
// the parts lift out as the Xeronest mark, and the quote card counts up. Only on desktop-size screens with WebGL and no
// "reduce motion"; everyone else keeps the existing card. Three.js loads after the page is visible.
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
  const S = 0.01, W = 5, H = 2.5;                      // 500 x 250 units -> 5 x 2.5 world units
  const toW = ([x, y]) => [x * S - W / 2, -(y * S - H / 2)];

  // ---- layout: canvas behind the card, card moves down-right and loses its own drawing
  document.documentElement.classList.add('x3d');
  const host = document.createElement('div'); host.className = 'x3d-host'; host.setAttribute('aria-hidden', 'true');
  stage.prepend(host);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-2, 7, 3); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 2, bottom: -2 }); key.shadow.radius = 6; key.shadow.bias = -0.0005; scene.add(key);

  // ---- brushed steel sheet
  const brushed = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#8c96a5'; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 2600; i++) { const y = Math.random() * 256, l = 30 + Math.random() * 200, x = Math.random() * 512, v = 120 + Math.random() * 60 | 0;
      g.strokeStyle = `rgba(${v},${v + 6},${v + 14},.18)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  })();
  const sheetMat = new THREE.MeshStandardMaterial({ map: brushed, metalness: 0.92, roughness: 0.42, color: 0xb9c3d1 });
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, H), sheetMat);
  sheet.position.y = -0.015; sheet.receiveShadow = true; scene.add(sheet);

  // ---- parts, planned outlines, kerf lines
  const partMat = sheetMat;                              // a part is the sheet itself until it is cut out
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x0a1222, transparent: true, opacity: 0 });
  const doneMat = new THREE.MeshStandardMaterial({ color: 0x1f6bff, metalness: 0.55, roughness: 0.35, emissive: 0x0a2a7a, emissiveIntensity: 0.35 });
  const parts = P.map((d, i) => {
    const w = pts(d).map(toW);
    const shape = new THREE.Shape(w.map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2); geo.translate(0, -0.0288, 0);   // flush with the sheet top: part of the sheet until it is cut
    const m = new THREE.Mesh(geo, partMat); m.castShadow = true; scene.add(m);
    const hg = new THREE.ShapeGeometry(shape); hg.rotateX(-Math.PI / 2);
    const hole = new THREE.Mesh(hg, holeMat.clone()); hole.position.y = 0.0005; scene.add(hole);
    const line = (color, dashed) => {
      const g = new THREE.BufferGeometry().setFromPoints(w.concat([w[0]]).map(([x, z]) => new THREE.Vector3(x, 0.004, -z)));
      const mat = dashed ? new THREE.LineDashedMaterial({ color, dashSize: 0.05, gapSize: 0.035, transparent: true, opacity: 0 })
                         : new THREE.LineBasicMaterial({ color, transparent: true });
      const l = new THREE.Line(g, mat); if (dashed) l.computeLineDistances(); scene.add(l); return l;
    };
    const plan = line(0x4da3ff, true), kerf = line(0xff8a2a, false);
    kerf.geometry.setDrawRange(0, 0);
    const path = w.concat([w[0]]).map(([x, z]) => new THREE.Vector3(x, 0, -z));
    const len = path.reduce((a, p, k) => (k ? a + p.distanceTo(path[k - 1]) : 0), 0);
    return { m, hole, plan, kerf, path, len, n: path.length, phase: i * 0.7 };
  });

  // ---- laser head with a hot spot
  const head = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.34, 32), new THREE.MeshStandardMaterial({ color: 0x1b2433, metalness: 0.8, roughness: 0.3 }));
  body.position.y = 0.32; head.add(body);
  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 32), new THREE.MeshStandardMaterial({ color: 0xc9a46a, metalness: 1, roughness: 0.25 }));
  nozzle.rotation.x = Math.PI; nozzle.position.y = 0.09; head.add(nozzle);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,240,210,1)'); r.addColorStop(.25, 'rgba(255,150,60,.8)'); r.addColorStop(1, 'rgba(255,90,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.set(0.16, 0.16, 1); glow.position.y = 0.01; head.add(glow);
  const hot = new THREE.PointLight(0xff8a3a, 0, 1.2, 2); hot.position.y = 0.05; head.add(hot);
  head.visible = false; scene.add(head);
  const NS = 60, sp = new Float32Array(NS * 3), sv = [], sl = new Float32Array(NS);
  for (let i = 0; i < NS; i++) sv.push(new THREE.Vector3());
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffb060, size: 0.022, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(sparks);
  let lastNow = 0;
  const stepSparks = (now, on) => {
    const dt = Math.min(0.05, (now - lastNow) / 1000 || 0.016); lastNow = now;
    for (let i = 0; i < NS; i++) {
      sl[i] -= dt;
      if (sl[i] <= 0) {
        if (!on) { sp[i * 3 + 1] = -9; continue; }
        sl[i] = 0.15 + Math.random() * 0.35; const a2 = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 1.4;
        sp[i * 3] = head.position.x; sp[i * 3 + 1] = 0.01; sp[i * 3 + 2] = head.position.z;
        sv[i].set(Math.cos(a2) * v, 0.4 + Math.random() * 0.9, Math.sin(a2) * v);
      }
      sv[i].y -= 6 * dt;
      sp[i * 3] += sv[i].x * dt; sp[i * 3 + 1] = Math.max(0.002, sp[i * 3 + 1] + sv[i].y * dt); sp[i * 3 + 2] += sv[i].z * dt;
    }
    sg.attributes.position.needsUpdate = true;
  };

  // ---- the card: numbers count up when the cutting is done
  const money = [...document.querySelectorAll('.qcard .mono')].filter(e => /\$[\d,]+\.\d\d/.test(e.textContent));
  const orig = money.map(e => e.textContent);
  const setMoney = f => money.forEach((e, i) => { e.textContent = orig[i].replace(/\$([\d,]+\.\d\d)/g, (_, v) => '$' + (Number(v.replace(/,/g, '')) * f).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })); });

  // ---- timeline (seconds)
  const T_PLAN = 0.6, T_CUT = 1.5, CUT = 1.15, T_LIFT = T_CUT + 6 * CUT + 0.2, T_END = T_LIFT + 1.6, LOOP = T_END + 6.5;
  const ease = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
  const at = (p, d) => {                                 // point at distance d along a part's outline
    let acc = 0;
    for (let k = 1; k < p.n; k++) { const s = p.path[k].distanceTo(p.path[k - 1]); if (acc + s >= d) return [k, p.path[k - 1].clone().lerp(p.path[k], (d - acc) / s)]; acc += s; }
    return [p.n - 1, p.path[p.n - 1].clone()];
  };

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
    // camera: three-quarter view, slow drift, follows the mouse a little
    const a = -0.5 + mx * 0.25 + Math.sin(now / 9000) * 0.05;
    cam.position.set(Math.sin(a) * 5.6, 3.5 - my * 0.6, Math.cos(a) * 5.6);
    cam.lookAt(0.15, 0.2, 0);
    // 1. the nest is planned (dashed outlines)
    parts.forEach(p => { p.plan.material.opacity = ease((t - T_PLAN) / 0.6) * (1 - ease((t - T_LIFT) / 0.8)) * 0.9; });
    // 2. the laser cuts each part in turn
    const ci = Math.floor((t - T_CUT) / CUT), ct = ((t - T_CUT) % CUT) / CUT;
    head.visible = t >= T_CUT && ci < 6;
    hot.intensity = head.visible ? 2.2 + Math.random() * 0.8 : 0;
    stepSparks(now, head.visible);
    parts.forEach((p, i) => {
      const done = t >= T_CUT + (i + 1) * CUT, cutting = i === ci && t >= T_CUT;
      const frac = done ? 1 : cutting ? ct : 0;
      const [k, pt] = at(p, frac * p.len);
      const pos = p.kerf.geometry.attributes.position;
      for (let j = 0; j < p.n; j++) pos.setXYZ(j, p.path[j].x, 0.004, p.path[j].z);   // restore the outline, then move the cut end
      if (cutting) { pos.setXYZ(k, pt.x, 0.004, pt.z); head.position.set(pt.x, 0, pt.z); glow.material.opacity = 0.75 + Math.random() * 0.25; }
      pos.needsUpdate = true;
      p.kerf.geometry.setDrawRange(0, frac ? (done ? p.n : k + 1) : 0);
      p.kerf.material.color.setHex(done ? 0x2a2f38 : 0xff8a2a);
      // 3. cut parts lift out together as the Xeronest mark, then float
      const lift = ease((t - T_LIFT - i * 0.06) / 1.0);
      p.m.position.y = lift * (0.58 + Math.sin(now / 900 + p.phase) * 0.03 * lift);
      p.m.material = lift > 0.6 ? doneMat : partMat;
      p.hole.material.opacity = Math.min(1, lift * 4) * 0.92;   // the hole the part leaves in the sheet
    });
    // 4. the quote card counts up as the parts lift
    if (!counted && t >= T_LIFT) { setMoney(ease((t - T_LIFT) / 1.2)); if (t >= T_LIFT + 1.2) { setMoney(1); counted = true; } }   // once, on the first run; the real figures show before and after
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
}
