// Seiko 4R37A bench layout, in millimetres. x/y as seen from the bridge side, stem at -x, 12 o'clock at +y, z towards the bridges.
// EDUCATIONAL LAYOUT, not Seiko geometry. Only the 27.4 mm diameter, the part list and the rough arrangement come from the guide.
export const TRAIN = { barrel: 90, centrePinion: 12, centre: 75, thirdPinion: 10, third: 80, fourthPinion: 10, fourth: 84, escapePinion: 7, escape: 15 };
export const MOD = { barrel: 0.1365, centre: 0.1, third: 8.5 / 90, fourth: 0.085, ratchet: 0.12 };
const pol = (r, deg, o = [0, 0]) => [o[0] + r * Math.cos(deg * Math.PI / 180), o[1] + r * Math.sin(deg * Math.PI / 180)];
export const C = [0, 0], BA = pol(MOD.barrel * 51, 80), T = pol(4.25, 245), E = pol(MOD.fourth * 45.5, -45);
export const N = pol(1, -9), P = pol(2.54, -9, E), B = pol(6, -9, E);
export const FR = [0.4, -6.2], SR = pol(4.2, 200, BA), H24 = pol(5.2, 30), MW = [0.9, -3.38], DD = [1.31, 3.46];
export const WB = [-6.2, 1.4], WC = [-5.2, -0.45], WE = [-4.7, -2.5], DS = [-6.1, -4.1];
export const WINDOW = 9.9; // radius of the date numerals, shown at half past four

/** Screws: id -> [x, y, z of the seated head's underside, direction, head radius]. */
export const SCREWS = {
  jumper_screw_1: [-10.4, -5.6, 1.8, 1, 0.7], jumper_screw_2: [-7.9, -6.9, 1.8, 1, 0.7], centre_bridge_screw_1: [-0.4, -7.6, 1.95, 1, 0.7],
  barrel_bridge_screw_1: [7.9, 8.6, 3.2, 1, 0.95], barrel_bridge_screw_2: [-6.2, -9.6, 3.2, 1, 0.95], barrel_bridge_screw_3: [-10.6, 4.4, 3.2, 1, 0.95],
  pallet_bridge_screw_1: [4.5, -5.6, 1.85, 1, 0.6], pallet_bridge_screw_2: [7.3, 0.4, 1.85, 1, 0.6], balance_screw_1: [5.2, -9.9, 3.4, 1, 0.95],
  ratchet_screw_1: [...BA, 3.5, 1, 1.0], auto_bridge_screw_1: [6.0, 3.9, 3.95, 1, 0.7], auto_bridge_screw_2: [-6.3, -3.6, 3.95, 1, 0.7], rotor_screw_1: [0, 0, 4.78, 1, 0.9],
  corrector_guard_screw_1: [-7.0, 3.2, -0.62, -1, 0.55], corrector_guard_screw_2: [-3.3, -5.6, -0.62, -1, 0.55],
  date_guard_screw_1: [6.6, -2.6, -1.18, -1, 0.65], date_guard_screw_2: [3.0, 7.0, -1.18, -1, 0.65], date_guard_screw_3: [-4.2, 6.4, -1.18, -1, 0.65], date_guard_screw_4: [-1.2, -6.9, -1.18, -1, 0.65],
  caseback_thread_1: null,
};
/** Oil points: id -> [x, y, z, side]. */
export const OIL = {
  winding_pinion_teeth: [-9.7, 0, 2.0, 1], clutch_groove: [-7.9, 0, 2.0, 1], stop_lever_contact: [-3.2, -8.4, 1.3, 1], setting_lever_pivot: [-9.6, -2.6, 1.6, 1],
  centre_pivots: [0, 0, 2.4, 1], escape_pivots: [...E, 1.9, 1], barrel_arbor: [...BA, 3.3, 1], third_pivots: [...T, 2.9, 1], fourth_pivots: [0, 0, 3.4, 1],
  crown_gears: [-6.6, 2.0, 3.5, 1], cap_jewels: [...T, 3.5, 1], first_reduction_arbor: [...FR, 4.3, 1], pallet_stones: [P[0] - 1.3, P[1] + 1.7, 1.9, 1], pallet_pivots: [...P, 2.1, 1], balance_jewels: [...B, 3.8, 1],
  second_reduction_teeth: [SR[0] - 1.6, SR[1] + 1.4, 4.0, 1], rotor_bearing: [1.6, 0.9, 5.2, 1],
  cannon_friction: [0, 0, -2.8, -1], minute_post: [...MW, -1.2, -1], date_posts: [...WC, -0.8, -1], date_jumper_tip: [-2.1, -8.1, -1.1, -1], stem_points: [-15.5, 0, 3.4, 1],
};
