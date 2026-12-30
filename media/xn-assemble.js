// Xeronest "sheet to enclosure" scroll scene (test page only until approved, 30 Dec 2026).
// The scene is the page's hero (one opening). First screen: the headline, price and buttons over the steel sheet.
// Scrolling (about two screens) plays the story: nested, cut (glowing kerf that cools), lifted out of the skeleton,
// folded, closed. Drawn live in WebGL, so it follows the scroll both ways. It is an illustration, labelled as one.
// No WebGL or a failed start: the section stays a plain dark hero with the same text. Reduce motion: the first
// screen only, no scrubbing.
const sec = document.getElementById('assemble');
if (sec) {
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (_) { return false; } })();
  if (gl) start().catch(e => { console.warn('assemble off:', e); sec.classList.remove('as-ready'); const c = sec.querySelector('.as-gl'); if (c) c.remove(); });
}

async function start() {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 760px)').matches;
  if (reduce) sec.classList.add('as-still');

  const stage = sec.querySelector('.as-stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'as-gl';
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.85;
  const cam = new THREE.PerspectiveCamera(phone ? 40 : 30, 1, 0.1, 80);

  // one studio key light from the upper left, a faint cool rim from behind
  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(-4, 8, 4); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 1, far: 30 });
  key.shadow.radius = 5; key.shadow.bias = -0.0004; scene.add(key);
  const rim = new THREE.DirectionalLight(0x9cc3ff, 0.9); rim.position.set(5, 3, -6); scene.add(rim);

  // floor: catches the shadow only, so the page background shows through
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.45 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002; floor.receiveShadow = true; scene.add(floor);
  const grid = new THREE.GridHelper(30, 60, 0x2f5aa8, 0x1d3a70); grid.position.y = -0.004;
  grid.material.transparent = true; grid.material.opacity = 0.26; grid.material.depthWrite = false; scene.add(grid);
  scene.fog = new THREE.Fog(0x0a1730, phone ? 14 : 10, phone ? 26 : 20);

  // ---- materials
  // brushed finish: fine horizontal streaks in a small canvas, used as roughness and bump (no image download)
  const brush = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
    x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const y = Math.random() * 512, l = 40 + Math.random() * 260, v = 110 + Math.random() * 60 | 0;
      x.fillStyle = `rgba(${v},${v},${v},${0.18 + Math.random() * 0.3})`; x.fillRect(Math.random() * 512 - 40, y, l, Math.random() < 0.8 ? 1 : 2);
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 8; return t;
  })();
  const steel = new THREE.MeshStandardMaterial({ color: 0xb3bbc6, metalness: 0.9, roughness: 0.42, roughnessMap: brush, bumpMap: brush, bumpScale: 0.4 });
  const skel = new THREE.MeshStandardMaterial({ color: 0x8e98a6, metalness: 0.9, roughness: 0.48, roughnessMap: brush, transparent: true });
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x0b1b3f, transparent: true, opacity: 0.35 });
  const nestMat = new THREE.LineDashedMaterial({ color: 0x4d9bff, dashSize: 0.05, gapSize: 0.035, transparent: true, opacity: 0 });

  // ---- dimensions (scene units ~ metres x 2)
  const T = 0.02;                       // sheet thickness
  const SW = 5.2, SD = 2.6;             // sheet
  const A = 1.6, B = 1.0, Hh = 0.52;    // box: width, depth, wall height
  const LA = A + 0.06, LB = B + 0.06, LH = 0.14; // lid plate and lip height
  const BC = [-1.05, 0];                // blank centre on the sheet (x, z)
  const LC = [1.5, 0];                  // lid blank centre

  const withEdges = mesh => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 30), edgeMat); mesh.add(e); return mesh; };
  const plate = (w, d, mat = steel) => { const m = withEdges(new THREE.Mesh(new THREE.BoxGeometry(w, T, d), mat)); m.castShadow = true; m.receiveShadow = true; return m; };

  // a folded part: a base plate with four flanges on hinges. sign +1 folds up (box), -1 folds down (lid lips)
  function foldPart(w, d, h, sign) {
    const g = new THREE.Group(), base = plate(w, d); g.add(base);
    const hinge = (pos, axis, dir, cw, cd, off) => {
      const p = new THREE.Group(); p.position.set(...pos); g.add(p);
      const f = plate(cw, cd); f.position.set(...off); p.add(f);
      return { p, axis, dir };
    };
    const fl = [
      hinge([0, 0, d / 2], 'x', -1, w, h, [0, 0, h / 2]),
      hinge([0, 0, -d / 2], 'x', 1, w, h, [0, 0, -h / 2]),
      hinge([w / 2, 0, 0], 'z', 1, h, d, [h / 2, 0, 0]),
      hinge([-w / 2, 0, 0], 'z', -1, h, d, [-h / 2, 0, 0]),
    ];
    g.userData.fold = k => fl.forEach((f, i) => {
      const kk = clamp01(k * 1.35 - i * 0.12);          // flanges fold one after another
      f.p.rotation[f.axis] = f.dir * sign * ease(kk) * Math.PI / 2;
    });
    return g;
  }
  const box = foldPart(A, B, Hh, 1); box.position.set(BC[0], T / 2, BC[1]); scene.add(box);
  const lid = foldPart(LA, LB, LH, -1); lid.position.set(LC[0], T / 2, LC[1]); scene.add(lid);

  // outlines in sheet coordinates (x, z): the cross-shaped blank and the lid blank
  const cross = (cx, cz, w, d, h) => [
    [-w / 2, -d / 2 - h], [w / 2, -d / 2 - h], [w / 2, -d / 2], [w / 2 + h, -d / 2], [w / 2 + h, d / 2], [w / 2, d / 2],
    [w / 2, d / 2 + h], [-w / 2, d / 2 + h], [-w / 2, d / 2], [-w / 2 - h, d / 2], [-w / 2 - h, -d / 2], [-w / 2, -d / 2],
  ].map(([x, z]) => [x + cx, z + cz]);
  const outBox = cross(BC[0], BC[1], A, B, Hh), outLid = cross(LC[0], LC[1], LA, LB, LH);

  // the skeleton: the sheet with both blanks cut out of it
  const shape = new THREE.Shape([[-SW / 2, -SD / 2], [SW / 2, -SD / 2], [SW / 2, SD / 2], [-SW / 2, SD / 2]].map(([x, z]) => new THREE.Vector2(x, -z)));
  [outBox, outLid].forEach(o => shape.holes.push(new THREE.Path(o.map(([x, z]) => new THREE.Vector2(x, -z)))));
  const sg = new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false }); sg.rotateX(-Math.PI / 2);
  const sheet = withEdges(new THREE.Mesh(sg, skel)); sheet.castShadow = true; sheet.receiveShadow = true; scene.add(sheet);

  // nest preview: dashed outlines on top of the sheet before cutting
  const nest = [outBox, outLid].map(o => {
    const g = new THREE.BufferGeometry().setFromPoints([...o, o[0]].map(([x, z]) => new THREE.Vector3(x, T + 0.004, z)));
    const l = new THREE.Line(g, nestMat); l.computeLineDistances(); scene.add(l); return l;
  });

  // kerf: one thin glowing bar per edge, revealed along the cut path and cooling after the head passes
  const segs = []; let L = 0;
  [outBox, outLid].forEach(o => o.forEach((p, i) => {
    const q = o[(i + 1) % o.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.012, 0.016), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }));
    m.rotation.y = -Math.atan2(q[1] - p[1], q[0] - p[0]); m.visible = false; scene.add(m);
    segs.push({ p, q, len, at: L, m }); L += len;
  }));
  const outBoxLen = outBox.reduce((a, p, i) => { const q = outBox[(i + 1) % outBox.length]; return a + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);
  const hot = new THREE.Color(0xfff1c2), warm = new THREE.Color(0xff7a1a), cold = new THREE.Color(0x1a2233);

  // the cutting head's spot and a few sparks
  const spot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const glow = new THREE.PointLight(0x7fb2ff, 0, 1.6, 2); spot.add(glow); scene.add(spot);
  const halo = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(190,220,255,.85)'); g.addColorStop(0.5, 'rgba(80,150,255,.22)'); g.addColorStop(1, 'rgba(40,110,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    sp.scale.set(0.7, 0.7, 1); return sp;
  })();
  spot.add(halo);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 3, 8), new THREE.MeshBasicMaterial({ color: 0x9cc3ff, transparent: true, opacity: 0.55 }));
  beam.position.y = 1.5; spot.add(beam);
  const NS = 40, sp = new Float32Array(NS * 3), sv = [];
  for (let i = 0; i < NS; i++) sv.push(new THREE.Vector3());
  const sparkGeo = new THREE.BufferGeometry(); sparkGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: 0xffb35a, size: phone ? 0.03 : 0.022, transparent: true, depthWrite: false }));
  scene.add(sparks);

  // ---- captions and the big type behind the scene
  const steps = [...sec.querySelectorAll('.as-step')], bar = sec.querySelector('.as-bar i'), big = sec.querySelector('.as-big');
  const intro = sec.querySelector('.as-intro'), copy = sec.querySelector('.as-copy');
  let VW = 1, VH = 1;
  const STOPS = [0, 0.14, 0.44, 0.58, 0.8]; // where each caption starts
  const MM = 2500 / SW;
  const area = o => Math.abs(o.reduce((a, p, i) => { const q = o[(i + 1) % o.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
  const used = (area(outBox) + area(outLid)) / (SW * SD);
  const ro = { parts: sec.querySelector('[data-ro=parts]'), cut: sec.querySelector('[data-ro=cut]'), pierce: sec.querySelector('[data-ro=pierce]'), use: sec.querySelector('[data-ro=use]') };
  const setRo = (k, v) => { if (ro[k] && ro[k].textContent !== v) ro[k].textContent = v; };

  // ---- the timeline: everything is a pure function of s (0..1), so scrolling back plays it backwards
  function pose(S) {
    // S: progress through the whole section. The first 10% is the hero screen handing over to the story.
    const k = ease(clamp01((S - 0.02) / 0.09));         // 0 = hero text fully shown, 1 = story view
    const s = clamp01((S - 0.1) / 0.88);                 // story progress
    // hand-over in sequence, never on top of each other: the headline leaves first, then the big words and captions arrive
    const kOut = clamp01(k / 0.5), kIn = clamp01((k - 0.5) / 0.5);
    if (intro) { intro.style.opacity = String(1 - kOut); intro.style.transform = `translate3d(0,${(-40 * kOut).toFixed(1)}px,0)`; intro.style.visibility = kOut > 0.995 ? 'hidden' : 'visible'; }
    if (copy) copy.style.opacity = String(kIn);
    if (big) big.style.opacity = String(kIn * 0.95);
    sec.style.setProperty('--as-k', k.toFixed(3));
    // framing: on the hero screen the sheet sits right of the headline (desktop) or below it (phone)
    cam.setViewOffset(VW, VH, phone ? 0 : Math.round(-0.25 * VW * (1 - k)), Math.round(VH * (phone ? lerp(-0.36, -0.11, k) : lerp(-0.02, -0.07, k))), VW, VH);
    cam.updateProjectionMatrix();
    // 1 nest (0..0.14): dashed outlines draw in
    const kN = 1;                                        // the nest is already laid out on the hero screen
    nestMat.opacity = 0.9 * kN * (1 - clamp01((s - 0.16) / 0.06));
    nest.forEach(l => { l.geometry.setDrawRange(0, Math.ceil(kN * l.geometry.attributes.position.count)); });

    // 2 cut (0.14..0.44): the head runs the path; kerf glows then cools to a dark line
    const kC = clamp01((s - 0.14) / 0.30), d = kC * L, cutting = kC > 0 && kC < 1;
    let head = null;
    segs.forEach(g => {
      const f = clamp01((d - g.at) / g.len);
      g.m.visible = f > 0 && s < 0.5;
      if (!g.m.visible) return;
      const x = g.p[0] + (g.q[0] - g.p[0]) * f, z = g.p[1] + (g.q[1] - g.p[1]) * f;
      g.m.scale.x = Math.max(0.001, g.len * f);
      g.m.position.set((g.p[0] + x) / 2, T + 0.003, (g.p[1] + z) / 2);
      const age = (d - (g.at + g.len * f)) / L + (1 - f) * 0; // how long since this bar's end was cut
      const c = age < 0.02 ? hot.clone().lerp(warm, age / 0.02) : warm.clone().lerp(cold, clamp01((age - 0.02) / 0.12));
      g.m.material.color.copy(c);
      if (f < 1 && f > 0) head = [x, z];
    });
    spot.visible = cutting && !!head;
    if (spot.visible) {
      spot.position.set(head[0], T + 0.01, head[1]); glow.intensity = 3.2;
      for (let i = 0; i < NS; i++) {             // sparks: short ballistic arcs from the spot, seeded by the path position
        const r = frac(Math.sin((i + 1) * 91.7 + d * 37.1) * 4375.5), r2 = frac(Math.sin((i + 3) * 13.3 + d * 11.9) * 9133.1);
        const t = frac(r + d * 6), a = r2 * Math.PI * 2, v = 0.35 + r * 0.5;
        sp[i * 3] = head[0] + Math.cos(a) * v * t; sp[i * 3 + 1] = T + 0.01 + 0.5 * t - 1.1 * t * t; sp[i * 3 + 2] = head[1] + Math.sin(a) * v * t;
        if (sp[i * 3 + 1] < T) sp[i * 3 + 1] = -1;
      }
      sparkGeo.attributes.position.needsUpdate = true;
    } else glow.intensity = 0;
    sparks.visible = spot.visible;

    // 3 lift (0.44..0.58): parts rise, skeleton sinks and fades
    const kL = ease(clamp01((s - 0.44) / 0.14));
    sheet.position.y = -0.25 * kL; skel.opacity = 1 - kL; sheet.visible = kL < 0.999;
    // 4 fold (0.58..0.8): parts glide to their places and fold; 5 close (0.8..0.92): the lid comes down onto the box
    const kM = ease(clamp01((s - 0.56) / 0.16)), kF = clamp01((s - 0.6) / 0.2), kD = ease(clamp01((s - 0.8) / 0.12));
    box.position.set(lerp(BC[0], 0, kM), T / 2 + 0.35 * kL * (1 - kM), lerp(BC[1], 0, kM));
    box.userData.fold(kF);
    lid.userData.fold(kF);
    const lidHover = 0.8;                       // lid waits above the box, then drops onto the wall tops
    lid.position.set(lerp(LC[0], 0, kM), lerp(T / 2 + 0.35 * kL, Hh + lidHover, kM) - lidHover * kD + T * kD, lerp(LC[1], 0, kM));
    lid.rotation.y = (1 - kM) * 0 + kM * (1 - kD) * 0.35;

    // camera: a slow move from a high plan view to a low three-quarter hero angle, turning as you scroll
    // hero screen: a lower, closer three-quarter view of the sheet; it rises to the plan view as the story starts
    const az = lerp(-0.55, 0.75, ease(s)) - 0.35 * (1 - k), el = lerp(0.62, lerp(1.08, 0.36, ease(clamp01(s / 0.9))), k);
    const dist = (phone ? 19.5 : 14.2) * lerp(1, 0.56, ease(clamp01((s - 0.5) / 0.4))) * lerp(0.94, 1, k);
    const tgt = new THREE.Vector3(lerp(0.1, 0, s), lerp(0, 0.3, ease(clamp01((s - 0.5) / 0.4))), 0);
    cam.position.set(tgt.x + dist * Math.cos(el) * Math.sin(az), tgt.y + dist * Math.sin(el), tgt.z + dist * Math.cos(el) * Math.cos(az));
    cam.lookAt(tgt);

    // captions, progress bar and the big type's slow drift
    let on = 0; STOPS.forEach((v, i) => { if (s >= v) on = i; });
    steps.forEach((el, i) => el.classList.toggle('on', i === on));
    if (bar) bar.style.transform = `scaleX(${s})`;
    setRo('parts', kN > 0.99 ? '2' : '0');
    setRo('use', kN > 0.99 ? Math.round(used * 100) + '%' : '0%');
    setRo('cut', (L * MM * kC / 1000).toFixed(1) + ' m');
    setRo('pierce', String(kC <= 0 ? 0 : d < outBoxLen ? 1 : 2));
    if (big) big.style.transform = `translate3d(${lerp(2, -2, s)}%,0,0)`;
    steps.forEach((el, i) => { const a = el.querySelector('a'); if (a) a.tabIndex = i === on && k > 0.5 ? 0 : -1; });
  }

  // ---- size, scroll and render loop (renders only while the section is on screen and moving)
  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight; VW = w; VH = h;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true;  // framing is set per pose
  };
  const progress = () => {
    if (reduce) return 0;
    const r = sec.getBoundingClientRect(), span = r.height - innerHeight;
    return span > 0 ? clamp01(-r.top / span) : 1;
  };
  sec.classList.add('as-ready');
  let cur = progress(), dirty = true, live = false, raf = 0;
  let last = 0;
  const frame = now => {
    raf = 0; const tgt = progress(), diff = tgt - cur;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60; last = now;   // time-based, so slow devices catch up as fast
    cur = Math.abs(diff) < 0.0005 ? tgt : cur + diff * (1 - Math.exp(-dt * 9));
    if (dirty || diff !== 0) { pose(cur); renderer.render(scene, cam); dirty = false; }
    if (live && Math.abs(tgt - cur) > 0) raf = requestAnimationFrame(frame); else last = 0;
  };
  const kick = () => { if (live && !raf) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(es => { live = es[0].isIntersecting; if (live) { dirty = true; kick(); } }, { rootMargin: '100px' }).observe(sec);
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { size(); kick(); });
  new ResizeObserver(() => { size(); kick(); }).observe(stage);
  size(); pose(cur); renderer.render(scene, cam);
  window.__xnAssemble = { pose: s => { cur = s; pose(s); renderer.render(scene, cam); } }; // for the page's own tests
}

function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function lerp(a, b, t) { return a + (b - a) * t; }
function frac(v) { return v - Math.floor(v); }
