// Xeronest opening story (test page only until approved, 30 Dec 2026, Bryan 14:08: "quote jumping out the pc, add the
// actual laser cutting and flying to a press brake").
// One pinned hero. First screen: the headline, price and buttons beside a PC showing a real Xeronest RFQ screen.
// Scrolling plays the job: the priced quote (a real demo-shop screen) comes out of the PC and flies to the laser; the
// fibre laser cuts the box blank and the lid from the sheet (gantry on its rails, real cutting head, hot kerf that cools);
// the parts lift out of the skeleton and fly to the press brake; four strokes bend both parts side by side; the box
// comes off the brake and the lid closes it. Drawn live in WebGL so it follows the scroll both ways; labelled as an
// illustration. No WebGL or a failed start: the section stays a plain dark hero with the same text. Reduce motion: the
// first screen only. Nothing here changes any price or text on the page.
const sec = document.getElementById('assemble');
if (sec) {
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (_) { return false; } })();
  if (gl) start().catch(e => { console.warn('story off:', e); sec.classList.remove('as-ready'); const c = sec.querySelector('.as-gl'); if (c) c.remove(); });
}

async function start() {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 760px)').matches;
  if (reduce) sec.classList.add('as-still');
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const RENDER_Q = /[?&]render=/.test(location.search);
  const X = RENDER_Q ? await import('three/addons/geometries/RoundedBoxGeometry.js') : null;   // film only: radiused machine edges

  const stage = sec.querySelector('.as-stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  // ?render=<pixel ratio>: offline frame rendering for the film (best quality, no automatic step-down)
  const RENDER = (location.search.match(/[?&]render=([\d.]+)/) || [])[1];
  const lowEnd = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  let dprCap = RENDER ? Number(RENDER) : phone || lowEnd ? 1.25 : 2;
  renderer.setPixelRatio(RENDER ? dprCap : Math.min(devicePixelRatio || 1, dprCap));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'as-gl';
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.8;
  scene.fog = new THREE.Fog(0x0a1730, phone ? 16 : 12, phone ? 34 : 28);
  const cam = new THREE.PerspectiveCamera(phone ? 40 : 30, 1, 0.1, 90);
  const draw = () => renderer.render(scene, cam);

  // one key light that follows the action (so its shadow stays sharp), a cool rim, the floor and a faint workshop grid
  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.castShadow = true;
  key.shadow.mapSize.set(RENDER ? 4096 : phone ? 1024 : 2048, RENDER ? 4096 : phone ? 1024 : 2048);   // lighter on phones Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 5, bottom: -5, near: 1, far: 34 });
  key.shadow.radius = 5; key.shadow.bias = -0.0004; scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0x9cc3ff, 0.8); rim.position.set(6, 4, -8); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.ShadowMaterial({ opacity: 0.42 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002; floor.receiveShadow = true; scene.add(floor);
  const grid = new THREE.GridHelper(60, 120, 0x2f5aa8, 0x1d3a70); grid.position.y = -0.004;
  grid.material.transparent = true; grid.material.opacity = 0.24; grid.material.depthWrite = false; scene.add(grid);

  // ---- materials
  const brush = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
    x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const y = Math.random() * 512, l = 40 + Math.random() * 260, v = 110 + Math.random() * 60 | 0;
      x.fillStyle = `rgba(${v},${v},${v},${0.18 + Math.random() * 0.3})`; x.fillRect(Math.random() * 512 - 40, y, l, Math.random() < 0.8 ? 1 : 2);
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 8; return t;
  })();
  const M = (o) => new THREE.MeshStandardMaterial(o);
  const steel = M({ color: 0xb3bbc6, metalness: 0.9, roughness: 0.42, roughnessMap: brush, bumpMap: brush, bumpScale: 0.4 });
  const skel = M({ color: 0x8e98a6, metalness: 0.9, roughness: 0.48, roughnessMap: brush, transparent: true });
  const paint = M({ color: 0xc3cad4, metalness: 0.25, roughness: 0.55 });            // machine paint, light grey
  const dark = M({ color: 0x1b2433, metalness: 0.6, roughness: 0.4 });
  const black = M({ color: 0x0c111a, metalness: 0.3, roughness: 0.5 });
  const blueM = M({ color: 0x1f6bff, metalness: 0.3, roughness: 0.4, emissive: 0x0b3a9e, emissiveIntensity: 0.25 });
  const chrome = M({ color: 0xc9d1dc, metalness: 1, roughness: 0.18 });
  const copper = M({ color: 0xc8834a, metalness: 1, roughness: 0.28 });
  const tool = M({ color: 0x6d7785, metalness: 0.95, roughness: 0.3 });
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x0b1b3f, transparent: true, opacity: 0.35 });
  const nestMatUnused = new THREE.LineDashedMaterial({ color: 0x4d9bff, dashSize: 0.05, gapSize: 0.035, transparent: true, opacity: 0 });
  const box = (w, h, d, mat, x, y, z, parent) => { const r = Math.min(0.025, Math.min(w, h, d) * 0.22); const m = new THREE.Mesh(X && r > 0.004 ? new X.RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 32) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };

  // ---- the three stations along x: PC, laser, press brake
  const XPC = -10, XP = 9;
  const T = 0.02, Y0 = 0.62;                          // sheet thickness, laser bed height (sheet underside)
  const SW = 5.2, SD = 2.6;
  const A = 1.6, B = 1.0, Hh = 0.52, LA = A + 0.06, LB = B + 0.06, LH = 0.14;
  const BC = [-1.05, 0], LC = [1.5, 0];
  const MM = 2500 / SW;                               // 1 unit = 480.8 mm: a 2500 x 1250 mm sheet

  // PC: desk, ultrawide monitor with a real Xeronest RFQ screen, keyboard
  const pc = new THREE.Group(); pc.position.set(XPC, 0, 0); scene.add(pc);
  box(4.4, 0.08, 1.7, dark, 0, 1.4, 0.3, pc); box(0.08, 1.36, 1.5, black, -2.05, 0.68, 0.3, pc); box(0.08, 1.36, 1.5, black, 2.05, 0.68, 0.3, pc);
  const SCW = 3.4, SCH = SCW * 646 / 1600;          // screen matches the screenshot (1600 x 646)
  box(SCW + 0.12, SCH + 0.12, 0.07, black, 0, 2.55, -0.2, pc);
  box(0.16, 0.7, 0.08, black, 0, 1.75, -0.28, pc); box(0.9, 0.03, 0.5, black, 0, 1.455, -0.2, pc);
  box(1.5, 0.035, 0.42, dark, 0, 1.46, 0.55, pc); box(0.14, 0.04, 0.22, dark, 1.0, 1.46, 0.6, pc);
  const tex = (url) => { const t = new THREE.TextureLoader().load(url, () => { dirty = true; kick(); }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const fitTex = (url) => {                                          // a real screen fitted (never stretched) to the monitor
    const c = document.createElement('canvas'); c.width = 2048; c.height = Math.round(2048 * SCH / SCW);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const im = new Image(); im.onload = () => {
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, 1, 1); const px = g.getImageData(0, 0, 1, 1).data;
      g.fillStyle = `rgb(${px[0]},${px[1]},${px[2]})`; g.fillRect(0, 0, c.width, c.height);
      const sc = Math.min(c.width / im.width, c.height / im.height), w = im.width * sc, h = im.height * sc;
      g.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h); t.needsUpdate = true; dirty = true; kick();
    }; im.src = url; return t;
  };
  // the monitor follows the job: RFQ email, drawings read, Xero Draw, back to the RFQ for the quote, send, order and job card
  const SCREENS = [[0, tex('media/tour-1-rfq.jpg')], [0.02, fitTex('media/tour-2-read.jpg')], [0.04, fitTex('media/feat-standard-shapes.jpg')],
    [0.075, null], [0.12, fitTex('media/tour-5-send.jpg')], [0.136, fitTex('media/tour-6-order.jpg')]];
  SCREENS[3][1] = SCREENS[0][1];
  const screenMat = new THREE.MeshBasicMaterial({ map: SCREENS[0][1], toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), screenMat); screen.position.set(0, 2.55, -0.16); pc.add(screen);
  const screenGlow = new THREE.PointLight(0x5a9bff, 0.8, 4, 2); screenGlow.position.set(0, 2.5, 0.6); pc.add(screenGlow);
  // the quote card: a real demo-shop price screen (580 x 492), with a thin dark frame
  const card = new THREE.Group(); scene.add(card);
  const CW = 1.45, CH = CW * 492 / 580;
  box(CW + 0.06, CH + 0.06, 0.02, black, 0, 0, -0.012, card);
  const cardMat = new THREE.MeshBasicMaterial({ map: tex('media/tour-4-price.jpg'), toneMapped: false, transparent: true });
  card.add(new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), cardMat));
  const cardFrame = card.children[0];
  // the nest card: the real demo-shop nest screen (1600 x 712: EN-118 x 120 on 2 sheets, sheet 1 86.3% used)
  const ncard = new THREE.Group(); scene.add(ncard);
  const NW = 1.9, NH = NW * 712 / 1600;
  box(NW + 0.06, NH + 0.06, 0.02, black, 0, 0, -0.012, ncard);
  const ncardMat = new THREE.MeshBasicMaterial({ map: tex('media/tour-3-nest.jpg'), toneMapped: false, transparent: true });
  ncard.add(new THREE.Mesh(new THREE.PlaneGeometry(NW, NH), ncardMat));
  const ncardFrame = ncard.children[0];
  // the laser operator's screen: the real demo-shop program screen (1600 x 508: NEST-0001, MS 3.416 mm, all 2 sheets cut)
  const ocard = new THREE.Group(); scene.add(ocard);
  const OW = 3.0, OH = OW * 508 / 1600;
  box(OW + 0.06, OH + 0.06, 0.02, black, 0, 0, -0.012, ocard);
  const ocardMat = new THREE.MeshBasicMaterial({ map: tex('media/tour-7-cut.jpg'), toneMapped: false, transparent: true });
  ocard.add(new THREE.Mesh(new THREE.PlaneGeometry(OW, OH), ocardMat));
  const ocardFrame = ocard.children[0];

  // laser: frame, slats, rails, gantry bridge on legs, carriage, fibre cutting head
  const laser = new THREE.Group(); scene.add(laser);
  const RZ = SD / 2 + 0.28, LX = SW + 1.4;
  box(LX, Y0 - 0.06, 0.16, paint, 0, (Y0 - 0.06) / 2, RZ, laser); box(LX, Y0 - 0.06, 0.16, paint, 0, (Y0 - 0.06) / 2, -RZ, laser);
  box(0.16, Y0 - 0.06, 2 * RZ, paint, -LX / 2, (Y0 - 0.06) / 2, 0, laser); box(0.16, Y0 - 0.06, 2 * RZ, paint, LX / 2, (Y0 - 0.06) / 2, 0, laser);
  box(LX - 0.1, 0.03, 0.03, blueM, 0, Y0 - 0.2, RZ + 0.082, laser);
  const slat = M({ color: 0x55606f, metalness: 0.8, roughness: 0.5 });
  for (let x = -SW / 2 + 0.2; x < SW / 2; x += 0.3) box(0.012, 0.1, 2 * RZ - 0.16, slat, x, Y0 - 0.05, 0, laser);
  box(LX, 0.06, 0.08, chrome, 0, Y0 + 0.02, RZ, laser); box(LX, 0.06, 0.08, chrome, 0, Y0 + 0.02, -RZ, laser);
  const bridge = new THREE.Group(); laser.add(bridge);
  box(0.24, 0.2, 2 * RZ + 0.26, dark, 0, Y0 + 0.86, 0, bridge);
  box(0.014, 0.06, 2 * RZ - 0.2, blueM, 0.125, Y0 + 0.88, 0, bridge);
  box(0.26, 0.82, 0.16, paint, 0, Y0 + 0.46, RZ, bridge); box(0.26, 0.82, 0.16, paint, 0, Y0 + 0.46, -RZ, bridge);
  const carriage = new THREE.Group(); carriage.position.x = 0.2; bridge.add(carriage);   // carriage hangs in front of the beam
  const cPaint = paint.clone(); cPaint.transparent = true;                 // its own paint, so it can turn see-through for the X-ray
  box(0.3, 0.3, 0.26, cPaint, 0, Y0 + 0.78, 0, carriage);
  // the cutting head (19 Dec rule): tall body, fibre cable in at the top, collimator block, sensor ring, taper, copper nozzle
  const head = new THREE.Group(); head.position.y = Y0 + T; carriage.add(head);
  // the head has its own materials so it can turn into an X-ray (shell fades, glass outline and the optics inside show)
  const hm = { dark: dark.clone(), chrome: chrome.clone(), copper: copper.clone(), blue: blueM.clone(), black: black.clone() };
  Object.values(hm).forEach(m => { m.transparent = true; });
  const xrayMat = new THREE.MeshBasicMaterial({ color: 0x6fb2ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const xrayLine = new THREE.LineBasicMaterial({ color: 0x9ccaff, transparent: true, opacity: 0, depthWrite: false });
  const shell = (m) => {                                                    // glass twin of a shell part, for the X-ray
    const g = new THREE.Mesh(m.geometry, xrayMat); g.position.copy(m.position); g.rotation.copy(m.rotation); g.scale.setScalar(1.002); g.renderOrder = 3;
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 25), xrayLine)); head.add(g); return m;
  };
  shell(cyl(0.075, 0.075, 0.36, hm.dark, 0, 0.44, 0, head));                // main body
  shell(box(0.18, 0.12, 0.17, hm.dark, 0, 0.66, 0, head));                  // collimator housing
  cyl(0.078, 0.078, 0.03, hm.blue, 0, 0.56, 0, head);                       // accent band
  cyl(0.02, 0.02, 0.22, hm.black, 0, 0.82, 0, head, 12);                    // fibre cable going up into the carriage
  shell(cyl(0.075, 0.045, 0.12, hm.chrome, 0, 0.2, 0, head));               // taper
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 12, 32), hm.chrome); ring.rotation.x = Math.PI / 2; ring.position.y = 0.135; head.add(ring); shell(ring);
  const noz = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.1, 32), hm.copper); noz.rotation.x = Math.PI; noz.position.y = 0.075; head.add(noz); shell(noz);
  // the optics inside (visible only in the X-ray): fibre end, collimating lens, focusing lens, cover glass, and the beam
  // (a fibre laser's beam is infrared and invisible; it is drawn here so you can follow it)
  const inside = new THREE.Group(); inside.visible = false; head.add(inside);
  const glass = new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const beamM = new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const lens = (r, th, y) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 12), glass); m.scale.set(1, th / r, 1); m.position.y = y; inside.add(m); return m; };
  const fibreEnd = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 16), glass); fibreEnd.position.y = 0.72; inside.add(fibreEnd);
  lens(0.052, 0.012, 0.6); lens(0.052, 0.014, 0.37); const cover = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.006, 32), glass); cover.position.y = 0.235; inside.add(cover);
  const cone = (r0, r1, y0, y1) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, y1 - y0, 32, 1, true), beamM); m.position.y = (y0 + y1) / 2; inside.add(m); };
  cone(0.001, 0.036, 0.6, 0.695);                                           // diverging from the fibre end to the collimator
  cone(0.036, 0.036, 0.37, 0.6);                                            // parallel between the lenses
  cone(0.036, 0.0015, 0.0, 0.37);                                           // focused down to a point on the sheet
  const LABELS = [['fibre', V(0, 0.72, 0)], ['collimator', V(0, 0.6, 0)], ['focus', V(0, 0.37, 0)], ['cover', V(0, 0.235, 0)], ['nozzle', V(0, 0.07, 0)]];
  let kXray = 0;
  const setXray = k => {
    kXray = k;
    Object.values(hm).forEach(m => { m.opacity = 1 - 0.92 * k; m.depthWrite = k < 0.5; });
    cPaint.opacity = 1 - 0.85 * k; cPaint.depthWrite = k < 0.5;
    xrayMat.opacity = 0.16 * k; xrayLine.opacity = 0.85 * k; glass.opacity = 0.4 * k; beamM.opacity = 0.32 * k;
    inside.visible = k > 0.01;
  };
  const halo = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(0.2, 'rgba(255,170,80,.85)'); g.addColorStop(0.55, 'rgba(255,110,30,.2)'); g.addColorStop(1, 'rgba(255,80,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    sp.scale.set(0.42, 0.42, 1); sp.position.y = 0.01; return sp;
  })();
  head.add(halo);
  const hotLight = new THREE.PointLight(0xff8a3a, 0, 1.6, 2); hotLight.position.y = 0.06; head.add(hotLight);
  const NS = 44, sp = new Float32Array(NS * 3).fill(-9);
  const sparkGeo = new THREE.BufferGeometry(); sparkGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: 0xffb35a, size: phone ? 0.03 : 0.022, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(sparks);
  // details that make it read as a real machine: a cable chain that follows the gantry, the operator console, the extraction duct
  const CZ = -RZ - 0.2, chainMat = M({ color: 0x151b25, metalness: 0.4, roughness: 0.6 });
  box(LX, 0.05, 0.16, paint, 0, Y0 - 0.1, CZ, laser);                                // chain tray
  const chainRun = box(1, 0.06, 0.12, chainMat, 0, Y0 - 0.045, CZ, laser);           // lower run, stretched to the gantry
  const chainTop = box(1, 0.06, 0.12, chainMat, 0, Y0 + 0.19, CZ, laser);            // upper run, riding with the gantry
  const chainLoop = new THREE.Mesh(new THREE.TorusGeometry(0.117, 0.03, 8, 20, Math.PI), chainMat); chainLoop.rotation.y = 0; laser.add(chainLoop);
  box(0.06, 0.24, 0.06, paint, 0, Y0 + 0.07, CZ, bridge);                             // bracket from the leg to the chain
  const updChain = x => {          // fixed end at the left, moving end on the gantry; constant length, so the loop travels at half speed
    const x0 = -LX / 2 + 0.1, Lc = LX * 0.92, xl = Math.min(LX / 2 - 0.15, (Lc + x0 + x) / 2);
    chainRun.scale.x = Math.max(0.05, xl - x0); chainRun.position.x = (x0 + xl) / 2;
    chainTop.scale.x = Math.max(0.05, xl - x); chainTop.position.x = (x + xl) / 2;
    chainLoop.position.set(xl, Y0 + 0.0725, CZ); chainLoop.rotation.set(0, 0, -Math.PI / 2);
  };
  const con = new THREE.Group(); con.position.set(-LX / 2 - 0.6, 0, RZ + 0.5); con.rotation.y = 0.5; laser.add(con);
  box(0.12, 1.2, 0.12, paint, 0, 0.6, 0, con); box(0.62, 0.42, 0.08, black, 0, 1.38, 0, con);
  const conScr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.34), new THREE.MeshBasicMaterial({ color: 0x123a7a, toneMapped: false })); conScr.position.set(0, 1.38, 0.042); con.add(conScr);
  const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, LX, 20), dark); duct.rotation.z = Math.PI / 2; duct.position.set(0, 0.16, -RZ - 0.32); duct.castShadow = true; laser.add(duct);

  // press brake: C-frame housings, lower beam and die, ram with punch, cylinders, back gauge, pendant
  const pb = new THREE.Group(); pb.position.set(XP, 0, 0); scene.add(pb);
  const YD = 1.05, PBW = 3.9;
  box(PBW, YD - 0.12, 0.36, paint, 0, (YD - 0.12) / 2, 0, pb);
  box(PBW - 0.2, 0.12, 0.3, tool, 0, YD - 0.06, 0, pb);                  // die
  box(PBW - 0.2, 0.012, 8 * T, black, 0, YD + 0.001, 0, pb);             // V opening: about 8 x the sheet thickness
  box(PBW + 0.02, 0.04, 0.03, blueM, 0, YD - 0.35, 0.2, pb);
  [-1, 1].forEach(sx => {
    const x = sx * (PBW / 2 + 0.12);
    box(0.2, 3.4, 0.5, paint, x, 1.7, -0.62, pb);                        // back column
    box(0.2, 0.95, 1.15, paint, x, 0.475, -0.15, pb);                    // foot
    box(0.2, 0.8, 1.15, paint, x, 3.0, -0.15, pb);                       // upper arm (the C throat sits between)
    cyl(0.12, 0.12, 0.55, chrome, sx * 1.55, 3.2, 0, pb);                // hydraulic cylinder
  });
  box(PBW + 0.44, 0.14, 1.2, paint, 0, 3.47, -0.15, pb);                 // top tie
  const ram = new THREE.Group(); pb.add(ram);
  // tall box punch: taller than the box walls (Hh), so the bent walls clear the ram; segmented, so its length is set per bend
  const PH = Hh + 0.14;
  const punchShape = new THREE.Shape([new THREE.Vector2(-0.06, PH), new THREE.Vector2(0.06, PH), new THREE.Vector2(0.03, PH - 0.12), new THREE.Vector2(0.012, 0.03), new THREE.Vector2(0, 0), new THREE.Vector2(-0.012, 0.03), new THREE.Vector2(-0.03, PH - 0.12)]);
  const pg = new THREE.ExtrudeGeometry(punchShape, { depth: 1, bevelEnabled: false }); pg.rotateY(Math.PI / 2); pg.translate(-0.5, 0, 0);
  const punch = new THREE.Mesh(pg, tool); punch.castShadow = true; ram.add(punch);
  const segLines = new THREE.Group(); ram.add(segLines);                    // joints between punch segments
  const segMat = new THREE.MeshBasicMaterial({ color: 0x2a313c });
  const setPunch = len => {                                                // the punch is built from segments to this length
    punch.scale.x = len;
    while (segLines.children.length) segLines.remove(segLines.children[0]);
    const n = Math.max(1, Math.round(len / 0.2));
    for (let i = 1; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.006, PH * 0.6, 0.125), segMat); m.position.set(-len / 2 + (len * i) / n, PH * 0.62, 0); segLines.add(m); }
  };
  setPunch(A);
  box(PBW, 0.7, 0.34, dark, 0, PH + 0.35, 0, ram);
  box(PBW - 0.1, 0.04, 0.02, blueM, 0, PH + 0.26, 0.18, ram);
  cyl(0.07, 0.07, 0.6, chrome, 1.55, PH + 0.7 + 0.3, 0, ram); cyl(0.07, 0.07, 0.6, chrome, -1.55, PH + 0.7 + 0.3, 0, ram);   // piston rods up into the cylinders
  const RAM_OPEN = YD + T + 0.32, RAM_SHUT = YD + T - 0.004;
  ram.position.y = RAM_OPEN;
  box(3.0, 0.05, 0.05, chrome, 0, YD + 0.06, -1.05, pb);                 // back gauge bar
  [-0.95, 0.95].forEach(x => box(0.05, 0.1, 0.12, dark, x, YD + 0.08, -0.98, pb));
  box(0.05, 1.0, 0.05, black, PBW / 2 + 0.55, 1.6, 0.55, pb);            // pendant arm
  box(0.5, 0.36, 0.06, black, PBW / 2 + 0.55, 2.0, 0.6, pb);
  const pend = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.3), new THREE.MeshBasicMaterial({ color: 0x0f2a5c, toneMapped: false }));
  pend.position.set(PBW / 2 + 0.55, 2.0, 0.632); pb.add(pend);
  box(PBW - 0.3, 0.05, 0.06, chrome, 0, YD - 0.16, 0.24, pb);                       // rail for the front support arms
  [-1.25, 1.25].forEach(x => { box(0.06, 0.04, 0.62, tool, x, YD - 0.015, 0.5, pb); box(0.05, 0.14, 0.05, tool, x, YD - 0.1, 0.24, pb); });
  box(0.42, 0.08, 0.3, black, 0.6, 0.04, 1.35, pb); box(0.36, 0.03, 0.2, M({ color: 0x2c3442, metalness: 0.5, roughness: 0.4 }), 0.6, 0.11, 1.33, pb);   // foot pedal
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.6, 0.05, 1.2), V(0.9, 0.02, 0.8), V(1.4, 0.02, 0.5), V(1.9, 0.3, 0.3)]), 24, 0.015, 6, false), black);
  pb.add(cable);
  [-1, 1].forEach(sx => box(0.05, 1.5, 0.05, M({ color: 0x2a3342, metalness: 0.4, roughness: 0.5 }), sx * (PBW / 2 + 0.35), 0.75, 0.55, pb));   // light-guard posts
  const CART = V(XP + 3.7, 0.9, 0.35);                                     // parts table: the part waiting, or the part done
  box(2.0, 0.05, 1.5, dark, 0, 0.875, 0, (() => { const g = new THREE.Group(); g.position.set(CART.x, 0, CART.z); scene.add(g); [[-0.9, -0.65], [0.9, -0.65], [-0.9, 0.65], [0.9, 0.65]].forEach(([x, z]) => box(0.05, 0.85, 0.05, paint, x, 0.425, z, g)); return g; })());

  // ---- parts: the box blank and the lid, each a base plate with four flanges on hinges
  const withEdges = mesh => { mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 30), edgeMat)); return mesh; };
  const plate = (w, d) => { const m = withEdges(new THREE.Mesh(new THREE.BoxGeometry(w, T, d), steel)); m.castShadow = m.receiveShadow = true; return m; };
  function foldPart(w, d, h, sign) {
    const g = new THREE.Group(); g.rotation.order = 'YXZ'; g.add(plate(w, d));
    const hinge = (pos, axis, dir, cw, cd, off) => { const p = new THREE.Group(); p.position.set(...pos); g.add(p); const f = plate(cw, cd); f.position.set(...off); p.add(f); return { p, axis, dir, h: V(...pos) }; };
    const fl = [
      hinge([0, 0, d / 2], 'x', -1, w, h, [0, 0, h / 2]), hinge([0, 0, -d / 2], 'x', 1, w, h, [0, 0, -h / 2]),
      hinge([w / 2, 0, 0], 'z', 1, h, d, [h / 2, 0, 0]), hinge([-w / 2, 0, 0], 'z', -1, h, d, [-h / 2, 0, 0]),
    ];
    g.userData.fl = fl;
    g.userData.fold = ks => fl.forEach((f, i) => { f.p.rotation[f.axis] = f.dir * sign * ks[i] * Math.PI / 2; });
    return g;
  }
  const bx = foldPart(A, B, Hh, 1); scene.add(bx);
  const ld = foldPart(LA, LB, LH, -1); scene.add(ld);

  // outlines on the sheet (x, z, in laser coordinates) and the skeleton with both blanks cut out
  const cross = (cx, cz, w, d, h) => [
    [-w / 2, -d / 2 - h], [w / 2, -d / 2 - h], [w / 2, -d / 2], [w / 2 + h, -d / 2], [w / 2 + h, d / 2], [w / 2, d / 2],
    [w / 2, d / 2 + h], [-w / 2, d / 2 + h], [-w / 2, d / 2], [-w / 2 - h, d / 2], [-w / 2 - h, -d / 2], [-w / 2, -d / 2],
  ].map(([x, z]) => [x + cx, z + cz]);
  const outBox = cross(BC[0], BC[1], A, B, Hh), outLid = cross(LC[0], LC[1], LA, LB, LH);
  const shape = new THREE.Shape([[-SW / 2, -SD / 2], [SW / 2, -SD / 2], [SW / 2, SD / 2], [-SW / 2, SD / 2]].map(([x, z]) => new THREE.Vector2(x, -z)));
  [outBox, outLid].forEach(o => shape.holes.push(new THREE.Path(o.map(([x, z]) => new THREE.Vector2(x, -z)))));
  const sgeo = new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false }); sgeo.rotateX(-Math.PI / 2);
  const sheet = withEdges(new THREE.Mesh(sgeo, skel)); sheet.castShadow = sheet.receiveShadow = true; sheet.position.y = Y0; laser.add(sheet);
  // nested parts as the nest screen draws them: a blue fill with a bright edge, built around each part's centre so they can
  // glide and turn into their places on the sheet
  const nestFill = new THREE.MeshBasicMaterial({ color: 0x2f6fd6, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const nestEdge = new THREE.MeshBasicMaterial({ color: 0x8cc0ff, transparent: true, opacity: 0, toneMapped: false });
  const nest = [[outBox, BC, V(-1.3, 0, -1.0), 0.9], [outLid, LC, V(1.2, 0, 0.9), -1.2]].map(([o, c, off, rot]) => {
    const g = new THREE.Group(); g.position.set(c[0], Y0 + T + 0.006, c[1]); laser.add(g);
    const sh = new THREE.Shape(o.map(([x, z]) => new THREE.Vector2(x - c[0], -(z - c[1]))));
    const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), nestFill); f.rotation.x = -Math.PI / 2; g.add(f);
    o.forEach((pt, i) => {
      const q = o[(i + 1) % o.length], len = Math.hypot(q[0] - pt[0], q[1] - pt[1]);
      const b = new THREE.Mesh(new THREE.BoxGeometry(len + 0.02, 0.006, 0.02), nestEdge);
      b.position.set((pt[0] + q[0]) / 2 - c[0], 0.003, (pt[1] + q[1]) / 2 - c[1]); b.rotation.y = -Math.atan2(q[1] - pt[1], q[0] - pt[0]); g.add(b);
    });
    return { g, c, off, rot };
  });

  // the cut path: box outline, a rapid move (no cut), lid outline; kerf bars only where it cuts
  const path = []; let L = 0;
  const addSeg = (p, q, cut) => { const len = Math.hypot(q[0] - p[0], q[1] - p[1]); const s = { p, q, len, at: L, cut }; L += len; path.push(s); return s; };
  outBox.forEach((p, i) => addSeg(p, outBox[(i + 1) % outBox.length], true));
  addSeg(outBox[0], outLid[0], false);
  outLid.forEach((p, i) => addSeg(p, outLid[(i + 1) % outLid.length], true));
  const cutLen = path.filter(s => s.cut).reduce((a, s) => a + s.len, 0), boxEnd = path[outBox.length].at;
  path.forEach(s => {
    if (!s.cut) return;
    s.m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.012, 0.016), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }));
    s.m.rotation.y = -Math.atan2(s.q[1] - s.p[1], s.q[0] - s.p[0]); s.m.visible = false; laser.add(s.m);
  });
  const HOT = new THREE.Color(0xfff1c2), WARM = new THREE.Color(0xff7a1a), COLD = new THREE.Color(0x1a2233);
  const PARK = [-SW / 2 - 0.3, 0];

  // ---- press brake poses: one part at a time, centred on the die, the bend edge on the die line, flange towards the operator.
  // Order for a box: the two long sides first (full-length punch), then the two short sides with the punch cut down to fit
  // between the walls already bent. The lid lies upside down (its lips fold "down", which is up on the brake).
  const BEND_ORDER = [0, 1, 2, 3];
  const AX = V(1, 0, 0), qAx = new THREE.Quaternion();
  const qTmp = new THREE.Quaternion(), eTmp = new THREE.Euler(0, 0, 0, 'YXZ');
  function brakePose(part, flip, j, xOff) {
    const h = part.userData.fl[j].h.clone(); if (flip) { h.y = -h.y; h.z = -h.z; }
    const yaw = Math.atan2(-h.x, h.z);                     // turn so this hinge faces +z (the operator side)
    eTmp.set(flip ? Math.PI : 0, yaw, 0, 'YXZ'); qTmp.setFromEuler(eTmp);
    const v = part.userData.fl[j].h.clone().applyQuaternion(qTmp);
    return { pos: V(XP + xOff, YD + T / 2, 0).sub(v), rx: flip ? Math.PI : 0, ry: yaw };
  }
  const unwrap = (prev, a) => { while (a - prev > Math.PI) a -= 2 * Math.PI; while (a - prev < -Math.PI) a += 2 * Math.PI; return a; };
  const posesB = [], posesL = [];
  BEND_ORDER.forEach((j, i) => {
    const pB = brakePose(bx, false, j, 0), pL = brakePose(ld, true, j, 0);
    if (i) { pB.ry = unwrap(posesB[i - 1].ry, pB.ry); pL.ry = unwrap(posesL[i - 1].ry, pL.ry); }
    posesB.push(pB); posesL.push(pL);
  });
  const LASER_B = { pos: V(BC[0], Y0 + T / 2, BC[1]), rx: 0, ry: 0 }, LASER_L = { pos: V(LC[0], Y0 + T / 2, LC[1]), rx: 0, ry: 0 };
  const CART_B = { pos: V(CART.x, CART.y + 0.025 + T / 2, CART.z), rx: 0, ry: 0 }, CART_L = { pos: V(CART.x, CART.y + 0.025 + T / 2, CART.z), rx: 0, ry: 0 };
  // punch length for each bend: long sides = the full edge; short sides = the inside width between the bent walls, less clearance
  const punchFor = (w, d, i) => (i < 2 ? w + 0.04 : d - 2 * T - 0.05);
  const FINAL = V(XP + 0.2, 1.2, 2.6);             // in front of the brake, below the big words
  const setPose = (o, P) => { o.position.copy(P.pos); o.rotation.set(P.rx, P.ry, 0, 'YXZ'); };
  const lerpPose = (a, b, t, arc = 0) => ({ pos: a.pos.clone().lerp(b.pos, t).add(V(0, Math.sin(Math.PI * t) * arc, 0)), rx: a.rx + (b.rx - a.rx) * t, ry: a.ry + (b.ry - a.ry) * t });

  // ---- camera keyframes (story progress -> position, target)
  const KEYS = [
    [0.00, [XPC + 4.4, 3.5, 8.2], [XPC, 2.05, 0]],
    [0.018, [XPC + 1.1, 2.75, 4.3], [XPC + 0.05, 2.5, -0.1]],        // close on the monitor: the drawings, Xero Draw
    [0.07, [XPC + 0.8, 2.7, 4.0], [XPC + 0.05, 2.5, -0.1]],
    [0.122, [XPC + 1.5, 2.75, 4.8], [XPC + 0.3, 2.45, 0.1]],          // the send and order screens stay readable
    [0.14, [XPC + 1.7, 2.8, 5.0], [XPC + 0.3, 2.42, 0.2]],
    [0.15, [XPC + 2.9, 2.9, 6.0], [XPC + 0.35, 2.35, 0.9]],
    [0.19, [XPC + 2.6, 2.95, 6.4], [XPC + 0.1, 2.35, 0.9]],          // hold at the PC while the nest comes out
    [0.225, [-6.5, 6.5, 11.5], [-4.0, 1.2, 0]],
    [0.26, [4.4, 6.6, 9.6], [0, 0.6, 0]],
    [0.45, [-3.4, 6.2, 9.4], [0, 0.6, 0]],
    [0.53, [5.0, 6.8, 11.5], [5.5, 1.0, 0]],
    [0.58, [XP + 6.2, 2.9, 5.0], [XP + 0.6, 1.55, 0]],               // low three-quarter view through the open C-frame: the V and both rising legs read clearly
    [0.84, [XP + 4.4, 2.6, 6.6], [XP + 0.6, 1.55, 0]],
    [0.93, [XP + 2.8, 2.3, 6.9], [XP + 0.2, 1.3, 2.6]],         // product shot: the box large, the brake behind it
    [1.00, [XP - 2.0, 2.1, 7.1], [XP + 0.2, 1.3, 2.6]],
  ].map(([s, p, t]) => ({ s, p: V(...p), t: V(...t) }));
  const camAt = (s) => {
    let i = 0; while (i < KEYS.length - 2 && s > KEYS[i + 1].s) i++;
    const a = KEYS[i], b = KEYS[i + 1], u = easeIO(clamp01((s - a.s) / (b.s - a.s)));
    return { p: a.p.clone().lerp(b.p, u), t: a.t.clone().lerp(b.t, u) };
  };

  // ---- page parts
  const steps = [...sec.querySelectorAll('.as-step')], bar = sec.querySelector('.as-bar i'), bigs = [...sec.querySelectorAll('.as-big span')];
  const intro = sec.querySelector('.as-intro'), copy = sec.querySelector('.as-copy'), bigBox = sec.querySelector('.as-big');
  const STOPS = [0, 0.02, 0.04, 0.08, 0.12, 0.15, 0.25, 0.32, 0.46, 0.55, 0.88];   // email, drawings, Xero Draw, quote, approved, nest, cut, x-ray, offcut, brake, finished
  const ro = { parts: sec.querySelector('[data-ro=parts]'), cut: sec.querySelector('[data-ro=cut]'), pierce: sec.querySelector('[data-ro=pierce]'), bends: sec.querySelector('[data-ro=bends]') };
  const setRo = (k, v) => { if (ro[k] && ro[k].textContent !== v) ro[k].textContent = v; };
  let VW = 1, VH = 1, lastLabels = [];

  // ---- the whole story as a pure function of S (0..1 through the section)
  function pose(S) {
    const k = ease(clamp01((S - 0.02) / 0.07));                     // hero screen -> story view
    const s = clamp01((S - 0.09) / 0.89);
    const kOut = clamp01(k / 0.5), kIn = clamp01((k - 0.5) / 0.5);
    if (intro) { intro.style.opacity = String(1 - kOut); intro.style.transform = `translate3d(0,${(-40 * kOut).toFixed(1)}px,0)`; intro.style.visibility = kOut > 0.995 ? 'hidden' : 'visible'; }
    if (copy) copy.style.opacity = String(kIn);
    if (bigBox) bigBox.style.opacity = String(kIn);
    sec.style.setProperty('--as-k', k.toFixed(3));

    // 1 quote out of the PC (0..0.12), 2 card flies to the laser (0.12..0.25)
    const scr = V(XPC, 2.55, -0.12);
    const kQ = easeIO(clamp01((s - 0.08) / 0.035)), kF = easeIO(clamp01((s - 0.19) / 0.045));   // the RFQ shows first; the quote comes out in its own chapter; both cards fly once the nest is out
    const out = V(XPC + 0.55, 2.75, 1.5), into = V(-0.4, Y0 + 0.9, 0.2);
    card.position.copy(scr.clone().lerp(out, kQ).lerp(into, kF)).add(V(0, Math.sin(Math.PI * kF) * 1.6, 0));
    card.scale.setScalar((0.55 + 0.45 * kQ) * (1 - 0.82 * kF));
    card.rotation.set(-0.08 * kQ - 1.2 * kF, -0.18 * kQ + 0.35 * kF, 0);
    cardMat.opacity = kF > 0.85 ? 1 - (kF - 0.85) / 0.15 : 1; cardFrame.visible = cardMat.opacity > 0.05;
    card.visible = s > 0.078 && cardMat.opacity > 0.01;
    // the nest comes out beside the quote (0.15..0.19), flies to the laser with it and lies down on the sheet
    const kN = easeIO(clamp01((s - 0.15) / 0.035));
    const nOut = V(XPC - 0.15, 2.4, 1.85), nOn = V(0, Y0 + T + 0.02, 0);
    ncard.position.copy(scr.clone().lerp(nOut, kN).lerp(nOn, kF)).add(V(0, Math.sin(Math.PI * kF) * 1.9, 0));
    ncard.scale.setScalar((0.45 + 0.65 * kN) * (1 + 0.75 * kF));
    ncard.rotation.set(-0.05 * kN - (Math.PI / 2 - 0.05) * kF, 0.12 * kN * (1 - kF), 0);
    ncardMat.opacity = kF > 0.7 ? 1 - (kF - 0.7) / 0.3 : 1; ncardFrame.visible = ncardMat.opacity > 0.3;
    ncard.visible = s > 0.148 && ncardMat.opacity > 0.01;
    const kA = Math.max(easeIO(clamp01((s - 0.117) / 0.01)), kN) * (1 - kF);   // the quote steps aside for the send and order screens, then the nest
    card.position.add(V(1.25, 0.25, -0.75).multiplyScalar(kA)); card.scale.multiplyScalar(1 - 0.28 * kA);
    let scrMap = SCREENS[0][1], dip = 1;
    SCREENS.forEach(([at, t]) => { if (s >= at) scrMap = t; const d = Math.abs(s - at); if (at > 0 && d < 0.004) dip = Math.min(dip, 0.35 + 0.65 * d / 0.004); });
    if (screenMat.map !== scrMap) { screenMat.map = scrMap; screenMat.needsUpdate = true; }
    screenMat.color.setScalar(dip * (1 - 0.3 * kQ * (s < 0.12 ? 1 : 0.3)));   // a short blink between screens; dims a little while the quote is out
    // the operator's screen rises beside the laser while it cuts
    const kO = easeIO(clamp01((s - 0.255) / 0.012)) * (1 - easeIO(clamp01((s - 0.305) / 0.012)));
    ocard.visible = kO > 0.01; ocardMat.opacity = kO; ocardFrame.visible = kO > 0.4;
    ocard.position.set(phone ? 0.6 : 2.9, (phone ? 3.1 : 2.2) + 0.3 * kO, phone ? -0.5 : 0.4); ocard.scale.setScalar(0.85 + 0.15 * kO);
    { const cp = camAt(s).p; ocard.lookAt(cp.x, ocard.position.y + 0.6, cp.z); }   // faces the camera's planned spot, not last frame's

    // nest outlines appear as the job reaches the laser, fade once cutting is under way
    // the screen lies down on the sheet; the job's parts glide and turn into their nested places
    const kNest = clamp01((s - 0.222) / 0.008) * (1 - clamp01((s - 0.262) / 0.03));
    nestFill.opacity = 0.42 * kNest; nestEdge.opacity = 0.95 * kNest;
    const kG = easeIO(clamp01((s - 0.224) / 0.022));
    nest.forEach(n => { n.g.visible = kNest > 0.005; n.g.position.set(n.c[0] + n.off.x * (1 - kG), Y0 + T + 0.006 + 0.25 * (1 - kG), n.c[1] + n.off.z * (1 - kG)); n.g.rotation.y = n.rot * (1 - kG); });

    // 3 cut (0.25..0.47)
    const kC = clamp01((s - 0.25) / 0.2), d = kC * L, cutting = kC > 0 && kC < 1;
    let headAt = PARK, onCut = false, cutDone = 0;
    if (kC <= 0) headAt = [lerp(PARK[0], outBox[0][0], easeIO(clamp01((s - 0.242) / 0.008))), lerp(PARK[1], outBox[0][1], easeIO(clamp01((s - 0.242) / 0.008)))];
    path.forEach(g => {
      const f = clamp01((d - g.at) / g.len);
      const x = g.p[0] + (g.q[0] - g.p[0]) * f, z = g.p[1] + (g.q[1] - g.p[1]) * f;
      if (f > 0 && f < 1) { headAt = [x, z]; onCut = g.cut; }
      if (!g.cut) return;
      cutDone += g.len * f;
      g.m.visible = f > 0 && s < 0.5;
      if (!g.m.visible) return;
      g.m.scale.x = Math.max(0.001, g.len * f);
      g.m.position.set((g.p[0] + x) / 2, Y0 + T + 0.003, (g.p[1] + z) / 2);
      const age = (d - (g.at + g.len * f)) / L;
      g.m.material.color.copy(age < 0.02 ? HOT.clone().lerp(WARM, age / 0.02) : WARM.clone().lerp(COLD, clamp01((age - 0.02) / 0.12)));
    });
    if (kC >= 1) headAt = [lerp(outLid[0][0], PARK[0], easeIO(clamp01((s - 0.45) / 0.03))), 0];
    bridge.position.x = headAt[0] - 0.2; carriage.position.z = headAt[1]; updChain(bridge.position.x);     // the gantry runs on its rails; it never leaves the machine
    const burning = cutting && onCut;
    halo.visible = burning; hotLight.intensity = burning ? 2.6 : 0; sparks.visible = burning;
    if (burning) {
      for (let i = 0; i < NS; i++) {
        const r = frac(Math.sin((i + 1) * 91.7 + d * 37.1) * 4375.5), r2 = frac(Math.sin((i + 3) * 13.3 + d * 11.9) * 9133.1);
        const t = frac(r + d * 6), a = r2 * Math.PI * 2, v = 0.35 + r * 0.5;
        sp[i * 3] = headAt[0] + Math.cos(a) * v * t; sp[i * 3 + 1] = Y0 + T + 0.01 + 0.5 * t - 1.1 * t * t; sp[i * 3 + 2] = headAt[1] + Math.sin(a) * v * t;
        if (sp[i * 3 + 1] < Y0 + T) sp[i * 3 + 1] = -9;
      }
      sparkGeo.attributes.position.needsUpdate = true;
    }

    // 4 lift and fly (0.46..0.55): the skeleton drops away; the box flies to the press brake, the lid to the parts table
    const kL = ease(clamp01((s - 0.46) / 0.03)), kFly = easeIO(clamp01((s - 0.49) / 0.06));
    sheet.position.y = Y0 - 0.25 * kL; skel.opacity = 1 - kL; sheet.visible = kL < 0.999;
    const upB = { pos: LASER_B.pos.clone().add(V(0, 0.45 * kL, 0)), rx: 0, ry: 0 }, upL = { pos: LASER_L.pos.clone().add(V(0, 0.45 * kL, 0)), rx: 0, ry: 0 };

    // 5 bend one part at a time: box 0.55..0.72 (4 strokes), swap 0.72..0.75, lid 0.75..0.88 (4 strokes); 6 finish 0.88..1
    const foldsB = [0, 0, 0, 0], foldsL = [0, 0, 0, 0];
    let ramDown = 0, bends = 0, active = null;
    const strokes = (k0, k1) => { const kk = clamp01((s - k0) / (k1 - k0)), st = Math.min(3, Math.floor(kk * 4)); return { kk, st, u: kk * 4 - st }; };
    const runPart = (part, poses, folds, w, d, S) => {
      for (let i = 0; i < 4; i++) folds[BEND_ORDER[i]] = i < S.st ? 1 : i === S.st ? ease(clamp01((S.u - 0.3) / 0.4)) : 0;
      if (S.kk >= 1) folds.fill(1);
      const rep2 = easeIO(clamp01(S.u / 0.3)), from = Math.max(0, S.st - 1);
      setPose(part, S.st === 0 || S.kk >= 1 ? poses[S.kk >= 1 ? 3 : S.st] : lerpPose(poses[from], poses[S.st], rep2));
      // re-tool between bend 2 and bend 3: the punch is cut down to fit between the bent walls
      setPunch(S.st === 2 && S.kk < 1 ? lerp(punchFor(w, d, 1), punchFor(w, d, 2), rep2) : punchFor(w, d, S.kk >= 1 ? 3 : S.st));
      ramDown = S.kk >= 1 ? 0 : S.u < 0.3 ? 0 : S.u < 0.7 ? ease((S.u - 0.3) / 0.4) : 1 - ease((S.u - 0.7) / 0.3);
      active = part;
      return S.kk >= 1 ? 4 : S.st + (S.u > 0.55 ? 1 : 0);
    };
    if (s < 0.55) {
      setPose(bx, kFly > 0 ? lerpPose(upB, posesB[0], kFly, 1.6) : upB);
      setPose(ld, kFly > 0 ? lerpPose(upL, CART_L, kFly, 1.9) : upL);
      setPunch(punchFor(A, B, 0));
    } else if (s < 0.72) {
      setPose(ld, CART_L);
      bends = runPart(bx, posesB, foldsB, A, B, strokes(0.55, 0.72));
    } else if (s < 0.75) {
      foldsB.fill(1); bends = 4;
      const kS = easeIO(clamp01((s - 0.72) / 0.03));
      setPose(bx, lerpPose(posesB[3], CART_B, clamp01(kS * 1.6 - 0.6), 0.9));       // box to the table once the lid has left it
      setPose(ld, lerpPose(CART_L, posesL[0], clamp01(kS * 1.6), 0.9));
      setPunch(lerp(punchFor(A, B, 3), punchFor(LA, LB, 0), kS));
    } else {
      foldsB.fill(1);
      bends = 4 + runPart(ld, posesL, foldsL, LA, LB, strokes(0.75, 0.88));
      if (s < 0.88) setPose(bx, CART_B);
    }
    bx.userData.fold(foldsB); ld.userData.fold(foldsL);
    // air bending: as the punch goes into the V both legs rise (the part tilts up behind the die line by half the bend);
    // when the ram opens the operator lays the part flat again for the next bend
    if (active && ramDown > 0) {
      const a = ramDown * Math.PI / 4, piv = V(XP, YD + T / 2, 0);
      active.position.sub(piv).applyAxisAngle(AX, a).add(piv);
      active.quaternion.premultiply(qAx.setFromAxisAngle(AX, a));
    }
    ram.position.y = lerp(RAM_OPEN, RAM_SHUT, ramDown);
    if (s >= 0.88) {
      const kO = easeIO(clamp01((s - 0.88) / 0.06)), kLid = easeIO(clamp01((s - 0.93) / 0.06));
      const boxFinal = { pos: FINAL.clone(), rx: 0, ry: 0.45 };
      setPose(bx, lerpPose(CART_B, boxFinal, kO, 0.5));
      // the lid lines up with the box: long side over long side (the box yaw, or the box yaw plus a half turn, whichever is nearer)
      const lidAbove = { pos: FINAL.clone().add(V(0, Hh + 0.9, 0)), rx: 2 * Math.PI, ry: boxFinal.ry + Math.round((posesL[3].ry - boxFinal.ry) / Math.PI) * Math.PI };
      const lidOn = { pos: FINAL.clone().add(V(0, Hh + T, 0)), rx: 2 * Math.PI, ry: lidAbove.ry };
      setPose(ld, kLid > 0 ? lerpPose(lidAbove, lidOn, kLid) : lerpPose(posesL[3], lidAbove, kO, 0.6));
      bends = 8;
    }

    // camera: keyframes, with the PC to the right of the headline on the hero screen
    const c = camAt(s), dm = phone ? 1.38 : 1;
    // X-ray (0.29..0.43): the camera moves in on the cutting head and follows it; the shell turns to glass and the optics show
    const kx = easeIO(clamp01((s - 0.29) / 0.035)) * (1 - easeIO(clamp01((s - 0.395) / 0.035)));
    setXray(kx);
    if (kx > 0) {
      laser.updateMatrixWorld(true);
      const hp = head.localToWorld(V(0, 0.4, 0));
      c.t.lerp(hp, kx); c.p.lerp(hp.clone().add(phone ? V(1.25, 0.3, 1.65) : V(1.55, 0.32, 1.95)), kx);
    }
    cam.position.copy(c.t.clone().add(c.p.clone().sub(c.t).multiplyScalar(dm)));
    if (k < 1) { const h0 = KEYS[0]; cam.position.lerp(h0.t.clone().add(h0.p.clone().sub(h0.t).multiplyScalar(dm * 0.9)), 1 - k); }
    cam.lookAt(c.t);
    cam.setViewOffset(VW, VH, phone ? 0 : Math.round(-0.25 * VW * (1 - k)), Math.round(VH * (phone ? lerp(-0.34, -0.1, k) : lerp(-0.02, -0.1, k))), VW, VH);
    cam.updateProjectionMatrix();
    key.target.position.copy(c.t); key.position.copy(c.t).add(V(-4, 8, 4));
    // label anchors on screen (fractions of the frame), for the page's text labels during the X-ray
    cam.updateMatrixWorld(true);
    lastLabels = LABELS.map(([n, pt]) => { const q = head.localToWorld(pt.clone()).project(cam); return [n, +((q.x + 1) / 2).toFixed(4), +((1 - q.y) / 2).toFixed(4), +clamp01((kXray - 0.55) / 0.3).toFixed(3)]; });
    // product shot: the machine sinks into the dark so the finished box is the one thing to look at
    const kFin = easeIO(clamp01((s - 0.88) / 0.08));
    scene.fog.near = lerp(phone ? 16 : 12, phone ? 6.5 : 4.8, kFin); scene.fog.far = lerp(phone ? 34 : 28, phone ? 12 : 9, kFin);

    // captions, big words, readout
    let on = 0; STOPS.forEach((v, i) => { if (s >= v) on = i; });
    steps.forEach((el, i) => { el.classList.toggle('on', i === on); const a = el.querySelector('a'); if (a) a.tabIndex = i === on && k > 0.5 ? 0 : -1; });
    bigs.forEach((el, i) => el.classList.toggle('on', i === on));
    if (bar) bar.style.transform = `scaleX(${s})`;
    setRo('parts', s >= 0.2 ? '2' : '0');
    setRo('cut', (cutDone * MM / 1000).toFixed(1) + ' m');
    setRo('pierce', String(kC <= 0 ? 0 : d < boxEnd ? 1 : 2));
    setRo('bends', String(bends));
  }

  // big words: each one shrinks to fit the width, so nothing is ever cut off
  const fitBig = () => bigs.forEach(el => {
    el.style.fontSize = ''; const max = stage.clientWidth * 0.92, w = el.scrollWidth;
    if (w > max) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * max / w).toFixed(1) + 'px';
  });

  // ---- size, scroll and render loop (renders only while the section is on screen and moving)
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; VW = w; VH = h; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); fitBig(); dirty = true; };
  const progress = () => { if (reduce) return 0; const r = sec.getBoundingClientRect(), span = r.height - innerHeight; return span > 0 ? clamp01(-r.top / span) : 1; };
  sec.classList.add('as-ready');
  let cur = progress(), dirty = true, live = false, raf = 0, last = 0, stepped = !!RENDER, prevNow = 0;
  const slow = [];
  const frame = now => {
    raf = 0; const tgt = progress(), diff = tgt - cur;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60; last = now;
    cur = Math.abs(diff) < 0.0004 ? tgt : cur + diff * (1 - Math.exp(-dt * 9));
    if (dirty || diff !== 0) {
      const t0 = performance.now(); pose(cur); draw(); dirty = false;
      // if frames are slow on this device, step down once: lower resolution and no shadows (looks nearly the same, runs much lighter)
      if (!stepped) { slow.push(now - (prevNow || now)); prevNow = now; if (slow.length > 40) slow.shift();
        if (slow.length >= 40) { const m = slow.slice().sort((a, b) => a - b)[20]; if (m > 30) { stepped = true; dprCap = 1; renderer.setPixelRatio(1); key.castShadow = false; size(); } } }
    }
    if (live && Math.abs(tgt - cur) > 0) raf = requestAnimationFrame(frame); else { last = 0; prevNow = 0; }
  };
  function kick() { if (live && !raf) raf = requestAnimationFrame(frame); }
  new IntersectionObserver(es => { live = es[0].isIntersecting; if (live) { dirty = true; kick(); } }, { rootMargin: '100px' }).observe(sec);
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { size(); kick(); });
  new ResizeObserver(() => { size(); kick(); }).observe(stage);
  if (document.fonts) document.fonts.ready.then(() => { fitBig(); });
  size(); pose(cur); draw();
  window.__xnStory = { pose: S => { cur = S; pose(S); draw(); }, q: () => ({ dpr: renderer.getPixelRatio(), shadows: key.castShadow, stepped }), labels: () => lastLabels };   // for the page's own tests
}

function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function ease(t) { return 1 - Math.pow(1 - t, 3); }
function easeIO(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function lerp(a, b, t) { return a + (b - a) * t; }
function frac(v) { return v - Math.floor(v); }
