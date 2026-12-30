import * as THREE from 'three';
import * as L from './layout.js';
const { PI, cos, sin, hypot, max, min } = Math;
export const V2 = (x, y) => new THREE.Vector2(x, y);

// ---------- finishes ----------
export function canvasTex(w, h, draw, srgb = false, repeat = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(repeat, repeat);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const noise = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { const v = Math.random() * 255 | 0; g.fillStyle = `rgba(${v},${v},${v},${a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1); } };
// Côtes de Genève: each stripe is a shallow curved cut, so the bump ramps across it.
const geneva = canvasTex(1024, 1024, (g, w, h) => { const n = 4, im = g.createImageData(w, h); const line = Array.from({ length: h }, () => Math.random() - .5);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = (x / w * n) % 1, v = 128 + 80 * (f < .9 ? f / .9 - .5 : .5 - (f - .9) / .1) + 9 * line[(y + Math.round(5 * sin(f * PI))) % h], i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }, false, 1 / 10);
const perlage = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const s = 64; for (let y = -1; y < 9; y++) for (let x = -1; x < 9; x++) for (let r = s * .62; r > 1; r -= 2) { const v = 90 + ((r * 7) % 40) * 2.4 | 0; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 2; g.beginPath(); g.arc(x * s + (y & 1) * s / 2 + 32, y * s + 32, r, 0, 2 * PI); g.stroke(); } }, false, 1 / 9);
const brushed = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = Math.random() * 255 | 0; g.fillStyle = `rgba(${v},${v},${v},.16)`; g.fillRect(Math.random() * w - 100, Math.random() * h, 80 + Math.random() * 300, 1); } }, false, 1 / 14);
const micro = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); noise(g, w, h, 5000, .22); }, false, 1 / 5);

export const M = (o) => new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: .28, ...o });
const NICKEL = 0xd6d3cb, BRASS = 0xd9b266;
export const mats = {
  geneva: () => M({ color: NICKEL, roughness: .26, bumpMap: geneva, bumpScale: 5 }),
  perlage: () => M({ color: 0xcfccc4, roughness: .36, bumpMap: perlage, bumpScale: .9 }),
  polished: () => M({ color: 0xe4e2dc, roughness: .1 }),
  brass: () => M({ color: BRASS, roughness: .3, bumpMap: micro, bumpScale: .15 }),
  steel: () => M({ color: 0xc9ccd0, roughness: .2, bumpMap: micro, bumpScale: .1 }),
  steelBrushed: () => M({ color: 0xc3c6ca, roughness: .34, bumpMap: brushed, bumpScale: .5 }),
  blued: () => M({ color: 0x17338f, roughness: .2, clearcoat: .5, clearcoatRoughness: .1 }),
  ruby: () => M({ color: 0x9c0626, metalness: 0, roughness: .08, clearcoat: 1, emissive: 0x5c0318, emissiveIntensity: .5, ior: 1.76 }),
  gluc: () => M({ color: 0xe3b765, roughness: .16 }),
  rubber: () => M({ color: 0x1b1c1d, metalness: 0, roughness: .75 }),
  leather: () => M({ color: 0x241c18, metalness: 0, roughness: .72, bumpMap: micro, bumpScale: 1.2 }),
  sapphire: () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .02, transparent: true, opacity: .1, clearcoat: 1, depthWrite: false }),
};

// ---------- geometry helpers ----------
export const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
export function ext(shape, z0, z1, mat, side = mat, bevel = .06, curve = 24) {
  const b = min(bevel, (z1 - z0) / 3);
  const g = new THREE.ExtrudeGeometry(shape, { depth: z1 - z0 - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: curve });
  g.translate(0, 0, z0 + b); return mesh(g, [mat, side]);
}
export const circle = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, 2 * PI, true); return p; };
export const disc = (r, holes = [], x = 0, y = 0) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, 2 * PI); holes.forEach(h => s.holes.push(circle(...h))); return s; };
export function cyl(r, z0, z1, mat, x = 0, y = 0, r2 = r, seg = 40) { const g = new THREE.CylinderGeometry(r2, r, z1 - z0, seg); g.rotateX(PI / 2); g.translate(x, y, (z0 + z1) / 2); return mesh(g, mat); }
/** Clip a convex polygon by a half-plane a*x + b*y < c. */
export const clip = (pts, a, b, c) => { const out = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], dp = a * p.x + b * p.y - c, dq = a * q.x + b * q.y - c; if (dp < 0) out.push(p); if (dp * dq < 0) { const t = dp / (dp - dq); out.push(V2(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t)); } }); return out; };
export const ngon = (r, n = 160) => Array.from({ length: n }, (_, i) => V2(r * cos(i / n * 2 * PI), r * sin(i / n * 2 * PI)));
export const poly = (pts, holes = []) => { const s = new THREE.Shape(pts); holes.forEach(h => s.holes.push(circle(...h))); return s; };
/** Capsule-chain outline, for levers, springs and cocks. pts: [x, y, halfWidth]. */
export function strip(pts, holes = []) {
  const l = [], r = [];
  pts.forEach((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; l.push(V2(p[0] + nx * p[2], p[1] + ny * p[2])); r.push(V2(p[0] - nx * p[2], p[1] - ny * p[2])); });
  const cap = (p, q, w) => { const t = Math.atan2(p[1] - q[1], p[0] - q[0]); return Array.from({ length: 9 }, (_, i) => V2(p[0] + w * cos(t + PI / 2 - (i + 1) * PI / 10), p[1] + w * sin(t + PI / 2 - (i + 1) * PI / 10))); };
  const n = pts.length; return poly([...l, ...cap(pts[n - 1], pts[n - 2], pts[n - 1][2]).slice(), ...r.reverse(), ...cap(pts[0], pts[1], pts[0][2])], holes);
}
/** Gear blank with rounded teeth. */
export function gearShape(n, m, { spokes = 0, bore = .3, hub = 1.1, rim = .9, wolf = false } = {}) {
  const rp = n * m / 2, ro = rp + m * 1.0, ri = rp - m * 1.25, s = new THREE.Shape(), st = 2 * PI / n;
  for (let i = 0; i < n; i++) { const a = i * st, P = (r, t) => [r * cos(a + t * st), r * sin(a + t * st)];
    const seq = wolf ? [[ri, -.32], [rp, -.27], [ro, .12], [ro, .2], [rp, .27], [ri, .32]] : [[ri, -.3], [rp, -.25], [rp + m * .6, -.16], [ro, -.05], [ro, .05], [rp + m * .6, .16], [rp, .25], [ri, .3]];
    seq.forEach(([r, t], k) => { const p = P(r, t); i || k ? s.lineTo(...p) : s.moveTo(...p); }); }
  s.closePath(); s.holes.push(circle(0, 0, bore));
  if (spokes) { const r1 = hub, r2 = ri - rim, w = .42; for (let i = 0; i < spokes; i++) { const a0 = i * 2 * PI / spokes, a1 = (i + 1) * 2 * PI / spokes, h = new THREE.Path(), d1 = Math.asin(w / r1), d2 = Math.asin(w / r2);
    h.absarc(0, 0, r2, a0 + d2, a1 - d2, false); h.absarc(0, 0, r1, a1 - d1, a0 + d1, true); h.closePath(); s.holes.push(h); } }
  return s;
}
export const gear = (n, m, z0, z1, mat, o) => ext(gearShape(n, m, o), z0, z1, mat, mat, .03, 16);
export function pinion(n, m, z0, z1, mat) { return ext(gearShape(n, m, { bore: .12 }), z0, z1, mat, mat, .03, 8); }
export const at = (o, p) => { o.position.set(p[0], p[1], 0); return o; };
export const jewel = (p, z0, z1, m, r = .85) => { const g = new THREE.Group(); g.add(ext(disc(r, [[0, 0, .16]]), z0, z1, m.ruby, m.ruby, .08)); return at(g, p); };

export function screwMesh(r, kind) {
  const g = new THREE.Group(), m = mats.blued(), slot = r * .15;
  g.add(cyl(r * .98, 0, .22, m)); g.add(cyl(r * .42, -1.6, 0, mats.steel()));
  const pieces = kind === 'left' ? 3 : 1; // three slots mark a left-hand thread
  if (pieces === 1) for (const sgn of [1, -1]) { const a = Math.asin(slot / r), s = new THREE.Shape(); s.absarc(0, 0, r, sgn > 0 ? a : PI + a, sgn > 0 ? PI - a : 2 * PI - a); g.add(ext(s, .2, .48, m, m, .06, 20)); }
  else for (let i = 0; i < 6; i++) { const s = new THREE.Shape(), a0 = i * PI / 3, a = Math.asin(slot * .7 / r), k = slot * 1.4; s.moveTo(k * cos(a0 + PI / 6), k * sin(a0 + PI / 6)); s.absarc(0, 0, r, a0 + a, a0 + PI / 3 - a); s.closePath(); g.add(ext(s, .2, .48, m, m, .04, 8)); }
  return g;
}

// ---------- parts ----------
export function buildParts() {
  const m = Object.fromEntries(Object.entries(mats).map(([k, f]) => [k, f()])), P = {}; const spin = {};
  const G = (id, ...ch) => { const g = new THREE.Group(); ch.forEach(c => c && g.add(c)); return P[id] = g; };
  const wheel = (id, pos, ...ch) => { const s = new THREE.Group(); ch.forEach(c => s.add(c)); at(s, pos); spin[id] = s; return G(id, s); };
  const { C, T, F, E, B, BA, CW, MW, SW, SW2, MOD, TRAIN, Z } = L, Pp = L.P;

  // Main plate: bridge side up to z=1.2, with lower jewels and tapped posts.
  const plate = G('main_plate', ext(disc(18.3, [[...C, .8], [...T, .5], [...F, .5], [...E, .5], [...BA, 1.2], [...B, .7], [...Pp, .4], [-15.4, -1.6, .45]]), 0, 1.2, m.perlage, m.polished, .15, 90));
  for (const p of [T, F, E, Pp]) plate.add(jewel(p, -.02, 1.22, m, .62)); plate.add(jewel(B, -.05, 1.3, m, .8));
  for (const k of ['train_bridge_screw_1', 'train_bridge_screw_2', 'barrel_bridge_screw_1', 'barrel_bridge_screw_2', 'barrel_bridge_screw_3', 'balance_screw_1']) { const [x, y] = L.SCREWS[k]; plate.add(cyl(1.5, 1.15, 1.7, m.polished, x, y)); }
  plate.add(ext(disc(17.9, [[0, 0, 17.0]]), 1.15, 1.35, m.polished, m.polished, .05, 90));

  // Going train
  wheel('barrel', BA, gear(TRAIN.barrel, MOD.barrel, 1.4, 1.75, m.brass, { bore: .5 }), ext(disc(7.3), 1.3, 2.55, m.steelBrushed, m.brass, .12, 60), ext(disc(6.7, [[0, 0, 1.2]]), 2.5, 2.62, m.brass, m.brass, .04, 60), cyl(1.05, .3, 4.3, m.steel), ext(poly([V2(-.6, -.6), V2(.6, -.6), V2(.6, .6), V2(-.6, .6)]), 4.3, 4.85, m.steel));
  const arb = (r, z0, z1) => [cyl(r, z0 + .35, z1 - .35, m.steel, 0, 0, r, 20), cyl(.14, z0, z1, m.steel, 0, 0, .14, 12)];
  wheel('centre_wheel', C, gear(TRAIN.centre, MOD.centre, 2.85, 3.08, m.brass, { spokes: 5, hub: 1.7 }), pinion(TRAIN.centrePinion, MOD.barrel, 1.35, 2.8, m.steel), cyl(.55, -1.6, 4.1, m.steel));
  wheel('third_wheel', T, gear(TRAIN.third, MOD.third, 2.0, 2.2, m.brass, { spokes: 5, hub: 1.2, rim: .6 }), pinion(TRAIN.thirdPinion, MOD.centre, 2.55, 3.2, m.steel), ...arb(.32, .6, 4.15));
  wheel('fourth_wheel', F, gear(TRAIN.fourth, MOD.fourth, 1.45, 1.63, m.brass, { spokes: 5, hub: 1.1, rim: .6 }), pinion(TRAIN.fourthPinion, MOD.third, 1.72, 2.45, m.steel), ...arb(.28, .6, 4.15), cyl(.13, -2.9, .8, m.steel));
  const club = new THREE.Shape(); { const n = 15, ro = 2.6, ri = 2.0; for (let i = 0; i < n; i++) { const a = i * 2 * PI / n, s = 2 * PI / n; [[ri, 0], [ri + .1, .42], [ro - .08, .62], [ro, .78], [ro - .12, .84], [ri + .12, .72], [ri, .78]].forEach(([r, t], k) => { const x = r * cos(a + t * s), y = r * sin(a + t * s); i || k ? club.lineTo(x, y) : club.moveTo(x, y); }); } club.closePath(); for (let i = 0; i < 4; i++) { const h = new THREE.Path(), a = i * PI / 2; h.absarc(0, 0, 1.6, a + .16, a + PI / 2 - .16, false); h.absarc(0, 0, .65, a + PI / 2 - .4, a + .4, true); h.closePath(); club.holes.push(h); } }
  wheel('escape_wheel', E, ext(club, 2.4, 2.56, m.steel, m.steel, .02), pinion(TRAIN.escapePinion, MOD.fourth, 1.35, 2.2, m.steel), ...arb(.22, .6, 4.15));

  // Bridges, clipped from the movement disc so they never overlap each other
  const rim = ngon(17.2), [T1, T2] = ['train_bridge_screw_1', 'train_bridge_screw_2'].map(k => L.SCREWS[k]);
  let tb = clip(rim, 0, 1, 1.15); tb = clip(tb, L.N[0], L.N[1], .85); tb = clip(tb, .9, -.4, 9.4);
  const post = (k) => { const [x, y] = L.SCREWS[k]; return cyl(1.5, 1.72, 3.3, m.polished, x, y); };
  G('train_bridge', ext(poly(tb, [[...C, .85], [...T, .85], [...F, .85], [...E, .85], [T1[0], T1[1], .6], [T2[0], T2[1], .6]]), ...Z.bridge, m.geneva, m.polished, .16), ...[C, T, F, E].map(p => jewel(p, 3.35, 4.16, m, .84)), post('train_bridge_screw_1'), post('train_bridge_screw_2'));
  let bb = clip(rim, 0, -1, -1.45); bb = clip(bb, .75, -.66, 3.2);
  const bs = [1, 2, 3].map(i => L.SCREWS['barrel_bridge_screw_' + i]);
  G('barrel_bridge', ext(poly(bb, [[...BA, 1.15], ...bs.map(s => [s[0], s[1], .6])]), ...Z.bridge, m.geneva, m.polished, .16), ...[1, 2, 3].map(i => post('barrel_bridge_screw_' + i)));

  // Winding work
  wheel('ratchet_wheel', BA, gear(56, MOD.ratchet, 4.32, 4.8, m.steelBrushed, { bore: .85, wolf: true }), ext(disc(4.6, [[0, 0, 3.9]]), 4.78, 4.84, m.polished, m.polished, .02, 60));
  G('crown_ring', at(ext(disc(1.5, [[0, 0, .6]]), 4.2, 4.42, m.brass), CW));
  wheel('crown_wheel', CW, gear(36, MOD.ratchet, 4.42, 4.8, m.steelBrushed, { bore: 1.0 }), ext(disc(2.8, [[0, 0, 2.3]]), 4.78, 4.84, m.polished, m.polished, .02, 50));
  G('click', ext(strip([[2.6, 9.2, .95], [1.7, 9.6, .7], [.95, 10.35, .22]], [[2.6, 9.2, .4]]), 4.32, 4.75, m.steel, m.polished, .08));
  G('click_spring', ext(strip([[6.2, 12.6, .35], [5.6, 13.2, .16], [4.2, 13.2, .1], [2.9, 12.2, .09], [1.9, 10.6, .09]]), 4.24, 4.5, m.steel, m.polished, .03));

  // Escapement and oscillator
  const ang = Math.atan2(L.N[1], L.N[0]), fork = new THREE.Group();
  fork.add(ext(strip([[-1.35, -2.2, .22], [-.55, -1.2, .3], [0, 0, .42], [-.55, 1.2, .3], [-1.35, 2.2, .22]]), 2.35, 2.55, m.steel, m.polished, .03), ext(strip([[0, 0, .4], [2.4, 0, .2], [3.0, 0, .16]]), 2.35, 2.55, m.steel, m.polished, .03));
  for (const s of [1, -1]) { fork.add(ext(strip([[3.0, 0, .15], [3.35, s * .3, .13], [3.7, s * .34, .1]]), 2.35, 2.55, m.steel, m.polished, .02)); const st = mesh(new THREE.BoxGeometry(1.0, .3, .32), m.ruby); st.position.set(-1.75, s * 2.15, 2.45); st.rotation.z = s * -.35; fork.add(st); }
  fork.add(...arb(.2, .6, 3.0)); at(fork, Pp); fork.rotation.z = ang; spin.pallet_fork = fork; G('pallet_fork', fork);
  G('pallet_bridge', ext(strip([[Pp[0] - .1, Pp[1] + .2, 1.0], [8.0, -5.9, 1.0], [8.9, -7.0, 1.1], [10.7, -9.2, 1.1]], [[...Pp, .55], [8.9, -7.0, .35], [10.7, -9.2, .35]]), 2.68, 2.95, m.geneva, m.polished, .06), jewel(Pp, 2.7, 2.97, m, .54), cyl(.8, 1.2, 2.7, m.polished, 8.9, -7.0), cyl(.8, 1.2, 2.7, m.polished, 10.7, -9.2));
  const bal = new THREE.Group(); { const s = disc(5.15); for (let i = 0; i < 3; i++) { const h = new THREE.Path(), a = i * 2 * PI / 3; h.absarc(0, 0, 4.45, a + .1, a + 2 * PI / 3 - .1, false); h.absarc(0, 0, .85, a + 2 * PI / 3 - .5, a + .5, true); h.closePath(); s.holes.push(h); } bal.add(ext(s, 3.15, 3.55, m.gluc, m.gluc, .06, 70)); }
  bal.add(cyl(.95, 2.75, 2.88, m.steel), cyl(.55, 2.6, 2.7, m.steel), cyl(.26, 1.5, 5.0, m.steel), cyl(.09, 1.1, 5.25, m.steel)); { const ip = cyl(.13, 2.35, 2.8, m.ruby, -.72 * L.N[0], -.72 * L.N[1]); bal.add(ip); }
  at(bal, B); spin.balance = bal;
  const pts = []; for (let i = 0; i <= 620; i++) { const t = i / 620, a = t * 12.5 * 2 * PI; pts.push(new THREE.Vector3((.7 + 2.75 * t) * cos(a), (.7 + 2.75 * t) * sin(a), 0)); }
  const hs = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 1500, .035, 5), M({ color: 0x6d7f9c, roughness: .22 })); const hg = new THREE.Group(); hg.add(hs); at(hg, B); hg.position.z = 4.0; spin.hairspring = hg;
  const foot = L.SCREWS.balance_screw_1, cock = ext(strip([[foot[0], foot[1], 2.4], [10.4, -9.4, 2.3], [10.6, -6.2, 1.75], [B[0], B[1], 1.7]], [[...B, .9], [foot[0], foot[1], .65]]), 4.35, 4.95, m.geneva, m.polished, .14);
  const reg = new THREE.Group(); reg.add(ext(disc(1.55, [[0, 0, 1.12]]), 4.96, 5.1, m.polished), ext(strip([[1.3, .4, .22], [3.0, .9, .14], [3.9, 1.2, .1]]), 4.96, 5.1, m.polished), ext(strip([[1.2, -.6, .2], [2.5, -1.3, .3]]), 5.0, 5.16, m.steel)); at(reg, B); spin.regulator = reg;
  G('balance', bal, hg, cock, cyl(2.1, 1.75, 4.4, m.polished, foot[0], foot[1]), jewel(B, 4.7, 5.12, m, .88), reg);

  // Keyless works and motion work, on the dial side
  G('setting_lever', ext(strip([[-16.2, -3.2, .3], [-15.4, -1.6, .75], [-13.9, -1.3, .45], [-12.7, -1.9, .35]], [[-15.4, -1.6, .35]]), -.55, -.12, m.steel, m.polished));
  const ax = (r0, x0, x1, n, mat) => { const g = new THREE.Group(), c = gearShape(n, 2 * r0 / n, { bore: .45 }); const e = ext(c, 0, x1 - x0, mat, mat, .05); e.rotation.y = PI / 2; e.position.x = x0; g.add(e); return g; };
  const lift = (g) => { g.position.z = -.1; return g; };
  G('winding_pinion', lift(ax(1.05, -13.2, -11.5, 14, m.steel))); { const g = new THREE.Group(); g.add(ax(1.0, -11.2, -10.6, 14, m.steel), ax(1.0, -9.6, -9.0, 14, m.steel)); const c = mesh(new THREE.CylinderGeometry(.62, .62, 1.2, 28), m.steel); c.rotation.z = PI / 2; c.position.x = -10.1; g.add(c); G('sliding_pinion', lift(g)); }
  G('yoke', ext(strip([[-7.6, -5.6, .6], [-8.8, -3.6, .42], [-10.0, -1.5, .32], [-10.1, -.2, .2]], [[-7.6, -5.6, .28]]), -1.0, -.62, m.steel, m.polished));
  G('yoke_spring', ext(strip([[-14.2, -7.8, .3], [-12.6, -8.0, .13], [-10.4, -6.6, .09], [-9.4, -4.6, .09], [-9.35, -3.5, .09]]), -.95, -.65, m.steel, m.polished, .03));
  for (const [id, at2] of [['setting_wheel', SW], ['setting_wheel_2', SW2]]) wheel(id, at2, gear(14, .18, -.75, -.4, m.steel, { bore: .3 }), cyl(.45, -.8, -.05, m.steel));
  wheel('minute_wheel', MW, gear(30, .18, -.75, -.45, m.brass, { bore: .3 }), pinion(8, .18, -1.3, -.76, m.steel), cyl(.28, -1.35, -.05, m.steel));
  G('setting_jumper', ext(strip([[-13.4, -2.6, .45], [-12.6, -4.0, 1.0], [-11.6, -5.6, 1.35], [-9.6, -5.0, 1.1], [-7.9, -2.0, .9], [-6.4, .2, .6]], [[-11.6, -5.6, .4]]), -1.32, -1.05, m.steelBrushed, m.polished, .07));
  wheel('cannon_pinion', C, pinion(10, .18, -.8, -.35, m.steel), ext(disc(.78, [[0, 0, .56]]), -2.75, -.2, m.steel, m.steel, .04));
  wheel('hour_wheel', C, gear(32, .18, -1.28, -1.0, m.brass, { bore: .82 }), ext(disc(1.15, [[0, 0, .82]]), -2.35, -.95, m.brass, m.brass, .04));

  // Dial and hands (seen from the dial side, x is mirrored)
  const face = canvasTex(2048, 2048, (g, w) => { const c = w / 2, k = c / 18.6; const gr = g.createRadialGradient(c * .8, c * .7, 60, c, c, c); gr.addColorStop(0, '#f6f4ee'); gr.addColorStop(1, '#d9d6cd'); g.fillStyle = gr; g.fillRect(0, 0, w, w); g.translate(c, c); g.strokeStyle = g.fillStyle = '#20242c';
    for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * PI / 30); g.fillRect(-(i % 5 ? 2 : 5), -17.6 * k, i % 5 ? 4 : 10, (i % 5 ? .7 : 1.2) * k); g.restore(); }
    g.font = `600 ${2.6 * k}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let h = 1; h <= 12; h++) if (h < 5 || h > 7) g.fillText(h, 14.2 * k * sin(h * PI / 6), -14.2 * k * cos(h * PI / 6));
    g.font = `${.95 * k}px Georgia, serif`; g.fillText('PETITE SECONDE', 0, -7.6 * k); g.font = `${.7 * k}px Georgia, serif`; g.fillText('TRAINING DIAL', 0, -6.3 * k);
    g.translate(0, 8.6 * k); g.fillStyle = 'rgba(120,118,108,.12)'; g.beginPath(); g.arc(0, 0, 4.9 * k, 0, 2 * PI); g.fill(); g.strokeStyle = 'rgba(60,60,60,.25)'; g.lineWidth = 1.5; for (let r = .4; r < 4.8; r += .28) { g.beginPath(); g.arc(0, 0, r * k, 0, 2 * PI); g.stroke(); }
    g.fillStyle = '#20242c'; for (let i = 0; i < 60; i += 5) { g.save(); g.rotate(i * PI / 30); g.fillRect(-2.5, -4.6 * k, 5, .7 * k); g.restore(); } }, true);
  const dg = new THREE.CircleGeometry(18.6, 120); dg.rotateY(PI); const dialFace = mesh(dg, M({ map: face, metalness: .15, roughness: .42 })); dialFace.position.z = -2.07;
  G('dial', ext(disc(18.6, [[...C, 1.3], [...F, .35]]), -2.0, -1.72, m.brass, m.steel, .04, 100), dialFace, cyl(.4, -1.8, .9, m.brass, 15.2, 8.6), cyl(.4, -1.8, .9, m.brass, -15.0, -8.8));
  const hand = (id, pos, len, w, z, bore, tail = 0) => { const s = new THREE.Group(); s.add(ext(strip([...(tail ? [[0, -tail, w * .6]] : []), [0, 0, w * 1.0], [0, len * .5, w], [0, len, .05]], []), z - .16, z, m.blued, m.blued, .04), ext(disc(bore + .55), z - .24, z + .02, m.blued, m.blued, .04)); at(s, pos); spin[id] = s; return G(id, s); };
  hand('hour_hand', C, 9.4, .62, -2.35, .5); hand('minute_hand', C, 15.2, .46, -2.8, .4); hand('seconds_hand', F, 4.3, .13, -2.5, .1, 1.3);

  // Case (generic construction)
  const lathe = (p, mat) => { const g = new THREE.LatheGeometry(p.map(q => V2(...q)), 120); g.rotateX(PI / 2); return mesh(g, mat); };
  const ring = lathe([[18.75, 5.2], [20.0, 5.2], [20.7, 4.2], [21, 2.2], [21, -1.4], [20.3, -3.6], [19.6, -4.0], [18.75, -3.4], [18.75, 5.2]], m.steelBrushed);
  const lug = (sx, sy) => { const e = ext(strip([[sx * 13.1, sy * 16.6, 2.15], [sx * 12.4, sy * 20, 1.8], [sx * 12.1, sy * 24, 1.35]]), -2.4, 2.6, m.steelBrushed, m.polished, .5); return e; };
  const glass = mesh(new THREE.SphereGeometry(60, 80, 12, 0, 2 * PI, 0, .328), m.sapphire); glass.rotation.x = -PI / 2; glass.position.z = 60 - 5.4 - 0; glass.scale.z = 1; glass.castShadow = false;
  const tube = mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.6, 30), m.steel); tube.rotation.z = PI / 2; tube.position.set(-21.4, 0, .1);
  G('case_middle', ring, lug(1, 1), lug(-1, 1), lug(1, -1), lug(-1, -1), glass, tube);
  G('movement_in_case', ext(strip([[14.4, 7.5, .9], [16.7, 8.7, .85]], [[15.5, 8.0, .5]]), 2.05, 2.4, m.steel, m.polished), ext(strip([[-12.3, -10.7, .9], [-14.0, -12.3, .85]], [[-13.2, -11.6, .5]]), 2.05, 2.4, m.steel, m.polished));
  { const st = mesh(new THREE.CylinderGeometry(.42, .42, 12.6, 24), m.steel); st.rotation.z = PI / 2; st.position.set(-14.8, 0, .1); const cr = new THREE.Group(); const c = ext(gearShape(36, .17, { bore: .3 }), 0, 2.6, m.steel, m.steel, .25); c.rotation.y = -PI / 2; cr.add(c); cr.position.set(-22.3, 0, .1); G('stem_crown', st, cr); }
  { const t = mesh(new THREE.TorusGeometry(1.0, .22, 14, 40), m.rubber); t.rotation.y = PI / 2; t.position.set(-22.2, 0, .1); G('crown_gasket', t); }
  { const t = mesh(new THREE.TorusGeometry(19.2, .3, 14, 140), m.rubber); t.position.z = 5.25; G('caseback_gasket', t); }
  { const g = G('caseback', lathe([[15.4, 5.5], [15.4, 6.3], [18.6, 6.3], [19.9, 5.9], [20.1, 5.25], [18.4, 5.2], [18.4, 4.6], [17.6, 4.6], [17.2, 5.5], [15.4, 5.5]], m.steelBrushed)); const w = ext(disc(15.5), 5.75, 6.1, m.sapphire, m.sapphire, .05, 80); w.castShadow = false; g.add(w); for (let i = 0; i < 6; i++) { const a = i * PI / 3, n = mesh(new THREE.BoxGeometry(1.4, .9, .5), M({ color: 0x44474a, roughness: .5 })); n.position.set(18.2 * cos(a), 18.2 * sin(a), 6.15); n.rotation.z = a; g.add(n); } }
  { const g = G('strap'); for (const s of [1, -1]) { const st = ext(poly([V2(-10.3, s * 21.6), V2(10.3, s * 21.6), V2(8.6, s * 58), V2(6, s * 60.5), V2(-6, s * 60.5), V2(-8.6, s * 58)]), -2.4, .4, m.leather, m.leather, .7); g.add(st); const b = mesh(new THREE.CylinderGeometry(.5, .5, 21.4, 16), m.steel); b.rotation.z = PI / 2; b.position.set(0, s * 22.6, -1); g.add(b); } }
  const small = ['escape_wheel', 'fourth_wheel', 'third_wheel', 'centre_wheel', 'pallet_fork', 'pallet_bridge', 'click', 'click_spring', 'crown_ring', 'crown_wheel', 'ratchet_wheel', 'setting_lever', 'winding_pinion', 'sliding_pinion', 'yoke', 'yoke_spring', 'setting_wheel', 'minute_wheel', 'setting_jumper', 'cannon_pinion', 'hour_wheel', 'hour_hand', 'seconds_hand', 'minute_hand', 'crown_gasket', 'setting_wheel_2'];
  return { parts: P, spin, SCREWS: L.SCREWS, OIL: L.OIL, holder: 1, noFlip: ['winding_pinion', 'sliding_pinion'],
    slots: () => { const o = {}; small.forEach((id, i) => o[id] = [34 + (i % 4) * 13.5, -40 + Math.floor(i / 4) * 13]); return Object.assign(o, { movement_in_case: [-60, 40], minute_hand: [70, 34], barrel: [94, -38], balance: [94, -14], train_bridge: [96, 12], barrel_bridge: [96, 38], dial: [132, -26], caseback: [134, 22], caseback_gasket: [134, 22], case_middle: [-58, -6], strap: [-112, 0], stem_crown: [70, 51] }); },
    /** The train at its true ratios, stepped by the escapement. */
    run({ th, e, L: lock, st }) {
      spin.balance.rotation.z = th; spin.hairspring.rotation.z = th * .5; spin.pallet_fork.rotation.z = ang + lock; spin.escape_wheel.rotation.z = -e; const w4 = e * TRAIN.escapePinion / TRAIN.fourth; spin.fourth_wheel.rotation.z = w4; const w3 = w4 * TRAIN.fourthPinion / TRAIN.third; spin.third_wheel.rotation.z = -w3; const wc = w3 * TRAIN.thirdPinion / TRAIN.centre; spin.centre_wheel.rotation.z = wc; spin.barrel.rotation.z = -wc * TRAIN.centrePinion / TRAIN.barrel;
      spin.seconds_hand.rotation.z = w4; if (st.truth.handsDriven) { spin.minute_hand.rotation.z = wc + .9; spin.cannon_pinion.rotation.z = wc; spin.minute_wheel.rotation.z = -wc / 3; spin.hour_hand.rotation.z = wc / 12 - 1.05 + .3; spin.hour_wheel.rotation.z = wc / 12; }
    } };
}
