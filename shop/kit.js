// Building blocks for the shop: merged static geometry, people, and the real MB-450 part and nest.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
export { THREE, RoundedBoxGeometry, mergeGeometries };

export const C = { navy: 0x0e2350, blue: 0x0066e6, white: 0xe8ecf1, grey: 0x9aa5b4, mid: 0x5b6779, dark: 0x1c2533, black: 0x10151e, steel: 0xb4bcc6, wood: 0xb08a5e, floor: 0xaab2bc, skin: [0x8a5a3c, 0xc68e6a, 0xe0b090, 0x6b432c] };
export function shopLight() {
  const s = new THREE.Scene(), box = (w, h, d, x, y, z, c, k = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  box(40, .1, 40, 0, -4, 0, 0x6b7586); box(40, .1, 40, 0, 9, 0, 0x2c3a55); [[20, 0], [-20, 0]].forEach(([x]) => box(.1, 14, 40, x, 2, 0, 0x8b97aa)); [20, -20].forEach(z => box(40, 14, .1, 0, 2, z, 0x93a0b4));
  for (let i = -3; i <= 3; i++) box(.7, .1, 30, i * 4.6, 8.4, 0, 0xffffff, 9); box(26, 4.5, .2, 0, 5, -19.6, 0xdcebff, 3.2); box(.2, 5, 22, 19.6, 4, 2, 0xfff1de, 3.6); box(.2, 3, 14, -19.6, 3, 0, 0xcfe2ff, 1.6);
  return s;
}
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const seg = (s, a, b) => ease((s - a) / (b - a));       // 0..1, eased, between two moments
export const lin = (s, a, b) => clamp((s - a) / (b - a));
export const mix = (a, b, k) => a + (b - a) * k;
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

export const mats = {
  paint: new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0, roughness: .5, clearcoat: .55, clearcoatRoughness: .22, envMapIntensity: .95 }),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .85, roughness: .36, envMapIntensity: 1.7 }),
  matte: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: .88 }),
  lit: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  glass: new THREE.MeshStandardMaterial({ color: 0xa9c8ee, metalness: .2, roughness: .06, transparent: true, opacity: .09, depthWrite: false, side: THREE.DoubleSide }),
  curtain: new THREE.MeshStandardMaterial({ color: 0x123a8a, roughness: .35, transparent: true, opacity: .58, depthWrite: false, side: THREE.DoubleSide }),
};
const tint = (g, hex) => {
  if (g.index) g = g.toNonIndexed();
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g;
};

// A Kit collects shapes and becomes one mesh per material, so a whole machine costs a few draw calls.
export class Kit {
  constructor() { this.b = {}; this.m = new THREE.Matrix4(); this.stack = []; }
  at(x, y, z, ry, fn) { this.stack.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z)); fn(this); this.m = this.stack.pop(); return this; }
  add(g, color, cls = 'paint', x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    g = tint(g, color);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)).applyMatrix4(this.m);
    (this.b[cls] ||= []).push(g); return this;
  }
  // w h d at the centre x y z; r rounds the edges
  box(w, h, d, x, y, z, color, cls, r = 0, ry = 0, rx = 0, rz = 0) {
    const g = r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d);
    return this.add(g, color, cls, x, y, z, rx, ry, rz);
  }
  cyl(r, h, x, y, z, color, cls, rx = 0, rz = 0, r2 = r, n = 20) { return this.add(new THREE.CylinderGeometry(r2, r, h, n), color, cls, x, y, z, rx, 0, rz); }
  tube(pts, r, color, cls = 'matte') { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => v3(...p))), pts.length * 8, r, 8), color, cls); }
  build(shadow = true) {
    const g = new THREE.Group();
    for (const [cls, list] of Object.entries(this.b)) {
      const m = new THREE.Mesh(mergeGeometries(list), mats[cls]);
      const s = shadow && !['glass', 'lit', 'curtain'].includes(cls); m.castShadow = s; m.receiveShadow = cls !== 'lit'; g.add(m);
    }
    return g;
  }
}
export const kit = fn => { const k = new Kit(); fn(k); return k.build(); };

