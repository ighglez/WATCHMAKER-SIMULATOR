import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { computeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';
import { buildParts, screwMesh, mats } from './model.js';
import { SCREWS, OIL, TRAIN } from './layout.js';

THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree; THREE.Mesh.prototype.raycast = acceleratedRaycast;

// Tray slots in world mm [x, z].
const SLOT = {}; const small = ['escape_wheel', 'fourth_wheel', 'third_wheel', 'centre_wheel', 'pallet_fork', 'pallet_bridge', 'click', 'click_spring', 'crown_ring', 'crown_wheel', 'ratchet_wheel', 'setting_lever', 'winding_pinion', 'sliding_pinion', 'yoke', 'yoke_spring', 'setting_wheel', 'minute_wheel', 'setting_jumper', 'cannon_pinion', 'hour_wheel', 'hour_hand', 'seconds_hand', 'minute_hand', 'crown_gasket', 'setting_wheel_2'];
small.forEach((id, i) => SLOT[id] = [34 + (i % 4) * 13.5, -40 + Math.floor(i / 4) * 13]);
Object.assign(SLOT, { movement_in_case: [-60, 40], minute_hand: [70, 34], barrel: [94, -38], balance: [94, -14], train_bridge: [96, 12], barrel_bridge: [96, 38], dial: [132, -26], caseback: [134, 22], caseback_gasket: [134, 22], case_middle: [-58, -6], strap: [-112, 0], stem_crown: [70, 51] });

/** A dark studio with softboxes. Polished metal only looks like metal when it has something bright AND something dark to reflect. */
function studio() {
  const s = new THREE.Scene(), room = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true })), pos = room.geometry.attributes.position, col = [];
  for (let i = 0; i < pos.count; i++) { const k = (pos.getY(i) / 50 + 1) / 2, v = .10 + .22 * k; col.push(v, v * 1.02, v * 1.05); } room.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); s.add(room);
  const box = (w, h, x, y, z, p, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(p), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(26, 13, -14, 27, -16, 9, 0xfff5e8); box(9, 26, 26, 20, -4, 5, 0xe8f0ff); box(30, 5, 0, 16, 30, 4); box(5, 18, -30, 10, 8, 4, 0xfff0dc); box(12, 12, 4, 36, 6, 2.2); return s;
}

