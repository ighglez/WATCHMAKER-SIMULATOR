// Plays complete services with real mouse input only. Usage: node test/play.mjs [complaintType] [lang] [tissot_t119|seiko_ssa065]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import path from 'node:path';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
const type = +(process.argv[2] ?? 0), lang = process.argv[3] || 'en', watch = process.argv[4] || 'tissot_t119', sk = watch !== 'tissot_t119', out = process.env.SHOTS;
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.addInitScript(l => { try { localStorage.setItem('ws_lang', l); } catch {} }, lang);
await p.goto('file://' + path.resolve(import.meta.dirname, '../dist/index.html')); await p.waitForFunction('window.__ws');
// Own the full workshop, so any complaint can be solved. Everything after this is clicks.
{ await p.click(`#panel [data-a=new_job][data-w=${watch}]`); if (await p.evaluate(() => __ws.st.watch) !== watch) throw new Error('job picker'); await p.evaluate(() => { const s = __ws.cmd('save'); s.job = null; __ws.cmd('load', { state: s }); }); }
await p.evaluate(([ty, watch]) => { const w = __ws, s = w.cmd('save'); s.cash = 5000; s.equipment = ['microscope', 'cleaner', 'tester']; w.act('load', { state: s }); w.cmd('new_job', { type: ty, watch }); w.act('view', {}, true); w.scene.headless = true; }, [type, watch]);
setTimeout(() => { console.log('TIMEOUT at step', n, last.slice(0, 120)); process.exit(1); }, 85000).unref();
const st = () => p.evaluate(() => ({ h: __ws.st.hint, tool: __ws.ui.tool })), click = s => p.click(s, { timeout: 5000 }), settle = () => p.evaluate(() => { const s = __ws.scene; if (s.fly) { s.cam.position.copy(s.fly.p); s.ctl.target.copy(s.fly.t); s.fly = null; } for (let i = 0; i < 12; i++) s.frame(.1); });
const tool = async k => click(`#tools [data-a=tool][data-k=${k}]`);
/** A screen point where the pointer really hits this part or oil point. */
const spot = (kind, id) => p.evaluate(([kind, id]) => { const s = __ws.scene, r = s.r.domElement.getBoundingClientRect(), keep = s.mouse.clone(); let best = null; const N = 50, c = []; for (let i = 1; i < N; i++) for (let j = 1; j < N; j++) c.push([i, j, (i - N / 2) ** 2 + (j - N / 2) ** 2]); c.sort((a, b) => a[2] - b[2]); for (const [i, j] of c) { s.mouse.set(i / N * 2 - 1, 1 - j / N * 2); if (s.pick()[kind] === id) { best = [r.left + i / N * r.width, r.top + j / N * r.height]; break; } } s.mouse.copy(keep); return best; }, [kind, id]);
const fail = async m => { console.log('FAIL', m, errs); if (out) await p.screenshot({ path: `${out}/${sk ? "s" : ""}fail${type}.png` }); await b.close(); process.exit(1); };
let n = 0, last = '', rep = 0; const t0 = Date.now(), seen = {};
for (; n < 600; n++) {
  const { h } = await st(), key = JSON.stringify(h) + await p.evaluate(() => JSON.stringify([__ws.st.w.s[__ws.st.hint.screw], __ws.st.w.wound, __ws.st.w.index, __ws.st.w.beat, Object.values(__ws.st.w.p).map(x => [x.in, x.dirt, x.seen])])); rep = key === last ? rep + 1 : 0; last = key; if (rep > 2) await fail('stuck at ' + JSON.stringify(h) + ' ' + await p.textContent('#msg')); seen[h.step] = (seen[h.step] || 0) + 1;
  if (h.step === 'deliver') break;
  if (h.step === 'diagnose') { await click('#top [data-k=timing]'); await p.fill('#lift', sk ? '53' : '44'); await click('[data-a=measure]'); }
  else if (h.step === 'quote') { await click('#top [data-k=job]'); await p.fill('#quote', '230'); await click('[data-a=quote]'); }
  else if (h.step === 'let_down') await click('[data-a=letdown]');
  else if (h.step === 'flip') { await click('[data-a=flip]'); await settle(); }
  else if (['unscrew', 'tighten', 'release_stem'].includes(h.step)) { await click('[data-a=show]'); const dir = (h.step === 'tighten' ? 1 : -1) * (h.left ? -1 : 1), q = `#panel [data-s=${h.screw}][data-hold="${dir}"]`; await p.locator(q).scrollIntoViewIfNeeded(); for (let i = 0; i < 24; i++) { const s = await p.evaluate(k => __ws.st.w.s[k], h.screw); if (h.step === 'tighten' ? s.torque >= .5 : s.out >= (h.free ?? 1)) break; await p.locator(q).dispatchEvent('pointerdown', { bubbles: true }); await p.evaluate(() => dispatchEvent(new Event('pointerup'))); } }
  else if (h.step === 'remove') { await click('[data-a=show]'); await tool(h.tool); await settle(); let s = await spot('part', h.part); if (!s) { await click('#views [data-k=bench]'); await settle(); s = await spot('part', h.part); } if (!s) await fail('cannot see ' + h.part); await p.mouse.move(...s); await p.mouse.click(...s); await settle(); }
  else if (h.step === 'install') { await click('#top [data-k=bench]'); await click(`#panel [data-a=carry][data-p=${h.part}]`); await settle(); const s = await p.evaluate(id => { const s = __ws.scene, c = s.info[id].c.clone().applyMatrix4(s.pivot.matrixWorld).project(s.cam), r = s.r.domElement.getBoundingClientRect(); return [r.left + (c.x + 1) / 2 * r.width, r.top + (1 - c.y) / 2 * r.height]; }, h.part); await p.mouse.move(...s); await p.mouse.click(...s); await settle(); }
  else if (['inspect', 'inspect_fine'].includes(h.step)) { await click('[data-a=show]'); await click('#panel [data-a=inspect][data-w=microscope]'); }
  else if (h.step === 'replace' || h.step === 'exchange') { await click('[data-a=show]'); await click('#panel [data-g=genuine]'); }
  else if (h.step === 'clean') { await click('#top [data-k=bench]'); await click('[data-a=clean][data-m=machine]'); await click('[data-a=clean][data-m=gentle]'); await click('[data-a=blow]'); }
  else if (h.step === 'demag') await click('[data-a=demag]');
  else if (h.step === 'wind') await click('#tools [data-a=wind]');
  else if (h.step === 'oil') { await tool('oiler'); await click(`#tools [data-a=oil][data-o="${h.oil}"]`); await click('#views [data-k=movement]'); await settle(); const s = await spot('oil', h.point); if (!s) await fail('no oil marker ' + h.point); await p.mouse.move(...s); await p.mouse.down(); await p.waitForTimeout(930); await p.mouse.up(); }
  else if (h.step === 'beat') { await click('#top [data-k=timing]'); const v = await p.evaluate(() => __ws.st.w.beat); await click(`[data-a=stud][data-v="${(v > 0 ? '-' : '') + (Math.abs(v) >= .5 ? '.5' : '.1')}"]`); }
  else if (h.step === 'rate') { await click('#top [data-k=timing]'); await click('[data-a=measure]'); const v = await p.evaluate(() => __ws.ui.reading.rate); await click(`[data-a=reg][data-v="${(v > 0 ? '-' : '') + (Math.abs(v) >= 14 ? 20 : 3)}"]`); }
  else if (h.step === 'press_lever' || h.step === 'align') await click(`#tools [data-a=${h.step}]`);
  else if (h.step === 'wear') { await click('#top [data-k=timing]'); await click('[data-a=wear]'); }
  else if (h.step.startsWith('set_')) { await click('#top [data-k=timing]'); await click(`[data-a=set][data-w=${{ set_safe: 'safe', set_date: 'date', set_time: 'now' }[h.step]}]`); }
  else if (h.step === 'pressure') { await click('#top [data-k=water]'); await p.fill('#bar', sk ? '10' : '5'); await click('[data-a=press][data-m=dry]'); }
  else await fail('unhandled ' + h.step);
  if (out && n === 60) await p.evaluate(() => { __ws.scene.headless = false; __ws.scene.frame(0); __ws.scene.headless = true; }), await p.screenshot({ path: `${out}/${sk ? "s" : ""}mid${type}.png` });
}
await click('#top [data-k=job]'); await click('[data-a=deliver]'); const r = await p.evaluate(() => __ws.st.history.at(-1)); if (out) await p.screenshot({ path: `${out}/${sk ? "s" : ""}report${type}.png` });
console.log(`${watch} type ${type}: ${n} steps, ${((Date.now() - t0) / 1000).toFixed(0)} s, score ${r.score}, net ${r.net}`, JSON.stringify(seen), errs); await b.close(); process.exit(r.score >= 94 && !errs.length ? 0 : 1);
