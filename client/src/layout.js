// Where things sit, in millimetres. x/y as seen from the bridge side, z towards the bridges.
// EDUCATIONAL LAYOUT, not ETA geometry. Centre distances are computed from tooth counts and module so the gears mesh.
export const TRAIN = { barrel: 84, centrePinion: 12, centre: 80, thirdPinion: 10, third: 60, fourthPinion: 8, fourth: 70, escapePinion: 7, escape: 15 };
export const MOD = { barrel: 0.19, centre: 0.155, third: 0.145, fourth: 0.125, ratchet: 0.2 };
const dist = (m, a, b) => m * (a + b) / 2;
export const D = {
  bc: dist(MOD.barrel, TRAIN.barrel, TRAIN.centrePinion), c3: dist(MOD.centre, TRAIN.centre, TRAIN.thirdPinion),
  t4: dist(MOD.third, TRAIN.third, TRAIN.fourthPinion), fe: dist(MOD.fourth, TRAIN.fourth, TRAIN.escapePinion),
};
export const C = [0, 0], F = [0, -8.6];
const ty = -(D.c3 ** 2 - D.t4 ** 2 + F[1] ** 2) / (2 * -F[1]);
export const T = [-Math.sqrt(D.c3 ** 2 - ty ** 2), ty];
const ea = 20 * Math.PI / 180;
export const E = [D.fe * Math.cos(ea), F[1] + D.fe * Math.sin(ea)];
export const N = [0.754, 0.657];
export const P = [E[0] + 3.3 * N[0], E[1] + 3.3 * N[1]];
export const B = [E[0] + 7.8 * N[0], E[1] + 7.8 * N[1]];
const ba = Math.atan2(7.93, -4.5);
export const BA = [D.bc * Math.cos(ba), D.bc * Math.sin(ba)];
const cwd = dist(MOD.ratchet, 56, 36), cwx = -12.2;
export const CW = [cwx, BA[1] - Math.sqrt(cwd ** 2 - (cwx - BA[0]) ** 2)];
export const MW = [-3.12, -1.8], SW = [-8.4, -0.93], SW2 = [-6.33, 0.52]; // two identical setting wheels; SW2 meshes with SW and the minute wheel
export const Z = { plate: [0, 1.2], barrel: 1.35, fourth: 1.45, third: 2.0, escape: 2.4, centre: 2.85, bridge: [3.25, 4.2], wind: 4.32, pallet: 2.35, balance: 3.45, dial: -2.0 };

/** Screws: id -> [x, y, z of the seated head's underside, direction (+1 bridge side, -1 dial side), head radius]. */
export const SCREWS = {
  train_bridge_screw_1: [-10.5, -10.5, 4.2, 1, 1.15], train_bridge_screw_2: [3.4, -13.8, 4.2, 1, 1.15],
  barrel_bridge_screw_1: [-14.3, 9.2, 4.2, 1, 1.15], barrel_bridge_screw_2: [3.2, 15.4, 4.2, 1, 1.15], barrel_bridge_screw_3: [6.5, 5.2, 4.2, 1, 1.15],
  click_screw_1: [2.6, 9.2, 4.75, 1, 0.8], ratchet_screw_1: [BA[0], BA[1], 4.8, 1, 1.5], crown_wheel_screw_1: [CW[0], CW[1], 4.8, 1, 1.4],
  pallet_bridge_screw_1: [8.9, -7.0, 2.95, 1, 0.65], pallet_bridge_screw_2: [10.7, -9.2, 2.95, 1, 0.65],
  balance_screw_1: [10.3, -12.6, 4.6, 1, 1.2], setting_lever_screw_1: [-15.4, -1.6, 1.2, 1, 0.8],
  jumper_screw_1: [-11.6, -5.6, -1.25, -1, 0.8], dial_screw_1: [15.2, 8.6, 1.2, 1, 0.55], dial_screw_2: [-15.0, -8.8, 1.2, 1, 0.55],
  clamp_screw_1: [15.5, 8.0, 2.4, 1, 0.9], clamp_screw_2: [-13.2, -11.6, 2.4, 1, 0.9], caseback_thread_1: null,
};
/** Oil points: id -> [x, y, z, side]. */
export const OIL = {
  escape_pivots: [...E, 4.3, 1], fourth_pivots: [...F, 4.3, 1], third_pivots: [...T, 4.3, 1], centre_pivots: [...C, 4.3, 1], barrel_arbor: [...BA, 4.4, 1],
  crown_ring_seat: [...CW, 4.5, 1], pallet_stones: [E[0] + 1.5, E[1] + 2.6, 2.8, 1], pallet_pivots: [...P, 3.1, 1], balance_jewels: [...B, 5.2, 1],
  setting_lever_pivot: [-15.4, -1.6, -0.9, -1], winding_pinion_teeth: [-12.35, 0.6, -1.5, -1], sliding_pinion_groove: [-10.1, 0.6, -1.5, -1], yoke_pivot: [-7.6, -5.6, -1.2, -1],
  setting_post_1: [...SW, -1.0, -1], setting_post_2: [...SW2, -1.0, -1], jumper_notch: [-13.2, -2.9, -1.5, -1], cannon_friction: [0, 0, -2.9, -1], hour_wheel_seat: [1.5, 0.9, -2.7, -1], stem_points: [-17.9, 0, 4.6, 1],
};
