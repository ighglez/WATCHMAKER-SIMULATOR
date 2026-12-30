import createCore from './ws-core.js';
import eta from '../../data/movements/eta_6498_1.json';
import seiko from '../../data/movements/seiko_4r37a.json';
import tissot from '../../data/watches/tissot_t119.json';
import ssa065 from '../../data/watches/seiko_ssa065.json';
import sources from '../../data/sources.json';
import catalogue from '../../data/catalogue.json';
import missing from '../../data/missing_documentation.json';
import { Scene } from './scene.js';
import { audio, play, unlock } from './audio.js';
import { i18n, t, has, pick } from './i18n.js';

const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const MV = { [eta.id]: eta, [seiko.id]: seiko }, WATCH = { [tissot.id]: tissot, [ssa065.id]: ssa065 };
let watch, movement, DEF, SCR, OILP;
/** Points every lookup at the watch now on the bench. */
function use(id) {
  watch = WATCH[id]; movement = MV[watch.movement]; DEF = {}; SCR = {}; OILP = {}; for (const p of [...movement.parts, ...watch.parts]) DEF[p.id] = p;
  for (const p of Object.values(DEF)) { for (const s of p.screws) for (let i = 1; i <= s.n; i++) SCR[`${s.id}_${i}`] = { ...s, part: p.id }; for (const l of p.lube) OILP[l.id] = { ...l, part: p.id }; }
}
const SRC = Object.fromEntries(sources.sources.map(s => [s.id, s])), nm = id => pick(DEF[id]?.name) || id;
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } } };
i18n.lang = store.get('ws_lang') || ((navigator.language || '').startsWith('es') ? 'es' : 'en');

const core = await createCore();
core.ccall('ws_init', 'number', ['string', 'string', 'number'], [JSON.stringify([eta, seiko]), JSON.stringify([tissot, ssa065]), (Date.now() % 1e6) | 1]);
const cmd = (op, a = {}) => JSON.parse(core.ccall('ws_command', 'string', ['string'], [JSON.stringify({ op, ...a })]));
let st; const ui = { tab: 'job', tool: 'loupe', driver: 1.6, oil: '9010', sel: null, screw: null, hover: {}, pos: 'DU', lift: 52, bar: 5, lib: 'how', reading: null, wr: null, quote: 240 };
const scene = new Scene($('#stage'));
/** Reads the state again and shows it. A different watch brings its own parts, screws and oils. */
function refresh(first) {
  st = cmd('view'); const other = watch?.id !== st.watch;
  if (other) { use(st.watch); scene.use(movement.id, DEF); Object.assign(ui, { sel: null, screw: null, hover: {}, show: null, reading: null, wr: null, oil: movement.lubricants[0].id, bar: watch.facts.water_resistance_bar.v }); }
  scene.sync(st, first || other);
}
refresh(true); scene.onBeat = () => { if (ui.tab === 'timing' || scene.cam.position.distanceTo(scene.ctl.target) < 95) play('beat', st.truth.amplitude / 300); };

