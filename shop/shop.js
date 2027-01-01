// The shop floor, in metres. Every station has one function of its own time, so the fly-through and the live shop use the same motion.
import { THREE, Kit, kit, C, clamp, ease, seg, lin, mix, v3, Person, T, NEST, flatGeo, bentGeo, skeletonGeo, channel, cutPath, kerfMat, steelMat, Sparks, Smoke } from './kit.js';

import { buildYard } from './yard.js';

export function buildShop(scene, tex, small) {
  const PI = Math.PI, add = o => (scene.add(o), o), grp = (...c) => { const g = new THREE.Group(); g.add(...c); return add(g); };
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; return e; };
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), ONE = v3(1, 1, 1);
  const put = (im, i, x, y, z, rx = 0, ry = 0, rz = 0) => im.setMatrixAt(i, M4.compose(v3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), ONE));
  const inst = (geo, n, mat = steelMat) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return add(m); };

  // ---------- floor: one painted texture with slab joints, walkways, bays and their names
  const FW = 42, FD = 21, FX = 0, FZ = -1, px = small ? 48 : 96, cv = document.createElement('canvas'); cv.width = FW * px; cv.height = FD * px;
  { const g = cv.getContext('2d'), X = x => (x - FX + FW / 2) * px, Z = z => (z - FZ + FD / 2) * px;
    g.fillStyle = '#7f8998'; g.fillRect(0, 0, cv.width, cv.height);
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 0; i++) { const r = (.3 + rnd() * 2.2) * px, x = rnd() * cv.width, y = rnd() * cv.height, gr = g.createRadialGradient(x, y, 0, x, y, r); const a = rnd() > .5 ? '255,255,255' : '60,72,92'; gr.addColorStop(0, `rgba(${a},.045)`); gr.addColorStop(1, `rgba(${a},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(30,42,64,.08)'; g.fillRect(rnd() * cv.width, rnd() * cv.height, 1 + rnd() * 2, 1 + rnd() * 2); }
    g.strokeStyle = 'rgba(40,52,74,.28)'; g.lineWidth = px * .025; for (let x = -21; x <= 21; x += 5.25) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), cv.height); g.stroke(); } for (const z of [-6.2, -1.2, 4.2]) { g.beginPath(); g.moveTo(0, Z(z)); g.lineTo(cv.width, Z(z)); g.stroke(); }
    g.fillStyle = '#23457f'; g.fillRect(X(-21), Z(-3.1), 42 * px, 2.9 * px); g.fillStyle = 'rgba(255,255,255,.92)'; for (const z of [-3.1, -.28]) g.fillRect(X(-21), Z(z), 42 * px, .09 * px);
    const bay = (x0, z0, x1, z1, name, tx, tz) => { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = px * .07; g.strokeRect(X(x0), Z(z0), (x1 - x0) * px, (z1 - z0) * px); g.fillStyle = 'rgba(255,255,255,.88)'; g.font = `700 ${px * .62}px Archivo, Arial, sans-serif`; g.textBaseline = 'alphabetic'; g.fillText(name, X(tx ?? x0 + .25), Z(tz ?? z1 - .25)); };
    bay(-10.3, -11.2, -3.4, -3.5, 'Steel store'); bay(-3.1, -11.2, 5.9, -3.5, 'Laser 1'); bay(6.2, -11.2, 15.25, -3.5, 'Laser 2'); bay(15.5, -11.2, 20.6, -3.5, 'Steel store 2');
    bay(9.9, .3, 20.6, 8.9, 'Deburr and check'); bay(2.3, .3, 9.6, 8.9, 'Bending'); bay(-4.3, .3, 2, 8.9, 'Pack'); bay(-11.9, .3, -4.6, 8.9, 'Welding'); bay(-20.8, .3, -12.2, 8.9, 'Dispatch');
    // soft contact shade under the machines, so nothing floats
    const shade = (x, z, w, d) => { g.save(); g.filter = `blur(${px * .22}px)`; g.fillStyle = 'rgba(14,22,40,.5)'; g.fillRect(X(x - w / 2), Z(z - d / 2), w * px, d * px); g.restore(); };
    [[2.6, -7.2, 3.9, 2.7], [-1.2, -7.2, 3.1, 1.6], [9.6, -7.2, 3.9, 2.7], [13.4, -7.2, 3.1, 1.6], [-6.8, -9.9, 3.5, 1.7], [-6.8, -6.6, 3.1, 1.6], [17.4, -9.9, 3.5, 1.7], [17.4, -6.4, 3.1, 1.6], [5.5, 3.3, 3.9, 1.7], [15.4, 2.9, 1.5, 1.4], [12.4, 3.7, 1.5, .9], [-7.6, 3.9, 1.6, 1], [-16, 3.2, 1.3, 1.1], [-.9, 3.7, 1.3, 1.1], [1, 3.6, 1, .8]].forEach(a => shade(...a));
  }
  const ft = new THREE.CanvasTexture(cv); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 8;
  const floor = mesh(new THREE.PlaneGeometry(FW, FD), new THREE.MeshStandardMaterial({ map: ft, roughness: .3, metalness: 0, envMapIntensity: .8 }), FX, 0, FZ); floor.rotation.x = -PI / 2; floor.castShadow = false; add(floor);

  // ---------- the ground the site stands on, paler near the building, with a few trees along the road
  { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), r = g.createRadialGradient(256, 256, 60, 256, 256, 256); r.addColorStop(0, '#2a4170'); r.addColorStop(.45, '#182b52'); r.addColorStop(1, '#0a1730'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(190, 150), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.rotation.x = -PI / 2; m.position.set(-7.5, -.62, -1); scene.add(m);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(66, 30), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.filter = 'blur(9px)'; g.fillStyle = 'rgba(3,8,22,.85)'; g.fillRect(16, 16, 224, 96); return new THREE.CanvasTexture(c); })() })); sh.rotation.x = -PI / 2; sh.position.set(-7, -.6, -.2); scene.add(sh);
    add(kit(k => { k.box(58.6, .36, 21.9, -7.8, -.45, -1, 0x1f2c47, 'matte', .08); const tree = (x, z, s) => { k.cyl(.09 * s, 1.5 * s, x, .1 + .55 * s, z, 0x6b4c35, 'matte', 0, 0, .13 * s); for (let i = 0; i < 7; i++) { const a = i * 2.4, g = new THREE.IcosahedronGeometry((.62 - i * .035) * s, 2); k.add(g, [0x2f6b4a, 0x3a7d58, 0x275c40][i % 3], 'matte', x + Math.cos(a) * .42 * s, (1.5 + (i % 4) * .34) * s, z + Math.sin(a) * .42 * s); } }; [[-36.1, 2.6, 1.15], [-36.2, 6.2, .95], [-27.2, -10.3, 1.2], [-24.1, -10.6, 1], [-22.3, -8.4, .8]].forEach(t => tree(...t)); for (let i = 0; i < 9; i++) k.add(new THREE.IcosahedronGeometry(.42, 1), i % 2 ? 0x2f6b4a : 0x3a7d58, 'matte', -28.3 + i * .78, .2, -11); })); }

  // ---------- building
  add(kit(k => {
    k.box(42.6, .3, 21.6, 0, -.16, -1, 0x3c475a, 'matte'); 
    const W = 0xb9c3d1;
    k.box(42, 5.2, .18, 0, 2.6, -11.6, W, 'matte'); for (let x = -20.75; x < 21; x += .5) k.box(.07, 5.2, .05, x, 2.6, -11.5, 0xa8b3c3, 'matte');
    for (let x = -18.4; x < 20; x += 5.25) k.box(4.2, .9, .06, x, 4.25, -11.46, 0xd6e8ff, 'lit');
    k.box(.18, 5.2, 11.2, -21.1, 2.6, -6, W, 'matte'); k.box(.18, 5.2, 2.6, -21.1, 2.6, 8.1, W, 'matte'); k.box(.18, 1.4, 7, -21.1, 4.5, 3.2, W, 'matte');
    for (let z = -11.3; z < .4; z += .5) k.box(.05, 5.2, .07, -21, 2.6, z, 0xa8b3c3, 'matte');
    k.box(.3, .42, 6.9, -20.95, 3.95, 3.2, C.navy, 'paint', .05); [-.25, 6.65].forEach(z => k.box(.26, 3.9, .2, -20.98, 1.95, z, C.navy));
    k.box(.18, 1.1, 21, 21.1, .55, -1, W, 'matte'); k.box(.24, .1, 21, 21.1, 1.12, -1, C.navy);
    for (let x = -21; x <= 21; x += 7) { k.box(.28, 5.3, .28, x, 2.65, -11.3, C.navy); k.box(.34, .05, .34, x, .03, -11.3, C.dark); }
    k.box(42.4, .22, .3, 0, 5.28, -11.55, C.navy); k.box(.3, .22, 21, -21.1, 5.28, -1, C.navy);
    // crane runway over the store and laser 1
    [-10.95, -4].forEach(z => k.box(14, .26, .2, -3.2, 4.35, z, C.navy)); [-10.1, 3.7].forEach(x => { k.box(.2, 4.3, .2, x, 2.15, -4, C.navy); k.box(.2, 4.3, .2, x, 2.15, -10.95, C.navy); });
    // services along the back wall
    k.cyl(.17, 26, 7, 4.95, -11.1, 0xb9c2ce, 'metal', 0, PI / 2); [2.6, 9.6].forEach(x => k.cyl(.13, 3.4, x - 1.2, 3.3, -11.1, 0xb9c2ce, 'metal'));
    [[-4.9, -.1], [5.9, -.1], [13, -.1]].forEach(([x, z]) => { k.cyl(.07, 1, x, .5, z, C.blue); k.cyl(.072, .1, x, .78, z, 0xffffff); });
  }));
  { const s = mesh(new THREE.PlaneGeometry(7.2, 1.1), new THREE.MeshBasicMaterial({ map: tex.word, transparent: true }), 13.4, 2.95, -11.46), m = mesh(new THREE.PlaneGeometry(1.85, 1.3), new THREE.MeshBasicMaterial({ map: tex.mark, transparent: true }), 8.7, 2.98, -11.46); s.castShadow = m.castShadow = false; grp(s, m); }

  add(kit(k => {
    const ext = (x, z, ry = 0) => k.at(x, 0, z, ry, () => { k.box(.34, .5, .02, 0, 1.55, 0, 0xffffff); k.box(.3, .2, .022, 0, 1.66, 0, 0xc2272d); k.cyl(.07, .42, 0, .95, .09, 0xc2272d); k.cyl(.03, .08, 0, 1.2, .09, C.black, 'metal'); k.tube([[.03, 1.2, .1], [.12, 1.1, .12], [.1, .85, .12]], .012, C.black); });
    ext(-10.6, -11.35); ext(6.1, -11.35); ext(-20.9, -2, PI / 2);
    // tool cabinets, a tooling rack for the press brake, a skeleton scrap bin, gas and a cone
    const cab = (x, z, ry) => k.at(x, 0, z, ry, () => { k.box(1.1, .95, .55, 0, .5, 0, C.blue, 'paint', .03); for (let i = 0; i < 5; i++) { k.box(1, .15, .02, 0, .2 + i * .17, .28, 0x0a58c4, 'paint', .006); k.box(.5, .018, .02, 0, .25 + i * .17, .3, C.steel, 'metal'); } k.box(1.14, .04, .6, 0, 1, 0, C.dark, 'matte', .01); k.box(.34, .16, .2, -.25, 1.1, 0, C.navy, 'paint', .03); k.cyl(.04, .22, .25, 1.13, .05, 0x8892a0, 'metal', 0, .3); });
    cab(8.95, 1.2, 0); cab(-4.1, 7.9, PI / 2); cab(19.9, 7.2, -PI / 2);
    k.at(3, 0, 1.15, 0, () => { [-.6, .6].forEach(x => k.box(.06, 1.5, .5, x, .75, 0, C.navy)); for (let r = 0; r < 4; r++) { k.box(1.2, .03, .46, 0, .25 + r * .36, 0, C.grey, 'metal'); for (let i = 0; i < 6; i++) k.box(.15, .16, .03 + (i % 3) * .012, -.47 + i * .188, .35 + r * .36, .08, 0xa7b0bb, 'metal'); } });
    k.at(-2.3, 0, -10.3, 0, () => { k.box(1.9, .05, 1, 0, .12, 0, C.navy); [-.94, .94].forEach(x => k.box(.05, .8, 1, x, .5, 0, C.navy)); [-.5, .5].forEach(z => k.box(1.9, .7, .05, 0, .46, z, C.navy)); for (let i = 0; i < 14; i++) k.box(1.3 + (i % 4) * .14, .012, .05, (i % 3) * .1 - .1, .8 + (i % 5) * .04, -.35 + i * .052, 0x8e98a5, 'metal', 0, (i * 1.7) % .3 - .15, 0, (i % 5) * .05 - .1); });
    k.at(19.9, 0, -9.8, 0, () => { k.cyl(.62, 3.3, 0, 1.95, 0, 0xf2f5f8, 'paint', 0, 0, .62, 32); const d = new THREE.SphereGeometry(.62, 32, 12, 0, 6.3, 0, 1.57); k.add(d, 0xf2f5f8, 'paint', 0, 3.6, 0); k.cyl(.63, .22, 0, 2.5, 0, C.blue, 'paint', 0, 0, .63, 32); [0, 2.1, 4.2].forEach(a => k.cyl(.05, .4, Math.cos(a) * .45, .2, Math.sin(a) * .45, C.navy)); k.tube([[-.6, .6, 0], [-1.6, .5, .1], [-3, .5, -.6], [-6, .5, -1.2]], .03, 0xb87445, 'metal'); });
    k.cyl(.17, .5, 6.2, .28, 6.9, 0xe86a1c, 'matte', 0, 0, .03); k.box(.38, .03, .38, 6.2, .02, 6.9, 0xe86a1c, 'matte'); k.cyl(.115, .09, 6.2, .3, 6.9, 0xffffff, 'matte', 0, 0, .09);
  }));
  // ---------- forklift
  const wheel = (x, z, r) => kit(k => { k.cyl(r, .17, 0, 0, 0, C.black, 'matte', 0, PI / 2); k.cyl(r * .5, .18, 0, 0, 0, C.grey, 'metal', 0, PI / 2); k.box(.182, r * .7, .03, 0, 0, 0, C.mid, 'metal'); }), truck = grp(kit(k => {
    k.box(.98, .36, 1.5, 0, .42, -.15, C.blue, 'paint', .07); k.box(.96, .5, .5, 0, .82, -.72, C.navy, 'paint', .1); k.box(.9, .1, .55, 0, .64, .28, C.dark, 'matte', .03); k.box(.46, .1, .44, 0, .72, -.24, C.black, 'matte', .03); k.box(.46, .46, .09, 0, .98, -.46, C.black, 'matte', .04, 0, -.1);
    [-.42, .42].forEach(x => { k.box(.05, 1.15, .05, x, 1.5, -.62, C.navy, 'paint', .01, 0, .05); k.box(.05, 1.35, .05, x, 1.36, .5, C.navy, 'paint', .01, 0, -.13); k.box(.05, .05, 1.1, x, 2.06, -.09, C.navy, 'paint', .01); }); for (let i = 0; i < 6; i++) k.box(.84, .035, .05, 0, 2.07, -.55 + i * .19, C.navy);
    k.cyl(.02, .5, 0, .98, .36, C.dark, 'metal', -.45); const w = new THREE.TorusGeometry(.14, .016, 8, 24); k.add(w, C.black, 'matte', 0, 1.2, .25, -1.1); [-.25, .25].forEach(x => { k.box(.09, 2, .09, x, 1.1, .72, C.dark, 'metal'); k.cyl(.03, 1.3, x * .5, .85, .7, 0xdfe5ec, 'metal'); }); [.15, 2.08].forEach(y => k.box(.6, .08, .1, 0, y, .72, C.dark, 'metal'));
    k.cyl(.05, .1, .3, 2.14, -.4, 0xf2a51c, 'paint'); [-.4, .4].forEach(x => k.box(.1, .1, .04, x, .75, .6, 0xffffff, 'paint', .02));
  })), forks = kit(k => { k.box(.8, .5, .05, 0, .34, .8, C.dark, 'metal', .01); [-.24, .24].forEach(x => { k.box(.11, .5, .04, x, .3, .84, 0x454f5e, 'metal'); k.box(.11, .035, 1.05, x, .06, 1.34, 0x454f5e, 'metal', .01); }); }); truck.add(forks);
  const wheels = [[-.42, .36, .25], [.42, .36, .25], [-.4, -.62, .2], [.4, -.62, .2]].map(([x, z, r]) => { const w = wheel(x, z, r); w.position.set(x, r, z); w.userData.r = r; truck.add(w); return w; });
  const driver = new Person({ top: 0x24539c, skin: 1, hatColor: 0xffffff, vest: true, gloves: 0x39414f }); driver.setLegs(null, true); driver.hip = .78; driver.o.scale.setScalar(.96); truck.add(driver.o); driver.o.position.set(0, .02, -.24); driver.legs.flat().forEach(m => m.position.y += .26);

  // ---------- office
  const scr = (t, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); return m; };
  add(kit(k => {
    k.box(9.3, .03, 5.9, -15.9, .015, -8.5, 0x42536f, 'matte');
    const fr = C.navy, post = (x, z, h = 2.7) => k.box(.07, h, .07, x, h / 2, z, fr);
    [-20.5, -18.2, -16, -12.6, -11.2].forEach(x => post(x, -5.55)); [-7.4, -9.3, -11.3].forEach(z => post(-11.2, z));
    [[-20.5, -16], [-12.6, -11.2]].forEach(([a, b]) => { k.box(b - a, .06, .07, (a + b) / 2, 2.7, -5.55, fr); k.box(b - a, .35, .05, (a + b) / 2, .18, -5.55, fr); k.box(b - a, 2.3, .015, (a + b) / 2, 1.52, -5.55, 0, 'glass'); });
    k.box(3.5, .1, .09, -14.3, 2.7, -5.55, fr); k.box(.07, .06, 5.8, -11.2, 2.7, -8.45, fr); k.box(.05, .35, 5.8, -11.2, .18, -8.45, fr); k.box(.015, 2.3, 5.8, -11.2, 1.52, -8.45, 0, 'glass');
    const desk = (x, z, w = 2.3) => { k.box(w, .04, .85, x, .74, z, 0xdfe4ea, 'paint', .015); [-1, 1].forEach(s => { k.box(.05, .72, .7, x + s * (w / 2 - .08), .37, z, C.navy); }); k.box(w - .2, .3, .02, x, .55, z - .35, C.navy);
      k.box(.44, .016, .14, x - .1, .769, z + .24, C.dark, 'matte', .006); for (let r = 0; r < 4; r++) k.box(.4, .008, .024, x - .1, .779, z + .195 + r * .031, 0x3a4658, 'matte'); k.box(.06, .025, .1, x + .24, .772, z + .25, C.dark, 'matte', .012); };
    const mon = (x, z, w, h, ry) => k.at(x, 0, z, ry, () => { k.box(w + .03, h + .03, .035, 0, 1.2, 0, C.black, 'paint', .012); k.box(.06, .36, .04, 0, .94, -.04, C.grey, 'metal'); k.box(.3, .015, .2, 0, .768, -.02, C.grey, 'metal', .006); });
    desk(-15.3, -9.3, 2.7); mon(-14.95, -9.45, 1.06, .6, 0); mon(-16.08, -9.34, .96, .54, .3);
    desk(-18.9, -9.3, 2); mon(-18.9, -9.45, .96, .54, 0);
    k.cyl(.04, .1, -14.15, .81, -9.1, 0xffffff, 'paint'); k.box(.22, .05, .3, -16.45, .785, -9, 0xffffff, 'matte', 0, .2); k.box(.21, .01, .3, -16.45, .816, -9, 0xcfe0f8, 'matte', 0, .1);
    const chair = (x, z) => { k.box(.48, .07, .46, x, .47, z, C.dark, 'matte', .03); k.box(.44, .52, .06, x, .85, z + .25, C.dark, 'matte', .03, 0, .1); k.cyl(.03, .4, x, .25, z, C.grey, 'metal'); for (let i = 0; i < 5; i++) k.box(.3, .03, .04, x + Math.cos(i * 1.257) * .14, .07, z + Math.sin(i * 1.257) * .14, C.dark, 'paint', 0, -i * 1.257); };
    chair(-15.75, -8.42); chair(-18.9, -8.42);
    k.box(2.2, 1.9, .4, -12.6, .95, -11.2, 0xeef1f5, 'paint', .02); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) k.box(.1, .32, .28, -13.45 + i * .215, .28 + r * .45, -11, [C.navy, C.blue, 0xc8d2e0, 0x6f86ab][(i * 3 + r) % 4], 'matte');
    const plant = (x, z) => { k.cyl(.2, .4, x, .2, z, 0xf4f6f9, 'paint', 0, 0, .24); for (let i = 0; i < 14; i++) { const a = i * 2.4, g = new THREE.SphereGeometry(.16, 8, 6); g.scale(.5, 1.7, .2); k.add(g, i % 2 ? 0x2f6b4a : 0x3d8059, 'matte', x + Math.cos(a) * .17, .72 + (i % 5) * .11, z + Math.sin(a) * .17, .5 * Math.sin(a), -a, -.5 * Math.cos(a)); } };
    plant(-11.8, -6.2); plant(-20, -11); k.box(3.3, 1.9, .06, -16.9, 2.2, -11.42, C.black, 'paint', .02);
  }));
  const wall = scr(tex.jobs, 3.2, 1.8); wall.position.set(-16.9, 2.2, -11.38);
  const mainS = ['inbox', 'read', 'send'].map(n => { const m = scr(tex[n], 1.06, .6); m.position.set(-14.95, 1.2, -9.43); return m; });
  const side = scr(tex.summary, .96, .54); side.position.set(-16.08, 1.2, -9.34); side.rotation.y = .3; side.translateZ(.02); const jobs2 = scr(tex.nest, .96, .54); jobs2.position.set(-18.9, 1.2, -9.43); grp(wall, side, jobs2, ...mainS);
  const est = new Person({ top: 0xdfe6f0, hat: 'hair', hatColor: 0x2a1c14, skin: 1, glasses: false }); est.setLegs(null, true); est.place(-15.75, -8.42, PI); scene.add(est.o);
  const est2 = new Person({ top: 0x2c5fae, hat: 'hair', hatColor: 0x14100e, skin: 3 }); est2.setLegs(null, true); est2.place(-18.9, -8.42, PI); scene.add(est2.o); est2.pose([v3(-19.1, .8, -9.05), v3(-18.7, .8, -9.05)], v3(-18.9, 1.2, -9.45));
  const envMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .7 }), envLine = new THREE.MeshStandardMaterial({ color: C.blue, roughness: .6 });
  const mail = Array.from({ length: 4 }, (_, i) => { const g = grp(mesh(new THREE.BoxGeometry(.34, .22, .012), envMat)); const f = new THREE.Shape([[-.17, .11], [.17, .11], [0, -.02]].map(p => new THREE.Vector2(...p))); const m = mesh(new THREE.ExtrudeGeometry(f, { depth: .006, bevelEnabled: false }), i === 3 ? envLine : new THREE.MeshStandardMaterial({ color: 0xcfdcf0 }), 0, 0, .006); g.add(m); const b = m.clone(); b.rotation.y = PI; b.position.z = -.006; g.add(b); return g; });
  const inC = new THREE.CatmullRomCurve3([v3(-9, 4.2, 1), v3(-12.6, 2.7, -3.6), v3(-14.4, 1.9, -6.6), v3(-14.95, 1.22, -9.35)]), outC = new THREE.CatmullRomCurve3([v3(-14.95, 1.22, -9.3), v3(-14.5, 1.7, -7.6), v3(-13.4, 2.6, -4.6), v3(-9, 5.5, 3)]);
  // s: 0..13 s (email in, part read, approve, reply out)
  const office = s => {
    mail.forEach((g, i) => { const out = i === 3, k = out ? lin(s, 9.6, 12) : lin(s, .2 + i * .75, 3.1 + i * .75); g.visible = k > 0 && k < 1; if (!g.visible) return; const e = ease(k); (out ? outC : inC).getPoint(e, g.position); g.rotation.set(Math.sin(k * 5 + i) * .25, (out ? -1 : 1) * (1 - e) * .8 + Math.sin(k * 7) * .2, Math.sin(k * 6 + i) * .2); g.scale.setScalar(out ? mix(.5, 1, clamp(k * 5)) : mix(1, .35, clamp(k * 5 - 4))); });
    const n = s < 4.6 ? 0 : s < 7.4 ? 1 : 2; mainS.forEach((m, i) => m.visible = i === n);
    const tap = Math.sin(s * 9) * .012; est.lean = .06; est.pose([v3(-15.55, .8 + tap, -9.05), v3(-15.2 + Math.sin(s * 1.3) * .03, .8 - tap * .4, -9.02)], v3(mix(-15.2, -14.9, .5 + .5 * Math.sin(s)), 1.2, -9.45));
  };

  // ---------- steel store
  const SX = -6.8, SZ = -6.6, TX = -1.2, LZ = -7.2, MX = 2.6, BY = .88, STK = .52;
  add(kit(k => {
    const rack = (SX, more) => { for (const x of [SX - 1.7, SX + 1.7]) for (const z of [-10.7, -9.1]) k.box(.1, 3, .1, x, 1.5, z, C.navy);
    for (let l = 0; l < 4; l++) { const y = .45 + l * .72; [-10.7, -9.1].forEach(z => k.box(3.4, .1, .07, SX, y, z, C.blue)); for (const x of [SX - 1.1, SX, SX + 1.1]) k.box(.08, .07, 1.6, x, y + .08, -9.9, 0x8f6c45, 'matte'); for (let i = 0; i < (more ? 3 + (l * 5) % 7 : 9 - l * 2); i++) k.box(more && l % 2 ? 1.3 + (i % 3) * .25 : 3, .018, more && l % 2 ? 1 : 1.48, SX + (i % 3 - 1) * .012 - (more && l % 2 ? .7 : 0), y + .13 + i * .022, -9.9 + (i % 2) * .012, i % 2 ? 0xa4adb8 : 0xb9c1cb, 'metal'); } }; rack(SX); rack(17.4, true);
    [16.3, 17.4, 18.5].forEach(x => k.box(.1, .1, 1.6, x, .05, -6.4, 0x8f6c45, 'matte')); for (let i = 0; i < 11; i++) k.box(3, .024, 1.5, 17.4 + Math.sin(i * 5) * .01, .12 + i * .029, -6.4, i % 2 ? 0xc3cad3 : 0xd5dbe2, 'metal');
    [-7.9, -6.8, -5.7].forEach(x => k.box(.1, .1, 1.6, x, .05, SZ, 0x8f6c45, 'matte')); for (let i = 0; i < 17; i++) k.box(3, .019, 1.5, SX + Math.sin(i * 7) * .008, .12 + i * .0235, SZ + Math.cos(i * 5) * .006, i % 2 ? 0xa9b2bd : 0xbcc4ce, 'metal');
    for (let i = 0; i < 6; i++) k.box(.03, 1.5 - i * .1, .9, -4.25 + i * .06, .85 - i * .05, -10.5, 0xaab3be, 'metal', 0, 0, 0, -.08); k.box(.9, .1, 1.1, -4.1, .05, -10.5, C.navy);
  }));
  const bridge = grp(kit(k => { k.box(.24, .34, 7, 0, 4.66, -7.47, C.blue, 'paint', .03); k.box(.5, .2, .3, 0, 4.56, -10.95, C.navy); k.box(.5, .2, .3, 0, 4.56, -4, C.navy); }));
  const hoist = grp(kit(k => { k.box(.42, .28, .5, 0, 4.36, 0, C.white, 'paint', .05); k.cyl(.07, .5, 0, 4.24, 0, C.dark, 'metal', PI / 2); }));
  const rope = mesh(new THREE.CylinderGeometry(.012, .012, 1, 8), new THREE.MeshStandardMaterial({ color: 0x2a3342, metalness: .7, roughness: .4 })); scene.add(rope);
  const vac = grp(kit(k => { k.box(2.5, .09, .1, 0, .3, 0, C.blue, 'paint', .02); k.box(.34, .16, .22, 0, .42, 0, C.white, 'paint', .03); [-1.1, -.37, .37, 1.1].forEach(x => { k.box(.05, .05, 1.1, x, .24, 0, C.grey, 'metal'); [-.48, .48].forEach(z => { k.cyl(.014, .14, x, .15, z, C.grey, 'metal'); k.cyl(.075, .05, x, .035, z, C.black, 'matte', 0, 0, .035); }); }); }));

  // ---------- laser machines (the frame and gantry stay put; only the pallet moves)
  const laserBody = (k, dir) => {          // dir: +1 when the shuttle table is on the left
    const w = C.white;
    k.box(3.7, .5, 2.5, 0, .28, 0, 0x33415a, 'paint', .03);
    k.box(3.8, .92, .09, 0, .5, 1.27, w, 'paint', .03); k.box(3.8, .1, .1, 0, .2, 1.28, C.navy); k.box(3.8, .035, .1, 0, .8, 1.285, C.blue);
    k.box(3.8, 2.25, .12, 0, 1.13, -1.3, w, 'paint', .03); k.box(3.82, .22, .14, 0, 2.12, -1.3, C.navy, 'paint', .03);
    const fs = dir * 1.88; k.box(.1, 2.25, 2.6, fs, 1.13, 0, w, 'paint', .03); k.box(.1, .7, 2.6, -fs, .36, 0, w, 'paint', .03); k.box(.1, 1.1, .28, -fs, 1.25, 1.16, w, 'paint', .03); k.box(.1, 1.1, .28, -fs, 1.25, -1.16, w, 'paint', .03); k.box(.1, .5, 2.6, -fs, 2, 0, w, 'paint', .03);
    k.box(3.8, .12, .12, 0, 2.2, 1.27, w, 'paint', .03); [-1.86, -.62, .62, 1.86].forEach(x => k.box(.06, 1.2, .07, x, 1.55, 1.27, C.navy)); k.box(3.7, 1.16, .014, 0, 1.55, 1.28, 0, 'glass');
    [-.99, .99].forEach(z => k.box(3.55, .09, .12, 0, .99, z, 0x7d8896, 'metal')); k.box(3.3, .05, .04, 0, 2.1, -1.22, 0xeaf4ff, 'lit'); k.box(3.3, .04, .04, 0, 2.13, 1.2, 0xeaf4ff, 'lit');
    k.box(1.2, 1.9, .85, dir * .9, .95, -2.3, w, 'paint', .04); k.box(1.2, .2, .87, dir * .9, 1.75, -2.3, C.navy, 'paint', .03); k.box(.9, 1.5, .8, -dir * .5, .75, -2.3, 0xcfd6df, 'paint', .04); for (let i = 0; i < 9; i++) k.box(.74, .03, .02, -dir * .5, .4 + i * .1, -1.89, C.mid, 'matte');
    k.at(-dir * 1.35, 0, 1.95, -dir * .25, () => { k.box(.34, 1.02, .26, 0, .51, 0, C.navy, 'paint', .03); k.box(.66, .46, .07, 0, 1.3, .02, C.black, 'paint', .02, 0, -.15); k.box(.5, .04, .24, 0, 1.03, .13, 0x33415a, 'paint', .015); [0, 1, 2].forEach(i => k.cyl(.014, .02, -.16 + i * .07, 1.06, .15, [0xffffff, C.blue, C.grey][i], 'paint')); });
    k.cyl(.035, .3, dir * 1.7, 2.4, -1.25, 0x2fa36b, 'paint');
  };
  const table = k => { k.box(3.1, .1, .1, 0, .7, .72, C.navy); k.box(3.1, .1, .1, 0, .7, -.72, C.navy); [-1.45, 0, 1.45].forEach(x => { [-.72, .72].forEach(z => k.box(.1, .68, .1, x, .34, z, C.navy)); k.box(.08, .08, 1.4, x, .2, 0, C.navy); }); [-.78, .78].forEach(z => k.box(3.1, .04, .05, 0, .775, z, 0x8994a3, 'metal')); };
  add(kit(k => { k.at(MX, 0, LZ, 0, () => laserBody(k, 1)); k.at(TX, 0, LZ, 0, () => table(k)); k.at(9.6, 0, LZ, 0, () => laserBody(k, -1)); k.at(13.4, 0, LZ, 0, () => table(k)); }));
  const plate = (x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.55, .39), new THREE.MeshBasicMaterial({ map: tex.mark, transparent: true })); m.position.set(x, .5, z); scene.add(m); }; plate(MX + 1.4, LZ + 1.325); plate(8.2, LZ + 1.325);
  const pend = (x, ry, t) => { const m = scr(t, .6, .4); m.position.set(x, 1.3, LZ + 1.95 + .065); m.rotation.set(-.15, ry, 0, 'YXZ'); scene.add(m); }; pend(MX - 1.35, -.25, tex.op); pend(9.6 + 1.35, .25, tex.op);
  const pallet = () => kit(k => { [-.76, .76].forEach(z => k.box(3.14, .07, .06, 0, -.05, z, 0x707c8c, 'metal')); [-1.54, 1.54].forEach(x => k.box(.06, .07, 1.5, x, -.05, 0, 0x707c8c, 'metal')); for (let i = 0; i < 24; i++) k.box(.006, .075, 1.48, -1.48 + i * .1287, -.046, 0, 0x6b6660, 'metal'); });
  const gantry = () => { const g = grp(kit(k => { k.box(.34, .26, 2.16, 0, 1.36, 0, C.white, 'paint', .04); k.box(.345, .05, 2.1, 0, 1.33, 0, C.blue); [-.99, .99].forEach(z => k.box(.36, .36, .16, 0, 1.2, z, C.navy, 'paint', .03)); }));
    const h = kit(k => { k.box(.2, .36, .2, -.27, 1.34, 0, C.navy, 'paint', .03); k.cyl(.052, .3, -.27, 1.14, 0, 0xc9d0d9, 'metal'); k.cyl(.058, .035, -.27, 1.02, 0, C.blue); k.cyl(.02, .07, -.27, .965, 0, 0xc9d0d9, 'metal', 0, 0, .05); k.cyl(.007, .035, -.27, .913, 0, 0xb87445, 'metal', 0, 0, .018); k.tube([[-.27, 1.5, 0], [-.27, 1.72, .03], [-.1, 1.84, .1], [.1, 1.62, .2]], .018, C.black); });
    g.add(h); return [g, h]; };
  const [ga, ha] = gantry(), [gb, hb] = gantry(); gb.position.set(9.6, 0, LZ);
  // laser 1: pallet, whole sheet, the cuts, and the finished parts in their skeleton
  const pal = grp(pallet()), whole = mesh(new THREE.BoxGeometry(3, T, 1.5), steelMat), kerf = new THREE.Mesh(cutPath.geo, kerfMat), skel = mesh(skeletonGeo, steelMat); kerf.frustumCulled = false; scene.add(whole, kerf, skel);
  const cutParts = inst(flatGeo, 33); NEST.parts.forEach((p, i) => put(cutParts, i, p.x, 0, p.z, 0, p.r)); kerfMat.uniforms.hot.value = .22;
  // the nest, in the app's blue, before it becomes steel
  const nFill = new THREE.MeshBasicMaterial({ color: 0x1f6fe0, transparent: true, opacity: .8, toneMapped: false }), nEdge = new THREE.LineBasicMaterial({ color: 0xd6e8ff, transparent: true, toneMapped: false }), nestP = inst(flatGeo, 33, nFill); nestP.castShadow = false;
  const eg = new THREE.EdgesGeometry(flatGeo, 30), nLines = NEST.parts.map(() => { const l = new THREE.LineSegments(eg, nEdge); scene.add(l); return l; });
  const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3, .002, 1.5)), nEdge); scene.add(frame);
  // laser 2 works on another sheet all the time
  { const p = pallet(); p.position.set(9.6, BY, LZ); const s = mesh(new THREE.BoxGeometry(3, T, 1.5), steelMat, 9.6, BY + .002, LZ), p2 = pallet(); p2.position.set(13.4, BY, LZ); const s2 = mesh(skeletonGeo, steelMat, 13.4, BY + .002, LZ); const ip = inst(flatGeo, 33); NEST.parts.forEach((a, i) => put(ip, i, a.x + 13.4, BY + .002, a.z + LZ, 0, a.r)); grp(p, s, p2, s2); }
  const spA = new Sparks(small ? 60 : 150), spB = new Sparks(50), spW = new Sparks(small ? 60 : 160, [1, .86, .62]), smA = new Smoke(small ? 6 : 12, .3), smW = new Smoke(small ? 8 : 16, .34); scene.add(spA.o, spB.o, spW.o, smA.o, smW.o);
  const lampA = new THREE.PointLight(0xffc99a, 0, 1.3, 1.8), lampW = new THREE.PointLight(0x9fc8ff, 0, 7, 1.5); scene.add(lampA, lampW);
  const opA = new Person({ top: 0x24539c, skin: 0, hatColor: C.navy, vest: true, gloves: 0x39414f }).place(MX - 1.75, LZ + 2.75, PI - .2); scene.add(opA.o);
  const opB = new Person({ top: 0x24539c, skin: 2, hatColor: C.blue, gloves: 0x39414f }).place(14.6, LZ + 1.5, PI + .3); scene.add(opB.o); opB.pose([v3(14.35, .93, LZ + .9), v3(14.95, .93, LZ + .9)], v3(14.4, .9, LZ + .4));
  const head = { on: false, p: v3(0, 0, 0) }, headB = { on: true, p: v3(0, 0, 0) };
  const unl = new Person({ top: 0x24539c, skin: 2, hatColor: C.navy, gloves: 0x39414f }); scene.add(unl.o);
  const wood = grp(kit(k => { [-.42, 0, .42].forEach(z => k.box(1.2, .09, .1, 0, .05, z, 0x8f6c45, 'matte')); for (let i = 0; i < 7; i++) k.box(.13, .022, 1.05, -.53 + i * .177, .107, 0, 0xb08a5e, 'matte'); }));
  const UX = -3.35, UZ = -4.95, RUN = [[0, UX, -1.95, PI], [26.6, UX, -1.95, PI], [27.9, UX, UZ + 1.3, PI], [28.5, UX, UZ + 1.3, PI], [29.5, UX, -2, PI], [30.4, UX + .5, -1.95, PI / 2], [34.2, 18, -1.95, PI / 2], [35, 18.9, -1.5, 0], [35.9, 18.9, .15, 0], [36.4, 18.9, .15, 0], [37.2, 18.9, -1.7, 0], [38, 18.2, -1.95, -PI / 2], [41.4, UX + .6, -1.95, -PI / 2], [42, UX, -1.95, -PI]];
  const rest = (i, out) => out.set((i % 2 ? .24 : -.24), .12 + Math.floor(i / 2) * .0046, (Math.floor(i / 2) % 2 ? .001 : 0));
  const load = s => {                      // 22..42 s: blanks off the table, on to a pallet, and away
    let a = RUN[0], b = RUN[1]; for (let i = 0; i < RUN.length - 1; i++) if (s >= RUN[i][0]) { a = RUN[i]; b = RUN[i + 1]; } const k = ease(lin(s, a[0], b[0])), x = mix(a[1], b[1], k), z = mix(a[2], b[2], k), ry = mix(a[3], b[3], k); const px = truck.position.x, pz = truck.position.z; truck.position.set(x, 0, z); truck.rotation.y = ry;
    const d = (x - px) * Math.sin(ry) + (z - pz) * Math.cos(ry); wheels.forEach(w => w.rotation.x += clamp(d, -1, 1) / w.userData.r);
    const up = seg(s, 28, 28.6) * (1 - seg(s, 35.9, 36.4)), held = s > 28 && s < 36.2; forks.position.y = up * .22; if (held) { wood.position.set(x + Math.sin(ry) * 1.3, up * .22, z + Math.cos(ry) * 1.3); wood.rotation.y = ry - PI; } else { const end = s >= 36.2; wood.position.set(end ? 18.9 : UX, 0, end ? 1.45 : UZ); wood.rotation.y = end ? -PI : 0; }
    const c = Math.cos(wood.rotation.y), sn = Math.sin(wood.rotation.y), tx = mix(MX, TX, seg(s, 22.1, 23.4)); let act = null;
    NEST.order.forEach((id, i) => { const p = NEST.parts[id], t0 = 23.5 + i * .125, k = seg(s, t0, t0 + .62); rest(i, hit); const wx = wood.position.x + hit.x * c + hit.z * sn, wz = wood.position.z - hit.x * sn + hit.z * c, wy = wood.position.y + hit.y, arc = Math.sin(k * PI) * .42; put(cutParts, id, mix(tx + p.x, wx, k), mix(BY + .002, wy, k) + arc, mix(LZ + p.z, wz, k), Math.sin(k * PI) * .25, mix(p.r, PI / 2 + wood.rotation.y, k)); if (k > .02 && k < .6 && !act) act = [mix(tx + p.x, wx, k), mix(BY, wy, k) + arc, mix(LZ + p.z, wz, k)]; }); cutParts.instanceMatrix.needsUpdate = true;
    const busy = s > 23.3 && s < 28, sw = Math.sin(s * 3.2) * .5 + .5; unl.place(-2.55, -5.72, busy ? mix(PI, PI + 1.25, sw) : PI + .7); unl.lean = busy ? .22 : .04; unl.pose(busy ? [v3(mix(-2.5, -3.1, sw), mix(.98, .75, sw), mix(-6.3, -5.35, sw)), v3(mix(-2.1, -2.9, sw), mix(.98, .75, sw), mix(-6.25, -5.15, sw))] : [null, null], act ? v3(...act) : v3(TX - 1, .8, LZ + .5));
    driver.o.updateWorldMatrix(true, false); driver.pose([truck.localToWorld(v3(.11, 1.22, .22)), truck.localToWorld(v3(-.11, 1.22, .22))], truck.localToWorld(v3(0, .9, 3)));
  }; const hit = v3(0, 0, 0);
  // s: 0..23.5 s (pick 0-4, nest 4-10, the sheet lands 10-12.6, pallet in 12.6-14, cut 14-22, pallet out 22-23.5)
  const CELL = 42, cell = s => { load(s);
    const down = seg(s, 0, 1.3), up = seg(s, 1.7, 3.3), go = seg(s, 9.6, 11.2), land = seg(s, 11.1, 12.3), off = seg(s, 12.5, 13.6), back = seg(s, 13.6, 16);
    const lx = mix(SX, TX, go) + (SX - TX) * back, lz = mix(SZ, LZ, go) + (SZ - LZ) * back; let ly = mix(2.6, STK + .02, down); if (s > 1.7) ly = mix(STK + .02, 2.2, up); if (s > 11.1) ly = mix(2.2, BY + .004, land); if (s > 12.5) ly = mix(BY + .004, 2.6, off);
    bridge.position.x = hoist.position.x = vac.position.x = rope.position.x = lx; hoist.position.z = vac.position.z = rope.position.z = lz; vac.position.y = ly + .004; const r0 = ly + .48; rope.scale.y = 4.25 - r0; rope.position.y = (4.25 + r0) / 2;
    const inn = seg(s, 12.7, 14), out = seg(s, 22.1, 23.4), px = mix(TX, MX, inn - out), cutting = s >= 14 && s < 22, done = s >= 22;
    pal.position.set(px, BY - .004, LZ);
    const held = s < 12.5; whole.visible = s > 1.3 && !done; whole.position.set(held ? lx : px, held ? (s < 1.5 ? STK : ly) : BY + .002, held ? lz : LZ);
    skel.visible = cutParts.visible = done; skel.position.set(px, BY + .002, LZ);
    const ck = lin(s, 14, 22), tc = cutPath.total * (ck < .35 ? ck * .1 : mix(.035, 1, Math.pow((ck - .35) / .65, 1.5)));       // the first part at a pace you can follow, then faster
    kerf.visible = cutting; kerf.position.set(px, BY + .0045, LZ); kerfMat.uniforms.now.value = tc; kerfMat.uniforms.hot.value = mix(.25, 5, seg(ck, .3, .8));
    let [hx, hz, on] = cutting ? cutPath.head(tc) : [-1.35, .6, 0]; if (!cutting) { const k = s < 14 ? 1 - seg(s, 13.4, 14) : seg(s, 22, 22.6); const st = cutPath.head(s < 14 ? 0 : cutPath.total); hx = mix(st[0], 1.3, k); hz = mix(st[1], -.7, k); }
    ga.position.set(MX + hx + .27, 0, LZ); ha.position.z = hz; head.on = cutting; head.p.set(MX + hx, BY + .012, LZ + hz);
    // nest
    const nk = s > 4 && s < 13.2, op = Math.min(seg(s, 4, 4.5), 1 - seg(s, 12.3, 13.2)); nestP.visible = frame.visible = nk; nLines.forEach(l => l.visible = nk); nFill.opacity = .86 * op * mix(1, .45, land); nEdge.opacity = op;
    if (nk) { const hy = mix(1.22, BY + .01, land); frame.position.set(TX, hy, LZ); NEST.order.forEach((id, i) => { const p = NEST.parts[id], k = seg(s, 4.5 + i * .115, 5.6 + i * .115), sx = Math.sin(i * 2.4), x = mix(TX + sx * 2.2, TX + p.x, k), y = mix(2.1 + (i % 7) * .13, hy, k) + Math.sin(k * PI) * .12, z = mix(LZ - 1.5 + Math.cos(i * 1.7) * .5, LZ + p.z, k), ry = mix(sx * 2, p.r, k), rx = (1 - k) * .7; const vis = k > .001; put(nestP, id, x, vis ? y : -9, z, rx, ry, 0); const l = nLines[id]; l.position.set(x, vis ? y : -9, z); l.rotation.set(rx, ry, 0); }); nestP.instanceMatrix.needsUpdate = true; }
    const pr = s > 13.4 && s < 14.2; opA.pose([v3(MX - 1.55, pr ? 1.06 : 1.05, LZ + 2.13), v3(MX - 1.2 + (pr ? -.05 : 0), pr ? 1.07 : 1.1, LZ + 2.14)], s < 13 ? v3(TX, 1.4, LZ) : v3(MX - .2, 1, LZ));
  };

  // ---------- deburring and the cut check
  const trolley = (k, x, z) => { k.box(1, .04, .66, x, .68, z, C.grey, 'metal', .01); k.box(1, .04, .66, x, .25, z, C.navy, 'paint', .01); [-.46, .46].forEach(a => [-.29, .29].forEach(b => { k.box(.04, .62, .04, x + a, .38, z + b, C.navy); k.cyl(.055, .04, x + a, .055, z + b, C.black, 'matte', PI / 2); })); k.box(.03, .03, .62, x + .5, 1, z, C.blue); [-.29, .29].forEach(b => k.box(.03, .36, .03, x + .5, .84, z + b, C.blue)); };
  const bench = (k, x, z, w, d, top = 0xd9dfe7, h = .9) => { k.box(w, .06, d, x, h - .03, z, top, 'paint', .012); [-1, 1].forEach(a => [-1, 1].forEach(b => k.box(.06, h - .06, .06, x + a * (w / 2 - .06), (h - .06) / 2, z + b * (d / 2 - .06), C.navy))); k.box(w - .1, .04, d - .1, x, .25, z, C.navy); };
  add(kit(k => {
    k.box(1.4, .8, 1.3, 15.4, .42, 2.9, C.white, 'paint', .04); k.box(1.4, .85, 1.3, 15.4, 1.5, 2.9, C.white, 'paint', .05); k.box(1.42, .14, 1.32, 15.4, 1.84, 2.9, C.navy, 'paint', .03); k.box(.1, .25, 1.3, 14.78, .98, 2.9, C.white); k.box(1.42, .04, .02, 15.4, 1.2, 3.56, C.blue);
    k.box(.34, .3, .03, 15.75, 1.5, 3.56, C.black, 'paint', .01); k.box(.28, .2, .01, 15.75, 1.52, 3.58, 0x2f6fd6, 'lit'); [0, 1, 2].forEach(i => k.cyl(.022, .03, 15.15 + i * .1, 1.5, 3.56, [C.blue, 0xffffff, C.black][i], 'paint', PI / 2));
    k.box(5, .07, .62, 15.5, .84, 2.9, 0x232c3b, 'matte', .02); [13.2, 17.8].forEach(x => { [-.25, .25].forEach(z => k.box(.06, .8, .06, x, .4, 2.9 + z, C.navy)); }); [-.33, .33].forEach(z => k.box(5, .1, .03, 15.5, .85, 2.9 + z, C.grey, 'metal')); k.cyl(.16, 2.4, 15.4, 3, 2.5, 0xb9c2ce, 'metal'); k.cyl(.36, 1.3, 16.9, .85, 1.1, C.navy); k.tube([[15.4, 4.1, 2.5], [15.9, 4.3, 1.8], [16.9, 3, 1.1], [16.9, 1.5, 1.1]], .11, 0x6f7c8d);
    bench(k, 12, 3.8, 1.4, .85, 0xeef2f6); k.box(.05, .5, .05, 11.45, 1.15, 3.5, C.navy); k.box(.42, .05, .1, 11.62, 1.42, 3.5, C.white, 'paint', .015); k.box(.36, .01, .07, 11.62, 1.39, 3.5, 0xffffff, 'lit'); k.box(.3, .2, .015, 12.52, 1, 3.55, C.black, 'paint', .008, 0, -.35);
    trolley(k, 10.55, 3.6); bench(k, 18.3, 5.6, 1.6, .8, 0xb9905f); k.cyl(.12, .1, 18, 1.06, 5.5, C.mid, 'metal', 0, PI / 2); k.box(.3, .16, .2, 18.25, .98, 5.5, C.blue, 'paint', .04); k.box(.3, .22, .3, 18.8, 1.01, 5.6, C.navy, 'paint', .03);
  }));
  const tab1 = scr(tex.partT, .27, .17); tab1.position.set(12.52, 1.002, 3.562); tab1.rotation.x = -.35; scene.add(tab1);
  const qcMan = new Person({ top: 0xe8ecf1, skin: 3, hatColor: C.blue }).place(12, 4.62, PI); scene.add(qcMan.o);
  const grinder = new Person({ top: 0x24539c, skin: 1, hatColor: C.navy }).place(18.3, 6.4, PI); scene.add(grinder.o);
  const belt = inst(flatGeo, 4), stackQ = inst(flatGeo, 34), hand = mesh(flatGeo, steelMat); scene.add(hand);
  const calip = grp(kit(k => { k.box(.2, .012, .018, 0, 0, 0, C.steel, 'metal'); k.box(.014, .012, .07, -.09, 0, -.03, C.steel, 'metal'); k.box(.014, .012, .07, -.02, 0, -.03, C.steel, 'metal'); k.box(.06, .02, .035, .01, .004, 0, C.navy, 'paint', .005); }));
  const qc = s => {                       // 4 s a part
    const c = s % 4, n = Math.floor(s / 4);
    for (let i = 0; i < 4; i++) { const x = 18 - ((s / 4 + i) % 4) * 1.18; put(belt, i, x, .885, 2.9, 0, PI / 2); } belt.instanceMatrix.needsUpdate = true;
    const a = seg(c, 0, .9), b = seg(c, 2.9, 3.7); hand.position.set(mix(mix(13.28, 12, a), 10.55 + .24, b), .91 + Math.sin(a * PI) * .1 + Math.sin(b * PI) * .22 - b * .1, mix(mix(2.9, 3.9, a), 3.6, b)); hand.rotation.y = mix(PI / 2, 0, a) + b * PI / 2;
    const cnt = Math.min(34, 14 + n * 2); stackQ.count = cnt; for (let i = 0; i < cnt; i++) put(stackQ, i, 10.55 + (i % 2 ? .24 : -.24), .705 + Math.floor(i / 2) * .0046, 3.6, 0, PI / 2); stackQ.instanceMatrix.needsUpdate = true;
    const m = seg(c, .9, 1.3) * (1 - seg(c, 2.6, 2.9)), sl = Math.sin(clamp((c - 1.3) / 1.3) * PI) * .07; calip.position.set(mix(12.45, 12.2 - sl, m), mix(.915, .935, m), mix(4, 4.02, m)); calip.rotation.y = mix(.7, 0, m);
    const hp = hand.position; qcMan.lean = .18; qcMan.pose([v3(hp.x - .2, hp.y + .03, hp.z + .1), m > .1 ? calip.position.clone().add(v3(.05, .03, .02)) : v3(hp.x + .2, hp.y + .03, hp.z + .1)], hp); grinder.lean = .15; grinder.pose([v3(18.05 + Math.sin(s * 5) * .03, .98, 5.75), v3(18.4, .98, 5.78)], v3(18.2, .95, 5.5));
  };

  // ---------- press brake: one part at a time, bend 2 at back gauge 220, then bend 1 at 60
  const PX = 5.5, DZ = 3.8, DY = 1.0;
  add(kit(k => k.at(PX, 0, DZ, 0, () => {
    const w = C.white; k.box(3.1, .8, .16, 0, .46, -.02, w, 'paint', .02); k.box(3.1, .04, .17, 0, .7, -.015, C.blue); k.box(3.05, .07, .09, 0, .895, 0, C.mid, 'metal'); 
    k.box(3, .065, .028, 0, .962, .0265, C.steel, 'metal'); k.box(3, .065, .028, 0, .962, -.0265, C.steel, 'metal'); k.box(3, .045, .03, 0, .95, 0, C.dark, 'metal');
    [-1, 1].forEach(s => { k.box(.12, 2.75, .9, s * 1.66, 1.38, -.85, w, 'paint', .03); k.box(.12, .9, .75, s * 1.66, .45, -.1, w, 'paint', .03); k.box(.12, .95, .75, s * 1.66, 2.28, -.1, w, 'paint', .03); k.box(.125, .3, .76, s * 1.662, 2.5, -.1, C.navy, 'paint', .03); k.cyl(.1, .55, s * 1.2, 2.5, -.02, C.grey, 'metal'); });
    k.box(3.44, .34, 1, 0, 2.72, -.3, w, 'paint', .05); k.box(3.45, .1, 1.01, 0, 2.6, -.3, C.navy, 'paint', .02); k.box(3.2, 1.7, .05, 0, .9, -1.25, w); k.box(2.9, .05, .05, 0, .78, -.5, C.grey, 'metal');
    k.box(.05, .05, .75, 1.72, 2.15, .55, C.navy); k.box(.05, .65, .05, 1.72, 1.85, .9, C.navy); k.box(.72, .46, .06, 1.72, 1.5, .93, C.black, 'paint', .02, -.35);
    k.box(.34, .09, .24, .35, .05, 1.35, C.navy, 'paint', .03); k.box(.16, .03, .12, .35, .11, 1.38, C.blue, 'paint', .01); k.tube([[.35, .05, 1.22], [.7, .02, .8], [1.3, .02, .3], [1.6, .05, .1]], .012, C.black);
    trolley(k, 1.35, .95); k.at(-1.5, 0, 1, 0, () => { k.box(1.15, .12, .95, 0, .5, 0, 0xb08a5e, 'matte'); k.box(1.2, .42, 1, 0, .22, 0, C.navy, 'paint', .02); });
  })));
  const mscr = scr(tex.bend, .66, .4); mscr.position.set(PX + 1.72, 1.5, DZ + .93); mscr.rotation.y = -.35; mscr.translateZ(.035); scene.add(mscr);
  const brand = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .23), new THREE.MeshBasicMaterial({ map: tex.word, transparent: true })); brand.position.set(PX, 2.76, DZ + .202); scene.add(brand);
  const ram = grp(kit(k => { k.box(3.1, .72, .14, 0, .6, 0, 0xdde3ea, 'paint', .02); k.box(3.1, .04, .15, 0, .36, 0, C.blue); k.box(3, .07, .06, 0, .215, 0, C.mid, 'metal');
    const sh = new THREE.Shape([[-.013, .19], [.013, .19], [.013, .09], [.008, .05], [0, 0], [-.008, .05], [-.013, .09]].map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(sh, { depth: .48, bevelEnabled: false }); g.rotateY(PI / 2); g.translate(-.24, 0, 0); k.add(g, C.steel, 'metal'); [-.08, .08].forEach(x => k.box(.002, .1, .027, x, .14, 0, C.dark)); [-1.2, 1.2].forEach(x => k.cyl(.055, .8, x, 1.3, 0, 0xdfe5ec, 'metal')); })); ram.position.set(PX, 0, DZ);
  const gauge = grp(kit(k => { k.box(2.4, .04, .04, 0, DY - .03, -.07, C.grey, 'metal'); [-.16, .16].forEach(x => k.box(.04, .05, .07, x, DY + .01, -.035, C.navy, 'paint', .006)); })); gauge.position.set(PX, 0, DZ);
  const part = channel(); scene.add(part); const blanksB = inst(flatGeo, 30), bentB = inst(bentGeo, 24);
  const bender = new Person({ top: 0x24539c, skin: 0, hatColor: C.blue, vest: false, gloves: 0x39414f }); scene.add(bender.o);
  const bentAt = (im, i, ox, oy, oz) => put(im, i, ox + (i % 2 ? .24 : -.24), oy + .0605 + Math.floor(i / 10) * .0625, oz + (Math.floor((i % 10) / 2) - 2) * .17, PI, 0, 0);
  const brake = s => {                     // 11 s for one part
    const c = s % 11, H = .08, fetch = seg(c, 0, 1.3), d1 = seg(c, 1.7, 2.5), b1 = seg(c, 2.5, 3.9), u1 = seg(c, 4.1, 4.9), mv = seg(c, 4.9, 5.7), d2 = seg(c, 5.8, 6.6), b2 = seg(c, 6.6, 8), u2 = seg(c, 8.2, 8.9), away = seg(c, 8.9, 10.3), A = PI / 2;
    const second = c >= 4.9, th = second ? b2 * A : b1 * A, dip = .012 * Math.tan(th / 2), open = .2;
    gauge.position.z = DZ - mix(.22, .06, mv) - (b1 > 0 && !second || b2 > 0 && second ? .05 : 0);
    const yd = DY + T / 2; let rx = 0, y = yd, z;
    if (!second) { rx = u1 > 0 ? mix(th / 2, 0, u1) : th / 2; part.fold(th, 0); z = DZ; y = yd - dip + u1 * .004; part.rotation.set(rx, 0, 0); part.position.set(PX, y, z).sub(v3(0, 0, H).applyEuler(part.rotation)); if (u1 > 0) part.position.y += 0; }
    else { const r = -th / 2; part.fold(A, th); part.rotation.set(r * (1 - u2), 0, 0); part.position.set(PX, yd - (u2 ? 0 : dip), DZ).sub(v3(0, 0, -H).applyEuler(part.rotation)); part.position.z -= (1 - mv) * .16; }
    if (fetch < 1) { part.position.x += (1 - fetch) * 1.35; part.position.z += (1 - fetch) * 1.03; part.position.y += (1 - fetch) * -.25 + Math.sin(fetch * PI) * .12; }
    if (away > 0) { const k = away; part.position.x = mix(PX, PX - 1.5 - .24, k); part.position.y = mix(yd, .87, k) + Math.sin(k * PI) * .2; part.position.z = mix(part.position.z, DZ + 1 - .1, k); part.rotation.set(0, 0, k * PI); }
    const gap = second ? (d2 - u2) : (d1 - u1); ram.position.y = DY + T + mix(open, 0, clamp(gap)) - dip * (gap >= 1 ? 1 : 0);
    blanksB.count = 26; for (let i = 0; i < 26; i++) put(blanksB, i, PX + 1.35 + (i % 2 ? .24 : -.24), .705 + Math.floor(i / 2) * .0046, DZ + .95, 0, PI / 2); const nb = 14; bentB.count = nb; for (let i = 0; i < nb; i++) bentAt(bentB, i, PX - 1.5, .56, DZ + 1); blanksB.instanceMatrix.needsUpdate = bentB.instanceMatrix.needsUpdate = true;
    const sx = PX + (1 - fetch) * .8 - away * .85, pp = part.position, front = c < 4.9 ? .16 : c < 8.9 ? .2 : .05, lift = c < 4.9 ? Math.sin(th / 2) * .06 : Math.sin(th / 2) * .15 * (1 - u2);
    bender.place(sx, DZ + .86 + .0 * mv, PI - (1 - fetch) * .5 + away * .5); bender.lean = .1; bender.pose([v3(pp.x - .2, pp.y + lift, pp.z + front), v3(pp.x + .08, pp.y + lift, pp.z + front)], pp);
  };

  // ---------- bend check and packing: 60 channels, 12 a layer, 5 layers
  add(kit(k => { const px = -.9, pz = 3.7; [-.42, 0, .42].forEach(z => k.box(1.2, .09, .1, px, .05, pz + z, 0x8f6c45, 'matte')); for (let i = 0; i < 7; i++) k.box(.13, .022, 1.05, px - .53 + i * .177, .107, pz, 0xb08a5e, 'matte');
    bench(k, 1, 3.6, 1, .75, 0xeef2f6); k.box(.02, .16, .02, 1.36, .98, 3.5, C.steel, 'metal'); k.box(.3, .2, .015, .72, 1, 3.4, C.black, 'paint', .008, 0, -.4);
    k.at(-3, 0, 2, 0, () => { for (let y = 0; y < 3; y++) for (let x = 0; x < 2; x++) k.box(.56, .36, .5, x * .6, .2 + y * .38, 0, [0xc49b6c, 0xb88f60][(x + y) % 2], 'matte', .01); k.box(1.3, .06, .6, .3, .02, 0, 0x8f6c45, 'matte'); });
  }));
  const tab2 = scr(tex.partT, .27, .17); tab2.position.set(.72, 1.002, 3.412); tab2.rotation.x = -.4; scene.add(tab2);
  const packs = inst(bentGeo, 60), chk = mesh(bentGeo, steelMat), packer = new Person({ top: 0xe8ecf1, skin: 2, hatColor: C.navy, gloves: 0x39414f }); scene.add(chk, packer.o);
  const square = grp(kit(k => { k.box(.12, .014, .02, .05, .007, 0, C.steel, 'metal'); k.box(.014, .1, .02, 0, .05, 0, C.steel, 'metal'); }));
  const strap = new THREE.MeshStandardMaterial({ color: C.blue, roughness: .5 }), straps = grp(...[-.25, .25].flatMap(x => [mesh(new THREE.BoxGeometry(.025, .006, 1.02), strap, x, .437, 0), ...[-.508, .508].map(z => mesh(new THREE.BoxGeometry(.025, .32, .006), strap, x, .278, z))])); straps.position.set(-.9, 0, 3.7);
  const pkAt = (i, ox, oz) => [ox + (i % 2 ? .235 : -.235), .1215 + .0605 + Math.floor(i / 12) * .0625, oz + (Math.floor((i % 12) / 2) - 2.5) * .168];
  const pack = s => {                      // 6 s: check the angle, then the last ones onto the pallet
    const k = ease(lin(s, 2.4, 3.6)), full = s > 3.5, n = Math.min(60, 47 + Math.floor(lin(s, 0, 2.2) * 12) + (full ? 1 : 0)); packs.count = n; for (let i = 0; i < n; i++) put(packs, i, ...pkAt(i, -.9, 3.7), PI, 0, 0); packs.instanceMatrix.needsUpdate = true;
    const t = pkAt(59, -.9, 3.7); chk.visible = !full; chk.position.set(mix(1, t[0], k), mix(.903, t[1], k) + Math.sin(k * PI) * .35, mix(3.7, t[2], k)); chk.rotation.set(k * PI, 0, 0);
    const m = seg(s, .3, .9) * (1 - seg(s, 2, 2.4)); square.position.set(mix(1.3, 1.08, m), .906, mix(3.8, 3.785, m)); square.rotation.y = PI / 2 * m; straps.visible = s > 4.4; straps.scale.y = Math.max(.01, seg(s, 4.4, 5));
    const cp = chk.position; packer.place(mix(1, -.45, k), mix(4.5, 4.75, k), PI + k * .35); packer.lean = .12 + (full ? .18 * (1 - seg(s, 5, 5.6)) : k * .2); packer.pose(full ? [v3(-1.1, .5, 4.1), v3(-.65, .5, 4.1)] : [v3(cp.x - .2, cp.y + .06, cp.z + .08), m > .2 ? square.position.clone().add(v3(.04, .05, .02)) : v3(cp.x + .2, cp.y + .06, cp.z + .08)], full ? v3(-.9, .4, 3.7) : cp);
  };

  // ---------- welding
  const WX = -7.6, WZ = 3.9;
  add(kit(k => {
    k.box(1.5, .05, .95, WX, .86, WZ, C.mid, 'metal', .01); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) k.cyl(.012, .004, WX - .6 + i * .15, .887, WZ - .36 + j * .18, C.black, 'matte', 0, 0, .012, 8); [-.65, .65].forEach(x => [-.38, .38].forEach(z => k.box(.09, .84, .09, WX + x, .42, WZ + z, C.navy)));
    [-.29, .29].forEach(x => { k.box(.05, .09, .05, WX + x, .93, WZ - .02, C.navy, 'paint', .008); k.cyl(.012, .1, WX + x, 1.02, WZ - .02, C.steel, 'metal'); });
    k.box(.5, .75, .7, WX - 1.25, .5, WZ - .5, C.blue, 'paint', .04); k.box(.44, .18, .02, WX - 1.25, .72, WZ - .14, C.black, 'paint', .01); k.cyl(.12, 1.3, WX - 1.25, .8, WZ - 1.05, 0x3a6b58, 'paint'); k.cyl(.06, .12, WX - 1.25, 1.5, WZ - 1.05, C.steel, 'metal');
    const cur = (x, z, w, ry) => k.at(x, 0, z, ry, () => { k.box(w, 1.7, .012, 0, 1.15, 0, 0, 'curtain'); k.cyl(.022, w, 0, 2.02, 0, C.grey, 'metal', 0, PI / 2); [-w / 2, w / 2].forEach(a => k.cyl(.022, 2, a, 1, 0, C.grey, 'metal')); }); cur(WX, 1.5, 6.4, 0); cur(WX - 3.3, 2.9, 2.6, PI / 2); cur(WX + 1.9, 2.5, 1.9, PI / 2);
    k.box(1.3, .06, 1, WX - 2.7 + .2, .78, WZ + .6, C.mid, 'metal', .01); [-.5, .5].forEach(x => k.box(.08, .76, .08, WX - 2.5 + x, .38, WZ + .6, C.navy)); k.cyl(.22, .5, WX - 2.5, .25, WZ - .6, C.navy); k.box(.5, .06, .12, WX - 2.5, .85, WZ + .6, C.steel, 'metal');
  }));
  const wA = mesh(bentGeo, steelMat, WX, .888, WZ), wB = mesh(bentGeo, steelMat, WX, .888 + .121, WZ); wB.rotation.x = PI; scene.add(wA, wB);
  const seamMat = new THREE.ShaderMaterial({ uniforms: { now: { value: 0 }, heat: { value: 1 } }, vertexShader: 'varying float a;void main(){a=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float now;uniform float heat;varying float a;void main(){if(a>now)discard;float h=exp(-(now-a)*9.)*heat;gl_FragColor=vec4(mix(vec3(.16,.17,.2),vec3(1.,.5,.16),h),1.);\n#include <colorspace_fragment>\n}' });
  const seamG = new THREE.CylinderGeometry(.0042, .0042, .44, 8, 60); { const p = seamG.attributes.position, u = seamG.attributes.uv; for (let i = 0; i < p.count; i++) u.setX(i, 1 - (p.getY(i) / .44 + .5)); } seamG.rotateZ(PI / 2); const seam = new THREE.Mesh(seamG, seamMat); seam.position.set(WX, .9485, WZ + .0805); scene.add(seam);
  const torch = grp(kit(k => { k.cyl(.009, .07, 0, .035, 0, 0xb87445, 'metal'); k.cyl(.013, .09, 0, .11, .0, C.black, 'matte'); k.box(.028, .15, .032, 0, .2, .03, C.navy, 'paint', .01, 0, .6); }));
  const cableM = new THREE.MeshStandardMaterial({ color: C.black, roughness: .8 }); let cable = null;
  const welder = new Person({ top: 0x39465c, legs: 0x39465c, skin: 1, hat: 'mask', hatColor: 0x16233f, gloves: 0x8a6a45 }).place(WX + .05, WZ + .88, PI); scene.add(welder.o);
  // a small robot welder in the next bay
  const rob = [grp(kit(k => { k.cyl(.16, .2, 0, .1, 0, C.white); })), grp(kit(k => { k.box(.17, .75, .17, 0, .36, 0, C.white, 'paint', .06); k.cyl(.11, .24, 0, 0, 0, C.navy, 'paint', 0, PI / 2); })), grp(kit(k => { k.box(.13, .7, .13, 0, .34, 0, C.white, 'paint', .05); k.cyl(.09, .2, 0, 0, 0, C.navy, 'paint', 0, PI / 2); k.cyl(.012, .2, 0, .78, 0, 0xb87445, 'metal'); }))];
  const weld = s => {                      // 7 s a seam
    const c = s % 7, k = lin(c, 1, 5.6), on = c > 1 && c < 5.6, x = WX - .22 + .44 * k; seamMat.uniforms.now.value = on || c >= 5.6 ? k : 0; seamMat.uniforms.heat.value = 1 - seg(c, 5.6, 7) * .9;
    const tip = v3(x, .952, WZ + .086), up = 1 - seg(c, .4, 1) + seg(c, 5.7, 6.3); torch.position.copy(tip).add(v3(0, up * .1, up * .14)); torch.rotation.set(.9, 0, -.2); weldTip.copy(tip); weldOn = on;
    const h = torch.position.clone().add(v3(.03, .13, .17)); welder.lean = .22; welder.pose([v3(WX - .22, .93, WZ + .3), h], tip);
    const a = Math.sin(s * .55) * .5; rob[0].position.set(WX - 2.5, .5, WZ - .6); rob[1].position.set(WX - 2.5, .74, WZ - .6); rob[1].rotation.set(.55 + Math.sin(s * .8) * .1, a * .6, 0, 'YXZ'); const e = v3(0, .74, 0).applyEuler(rob[1].rotation); rob[2].position.copy(rob[1].position).add(e); rob[2].rotation.set(2.05 + Math.sin(s * .8) * .12, a * .6, 0, 'YXZ');
  }; const weldTip = v3(0, 0, 0); let weldOn = false;

  // ---------- dispatch: the pallet, the delivery note on the tablet, the customer's signature
  const KX = -16, KZ = 3.2, TB = v3(-16, 1.17, 4.92);
  add(kit(k => {
    [-.42, 0, .42].forEach(z => k.box(1.2, .09, .1, KX, .05, KZ + z, 0x8f6c45, 'matte')); for (let i = 0; i < 7; i++) k.box(.13, .022, 1.05, KX - .53 + i * .177, .107, KZ, 0xb08a5e, 'matte');
    for (let b = 0; b < 2; b++) { const x = -14.9 + b * 1.4; for (const a of [-.65, .65]) for (const z of [.9, 1.6]) k.box(.07, 2.2, .07, x + a, 1.1, z, C.navy); [.3, 1, 1.7].forEach((y, r) => { k.box(1.35, .05, .8, x, y, 1.25, C.grey, 'metal'); for (let i = 0; i < 3; i++) if ((i + r + b) % 4) k.box(.36, .3, .5, x - .42 + i * .42, y + .18, 1.25, [0xc49b6c, 0x2b5fb3, 0xc9d1db][(i + r) % 3], 'matte', .01); }); }
    // pallet jack
    k.at(-13.6, 0, 5.6, .5, () => { [-.17, .17].forEach(z => k.box(1.1, .06, .15, 0, .1, z, C.blue, 'paint', .015)); k.box(.2, .4, .5, .62, .25, 0, C.blue, 'paint', .04); k.cyl(.02, 1, .8, .85, 0, C.dark, 'metal', 0, -.25); k.box(.04, .05, .36, .93, 1.33, 0, C.black, 'matte', .015); k.cyl(.09, .1, .68, .09, 0, C.black, 'matte', PI / 2); });
    // the customer's van, backed up to the door
    k.at(-24.7, 0, 3.4, 0, () => { const w = 0xf3f5f8; k.box(3.3, .12, 1.9, 0, .5, 0, 0x2a3342, 'matte'); k.box(3.3, 1.7, .07, 0, 1.42, .95, w, 'paint', .03); k.box(3.3, 1.7, .07, 0, 1.42, -.95, w, 'paint', .03); k.box(3.3, .08, 1.95, 0, 2.28, 0, w, 'paint', .03); k.box(.08, 1.7, 1.9, -1.62, 1.42, 0, w); k.box(1.5, 1, 1.9, -2.35, .92, 0, w, 'paint', .12); k.box(.9, .8, 1.75, -2, 1.75, 0, 0x22324d, 'paint', .15); k.box(.1, .3, 1.96, 1.66, .5, 0, C.navy, 'paint', .03); [-1, 1].forEach(s => { k.box(.9, 1.66, .05, 2, 1.42, s * 1.22, w, 'paint', .02, s * -.65); k.box(.05, .25, .1, 1.68, .85, s * .93, 0xb8323a); [-2.2, 1].forEach(x => { k.cyl(.35, .24, x, .35, s * .86, C.black, 'matte', PI / 2); k.cyl(.19, .25, x, .35, s * .865, C.grey, 'metal', PI / 2); }); }); });
    k.box(.4, .9, .5, -19.9, .45, 7.3, C.navy, 'paint', .03); k.box(1.6, .05, .7, -19.3, .92, 7.3, 0xeef2f6, 'paint', .015); k.box(.36, .9, .5, -18.8, .45, 7.3, C.navy, 'paint', .03);
  }));
  const packD = inst(bentGeo, 60); for (let i = 0; i < 60; i++) put(packD, i, ...pkAt(i, KX, KZ), PI, 0, 0); const st2 = straps.clone(); st2.position.set(KX, 0, KZ); scene.add(st2);
  const disp = new Person({ top: 0x24539c, skin: 0, hatColor: C.navy, vest: true }).place(TB.x + .52, TB.z - .1, -PI / 2 + .35), cust = new Person({ top: 0x7b8797, legs: 0x3b3a3f, skin: 2, hat: 'hair', hatColor: 0x4a3423, glasses: false }).place(TB.x - .5, TB.z - .1, PI / 2 - .35); scene.add(disp.o, cust.o);
  const tab = grp(kit(k => k.box(.34, .225, .014, 0, 0, 0, C.black, 'paint', .007))); tab.position.copy(TB); tab.rotation.set(-.85, 0, 0); tab.updateMatrixWorld();
  const note = (() => { const c = document.createElement('canvas'); c.width = 960; c.height = 624; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 960, 624); g.fillStyle = '#011E5D'; g.font = '700 46px Archivo,Arial'; g.fillText('Delivery note', 44, 78); g.font = '500 30px Inter,Arial'; g.fillStyle = '#33425f'; g.fillText('Copperline HVAC Services', 44, 128); g.fillText('J-0008', 800, 78); g.strokeStyle = '#dce3ee'; g.lineWidth = 3; [158, 250].forEach(y => { g.beginPath(); g.moveTo(44, y); g.lineTo(916, y); g.stroke(); }); g.fillStyle = '#011E5D'; g.font = '600 34px Inter,Arial'; g.fillText('MB-450 mounting channel', 44, 216); g.fillText('60 of 60', 780, 216); g.fillStyle = '#f1f5fb'; g.fillRect(44, 286, 872, 280); g.fillStyle = '#52607a'; g.font = '500 28px Inter,Arial'; g.fillText('Sign here', 66, 330); g.strokeStyle = '#9fb0cb'; g.beginPath(); g.moveTo(90, 510); g.lineTo(870, 510); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  const np = scr(note, .318, .2067); np.position.z = .0078; tab.add(np);
  const sigC = new THREE.CatmullRomCurve3([[-.1, -.045], [-.088, .01], [-.075, .012], [-.082, -.02], [-.062, -.018], [-.058, -.045], [-.092, -.05], [-.05, -.03], [-.034, -.02], [-.04, -.042], [-.022, -.04], [-.016, -.02], [-.008, -.044], [.004, -.02], [.014, -.044], [.03, -.018], [.034, -.045], [.055, -.03], [.1, -.02]].map(p => v3(p[0], p[1], .0092)));
  const sigG = new THREE.TubeGeometry(sigC, 160, .0011, 5), sig = new THREE.Mesh(sigG, new THREE.MeshBasicMaterial({ color: 0x0050c8, toneMapped: false })); tab.add(sig);
  const dispatch = s => {                  // 10 s: show, sign, shake hands
    const k = lin(s, 2.2, 5.6), done = seg(s, 5.9, 6.7); sigG.setDrawRange(0, Math.floor(160 * k) * 30);
    const tip = tab.localToWorld(sigC.getPoint(clamp(k, .001, .999))), rest = v3(TB.x - .34, .95, TB.z + .12), shake = v3(TB.x, 1.03 + Math.sin(s * 8) * .02 * lin(s, 6.7, 7) * (1 - lin(s, 8.6, 9)), TB.z + .2), w = seg(s, 1.5, 2.2);
    const sh = done * (1 - seg(s, 8.8, 9.6)), rh = rest.clone().lerp(tip.clone().add(v3(-.02, .035, .03)), w * (1 - done)).lerp(shake, sh);
    tab.position.set(TB.x + done * .2, TB.y - done * .03, TB.z - done * .12);
    cust.lean = .1 * (1 - done); cust.pose([v3(TB.x - .55, .95, TB.z - .3).lerp(v3(TB.x - .17, 1.13, TB.z - .02), 1 - done), rh], s < 6 ? TB : v3(TB.x + .5, 1.6, TB.z));
    const th = v3(TB.x + .18 + done * .2, TB.y - .04 - done * .03, TB.z + .03 - done * .12); disp.pose([v3(TB.x + .42, .96, TB.z + .2).lerp(shake, sh), th], s < 6 ? tip : v3(TB.x - .5, 1.6, TB.z)); tab.updateMatrixWorld();
  };

  // ---------- someone is always walking the floor
  const walker = new Person({ top: 0x24539c, skin: 3, hatColor: C.blue, vest: true }), walker2 = new Person({ top: 0xe8ecf1, skin: 1, hatColor: C.navy }); scene.add(walker.o, walker2.o);
  const roam = (p, t, a, b, z, sp) => { const L = b - a, u = (t * sp) % (2 * L), f = u < L; p.place(f ? a + u : b - (u - L), z + (f ? .22 : -.22), f ? PI / 2 : -PI / 2); p.setLegs(t * sp * 5.4); const w = Math.sin(t * sp * 5.4) * .2, d = f ? 1 : -1; const x = p.o.position.x, zz = p.o.position.z; p.pose([v3(x + w * d, .98, zz - .27 * d), v3(x - w * d, .98, zz + .27 * d)]); };
  const yard = buildYard(scene, small), talk = { walk: walker, walk2: walker2, lift: driver, laser: opA, bend: bender, est, weld: welder, pack: packer, drive: yard.driver };
  let n = 0; const ambient = (t, dt) => { yard.ambient(t, dt);
    roam(walker, t, 7, 19, -.62, 1.1); roam(walker2, t + 9, -19, -5, -.62, 1.0);
    const tb = (t * 5) % cutPath.total, h = cutPath.head(tb); gb.position.x = 9.6 + h[0] + .27; hb.position.z = h[1]; headB.p.set(9.6 + h[0], BY + .012, LZ + h[1]);
    spA.step(dt, head.on, head.p, 1, .75); spB.step(dt, h[2], headB.p, .8, .75); spW.step(dt, weldOn, weldTip, .9, .01); smA.step(dt, head.on, head.p); smW.step(dt, weldOn, weldTip);
    n += dt; lampA.position.copy(head.p).y += .25; lampA.intensity = head.on ? .7 + Math.sin(n * 60) * .2 : 0; lampW.position.copy(weldTip).add(v3(0, .16, .2)); lampW.intensity = weldOn ? 5 + Math.sin(n * 71) * 2.2 + Math.sin(n * 113) * 1.4 : 0;
  };
  return { talk, yard: yard.yard, office, cell, qc, brake, pack, weld, dispatch, ambient, len: { office: 13, cell: CELL, qc: 8, brake: 11, pack: 6, weld: 7, dispatch: 10, yard: 30 } };
}