export class Scene {
  constructor(el) {
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .92; el.appendChild(r.domElement); this.el = el;
    const s = this.s = new THREE.Scene(); s.background = new THREE.Color(0x39423e); s.environment = new THREE.PMREMGenerator(r).fromScene(studio(), .012).texture; s.environmentIntensity = .9;
    this.cam = new THREE.PerspectiveCamera(32, 1, 3, 1200);
    this.ctl = new OrbitControls(this.cam, r.domElement); Object.assign(this.ctl, { enableDamping: true, dampingFactor: .12, maxPolarAngle: 1.5, minDistance: 9, maxDistance: 420, zoomSpeed: .8 });
    const key = new THREE.DirectionalLight(0xfff3e4, 1.7); key.position.set(-60, 120, -50); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 10, far: 320 }); key.shadow.bias = -.0004; key.shadow.normalBias = .06; key.shadow.radius = 5; s.add(key, key.target); this.key = key;
    const fill = new THREE.DirectionalLight(0xdfeaff, .25); fill.position.set(80, 60, 60); s.add(fill);
    this.bench();
    this.pivot = new THREE.Group(); s.add(this.pivot); this.flipQ = new THREE.Quaternion();
    const { parts, spin } = buildParts(); this.parts = parts; this.spin = spin; this.info = {};
    for (const [id, g] of Object.entries(parts)) { s.add(g); const b = new THREE.Box3().setFromObject(g); this.info[id] = { c: b.getCenter(new THREE.Vector3()), min: b.min.z, max: b.max.z, hand: id.endsWith('_hand') || ['hour_wheel', 'setting_jumper', 'yoke', 'yoke_spring', 'setting_lever', 'minute_wheel', 'cannon_pinion', 'setting_wheel', 'setting_wheel_2'].includes(id), r: b.getSize(new THREE.Vector3()).length() / 2, t: 1, where: null }; g.traverse(o => { if (o.isMesh) { o.userData.part = id; o.geometry.computeBoundsTree(); } }); }
    this.screws = {}; for (const [k, v] of Object.entries(SCREWS)) if (v) { const g = screwMesh(v[4], k.startsWith('crown_wheel') ? 'left' : ''); g.traverse(o => { if (o.isMesh) { o.userData.screw = k; } }); s.add(g); this.screws[k] = { g, v, ang: Math.random() * 3, out: 0, vis: true }; }
    this.oil = {}; for (const [k, v] of Object.entries(OIL)) { const m = new THREE.Mesh(new THREE.TorusGeometry(.95, .1, 10, 36), new THREE.MeshBasicMaterial({ color: 0xffd23c, depthTest: false, transparent: true })); m.renderOrder = 9; m.userData.oil = k; const hit = new THREE.Mesh(new THREE.CircleGeometry(1.3, 20), new THREE.MeshBasicMaterial({ visible: false, side: 2 })); hit.userData.oil = k; const g = new THREE.Group(); g.add(m, hit); g.visible = false; s.add(g); this.oil[k] = { g, m, v }; }
    this.seat = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.2, 40), new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: .9, depthTest: false, side: 2 })); this.seat.renderOrder = 9; this.seat.visible = false; s.add(this.seat);
    this.ray = new THREE.Raycaster(); this.mouse = new THREE.Vector2(9, 9); this.hl = new Set(); this.time = 0; this.slow = 1; this.truth = {}; this.beatN = 0;
    this.view('watch', true); addEventListener('resize', () => this.size()); this.size();
  }
  bench() {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#5d6d66'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 26000; i++) { const v = 76 + Math.random() * 44 | 0; g.fillStyle = `rgba(${v},${v + 12},${v + 6},.22)`; g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2); }
    g.strokeStyle = 'rgba(225,235,229,.16)'; g.lineWidth = 1; for (let i = 0; i <= 1024; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.6, 1.6); t.anisotropy = 8;
    const box = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.receiveShadow = o.castShadow = true; this.s.add(o); return o; };
    box(416, 2, 256, 10, -7.2, 0, new THREE.MeshPhysicalMaterial({ map: t, roughness: .85 })); // cutting-mat surface, 10 mm grid
    box(900, 10, 520, 10, -13.4, 0, new THREE.MeshPhysicalMaterial({ color: 0x8a6a4a, roughness: .55, clearcoat: .25 }));
    const tray = new THREE.MeshPhysicalMaterial({ color: 0xb9beba, roughness: .5, clearcoat: .4 }); box(134, 1, 112, 88, -5.9, 2, tray);
    for (const [w, d, x, z] of [[134, 1.6, 88, -54], [134, 1.6, 88, 58], [1.6, 112, 21.4, 2], [1.6, 112, 154.6, 2], [1, 112, 81.5, 2], [1, 112, 112.5, 2]]) box(w, 2.4, d, x, -4.8, z, tray);
    const ring = new THREE.Mesh(new THREE.LatheGeometry([[15.6, -6.2], [23, -6.2], [23, -4.2], [19.2, -1.8], [18.5, -1.8], [18.5, -2.6], [15.6, -2.6], [15.6, -6.2]].map(p => new THREE.Vector2(...p)), 90), new THREE.MeshPhysicalMaterial({ color: 0x2d3a55, roughness: .5, clearcoat: .3 })); ring.receiveShadow = ring.castShadow = true; this.s.add(ring); this.holder = ring;
  }
  size() { const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; this.r.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  view(k, snap) {
    const wide = Math.max(1, 1.25 / (this.cam.aspect || 1.6)), v = { watch: [0, 105, 42, 0, 0, 0], movement: [0, 86, 27, 0, 0, 1], tray: [88, 250, 60, 88, -5, 0], bench: [30, 380, 130, 30, -5, 0], macro: [4, 24, 13, 4, 3, 2] }[k];
    const t = new THREE.Vector3(...v.slice(3)), p = new THREE.Vector3(...v.slice(0, 3)).sub(t).multiplyScalar(wide).add(t); this.fly = { p, t }; if (snap) { this.cam.position.copy(p); this.ctl.target.copy(t); this.fly = null; }
  }
  focus(id, screw) { const o = screw && this.screws[screw] ? this.screws[screw].g : this.parts[id]; if (!o) return; const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()), r = screw && this.screws[screw] ? 5 : Math.max(5, this.info[id].r); const d = r * 3.4 + 12; this.fly = { t: c, p: c.clone().add(new THREE.Vector3(0, d * .93, d * .36)) }; }
  /** Mirror the simulation state: where every part and screw is. */
  sync(st, first) {
    this.st = st; const w = st.w; this.truth = st.truth; const cased = w.p.movement_in_case.in; this.cased = cased;
    const dialUp = cased ? !!this.peek : w.up === 'dial'; this.flipTo = dialUp ? Math.PI : 0; this.holder.visible = !cased;
    for (const [id, i] of Object.entries(this.info)) { const p = w.p[id]; let where = p.in ? 'home' : 'tray'; if (id === 'case_middle') where = cased ? 'home' : 'tray'; if (id === 'crown_gasket' && p.in && !w.p.stem_crown.in) where = 'stem'; if (p.lost) where = 'lost'; if (i.where !== where) { i.from = i.where && !first ? this.parts[id].matrixWorld.clone() : null; i.t = i.from ? 0 : 1; i.where = where; } this.parts[id].visible = where !== 'lost'; }
    for (const [k, q] of Object.entries(this.screws)) { const x = w.s[k]; q.vis = x.in; if (q.out !== x.out) { q.ang += (q.out - x.out) * 2 * Math.PI; q.out = x.out; } }
  }
  matHL(m, on) { if (!on) return m.userData.base || m; const b = m.userData.base || m; if (!b.userData.hl) { const h = b.clone(); h.userData = { base: b }; h.emissive = new THREE.Color(0x2f6bff); h.emissiveIntensity = .55; b.userData.hl = h; } return b.userData.hl; }
  mark(o, on) { o.traverse(x => { if (x.isMesh) x.material = Array.isArray(x.material) ? x.material.map(m => this.matHL(m, on)) : this.matHL(x.material, on); }); }
  highlight(list) { const n = new Set(list.filter(Boolean)); for (const o of this.hl) if (!n.has(o)) this.mark(o, false); for (const o of n) if (!this.hl.has(o)) this.mark(o, true); this.hl = n; }
  pick() {
    this.ray.setFromCamera(this.mouse, this.cam); const hits = this.ray.intersectObjects(this.s.children, true);
    for (const h of hits) { const u = h.object.userData; let v = h.object, vis = true; while (v) { vis = vis && v.visible; v = v.parent; } if (!vis) continue; if (u.oil) return { oil: u.oil }; }
    for (const h of hits) { const u = h.object.userData; let v = h.object, vis = true; while (v) { vis = vis && v.visible; v = v.parent; } if (!vis) continue; if (h.object.material.opacity < .2 && u.part) { if (this.st.w.p.caseback.in && u.part === 'caseback') return { part: 'caseback' }; continue; } if (u.screw) return { screw: u.screw }; if (u.part && u.part !== this.carry) return { part: u.part }; }
    return {};
  }
  startCarry(id) { this.carry = id; this.view('movement'); }
  /** Displacement (mm) of the carried part from its true seat. */
  carryOffset() { return this.disp ? Math.hypot(this.disp.x, this.disp.y) : 99; }
  frame(dt) {
    this.time += dt; if (this.fly) { const k = 1 - Math.exp(-dt * 6); this.cam.position.lerp(this.fly.p, k); this.ctl.target.lerp(this.fly.t, k); if (this.cam.position.distanceTo(this.fly.p) < .3) this.fly = null; } this.ctl.update();
    const base = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2); this.fa = (this.fa ?? 0) + ((this.flipTo || 0) - (this.fa ?? 0)) * (1 - Math.exp(-dt * 8)); const fq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.fa);
    this.pivot.quaternion.copy(base).multiply(fq); this.pivot.position.y = Math.sin(Math.min(this.fa, Math.PI)) * 14; this.pivot.updateMatrixWorld(true);
    this.animate(dt);
    const q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), m = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1);
    this.key.target.position.copy(this.ctl.target); this.key.position.copy(this.ctl.target).add(new THREE.Vector3(-60, 120, -50));
    for (const [id, i] of Object.entries(this.info)) {
      const g = this.parts[id]; g.matrixAutoUpdate = false;
      if (id === this.carry) { // held in the tweezers, sliding over the plane of its seat
        const h = i.c.clone(); h.applyMatrix4(this.pivot.matrixWorld); this.ray.setFromCamera(this.mouse, this.cam); const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -h.y), hit = this.ray.ray.intersectPlane(pl, v.clone()); if (hit) { const loc = hit.applyMatrix4(this.pivot.matrixWorld.clone().invert()); this.disp = new THREE.Vector2(loc.x - i.c.x, loc.y - i.c.y); }
        const d = this.disp || new THREE.Vector2(20, 0), up = this.st.w.up === 'dial' ? -1 : 1, near = Math.max(0, Math.min(1, (d.length() - .4) / 4)); g.matrix.copy(this.pivot.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(d.x, d.y, up * (.8 + 2.4 * near))); i.t = 1; i.from = null;
        this.seat.visible = this.showSeat; this.seat.position.copy(h); this.seat.position.y += 2; this.seat.rotation.x = -Math.PI / 2; const s = Math.max(1.2, Math.min(6, i.r * .5)); this.seat.scale.setScalar(s); this.seat.material.color.set(d.length() < .6 ? 0x5dff9a : d.length() < 1.2 ? 0xffd23c : 0xff6b4a); g.matrixWorldNeedsUpdate = true; continue;
      }
      if (i.where === 'home') m.copy(this.pivot.matrixWorld); else { const [x, z] = SLOT[id] || [120, 0], over = id === 'dial' || i.hand; const flat = id === 'stem_crown' || id === 'crown_gasket'; m.compose(v.set(x - i.c.x, (id === 'case_middle' || id === 'strap' || id === 'movement_in_case' ? -6.2 : -5.4) - i.min + (id === 'caseback' ? .7 : 0), z + i.c.y), base, one); if (over) { m.compose(v.set(x + i.c.x, -5.4 + i.max, z + i.c.y), base.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI)), one); } if (flat) m.elements[13] += .1; if (i.where === 'stem') m.compose(v.set(SLOT.stem_crown[0] - this.info.stem_crown.c.x, -5.3 - this.info.stem_crown.min, SLOT.stem_crown[1] + this.info.stem_crown.c.y), base, one); }
      if (i.t < 1 && i.from) { i.t = Math.min(1, i.t + dt * 1.9); const e = i.t * i.t * (3 - 2 * i.t), p0 = new THREE.Vector3(), q0 = new THREE.Quaternion(); i.from.decompose(p0, q0, sc); m.decompose(v, q, sc); v.lerpVectors(p0, v.clone(), e); v.y += Math.sin(e * Math.PI) * 16; q.slerpQuaternions(q0, q.clone(), e); m.compose(v, q, one); }
      g.matrix.copy(m); g.matrixWorldNeedsUpdate = true;
    }
    if (!this.carry) this.seat.visible = false;
    for (const x of Object.values(this.screws)) { const [px, py, pz, dir] = x.v; x.g.visible = x.vis; if (!x.vis) continue; x.a = (x.a ?? x.ang) + (x.ang - (x.a ?? x.ang)) * .3; x.o = (x.o ?? x.out) + (x.out - (x.o ?? x.out)) * .3; m.makeTranslation(px, py, pz + dir * x.o * .45).multiply(new THREE.Matrix4().makeRotationX(dir < 0 ? Math.PI : 0)).multiply(new THREE.Matrix4().makeRotationZ(-x.a * dir)); x.g.matrixAutoUpdate = false; x.g.matrix.copy(this.pivot.matrixWorld).multiply(m); x.g.matrixWorldNeedsUpdate = true; }
    for (const [k, o] of Object.entries(this.oil)) { o.g.visible = !!this.showOil?.has(k); if (!o.g.visible) continue; const [x, y, z, d] = o.v; o.g.matrixAutoUpdate = false; const s = 1 + .12 * Math.sin(this.time * 5); o.g.matrix.copy(this.pivot.matrixWorld).multiply(m.makeTranslation(x, y, z + d * .3)).multiply(new THREE.Matrix4().makeScale(s, s, 1)); o.g.matrixWorldNeedsUpdate = true; }
    if (this.headless) this.s.updateMatrixWorld(); else this.r.render(this.s, this.cam);
  }
  /** Runs the train at its true ratios, stepped by the escapement. */
  animate(dt) {
    const t = this.truth, sp = this.spin; if (!t?.running) return; const f = t.freqHz, A = t.amplitude * Math.PI / 180; this.ph = (this.ph || 0) + dt * this.slow * f * 2 * Math.PI;
    const th = A * Math.sin(this.ph); sp.balance.rotation.z = th; sp.hairspring.rotation.z = th * .5; sp.hairspring.scale.setScalar(1 - .012 * th); const n = Math.floor(this.ph / Math.PI), fr = (this.ph / Math.PI) % 1, b = n + Math.min(1, fr / .09);
    if (n !== this.beatN) { this.beatN = n; this.onBeat?.(n); }
    const L = .087 * (n % 2 ? 1 : -1); sp.pallet_fork.rotation.z = Math.atan2(.657, .754) + (fr < .09 ? -L + 2 * L * fr / .09 : L);
    const e = b * Math.PI / TRAIN.escape; sp.escape_wheel.rotation.z = -e; const w4 = e * TRAIN.escapePinion / TRAIN.fourth; sp.fourth_wheel.rotation.z = w4; const w3 = w4 * TRAIN.fourthPinion / TRAIN.third; sp.third_wheel.rotation.z = -w3; const wc = w3 * TRAIN.thirdPinion / TRAIN.centre; sp.centre_wheel.rotation.z = wc; sp.barrel.rotation.z = -wc * TRAIN.centrePinion / TRAIN.barrel;
    sp.seconds_hand.rotation.z = w4; if (t.handsDriven) { sp.minute_hand.rotation.z = wc + .9; sp.cannon_pinion.rotation.z = wc; sp.minute_wheel.rotation.z = -wc / 3; sp.hour_hand.rotation.z = wc / 12 - 1.05 + .3; sp.hour_wheel.rotation.z = wc / 12; }
  }
}
