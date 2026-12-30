// Original synthesised sounds. No recordings are used.
let ctx, out; export const audio = { on: true };
const boot = () => { if (!ctx) { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = .5; out.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); return ctx; };
function hit(t, f, q, g, d, type = 'bandpass') { const n = ctx.createBufferSource(), len = Math.ceil(ctx.sampleRate * d), b = ctx.createBuffer(1, len, ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < len; i++) a[i] = (Math.random() * 2 - 1) * Math.exp(-6 * i / len); n.buffer = b; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const v = ctx.createGain(); v.gain.value = g; n.connect(fl).connect(v).connect(out); n.start(t); }
function tone(t, f, g, d) { const o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.value = f; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(1e-4, t + d); o.connect(v).connect(out); o.start(t); o.stop(t + d); }
export function unlock() { boot(); }
export function play(k, p = 1) {
  if (!audio.on || !ctx || ctx.state !== 'running') return; const t = ctx.currentTime;
  ({ // Unlock, impulse and drop: the three sounds of a lever escapement.
    beat: () => { const g = .05 * p; hit(t, 5200, 7, g * .7, .006); hit(t + .004, 3900, 6, g * .6, .006); hit(t + .010, 6100, 9, g * 1.5, .012); },
    screw: () => { hit(t, 2600, 12, .10, .03); hit(t + .03, 3100, 14, .06, .02); }, tight: () => { hit(t, 1200, 6, .2, .05); tone(t, 640, .03, .06); },
    pick: () => { hit(t, 7400, 14, .16, .03); tone(t, 5200, .02, .05); }, place: () => { hit(t, 3800, 9, .2, .04); tone(t + .01, 2900, .025, .09); },
    bad: () => { hit(t, 900, 2, .3, .09); tone(t, 180, .1, .16); }, snap: () => { hit(t, 2000, 1, .6, .12); tone(t, 1400, .1, .3); }, wind: () => { for (let i = 0; i < 9; i++) hit(t + i * .035, 2900 + i * 25, 10, .13, .015); },
    oil: () => hit(t, 700, 3, .04, .06), back: () => { hit(t, 480, 3, .4, .14); hit(t + .06, 1500, 5, .16, .06); }, bath: () => { for (let i = 0; i < 16; i++) hit(t + i * .07, 300 + Math.random() * 500, 2, .08, .12); }, pump: () => { for (let i = 0; i < 6; i++) hit(t + i * .16, 180, 1.5, .25, .13, 'lowpass'); }, ui: () => hit(t, 3000, 5, .05, .012), cash: () => { tone(t, 1320, .04, .12); tone(t + .08, 1760, .04, .18); },
  })[k]?.();
}