const TOOLS = ['loupe', 'microscope', 'tweezers', 'screwdriver', 'case_wrench', 'springbar_tool', 'hand_tool', 'cannon_tool', 'oiler'];
const title = w => w.model.startsWith(w.maker) ? w.model : `${w.maker} ${w.model}`;
const money = v => (v < 0 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US'), num = (v, d = 1) => Number(v).toFixed(d).replace('-', '−'), badge = s => `<span class="b ${s}">${t(s)}</span>`;
const list = a => [].concat(a).map(nm).join(', ');
let msgT; function say(text, err) { if (!text) return; const m = $('#msg'); m.textContent = text; m.className = 'show' + (err ? ' err' : ''); clearTimeout(msgT); msgT = setTimeout(() => m.className = '', err ? 5200 : 2800); }

/** Send a command, refresh everything and report the outcome in words. */
function act(op, a = {}, quiet) {
  const r = cmd(op, a); refresh();
  const p = { ...r }; if (r.need != null) p.need = typeof r.need === 'number' ? r.need : has('e_' + r.need) ? t('e_' + r.need) : t(r.need); if (r.by) p.by = nm(r.by); if (r.missing) p.missing = list(r.missing); if (Array.isArray(r.parts)) p.parts = list(r.parts); p.part = a.part ? nm(a.part) : ''; if (r.offset) p.offset = num(r.offset); if (r.fault) p.fault = t('f_' + r.fault); if (r.id) p.id = t('e_' + r.id); if (r.price) p.price = Math.round(r.price); if (r.hours != null) p.hours = num(r.hours, 0); if (r.to != null) { p.from = num(r.from, 0); p.to = num(r.to, 0); }
  let text = t('c_' + r.code, p); if (r.code === 'screw_just_sheared' && r.left) text = t('sheared_left'); if (r.code === 'installed' && r.missing) text = t('installedMissing', p); if (r.warn) text = t('w_' + r.warn);
  if (r.code === 'error') text = r.what; const bad = !r.ok || !!r.warn || ['leak', 'water_entered', 'no_signal', 'too_tight', 'worn_bad'].includes(r.code);
  if (!quiet || bad) say(text, bad);
  play(r.warn === 'power_released' || r.code === 'screw_just_sheared' ? 'snap' : !r.ok ? 'bad' : { removed: a.part === 'caseback' ? 'back' : 'pick', installed: a.part === 'caseback' ? 'back' : 'place', cleaned: 'bath', oiled: 'oil', wound: 'wind', fully_wound: 'wind', wr_pass: 'pump', leak: 'pump', below_rating: 'pump', quote_ok: 'cash', delivered: 'cash', bought: 'cash', turned: 'screw', screw_free: 'screw', stem_released: 'screw', tight: 'tight', too_tight: 'tight' }[r.code] || 'ui');
  render(); return r;
}

// ---------- panels ----------
const src = a => a?.length ? `<p class="dim">${t('sources')}: ${a.map(i => SRC[i] ? `<a href="${esc(SRC[i].url)}" target="_blank" rel="noopener">${esc(SRC[i].title)}</a>${SRC[i].official ? ' (' + t('official') + ')' : ''}` : '').join('; ')}</p>` : `<p class="dim">${t('noSource')}</p>`;
function partCard() {
  const id = ui.sel; if (!id || !DEF[id]) return `<p class="dim">${t('nothing')}</p>`; const d = DEF[id], p = st.w.p[id], pro = st.mode === 'pro';
  const cond = p.known && p.fault ? `<span class="no">${t('f_' + p.fault)}</span>` : p.seen ? `<span class="ok">${t('c_inspect_ok').replace('.', '')}</span>` : t('unknown'); const needs = d.needs.filter(n => !DEF[n].fixed);
  let h = `<h2>${esc(pick(d.name))}</h2><p>${esc(pick(d.fn))}</p><table><tr><th>${t('partno')}</th><td>${d.no ? `${esc(d.no)} ${badge(d.noStatus)}${d.page ? `<br><span class="dim">${movement.document}, p. ${d.page}</span>` : ''}` : badge('unverified')}</td></tr><tr><th>${t('condition')}</th><td>${cond}${d.side !== 'case' && d.clean !== 'none' ? `, ${p.dirt > .3 ? t('dirty') : t('cleanP')}`.toLowerCase() : ''}</td></tr>${needs.length && !pro ? `<tr><th>${t('under')}</th><td>${list(needs)} ${badge(d.needsStatus)}</td></tr>` : ''}</table>`;
  h += `<div class="row"><button data-a="inspect" data-w="loupe">${t('examine')}: ${t('loupe').toLowerCase()}</button><button data-a="inspect" data-w="microscope">${t('microscope')}</button></div>`;
  if (d.screws.length) { h += `<h3>${t('screws')}</h3>`; for (const s of d.screws) for (let i = 1; i <= s.n; i++) { const k = `${s.id}_${i}`, q = st.w.s[k], on = ui.screw === k; h += `<div class="card"${on ? ' style="border-color:var(--blue)"' : ''}><div class="row" style="margin-top:0"><b class="grow">${s.code ? s.code + ' ' : ''}${s.n > 1 ? `${i}/${s.n}` : ''}</b>${s.thread === 'left' && !pro ? `<span class="b partial">${t('leftThread')}</span>` : ''}${badge(s.s)}</div>${q.sheared ? `<span class="no">${t('sheared')}</span>` : q.in ? `<div class="dim">${num(q.out)} ${t('turnsOut')}. ${t('torque')}</div><div class="meter"><i style="width:${Math.min(100, q.torque / 1.75 * 100)}%"></i><s style="left:28.6%;width:42.8%"></s></div><div class="row"><button class="grow" data-hold="-1" data-s="${k}">↺ ${t('ccw')}</button><button class="grow" data-hold="1" data-s="${k}">↻ ${t('cw')}</button></div>` : `<span class="dim">${t('c_screw_not_fitted')}</span>`}</div>`; } h += `<p class="dim">${t('wheelHint')}</p>`; }
  if (d.lube.length) h += `<h3>${t('oilpts')}</h3><table>${d.lube.map(l => `<tr><td>${esc(pick(l.name))}${l.qty ? `<br><span class="dim">${pick(l.qty)}</span>` : ''}</td><td>${pro ? '' : l.ok.length ? l.ok.map(o => movement.lubricants.find(x => x.id === o).name.replace('Moebius ', '')).join(' / ') : t('dryPoint')} ${badge(l.s)}</td></tr>`).join('')}</table>`;
  if (!p.in && !d.fixed && d.price) h += `<h3>${t('replace')}</h3><div class="row"><button data-a="replace" data-g="genuine">${t('genuine')} ${money(d.price)}</button><button data-a="replace" data-g="used">${t('used')} ${money(d.price * .55)}</button>${movement.variants.includes(id) ? `<button data-a="replace" data-g="variant">${t('variant')} ${money(d.price * .8)}</button>` : ''}</div>`;
  return h + src([...new Set([...(d.noSrc || []), ...(d.needsSrc || []), ...d.screws.flatMap(s => s.src), ...d.lube.flatMap(l => l.src)])]);
}
const panels = {
  job() {
    const j = st.job; if (!j) return `<h2>${t('job')}</h2><p>${t('noJob')}</p><button class="pri" data-a="new_job">${t('takeIn')}</button><p class="dim" style="margin-top:10px">${t('takeInPick')}</p><div class="row">${Object.values(WATCH).map(w => `<button data-a="new_job" data-w="${w.id}">${esc(title(w))}</button>`).join('')}</div>${histT()}`;
    let h = `<h2>${t('job')} ${j.id}</h2><table><tr><th>${t('watch')}</th><td>${title(watch)}<br><span class="dim">${watch.reference}, ${movement.name}</span></td></tr>`;
    if (j.kind === 'repair') h += `<tr><th>${t('customer')}</th><td>${esc(j.customer)} <span class="dim">(${t('t_' + j.trait)})</span></td></tr><tr><th>${t('complaint')}</th><td>${t('k_' + j.complaint)}</td></tr>`; else h += `<tr><th></th><td>${t('ownStock')}</td></tr>`;
    h += `</table>`; if (st.w.meas.length) h += `<h3>${t('readings')}</h3>${measT(4)}`;
    if (j.kind === 'repair' && !j.approved) h += `<h3>${t('quote')}</h3><div class="row"><label>$ <input type="number" id="quote" min="0" step="5" value="${ui.quote}" aria-label="${t('quote')}"></label><button class="pri" data-a="quote">${t('sendQuote')}</button></div>`;
    else { if (j.price) h += `<p>${t('agreed')}: <b>${money(j.price)}</b></p>`; if (j.kind === 'own') h += auth(); h += `<h3>${t('report')}</h3><button class="pri" data-a="deliver">${j.kind === 'own' ? t('sell') : t('handOver')}</button>`; }
    return h;
  },
  bench() {
    const out = st.order.filter(i => !st.w.p[i].in); let h = partCard();
    h += `<h3>${t('removed')}</h3>${out.length ? `<p class="dim">${t('pickHint')}</p><div class="chips">${out.map(i => `<button class="${(st.w.p[i].known && st.w.p[i].fault) || st.w.p[i].lost ? 'bad' : ''} ${scene.carry === i ? 'on' : ''}" data-a="carry" data-p="${i}">${esc(nm(i))}</button>`).join('')}</div><div class="row"><button data-a="clean" data-m="machine">${t('cleanAll')}</button><button data-a="clean" data-m="hand">${t('cleanSolvent')}</button><button data-a="clean" data-m="gentle">${t('cleanGentle')}</button></div>` : `<p class="dim">${t('trayEmpty')}</p>`}`;
    return h;
  },
  timing() {
    const r = ui.reading, inp = `<h2>${t('timing')}</h2><canvas class="tr" width="640" height="300"></canvas><div class="big">${[['rate', r?.running ? num(r.rate) : '–', 's/d'], ['amplitude', r?.running ? r.amplitude : '–', '°'], ['beatError', r?.running ? num(r.beatError) : '–', 'ms'], ['beat', r?.running ? r.vph : '–', 'vph']].map(x => `<div><span>${t(x[0])}, ${x[2]}</span><b>${x[1]}</b></div>`).join('')}</div>`;
    let h = inp + `<div class="row">${['DU', 'DD', 'CU', 'CD', 'CL'].map(p => `<button class="${ui.pos === p ? 'on' : ''}" data-a="pos" data-p="${p}">${t(p)}</button>`).join('')}</div><div class="row"><label>${t('lift')} <input type="number" id="lift" min="30" max="70" value="${ui.lift}"> °</label><button class="pri grow" data-a="measure">${t('measure')}</button></div><p class="dim">${t('liftNote')}</p>`;
    if (r && !r.running) h += `<h3>${t('why')}</h3>${st.mode === 'pro' || !st.w.opened ? `<p>${t('hiddenWhy')}</p>` : `<ul>${r.reasons.map(x => `<li>${t('r_' + x.code, { part: nm(x.part) })}</li>`).join('')}</ul>`}`;
    h += `<h3>${t('regulator')}</h3><div class="row"><button data-a="reg" data-v="-20">${t('slower')} 20</button><button data-a="reg" data-v="-3">−3</button><button data-a="reg" data-v="3">+3</button><button data-a="reg" data-v="20">${t('faster')} 20</button></div><h3>${t('stud')}</h3><div class="row"><button data-a="stud" data-v="-.5">−0.5 ms</button><button data-a="stud" data-v="-.1">−0.1</button><button data-a="stud" data-v=".1">+0.1</button><button data-a="stud" data-v=".5">+0.5 ms</button></div><p class="dim">${t('regNote')}</p>`;
    h += `<h3>${t('reserve')}: ${num(st.w.wound / st.maxTurns * 100, 0)}%</h3><div class="meter"><i style="width:${st.w.wound / st.maxTurns * 100}%"></i></div><div class="row"><button data-a="wind">${t('wind10')}</button><button data-a="run24">${t('run24')}</button></div>`;
    if (movement.auto.length) h += `<h3>${t('selfwind')}</h3><p class="dim">${t('selfwindNote')}</p><div class="row"><button data-a="wear">${t('wear8')}</button></div>${st.w.worn ? `<p class="${st.w.worn.ok ? 'ok' : 'no'}">${num(st.w.worn.from, 0)}% → ${num(st.w.worn.to, 0)}%</p>` : ''}`;
    if (movement.calendar.length) { const hh = st.shownHour; h += `<h3>${t('crownSet')}</h3><p>${t('shows')} <b>${String(Math.floor(hh)).padStart(2, '0')}:${String(Math.floor(hh % 1 * 60)).padStart(2, '0')}</b> ${st.dateDanger ? `<span class="b partial">${t('dangerZone')}</span>` : ''}<br><span class="dim">${t('setNote')}</span></p><div class="row"><button data-a="set" data-w="safe">${t('setSafe')}</button><button data-a="set" data-w="date">${t('setDate')}</button><button data-a="set" data-w="now">${t('setNow')}</button></div>${src(movement.facts.date_caution.src)}`; } return h + (st.w.meas.length ? `<h3>${t('readings')}</h3>${measT(8)}` : '');
  },
  water() {
    const r = ui.wr; let h = `<h2>${t('water')}</h2><p>${t('rated')}: <b>${st.w.rating} bar</b> ${badge(watch.facts.water_resistance_bar.s)}</p><p>${t('wrNote')}</p><div class="row"><label>${t('bar')} <input type="number" id="bar" min="1" max="20" step="1" value="${ui.bar}"> bar</label></div><div class="row"><button class="pri" data-a="press" data-m="dry">${t('dry')}</button><button data-a="press" data-m="wet">${t('wet')}</button></div>`;
    if (r) h += `<h3 class="${r.pass ? 'ok' : 'no'}">${t('c_' + r.code)}</h3>${r.curve ? `<p class="dim">${t('deflection')}, µm / s</p><canvas class="tr" width="640" height="300"></canvas>` : ''}`; if (!st.equipment.includes('tester')) h += `<p class="dim">${t('hire')}</p>`;
    return h + `<p class="dim">${t('wrModel', { m: watch.maker })}</p>${src(watch.facts.water_resistance_bar.src)}`;
  },
  supplies() { return `<h2>${t('supplies')}</h2>` + [['microscope', 420], ['cleaner', 680], ['tester', 540], ['staking', 290]].map(([k, p]) => `<div class="card"><b>${t('e_' + k)}</b><p>${t('ed_' + k)}</p>${st.equipment.includes(k) ? `<span class="ok">${t('owned')}</span>` : `<button data-a="buy" data-k="${k}" ${st.cash < p ? 'disabled' : ''}>${t('buy')} ${money(p)}</button>`}</div>`).join(''); },
  dealers() { return `<h2>${t('dealers')}</h2><p>${t('dealNote')}</p>` + st.offers.map((o, i) => { const w = WATCH[o.watch], m = w.facts.market_price_usd; return `<div class="card"><b>${t('d_' + o.who)}</b> ${t('asks')} <b>${money(o.ask)}</b><p>${title(w)}<br><span class="dim">${t('worth', { m: '$' + m.v })}</span> ${badge(m.s)}</p><div class="row"><input type="number" id="bid${i}" value="${Math.round(o.ask * .85)}" aria-label="${t('bid')}"><button data-a="bid" data-i="${i}">${t('bid')}</button><button class="pri" data-a="buyw" data-i="${i}" ${st.cash < o.ask || st.job ? 'disabled' : ''}>${t('buy')}</button></div></div>`; }).join('') + `<button data-a="look">${t('look')}</button>` + src([...new Set(Object.values(WATCH).flatMap(w => w.facts.market_price_usd.src || []))]); },
  accounts() { const by = {}; for (const l of st.ledger) by[l.cat] = (by[l.cat] || 0) + l.amount; return `<h2>${t('accounts')}</h2>${st.ledger.length ? `<table>${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<tr><td>${t('l_' + k)}</td><td class="n ${v < 0 ? 'no' : 'ok'}">${money(v)}</td></tr>`).join('')}<tr><td><b>${t('total')}</b></td><td class="n"><b>${money(st.net)}</b></td></tr></table>` : `<p class="dim">${t('none')}</p>`}${histT()}`; },
  library() {
    const f = o => `<table>${Object.entries(o).map(([k, v]) => `<tr><td>${k.replaceAll('_', ' ')}<br>${badge(v.s)}</td><td>${v.v == null ? '–' : esc(typeof v.v === 'object' ? Object.entries(v.v).map(e => e.join(' ')).join(', ') : v.v) + (v.unit ? ' ' + v.unit : '')}${v.page ? ` <span class="dim">(p. ${v.page})</span>` : ''}${v.note ? `<br><span class="dim">${esc(v.note)}</span>` : ''}${v.src?.length ? `<br><span class="dim">${v.src.map(i => `<a href="${esc(SRC[i].url)}" target="_blank" rel="noopener">${esc(SRC[i].publisher)}</a>`).join(', ')}</span>` : ''}</td></tr>`).join('')}</table>`;
    const body = { how: () => [1, 2, 3, 4, 5].map(i => `<h3>${t('h' + i)}</h3><p>${t(`h${i}t`, { r: trainRatio(), hz: num(movement.facts.frequency_vph.v / 7200) })}</p>`).join(''), mv: () => `<h3>${movement.name}</h3>${f(movement.facts)}<h3>${t('oilpts')}</h3><table>${movement.lubricants.map(l => `<tr><td>${l.name}</td><td>${pick(l.role)} ${badge(l.s)}<br><span class="dim">${esc(l.note || '')}</span></td></tr>`).join('')}</table>`, watch: () => `<h3>${watch.maker} ${watch.reference}</h3><p>${pick(watch.note)}</p>${f(watch.facts)}`, cat: () => catalogue.watches.map(w => `<div class="card"><b>${esc(title(w))}</b><br><span class="dim">${esc(w.reference)}, ${esc(w.calibre)}, ${esc(w.type)}</span> ${badge(w.status)} ${w.playable ? `<span class="ok">${t('playable')}</span>` : ''}${f(w.facts)}</div>`).join(''), miss: () => missing.map(m => `<div class="card"><b>${esc(m.item)}</b><p>${esc(m.impact)}</p><span class="dim">${esc(m.needed)}</span></div>`).join('') };
    return `<h2>${t('library')}</h2><div class="chips">${['how', 'mv', 'watch', 'cat', 'miss'].map(k => `<button class="${ui.lib === k ? 'on' : ''}" data-a="lib" data-k="${k}">${t('lib_' + k)}</button>`).join('')}</div><p class="dim" style="margin-top:8px">${t('excerptNote')}</p>${body[ui.lib]()}`;
  },
};
const trainRatio = () => { const k = movement.facts.train.v; return Math.round(k.centre / k.third_pinion * k.third / k.fourth_pinion * k.fourth / k.escape_pinion); };
const measT = n => `<table><tr><th>${t('position')}</th><th class="n">s/d</th><th class="n">°</th><th class="n">ms</th></tr>${st.w.meas.slice(-n).map(m => `<tr><td>${t(m.pos)}</td>${m.running ? `<td class="n">${num(m.rate)}</td><td class="n">${m.amplitude}${m.liftCorrect ? '' : '?'}</td><td class="n">${num(m.beatError)}</td>` : `<td class="n" colspan="3">${t('c_no_signal')}</td>`}</tr>`).join('')}</table>`;
const histT = () => st.history.length ? `<h3>${t('history')}</h3><table>${st.history.slice(-8).reverse().map(x => `<tr><td>${x.id}. ${esc(x.customer || t('ownStock'))}</td><td class="n">${x.lost ? '–' : x.score + '%'}</td><td class="n">${money(x.net)}</td></tr>`).join('')}</table>` : '';
const auth = () => `<h3>${t('authTitle')}</h3><p class="dim">${t('authNote', { m: watch.maker })}</p><table>${st.w.evidence.map(e => `<tr><td>${t('v_' + e.k)}</td><td class="${e.ok ? 'ok' : 'no'}">${t(e.ok ? 'okv' : 'bad')}</td></tr>`).join('')}</table><div class="chips" style="margin:8px 0">${['authentic', 'replaced_parts', 'uncertain', 'counterfeit'].map(v => `<button class="${st.job.verdict === v ? 'on' : ''}" data-a="verdict" data-v="${v}">${t(v)}</button>`).join('')}</div>`;

function hintText(h) {
  let s = t('st_' + h.step, { part: h.part ? nm(h.part) : '', point: h.point ? pick(OILP[h.point].name) : '', oil: h.oil ? movement.lubricants.find(l => l.id === h.oil).name : '' });
  if (h.left) s += ' ' + t(h.step === 'tighten' ? 'leftNote2' : 'leftNote'); return s;
}
function render() {
  const day = Math.floor(st.minutes / 1440) + 1, hh = String(Math.floor(st.minutes / 60) % 24).padStart(2, '0'), mm = String(Math.floor(st.minutes % 60)).padStart(2, '0'); document.documentElement.lang = i18n.lang;
  $('#top').innerHTML = `<b>Watchmaker Simulator</b>${['job', 'bench', 'timing', 'water', 'supplies', 'dealers', 'accounts', 'library'].map(k => `<button class="${ui.tab === k ? 'on' : ''}" data-a="tab" data-k="${k}">${t(k)}</button>`).join('')}<span class="sp"></span><span class="st"><i>${t('day')} ${day}</i>${hh}:${mm}</span><span class="st"><i>${t('cash')}</i>${money(st.cash)}</span><span class="st"><i>${t('rep')}</i>${Math.round(st.rep)}</span><button data-a="mode">${t(st.mode === 'pro' ? 'pro' : 'learn')}</button><button data-a="save">${t('save')}</button><button data-a="load">${t('load')}</button><button data-a="sound" aria-pressed="${audio.on}" ${audio.on ? '' : 'style="opacity:.5"'}>${t('sound')}</button><button data-a="lang">${i18n.lang === 'es' ? 'English' : 'Español'}</button>`;
  const cased = st.w.p.movement_in_case.in;
  $('#tools').innerHTML = TOOLS.map((k, i) => `<button class="${ui.tool === k ? 'on' : ''}" data-a="tool" data-k="${k}" ${k === 'microscope' && !st.equipment.includes('microscope') ? 'style="opacity:.55"' : ''}>${t(k)}<kbd>${i + 1}</kbd></button>${k === 'screwdriver' && ui.tool === k ? `<div class="sub">${[1.2, 1.6].map(d => `<button class="${ui.driver === d ? 'on' : ''}" data-a="driver" data-d="${d}">${d} mm</button>`).join('')}</div>` : ''}${k === 'oiler' && ui.tool === k ? `<div class="sub" style="flex-direction:column">${movement.lubricants.map(l => `<button class="${ui.oil === l.id ? 'on' : ''}" data-a="oil" data-o="${l.id}">${l.name.replace('Moebius ', '')}</button>`).join('')}</div>` : ''}`).join('') + `<hr><button data-a="flip">${t(cased ? 'peek' : 'flip')}</button>${movement.stem === 'push' ? `<button data-a="press_lever" class="${st.w.stemFree && st.w.p.stem_crown.in ? 'on' : ''}">${t('press_lever')}</button><button data-a="align" class="${st.w.aligned && !st.w.p.rotor.in ? 'on' : ''}" ${st.w.p.rotor.in ? 'disabled' : ''}>${t('align')}</button>` : ''}<button data-a="letdown">${t('letdown')}</button><button data-a="wind">${t('wind10')}</button><button data-a="demag">${t('demag')}</button><button data-a="blow">${t('blower')}</button><button data-a="slow" class="${scene.slow < 1 ? 'on' : ''}">${t('slow')}</button>`;
  $('#views').innerHTML = ['watch', 'movement', 'macro', 'tray', 'bench'].map(k => `<button data-a="view" data-k="${k}">${t('v_' + k)}</button>`).join('');
  const P = $('#panel'), sc = P.scrollTop, same = P.dataset.tab === ui.tab; P.innerHTML = panels[ui.tab](); P.dataset.tab = ui.tab; P.scrollTop = same ? sc : 0; drawTrace();
  const h = st.hint, L = $('#lesson'); L.hidden = st.mode === 'pro'; if (!L.hidden) L.innerHTML = `<div class="tx"><b>${esc(hintText(h))}</b>${h.part ? `<span class="dim">${esc(pick(DEF[h.part].fn))}</span>` : ''}</div>${h.part || h.point ? `<button data-a="show">${t('showMe')}</button>` : ''}`;
  scene.showSeat = st.mode !== 'pro'; scene.showOil = ui.tool === 'oiler' ? new Set(Object.keys(OILP).filter(k => { const p = st.w.p[OILP[k].part], d = DEF[OILP[k].part]; return p.in && (d.side === 'case' ? !st.w.p.caseback.in : !cased && d.side === st.w.up); })) : null; hl();
}
function hl() { const h = st.hint, a = []; if (ui.hover.screw) a.push(scene.screws[ui.hover.screw]?.g); else if (ui.hover.part && ui.hover.part !== 'case_middle' && ui.hover.part !== 'main_plate') a.push(scene.parts[ui.hover.part]); if (ui.tab === 'bench' && ui.screw && scene.screws[ui.screw]) a.push(scene.screws[ui.screw].g); if (ui.show) { a.push(ui.show.screw && scene.screws[ui.show.screw] ? scene.screws[ui.show.screw].g : scene.parts[ui.show.part]); } scene.highlight(a); }

function drawTrace() {
  const c = $('#panel canvas.tr'); if (!c) return; const g = c.getContext('2d'), W = c.width, H = c.height; g.clearRect(0, 0, W, H); g.strokeStyle = '#24362e'; g.lineWidth = 1; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * W / 8, 0); g.lineTo(i * W / 8, H); g.stroke(); } for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, i * H / 4); g.lineTo(W, i * H / 4); g.stroke(); }
  if (ui.tab === 'timing') { const r = ui.reading; if (!r?.running) return; g.fillStyle = '#8df0b8'; const be = r.beatError * 14; for (let i = 0; i < W; i += 4) { const odd = (i / 4) & 1, y = H / 2 - r.rate * i / W * 3 + (odd ? be : -be) + (Math.random() - .5) * (4 + (r.amplitude < 200 ? 9 : 0)); g.beginPath(); g.arc(i, ((y % H) + H) % H, 2.1, 0, 7); g.fill(); } }
  else if (ui.wr?.curve) { const k = ui.wr.curve, m = Math.max(...k) * 1.15; g.strokeStyle = ui.wr.sealed ? '#8df0b8' : '#ff7d93'; g.lineWidth = 4; g.beginPath(); k.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](i * W / (k.length - 1), H - v / m * (H - 12))); g.stroke(); g.fillStyle = '#c4d6cc'; g.font = '22px sans-serif'; g.fillText(num(k[0]) + ' µm', 8, 26); g.textAlign = 'right'; g.fillText(num(k.at(-1)) + ' µm, 60 s', W - 8, H - 10); }
}
function report(r) {
  const rp = r.report, hrs = Math.max(.1, rp.hours); $('#modal').hidden = false; $('#modal').innerHTML = `<div class="box" role="dialog" aria-modal="true"><h2 style="margin:0 0 4px">${t('report')}</h2><p class="dim">${title(watch)}, ${movement.name}</p><p style="font-size:20px">${t('score')}: <b>${rp.score}%</b></p><table>${rp.checks.map(c => `<tr><td>${t('q_' + c.k)}</td><td class="n">${c.val == null ? '' : num(c.val, Number.isInteger(c.val) ? 0 : 1)}</td><td class="n ${c.ok ? 'ok' : 'no'}">${c.ok ? '✓' : '✗'}</td></tr>`).join('')}</table><p class="dim" style="margin-top:6px">${t(movement.limits.src.length ? 'critSeiko' : 'critNote')}</p>${rp.sold_fake ? `<p class="no">${t('soldFake')}</p>` : ''}<table>${Object.entries(rp.by).map(([k, v]) => `<tr><td>${t('l_' + k)}</td><td class="n">${money(v)}</td></tr>`).join('')}<tr><td><b>${t('net')}</b></td><td class="n"><b>${money(rp.net)}</b><br><span class="dim">${money(rp.net / hrs)} ${t('perHour')}</span></td></tr></table><p style="margin-top:10px">${t('actualFaults')}: ${rp.faults.map(f => t('f_' + f)).join(', ')}</p>${rp.mistakes.length ? `<p class="no">${t('notes')}: ${rp.mistakes.map(m => nm(m.part)).join(', ')}</p>` : ''}<button class="pri" data-a="closeModal">${t('close')}</button></div>`; $('#modal button').focus();
}

// ---------- actions ----------
const drop = () => { scene.carry = null; };
const useTool = k => { ui.tool = k; if (k !== 'tweezers' && k !== 'hand_tool' && k !== 'cannon_tool' && k !== 'case_wrench' && k !== 'springbar_tool') drop(); };
function turn(k, dir, amt = .25) {
  const d = SCR[k]; if (!d) return; ui.sel = d.part; ui.screw = k; if (ui.tab !== 'bench') ui.tab = 'bench';
  return act('turn', { screw: k, turns: dir * amt, tool: ui.tool, driver: ui.driver }, true);
}
let holdT; const stopHold = () => { clearInterval(holdT); holdT = null; };
const A = {
  tab: d => { ui.tab = d.k; drop(); if (d.k === 'timing' || d.k === 'water' || d.k === 'job') scene.view('watch'); if (d.k === 'dealers' && !st.offers.length) { cmd('dealer', { act: 'list' }); refresh(); } render(); }, tool: d => { useTool(d.k); render(); }, driver: d => { ui.driver = +d.d; render(); }, oil: d => { ui.oil = d.o; render(); },
  flip: () => { if (st.w.p.movement_in_case.in) { scene.peek = !scene.peek; scene.sync(st); render(); } else act('flip', {}, true); }, letdown: () => act('letdown'), wind: () => { const r = act('wind', { turns: 9 }); return r; }, demag: () => act('demag'), blow: () => act('clean', { method: 'blower', parts: [] }), slow: () => { scene.slow = scene.slow < 1 ? 1 : .08; render(); },
  press_lever: () => act('press_lever'), align: () => act('align'), wear: () => { const r = act('wear', { hours: 8 }); if (r.ok) { scene.swing = 3.5; ui.reading = null; render(); } }, set: d => act('set', { what: d.w }),
  view: d => scene.view(d.k), inspect: d => act('inspect', { part: ui.sel, with: d.w }), replace: d => act('replace', { part: ui.sel, grade: d.g }),
  carry: d => { ui.sel = d.p; const need = DEF[d.p].tool; if (scene.carry === d.p) drop(); else { if (!TOOLS.slice(2).includes(ui.tool) || ui.tool === 'screwdriver' || ui.tool === 'oiler') ui.tool = 'tweezers'; if (st.mode !== 'pro') ui.tool = need; ui.tab = 'bench'; scene.startCarry(d.p); play('pick'); } render(); },
  clean: d => { const out = st.order.filter(i => !st.w.p[i].in), want = d.m === 'gentle' ? 'gentle' : 'machine'; let parts = out.filter(i => DEF[i].clean === want); act('clean', { method: d.m, parts }); },
  new_job: d => { const r = act('new_job', d.w ? { watch: d.w } : {}); if (r.ok) { ui.reading = ui.wr = null; ui.sel = null; scene.view('watch'); render(); } }, quote: () => { ui.quote = +$('#quote').value; const r = act('quote', { total: ui.quote }); if (r.counter) { ui.quote = r.counter; render(); } }, deliver: () => { const r = act('deliver'); if (r.ok) report(r); }, verdict: d => act('verdict', { verdict: d.v }),
  pos: d => { ui.pos = d.p; ui.lift = +$('#lift').value; render(); }, measure: () => { ui.lift = +$('#lift').value; const r = cmd('timegrapher', { pos: ui.pos, lift: ui.lift }); ui.reading = r; refresh(); say(t('c_' + r.code), !r.running); render(); }, reg: d => act('regulate', { index: +d.v }), stud: d => act('regulate', { stud: +d.v }), run24: () => { act('advance', { hours: 24 }); ui.reading = null; render(); },
  press: d => { ui.bar = +$('#bar').value; const r = act('pressure', { bar: ui.bar, mode: d.m }); ui.wr = 'pass' in r ? r : null; render(); }, buy: d => act('buy_equipment', { id: d.k }), look: () => act('dealer', { act: 'list', refresh: true }), bid: d => act('dealer', { act: 'bid', i: +d.i, bid: +$('#bid' + d.i).value }), buyw: d => { const r = act('dealer', { act: 'buy', i: +d.i }); if (r.ok) { ui.tab = 'job'; ui.reading = ui.wr = null; render(); } },
  lib: d => { ui.lib = d.k; render(); }, mode: () => act('mode', { mode: st.mode === 'pro' ? 'learn' : 'pro' }, true), sound: () => { audio.on = !audio.on; render(); }, lang: () => { i18n.lang = i18n.lang === 'es' ? 'en' : 'es'; store.set('ws_lang', i18n.lang); render(); },
  save: () => { if (store.set('ws_save', JSON.stringify(cmd('save')))) say(t('saved')); }, load: () => { const s = store.get('ws_save'); if (!s) return say(t('nosave'), true); act('load', { state: JSON.parse(s) }); ui.reading = ui.wr = null; drop(); refresh(true); render(); },
  show: () => { const h = st.hint; ui.show = { part: h.part || OILP[h.point]?.part, screw: h.screw }; ui.sel = ui.show.part; ui.screw = h.screw || null; ui.tab = 'bench'; if (h.tool) useTool(h.tool); if (h.screw) { const n = SCR[h.screw].driver; if (n) { ui.tool = 'screwdriver'; ui.driver = n; } else ui.tool = 'case_wrench'; } if (h.point) { ui.tool = 'oiler'; ui.oil = h.oil; } if (h.step === 'install') { scene.startCarry(h.part); } else scene.focus(ui.show.part, h.screw); render(); setTimeout(() => { ui.show = null; hl(); }, 2600); }, closeModal: () => { $('#modal').hidden = true; ui.tab = 'job'; render(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { unlock(); A[b.dataset.a]?.(b.dataset); } });
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-hold]'); if (!b) return; unlock(); const k = b.dataset.s, dir = +b.dataset.hold, need = SCR[k].driver; if (st.mode !== 'pro') { if (need) { ui.tool = 'screwdriver'; if (ui.tool !== 'screwdriver') ui.driver = need; } else ui.tool = 'case_wrench'; }
  const go = () => { const r = turn(k, dir); if (!r?.ok || (r.code === 'tight' && dir)) { stopHold(); say(t('c_' + r.code, { need: r.need }), !r.ok); } else if (['screw_free', 'stem_released'].includes(r.code)) { stopHold(); say(t('c_' + r.code)); } }; go(); if (!holdT) holdT = setInterval(go, 130); });
addEventListener('pointerup', stopHold); addEventListener('blur', stopHold);
document.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const b = e.target.closest?.('[data-hold]'); if (b) { e.preventDefault(); turn(b.dataset.s, +b.dataset.hold); } return; } if (e.target.matches('input')) return; if (e.key === 'Escape') { drop(); $('#modal').hidden = true; render(); } const n = +e.key; if (n >= 1 && n <= TOOLS.length) { useTool(TOOLS[n - 1]); render(); } if (e.key === 'f') A.flip(); });

// ---------- pointer on the 3D view ----------
const cv = scene.r.domElement; let down = null, dose = null;
const track = e => { const r = cv.getBoundingClientRect(); scene.mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); };
cv.addEventListener('pointermove', e => {
  track(e); if (e.buttons) return; const h = scene.carry ? {} : scene.pick(), ch = h.part !== ui.hover.part || h.screw !== ui.hover.screw || h.oil !== ui.hover.oil; ui.hover = h; scene.ctl.enableZoom = !(h.screw && ui.tool === 'screwdriver'); const tip = $('#tip'), r = cv.getBoundingClientRect();
  if (h.part || h.screw || h.oil) { const d = h.screw ? SCR[h.screw] : null; tip.innerHTML = h.oil ? esc(pick(OILP[h.oil].name)) : h.screw ? `${t('screws').replace(/s$|Tornillos/, m => m === 's' ? '' : 'Tornillo')}: ${esc(nm(d.part))}${d.code ? `<small>${d.code}</small>` : ''}` : `${esc(nm(h.part))}${DEF[h.part].no ? `<small>${DEF[h.part].no}</small>` : ''}`; tip.style.display = 'block'; const x = e.clientX - r.left + 14; tip.style.left = Math.min(x, r.width - tip.offsetWidth - 6) + 'px'; tip.style.top = e.clientY - r.top + 16 + 'px'; } else tip.style.display = 'none';
  cv.style.cursor = scene.carry ? 'grabbing' : h.part || h.screw || h.oil ? 'pointer' : 'default'; if (ch) hl();
});
cv.addEventListener('pointerleave', () => { $('#tip').style.display = 'none'; });
cv.addEventListener('wheel', e => { if (ui.hover.screw && ui.tool === 'screwdriver') { e.preventDefault(); const r = turn(ui.hover.screw, e.deltaY > 0 ? -1 : 1, .125); if (r && (!r.ok || r.code !== 'turned')) say(t('c_' + r.code, { need: r.need }), !r.ok); } }, { passive: false });
cv.addEventListener('pointerdown', e => { unlock(); track(e); down = [e.clientX, e.clientY]; const h = scene.carry ? {} : scene.pick(); ui.hover = h; if (h.oil && ui.tool === 'oiler') { scene.ctl.enabled = false; dose = { pt: h.oil, v: 0, t0: performance.now() }; } });
cv.addEventListener('pointerup', e => {
  track(e); scene.ctl.enabled = true;
  if (dose) { const d = dose; dose = null; act('lube', { point: d.pt, oil: ui.oil, dose: +doseAt(d).toFixed(2) }); ui.sel = OILP[d.pt].part; render(); $('#msg').textContent += ` ${num(doseAt(d) * 100, 0)}%`; return; }
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || e.button) return;
  if (scene.carry) { const id = scene.carry; scene.frame(0); const r = act('install', { part: id, tool: ui.tool, offset: scene.carryOffset() }); if (r.ok) { drop(); scene.info[id].t = 1; render(); } return; }
  const h = scene.pick(); if (h.screw) { ui.sel = SCR[h.screw].part; ui.screw = h.screw; ui.tab = 'bench'; render(); return; } if (!h.part) return; ui.sel = h.part; ui.screw = null; ui.tab = 'bench';
  if (ui.tool === 'loupe' || ui.tool === 'microscope') act('inspect', { part: h.part, with: ui.tool }); else if (ui.tool === 'screwdriver' || ui.tool === 'oiler') render(); else if (!st.w.p[h.part].in) A.carry({ p: h.part }); else act('remove', { part: h.part, tool: ui.tool });
});
const doseAt = d => Math.min(1.6, (performance.now() - d.t0) / 1000 * .55);

// Keep the game going when a hosted copy of the page is updated.
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ save: cmd('save') })); hot?.ready?.(d => { if (d?.save && cmd('load', { state: d.save }).ok) { refresh(true); render(); } });
render(); let last = performance.now();
function loop(n) { const dt = Math.min(.05, (n - last) / 1000); last = n; if (dose) { const v = doseAt(dose); const m = scene.oil[dose.pt].m; m.scale.setScalar(.4 + v); m.material.color.set(v < .35 ? 0xffd23c : v <= .75 ? 0x5dff9a : 0xff5a4a); } else for (const o of Object.values(scene.oil)) { o.m.scale.setScalar(1); o.m.material.color.set(0xffd23c); } scene.frame(dt); requestAnimationFrame(loop); }
requestAnimationFrame(loop); window.__ws = { scene, cmd, act, ui, A, refresh, get st() { return st; }, render };