// ---- people: simple, well-proportioned figures whose hands reach for real targets
const Y = v3(0, 1, 0), tmp = v3(0, 0, 0), q = new THREE.Quaternion();
const limb = (mesh, a, b) => { mesh.position.copy(a).add(b).multiplyScalar(.5); tmp.copy(b).sub(a).normalize(); mesh.quaternion.copy(q.setFromUnitVectors(Y, tmp)); };
const cap = (r, l, r2 = r) => { const g = new THREE.CapsuleGeometry(r, l, 6, 14); if (r2 !== r) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = mix(r2 / r, 1, clamp(p.getY(i) / l + .5)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); } return g; };
export class Person {
  constructor({ top = C.blue, legs = 0x22304d, skin = 0, hat = 'cap', hatColor = C.navy, vest = false, glasses = true, gloves = null } = {}) {
    const M = (c, r = .8) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), sk = M(C.skin[skin], .6), tp = M(top), lg = M(legs), bt = M(0x171b22, .6);
    const o = this.o = new THREE.Group(); const add = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; o.add(x); return x; };
    const torso = new THREE.LatheGeometry([[0, 0], [.135, 0], [.15, .06], [.14, .2], [.165, .36], [.17, .44], [.13, .51], [.055, .545], [.05, .6], [0, .6]].map(p => new THREE.Vector2(...p)), 22); torso.scale(1.14, 1, .74);
    this.torso = add(torso, tp);
    if (vest) { const g = new THREE.LatheGeometry([[.153, .07], [.147, .2], [.172, .36], [.176, .43]].map(p => new THREE.Vector2(...p)), 22); g.scale(1.14, 1, .76); const v = add(g, M(0x1d7bf2, .7)); v.castShadow = false; this.vest = v; const sm = new THREE.MeshStandardMaterial({ color: 0xeef3f8, metalness: .6, roughness: .3 }); for (const [y, r] of [[.16, .1525], [.29, .1665]]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(r + .003, r, .034, 24, 1, true), sm); s.scale.set(1.14, 1, .765); s.position.y = y; v.add(s); } }
    const hd = new THREE.Group(); o.add(hd); this.head = hd;
    const h = (g, m, x = 0, y = 0, z = 0) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.castShadow = true; hd.add(e); return e; };
    const sph = new THREE.SphereGeometry(.105, 22, 18); sph.scale(.86, 1.12, .98); h(sph, sk); this.neck = add(new THREE.CylinderGeometry(.045, .055, .16, 16), sk);
    h(new THREE.SphereGeometry(.018, 8, 8), sk, 0, -.01, .105);
    const hm = M(hatColor, .5);
    if (hat === 'cap') { const c = new THREE.SphereGeometry(.113, 22, 10, 0, 6.3, 0, 1.5); c.scale(.9, 1, 1); h(c, hm, 0, .025, 0); const b = new THREE.CylinderGeometry(.085, .085, .01, 20, 1, false, -1.57, 3.14); h(b, hm, 0, .035, .085); }
    if (hat === 'hair') { const c = new THREE.SphereGeometry(.112, 22, 12, 0, 6.3, 0, 1.6); c.scale(.9, 1.08, 1); const e = h(c, hm, 0, .022, -.014); e.rotation.x = -.35; }
    if (hat === 'mask') { const c = new THREE.SphereGeometry(.135, 20, 14, 0, 6.3, 0, 2.2); c.scale(.9, 1.2, 1.02); h(c, hm, 0, 0, .012); h(new THREE.BoxGeometry(.11, .055, .02), new THREE.MeshStandardMaterial({ color: 0x0c3a1c, roughness: .1, metalness: .6 }), 0, .015, .145); }
    if (hat !== 'mask') { const ey = new THREE.MeshStandardMaterial({ color: 0x1b1512, roughness: .25 }), br = new THREE.MeshStandardMaterial({ color: hat === 'hair' ? hatColor : 0x2a1a12, roughness: .9 }), lip = M(new THREE.Color(C.skin[skin]).multiplyScalar(.72).getHex(), .6); [1, -1].forEach(d => { if (!glasses) h(new THREE.SphereGeometry(.0115, 10, 8), ey, d * .034, .014, .093); const b = h(new THREE.BoxGeometry(.034, .007, .012), br, d * .035, .037, .095); b.rotation.set(0, d * .35, d * -.08); }); const mo = new THREE.TorusGeometry(.022, .0045, 6, 12, 2.4); mo.rotateZ(Math.PI + .37); h(mo, lip, 0, -.036, .088); }
    if (glasses && hat !== 'mask') h(new THREE.BoxGeometry(.15, .03, .03), new THREE.MeshStandardMaterial({ color: 0x1a2230, roughness: .1, metalness: .4 }), 0, .012, .088);
    const hg = mergeGeometries([(() => { const g = new THREE.CapsuleGeometry(.031, .05, 5, 12); g.scale(1.1, 1, .62); g.translate(0, .03, 0); return g; })(), (() => { const g = new THREE.CapsuleGeometry(.012, .035, 4, 8); g.rotateX(.7); g.translate(0, .022, .03); return g; })()]), gm = gloves ? M(gloves, .9) : sk;
    this.arms = [1, -1].map(() => [add(cap(.05, .2, .041), tp), add(cap(.04, .19, .032), tp), add(hg, gm)]);
    const ear = new THREE.SphereGeometry(.02, 8, 8); ear.scale(.5, 1.2, .8); h(ear, sk, .091, -.005, 0); h(ear, sk, -.091, -.005, 0);
    this.belt = add(new THREE.CylinderGeometry(.157, .157, .035, 22), bt); this.belt.scale.z = .66;
    this.legs = [1, -1].map(() => { const ft = new THREE.CapsuleGeometry(.045, .13, 4, 10); ft.rotateX(1.57); ft.scale(1, .85, 1); return [add(cap(.078, .3, .06), lg), add(cap(.06, .32, .046), lg), add(ft, bt)]; });
    this.hip = .93; this.lean = 0; this.setLegs(); this.pose();
  }
  place(x, z, ry) { this.o.position.set(x, 0, z); this.o.rotation.y = ry; this.o.updateMatrixWorld(); return this; }
  setLegs(walk = null, sit = false) {
    if (sit) this.hip = .52;
    [1, -1].forEach((s, i) => {
      const hp = v3(s * .09, this.hip + .03, 0); let ft = v3(s * .11, .09, 0), kn;
      if (sit) { kn = v3(s * .12, .54, .4); ft = v3(s * .12, .09, .36); }
      else { if (walk !== null) { const a = walk + (s > 0 ? 0 : Math.PI); ft.z = Math.sin(a) * .28; ft.y += Math.max(0, Math.cos(a)) * .1; } kn = hp.clone().add(ft).multiplyScalar(.5); kn.z += .03 + Math.abs(ft.z) * .15; }
      const [a, b, f] = this.legs[i]; limb(a, hp, kn); limb(b, kn, ft); f.position.set(ft.x, ft.y - .045, ft.z + .05);
    });
  }
  // hands: world positions (or null for hanging); look: world point for the head
  pose(hands = [null, null], look = null) {
    const L = this.lean, y0 = this.hip, c = Math.cos(L), s = Math.sin(L), at = (x, y, z) => v3(x, y0 + y * c - z * s, y * s + z * c);
    this.belt.position.copy(at(0, .045, 0)); this.belt.rotation.x = L; this.torso.position.set(0, y0, 0); this.torso.rotation.x = L; if (this.vest) { this.vest.position.copy(this.torso.position); this.vest.rotation.x = L; }
    this.head.position.copy(at(0, .7, .015)); limb(this.neck, at(0, .5, 0), at(0, .66, .008));
    if (look) { const p = this.o.worldToLocal(look.clone()).sub(this.head.position); this.head.rotation.set(clamp(-Math.atan2(p.y, Math.hypot(p.x, p.z)), -.45, .5), clamp(Math.atan2(p.x, p.z), -1.2, 1.2), 0, 'YXZ'); }
    [1, -1].forEach((sd, i) => {
      const sh = at(sd * .205, .445, 0), U = .29, F = .29;
      const t = hands[i] ? this.o.worldToLocal(hands[i].clone()) : sh.clone().add(v3(sd * .07, -.53, .07));
      const d = t.clone().sub(sh); let l = d.length(); if (l > U + F - .01) { d.multiplyScalar((U + F - .01) / l); l = U + F - .01; t.copy(sh).add(d); }
      const a = (U * U - F * F + l * l) / (2 * l), h = Math.sqrt(Math.max(0, U * U - a * a)), dir = d.normalize();
      const hint = v3(sd * .55, -1, -.25); hint.addScaledVector(dir, -hint.dot(dir)).normalize();
      const el = sh.clone().addScaledVector(dir, a).addScaledVector(hint, h), [u, f, hn] = this.arms[i]; limb(u, sh, el); limb(f, el, t); hn.position.copy(t); hn.quaternion.copy(f.quaternion);
    });
    return this;
  }
}

