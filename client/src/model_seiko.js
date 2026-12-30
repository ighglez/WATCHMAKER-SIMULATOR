// Seiko 4R37A and a generic 42 mm case. Procedural and original: no Seiko drawing or CAD is copied. See layout_seiko.js.
import * as THREE from 'three';
import * as L from './layout_seiko.js';
import { M, mats, mesh, ext, circle, disc, cyl, clip, ngon, poly, strip, gearShape, gear, pinion, at, jewel, canvasTex, V2 } from './model.js';
const { PI, cos, sin } = Math;

export function buildSeiko() {
  const m = Object.fromEntries(Object.entries(mats).map(([k, f]) => [k, f()])), P = {}, spin = {};
  m.plate = M({ color: 0xc9c4b4, roughness: .42 }); m.bridge = m.steelBrushed;
  const G = (id, ...ch) => { const g = new THREE.Group(); ch.forEach(c => c && g.add(c)); return P[id] = g; };
  const wheel = (id, pos, ...ch) => { const s = new THREE.Group(); ch.forEach(c => s.add(c)); at(s, pos); spin[id] = s; return G(id, s); };
  const { C, T, E, B, BA, N, FR, SR, H24, MW, DD, WB, WC, WE, DS, TRAIN, MOD, SCREWS: S } = L, Pp = L.P;
  const arb = (r, z0, z1) => [cyl(r, z0 + .3, z1 - .3, m.steel, 0, 0, r, 20), cyl(.11, z0, z1, m.steel, 0, 0, .11, 12)];
  const rect = (x0, y0, x1, y1) => { const p = new THREE.Path(); p.moveTo(x0, y0); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, y0); p.closePath(); return p; };
  const post = (k, z1, r = .55) => cyl(r, .8, z1, m.polished, S[k][0], S[k][1]);

  // Main plate, with a slot for the stem and its wheels
  const ps = disc(13.7, [[...C, .75], [...T, .4], [...E, .4], [...BA, .9], [...B, .6], [...Pp, .32]]); ps.holes.push(rect(-11, -1, -5.5, 1));
  const plate = G('main_plate', ext(ps, 0, .9, m.plate, m.polished, .12, 90)); for (const p of [T, E, Pp]) plate.add(jewel(p, -.02, .92, m, .5)); plate.add(jewel(B, -.06, 1, m, .7));
  plate.add(ext(disc(13.45, [[0, 0, 12.75]]), .85, 1.05, m.polished, m.polished, .04, 90), post('jumper_screw_1', 1.55), post('jumper_screw_2', 1.55), post('centre_bridge_screw_1', 1.7), post('barrel_bridge_screw_1', 2.85), post('barrel_bridge_screw_2', 2.85), post('barrel_bridge_screw_3', 2.85), post('pallet_bridge_screw_1', 1.6), post('pallet_bridge_screw_2', 1.6), cyl(.5, .8, 3.2, m.polished, -7.4, 10.3), cyl(1.2, .8, 2.95, m.polished, S.balance_screw_1[0], S.balance_screw_1[1]));
  for (const p of [H24, MW, DD, WB, WC, WE, DS]) plate.add(cyl(.28, -.62, .1, m.steel, ...p));

  // Setting parts, on the bridge side
  const ax = (r0, x0, x1, n) => { const e = ext(gearShape(n, 2 * r0 / n, { bore: .38 }), 0, x1 - x0, m.steel, m.steel, .04); e.rotation.y = PI / 2; e.position.set(x0, 0, .9); return e; };
  G('date_wheel_a', ax(.78, -6.5, -6.0, 9)); G('winding_pinion', ax(.95, -10.2, -9.2, 16));
  { const c = mesh(new THREE.CylinderGeometry(.55, .55, 1.2, 28), m.steel); c.rotation.z = PI / 2; c.position.set(-7.9, 0, .9); G('clutch_wheel', ax(.85, -8.7, -8.2, 14), ax(.85, -7.6, -7.1, 14), c); }
  G('stop_lever', ext(strip([[-8.2, -1.9, .25], [-7.4, -3.6, .6], [-5.4, -7.2, .35], [-2.6, -8.9, .3], [1.4, -8.9, .28], [4.0, -8.0, .28], [5.1, -6.4, .3]], [[-7.4, -3.6, .3]]), .95, 1.1, m.steel, m.polished, .03), cyl(.26, 1.0, 2.3, m.steel, 5.1, -6.4));
  G('setting_lever', ext(strip([[-11.6, -3.4, .4], [-9.6, -2.6, .7], [-9.0, -1.5, .4], [-9.0, -.6, .25]], [[-9.6, -2.6, .3]]), 1.15, 1.4, m.steel, m.polished, .05), cyl(.2, 1.3, 1.75, m.steel, -11.5, -3.4));
  G('yoke', ext(strip([[-3.6, -9.7, .22], [-5.6, -8.2, .16], [-6.6, -6.2, .2], [-7.0, -4.8, .55], [-7.7, -2.4, .4], [-7.9, -.75, .22]], [[-7.0, -4.8, .25]]), 1.42, 1.56, m.steel, m.polished, .03));
  G('setting_jumper', ext(strip([[-11.9, -4.4, .5], [-10.4, -5.6, 1.1], [-7.9, -6.9, 1.1], [-5.6, -8.2, .7]], [[-10.4, -5.6, .4], [-7.9, -6.9, .4]]), 1.6, 1.8, m.steelBrushed, m.polished, .05), ext(strip([[-10.0, -5.0, .4], [-10.6, -4.0, .22], [-11.2, -3.6, .16]]), 1.6, 1.74, m.steel, m.polished, .03));

  // Going train. The seconds arbor passes through the hollow centre wheel.
  wheel('centre_wheel', C, gear(TRAIN.centre, MOD.centre, 1.0, 1.15, m.brass, { spokes: 4, hub: 1.0, rim: .5, bore: .3 }), ext(gearShape(TRAIN.centrePinion, MOD.barrel, { bore: .3 }), 1.2, 1.66, m.steel), ext(disc(.5, [[0, 0, .3]]), -1.0, 2.1, m.steel, m.steel, .03));
  const club = new THREE.Shape(); { const n = 15, ro = 2, ri = 1.5; for (let i = 0; i < n; i++) { const a = i * 2 * PI / n, s = 2 * PI / n; [[ri, 0], [ri + .08, .42], [ro - .06, .62], [ro, .78], [ro - .1, .84], [ri + .1, .72], [ri, .78]].forEach(([r, t], k) => { const q = [r * cos(a + t * s), r * sin(a + t * s)]; i || k ? club.lineTo(...q) : club.moveTo(...q); }); } club.closePath(); for (let i = 0; i < 4; i++) { const h = new THREE.Path(), a = i * PI / 2; h.absarc(0, 0, 1.22, a + .16, a + PI / 2 - .16, false); h.absarc(0, 0, .5, a + PI / 2 - .4, a + .4, true); h.closePath(); club.holes.push(h); } }
  wheel('escape_wheel', E, ext(club, 1.28, 1.42, m.steel, m.steel, .02), pinion(TRAIN.escapePinion, MOD.fourth, 2.5, 2.8, m.steel), ...arb(.18, .4, 3.15));
  G('centre_bridge', ext(strip([[0, .1, .95], [-.6, -3.4, 2.1], [-.4, -7.6, 1.15]], [[...C, .52], [...T, .75], [-.4, -7.6, .4]]), 1.72, 1.95, m.bridge, m.polished, .05), ext(disc(.85, [[0, 0, .52]]), 1.74, 1.98, m.ruby, m.ruby, .03));
  wheel('barrel', BA, gear(TRAIN.barrel, MOD.barrel, 1.36, 1.62, m.brass, { bore: .4 }), ext(disc(5.6), 1.3, 2.4, m.steelBrushed, m.brass, .1, 60), ext(disc(5.1, [[0, 0, .9]]), 2.36, 2.46, m.steelBrushed, m.steel, .03, 60), cyl(.75, .3, 3.2, m.steel), ext(poly([V2(-.42, -.42), V2(.42, -.42), V2(.42, .42), V2(-.42, .42)]), 3.2, 3.5, m.steel));
  G('click', ext(strip([[-7.4, 10.3, .75], [-6.0, 10.95, .35], [-3, 11.1, .26], [0, 10.9, .24], [1.3, 10.75, .16]], [[-7.4, 10.3, .3]]), 3.22, 3.45, m.steel, m.polished, .04));
  wheel('third_wheel', T, gear(TRAIN.third, MOD.third, 2.0, 2.15, m.brass, { bore: .15 }), pinion(TRAIN.thirdPinion, MOD.centre, .98, 1.6, m.steel), ...arb(.24, .4, 3.15));
  wheel('fourth_wheel', C, gear(TRAIN.fourth, MOD.fourth, 2.56, 2.7, m.brass, { spokes: 4, hub: .9, rim: .5, bore: .15 }), pinion(TRAIN.fourthPinion, MOD.third, 1.98, 2.5, m.steel), cyl(.2, -2.4, 2.9, m.steel), cyl(.13, -3.2, -2.4, m.steel), cyl(.12, 2.9, 3.18, m.steel));

  // Barrel and train wheel bridge. It leaves the balance side and the click edge open.
  let bb = clip(ngon(13.1), 0, 1, 9.7); bb = clip(bb, .92, -.39, 5.25); bb = clip(bb, .1, -1, 11.2);
  const bs = ['barrel_bridge_screw_1', 'barrel_bridge_screw_2', 'barrel_bridge_screw_3'].map(k => S[k]), LV = [-11.5, -3.4];
  const bridge = G('barrel_bridge', ext(poly(bb, [[...BA, .85], [...T, .7], [...E, .7], [...C, .55], ...bs.map(s => [s[0], s[1], .45]), [...LV, .8]]), 2.85, 3.2, m.bridge, m.polished, .12, 40), ...[T, E, C].map(p => jewel(p, 2.9, 3.24, m, .7)), ext(disc(1.35, [[0, 0, 1.0]]), 3.1, 4.2, m.polished, m.polished, .08), cyl(1.0, 3.2, 4.72, m.steel));
  { const g1 = gear(16, .16, 3.22, 3.42, m.steel, { bore: .3, wolf: true }), g2 = gear(12, .16, 3.22, 3.42, m.steel, { bore: .3, wolf: true }); at(g1, [-6.6, 2.0]); at(g2, [-7.6, 0]); bridge.add(g1, g2, cyl(.35, 3.2, 3.5, m.steel, -6.6, 2.0), cyl(.35, 3.2, 3.5, m.steel, -7.6, 0), ext(strip([[-10, 1.2, .5], [-9, 2.2, .14], [-7.9, 2.9, .1]]), 3.2, 3.34, m.steel, m.polished, .02)); }
  for (const k of ['auto_bridge_screw_1', 'auto_bridge_screw_2']) bridge.add(cyl(.5, 3.15, 3.72, m.polished, S[k][0], S[k][1]));

  // Self-winding work: off-centre pin -> two-armed pawl lever -> fine-toothed second wheel -> ratchet wheel
  { const d = [SR[0] - FR[0], SR[1] - FR[1]], l = Math.hypot(...d), u = [d[0] / l, d[1] / l], v = [-u[1], u[0]], q = (a, b) => [FR[0] + u[0] * a + v[0] * b, FR[1] + u[1] * a + v[1] * b], g = new THREE.Group();
    for (const s of [1, -1]) g.add(ext(strip([[...q(0, s * .3), .55], [...q(2.4, s * 1.5), .4], [...q(l - 5, s * 2.75), .3], [...q(l - 1.2, s * 3.3), .24], [...q(l - .2, s * (s > 0 ? 2.95 : 2.9)), .13]]), 3.56, 3.72, m.steel, m.polished, .03));
    g.add(ext(disc(.95, [[0, 0, .4]], ...FR), 3.555, 3.725, m.steel, m.polished, .03)); spin.pawl_lever = g; G('pawl_lever', g); }
  { const s = gearShape(54, .1, { bore: .75 }); s.holes.push(circle(1.32, -.38, .36)); wheel('first_reduction', FR, ext(s, 3.8, 3.98, m.brass, m.brass, .02, 24), cyl(.3, 3.2, 4.0, m.steel), cyl(.38, 3.5, 3.8, m.steel, .3, 0)); }
  wheel('ratchet_wheel', BA, gear(60, MOD.ratchet, 3.26, 3.5, m.steelBrushed, { bore: .6, wolf: true }), ext(disc(2.7, [[0, 0, 2.2]]), 3.48, 3.53, m.polished, m.polished, .01, 50));
  wheel('second_reduction', SR, gear(90, .064, 3.56, 3.74, m.brass, { bore: .2 }), pinion(10, MOD.ratchet, 3.26, 3.54, m.steel), cyl(.2, 3.1, 4.15, m.steel));
  const A1 = S.auto_bridge_screw_1, A2 = S.auto_bridge_screw_2;
  G('auto_bridge', ext(strip([[A1[0], A1[1], 1.2], [2.8, 6.3, 1.1], [-.6, 6.6, 1.2], [...SR, 1.3], [-5.6, 2.6, 1.1], [A2[0], A2[1], 1.2]], [[A1[0], A1[1], .85], [A2[0], A2[1], .85], [...SR, .55]]), 4.02, 4.26, m.bridge, m.polished, .06), jewel(SR, 4.04, 4.28, m, .54), ...[A1, A2].map(a => { const g = ext(disc(.9, [[0, 0, .4]]), 3.72, 3.95, m.polished); return at(g, a); }));

  // Escapement and oscillator
  const ang = Math.atan2(N[1], N[0]), fork = new THREE.Group(), z0 = 1.26, z1 = 1.44;
  fork.add(ext(strip([[-1.04, -1.7, .18], [-.42, -.92, .24], [0, 0, .33], [-.42, .92, .24], [-1.04, 1.7, .18]]), z0, z1, m.steel, m.polished, .02), ext(strip([[0, 0, .32], [1.85, 0, .15], [2.3, 0, .13]]), z0, z1, m.steel, m.polished, .02));
  for (const s of [1, -1]) { fork.add(ext(strip([[2.3, 0, .12], [2.58, s * .24, .1], [2.85, s * .27, .08]]), z0, z1, m.steel, m.polished, .015)); const st = mesh(new THREE.BoxGeometry(.78, .24, .26), m.ruby); st.position.set(-1.35, s * 1.66, 1.35); st.rotation.z = s * -.35; fork.add(st); }
  fork.add(...arb(.16, .4, 1.88)); at(fork, Pp); fork.rotation.z = ang; spin.pallet_fork = fork; G('pallet_fork', fork);
  const p1 = S.pallet_bridge_screw_1, p2 = S.pallet_bridge_screw_2;
  G('pallet_bridge', ext(strip([[p1[0], p1[1], .85], [...Pp, .8], [6.4, -1.4, .65], [p2[0], p2[1], .85]], [[...Pp, .45], [p1[0], p1[1], .32], [p2[0], p2[1], .32]]), 1.62, 1.85, m.bridge, m.polished, .05), jewel(Pp, 1.64, 1.88, m, .44));
  const bal = new THREE.Group(); { const s = disc(3.9); for (let i = 0; i < 3; i++) { const h = new THREE.Path(), a = i * 2 * PI / 3; h.absarc(0, 0, 3.35, a + .1, a + 2 * PI / 3 - .1, false); h.absarc(0, 0, .7, a + 2 * PI / 3 - .5, a + .5, true); h.closePath(); s.holes.push(h); } bal.add(ext(s, 2.02, 2.36, m.gluc, m.gluc, .05, 70)); }
  bal.add(cyl(.75, 1.86, 1.96, m.steel), cyl(.22, 1.2, 3.1, m.steel), cyl(.08, .5, 3.4, m.steel), cyl(.11, 1.25, 1.9, m.ruby, -.56 * N[0], -.56 * N[1])); at(bal, B); spin.balance = bal;
  const pts = []; for (let i = 0; i <= 620; i++) { const t = i / 620, a = t * 12.5 * 2 * PI; pts.push(new THREE.Vector3((.55 + 2.05 * t) * cos(a), (.55 + 2.05 * t) * sin(a), 0)); }
  const hg = new THREE.Group(); hg.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 1500, .028, 5), M({ color: 0x6d7f9c, roughness: .22 }))); at(hg, B); hg.position.z = 2.66; spin.hairspring = hg;
  const f = S.balance_screw_1, dot = [3.35, -7.05];
  const cock = ext(strip([[3.4, -7.3, .75], [f[0], f[1], 1.7], [7.4, -8.4, 1.7], [B[0], B[1], 1.4]], [[...B, .75], [f[0], f[1], .5]]), 2.98, 3.4, m.bridge, m.polished, .1);
  const reg = new THREE.Group(); reg.add(ext(disc(1.3, [[0, 0, .95]]), 3.41, 3.52, m.polished), ext(strip([[1.1, .3, .2], [2.4, .7, .15], [2.9, .85, .24]]), 3.41, 3.52, m.polished), ext(strip([[1.0, -.6, .2], [2.0, -1.3, .32]]), 3.44, 3.56, m.steel)); at(reg, B);
  G('balance', bal, hg, cock, jewel(B, 3.2, 3.52, m, .73), reg, cyl(.2, 3.38, 3.46, m.gluc, ...dot));

  // Oscillating weight: thin plate, heavy rim, ball bearing. Its gear drives the first reduction wheel.
  const half = (r0, r1, a0 = PI, a1 = 2 * PI) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); s.closePath(); return s; };
  { const web = half(1.9, 11.6, PI + .06, 2 * PI - .06); for (const a of [4.2, 5.2]) { const h = new THREE.Path(); h.absarc(0, 0, 7.4, a - .26, a + .26, false); h.absarc(0, 0, 6.2, a + .26, a - .26, true); h.closePath(); web.holes.push(h); }
    const s = new THREE.Group(); s.add(ext(web, 4.55, 4.72, m.steelBrushed, m.polished, .03, 60), ext(half(10.4, 13.2), 3.75, 4.95, m.steelBrushed, m.polished, .1, 90), ext(disc(2.6, [[0, 0, 1.05]]), 4.5, 4.78, m.polished, m.polished, .05), ext(gearShape(70, .1, { bore: 1.45 }), 3.8, 3.98, m.steel, m.steel, .02), ext(disc(2.2, [[0, 0, 1.45]]), 3.9, 4.55, m.steel, m.steel, .03));
    for (let i = 0; i < 7; i++) { const b = mesh(new THREE.SphereGeometry(.2, 14, 10), m.polished); b.position.set(1.72 * cos(i * PI * 2 / 7), 1.72 * sin(i * PI * 2 / 7), 4.78); s.add(b); }
    spin.rotor = s; G('rotor', s); }

  // Calendar and motion work, on the dial side
  { const s = new THREE.Shape(); s.absarc(0, 0, 14.4, 0, 2 * PI); s.holes.push(circle(0, 0, 12.05)); G('dial_spacer', ext(s, -1.7, -.05, M({ color: 0x3a3d40, metalness: 0, roughness: .6 }), undefined, .1, 100)); }
  wheel('cannon_pinion', C, ext(gearShape(14, .125, { bore: .52 }), -.5, -.1, m.steel, m.steel, .03), ext(disc(.66, [[0, 0, .52]]), -2.72, -.1, m.steel, m.steel, .03));
  { const fin = ext(strip([[0, 0, .7], [1.5, .5, .35], [2.35, .5, .22]]), -.64, -.47, m.steel, m.polished, .03); wheel('day24_wheel', H24, gear(52, .1, -.44, -.22, m.brass, { bore: .28 }), fin, cyl(.42, -2.32, -.2, m.steel)); }
  wheel('date_driving_wheel', DD, gear(18, .1, -.86, -.66, m.brass, { bore: .28 }), pinion(14, .1, -.64, -.22, m.steel));
  wheel('minute_wheel', MW, gear(42, .125, -.5, -.3, m.brass, { bore: .28 }), pinion(10, .14, -.9, -.52, m.steel));
  wheel('hour_wheel', C, gear(40, .14, -.88, -.68, m.brass, { bore: .7 }), ext(disc(.95, [[0, 0, .7]]), -2.36, -.66, m.brass, m.brass, .03));
  wheel('date_setting_wheel', DS, gear(8, .28, -.86, -.6, m.steel, { bore: .28, wolf: true }), pinion(10, .2, -.5, -.2, m.steel));
  for (const [id, p] of [['date_wheel_b', WB], ['date_wheel_c', WC], ['date_wheel_e', WE]]) wheel(id, p, gear(10, .2, -.46, -.2, m.steel, { bore: .28 }), cyl(.4, -.52, -.18, m.steel));
  const g1 = S.corrector_guard_screw_1, g2 = S.corrector_guard_screw_2;
  G('corrector_guard', ext(strip([[g1[0], g1[1], .8], [...WB, .8], [...WC, .75], [-3.1, -2.4, .45], [g2[0], g2[1], .75]], [[g1[0], g1[1], .32], [g2[0], g2[1], .32]]), -.62, -.52, m.steelBrushed, m.polished, .02));
  G('date_jumper', ext(strip([[4.4, -5.7, .75], [1.8, -7.35, .32], [-.6, -8.0, .17], [-2.0, -8.2, .16], [-2.35, -8.45, .1]], [[4.4, -5.7, .3]]), -.88, -.7, m.steel, m.polished, .03));
  { const s = new THREE.Shape(), n = 31; s.absarc(0, 0, 11.8, 0, 2 * PI); const h = new THREE.Path(); for (let i = n - 1; i >= 0; i--) { const a = i * 2 * PI / n, w = 2 * PI / n; [[8.95, .72], [8.45, .55], [8.45, .45], [8.95, .28]].forEach(([r, t], k) => { const q = [r * cos(a + t * w), r * sin(a + t * w)]; i === n - 1 && !k ? h.moveTo(...q) : h.lineTo(...q); }); } h.closePath(); s.holes.push(h);
    const tex = canvasTex(2048, 2048, (g, w) => { const c = w / 2, k = c / 11.8; g.translate(c, c); g.beginPath(); g.arc(0, 0, 11.8 * k, 0, 2 * PI); g.arc(0, 0, 9.05 * k, 0, 2 * PI, true); g.fillStyle = '#f4f2ea'; g.fill(); g.fillStyle = '#15171a'; g.font = `700 ${1.55 * k}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let d = 1; d <= 31; d++) { const th = .75 * PI - (d - 1) * 2 * PI / 31; g.save(); g.translate(L.WINDOW * 1.045 * k * sin(th), -L.WINDOW * 1.045 * k * cos(th)); g.rotate(th + PI); g.scale(.86, 1); g.fillText(d, 0, 0); g.restore(); } }, true);
    const fg = new THREE.CircleGeometry(11.8, 120); fg.rotateY(PI); const face = mesh(fg, M({ map: tex, metalness: 0, roughness: .5, alphaTest: .5 })); face.position.z = -.985; wheel('date_dial', C, ext(s, -.98, -.72, m.brass, m.brass, .02, 100), face); }
  { const s = disc(9.0, [[...C, 1.4], [...H24, .75], ...[1, 2, 3, 4].map(i => { const q = S['date_guard_screw_' + i]; return [q[0], q[1], .34]; }), [...DS, 1.1], [-5.3, 1.2, 1.5]]); G('date_guard', ext(s, -1.18, -1.05, m.steelBrushed, m.polished, .02, 90)); }

  // Dial and hands (seen from the dial side, x is mirrored)
  const R = 15.6, win = [L.WINDOW * 1.045 * sin(.75 * PI), -L.WINDOW * 1.045 * cos(.75 * PI)], sub = [-H24[0], -H24[1]]; // canvas axes: x right, y down
  const face = canvasTex(2048, 2048, (g, w) => { const c = w / 2, k = c / R; g.translate(c, c); g.beginPath(); g.arc(0, 0, R * k, 0, 2 * PI); const gr = g.createRadialGradient(-300, -300, 50, 0, 0, c); gr.addColorStop(0, '#2a2d31'); gr.addColorStop(1, '#101214'); g.fillStyle = gr; g.fill();
    g.fillStyle = '#e9ebe6'; for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * PI / 30); g.fillRect(-(i % 5 ? 2 : 4), -15.2 * k, i % 5 ? 4 : 8, (i % 5 ? .55 : .9) * k); g.restore(); }
    for (let h = 0; h < 12; h++) { if (h === 10 || h === 4 || h === 5) continue; g.save(); g.rotate(h * PI / 6); g.fillStyle = '#cfd3cf'; g.fillRect(-.55 * k, -13.8 * k, 1.1 * k, 2.6 * k); g.fillStyle = '#eef6df'; g.fillRect(-.36 * k, -13.6 * k, .72 * k, 2.2 * k); g.restore(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e4e6e2'; g.font = `600 ${.95 * k}px Arial, sans-serif`; g.fillText('AUTOMATIC', 0, 6.2 * k); g.font = `${.7 * k}px Arial, sans-serif`; g.fillText('24 HOURS · TRAINING DIAL', 0, 7.5 * k);
    g.save(); g.translate(sub[0] * k, sub[1] * k); g.fillStyle = '#1b1e21'; g.beginPath(); g.arc(0, 0, 3.9 * k, 0, 2 * PI); g.fill(); g.strokeStyle = '#aeb4b2'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#e4e6e2'; g.font = `600 ${.82 * k}px Arial, sans-serif`; for (let i = 0; i < 24; i++) { const a = i * PI / 12; if (i % 6 === 0) g.fillText(i || 24, 2.75 * k * sin(a), -2.75 * k * cos(a)); else { g.save(); g.rotate(a); g.fillRect(-1.5, -3.6 * k, 3, .5 * k); g.restore(); } } g.restore();
    g.save(); g.translate(win[0] * k, win[1] * k); g.rotate(-PI / 4); g.fillStyle = '#d6d9d5'; g.fillRect(-1.5 * k, -1.15 * k, 3 * k, 2.3 * k); g.globalCompositeOperation = 'destination-out'; g.fillRect(-1.3 * k, -.95 * k, 2.6 * k, 1.9 * k); g.restore(); for (const [x, y, r] of [[0, 0, 1.05], [...sub, .5]]) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x * k, y * k, r * k, 0, 2 * PI); g.fill(); g.restore(); } }, true);
  { const s = disc(R, [[...C, 1.05], [...H24, .5]]), h = new THREE.Path(), u = [Math.SQRT1_2, Math.SQRT1_2], c = [-win[0], -win[1]]; [[-1.35, -1], [-1.35, 1], [1.35, 1], [1.35, -1]].forEach(([a, b], i) => { const q = [c[0] - a * u[0] + b * u[0], c[1] + a * u[1] + b * u[1]]; i ? h.lineTo(...q) : h.moveTo(...q); }); h.closePath(); s.holes.push(h);
    const fg = new THREE.CircleGeometry(R, 120); fg.rotateY(PI); const o = mesh(fg, M({ map: face, metalness: .1, roughness: .38, clearcoat: .4, alphaTest: .5 })); o.position.z = -2.0; G('dial', ext(s, -1.99, -1.72, m.brass, m.steel, .03, 100), o); }
  const hand = (id, pos, len, w, z, bore, tail, mat) => { const s = new THREE.Group(); s.add(ext(strip([...(tail ? [[0, -tail, w * .8]] : []), [0, 0, w], [0, len * .8, w], [0, len, .05]]), z - .14, z, mat, mat, .03), ext(disc(bore + .45), z - .2, z + .02, mat, mat, .03)); if (w > .3) s.add(ext(strip([[0, len * .3, w * .55], [0, len * .82, w * .55]]), z - .17, z - .1, m.lume, m.lume, .02)); at(s, pos); spin[id] = s; return G(id, s); };
  m.lume = M({ color: 0xe8f2d6, metalness: 0, roughness: .6 }); m.sec = M({ color: 0xc8372d, metalness: .2, roughness: .4 });
  hand('h24_hand', H24, 2.6, .16, -2.18, .2, .7, m.polished); hand('hour_hand', C, 8.4, .62, -2.2, .8, 0, m.polished); hand('minute_hand', C, 12.9, .48, -2.58, .55, 0, m.polished); hand('seconds_hand', C, 13.6, .1, -2.98, .15, 3.4, m.sec);

  // Case (generic construction, 42 mm) with a wide inner ring around the dial, a plain holding ring, and a bracelet
  const lathe = (p, mat) => { const g = new THREE.LatheGeometry(p.map(q => V2(...q)), 120); g.rotateX(PI / 2); return mesh(g, mat); };
  const ring = lathe([[18.75, 5.6], [20.0, 5.6], [20.8, 4.4], [21, 2.2], [21, -1.8], [20.2, -4.2], [19.4, -4.7], [18.6, -4.3], [15.7, -2.15], [15.7, -2.0], [18.75, -2.0], [18.75, 5.6]], m.steelBrushed);
  const lug = (sx, sy) => ext(strip([[sx * 13.4, sy * 16.4, 2.3], [sx * 12.9, sy * 20, 1.9], [sx * 12.6, sy * 23.6, 1.5]]), -2.6, 2.4, m.steelBrushed, m.polished, .5);
  const glass = ext(disc(18.9), -5.0, -4.2, m.sapphire, m.sapphire, .15, 90); glass.castShadow = false;
  const tube = mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.6, 30), m.steel); tube.rotation.z = PI / 2; tube.position.set(-21.4, 0, .9);
  G('case_middle', ring, lug(1, 1), lug(-1, 1), lug(1, -1), lug(-1, -1), glass, tube);
  { const s = disc(18.5, [[0, 0, 13.85]]); G('movement_in_case', ext(s, -1.5, .3, M({ color: 0xd8d6ce, metalness: 0, roughness: .65 }), undefined, .15, 90)); }
  { const st = mesh(new THREE.CylinderGeometry(.33, .33, 16.6, 24), m.steel); st.rotation.z = PI / 2; st.position.set(-13.9, 0, .9); const c = ext(gearShape(40, .16, { bore: .3 }), 0, 2.8, m.steel, m.steel, .25); c.rotation.y = -PI / 2; c.position.set(-22.3, 0, .9); G('stem_crown', st, c); }
  { const t = mesh(new THREE.TorusGeometry(1.0, .22, 14, 40), m.rubber); t.rotation.y = PI / 2; t.position.set(-22.2, 0, .9); G('crown_gasket', t); }
  { const t = mesh(new THREE.TorusGeometry(19.2, .3, 14, 140), m.rubber); t.position.z = 5.65; G('caseback_gasket', t); }
  { const g = G('caseback', lathe([[14.4, 6.0], [14.4, 6.8], [18.4, 6.8], [19.9, 6.4], [20.1, 5.7], [18.4, 5.6], [18.4, 5.1], [17.4, 5.1], [17.0, 6.0], [14.4, 6.0]], m.steelBrushed)), w = ext(disc(14.5), 6.2, 6.6, m.sapphire, m.sapphire, .05, 80); w.castShadow = false; g.add(w); for (let i = 0; i < 6; i++) { const a = i * PI / 3, n = mesh(new THREE.BoxGeometry(1.4, .9, .5), M({ color: 0x44474a, roughness: .5 })); n.position.set(18.0 * cos(a), 18.0 * sin(a), 6.65); n.rotation.z = a; g.add(n); } }
  { const g = G('strap'); for (const s of [1, -1]) { for (let i = 0; i < 9; i++) { const y = s * (21.4 + i * 4.1), w = 10.6 - i * .16; for (const [a, b, mt] of [[-w, -4.2, m.steelBrushed], [-4.0, 4.0, m.polished], [4.2, w, m.steelBrushed]]) g.add(ext(poly([V2(a, y), V2(b, y), V2(b, y + s * 3.8), V2(a, y + s * 3.8)]), -2.2 + i * .02, .5, mt, mt, .35)); } const b = mesh(new THREE.CylinderGeometry(.5, .5, 21.4, 16), m.steel); b.rotation.z = PI / 2; b.position.set(0, s * 22.6, -.9); g.add(b); } }

  const step = 2 * PI / 31;
  return { parts: P, spin, SCREWS: S, OIL: L.OIL, holder: .757,
    slots: () => { const o = {}, big = { movement_in_case: [-60, 40], case_middle: [-58, -6], strap: [-112, 0], barrel_bridge: [97, -37], date_guard: [96, -13], main_plate: [96, 0], barrel: [97, 9], auto_bridge: [96, 26], balance: [96, 43], dial: [134, -36], date_dial: [134, -2], dial_spacer: [134, -2], rotor: [134, 27], caseback: [133, 27], caseback_gasket: [133, 27], stem_crown: [66, 53] };
      Object.keys(P).filter(k => !big[k]).forEach((k, i) => o[k] = [28 + (i % 5) * 11.8, -47 + Math.floor(i / 5) * 13.2]); return Object.assign(o, big); },
    /** Resting positions that follow the state: hands, date and the alignment hole. */
    pose(st) { const h = st.shownHour ?? 0; this.h0 = h; this.w0 = null; if (!st.truth.running) this.show(h); const d = st.w.dateSet ? Math.floor(st.minutes / 1440) % 31 : 6; this.date = d * step; spin.first_reduction.userData.a = st.w.aligned ? 0 : 2.2; },
    show(h) { spin.hour_hand.rotation.z = h * PI / 6; spin.minute_hand.rotation.z = (h % 1) * 2 * PI; spin.h24_hand.rotation.z = h * PI / 12; },
    run({ th, e, L: lock, st }) {
      const w4 = e * TRAIN.escapePinion / TRAIN.fourth, w3 = w4 * TRAIN.fourthPinion / TRAIN.third, wc = w3 * TRAIN.thirdPinion / TRAIN.centre; spin.balance.rotation.z = th; spin.hairspring.rotation.z = th * .5; spin.pallet_fork.rotation.z = ang + lock; spin.escape_wheel.rotation.z = -e;
      spin.fourth_wheel.rotation.z = spin.seconds_hand.rotation.z = w4; spin.third_wheel.rotation.z = -w3; spin.centre_wheel.rotation.z = wc; spin.barrel.rotation.z = -wc * TRAIN.centrePinion / TRAIN.barrel; this.w0 ??= wc;
      if (st.truth.handsDriven) { this.show(this.h0 + (wc - this.w0) / (2 * PI)); spin.cannon_pinion.rotation.z = wc; spin.minute_wheel.rotation.z = -wc / 3; spin.hour_wheel.rotation.z = wc / 12; }
    },
    always(dt, scene) {
      const k = 1 - Math.exp(-dt * 5); spin.date_dial.rotation.z += (this.date - spin.date_dial.rotation.z) * k; const fr = spin.first_reduction, s = scene.swing || 0;
      if (s > 0) { scene.swing = s - dt; const a = Math.sin(s * 3.1) * 2.4 * Math.min(1, s); spin.rotor.rotation.z = a; fr.rotation.z = -a * 3.5 / 2.7; const x = .3 * (cos(fr.rotation.z) - 1), y = .3 * sin(fr.rotation.z); spin.pawl_lever.position.set(x, y, 0); this.sr = (this.sr || 0) + Math.abs(y - (this.y0 || 0)) / 2.9; this.y0 = y; if (scene.st.truth.autoWinds) { spin.second_reduction.rotation.z = this.sr * 3; spin.ratchet_wheel.rotation.z = -this.sr / 2; } }
      else { spin.rotor.rotation.z *= 1 - k; spin.pawl_lever.position.multiplyScalar(1 - k); fr.rotation.z += ((fr.userData.a || 0) - fr.rotation.z) * k; }
    } };
}