// ---- the real job: MB-450 mounting channel, 450 x 280 x 3 mm, and the demo shop's nest of sheet 1
export const T = .004, SW = 3, SD = 1.5;
const PL = .45, PW = .28, FW = .06, HW = .08, HR = .0055;
export const NEST = { parts: [[145,684,90],[145,230,90],[429,230,90],[429,684,90],[713,684,90],[713,230,90],[997.1,230,90],[997.1,684,90],[1281.1,230,90],[1281.1,684,90],[1565.1,230,90],[1565.1,684,90],[2316,145,0],[2770,145,0],[230,1355,0],[230,1071,0],[684,1355,0],[684,1071,0],[1138,1071,0],[1138,1355,0],[1592.1,1071,0],[1592.1,1355,0],[2002.9,1270,90],[2002.9,816,90],[2286.9,816,90],[2286.9,1270,90],[2571,1270,90],[2571,816,90],[2855,816,90],[2855,1270,90],[2316,429,0],[2770,429,0],[1946.9,230,90]].map(([x, y, r]) => ({ x: x / 1000 - 1.5, z: .75 - y / 1000, r: r ? Math.PI / 2 : 0 })),
  order: [1,2,5,6,8,10,32,12,30,24,23,22,25,26,29,28,27,31,13,11,9,7,4,3,0,15,14,16,17,18,19,21,20] };
const HOLES = [[-.18, -.045], [.18, -.045], [-.18, .045], [.18, .045]], SLOTS = [-.06, .06];
const ring = (cx, cz, r = HR, n = 14) => Array.from({ length: n + 1 }, (_, i) => [cx + r * Math.cos(i / n * 6.2832), cz + r * Math.sin(i / n * 6.2832)]);
const slot = cx => { const p = [], h = .0145; for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 + Math.PI * i / 8; p.push([cx + HR * Math.cos(a), h * 0 + HR * Math.sin(a)]); } p.forEach(k => k[0] -= h); for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + Math.PI * i / 8; p.push([cx + h + HR * Math.cos(a), HR * Math.sin(a)]); } p.push(p[0]); return p; };
const shp = (pts, holes = []) => { const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); holes.forEach(h => s.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))))); return s; };
const ext = s => { const g = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, -T / 2, 0); return g; };
const rect = (w, d) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
const webHoles = [...HOLES.map(h => ring(...h)), ...SLOTS.map(slot)];
// brushed sheet: fine streaks along the rolling direction
const brushed = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, 512, 512); let s = 3; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 2600; i++) { const v = 110 + r() * 90 | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(r() * 512 - 100, r() * 512, 80 + r() * 380, 1); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; })();
export const steelMat = new THREE.MeshStandardMaterial({ color: 0xd3dae2, metalness: .88, roughness: .62, roughnessMap: brushed, bumpMap: brushed, bumpScale: .25, envMapIntensity: 1.25 });
export const flatGeo = ext(shp(rect(PL, PW), webHoles));
const webGeo = ext(shp(rect(PL, PW - 2 * FW), webHoles)), flGeo = (() => { const g = ext(shp(rect(PL, FW))); g.translate(0, 0, FW / 2); return g; })();
// a channel that folds: f0 is the flange at +z, f1 the flange at -z, both fold up
export function channel(mat = steelMat) {
  const g = new THREE.Group(), mk = (geo, p) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  mk(webGeo, g); const f0 = new THREE.Group(), f1 = new THREE.Group(); f0.position.z = HW; f1.position.z = -HW; g.add(f0, f1); mk(flGeo, f0); mk(flGeo, f1).rotation.y = Math.PI;
  g.fold = (a, b) => { f0.rotation.x = -a; f1.rotation.x = b; }; g.fold(0, 0); return g;
}
export const bentGeo = (() => { const a = flGeo.clone().rotateX(-Math.PI / 2).translate(0, 0, HW), b = flGeo.clone().rotateY(Math.PI).rotateX(Math.PI / 2).translate(0, 0, -HW); return mergeGeometries([webGeo.clone(), a, b]); })();
export const skeletonGeo = ext(shp(rect(SW, SD), NEST.parts.map(p => { const w = p.r ? PW : PL, d = p.r ? PL : PW; return rect(w, d).map(([x, z]) => [x + p.x, z + p.z]); })));

// every cut on the sheet in cut order, as a ribbon the laser reveals, and the head position for any moment
export const cutPath = (() => {
  const V = .30, TR = 2.2, pts = []; let t = 0, last = null;
  const pos = [], tm = [], idx = [];
  for (const i of NEST.order) { const p = NEST.parts[i], c = Math.cos(p.r), s = Math.sin(p.r);
    for (const loop of [...webHoles, [...rect(PL, PW), rect(PL, PW)[0]]]) {
      const w = loop.map(([x, z]) => [p.x + x * c + z * s, p.z - x * s + z * c]);
      if (last) t += Math.hypot(w[0][0] - last[0], w[0][1] - last[1]) / TR; pts.push([t, ...w[0], 0]);
      for (let k = 1; k < w.length; k++) { const a = w[k - 1], b = w[k], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1e-6, t1 = t + l / V, nx = -dz / l * .0024, nz = dx / l * .0024, o = pos.length / 3;
        pos.push(a[0] + nx, 0, a[1] + nz, a[0] - nx, 0, a[1] - nz, b[0] + nx, 0, b[1] + nz, b[0] - nx, 0, b[1] - nz); tm.push(t, t, t1, t1); idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); t = t1; pts.push([t, ...b, 1]); }
      last = w[w.length - 1];
    } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('at', new THREE.Float32BufferAttribute(tm, 1)); g.setIndex(idx);
  const total = t; let c = 0;
  return { geo: g, total, head(time) { if (time < pts[c][0]) c = 0; let lo = 0, hi = pts.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m][0] <= time) lo = m; else hi = m; } const a = pts[lo], b = pts[hi], k = clamp((time - a[0]) / (b[0] - a[0] || 1)); return [mix(a[1], b[1], k), mix(a[2], b[2], k), b[3]]; } };
})();
export const kerfMat = new THREE.ShaderMaterial({ uniforms: { now: { value: 0 }, hot: { value: 1 } }, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  vertexShader: 'attribute float at;varying float a;void main(){a=at;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float now;uniform float hot;varying float a;void main(){if(a>now)discard;float h=exp(-(now-a)/hot);gl_FragColor=vec4(mix(vec3(.035,.045,.07),vec3(1.,.62,.22),h),1.);\n#include <colorspace_fragment>\n}' });

// hot streaks that spray from a point, and soft smoke that drifts off it
export class Sparks {
  constructor(n, color = [1, .68, .32]) { this.n = n; this.p = new Float32Array(n * 6).fill(-900); this.v = Array.from({ length: n }, () => ({ life: 0, x: 0, y: 0, z: 0 })); const c = new Float32Array(n * 6); for (let i = 0; i < n; i++) { c.set(color, i * 6); c.set(color.map(v => v * .25), i * 6 + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.o = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, toneMapped: false })); this.o.frustumCulled = false; }
  step(dt, on, from, power = 1, floor = 0) { const p = this.p; for (let i = 0; i < this.n; i++) { const a = this.v[i], k = i * 6; a.life -= dt;
      if (a.life <= 0) { if (on && Math.random() < .5) { a.life = .12 + Math.random() * .4; p[k] = from.x; p[k + 1] = from.y; p[k + 2] = from.z; const r = Math.random() * 6.28, s = (.4 + Math.random() * 1.9) * power; a.x = Math.cos(r) * s; a.z = Math.sin(r) * s; a.y = (Math.random() * 1.5 - .1) * power; } else { p[k + 1] = p[k + 4] = -900; continue; } }
      else { a.y -= 9.8 * dt * .7; p[k] += a.x * dt; p[k + 1] += a.y * dt; p[k + 2] += a.z * dt; if (p[k + 1] < floor) { p[k + 1] = floor; a.y *= -.35; } }
      p[k + 3] = p[k] - a.x * .022; p[k + 4] = p[k + 1] - a.y * .022; p[k + 5] = p[k + 2] - a.z * .022; } this.o.geometry.attributes.position.needsUpdate = true; }
}
const puff = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
export class Smoke {
  constructor(n, size = .22) { this.size = size; this.o = new THREE.Group(); this.a = Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: 0xdfe6ef, transparent: true, opacity: 0, depthWrite: false })); this.o.add(s); return { s, t: i / n, x: 0, z: 0, live: false }; }); }
  step(dt, on, from) { for (const a of this.a) { a.t += dt * .55; if (a.t >= 1) { a.t -= 1; a.live = on; a.x = Math.random() - .5; a.z = Math.random() - .5; a.s.position.copy(from); } const k = a.t; a.s.visible = a.live; a.s.position.x += a.x * dt * .12; a.s.position.z += a.z * dt * .12; a.s.position.y += dt * (.5 - k * .2); a.s.scale.setScalar(this.size * (.25 + k * 1.2)); a.s.material.opacity = .16 * Math.sin(Math.PI * Math.sqrt(k)); } }
}
