/* MIRAJ · app logic. Everything runs and stays on this device. */
'use strict';
(() => {
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {SIGNS, ELEM, PHN, PH, SEA, PLANETS} = MJ;
const APP_VERSION = '1.18 · 31 Dec 2026';

/* ---------- dates ---------- */
const pd = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dn = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const PT = window.MJ_LANG === 'pt', LOC = PT ? 'pt-BR' : 'en-GB';
/* T: the text in the chosen language ({0}, {1} … are filled in). Names: the stored English key shown in the chosen language. */
const T = (s, ...a) => { const r = ((PT && MJ.UI && MJ.UI[s]) || s).replace(/\{(\d)\}/g, (_, i) => a[i] ?? ''); return PT ? r.replace(/ a o /g, ' ao ').replace(/ a a /g, ' à ') : r; }, T_ = T;
const nm = (map, k) => (PT && MJ[map] && MJ[map][k]) || k;
const sgn = k => nm('SIGN_N', k), eln = k => nm('ELEM_N', k), ssn = k => nm('SEA_N', k), pln = k => nm('PL_N', k);
const feelN = k => nm('FEEL_N', k), habN = k => nm('HAB_N', k), wantN = k => nm('WANT_N', k), wayN = k => nm('WAY_N', k);
const fmt = (d, o) => { const t = d.toLocaleDateString(LOC, o || {day: 'numeric', month: 'short'}); return PT ? t.replace(/\./g, '') : t; };
const mod = (a, n) => ((a % n) + n) % n;
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const hm = m => String(Math.floor(mod(m, 1440) / 60)).padStart(2, '0') + ':' + String(mod(m, 60)).padStart(2, '0');
const mins = d => d.getHours() * 60 + d.getMinutes();
const toMin = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
const WD = PT ? ['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'] : ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const WD3 = i => PT ? ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][i] : WD[i].slice(0, 3);
const L7 = PT ? 'DSTQQSS' : 'SMTWTFS', L7M = PT ? 'STQQSSD' : 'MTWTFSS';
const up = s => String(s).toUpperCase();

/* ---------- state (this device only) ---------- */
const KEY = 'miraj';
let S = {starts: [], len: 29, bleed: 5, hemi: 'N', look: 'auto', loc: null, rem: null, mode: null, rday: 0, me: {}, lang: 'en'};
let P = null, tasks = {}, axis = {}, weekly = {}, notes = {}, meta = {}, dayplan = {}, joy = {}, seeds = {}, letters = [];
try {
  const j = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (j) { S = Object.assign(S, j.S || {}); P = j.P || null; tasks = j.tasks || {}; axis = j.axis || {}; weekly = j.weekly || {}; notes = j.notes || {}; meta = j.meta || {}; dayplan = j.dayplan || {}; joy = j.joy || {}; seeds = j.seeds || {}; letters = Array.isArray(j.letters) ? j.letters : []; }
} catch (e) {}
if (S.ntf === undefined) S.ntf = true;
if (!meta.hemiAuto) { S.hemi = 'auto'; meta.hemiAuto = 1; }
const OCEAN = {'#F5D6E7': '#D3E9F2', '#E58BD0': '#3FA9F5', '#F3A6D8': '#7CC6F2', '#B8318E': '#1D6FB8', '#FBE3F0': '#DCEFF8', '#FFF6FC': '#F2FAFF', '#F3E6FF': '#E3F1FA', '#F7EDFB': '#EAF4FA',
  '#CDBAF7': '#A9D2F0', '#6A4FC8': '#1F6FB0', '#8F7FE0': '#3F8ED8', '#9C86F0': '#4F9BE8', '#E9DDFB': '#DCEBFA', '#B9A4F2': '#93C3EE', '#B49CF0': '#8FBDEE', '#E9E0FF': '#E0EEFA', '#EEE6FF': '#E2EFFA',
  '#F3EEF9': '#EEF5FA', '#F3EEFF': '#EEF6FC', '#F9F6FF': '#F6FAFD', '#E4DEF6': '#DDEAF4', '#5A5B9F': '#2F5E8F', '#8A4FB5': '#2E7D9A',
  '229,139,208': '63,169,245', '245,214,231': '211,233,242', '253,242,250': '240,248,252', '205,186,247': '169,210,240', '143,127,224': '63,142,216', '106,79,200': '31,111,176',
  '233,227,255': '224,238,250', '170,140,240': '90,160,235', '160,130,240': '80,150,230', '150,120,230': '70,140,225', '120,100,210': '50,120,205', '112,88,190': '40,105,190'};
const OCEAN_RE = new RegExp(Object.keys(OCEAN).map(k => k.replace(/[#,]/g, m => m === ',' ? ',\\s*' : m)).join('|'), 'gi');
const OCEAN_K = Object.fromEntries(Object.entries(OCEAN).map(([k, v]) => [k.toUpperCase().replace(/\s/g, ''), v]));
const ocean = () => S.theme === 'ocean';
const tint = x => ocean() && typeof x === 'string' ? x.replace(OCEAN_RE, m => OCEAN_K[m.toUpperCase().replace(/\s/g, '')] || m) : x;
const HTMLd = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
Object.defineProperty(Element.prototype, 'innerHTML', {configurable: true, get() { return HTMLd.get.call(this); }, set(v) { HTMLd.set.call(this, tint(v)); }});
const THEME0 = {css: null, at: []};
function applyTheme() {
  const st = document.querySelector('head style'); if (!st) return;
  if (THEME0.css == null) { THEME0.css = st.textContent; for (const el of document.body.querySelectorAll('[fill],[stroke],[stop-color],[style]')) for (const a of ['fill', 'stroke', 'stop-color', 'style']) { const v = el.getAttribute(a); if (v && /#|rgb/i.test(v)) THEME0.at.push([el, a, v]); } }
  st.textContent = tint(THEME0.css); for (const [el, a, v] of THEME0.at) el.setAttribute(a, tint(v));
  document.documentElement.dataset.theme = ocean() ? 'ocean' : 'crystal';
}
if (S.ntfAg === undefined) S.ntfAg = true;
if (!S.daily) S.daily = {m: true, mt: '07:30', e: true, et: '21:00'};
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({S, P, tasks, axis, weekly, notes, meta, dayplan, joy, seeds, letters})); if (typeof cloudSoon === 'function') cloudSoon(); return true; }
  catch (e) { toast('Could not save on this iPhone. Storage may be full.'); return false; }
}
/* Portuguese in the masculine, for those who chose Masculine in the first steps.
   Whole phrases only, so words about other things (a mente clara, a mesma frase) stay as they are. */
const MASC = [
  [/\bsi mesma\b/g, 'si mesmo'], [/criação se lembra de si mesmo/g, 'criação se lembra de si mesma'], [/\bvocê mesma\b/g, 'você mesmo'], [/\bVocê mesma\b/g, 'Você mesmo'],
  [/\b([Ee])stou pronta\b/g, '$1stou pronto'], [/\b([Vv])ocê está pronta\b/g, '$1ocê está pronto'], [/\bse sentir pronta\b/g, 'se sentir pronto'],
  [/\bé grata\b/g, 'é grato'], [/\bdiga obrigada\b/g, 'diga obrigado'],
  [/\bme senti mais clara\b/g, 'me senti mais claro'], [/\bme deixou mais clara ou mais confusa\b/g, 'me deixou mais claro ou mais confuso'], [/^Mais clara na fase/g, 'Mais claro na fase'],
  [/\beu fico calma\b/g, 'eu fico calmo'], [/\bQuão clara você se sentiu\b/g, 'Quão claro você se sentiu'],
  [/\b([Ff])ique ereta\b/g, '$1ique ereto'], [/\b([Ss])ente-se ereta\b/g, '$1ente-se ereto'], [/\b([Ss])ente-se quieta\b/g, '$1ente-se quieto'], [/\b([Ff])ique quieta\b/g, '$1ique quieto'],
  [/\bfique sentada\b/g, 'fique sentado'], [/\b([Ff])ique descalça\b/g, '$1ique descalço'],
  [/\b([Ss])eja vista\b/g, '$1eja visto'], [/\b([Ss])er vista\b/g, '$1er visto'], [/\bestiver cansada\b/g, 'estiver cansado'],
  [/\bsentir segura\b/g, 'sentir seguro'], [/\bsentir bonita\b/g, 'sentir bonito'], [/\bcomo uma rainha\b/g, 'como um rei'],
  [/^Corajosa · sensível · focada$/g, 'Corajoso · sensível · focado'], [/\bnão está atrasada\b/g, 'não está atrasado'],
  [/\bsua melhor amiga\b/g, 'seu melhor amigo'], [/\bcom uma amiga\b/g, 'com um amigo'], [/\buma mentora ou amiga\b/g, 'um mentor ou amigo']
];
const mascOrig = new WeakMap();
function mascWalk(o, on, seen = new Set()) {
  if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (typeof v === 'string') {
      const orig = mascOrig.get(o) && mascOrig.get(o)[k];
      const base = orig != null ? orig : v;
      let nv = base; if (on) for (const [re, to] of MASC) nv = nv.replace(re, to);
      if (nv !== v) { if (orig == null) { if (!mascOrig.has(o)) mascOrig.set(o, {}); mascOrig.get(o)[k] = v; } o[k] = nv; }
    } else if (v && typeof v === 'object') mascWalk(v, on, seen);
  }
}
const masc = () => { if (PT) mascWalk(MJ, (S.me || {}).gender === 'm'); };
masc();
if (!S.mode && (S.starts.length || P)) S.mode = 'cycle';
const cyc = () => S.mode !== 'moon';
const me = () => S.me || {};
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

/* ---------- cycle (a quiet body reference) ---------- */
function cday(d) {
  if (!cyc()) return 0;
  const st = S.starts.filter(isDate).map(pd).sort((a, b) => a - b);
  if (!st.length) return 0;
  const n = dn(d); let base = st[0];
  for (const s of st) if (dn(s) <= n) base = s;
  return mod(n - dn(base), S.len) + 1;
}
/* predictions from the starts you marked: the average of your recent cycles, or your cycle length */
function predict() {
  if (!cyc()) return null;
  const st = S.starts.filter(isDate).sort(); if (!st.length) return null;
  const gaps = []; for (let i = 1; i < st.length; i++) { const g = dn(pd(st[i])) - dn(pd(st[i - 1])); if (g >= 21 && g <= 40) gaps.push(g); }
  const rec = gaps.slice(-6), len = rec.length >= 2 ? Math.round(rec.reduce((a, b) => a + b, 0) / rec.length) : S.len;
  const last = pd(st.filter(x => x <= ymd(now)).pop() || st[0]);
  let next = add(last, len); const late = Math.max(0, dn(now) - dn(next));
  if (late > 10) { while (dn(next) < dn(now)) next = add(next, len); }
  return {last, len, next, ovu: add(next, -14), inDays: dn(next) - dn(now), late: late <= 10 ? late : 0, fromAvg: rec.length >= 2};
}
/* the cycle note under the Moon: only from 3 days before the expected period or ovulation */
function predLine(pr) {
  if (!pr) return '';
  const D = d => fmt(d, {weekday: 'short', day: 'numeric', month: 'short'}), ou = dn(pr.ovu) - dn(now);
  const t = pr.late ? T(pr.late === 1 ? 'Your period was expected yesterday. Tap the Moon when it starts.' : 'Your period was expected {0} days ago. Tap the Moon when it starts.', pr.late)
    : pr.inDays === 0 ? T('Your period may start today. Tap the Moon when it does.')
    : pr.inDays > 0 && pr.inDays <= 3 ? T(pr.inDays === 1 ? 'Next period expected tomorrow · {1}' : 'Next period in about {0} days · {1}', pr.inDays, D(pr.next))
    : ou === 0 ? T('Ovulation may be today.')
    : ou > 0 && ou <= 3 ? T(ou === 1 ? 'Ovulation expected tomorrow · {1}' : 'Ovulation expected in about {0} days · {1}', ou, D(pr.ovu)) : '';
  return t ? `<p class="ht small predl">${esc(t)}</p>` : '';
}
function setStart(d) {
  const before = S.starts.slice(), k = ymd(d), near = S.starts.find(x => Math.abs(dn(pd(x)) - dn(d)) <= 12);
  S.starts = [...new Set(S.starts.filter(x => x !== near).concat(k))].sort(); save(); all();
  toast(T('Winter start set: {0}.', fmt(d, {day: 'numeric', month: 'long'})), T('Undo'), () => { S.starts = before; save(); all(); });
}
const season = c => !c ? null : c <= S.bleed ? 'Winter' : c <= 12 ? 'Spring' : c <= 20 ? 'Summer' : 'Autumn';
const scol = c => SEA[season(c)] ? SEA[season(c)].col : '#AEB3E3';

/* ---------- sky, computed here for this phone's time zone ---------- */
const A = window.Astronomy;
const noon = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
const norm = x => mod(x, 360);
function lonOf(body, t) {
  if (body === 'Moon') return A.EclipticGeoMoon(t).lon;
  if (body === 'Sun') return A.SunPosition(t).elon;
  return A.Ecliptic(A.GeoVector(body, t, true)).elon;
}
const signOf = l => SIGNS[Math.floor(norm(l) / 30)];
const signCache = {};
const msign = d => { const k = ymd(d); return signCache[k] || (signCache[k] = signOf(lonOf('Moon', noon(d)))); };
let ev = [], evLo = null, evHi = null, evByDay = {};
function ensureEv(from, to) {
  if (evLo && from >= evLo && to <= evHi) return;
  const lo = evLo && evLo < from ? evLo : add(from, -40), hi = evHi && evHi > to ? evHi : add(to, 40);
  const L = []; let q = A.SearchMoonQuarter(lo);
  while (q.time.date <= hi) { const t = q.time.date; L.push({t, k: q.quarter, s: signOf(lonOf('Moon', t)), d: ymd(t)}); q = A.NextMoonQuarter(q); }
  ev = L; evLo = lo; evHi = hi; evByDay = {}; for (const e of L) evByDay[e.d] = e;
}
function mphase(d) {
  ensureEv(d, d);
  const p = A.MoonPhase(noon(d)) / 360, e = evByDay[ymd(d)];
  const idx = e ? [0, 2, 4, 6][e.k] : p < .25 ? 1 : p < .5 ? 3 : p < .75 ? 5 : 7;
  return {p, idx, name: PHN[idx], event: e};
}
const pgroup = i => i <= 3 ? 'w' : i === 4 ? 'f' : 'n';
function litPath(p, r, cx, cy) {
  const k = Math.cos(2 * Math.PI * p), rx = Math.abs(k) * r, wax = p < .5, so = wax ? 1 : 0, si = wax ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
  return `M${cx} ${cy - r}A${r} ${r} 0 0 ${so} ${cx} ${cy + r}A${rx.toFixed(2)} ${r} 0 0 ${si} ${cx} ${cy - r}Z`;
}
const flip = cx => southern() ? ` transform="translate(${2 * cx} 0) scale(-1 1)"` : '';
function miniMoon(p, size, opts = {}) {
  const r = size / 2 - 1, c = size / 2;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" class="mdark"/><path d="${litPath(p, r, c, c)}"${flip(c)} fill="${opts.grad ? 'url(#mjMini)' : '#FFFFFF'}" stroke="#CDBAF7" stroke-width=".5"/>${opts.ring ? `<circle cx="${c}" cy="${c}" r="${r + .5}" fill="none" stroke="#CDBAF7"/>` : ''}</svg>`;
}

/* ---------- day or night: after sunset the app turns dark ---------- */
const sunCache = {};
function place() {
  const loc = S.loc || (P && P.location);
  if (!loc || typeof loc.lat !== 'number' || typeof loc.lon !== 'number') return null;
  // if the phone's clock is far from this place's time zone (travel), the place no longer applies
  const off = -new Date().getTimezoneOffset() / 60;
  return Math.abs(off - loc.lon / 15) <= 3 ? loc : null;
}
function sunTimes(d) {
  const loc = place(); if (!loc) return null;
  const k = ymd(d) + '|' + loc.lat + '|' + loc.lon;
  if (k in sunCache) return sunCache[k];
  let r = null;
  try {
    const ob = new A.Observer(loc.lat, loc.lon, 0), start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const rise = A.SearchRiseSet('Sun', ob, +1, start, 1), set = A.SearchRiseSet('Sun', ob, -1, start, 1);
    if (rise && set) r = {rise: rise.date, set: set.date};
  } catch (e) {}
  return sunCache[k] = r;
}
function isNight(t) {
  if (S.look === 'day') return false;
  if (S.look === 'night') return true;
  const st = sunTimes(t);
  if (st) return t < st.rise || t >= st.set;
  const m = mins(t); return m < 360 || m >= 1110;
}
let N = false;
function applyLook() {
  N = isNight(now);
  document.documentElement.classList.toggle('night', N);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = N ? '#0D1533' : '#F3EEF9';
}

/* ---------- your routine (from the private profile) ---------- */
function sleepStep(d) {
  const L = ((P && P.routine && P.routine.sleep) || []).filter(x => isDate(x.from)).slice().sort((a, b) => a.from < b.from ? -1 : 1);
  if (!L.length) return null;
  const k = ymd(d); let s = L[0], i = 0;
  L.forEach((x, j) => { if (x.from <= k) { s = x; i = j; } });
  return {s, last: i === L.length - 1, target: L[L.length - 1]};
}
function agenda(d) {
  const own = dayplan[ymd(d)];
  if (Array.isArray(own)) return own.filter(x => x && typeof x.t === 'number' && x.x).map(x => ({t: x.t, x: x.x, n: x.n || '', own: true})).sort((a, b) => a.t - b.t);
  return routineAgenda(d);
}
function routineAgenda(d) {
  const R = P && P.routine; if (!R) return [];
  const dow = d.getDay(), k = ymd(d), c = cday(d), s = season(c) || 'Spring', st = sleepStep(d), L = [];
  const wake = st ? toMin(st.s.wake) : null, bed = st ? toMin(st.s.bed) : null;
  const tok = x => String(x || '').replace('{work}', SEA[s].work).replace('{gym}', SEA[s].gym);
  const ok = it => (!it.days || it.days.includes(dow)) && (!it.dates || it.dates.includes(d.getDate()))
    && (!it.cycleDays || (c && it.cycleDays.includes(c))) && (!it.notCycleDays || !it.notCycleDays.includes(c))
    && (!it.seasons || it.seasons.includes(s)) && (!it.from || k >= it.from) && (!it.to || k <= it.to);
  if (st && wake != null && Array.isArray(st.s.morning)) for (const m of st.s.morning) {
    const [off, x, n, days] = m; if (days && !days.includes(dow)) continue; L.push({t: wake + (+off || 0), x, n: tok(n)});
  }
  for (const it of R.items || []) {
    if (!it || !it.x || !ok(it)) continue;
    let t; const m = /^(wake|bed)([+-]\d+)?$/.exec(it.t || '');
    if (m) { const b = m[1] === 'wake' ? wake : bed; if (b == null) continue; t = b + +(m[2] || 0); } else t = toMin(it.t);
    if (t == null) continue;
    L.push({t, x: it.x, n: tok(it.n), link: it.link});
  }
  return L.sort((a, b) => a.t - b.t);
}
function dayNotes(d) {
  const R = P && P.routine, out = []; if (!R) return out;
  for (const n of R.notes || []) if (n && n.text && (!n.days || n.days.includes(d.getDay()))) out.push(n.text);
  const st = sleepStep(d);
  if (st && !st.last) out.push(T('Sleep transition: bed at {0}, target {1} from {2}.', hm(toMin(st.s.bed)), hm(toMin(st.target.bed)), fmt(pd(st.target.from), {day: 'numeric', month: 'long'})));
  return out;
}
function timeline(d) {
  const out = [];
  for (const o of [-1, 0, 1]) for (const x of agenda(add(d, o))) out.push(Object.assign({}, x, {abs: x.t + o * 1440, day: o}));
  return out.sort((a, b) => a.abs - b.abs);
}

/* ---------- reflection, planet, practices ---------- */
// a personal turn of the texts: people born on different days read a different phrase on the same day
const pOff = () => { const b = me().birth || (P && P.birth && P.birth.date) || me().name || (P && P.name) || ''; let h = 7; for (const ch of String(b)) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; };
function reflection(d, m) {
  const pp = P && (PT ? P.phrasesPt : P.phrases), mine = pp && Array.isArray(pp.phases) && pp.phases.length === 8 ? pp : null;
  const ph = (mine && mine.phases[m.idx] && mine.phases[m.idx].length ? mine.phases[m.idx] : MJ.REFLECT.phases[m.idx]);
  const qs = (mine && mine.questions && mine.questions[d.getDay()] && mine.questions[d.getDay()].length ? mine.questions[d.getDay()] : MJ.REFLECT.questions[d.getDay()]);
  const n = dn(d), o = pOff();
  return {phrase: ph[mod(n + o, ph.length)], q: qs[mod(n + Math.floor(o / 7), qs.length)]};
}
function practices(d, m) {
  const pl = PLANETS[d.getDay()], w = m.idx <= 4 ? 'w' : 'n';
  const f = MJ.FOCUS[pl.key][w], c = MJ.CREATE[pl.key][w], u = MJ.UPLIFT[mod(dn(d) * 5 + 3, MJ.UPLIFT.length)];
  return [['FOCUS · 5 MIN', '\u2609', f[0], f[1]], ['CREATIVITY · 5 MIN', pl.g, c[0], c[1]], ['UPLIFTING ACTION', '\u2726', u[0], u[1]]];
}

/* ---------- your sky × today ---------- */
function skyLinks(t) {
  const NT = natal(); if (!NT) return null;
  const dayPl = PLANETS[t.getDay()].key, cands = [];
  for (const tp of Object.keys(MJ.TP)) {
    const tl = norm(lonOf(tp, A.MakeTime(t)));
    for (const np of Object.keys(MJ.NP)) {
      const nl = NT[np]; if (typeof nl !== 'number') continue;
      const diff = Math.abs(mod(tl - nl + 180, 360) - 180);
      for (const asp of MJ.ASP) {
        const max = MJ.TP[tp].orb * (asp.a === 60 ? .8 : 1), orb = Math.abs(diff - asp.a);
        if (orb > max * 1.6) continue;
        const score = (1 - orb / (max * 1.6)) * asp.k + (tp === dayPl ? .3 : 0) + (tp === 'Moon' ? .2 : 0) + (np === dayPl ? .15 : 0) - (orb > max ? .4 : 0);
        cands.push({tp, np, asp, orb, tl, nl, score, hard: !!asp.hard || (asp.a === 0 && (tp === 'Mars' || tp === 'Saturn'))});
      }
    }
  }
  cands.sort((a, b) => b.score - a.score);
  const out = [], used = new Set();
  for (const c of cands) { if (used.has(c.tp)) continue; used.add(c.tp); out.push(c); if (out.length === 4) break; }
  return out.map(c => {
    const Tp = MJ.TP[c.tp], Np = MJ.NP[c.np];
    return {g: Tp.g, tp: c.tp, np: c.np, hard: c.hard,
      title: T_('{0} {1} your {2}', pln(c.tp), c.asp.w, Np.short || Np.name),
      meaning: T_('{0} in {1} {2} your natal {3} in {4}. Today it {5} {6}: {7}', Tp.the, sgn(signOf(c.tl)), c.asp.verb, Np.name, sgn(signOf(c.nl)), Tp.does, Np.theme, c.asp.tail),
      msg: c.hard ? Np.hard : Np.flow, practice: Np.practice};
  });
}

/* ---------- the crystal Moon and the serpent ---------- */
function heroSvg(p, c, idp) {
  // the serpent follows the Moon: one point per day from the New Moon (day 1 at the top), clockwise, starting again at each New Moon
  const moonOnly = !cyc(), cx = 195, cy = 150, R = 82, f1 = v => v.toFixed(1);
  ensureEv(add(now, -35), add(now, 35));
  const nms = ev.filter(e => e.k === 0).map(e => new Date(e.t.getFullYear(), e.t.getMonth(), e.t.getDate()));
  const nm0 = nms.filter(d => dn(d) <= dn(now)).pop() || add(now, -14), nm1 = nms.find(d => dn(d) > dn(now)) || add(nm0, 30);
  const n = dn(nm1) - dn(nm0);
  c = dn(now) - dn(nm0) + 1;
  const dcol = d => moonOnly ? '#CDBAF7' : scol(cday(add(nm0, d - 1)));
  const ring = (k, r, off) => Array.from({length: k}, (_, i) => { const a = (i + off) / k * 2 * Math.PI; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const r1 = ring(8, R * .36, .25), r2 = ring(16, R * .7, 0), r3 = ring(32, R, .5);
  const pal = ['#FFFFFF','#F7EDFB','#E9DDFB','#DCE6FD','#FBE3F0','#E2F7F2','#D9DBF8','#FFFFFF','#EEE6FF','#E6F3FF'];
  const tris = [];
  for (let i = 0; i < 8; i++) tris.push([[cx, cy], r1[i], r1[(i + 1) % 8]]);
  const strip = (a, b, k) => { for (let i = 0; i < k; i++) { const A0 = a[i], A2 = a[(i + 1) % k], B0 = b[2 * i], B1 = b[2 * i + 1], B2 = b[(2 * i + 2) % (2 * k)]; tris.push([A0, B0, B1], [A0, B1, A2], [A2, B1, B2]); } };
  strip(r1, r2, 8); strip(r2, r3, 16);
  const pts = t => t.map(q => f1(q[0]) + ',' + f1(q[1])).join(' ');
  const darkF = N ? 'rgba(30,46,95,.85)' : 'rgba(110,104,190,.28)', edge = N ? 'rgba(205,186,247,.35)' : 'rgba(255,255,255,.7)';
  let facD = '', facL = '';
  tris.forEach((t, i) => { const P_ = pts(t); facD += `<polygon points="${P_}" fill="${darkF}" stroke="${edge}" stroke-width=".5"/>`; facL += `<polygon points="${P_}" fill="${pal[(i * 7 + (i >> 2)) % pal.length]}" stroke="#FFFFFF" stroke-width=".6" stroke-opacity=".8"/>`; });
  let rays = '';
  for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * Math.PI + .1, a1 = i % 2 ? 150 : 175; rays += `<line x1="${f1(cx + 96 * Math.cos(a))}" y1="${f1(cy + 96 * Math.sin(a))}" x2="${f1(cx + a1 * Math.cos(a))}" y2="${f1(cy + a1 * Math.sin(a))}" stroke="${N ? '#E9E0FF' : '#FFFFFF'}" stroke-width=".7" opacity="${i % 2 ? .35 : .6}"/>`; }
  let serp = '', dotsA = '', dotsP = '', head = '', star = '';
  if (c) {
    const today = Math.min(c, n), OR = 106;
    const E = t => [cx + OR * Math.cos(t), cy + OR * Math.sin(t)];
    const tDay = d => (d - 1) / n * 2 * Math.PI - Math.PI / 2;
    const tH = tDay(today), span = Math.max(.3, tH - tDay(1) + .06), SEG = Math.max(24, Math.round(span * 34));
    const pt = s => tH - .1 - s * (span - .1);
    const width = s => { const neck = s < .05 ? .7 + s * 6 : 1; return (1.3 + 5.4 * Math.pow(1 - s, .8)) * neck; };
    const pearl = ['#FFFFFF','#FBF7FF','#F6F4FF','#FDF6FB','#F4F8FF'], segs = [];
    for (let i = 0; i < SEG; i++) {
      const s0 = i / SEG, s1 = (i + 1) / SEG, Aa = E(pt(s0)), Bb = E(pt(s1)), dx = Bb[0] - Aa[0], dy = Bb[1] - Aa[1], L = Math.hypot(dx, dy) || 1;
      let nx = -dy / L, ny = dx / L; if ((Aa[0] - cx) * nx + (Aa[1] - cy) * ny < 0) { nx = -nx; ny = -ny; }
      const wa = width(s0) / 2, wb = width(s1) / 2, Pq = (Q, w, sg) => [Q[0] + nx * w * sg, Q[1] + ny * w * sg];
      const mx = (Aa[0] + Bb[0]) / 2, my = (Aa[1] + Bb[1]) / 2, wm = (wa + wb) / 2, tx = dx / L, ty = dy / L;
      const scl = [[mx - tx * L * .7, my - ty * L * .7], [mx + nx * wm * .5, my + ny * wm * .5], [mx + tx * L * .7, my + ty * L * .7], [mx - nx * wm * .5, my - ny * wm * .5]];
      const hA = Pq(Aa, wa * .5, 1), hB = Pq(Bb, wb * .5, 1), fill = pearl[i % pearl.length];
      segs.push(`<polygon points="${pts([Pq(Aa, wa, 1), Pq(Bb, wb, 1), Pq(Bb, wb, -1), Pq(Aa, wa, -1)])}" fill="${fill}" stroke="${fill}" stroke-width=".6"/><polygon points="${pts(scl)}" fill="#C9C2EE" opacity=".35"/><line x1="${f1(hA[0])}" y1="${f1(hA[1])}" x2="${f1(hB[0])}" y2="${f1(hB[1])}" stroke="#FFFFFF" stroke-width=".7" stroke-linecap="round"/>`);
    }
    serp = `<g filter="url(#mjSoft)" opacity=".92">${segs.reverse().join('')}</g>`;
    for (let d = 1; d < today; d++) { const q = E(tDay(d)); dotsP += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="2.2" fill="${dcol(d)}" stroke="#FFFFFF" stroke-width=".6"/>`; }
    for (let d = today + 1; d <= n; d++) { const q = E(tDay(d)); dotsA += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="2.1" fill="${dcol(d)}" fill-opacity=".8" stroke="#FFFFFF" stroke-width=".6"/>`; }
    const s1x = cx, s1y = cy - OR - 12, r = 5;
    star = `<path class="mj-tw" d="M${s1x} ${s1y - r}l${r * .3} ${r * .7} ${r * .7} ${r * .3} ${-r * .7} ${r * .3} ${-r * .3} ${r * .7} ${-r * .3} ${-r * .7} ${-r * .7} ${-r * .3} ${r * .7} ${-r * .3}z" fill="#FFFFFF" stroke="#CDBAF7" stroke-width=".5"/>`;
    const H = E(tH), H2 = E(tH + .05), ang = Math.atan2(H2[1] - H[1], H2[0] - H[0]) * 180 / Math.PI;
    head = `<circle cx="${f1(H[0])}" cy="${f1(H[1])}" r="15" fill="url(#mjGlow)"/><g transform="translate(${f1(H[0])} ${f1(H[1])}) rotate(${ang.toFixed(1)}) scale(.66)" filter="url(#mjSoft)">
      <path d="M22 0 L30 0 M30 0 L34 -2.6 M30 0 L34 2.6" stroke="#E58BD0" stroke-width="1.1" stroke-linecap="round" fill="none"/>
      <path d="M-6 -6.2 C 2 -9.4, 11 -8.6, 17 -5 C 21.5 -2.6, 23 -1, 23 0 C 23 1, 21.5 2.6, 17 5 C 11 8.6, 2 9.4, -6 6.2 Z" fill="url(#mjHead)" stroke="#FFFFFF" stroke-width=".8"/>
      <path d="M0 -3.2 C 5 -4.6, 10 -4.2, 15 -2 M0 3.2 C 5 4.6, 10 4.2, 15 2 M3 0 C 7 -1, 12 -1, 17 0" stroke="#FFFFFF" stroke-width=".6" fill="none" opacity=".8"/>
      <ellipse cx="11.5" cy="-5.2" rx="2.6" ry="1.9" fill="url(#mjEye)" stroke="#2F3D7A" stroke-width=".4"/><ellipse cx="11.5" cy="5.2" rx="2.6" ry="1.9" fill="url(#mjEye)" stroke="#2F3D7A" stroke-width=".4"/>
      <rect x="11.2" y="-6.6" width=".7" height="2.8" rx=".3" fill="#0D1533"/><circle cx="12.4" cy="-5.8" r=".5" fill="#FFFFFF"/>
      <rect x="11.2" y="3.8" width=".7" height="2.8" rx=".3" fill="#0D1533"/><circle cx="12.4" cy="4.6" r=".5" fill="#FFFFFF"/>
      <circle cx="20" cy="-1.3" r=".45" fill="#2F3D7A"/><circle cx="20" cy="1.3" r=".45" fill="#2F3D7A"/><path d="M8 -2 l1 -1.6 1 1.6 -1 1.6z" fill="#FFFFFF"/></g>`;
  }
  const pct = Math.round((1 - Math.cos(2 * Math.PI * p)) / 2 * 100);
  const label = T('The Moon as a crystal, {0}% lit', pct) + T(', circled by a glowing serpent that grows through the Moon cycle; its head is on day {0} of {1}', c, n);
  return `<svg class="hero" viewBox="0 0 390 300" role="img" aria-label="${esc(label)}">
    <defs><clipPath id="${idp}Lit"><path d="${litPath(p, R, cx, cy)}"${flip(cx)}/></clipPath></defs>
    <circle cx="195" cy="150" r="128" fill="url(#mjGlow)" opacity="${N ? .55 : .9}"/>
    <g class="mj-ray">${rays}</g>
    <ellipse cx="195" cy="276" rx="150" ry="18" fill="none" stroke="url(#mjHolo)" stroke-width="1.4"/>
    <ellipse cx="195" cy="276" rx="66" ry="8" fill="${N ? 'rgba(205,186,247,.14)' : 'rgba(255,255,255,.75)'}" stroke="url(#mjHolo)" stroke-width="1.6"/>
    ${c ? `<circle cx="195" cy="150" r="106" fill="none" stroke="url(#mjHolo)" stroke-width=".9" stroke-dasharray="1 5" stroke-linecap="round" opacity=".8"/>` : ''}
    <g>${dotsA}${star}</g>
    <g>${facD}</g><g clip-path="url(#${idp}Lit)">${facL}</g>
    <circle cx="195" cy="150" r="82" fill="none" stroke="url(#mjHolo)" stroke-width="1.4"/>
    ${serp}${dotsP}${head}
    <g class="mj-ray"><circle cx="247" cy="96" r="16" fill="url(#mjGlow)"/><rect x="187" y="95.4" width="120" height="1.2" fill="url(#mjRayH)"/><rect x="246.4" y="56" width="1.2" height="80" fill="url(#mjRayV)"/><path d="M247 86 l2.4 7.6 7.6 2.4 -7.6 2.4 -2.4 7.6 -2.4 -7.6 -7.6 -2.4 7.6 -2.4z" fill="#FFFFFF"/></g>
    <path class="mj-tw" d="M52 50 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3z" fill="#FFFFFF" stroke="#CDBAF7" stroke-width=".6"/>
    <path class="mj-tw" style="animation-delay:1.4s" d="M340 214 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="#FFFFFF" stroke="#9FB6FF" stroke-width=".6"/>
    <path class="mj-tw" style="animation-delay:.7s" d="M328 30 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" fill="#F5D6E7"/>
    <path class="mj-tw" style="animation-delay:2.1s" d="M40 232 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" fill="#A8F0E0"/>
  </svg>`;
}

/* ---------- small building blocks ---------- */
const MERKABA = `<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" class="ico"><g fill="none" stroke="url(#mjHolo)" stroke-width="1.1" stroke-linejoin="round"><path d="M17 2 L30 25 L4 25 Z" fill="rgba(205,186,247,.18)"/><path d="M17 32 L4 9 L30 9 Z" fill="rgba(168,240,224,.14)"/></g><g fill="none" stroke="currentColor" stroke-width=".7" opacity=".7"><path d="M17 2 L17 18 M4 25 L17 18 L30 25 M17 32 L17 16 M4 9 L17 16 L30 9"/></g><circle cx="17" cy="17" r="1.6" fill="#FFFFFF"/></svg>`;
const SHIP = `<svg class="ico" width="46" height="46" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="ufoB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".4" stop-color="#E9DDFB"/><stop offset=".75" stop-color="#9FB6FF"/><stop offset="1" stop-color="#CDBAF7"/></linearGradient><radialGradient id="ufoD" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#C8F3EA"/><stop offset="1" stop-color="#7FB8E8"/></radialGradient><linearGradient id="ufoL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3DC" stop-opacity=".85"/><stop offset="1" stop-color="#A8F0E0" stop-opacity="0"/></linearGradient></defs>
  <circle cx="24" cy="22" r="21" fill="url(#mjGlow)" opacity=".9"/>
  <path class="ufo-beam" d="M18.5 27 L13 45 L35 45 L29.5 27Z" fill="url(#ufoL)"/>
  <g class="ufo"><path d="M15.5 20.5 C15.5 13.6 19.4 10.4 24 10.4 C28.6 10.4 32.5 13.6 32.5 20.5Z" fill="url(#ufoD)" stroke="#FFFFFF" stroke-width="1"/><path d="M19 14.6 C20.4 12.8 22 12.2 23.4 12.1" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" fill="none"/>
  <ellipse cx="24" cy="22.6" rx="18" ry="5.6" fill="url(#ufoB)" stroke="#FFFFFF" stroke-width="1"/><ellipse cx="24" cy="21.4" rx="12" ry="2" fill="#FFFFFF" opacity=".55"/>
  <circle class="ufo-l" cx="12.5" cy="23.6" r="1.4" fill="#F5D6E7"/><circle class="ufo-l" style="animation-delay:.3s" cx="18" cy="25.4" r="1.4" fill="#A8F0E0"/><circle class="ufo-l" style="animation-delay:.6s" cx="24" cy="26" r="1.4" fill="#FFF3DC"/><circle class="ufo-l" style="animation-delay:.9s" cx="30" cy="25.4" r="1.4" fill="#9FB6FF"/><circle class="ufo-l" style="animation-delay:1.2s" cx="35.5" cy="23.6" r="1.4" fill="#E58BD0"/></g>
  <path class="mj-tw" d="M7 8 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2z" fill="#FFFFFF"/><path class="mj-tw" style="animation-delay:.9s" d="M41 33 l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1z" fill="#FFF3DC"/><path class="mj-tw" style="animation-delay:1.7s" d="M40 6 l.8 1.8 1.8 .8 -1.8 .8 -.8 1.8 -.8 -1.8 -1.8 -.8 1.8 -.8z" fill="#A8F0E0"/></svg>`;
const SHIP_BLUE = (() => {
  let x = SHIP.replace(/ufo([BDL])/g, 'ub$1').replace('<defs>', '<defs><radialGradient id="ubG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#EAF2FF"/><stop offset=".6" stop-color="#9CC4FF" stop-opacity=".55"/><stop offset="1" stop-color="#6F9BFF" stop-opacity="0"/></radialGradient>').replace('url(#mjGlow)', 'url(#ubG)');
  for (const [a, b] of [['#E9DDFB', '#A9C8FF'], ['#9FB6FF', '#3F78F0'], ['#CDBAF7', '#2A5BD8'], ['#C8F3EA', '#8DB8FF'], ['#7FB8E8', '#2F63E0'], ['#FFF3DC', '#E6F0FF'], ['#A8F0E0', '#9CC4FF'], ['#F5D6E7', '#CFE0FF'], ['#E58BD0', '#5C8CFF']]) x = x.split(a).join(b);
  return x;
})();
const GALAXY = (() => {
  const orb = (rx, ry, dur, r, col, beg) => `<ellipse cx="24" cy="24" rx="${rx}" ry="${ry}" fill="none" stroke="#9C86F0" stroke-width=".7" stroke-dasharray="1 1.6" opacity=".95"/><circle r="${r}" fill="${col}" stroke="#FFFFFF" stroke-width=".6"><animateMotion dur="${dur}s" begin="${beg}s" repeatCount="indefinite" path="M${24 - rx} 24a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0"/></circle>`;
  return `<svg class="ico galaxy" width="46" height="46" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="gxC" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#FFF3DC"/><stop offset=".7" stop-color="#F5D6E7" stop-opacity=".7"/><stop offset="1" stop-color="#CDBAF7" stop-opacity="0"/></radialGradient></defs>
  <circle cx="24" cy="24" r="23" fill="url(#mjGlow)"/>
  <g class="gx-arms" fill="none" stroke-linecap="round"><path d="M24 24c3-5 10-6 14-2s3 11-3 14" stroke="#E58BD0" stroke-width="1.6"/><path d="M24 24c-3 5-10 6-14 2s-3-11 3-14" stroke="#7F9CF5" stroke-width="1.6"/><path d="M24 24c5 2 6 8 2 11" stroke="#6FD8C2" stroke-width="1.1"/><path d="M24 24c-5-2-6-8-2-11" stroke="#B49CF2" stroke-width="1.1"/>
  <circle cx="36.5" cy="18" r=".7" fill="#FFFFFF"/><circle cx="11.5" cy="30" r=".7" fill="#FFFFFF"/><circle cx="31" cy="33" r=".5" fill="#F5D6E7"/><circle cx="17" cy="15" r=".5" fill="#A8F0E0"/></g>
  <g transform="rotate(-18 24 24)">${orb(9, 4.5, 5, 1.8, '#6FD8C2', 0)}${orb(15, 7.5, 9, 2.2, '#E58BD0', -3)}${orb(20.5, 10, 14, 2.6, '#7F9CF5', -8)}</g>
  <circle cx="24" cy="24" r="8" fill="url(#gxC)"/><circle cx="24" cy="24" r="2.6" fill="#FFFFFF" stroke="#F5D6E7" stroke-width=".6"/>
  <path class="mj-tw" d="M40 5l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#FFFFFF" stroke="#CDBAF7" stroke-width=".5"/><path class="mj-tw" style="animation-delay:1.3s" d="M7 37l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#FFF3DC"/></svg>`;
})();
const sunSignOf = d => signOf(lonOf('Sun', noon(d)));
/* a birth chart from the birth date and time (noon when the time is not known), when no profile brings one */
let natalKey = '', natalVal = null;
function tzOff(tz, d) { try { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'}).formatToParts(d).map(x => [x.type, x.value])); return (Date.UTC(+p.year, p.month - 1, +p.day, +p.hour % 24, +p.minute) - Math.floor(d.getTime() / 6e4) * 6e4) / 6e4; } catch (e) { return -d.getTimezoneOffset(); } }
function natal() {
  if (P && P.natal) return P.natal;
  const b = me().birth; if (!isDate(b)) return null;
  const k = b + '|' + (me().btime || '') + '|' + JSON.stringify(me().placeGeo || ''); if (k === natalKey) return natalVal;
  const d = pd(b), t = toMin(me().btime), g = me().placeGeo, out = {};
  let at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, t == null ? 720 : t);
  if (g && g.tz) { const u = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 0, t == null ? 720 : t); at = new Date(u - tzOff(g.tz, new Date(u)) * 6e4); }
  for (const pl of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']) out[pl] = norm(lonOf(pl, A.MakeTime(at)));
  if (t != null && g && typeof g.lat === 'number') { // the Ascendant, from the sidereal time at the birth place
    const r = Math.PI / 180, ramc = (A.SiderealTime(A.MakeTime(at)) * 15 + g.lon) * r, e = 23.4393 * r, f = g.lat * r;
    out.Asc = norm(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(e) + Math.tan(f) * Math.sin(e))) / r);
  }
  natalKey = k; return natalVal = out;
}
const elemLink = (a, b) => a === b ? 'same' : ({Fire: 'Air', Air: 'Fire', Earth: 'Water', Water: 'Earth'})[a] === b ? 'kind' : 'stretch';
const wishOfDay = d => { const W = (me().wants || []).filter(x => MJ.WANT_TIPS[x]); return W.length ? W[mod(dn(d), W.length)] : null; };
const wishTip = d => { const w = wishOfDay(d); if (!w) return ''; const n = me().wantsNote; return `${divider}<div class="ht lab2">${esc(T('FOR MORE {0}', up(wantN(w))))}</div><p class="ht it msg">${esc(MJ.WANT_TIPS[w][mod(dn(d), MJ.WANT_TIPS[w].length)])}</p>${n ? `<p class="ht p13">${esc(T('In your words: {0}', n))}</p>` : ''}`; };
const card = (inner, cls = '') => `<section class="glass card ${cls}"><div class="shine" aria-hidden="true"></div>${inner}</section>`;
/* a small box with a short line; tap to open the rest */
const foldCard = (key, label, info, body, tap = 'Tap to expand') => `<details class="glass card fold" data-fold="${key}"${ui.fold[key] ? ' open' : ''}><div class="shine" aria-hidden="true"></div><summary><span class="grow"><span class="ht lab">${T(label)}</span>${info ? `<span class="ht p13 finfo">${info}</span>` : ''}<span class="ht it wtap">${T(tap)}</span></span><span class="wchev" aria-hidden="true">›</span></summary><div class="wbody">${body}</div></details>`;
const MODE_TXT = {moon: 'MIRAJ will follow the energy of the Moon and connect with your astrology, so you can sync with the natural rhythm of Earth and Cosmos.', cycle: 'MIRAJ will follow the Moon and your menstrual cycle, connecting with your astrology to sync your inner and outer world rhythm with the natural rhythm of Earth and Cosmos.'};
const lab = (t, tag = 'h2', extra = '') => `<${tag} class="ht lab"${extra}>${esc(T(t))}</${tag}>`;
const divider = '<div class="div" aria-hidden="true"></div>';
/* a box that folds to a calm confirmation once saved */
const savedHead = (title, at, fresh) => `<div class="svdh${fresh ? ' fresh' : ''}"><span class="svdi" aria-hidden="true">✦</span><div><div class="ht ttl h3">${esc(T(title))}</div><div class="ht small">${esc(T('Saved ✓ {0}', hm(mins(new Date(at)))))}</div></div></div>`;
const pageHead = (label, title, lead) => `<div class="phead"><div class="ht lab">${esc(T(label))}</div><h1 class="ht ttl h1">${esc(T(title))}</h1>${lead ? `<p class="ht lead">${esc(T(lead))}</p>` : ''}</div>`;
function statusRow() {
  const m = mphase(now), c = cday(now), s = season(c);
  return `<div class="status">${miniMoon(A.MoonPhase(now) / 360, 34, {grad: true, ring: true})}<div class="ht">${esc(T('{0} · Moon in {1}', m.name, sgn(msign(now))))}${c ? `<br>${esc(T('Body: {0} · day {1}', ssn(s), c))}` : ''}</div></div>`;
}

/* ---------- views ---------- */
let now = new Date(), view = '';
const ui = {sky: -1, mv: null, sel: null, mark: false, np: '2', ne: 'A', ag: null, agDay: null, lw: 'full', letter: '', seedEdit: null, fold: {}, meDirty: false};

function renderTop() {
  $('#date').textContent = up(fmt(now, {weekday: 'short', day: 'numeric', month: 'short'})).replace(',', '');
}

/* ---------- New and Full Moon rituals, and the Full Moon in your Sun sign ---------- */
const sunSign = () => { const nt = natal(); return nt && typeof nt.Sun === 'number' ? signOf(nt.Sun) : isDate(me().birth) ? sunSignOf(pd(me().birth)) : null; };
function ritualNear(d) {
  ensureEv(add(d, -2), add(d, 5));
  const ss = sunSign();
  for (const e of ev) {
    if (e.k !== 0 && e.k !== 2) continue;
    const dd = dn(e.t) - dn(d), mine = e.s === ss;
    if (dd >= -1 && dd <= (mine && e.k === 2 ? 3 : 1)) return Object.assign({dd, mine, full: e.k === 2}, e);
  }
  return null;
}
function ritualCard(d) {
  const r = ritualNear(d); if (!r) return '';
  const R = MJ.RITUAL[r.full ? 'full' : 'new'];
  const head = r.full ? (r.dd === 0 ? 'Today is Full Moon' : r.dd === 1 ? 'Tomorrow is Full Moon' : r.dd === -1 ? 'Yesterday was Full Moon' : 'Full Moon in {0} days')
    : (r.dd === 0 ? 'Today is New Moon' : r.dd === 1 ? 'Tomorrow is New Moon' : 'Yesterday was New Moon');
  const icon = r.full
    ? `<svg class="ritmoon full" viewBox="0 0 80 80" aria-hidden="true"><defs><radialGradient id="ritF" cx="40%" cy="36%" r="70%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#FBF4FF"/><stop offset="1" stop-color="#E4D8FA"/></radialGradient><radialGradient id="ritG"><stop offset=".45" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset="1" stop-color="#E9D8FF" stop-opacity="0"/></radialGradient></defs><circle cx="40" cy="40" r="39" fill="url(#ritG)"/><circle cx="40" cy="40" r="22" fill="url(#ritF)" stroke="#FFFFFF" stroke-width="1"/><circle cx="33" cy="35" r="3.2" fill="#E6DCF8" opacity=".7"/><circle cx="46" cy="46" r="4.2" fill="#E6DCF8" opacity=".55"/><circle cx="45" cy="31" r="2" fill="#E6DCF8" opacity=".6"/></svg>`
    : `<svg class="ritmoon new" viewBox="0 0 80 80" aria-hidden="true"><defs><radialGradient id="ritN" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#3B4A8C"/><stop offset="1" stop-color="#151D45"/></radialGradient><radialGradient id="ritNG"><stop offset=".5" stop-color="#CDBAF7" stop-opacity=".55"/><stop offset="1" stop-color="#CDBAF7" stop-opacity="0"/></radialGradient></defs><circle cx="40" cy="40" r="36" fill="url(#ritNG)"/><circle cx="40" cy="40" r="22" fill="url(#ritN)" stroke="#E9DDFB" stroke-width="1.2"/><path d="M52 24 a22 22 0 0 1 0 32" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".85"/></svg>`;
  const when = esc(T(r.full ? 'Full Moon in {0}' : 'New Moon in {0}', sgn(r.s)) + ' · ' + fmt(r.t, {weekday: 'short', day: 'numeric', month: 'short'}) + ' ' + hm(mins(r.t)));
  const mine = r.mine ? `<p class="ht p14 ritme">✦ ${esc(T(r.full ? 'This Full Moon is in {0}, your Sun sign: your personal Full Moon of the year. A strong moment to release what no longer fits who you are becoming.' : 'This New Moon is in {0}, your Sun sign: your personal New Moon of the year. A strong moment to plant the intentions of your new year.', sgn(r.s)))}</p>` : '';
  return `<details class="glass card fold ritc" data-fold="rit"${ui.fold.rit ? ' open' : ''}><div class="shine" aria-hidden="true"></div><summary>${icon}
    <span class="ht ttl ritt">${esc(T(head, r.dd))}</span>${r.mine ? `<span class="ht lab2">${T(r.full ? 'YOUR PERSONAL FULL MOON' : 'YOUR PERSONAL NEW MOON')}</span>` : ''}
    <span class="ht it refl">${esc(R.intro)}</span><span class="ht it wtap">${T('Tap to explore the ritual')}</span></summary>
    <div class="wbody"><p class="ht small ritwhen">${when}</p>${mine}<ol class="ht tl ritl">${R.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="ht p13">${esc(R.close)}</p></div></details>`;
}
/* reminders for the Full Moon in your Sun sign: three days before and on the day, at 9:00 */
function ritualItems(from, days) {
  const ss = sunSign(); if (!ss) return [];
  ensureEv(add(from, -1), add(from, days + 4));
  const L = [];
  for (const e of ev) {
    if (e.k !== 2 || e.s !== ss) continue;
    const day0 = new Date(e.t.getFullYear(), e.t.getMonth(), e.t.getDate(), 9, 0).getTime(), pre = day0 - 3 * 864e5;
    L.push({at: pre, t: T('Your personal Full Moon is coming'), b: T('In 3 days the Full Moon is in {0}, your Sun sign. Prepare your ritual.', sgn(e.s)), v: 'today', k: 'sfp' + e.d});
    L.push({at: day0, t: T('Your personal Full Moon'), b: T('Today the Full Moon is in {0}, your Sun sign. Open MIRAJ for your ritual.', sgn(e.s)), v: 'today', k: 'sfm' + e.d});
  }
  return L;
}
/* the first week: one small step a day, to learn MIRAJ gently */
const FW = [
  ['today', 'Meet your day', 'Read your Reflection and the Moon of today. Tap ? at the top on any page to learn what it holds.', 'Take the tour', 'tour'],
  ['plan', 'Plan with the Moon', 'Add your first task and try a 5-minute practice.', 'Open Plan', '#plan'],
  ['axis', 'Close the day', 'Tonight, breathe with the Moon for one minute and rate your clarity.', 'Open Axis', '#axis'],
  ['moon', 'Write to the Moon', 'Open the Moon page and write a short note for today.', 'Open Moon', '#moon'],
  ['sky', 'Dive into your cosmos', 'Turn the sky with your finger and find your constellation.', 'Open the sky', '#sky'],
  ['insight', 'Play', 'Play one of today’s games and collect your stars.', 'Open Insight', '#insight'],
  ['weekly', 'Look back', 'Look back at your week, and keep your MIRAJ safe with a cloud copy.', 'Open the review', '#weekly']];
function fwState() { if (!meta.fw) { meta.fw = {start: ymd(now), done: {}}; save(); } return meta.fw; }
function firstWeekCard() {
  const f = fwState(); if (f.off) return '';
  const n = dn(now) - dn(pd(f.start)) + 1; if (n < 1 || n > 7) return '';
  const [, t, x, b, go] = FW[n - 1], done = !!f.done[n];
  return card(`<div class="rowsb">${lab('FIRST WEEK')}<span class="ht small">${esc(T('Day {0} of 7', n))}</span></div>
    <div class="fwdots" aria-hidden="true">${FW.map((_, i) => `<i class="${i + 1 < n || f.done[i + 1] ? 'on' : ''}${i + 1 === n ? ' now' : ''}"></i>`).join('')}</div>
    <h3 class="ht ttl h3">${esc(T(t))}</h3><p class="ht p14">${esc(T(x))}</p>
    <div class="g2">${go === 'tour' ? `<button class="btn" data-act="fwGo" data-n="${n}" data-go="tour">${T(b)}</button>` : `<a class="btn" href="${go}" data-act="fwGo" data-n="${n}" data-go="${go}">${T(b)}</a>`}<button class="seg" data-act="fwDone" data-n="${n}" aria-pressed="${done}">${done ? T('Done ✓') : T('I did it')}</button></div>
    <button class="linkbtn fwoff" data-act="fwOff">${T('Hide the guide')}</button>`, 'fwc');
}
/* after a week, invite to keep a locked cloud copy */
function cloudNudge() {
  if (cloud() || !meta.fw) return '';
  const n = dn(now) - dn(pd(meta.fw.start)) + 1; if (n < 7) return '';
  if (meta.cloudLater && dn(now) < dn(pd(meta.cloudLater))) return '';
  return card(`<div class="glow sgl" aria-hidden="true">☁</div>${lab('KEEP YOUR MIRAJ SAFE')}<p class="ht p14">${T('A week of your notes, nights and Moons lives on this iPhone. Turn on the cloud copy, locked with a secret phrase only you know, so nothing is lost if you change phones.')}</p>
    <div class="g2"><button class="btn" data-act="cloudGo">${T('Turn on the cloud copy')}</button><button class="seg" data-act="cloudLater">${T('Later')}</button></div>`, 'center');
}
function renderToday() {
  const m = mphase(now), c = cday(now), s = season(c), sg = msign(now), pNow = A.MoonPhase(now) / 360;
  const pct = Math.round((1 - Math.cos(2 * Math.PI * pNow)) / 2 * 100), ph = PH[m.idx], pl = PLANETS[now.getDay()], rf = reflection(now, m);
  const pr = predict();
  let h = cyc() ? `<button class="herobox herotap" data-act="moonTap" aria-label="${esc(T('Tap the Moon when your period starts'))}">${heroSvg(pNow, c, 'hero')}</button>` : `<div class="herobox">${heroSvg(pNow, c, 'hero')}</div>`;
  h += `
  <div class="heroText">${(me().name || (P && P.name)) ? `<div class="ht lab hello">${up(T(mins(now) < 720 ? 'Good morning' : mins(now) < 1080 ? 'Good afternoon' : 'Good evening'))}, ${esc(up(me().name || P.name))}</div>` : ''}<h1 class="ht ttl dream">${esc(MJ.HERO_TITLE)}</h1>
  <div class="ht lab2">${esc(up(T('{0} in {1}', MJ.MTITLE[m.idx], sgn(sg))))}<br>${T('{0}% LIT', pct)} · ${up(eln(ELEM[sg]))}</div>
  <p class="ht it heroEnergy">${esc(ph[0])}. ${esc(ph[1])}</p>${predLine(pr)}</div><div class="cards">`;
  // the turning points of the year: the day before and on the day, always first
  try { h += wheelToday(now); } catch (e) { console.error(e); }
  // Reflection, then the New and Full Moon rituals
  h += card(`${MERKABA}${lab('REFLECTION')}<p class="ht it refl">${esc(rf.phrase)}</p><p class="ht refq">${esc(rf.q)}</p>`, 'center');
  try { h += ritualCard(now); } catch (e) { console.error(e); }
  // the first week, and the cloud copy invitation after it
  h += firstWeekCard() + cloudNudge();
  // 28-day review ready
  if (insDay() > 28) h += `<a class="glass card rowc wk" href="#insight"><div class="shine" aria-hidden="true"></div><div class="sunorb" aria-hidden="true">✦</div><div><div class="ht ttl h3">Your 28 days are complete</div><div class="ht p13">See what happened in these four weeks, and what to expand, change or improve.</div><div class="ht it wtap tapl">${T('Tap to open')}</div></div></a>`;
  // Sunday: the day of action and organisation
  if (isReview(now)) {
    const set = (weekly[ymd(now)] || {}).agDays || [];
    h += `<a class="glass card rowc wk" href="#weekly"><div class="shine" aria-hidden="true"></div><div class="ship">${SHIP}</div><div><div class="ht ttl h3">Organise your week</div><div class="ht p13">${set.length ? T('Next week’s agenda: {0} of 7 days set. Tap to finish your weekly review.', set.length) : T('Today is for action and organisation: review the week and set the agenda of the next one.')}</div><div class="ht it wtap tapl">${T('Tap to open')}</div></div></a>`;
  }
  // a sealed letter that opens today, the turning points of the year, and an echo of an earlier Moon
  h += backupCard() + letterToday() + echoCard(now);
  // Day of the planet
  const life = MJ.PLANETS_LIFE[pl.key] && me().life && me().life !== 'business' ? MJ.PLANETS_LIFE[pl.key] : null, focus = life ? life.focus : pl.focus;
  const tr = (life || pl).try[pgroup(m.idx)];
  h += card(`<div class="row1"><div class="glow pg" aria-hidden="true">${pl.g}</div><h2 class="ht ttl h2">${esc(pl.title)}</h2></div>
    <p class="ht"><b>Energy:</b> ${esc(pl.energy)}</p><p class="ht"><b>Focus:</b> ${esc(focus)}</p>${divider}
    ${lab('TRY TODAY', 'h3')}<ul class="ht tl">${tr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    ${lab(T('CONNECT WITH {0} · 3 MIN', up(pln(pl.key))), 'h3')}<p class="ht it conn">${esc(pl.connect)}</p>`);
  // Your sky × today
  const L = skyLinks(now);
  if (L && L.length) {
    const sunSign = signOf(natal().Sun), o = ui.sky >= 0 && ui.sky < L.length ? L[ui.sky] : null;
    const flows = L.filter(x => !x.hard), hard = L.find(x => x.hard);
    let sum = flows.length >= 2 ? T('{0} and {1} support you today.', MJ.TP[flows[0].tp].word, MJ.TP[flows[1].tp].word.toLowerCase()) + ' ' + MJ.NP[flows[0].np].flow
      : flows.length ? T('{0} supports you today.', MJ.TP[flows[0].tp].word) + ' ' + MJ.NP[flows[0].np].flow : T('A day to move with care. Choose one thing and do it well.');
    h += card(`<div class="rowsb">${lab('YOUR SKY × TODAY')}<span class="ht small">${esc(T('{0} Sun', sgn(sunSign)))}</span></div>
      <div class="skygrid">${L.map((x, i) => `<button class="pill${i === ui.sky ? ' on' : ''}" data-act="sky" data-i="${i}" aria-expanded="${i === ui.sky}"><span class="pg2" aria-hidden="true">${x.g}</span><span class="ht">${esc(x.title)}</span></button>`).join('')}</div>
      ${o ? `<div class="skypanel"><div class="row1"><span class="glow sg" aria-hidden="true">${o.g}</span><h3 class="ht ttl h3">${esc(o.title)}</h3></div>
        <div class="ht lab2">MEANING</div><p class="ht p14">${esc(o.meaning)}</p>
        <div class="ht lab2">MAIN MESSAGE</div><p class="ht it msg">${esc(o.msg)}</p>
        <div class="ht lab2">PRACTICE · 3 MIN</div><p class="ht p14">${esc(o.practice)}</p></div>` : ''}
      <p class="ht">${esc(sum)}</p>${hard ? `<p class="ht p14"><b>Watch:</b> ${esc(hard.title)}. ${esc(MJ.NP[hard.np].hard)}</p>` : ''}${wishTip(now)}${skyDive()}`);
  } else {
    const bs = isDate(me().birth) ? sunSignOf(pd(me().birth)) : null, w = wishOfDay(now);
    if (bs || w) h += card(`<div class="rowsb">${lab('YOUR SKY × TODAY')}${bs ? `<span class="ht small">${esc(T('{0} Sun', sgn(bs)))}</span>` : ''}</div>${bs ? `<p class="ht p14">${esc(MJ.SUN_MOON[elemLink(ELEM[bs], ELEM[sg])])}</p>` : ''}${wishTip(now)}${skyDive()}`);
    else h += card(`${lab('YOUR SKY × TODAY')}<p class="ht p14">Add your birth date and wishes in Settings › About you, or load a profile, to see how today’s sky meets you.</p><a class="ht link" href="#settings">Open Settings ›</a>${skyDive()}`);
  }
  // Now
  const tl = timeline(now), mm = mins(now);
  let i = -1; tl.forEach((x, j) => { if (x.abs <= mm) i = j; });
  const three = tl.slice(Math.max(0, i), Math.max(0, i) + 3);
  const extra = x => [x.n, x.day === 1 ? T('tomorrow') : ''].filter(Boolean).join(' · ');
  h += card(`<div class="rowsb">${lab(i >= 0 ? 'NOW' : 'NEXT')}${c ? `<span class="body"><span class="dot" style="background:${scol(c)}"></span><span class="ht">${esc(T('Body · {0} · day {1}', ssn(s), c))}</span></span>` : ''}</div>
    ${three.length ? `<div class="nowrow"><span class="ht tbig">${hm(three[0].abs)}</span><span class="ht nowt">${esc(three[0].x)}${extra(three[0]) ? ` <span class="w4">· ${esc(extra(three[0]))}</span>` : ''}</span></div>${divider}
    ${three.slice(1).map(x => `<div class="nextrow"><span class="ht tsm">${hm(x.abs)}</span><span class="ht">${esc(x.x)}${x.day === 1 ? `<span class="w4"> · ${T('tomorrow')}</span>` : ''}</span></div>`).join('')}
    <a class="ht link" href="#day">See the whole day ›</a>`
    : `<p class="ht p14">Nothing on your agenda yet. Add what you want to do today, with times.</p><a class="ht link" href="#day">Plan your day ›</a>`}`, 'tnext');
  h += '</div>';
  $('#v-today').innerHTML = h;
}

function upcoming() {
  const out = [], c = cday(now), s = season(c);
  if (c) {
    for (let i = 1; i < 60; i++) { const d = add(now, i); if (season(cday(d)) !== s) { out.push([T('{0} begins', ssn(season(cday(d)))), d]); break; } }
    for (let i = 1; i < 60; i++) { const d = add(now, i); if (cday(d) === 1) { out.push([T('Next period (forecast)'), d]); break; } }
    if (P && P.routine && (P.routine.items || []).some(it => it.cycleDays && it.cycleDays.includes(22)))
      for (let i = 1; i < 45; i++) { const d = add(now, i); if (cday(d) === 22) { out.push([T('Monthly balance'), d]); break; } }
  }
  ensureEv(add(now, -40), add(now, 60));
  const t0 = now.getTime();
  for (const k of [0, 2]) { const e = ev.find(e => e.k === k && e.t > t0); if (e) out.push([T('{0} in {1}', PHN[k * 2], sgn(e.s)), e.t]); }
  for (const e of wheelNext(now)) if (dn(e.d) - dn(now) <= 60) out.push([wName(e.k), e.d]);
  for (const l of letters) if (!l.r && isDate(l.o) && l.o > ymd(now) && dn(pd(l.o)) - dn(now) <= 60) out.push([T('A Quantum letter opens'), pd(l.o)]);
  for (const e of (P && P.events) || []) {
    if (!isDate(e.from)) continue; const a = pd(e.from), b = isDate(e.to) ? pd(e.to) : a;
    if (dn(a) <= dn(now) && dn(b) >= dn(now)) out.push([e.title + T(' · now, until {0}', fmt(b)), now]);
    else if (dn(a) > dn(now) && dn(a) - dn(now) < 400) out.push([e.title + (c ? T(' · arrives in {0}', ssn(season(cday(a)))) : ''), a]);
  }
  return out.sort((a, b) => a[1] - b[1]);
}

/* ---------- edit the agenda of one day ---------- */
function agOpen(d) {
  const k = ymd(d);
  ui.ag = {k, rows: agenda(d).map(x => ({t: hm(x.t), x: x.x, n: x.n || ''}))};
  if (!ui.ag.rows.length) ui.ag.rows.push({t: '', x: '', n: ''});
}
function agEditor(d) {
  const k = ymd(d), rows = ui.ag.rows, edited = Array.isArray(dayplan[k]), inCal = meta.remUntil && k <= meta.remUntil && S.rem && S.rem.routine !== false;
  return `${lab(T('EDIT · {0}', up(fmt(d, {weekday: 'long', day: 'numeric', month: 'short'}).replace(',', ''))))}
    <div class="agedit">${rows.map((r, i) => `<div class="agrow"><input class="field agt" type="time" value="${esc(r.t)}" data-in="ag" data-i="${i}" data-f="t" aria-label="${T('Time of item {0}', i + 1)}"><input class="field agx" value="${esc(r.x)}" data-in="ag" data-i="${i}" data-f="x" placeholder="${T('What to do')}" aria-label="${T('Item {0}', i + 1)}"><button class="del" data-act="agDel" data-i="${i}" aria-label="${esc(T('Remove {0}', r.x || T('item {0}', i + 1)))}">×</button></div>`).join('')}</div>
    <button class="seg agadd" data-act="agAdd">+ Add an item</button>
    <div class="g2"><button class="btn" data-act="agSave">Save this day</button><button class="seg" data-act="agCancel">Cancel</button></div>
    <p class="ht small">${edited ? `<button class="linkbtn" data-act="agReset">Go back to my usual routine</button>` : P && P.routine ? T('Changes apply to this day only.') : ''}${inCal ? ' ' + T('Reminders already in your Calendar do not change.') : ''}</p>`;
}

function agendaCard(d, title) {
  const L = agenda(d), k = ymd(d), mm = dn(d) === dn(now) ? mins(now) : -1;
  let cur = -1; L.forEach((x, i) => { if (x.t <= mm) cur = i; });
  return card(ui.ag && ui.ag.k === k ? agEditor(d) : `<div class="rowsb">${lab(title)}<button class="linkbtn" data-act="agEdit" data-d="${k}">${L.length ? 'Edit' : 'Add items'}</button></div>` + (L.length ? `<ul class="agenda">${L.map((x, i) => `<li class="${i === cur ? 'now' : i < cur ? 'past' : ''}"><span class="ht tsm">${hm(x.t)}</span><span><span class="ht">${x.link ? `<a href="#${x.link}">${esc(x.x)}</a>` : esc(x.x)}</span>${x.n ? `<span class="ht n">${esc(x.n)}</span>` : ''}</span></li>`).join('')}</ul>${Array.isArray(dayplan[k]) ? '<p class="ht small">Edited for this day only. Your usual routine comes back the next day.</p>' : ''}`
    : `<p class="ht p14">Nothing here yet. Tap Add items to plan your day.</p>`));
}
function renderDay() {
  const c = cday(now), notes_ = dayNotes(now);
  // the notes of the day: one sentence per line
  const lines = notes_.flatMap(x => String(x).split(/(?<=[.!?])\s+(?=\S)/)).map(x => x.trim()).filter(Boolean);
  let h = statusRow() + pageHead('TODAY · THE WHOLE DAY', T('{0}’s flow', WD[now.getDay()]), null).replace(/<\/div>$/, lines.length ? `<ul class="ht daynl">${lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '</div>') + '<div class="cards">';
  if (c) { const s = season(c), o = SEA[s]; h += card(`<div class="rowsb">${lab(T('BODY · {0} · DAY {1}', up(ssn(s)), c))}<span class="dot" style="background:${o.col}"></span></div><p class="ht it conn">${esc(o.word)}.</p><p class="ht p14">${esc(o.focus)}</p>`); }
  h += agendaCard(now, 'AGENDA');
  const U = upcoming();
  if (U.length) h += card(`${lab('COMING UP')}<ul class="uplist">${U.map(([a, d]) => { const n = dn(d) - dn(now); return `<li><span class="ht">${esc(a)}</span><b class="ht">${fmt(d)} · ${n <= 0 ? T('today') : T('in {0}d', n)}</b></li>`; }).join('')}</ul>`);
  h += '</div>';
  $('#v-day').innerHTML = h;
}

const axDay = () => mins(now) < 240 ? add(now, -1) : now;
function renderAxis() {
  const d = axDay(), k = ymd(d), a = axis[k] || {}, m = mphase(d), pl = PLANETS[d.getDay()], c = cday(d), s = season(c), clar = a.clarity || 0;
  let h = pageHead('AXIS · NIGHTLY CHECK-IN', 'Tonight’s Axis', 'Observing inside to expand outside') + '<div class="cards">';
  h += breathCard();
  // three practices to slow down: body, speech, mind
  const RL = MJ.RELAX, ri = mod(dn(d), 7);
  h += card(`${lab('SLOW DOWN · THREE PRACTICES')}${[['BODY', '✦', RL.body], ['SPEECH', '☽', RL.speech], ['MIND', '✧', RL.mind]].map(([l, g, L]) => `<div class="wprac"><span class="glow pi" aria-hidden="true">${g}</span><span class="pt"><span class="ht lab">${T(l)}</span><span class="ht p14">${esc(L[mod(ri + l.length, L.length)])}</span></span></div>`).join('')}`, 'relax');
  h += card(`${lab('CLARITY TODAY')}<div class="orbs" role="group" aria-label="Clarity from 1 to 5">${[1, 2, 3, 4, 5].map(n => `<button data-act="clar" data-n="${n}" aria-pressed="${n === clar}" aria-label="${T('Clarity {0}, {1}', n, MJ.CLAR[n - 1])}"><span class="orb${n <= clar ? ' on' : ''}" style="--s:${30 + n * 3}px;--g:${6 + n * 3}px"></span><span class="ht small">${n}</span></button>`).join('')}</div>
    <div class="ht it clarw">${clar ? MJ.CLAR[clar - 1] : 'Tap an orb'}</div>`);
  // tonight's questions: once saved, the box folds to a short summary
  if (a.qsaved && !ui.axEdit) h += card(`${savedHead('Tonight’s Axis is saved', a.qsaved, ui.fresh === 'ax')}
    ${MJ.AXQ.filter(([f]) => (a[f] || '').trim()).map(([f, q]) => `<p class="ht small">${esc(q)}</p><p class="ht p14 clip2">${esc(a[f])}</p>`).join('')}<button class="linkbtn" data-act="axEdit">${T('Edit')}</button>`, 'axdone');
  else h += card(MJ.AXQ.map(([f, q, ph]) => `<label for="ax-${f}" class="ht ql">${esc(q)}</label><textarea id="ax-${f}" class="field" rows="2" data-in="ax" data-f="${f}" placeholder="${esc(ph)}">${esc(a[f] || '')}</textarea>`).join('') +
    `<button class="btn" data-act="axSave">Save tonight</button><span class="ht small saved" id="axMsg" role="status"></span>`);
  const sun = isReview(d), toRev = mod((+S.rday || 0) - d.getDay(), 7);
  if (toRev <= 2) h += `<a class="glass card rowc wk" href="#weekly"><div class="shine" aria-hidden="true"></div><div class="ship">${SHIP}</div><div><div class="ht ttl h3">Weekly review</div><div class="ht p13">${sun ? T('Today is your review day: look back at the week and set the next one.') : T('{0} is your day of action and organisation: habits, how you felt, lessons and the agenda of the next week.', WD[+S.rday || 0])}</div><div class="ht it wtap tapl">${T('Tap to open')}</div></div></a>`;
  h += '</div>';
  $('#v-axis').innerHTML = h;
}

const sunday = d => add(d, -mod(d.getDay() - (+S.rday || 0), 7));
const isReview = d => d.getDay() === (+S.rday || 0);
function renderWeekly() {
  const wk = sunday(now), k = ymd(wk), w = weekly[k] || {}, hb = w.habits || {}, rt = w.rates || {};
  const rv = P && P.routine && (P.routine.items || []).find(it => it.link === 'weekly');
  let h = pageHead('AXIS · WEEKLY REVIEW', 'Weekly Review', WD[+S.rday || 0] + ', ' + PLANETS[+S.rday || 0].title + (rv && (+S.rday || 0) === 0 ? ' · ' + rv.t + (rv.n === '1 hour' ? T(' to {0}', hm(toMin(rv.t) + 60)) : '') : '')) + '<div class="cards">';
  const steps = cyc() ? MJ.WEEK_STEPS : MJ.WEEK_STEPS.slice(0, -1).concat([MJ.WEEK_MOON]);
  h += card(`${lab('YOUR HOUR')}${steps.map(([m, l]) => `<div class="steprow"><span class="ht tsm">${m}</span><span class="ht p14">${esc(l)}</span></div>`).join('')}`, 'g8');
  h += card(`${lab('HOW I FELT · 1 TO 5')}${MJ.RAT.map(r => `<div class="ratrow"><span class="ht b14 rl">${esc(nm('RAT_N', r))}</span><span class="rates">${[1, 2, 3, 4, 5].map(n => `<button class="rate${rt[r] === n ? ' on' : ''}" data-act="rate" data-r="${r}" data-n="${n}" aria-pressed="${rt[r] === n}" aria-label="${esc(T('{0} {1} of 5', nm('RAT_N', r), n))}">${n}</button>`).join('')}</span></div>`).join('')}`);
  // habits: one light row each, tap the days you kept it
  const hd = w.hdays || {}, days7 = [0, 1, 2, 3, 4, 5, 6].map(i => add(wk, i)), tdy = ymd(now);
  h += card(`${lab('HABITS · DAYS THIS WEEK')}<p class="ht small">${esc(T('Week of {0}. Tap the days you kept each habit.', fmt(wk, {day: 'numeric', month: 'long'})))}</p>
    <div class="habhd" aria-hidden="true"><span></span>${days7.map(d => `<span class="ht${ymd(d) === tdy ? ' td' : ''}">${esc(fmt(d, {weekday: 'narrow'}))}</span>`).join('')}<span></span></div>
    ${MJ.HAB.map((x, i) => { const L = hd[x] || [], v = L.length ? L.length : (hb[x] ?? 0); return `<div class="habl"><span class="ht habn">${esc(habN(x))}</span>${days7.map(d => { const k2 = ymd(d), on = L.length ? L.includes(k2) : false, fut = k2 > tdy;
      return `<button class="hday${on ? ' on' : ''}${k2 === tdy ? ' td' : ''}" data-act="habd" data-i="${i}" data-d="${k2}"${fut ? ' disabled' : ''} aria-pressed="${on}" aria-label="${esc(habN(x) + ', ' + fmt(d, {weekday: 'long', day: 'numeric'}))}"><span aria-hidden="true">${on ? '✦' : ''}</span></button>`; }).join('')}<span class="ht habv">${v}</span></div>`; }).join('')}`);
  // the agenda of next week
  const days = [1, 2, 3, 4, 5, 6, 7].map(i => add(wk, i)), set = w.agDays || [];
  if (!ui.agDay || !days.some(d => ymd(d) === ui.agDay)) ui.agDay = ymd(days[0]);
  const sel = pd(ui.agDay), sk = ui.agDay, SL = agenda(sel);
  h += card(`${lab('AGENDA OF NEXT WEEK')}<p class="ht small">${esc(T('{0} to {1}. Choose a day, change its tasks and times, and save. {2} of 7 days set.', fmt(days[0], {weekday: 'short', day: 'numeric', month: 'short'}).replace(',', ''), fmt(days[6], {weekday: 'short', day: 'numeric', month: 'short'}).replace(',', ''), set.length))}</p>
    <div class="wdays">${days.map(d => { const kk = ymd(d); return `<button class="wday${kk === sk ? ' on' : ''}${set.includes(kk) ? ' set' : ''}" data-act="agDay" data-d="${kk}" aria-pressed="${kk === sk}"><span>${L7[d.getDay()]}</span><b>${d.getDate()}</b>${set.includes(kk) ? `<i aria-label="${T('set')}">✓</i>` : ''}</button>`; }).join('')}</div>
    ${ui.ag && ui.ag.k === sk ? agEditor(sel) : `<div class="rowsb"><span class="ht b14">${esc(fmt(sel, {weekday: 'long', day: 'numeric', month: 'long'}))}</span><button class="linkbtn" data-act="agEdit" data-d="${sk}">${SL.length ? 'Edit' : 'Add items'}</button></div>
    ${SL.length ? `<ul class="agenda">${SL.map(x => `<li><span class="ht tsm">${hm(x.t)}</span><span><span class="ht">${esc(x.x)}</span></span></li>`).join('')}</ul>` : '<p class="ht p14">Nothing planned yet.</p>'}
    <div class="g2"><button class="seg" data-act="agCopy" data-d="${sk}">${esc(T('Copy last {0}', WD[sel.getDay()]))}</button><button class="btn" data-act="agOk" data-d="${sk}">${set.includes(sk) ? 'Set ✓' : 'This day is right'}</button></div>`}`);
  h += card(`<label for="wk-words" class="ht ql">Three words for this week</label><input id="wk-words" class="field" data-in="wk" data-f="words" placeholder="Bold · tender · focused" value="${esc(w.words || '')}">
    <label for="wk-work" class="ht ql">What worked, and what didn’t? Why?</label><textarea id="wk-work" class="field" rows="3" data-in="wk" data-f="work">${esc(w.work || '')}</textarea>
    <label for="wk-lesson" class="ht ql">What did the week teach me about myself and my cycle?</label><textarea id="wk-lesson" class="field" rows="4" data-in="wk" data-f="lesson" placeholder="Five lines or more…">${esc(w.lesson || '')}</textarea>
    <button class="btn" data-act="wkSave">Save the week</button><span class="ht small saved" id="wkMsg" role="status"></span>`);
  h += '</div>';
  $('#v-weekly').innerHTML = h;
}

/* the seed of the week: one intention, and every day a way to help it grow */
function weekSeedCard() {
  const k = ymd(sunday(now)), w = weekly[k] || {}, m = mphase(now), tip = MJ.WSEED[now.getDay()][m.idx <= 3 ? 0 : 1];
  if (!(w.seed || '').trim() || ui.wsEdit === k) return card(`${lab('SEED OF THE WEEK')}<p class="ht p13">${T('Plant one intention for this week. Every day MIRAJ gives you a small way to help it grow.')}</p>
    <label for="wsNew" class="ht ql">${T('This week I grow…')}</label><input id="wsNew" class="field" autocomplete="off" placeholder="${T('More calm in my mornings')}" value="${esc(w.seed || '')}">
    <button class="btn" data-act="wsPlant" data-k="${k}">${T('Plant it for the week')}</button>`, 'wseed');
  return card(`<div class="rowsb">${lab('SEED OF THE WEEK')}<button class="linkbtn" data-act="wsEdit" data-k="${k}">${T('Rewrite')}</button></div><p class="ht it echoq">“${esc(w.seed)}”</p>
    <div class="ht lab2">${T('TODAY, TO HELP IT GROW')}</div><p class="ht p14">${esc(tip)}</p>`, 'wseed');
}
/* the whole day: a small window that opens the full page */
function dayTable() {
  const L = agenda(now), mm = mins(now); let cur = -1; L.forEach((x, i) => { if (x.t <= mm) cur = i; });
  const nx = L[cur + 1], peek = nx ? T('Next: {0} · {1}', hm(nx.t), nx.x) : L.length ? T('{0} items today', L.length) : '';
  return `<a class="glass card dtl" href="#day"><div class="shine" aria-hidden="true"></div><span class="grow"><span class="ht lab">${T('TODAY · THE WHOLE DAY')}</span><span class="ht it wtap">${T('Tap to open your agenda')}</span>${peek ? `<span class="ht small">${esc(peek)}</span>` : ''}</span><span class="wchev" aria-hidden="true">›</span></a>`;
}
/* five-minute practices: new every day, and each one leaves the list when done */
function pracCard() {
  const d = now, m = mphase(d), pl = PLANETS[d.getDay()], s = season(cday(d)), a = axis[ymd(d)] || {}, done = a.prac || [];
  const pr = practices(d, m).map((x, i) => [x, i]).filter(([, i]) => !done[i]);
  return card(`${lab('5-MINUTE PRACTICES · TODAY')}<p class="ht small">${esc(s ? T('Chosen for a {0} day, the Moon in {1} and your {2}.', pln(pl.key), sgn(msign(d)), ssn(s)) : T('Chosen for a {0} day and the Moon in {1}.', pln(pl.key), sgn(msign(d))))} ${pr.length ? T('Tap a practice when you have done it.') : ''}</p>
    ${pr.length ? pr.map(([x, i]) => `<button class="prac" data-act="prac" data-i="${i}"><span class="glow pi" aria-hidden="true">${x[1]}</span><span class="pt"><span class="ht lab">${x[0]}</span><span class="ht ptt">${esc(x[2])}</span><span class="ht p13">${esc(x[3])}</span></span><span class="chk" aria-hidden="true"></span></button>`).join('') : `<p class="ht it msg">${T('All three done today. New practices tomorrow.')}</p>`}`, 'g4 pracp');
}
const remTxt = r => { const d = new Date(r); return isNaN(d) ? '' : fmt(d, {weekday: 'short', day: 'numeric', month: 'short'}).replace(',', '') + ' · ' + hm(mins(d)); };
const CALI = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v4M10 15h4"/></svg>`;
/* a UFO brings shiny stars when a task is done */
function ufo(say) {
  const msg = say || MJ.CHEERS[Math.floor(Math.random() * MJ.CHEERS.length)];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { toast(msg); return 0; }
  const old = $('#ufoFx'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'ufoFx'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<div class="ufoShip">${SHIP_BLUE}</div><div class="ufoStars" aria-hidden="true">${Array.from({length: 18}, (_, i) => `<i style="--x:${Math.round((Math.random() * 2 - 1) * 130)}px;--y:${Math.round(70 + Math.random() * 110)}px;--d:${(i * .06).toFixed(2)}s;--s:${Math.round(12 + Math.random() * 12)}px"></i>`).join('')}</div><p class="ufoMsg">${esc(msg)}</p>`;
  document.body.appendChild(el); setTimeout(() => el.remove(), 5700); return 5700;
}

const best = e => e === 'C' ? ['Summer', 'Spring'] : e === 'B' ? ['Autumn'] : ['Winter', 'Spring', 'Summer', 'Autumn'];
/* the energy of a task: its kind fits a season of the cycle and a part of the Moon */
const KIND = {begin: {s: ['Spring'], m: [1, 2]}, connect: {s: ['Summer'], m: [3, 4, 5]}, finish: {s: ['Autumn'], m: [5, 6]}, reflect: {s: ['Winter'], m: [7, 0]}, care: {s: ['Winter', 'Autumn'], m: [0, 6, 7]}};
function kindScore(k, d) {
  const K = KIND[k]; if (!K) return 0;
  const sn = cyc() ? season(cday(d)) : null, mi = mphase(noon(d)).idx;
  return (sn && K.s.includes(sn) ? 2 : 0) + (K.m.includes(mi) ? 1 : 0);
}
const kindFits = (k, d) => KIND[k] ? kindScore(k, d) >= (cyc() ? 2 : 1) : false;
function bestDay(k, from = now, days = 14) {
  if (!KIND[k]) return null; let b = null, bs = -1;
  for (let i = 0; i < days; i++) { const d = add(from, i), sc = kindScore(k, d); if (sc > bs) { b = d; bs = sc; } if (sc === 3) break; }
  return bs > 0 ? b : null;
}
function nextDue(rp, d) {
  if (rp === 'day') return add(d, 1);
  if (rp === 'week') return add(d, 7);
  if (rp === 'month') { const n = new Date(d.getFullYear(), d.getMonth() + 1, 1), last = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate(); return new Date(n.getFullYear(), n.getMonth(), Math.min(d.getDate(), last)); }
  if (rp === 'new' || rp === 'full') { ensureEv(d, add(d, 40)); const e = ev.find(e => e.k === (rp === 'new' ? 0 : 2) && dn(pd(e.d)) > dn(d)); return e ? pd(e.d) : add(d, 29); }
  return null;
}
const REPN = {day: 'Every day', week: 'Every week', month: 'Every month', new: 'Every New Moon', full: 'Every Full Moon'};
const dShort = d => fmt(d, {weekday: 'short', day: 'numeric', month: 'short'});
function weekPlan() {
  const open = Object.entries(tasks).filter(([, t]) => t && !t.done && !t.rep).sort(([, a], [, b]) => MJ.ORDER.indexOf(a.p + a.e) - MJ.ORDER.indexOf(b.p + b.e));
  const load = Array(7).fill(0), out = [];
  for (const [id, t] of open) {
    let bi = 0, bs = -1;
    for (let i = 0; i < 7; i++) { const d = add(now, i), sc = (KIND[t.k] ? kindScore(t.k, d) * 2 : best(t.e).includes(season(cday(d))) ? 2 : 0) - load[i] * 1.2 - (t.p === '1' ? i : 0); if (sc > bs) { bs = sc; bi = i; } }
    load[bi]++; out.push([id, bi]);
  }
  return out;
}
function renderPlan() {
  const c = cday(now), s = season(c), m = mphase(now), wax = T(m.idx <= 3 ? 'a waxing Moon' : m.idx === 4 ? 'the Full Moon' : 'a waning Moon');
  const lead = s ? T('{0} and {1}: {2}.', ssn(s), wax, SEA[s].plan) : T('The order of your day, with {0}.', wax);
  const today0 = ymd(now), all_ = Object.entries(tasks).map(([id, t]) => Object.assign({id}, t)), later = all_.filter(t => !t.done && t.due && t.due > today0);
  const L = all_.filter(t => (!t.done || !t.doneAt || ymd(new Date(t.doneAt)) >= today0) && !(t.due && t.due > today0 && !t.done)).sort((a, b) => (a.done - b.done) || ((b.day === today0) - (a.day === today0)) || MJ.ORDER.indexOf(a.p + a.e) - MJ.ORDER.indexOf(b.p + b.e));
  let h = pageHead('PLAN · ORDER OF THE DAY', 'Your Order', lead) + '<div class="cards">';
  // the practices first, the seed of the week, a new task, then the tasks and the suggested order
  h += pracCard();
  h += weekSeedCard();
  const seg = (k, v, l) => `<button class="seg${ui[k] === v ? ' on' : ''}" data-act="${k}" data-v="${esc(v)}" aria-pressed="${ui[k] === v}">${esc(l)}</button>`;
  h += foldCard('ntask', 'NEW TASK', '', `<form id="tForm" class="col10"><label for="tTitle" class="ht ql">Task</label><input id="tTitle" class="field" required autocomplete="off" placeholder="Send proposal to a new client">
    <div class="ht ql">Priority</div><div class="g3">${['1', '2', '3'].map(v => seg('np', v, MJ.PRI[v])).join('')}</div>
    <div class="ht ql">Energy</div><div class="g3">${['A', 'B', 'C'].map(v => seg('ne', v, MJ.EN[v])).join('')}</div>
    <div class="ht ql">${T('Its energy · optional')}</div><div class="chips kinds">${Object.keys(KIND).map(k => `<button type="button" class="chip${ui.nk === k ? ' on' : ''}" data-act="nk" data-v="${k}" aria-pressed="${ui.nk === k}">${esc(MJ.KINDN[k])}</button>`).join('')}</div>
    <label for="tRep" class="ht ql">${T('Repeat')}</label><select id="tRep" class="field"><option value="">${T('Only once')}</option>${Object.entries(REPN).map(([k, v]) => `<option value="${k}">${esc(T(v))}</option>`).join('')}</select>
    <label for="tGoal" class="ht ql">Goal of this task</label><input id="tGoal" class="field" autocomplete="off" placeholder="What is it for?">
    <label for="tRem" class="ht ql">Remind me · optional</label><input id="tRem" class="field" type="datetime-local">
    <button class="btn" type="submit">Add task</button></form>`, 'Tap to write a new mission');
  const taskTags = t => {
    if (t.done) return '';
    const g = [];
    if (t.rep) g.push(`<span class="ttag rep">↻ ${esc(T(REPN[t.rep]))}</span>`);
    if (t.day === today0) g.push(`<span class="ttag day">${T('Planned for today')}</span>`);
    if (KIND[t.k] && kindFits(t.k, now)) g.push(`<span class="ttag good">✦ ${T('Good day for this')}</span>`);
    else if (t.day && t.day > today0) g.push(`<span class="ttag">${esc(T('Planned · {0}', dShort(pd(t.day))))}</span>`);
    else if (KIND[t.k] && !t.day) { const bd = bestDay(t.k); if (bd && dn(bd) > dn(now)) g.push(`<span class="ttag">${esc(T('Best day · {0}', dShort(bd)))}</span>`); }
    return g.length ? `<span class="ttags">${g.join('')}</span>` : '';
  };
  h += card(L.length ? L.map(t => { const fit = s && best(t.e).includes(s) && !t.done; return `<div class="trow"><button class="tbtn" data-act="task" data-id="${esc(t.id)}" aria-pressed="${!!t.done}"><span class="chk${t.done ? ' on' : ''}" aria-hidden="true">${t.done ? '✓' : ''}</span><span class="grow tcol"><span class="ht tt${fit ? ' fit' : ''}${t.done ? ' done' : ''}">${esc(t.title)}</span><span class="ht small">${esc([MJ.PRI[t.p], MJ.EN[t.e].slice(2), MJ.KINDN[t.k], t.goal].filter(Boolean).join(' · '))}</span>${taskTags(t)}${t.rem && !t.done ? `<span class="ht small trem">${esc(T('Reminder {0}', remTxt(t.rem)))}</span>` : ''}</span><span class="badge p${esc(t.p)}">${esc(t.p + t.e)}</span></button>${t.rem && !t.done ? `<button class="del cal" data-act="taskCal" data-id="${esc(t.id)}" aria-label="${esc(T('Add {0} to Calendar', t.title))}">${CALI}</button>` : ''}<button class="del" data-act="del" data-id="${esc(t.id)}" aria-label="${esc(T('Delete {0}', t.title))}">×</button></div>`; }).join('')
    : '<p class="ht p14 pad">No tasks yet. Add your first one below: it lands here in the right order.</p>', 'tasks');
  if (later.length) h += `<p class="ht p13 note">${esc(T(later.length === 1 ? '{0} repeating task comes back on its day: {1}.' : '{0} repeating tasks come back on their day: {1}.', later.length, later.sort((a, b) => a.due < b.due ? -1 : 1).slice(0, 3).map(t => t.title + ' · ' + dShort(pd(t.due))).join(', ')))}</p>`;
  if (L.some(t => !t.done && !t.rep)) h += `<button class="glass card wkbtn" data-act="wkPlan"><div class="shine" aria-hidden="true"></div><span class="glow pi" aria-hidden="true">✦</span><span class="grow"><span class="ht ttl h3">${T('Arrange my week')}</span><span class="ht p13">${T('MIRAJ places your open tasks on the days whose energy fits them best.')}</span></span><span class="wchev" aria-hidden="true">›</span></button>`;
  if (L.length) h += `<p class="ht p13 note">${s ? esc(T('Bold tasks fit {0} best.', ssn(s))) + ' ' : ''}${T('Tap a task to tick it off.')}${L.some(t => t.done) ? ' <button class="linkbtn" data-act="clearDone">Clear done tasks</button>' : ''}</p>`;
  h += `<div class="ht p13 note"><p>Suggested order:</p><ol class="ordline">${[['1A', 'urgent and quick'], ['1C', 'urgent and complex'], ['2A', 'important and quick'], ['1B', 'urgent and long'], ['2C', 'important and complex'], ['2B', 'important and long']].map(([c, x], i) => `<li>${i ? '<i aria-hidden="true">→</i>' : ''}<b>${c}</b><span>${x}</span></li>`).join('')}</ol><p>Desirable tasks (3) wait until the rest is done.</p></div>`;
  h += dayTable();
  h += '</div>';
  const keepV = ['tTitle', 'tGoal', 'tRem', 'wsNew'].map(id => [id, $('#' + id) ? $('#' + id).value : '']);
  $('#v-plan').innerHTML = h;
  for (const [id, v] of keepV) { const el = $('#' + id); if (v && el && !el.value) el.value = v; }
}

/* your body with the Moon, for those who follow the Moon alone: the phase, and your own sky on that day */
function moonBodyCard(sd, smp, ssg, sp, today) {
  const gi = smp.idx === 0 ? 0 : smp.idx <= 3 ? 1 : smp.idx === 4 ? 2 : 3, o = MJ.MBODY[gi], nm_ = [PHN[0], T('Waxing Moon'), PHN[4], T('Waning Moon')][gi];
  const nt = natal(), bs = nt && typeof nt.Sun === 'number' ? signOf(nt.Sun) : isDate(me().birth) ? sunSignOf(pd(me().birth)) : null;
  const SL = skyLinks(today ? now : noon(sd)), fl = SL && SL.find(x => !x.hard), hd = SL && SL.find(x => x.hard);
  let sky = '';
  if (bs) sky += `<p class="ht p14">${esc(MJ.SUN_MOON[elemLink(ELEM[bs], ELEM[ssg])])}</p>`;
  if (fl) sky += `<p class="ht p14"><b>${T('Lean on:')}</b> ${esc(fl.title)}. ${esc(MJ.NP[fl.np].flow)}</p>`;
  if (hd) sky += `<p class="ht p14"><b>Watch:</b> ${esc(hd.title)}. ${esc(MJ.NP[hd.np].hard)}</p>`;
  return card(`<div class="rowsb">${lab(T('YOUR BODY · {0}', up(nm_)))}${miniMoon(sp, 22)}</div><p class="ht it conn">${esc(o.word)}.</p>
    <div class="fa"><div><div class="ht lab2">FOCUS ON</div><ul class="ht tl">${o.best.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><div class="ht lab2">AVOID</div><ul class="ht tl av">${o.avoid.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
    ${sky ? `${divider}${lab(bs ? T('IN YOUR SKY · {0} SUN', up(sgn(bs))) : 'IN YOUR SKY', 'h3')}${sky}` : `${divider}<p class="ht small">${T('Add your birth date in Settings › About you to align this with your own sky.')}</p>`}`);
}

/* the Moon's links to the sky on one day: Moon × Sun … Saturn */
function moonSky(d) {
  const t = dn(d) === dn(now) ? now : noon(d), ml = norm(lonOf('Moon', t)), out = [];
  for (const pl of ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']) {
    const pl_ = norm(lonOf(pl, t)), diff = Math.abs(mod(ml - pl_ + 180, 360) - 180);
    for (const asp of MJ.ASP) { const orb = Math.abs(diff - asp.a); if (orb <= 6) out.push({pl, asp, orb, sign: signOf(pl_)}); }
  }
  return out.sort((a, b) => a.orb - b.orb).slice(0, 3);
}
function renderMoon() {
  if (!ui.mv) ui.mv = new Date(now.getFullYear(), now.getMonth(), 1);
  if (!ui.sel) ui.sel = new Date(now);
  const mv = ui.mv, last = new Date(mv.getFullYear(), mv.getMonth() + 1, 0);
  ensureEv(add(mv, -1), add(last, 1));
  const sd = ui.sel, today = dn(sd) === dn(now), smp = mphase(sd), ssg = msign(sd), sp = today ? A.MoonPhase(now) / 360 : smp.p;
  const pct = Math.round((1 - Math.cos(2 * Math.PI * sp)) / 2 * 100), sky = moonSky(sd), sun = signOf(lonOf('Sun', today ? now : noon(sd)));
  const msg = MJ.MSG[smp.idx][mod(dn(sd) + pOff(), MJ.MSG[smp.idx].length)];
  let h = `<div class="monthnav"><button class="navb" data-act="mprev" aria-label="Previous month">‹</button><div class="center"><h1 class="ht ttl h1m">${esc(mv.toLocaleDateString(LOC, {month: 'long'}))}</h1><div class="ht lab">${mv.getFullYear()}</div></div><button class="navb" data-act="mnext" aria-label="Next month">›</button></div>`;
  h += `<div class="cal${ui.mark ? ' marking' : ''}">` + [1, 2, 3, 4, 5, 6, 0].map((i, j) => `<div class="dow"><span>${L7M[j]}</span><span class="pgl" title="${pln(PLANETS[i].key)}">${PLANETS[i].g}</span></div>`).join('');
  for (let i = 0; i < mod(mv.getDay() - 1, 7); i++) h += '<div></div>';
  for (let i = 1; i <= last.getDate(); i++) {
    const d = new Date(mv.getFullYear(), mv.getMonth(), i), k = ymd(d), c = cday(d), mp = mphase(d), e = evByDay[k], big = e && (e.k === 0 || e.k === 2), nt = notes[k];
    const prd = predict(), isPred = prd && dn(d) === dn(prd.next) && dn(d) >= dn(now), isOvu = prd && dn(d) === dn(prd.ovu) && dn(d) >= dn(now);
    const cls = [dn(d) === dn(now) ? 'today' : '', dn(d) === dn(ui.sel) ? 'sel' : '', big ? 'ev' : '', isPred ? 'pred' : '', isOvu ? 'ovu' : ''].join(' ');
    h += `<button class="cell ${cls}" data-act="mday" data-d="${k}" aria-pressed="${dn(d) === dn(ui.sel)}" aria-label="${esc(fmt(d, {day: 'numeric', month: 'long'}))}, ${esc(mp.name)}${c ? T(', cycle day {0}', c) : ''}${nt && (nt.t || (nt.f || []).length) ? T(', has a Moon note') : ''}">${miniMoon(mp.p, 18)}<span class="cn">${i}</span>${c ? `<span class="bar" style="background:${scol(c)}"></span>` : ''}${nt && (nt.t || (nt.f || []).length) ? '<span class="ndot" aria-hidden="true"></span>' : ''}${c === 1 ? '<span class="one" aria-hidden="true">1</span>' : ''}</button>`;
  }
  h += '</div>';
  const marks = [];
  for (let i = 1; i <= last.getDate(); i++) { const d = new Date(mv.getFullYear(), mv.getMonth(), i), a = season(cday(add(d, -1))), b = season(cday(d)); if (b && a !== b) marks.push(ssn(b) + ' ' + fmt(d)); }
  for (const e of (P && P.events) || []) { if (!isDate(e.from)) continue; const a = pd(e.from), b = isDate(e.to) ? pd(e.to) : a; if (a <= last && b >= mv) marks.push(e.title + ' ' + fmt(a) + '–' + fmt(b)); }
  h += `<div class="legend"><div class="lrow">${cyc() ? ['Winter', 'Spring', 'Summer', 'Autumn'].map(s => `<span><i style="background:${SEA[s].col}"></i>${s}</span>`).join('') : ''}<span><i class="nd"></i>Moon note</span>${cyc() && predict() ? `<span><i class="prd"></i>${T('Expected period')}</span><span><i class="ovd"></i>${T('Expected ovulation')}</span>` : ''}</div>${marks.length ? `<span class="ht full">${esc(T('This month: {0}', marks.join(' · ')))}</span>` : ''}</div>`;
  if (cyc()) {
  const st = S.starts.filter(isDate).sort(), lastStart = st.filter(x => x <= ymd(now)).pop() || st[0];
  h += `<div class="markrow"><button class="markbtn${ui.mark ? ' on' : ''}" data-act="mark" aria-pressed="${ui.mark}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>${ui.mark ? 'Cancel' : 'Mark Winter start'}</button>
    <span class="ht p125">${ui.mark ? 'Now tap the day your Winter (bleeding) began, on the calendar above. The whole month re-aligns.' : lastStart ? esc(T('Winter began {0} · {1}-day cycle.', fmt(pd(lastStart)), S.len)) : T('Tap here, then the day your bleeding began.')}</span></div>`;
  }
  h += '<div class="cards">';
  // for those who follow their cycle with the Moon
  const c = cday(sd);
  let bodyH = '';
  if (!c && !cyc()) bodyH = moonBodyCard(sd, smp, ssg, sp, today);
  if (c) { const s = season(c), o = SEA[s]; bodyH = card(`<div class="rowsb">${lab(T('YOUR BODY · {0} · DAY {1}', up(ssn(s)), c))}<span class="dot" style="background:${o.col}"></span></div><p class="ht it conn">${esc(o.word)}.</p>
    <div class="fa"><div><div class="ht lab2">FOCUS ON</div><ul class="ht tl">${o.best.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><div class="ht lab2">AVOID</div><ul class="ht tl av">${o.avoid.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`); }
  h += card(`<div class="row1">${miniMoon(sp, 54, {grad: true, ring: true})}<div class="grow"><div class="ht lab">${today ? T('TODAY') : up(fmt(sd, {weekday: 'short', day: 'numeric', month: 'short'}).replace(',', ''))}</div><div class="ht ttl h3">${esc(T('{0} in {1}', MJ.MTITLE[smp.idx], sgn(ssg)))}</div><div class="ht lab2">${T('{0}% LIT', pct)} · ${up(eln(ELEM[ssg]))}</div></div></div>
    <p class="ht p14">${esc(MJ.PHE[smp.idx])}</p>${divider}
    ${lab(T('THE MOON IN {0}', up(sgn(ssg))), 'h3')}<p class="ht p14">${esc(MJ.MSIGN[ssg])}</p>
    ${sky.length ? `${divider}${lab('THE SKY ' + (today ? 'TODAY' : 'THAT DAY'), 'h3')}${sky.map(x => `<div class="skyrow"><span class="glow sg" aria-hidden="true">${MJ.TP[x.pl].g}</span><div><div class="ht b14">${esc(T('Moon {0} {1} in {2}', x.asp.w, pln(x.pl), sgn(x.sign)))}</div><p class="ht p13">${esc(x.asp.hard ? MJ.MA[x.pl].hard : MJ.MA[x.pl].flow)}</p></div></div>`).join('')}` : ''}
    ${divider}${lab('MESSAGE OF THE DAY', 'h3')}<p class="ht it msg">${esc(msg)}</p>${wishOfDay(sd) ? `<div class="ht lab2">${esc(T('FOR MORE {0}', up(wantN(wishOfDay(sd)))))}</div><p class="ht p14">${esc(MJ.WANT_TIPS[wishOfDay(sd)][mod(dn(sd), 4)])}</p>` : ''}`);
  h += bodyH; // the day's Moon first, then your body
  const d = ui.sel, k = ymd(d), mp = mphase(d), sg = msign(d), nt = notes[k] || {t: '', f: []};
  if (dn(d) <= dn(now)) h += echoCard(d);
  // the Moon note: the question and the answers only
  if (nt.ok && !ui.noteEdit && hasNote(nt)) h += card(`${savedHead(today ? 'Today’s insights and feelings are saved' : 'Insights and feelings saved', nt.ok, ui.fresh === 'note')}
    ${(nt.f || []).length ? `<div class="chips svdf">${nt.f.map(f => `<span class="chip on">${esc(feelN(f))}</span>`).join('')}</div>` : ''}${(nt.t || '').trim() ? `<p class="ht p14 clip2">${esc(nt.t)}</p>` : ''}
    <button class="linkbtn" data-act="noteEdit">${T('Edit')}</button>`, 'axdone');
  else h += card(`<p class="ht it prompt">${esc(MJ.PROMPT_P[mp.idx] + ' ' + MJ.PROMPT_E[ELEM[sg]])}</p>
    <div class="ht ql">What else did I feel?</div><div class="chips">${MJ.FEEL.map(f => `<button class="chip${(nt.f || []).includes(f) ? ' on' : ''}" data-act="feel" data-f="${f}" aria-pressed="${(nt.f || []).includes(f)}">${esc(feelN(f))}</button>`).join('')}</div>
    <label for="noteT" class="ht ql">Insights</label><textarea id="noteT" class="field" rows="4" data-in="note" placeholder="What did my feelings show me today?">${esc(nt.t || '')}</textarea>
    <div class="saverow"><button class="btn" data-act="noteSave">${T('Save today’s insights')}</button><span class="ht savedok" id="noteMsg" role="status">${nt.ok && (nt.t || '').trim() ? esc(T('Saved ✓ {0}', hm(mins(new Date(nt.ok))))) : ''}</span></div>`);

  h += '</div>';
  $('#v-moon').innerHTML = h;
}

/* ---------- Insight: play every day, and a review every 28 days ---------- */
function insStart() {
  if (!meta.ins || !isDate(meta.ins.start)) { meta.ins = Object.assign({}, meta.ins || {}, {start: ymd(now)}); save(); }
  return pd(meta.ins.start);
}
const insDay = () => dn(now) - dn(insStart()) + 1;
function joyCount(d) {
  const k = ymd(d), a = axis[k] || {}, j = joy[k] || {};
  const t = Object.values(tasks).filter(x => x && x.done && x.doneAt && ymd(new Date(x.doneAt)) === k).length;
  return t + (a.prac || []).filter(Boolean).length + (j.p || []).filter(Boolean).length;
}
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
/* seals: earned at the end of each 28 days */
function sealsFor(r) {
  const inR = k => isDate(k) && k >= r.from && k <= r.to;
  const lt = letters.filter(l => l.w && inR(ymd(new Date(l.w)))).length, hunt = Object.keys(meta.sfound || {}).filter(inR).length;
  const ok = {axis: r.nights >= 20, clear: r.clarity != null && r.clarity >= 4 && r.nights >= 10, play: r.play >= 40, reward: r.rewards >= 10, tasks: r.done >= 20, notes: r.nNotes >= 10, weeks: r.reviews >= 3, letter: lt >= 1, hunt: hunt >= 3, prac: r.prac >= 20};
  return MJ.SEALS.filter(x => ok[x[0]]).map(x => x[0]);
}
function sealSvg(id, size = 56, dim) {
  const S_ = MJ.SEALS.find(x => x[0] === id); if (!S_) return '';
  const c = S_[2], pts = Array.from({length: 24}, (_, i) => { const a = i / 24 * 2 * Math.PI, r = i % 2 ? 26 : 29; return (32 + r * Math.cos(a)).toFixed(1) + ',' + (32 + r * Math.sin(a)).toFixed(1); }).join(' ');
  return `<svg class="seal${dim ? ' dim' : ''}" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><polygon points="${pts}" fill="${c}" opacity=".35"/><circle cx="32" cy="32" r="23" fill="url(#sealG)" stroke="${c}" stroke-width="2"/><circle cx="32" cy="32" r="18.5" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="1.5 2.5"/><text x="32" y="39" text-anchor="middle" font-size="19" fill="${c}" font-family="serif">${S_[1]}</text></svg>`;
}
const SEALDEF = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="sealG" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#F1E9FF"/></radialGradient></defs></svg>';
function sealsCard(ids, title, sub) {
  return card(`${SEALDEF}${lab(title)}${sub ? `<p class="ht p13">${esc(sub)}</p>` : ''}<div class="seals">${MJ.SEALS.map(([id, , , n, d]) => { const on = ids.includes(id); return `<div class="sealc${on ? ' on' : ''}">${sealSvg(id, 58, !on)}<div class="ht b13">${esc(n)}</div><div class="ht small">${esc(d)}</div></div>`; }).join('')}</div>`, 'sealcard');
}
/* hidden surprises: four days of each Moon hide a twinkling star on one page */
const SPOTS = ['today', 'plan', 'moon', 'axis', 'insight'];
function surpToday() {
  ensureEv(add(now, -35), add(now, 5));
  const nm = ev.filter(e => e.k === 0 && dn(pd(e.d)) <= dn(now)).pop(); if (!nm) return null;
  const ld = dn(now) - dn(pd(nm.d)) + 1, o = mod(pOff(), 4), days = [3 + o, 10 + o, 17 + o, 24 + o];
  if (!days.includes(ld)) return null;
  const k = ymd(now); if ((meta.sfound || {})[k] != null) return null;
  return {k, spot: SPOTS[mod(dn(now) + pOff(), SPOTS.length)], gift: mod(dn(now) * 5 + pOff(), MJ.SURP.length), top: 18 + mod(dn(now) * 37, 50), left: 8 + mod(dn(now) * 53, 76)};
}
function surpPlace(v) {
  const old = document.querySelector('.surp'); if (old) old.remove();
  const sp = surpToday(); if (!sp || sp.spot !== v) return;
  const host = $('#v-' + v); if (!host) return;
  const b = document.createElement('button'); b.className = 'surp'; b.dataset.act = 'surp'; b.setAttribute('aria-label', T('A hidden surprise'));
  b.style.top = sp.top + 'px'; b.style.left = sp.left + '%'; b.innerHTML = '<span aria-hidden="true">✦</span>';
  host.style.position = 'relative'; host.appendChild(b);
}
function insReport() {
  const st = insStart(), from = ymd(st), to = ymd(add(st, 27)), inR = k => isDate(k) && k >= from && k <= to;
  const N = Object.entries(axis).filter(([k, a]) => inR(k) && a && a.clarity);
  const byP = PHN.map(() => []); for (const [k, a] of N) byP[mphase(pd(k)).idx].push(a.clarity);
  const wd = byP.map((a, i) => [i, a]).filter(x => x[1].length);
  const bestP = wd.slice().sort((a, b) => avg(b[1]) - avg(a[1]))[0], worstP = wd.slice().sort((a, b) => avg(a[1]) - avg(b[1]))[0];
  const T = Object.values(tasks).filter(t => t && t.title);
  const done = T.filter(t => t.done && t.doneAt && inR(ymd(new Date(t.doneAt)))).length, open = T.filter(t => !t.done).length;
  const prac = Object.entries(axis).filter(([k]) => inR(k)).reduce((n, [, a]) => n + (a.prac || []).filter(Boolean).length, 0);
  const play = Object.entries(joy).filter(([k]) => inR(k)).reduce((n, [, j]) => n + (j.p || []).filter(Boolean).length, 0);
  const rewards = Object.entries(joy).filter(([k, j]) => inR(k) && j.rw).length;
  const W = Object.entries(weekly).filter(([k, w]) => isDate(k) && w && k >= ymd(add(st, -6)) && k <= to);
  const reviews = W.filter(([, w]) => w.saved || w.words || w.work || w.lesson).length;
  const WH = W.filter(([, w]) => w.habits && Object.keys(w.habits).length), habits = WH.length ? MJ.HAB.map(x => [x, avg(WH.map(([, w]) => +((w.habits || {})[x] || 0)))]) : [];
  const fc = {}; let nNotes = 0;
  for (const [k, n] of Object.entries(notes)) if (inR(k) && n) { if ((n.f || []).length || n.t) nNotes++; for (const f of n.f || []) fc[f] = (fc[f] || 0) + 1; }
  const feel = Object.entries(fc).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
  const cl = N.map(([, a]) => a.clarity);
  return {from, to, nights: N.length, clarity: cl.length ? avg(cl) : null, bestP, worstP, done, open, prac, play, rewards, reviews, habits, feel, nNotes, planned: Object.keys(dayplan).filter(inR).length};
}
function growTips(r) {
  const G = MJ.GROW, f = (t, o) => t.replace(/\{(\w)\}/g, (_, x) => o[x] ?? ''), out = [];
  const put = (g, o = {}) => out.push([f(g[0], o), f(g[1], o)]);
  if (r.nights < 14) put(G.fewNights, {n: r.nights});
  if (r.bestP && r.worstP && r.bestP[0] !== r.worstP[0]) put(G.phases, {a: PHN[r.bestP[0]], b: PHN[r.worstP[0]]});
  if (r.habits.length) {
    const hs = r.habits.slice().sort((a, b) => a[1] - b[1]), lo = hs[0], hi = hs[hs.length - 1];
    if (lo[1] < 4) put(G.lowHabit, {a: habN(lo[0]), n: lo[1].toFixed(1)});
    if (hi[1] >= 4 && hi !== lo) put(G.highHabit, {a: habN(hi[0]), n: hi[1].toFixed(1)});
  }
  if (r.open > r.done) put(G.heavyList, {n: r.open, m: r.done}); else if (r.done) put(G.movingList, {m: r.done});
  put(r.play < 28 ? G.lowPlay : G.highPlay, {n: r.play});
  if (r.feel.length) put(G.feeling, {a: feelN(r.feel[0])});
  if (r.reviews < 3) put(G.fewWeeks, {n: r.reviews});
  put(G.start);
  return out.slice(0, 6);
}
function patterns(from, to) {
  const inR = k => isDate(k) && (!from || k >= from) && (!to || k <= to);
  const nights = Object.entries(axis).filter(([d, a]) => inR(d) && a && a.clarity);
  const byP = PHN.map(() => []), byE = {Fire: [], Earth: [], Air: [], Water: []}, byS = {Winter: [], Spring: [], Summer: [], Autumn: []};
  for (const [d, a] of nights) { const D = pd(d); byP[mphase(D).idx].push(a.clarity); byE[ELEM[msign(D)]].push(a.clarity); const s = season(cday(D)); if (s) byS[s].push(a.clarity); }
  const withData = byP.map((a, i) => [i, a]).filter(x => x[1].length);
  const bestP = withData.slice().sort((a, b) => avg(b[1]) - avg(a[1]))[0], worstP = withData.slice().sort((a, b) => avg(a[1]) - avg(b[1]))[0];
  let h = '';
  const PF = [.02, .14, .25, .37, .5, .62, .75, .87];
  const bars = byP.map((a, i) => { const v = avg(a), hh = v / 5 * 110, x = 7 + i * 40; return `<rect x="${x}" y="${(122 - hh).toFixed(1)}" width="26" height="${hh.toFixed(1)}" rx="8" fill="url(#mjCol)" stroke="${bestP && i === bestP[0] ? '#6A4FC8' : '#FFFFFF'}" stroke-width="1.2"/>${a.length ? `<text x="${x + 13}" y="${(116 - hh).toFixed(1)}" text-anchor="middle" class="svgt">${v.toFixed(1)}</text>` : `<text x="${x + 13}" y="118" text-anchor="middle" class="svgt">–</text>`}<circle cx="${x + 13}" cy="138" r="7" class="mdark"/><path d="${litPath(PF[i], 7, x + 13, 138)}"${southern() ? ` transform="translate(${2 * (x + 13)} 0) scale(-1 1)"` : ''} fill="#FFFFFF"/>`; }).join('');
  h += card(`<div class="rowsb">${lab('CLARITY BY MOON PHASE')}<span class="ht small">${T(nights.length === 1 ? '{0} night' : '{0} nights', nights.length)}</span></div>
    <svg width="100%" viewBox="0 0 320 150" role="img" aria-label="${T('Average clarity by Moon phase')}: ${PHN.map((n, i) => n + ' ' + (byP[i].length ? avg(byP[i]).toFixed(1) : T('no data'))).join(', ')}">${bars}</svg>
    <p class="ht p135">${bestP && worstP && bestP[0] !== worstP[0] ? esc(T('Schedule decisions for the {0}. At the {1}, plan less and listen more.', PHN[bestP[0]], PHN[worstP[0]])) : T('Check in each night at the Axis. After a few weeks, your clearest phase shows here.')}</p>`);
  const barRow = (k, a, col) => `<div class="brow"><span class="ht b135">${esc(col ? ssn(k) : eln(k))}</span><span class="track"><span class="${col ? '' : 'holo-bar'}" style="width:${avg(a) / 5 * 100}%${col ? `;background:linear-gradient(90deg,${col}AA,${col})` : ''}"></span></span><span class="ht jv r">${a.length ? avg(a).toFixed(1) : '–'}</span></div>`;
  h += card(`${lab('BY MOON ELEMENT')}${Object.entries(byE).map(([k, a]) => barRow(k, a)).join('')}`);
  if (cyc()) h += card(`${lab('BY CYCLE SEASON · REFERENCE')}${Object.entries(byS).map(([k, a]) => barRow(k, a, SEA[k].col)).join('')}`);
  const W = Object.entries(weekly).filter(([k, w]) => isDate(k) && w && w.habits && Object.keys(w.habits).length && (!from || k >= ymd(add(pd(from), -6))) && (!to || k <= to)).sort((a, b) => b[0] < a[0] ? -1 : 1).slice(0, 4), Lc = 2 * Math.PI * 26;
  h += card(`${lab('HABITS · LAST 4 WEEKS · DAYS OF 7')}<div class="rings">${MJ.HAB.map(x => { const v = W.length ? avg(W.map(w => +((w[1].habits || {})[x] || 0))) : 0; return `<div><svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="rgba(174,179,227,.35)" stroke-width="6"/><circle cx="32" cy="32" r="26" fill="none" stroke="url(#mjRingG)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(v / 7 * Lc).toFixed(1)} ${Lc.toFixed(1)}" transform="rotate(-90 32 32)"/><text x="32" y="36" text-anchor="middle" class="svgt2">${W.length ? v.toFixed(1) : '–'}</text></svg><span class="ht small">${esc(x === 'Felt conscious' ? T('Conscious') : habN(x))}</span></div>`; }).join('')}</div>`);
  const G = [[T('New Moon'), [0], .02], [T('Waxing'), [1, 2, 3], .3], [T('Full Moon'), [4], .5], [T('Waning'), [5, 6, 7], .8]], cnt = G.map(() => ({})), nN = G.map(() => 0);
  let total = 0;
  for (const [k, n] of Object.entries(notes)) { if (!inR(k) || !n || !(n.f || []).length) continue; total++; const gi = G.findIndex(g => g[1].includes(mphase(pd(k)).idx)); nN[gi]++; for (const f of n.f) cnt[gi][f] = (cnt[gi][f] || 0) + 1; }
  const tops = cnt.map(o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]));
  const where = ['at the New Moon', 'in the waxing days', 'at the Full Moon', 'in the waning days'].map(x => T(x));
  const sent = G.map((g, i) => [i, nN[i]]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([i]) => T('{0} leads {1}.', feelN(tops[i][0]), where[i])).join(' ');
  h += card(`<div class="rowsb">${lab('MOON NOTES · FEELINGS BY PHASE')}<span class="ht small">${T(total === 1 ? '{0} note' : '{0} notes', total)}</span></div>
    ${G.map((g, i) => `<div class="frow">${miniMoon(g[2], 22)}<span class="ht b135 fk">${g[0]}</span><span class="chips sm">${tops[i].length ? tops[i].map((t, j) => `<span class="chip${j ? '' : ' on'}">${esc(feelN(t))}</span>`).join('') : '<span class="ht small">–</span>'}</span></div>`).join('')}
    <p class="ht p135">${total ? esc(sent) : T('Tap feelings in your Moon notes (Moon tab). They gather here by phase.')}</p>`);
  return h;
}

/* three different rewards for today, none of the last 24, one in tune with the Moon, sometimes a golden one */
function rwOffer(j) {
  if (Array.isArray(j.rwo) && j.rwo.length === 3 && j.rwo.every(i => MJ.RWD[i])) return j.rwo;
  const seen = new Set(meta.rwSeen || []), idx = mphase(now).idx;
  const moonK = idx === 0 || idx >= 6 ? ['rest', 'senses', 'dream'] : idx === 4 ? ['play', 'connect', 'treat'] : ['nature', 'play', 'dream', 'connect'];
  const free = k => MJ.RWD.map((r, i) => [r, i]).filter(([r, i]) => r[0] === k && !seen.has(i)).map(([, i]) => i);
  const any = k => MJ.RWD.map((r, i) => [r, i]).filter(([r]) => r[0] === k).map(([, i]) => i);
  const rnd = L => L[Math.floor(Math.random() * L.length)];
  const kinds = ['rest', 'senses', 'nature', 'play', 'treat', 'connect', 'dream'].sort(() => Math.random() - .5);
  const first = rnd(moonK), order = [first, ...kinds.filter(k => k !== first)].slice(0, 3);
  if (Math.random() < 1 / 6) order[2] = 'gold';
  const out = order.map(k => rnd(free(k).length ? free(k) : any(k))).sort(() => Math.random() - .5);
  j.rwo = out; save(); return out;
}
function renderInsight() {
  const st = insStart(), day = insDay(), end = add(st, 27), k = ymd(now), j = joy[k] || {}, pd_ = j.p || [];
  let h;
  if (day > 28) {
    const r = insReport();
    h = pageHead('INSIGHT · YOUR 28 DAYS', 'Your 28 days', T('{0} to {1}. What happened, and where to grow next.', fmt(st, {day: 'numeric', month: 'long'}), fmt(end, {day: 'numeric', month: 'long'}))) + '<div class="cards">';
    const stat = (n, l) => `<div class="stat"><b class="ht">${n}</b><span class="ht small">${T(l)}</span></div>`;
    h += card(`${lab('WHAT HAPPENED')}<div class="stats">${stat(r.nights + '/28', 'Axis check-ins')}${stat(r.clarity ? r.clarity.toFixed(1) : '–', 'average clarity')}${stat(r.done, 'tasks done')}${stat(r.prac, 'practices done')}${stat(r.play, 'moments of play')}${stat(r.rewards, 'rewards taken')}${stat(r.reviews, 'weekly reviews')}${stat(r.nNotes, 'Moon notes')}${stat(r.planned, 'days you planned')}</div>
      ${r.bestP ? `<p class="ht p135">${esc(T('Clearest at the {0}', PHN[r.bestP[0]]))}${r.feel.length ? '. ' + esc(T('Most felt: {0}', r.feel.map(feelN).join(', '))) : ''}.</p>` : r.feel.length ? `<p class="ht p135">${esc(T('Most felt: {0}', r.feel.map(feelN).join(', ')))}.</p>` : ''}`);
    const got = sealsFor(r);
    h += sealsCard(got, 'SEALS OF THESE 28 DAYS', got.length ? T(got.length === 1 ? 'You earned {0} seal. It goes to your collection in Your Journey.' : 'You earned {0} seals. They go to your collection in Your Journey.', got.length) : T('No seal this time. The next 28 days are a fresh start.'));
    h += patterns(r.from, r.to);
    h += card(`${lab('TO EXPAND · CHANGE · IMPROVE')}${growTips(r).map(([t, x], i) => `<div class="tip"><span class="glow pi" aria-hidden="true">${['✦', '☽', '☉', '✧', '♀', '♃'][i % 6]}</span><div><div class="ht ptt">${esc(t)}</div><p class="ht p13">${esc(x)}</p></div></div>`).join('')}
      <button class="btn" data-act="insNext">Start the next 28 days</button>`);
    h += journeyLink() + '</div>';
    $('#v-insight').innerHTML = h; return;
  }
  const pick = (L, o) => L[mod(dn(now) * 3 + o, L.length)];
  const way = (me().ways || []).filter(x => MJ.WAY_PLAY[x]), wy = way.length ? way[mod(dn(now), way.length)] : null;
  const items = [wy ? [T('{0} · YOUR WAY', up(wayN(wy))), '☽', pick(MJ.WAY_PLAY[wy], 0)] : [T('MEDITATE · 1–3 MIN'), '☽', pick(MJ.PLAY.meditate, 0)], [T('NOTICE · SELF-AWARENESS'), '✧', pick(MJ.PLAY.notice, 1)], [T('JOY · APPRECIATION'), '♀', pick(MJ.PLAY.joy, 2)], [T('RANDOM · JUST FOR FUN'), '✺', pick(MJ.PLAY.random, 3)]];
  const n = joyCount(now);
  h = pageHead('INSIGHT', 'Play & Expand', T('Small games of presence, joy and appreciation. Day {0} of 28.', day)) + '<div class="cards">';
  h += card(`${lab('TODAY’S GAME')}<p class="ht small">Playing with reality is realizing we are here to have fun.</p>
    ${items.map((x, i) => `<button class="prac" data-act="play" data-i="${i}" aria-pressed="${!!pd_[i]}"><span class="glow pi" aria-hidden="true">${x[1]}</span><span class="pt"><span class="ht lab">${x[0]}</span><span class="ht ptt">${esc(x[2][0])}</span><span class="ht p13">${esc(x[2][1])}</span></span><span class="chk${pd_[i] ? ' on' : ''}" aria-hidden="true">${pd_[i] ? '✓' : ''}</span></button>`).join('')}`, 'g4');
  // today's reward: three closed stars, one opens
  const ro = n >= 3 ? rwOffer(j) : null, rp = j.rwp, R_ = ro && rp != null ? MJ.RWD[ro[rp]] : null;
  const STAR6 = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 L25 13.5 L37.6 13 L30.6 20 L37.6 27 L25 26.5 L20 38 L15 26.5 L2.4 27 L9.4 20 L2.4 13 L15 13.5 Z" fill="url(#rwG)" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/><circle cx="20" cy="20" r="4" fill="#fff"/></svg>';
  const starBtns = (open) => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="rwG" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#F6D9F0"/><stop offset="1" stop-color="#B9A3F0"/></radialGradient></defs></svg><div class="rwstars">${[0, 1, 2].map(i => `<button class="rwstar${open ? '' : ' shut'}" ${open ? `data-act="rwPick" data-i="${i}"` : 'disabled'} aria-label="${esc(T('Star {0}', i + 1))}">${STAR6}</button>`).join('')}</div>`;
  h += card(`<div class="rowsb">${lab('TODAY’S REWARD')}<span class="stars" aria-label="${T('{0} of 3 done', Math.min(n, 3))}">${[0, 1, 2].map(i => `<span class="${i < n ? 'on' : ''}">✦</span>`).join('')}</span></div>
    ${R_ ? `<div class="rwopen${R_[2] ? ' gold' : ''}${ui.fresh === 'rw' ? ' fresh' : ''}"><span class="rwi" aria-hidden="true">✦</span><div class="ht lab2">${esc(MJ.RWK[R_[0]] || '')}</div><p class="ht it msg">${esc(R_[1])}</p>${R_[2] ? `<p class="ht small">${T('A rare golden reward ✦ The Moon is generous today.')}</p>` : ''}</div>
        <button class="${j.rw ? 'seg' : 'btn'}" data-act="reward" aria-pressed="${!!j.rw}">${j.rw ? T('Reward taken ✓') : T('I took my reward')}</button>`
      : n >= 3 ? `<h3 class="ht ttl h3 rwh">${T('Choose a star')}</h3><p class="ht p13">${T('You did {0} things today. Three stars are waiting: choose one to reveal your reward.', n)}</p>${starBtns(true)}`
      : `${starBtns(false)}<p class="ht p14">${T(3 - n === 1 ? 'Finish {0} more thing today to open the stars: a task in Plan, a practice in Axis, or a play above.' : 'Finish {0} more things today to open the stars: a task in Plan, a practice in Axis, or a play above.', 3 - n)}</p>`}`, 'rwc');
  h += lettersCard();
  h += journeyLink();
  const L = 2 * Math.PI * 34, pct = Math.min(day, 28) / 28;
  h += card(`${lab('YOUR 28-DAY CYCLE')}<div class="cyc"><svg width="88" height="88" viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="34" fill="none" stroke="rgba(174,179,227,.35)" stroke-width="7"/><circle cx="44" cy="44" r="34" fill="none" stroke="url(#mjRingG)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(pct * L).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 44 44)"/><text x="44" y="49" text-anchor="middle" class="svgt2">${day}/28</text></svg>
    <p class="ht p14">${esc(T('Every 28 days, MIRAJ shows what happened in these weeks, and what to expand, change or improve. Your review opens on {0}.', fmt(add(end, 1), {weekday: 'long', day: 'numeric', month: 'long'}).replace(',', '')))}</p></div>
    <details class="remd"><summary class="ht ql">Your patterns so far</summary>${patterns(ymd(st), null).replace(/<section class="glass card[^"]*">/g, '<div class="sub">').replace(/<\/section>/g, '</div>').replace(/<div class="shine" aria-hidden="true"><\/div>/g, '')}</details>`);
  h += '</div>';
  $('#v-insight').innerHTML = h;
}

/* ---------- the Moon as a story: lunations from one New Moon to the next ---------- */
function luna(d) {
  ensureEv(add(d, -35), add(d, 35));
  const D = dn(d), NM = ev.filter(e => e.k === 0);
  let a = null; for (const e of NM) if (dn(pd(e.d)) <= D) a = e;
  const b = NM.find(e => dn(pd(e.d)) > D);
  if (!a || !b) return null;
  return {k: a.d, from: pd(a.d), to: add(pd(b.d), -1), next: pd(b.d)};
}
const hasNote = n => !!(n && (((n.t || '').trim()) || (n.f || []).length));
const clip = (t, n) => t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t;
const lower = L => L.map(x => x.toLowerCase()).join(', ');

/* Seed and harvest: an intention planted at the New Moon, tended, seen in the light, then kept or released */
const seedStage = d => { const i = mphase(d).idx; return i === 0 ? 'rest' : i <= 3 ? 'tend' : i === 4 ? 'light' : 'release'; };
const STAGE = {rest: 'PLANTED', tend: 'GROWING', light: 'IN THE LIGHT', release: 'KEEP AND RELEASE'};
function seedLines(s, skip) {
  const L = [['tend', 'Growing'], ['light', 'In the light'], ['keep', 'I keep'], ['release', 'I release']].filter(([f]) => !(skip || []).includes(f) && (s[f] || '').trim());
  return L.map(([f, l]) => `<p class="ht p13"><b>${esc(T(l))}:</b> ${esc(s[f])}</p>`).join('');
}

/* Echoes: what you wrote at this phase of an earlier Moon, or a year ago */
function echoOf(d) {
  const D = dn(d), L = Object.entries(notes).filter(([k, n]) => isDate(k) && hasNote(n) && dn(pd(k)) < D);
  let best = null;
  for (const [k, n] of L) { const off = Math.abs(D - dn(pd(k)) - 365); if (off <= 7 && (!best || off < best.off)) best = {k, n, off, year: true}; }
  if (best) return best;
  const idx = mphase(d).idx;
  for (const [k, n] of L) { const gap = D - dn(pd(k)); if (gap >= 20 && (!best || gap < best.gap) && mphase(pd(k)).idx === idx) best = {k, n, gap}; }
  return best;
}
function echoCard(d) {
  const e = echoOf(d); if (!e) return '';
  const D = pd(e.k), m = mphase(D), f = (e.n.f || []).map(feelN), t = (e.n.t || '').trim();
  return card(`<div class="rowsb">${lab(e.year ? 'ECHO · ONE YEAR AGO' : 'ECHO · AN EARLIER MOON')}${miniMoon(m.p, 22)}</div>
    <p class="ht p13">${esc(T(e.year ? 'A year ago, in this season, on {0}:' : 'At this same phase of an earlier Moon, on {0}:', fmt(D, {weekday: 'long', day: 'numeric', month: 'long'}).replace(',', '')))}</p>
    ${f.length ? `<p class="ht p14">${esc(T('You felt {0}.', lower(f)))}</p>` : ''}${t ? `<p class="ht it echoq">“${esc(clip(t, 280))}”</p>` : ''}
    <p class="ht small">${T('What has changed since then? What stayed the same?')}</p>`);
}

/* The wheel of the year */
const SOUTH_TZ = /^(Australia|Antarctica|Pacific\/(Auckland|Chatham|Fiji|Tongatapu|Apia|Noumea|Efate|Port_Moresby)|America\/(Sao_Paulo|Argentina|Santiago|Montevideo|Asuncion|Lima|La_Paz|Bahia|Recife|Fortaleza|Maceio|Cuiaba|Campo_Grande|Porto_Velho|Rio_Branco|Manaus|Araguaina|Noronha|Punta_Arenas)|Africa\/(Johannesburg|Maputo|Harare|Lusaka|Windhoek|Gaborone|Maseru|Mbabane|Luanda|Lubumbashi|Kinshasa|Dar_es_Salaam|Blantyre|Kigali|Bujumbura)|Indian\/(Mauritius|Reunion|Antananarivo|Mayotte|Comoro)|Asia\/(Jakarta|Makassar|Jayapura|Dili))/;
const southAuto = () => { const l = S.loc || (P && P.location); if (l && typeof l.lat === 'number') return l.lat < 0; return SOUTH_TZ.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); };
const southern = () => S.hemi === 'S' ? true : S.hemi === 'N' ? false : southAuto();
const wheelCache = {};
function wheelYear(y) {
  const nt = natal(), sun = nt && typeof nt.Sun === 'number' ? nt.Sun : null, sh = southern(), key = y + '|' + sh + '|' + sun;
  if (wheelCache[key]) return wheelCache[key];
  const s = A.Seasons(y), L = [[s.mar_equinox.date, sh ? 'Autumn equinox' : 'Spring equinox'], [s.jun_solstice.date, sh ? 'Winter solstice' : 'Summer solstice'], [s.sep_equinox.date, sh ? 'Spring equinox' : 'Autumn equinox'], [s.dec_solstice.date, sh ? 'Summer solstice' : 'Winter solstice']];
  if (sun != null) { try { const r = A.SearchSunLongitude(sun, A.MakeTime(new Date(y, 0, 1)), 367); if (r && r.date.getFullYear() === y) L.push([r.date, 'Solar return']); } catch (e) {} }
  L.push([new Date(y, 0, 1), 'New year']);
  // the lunar new year: the first New Moon from 21 January (the second after the December solstice)
  ensureEv(new Date(y, 0, 10), new Date(y, 2, 1));
  const ln = ev.find(e => e.k === 0 && e.t >= new Date(y, 0, 21)); if (ln) L.push([ln.t, 'Lunar new year']);
  return wheelCache[key] = L.map(([t, k]) => ({t, k, d: new Date(t.getFullYear(), t.getMonth(), t.getDate())})).sort((a, b) => a.t - b.t);
}
const wheelNext = d => wheelYear(d.getFullYear()).concat(wheelYear(d.getFullYear() + 1)).filter(e => dn(e.d) >= dn(d));
const wName = k => MJ.WHEEL[k].title;
/* icons for the special transmissions (same glowing style as the Moon rituals). WICON picks the variant of each. */
const WICON = {'New year': 'a', 'Lunar new year': 'a', 'Winter solstice': 'a', 'Summer solstice': 'a', 'Spring equinox': 'a', 'Autumn equinox': 'a', 'Solar return': 'a'};
function wIcon(k, v) {
  v = v || WICON[k] || 'a';
  const f = x => x.toFixed(1), ray = (cx, cy, r0, r1, n, w, col, rot = 0) => Array.from({length: n}, (_, i) => { const a = (i / n) * 2 * Math.PI + rot; return `<line x1="${f(cx + r0 * Math.cos(a))}" y1="${f(cy + r0 * Math.sin(a))}" x2="${f(cx + r1 * Math.cos(a))}" y2="${f(cy + r1 * Math.sin(a))}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; }).join('');
  const sun = (cx, cy, r, id) => `<defs><radialGradient id="${id}" cx="40%" cy="36%" r="70%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#FFF1C9"/><stop offset="1" stop-color="#F2C46B"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`;
  const burst = (cx, cy, r, n, col, d) => `<g class="fwb" style="animation-delay:${d}s;transform-origin:${cx}px ${cy}px">${ray(cx, cy, r * .3, r, n, 1.6, col)}${Array.from({length: n}, (_, i) => { const a = (i / n) * 2 * Math.PI; return `<circle cx="${f(cx + (r + 3) * Math.cos(a))}" cy="${f(cy + (r + 3) * Math.sin(a))}" r="1.3" fill="#fff"/>`; }).join('')}<circle cx="${cx}" cy="${cy}" r="2" fill="#fff"/></g>`;
  let b = '';
  const K = k === 'Spring equinox' || k === 'Autumn equinox' ? 'eq' : k;
  if (k === 'New year') b = burst(40, 30, 20, 12, '#FFD98A', 0) + burst(21, 52, 12, 10, '#F3A6DA', .7) + burst(60, 54, 13, 10, '#BFAEF5', 1.4) + '<path d="M40 76 Q41 60 40 52" stroke="rgba(255,255,255,.6)" stroke-width="1" fill="none" stroke-dasharray="2 3"/>';
  else if (K === 'Summer solstice') b = v === 'b' ? `${sun(40, 30, 13, 'wiS')}${ray(40, 30, 17, 24, 12, 2, '#F2C46B')}<path d="M8 62 Q40 50 72 62" stroke="#fff" stroke-width="2" fill="none"/><line x1="40" y1="46" x2="40" y2="58" stroke="#fff" stroke-dasharray="2 3"/>`
    : `${ray(40, 40, 20, 34, 12, 2.4, '#F2C46B')}${ray(40, 40, 20, 28, 12, 1.4, '#FFF1C9', Math.PI / 12)}${sun(40, 40, 16, 'wiS')}`;
  else if (K === 'Winter solstice') b = v === 'b' ? `<ellipse cx="40" cy="30" rx="12" ry="18" fill="rgba(255,214,140,.25)"/><path d="M40 14 C47 24 46 32 40 36 C34 32 33 24 40 14z" fill="#FFE7A8"/><path d="M40 22 C43 27 43 31 40 34 C37 31 37 27 40 22z" fill="#fff"/><rect x="33" y="38" width="14" height="30" rx="3" fill="#F7F1FF" stroke="#CDBAF7"/>`
    : `<circle cx="18" cy="18" r="1.4" fill="#fff"/><circle cx="62" cy="14" r="1.2" fill="#fff"/><circle cx="66" cy="30" r="1" fill="#fff"/><circle cx="12" cy="34" r="1" fill="#fff"/><clipPath id="wiH"><rect x="0" y="0" width="80" height="52"/></clipPath><g clip-path="url(#wiH)">${ray(40, 54, 19, 29, 10, 2.2, '#F2C46B', Math.PI / 10)}${sun(40, 54, 15, 'wiW')}</g><line x1="8" y1="54" x2="72" y2="54" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
  else if (K === 'eq') { const c = k === 'Spring equinox' ? '#9FE3C9' : '#F0B47A';
    b = v === 'b' ? `<line x1="6" y1="40" x2="74" y2="40" stroke="#fff" stroke-width="2" stroke-linecap="round"/><clipPath id="wiT"><rect x="0" y="0" width="80" height="40"/></clipPath><clipPath id="wiB"><rect x="0" y="40" width="80" height="40"/></clipPath><g clip-path="url(#wiT)">${sun(40, 40, 18, 'wiE')}</g><circle cx="40" cy="40" r="18" fill="#26306E" clip-path="url(#wiB)"/><circle cx="34" cy="50" r="1.2" fill="#fff"/><circle cx="46" cy="53" r="1" fill="#fff"/>${ray(40, 40, 22, 28, 7, 2, c, Math.PI + Math.PI / 14)}`
      : `<circle cx="40" cy="40" r="26" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="3 4"/><clipPath id="wiL"><rect x="0" y="0" width="40" height="80"/></clipPath>${sun(40, 40, 19, 'wiE')}<circle cx="40" cy="40" r="19" fill="#26306E" clip-path="url(#wiL)"/><circle cx="33" cy="34" r="1.3" fill="#fff"/><circle cx="29" cy="46" r="1" fill="#fff"/><circle cx="36" cy="52" r="1" fill="#fff"/>`; }
  else if (k === 'Solar return') b = v === 'b' ? `<ellipse cx="40" cy="40" rx="32" ry="14" fill="none" stroke="#CDBAF7" stroke-width="1.5" transform="rotate(-18 40 40)"/>${sun(40, 40, 13, 'wiR')}${ray(40, 40, 16, 21, 10, 1.6, '#F2C46B')}<circle cx="70" cy="30" r="4" fill="#8FC7F2" stroke="#fff"/>`
    : `<path d="M40 6 L46 30 L70 22 L52 40 L70 58 L46 50 L40 74 L34 50 L10 58 L28 40 L10 22 L34 30 Z" fill="#FFE7A8" stroke="#F2C46B" stroke-width="1.5" stroke-linejoin="round"/><circle cx="40" cy="40" r="8" fill="#fff"/>`;
  else if (k === 'Lunar new year') b = v === 'b' ? `<mask id="wiC"><rect width="80" height="80" fill="#fff"/><circle cx="48" cy="33" r="23" fill="#000"/></mask><circle cx="36" cy="42" r="27" fill="#FBF4FF" mask="url(#wiC)"/>${[[60, 26], [66, 42], [56, 56]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(r => `<circle cx="0" cy="-3.4" r="3" fill="#F3A6DA" transform="rotate(${r})"/>`).join('')}<circle r="1.6" fill="#FFE7A8"/></g>`).join('')}`
    : `<line x1="40" y1="4" x2="40" y2="14" stroke="#F2C46B" stroke-width="2"/><rect x="30" y="12" width="20" height="5" rx="2" fill="#F2C46B"/><ellipse cx="40" cy="38" rx="22" ry="22" fill="#E0566B"/><path d="M40 16 V60 M28 19 Q20 38 28 57 M52 19 Q60 38 52 57" stroke="#F7B9A0" stroke-width="1.4" fill="none"/><rect x="30" y="58" width="20" height="5" rx="2" fill="#F2C46B"/><path d="M36 63 V74 M40 63 V76 M44 63 V74" stroke="#F2C46B" stroke-width="1.5"/>`;
  if (v === 'c' || v === 'd') b = sacred(K === 'eq' ? (k === 'Spring equinox' ? 'eqS' : 'eqA') : k, v);
  return `<svg class="ritmoon wico${k === 'New year' && v !== 'c' && v !== 'd' ? ' fw' : ''}${v === 'c' || v === 'd' ? ' sg' : ''}" viewBox="0 0 80 80" aria-hidden="true">${b}</svg>`;
}
/* sacred geometry icons: thin golden lines on a soft glow */
function sacred(k, v) {
  const f = x => x.toFixed(2), G = '#F2C46B', W = '#FFFFFF', L = '#CDBAF7', P = '#F3A6DA', T_ = '#9FE3C9', A_ = '#F0B47A';
  const C = (x, y, r, col = G, w = 1.2, fill = 'none') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="${col}" stroke-width="${w}"/>`;
  const poly = (n, r, rot, col = G, w = 1.2, cx = 40, cy = 40, fill = 'none') => `<polygon points="${Array.from({length: n}, (_, i) => { const a = rot + i / n * 2 * Math.PI; return f(cx + r * Math.cos(a)) + ',' + f(cy + r * Math.sin(a)); }).join(' ')}" fill="${fill}" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const ring6 = (r, d, col, w) => Array.from({length: 6}, (_, i) => { const a = i / 6 * 2 * Math.PI - Math.PI / 2; return C(40 + d * Math.cos(a), 40 + d * Math.sin(a), r, col, w); }).join('');
  const glow = (r, col) => `<circle cx="40" cy="40" r="${r}" fill="${col}" opacity=".22"/>`;
  const dot = (r = 3, col = W) => `<circle cx="40" cy="40" r="${r}" fill="${col}"/>`;
  const up = -Math.PI / 2;
  switch (k + v) {
    // New year: Metatron's cube / the torus of time
    case 'New yearc': { const pts = [[40, 40]].concat(Array.from({length: 6}, (_, i) => { const a = up + i / 6 * 2 * Math.PI; return [40 + 15 * Math.cos(a), 40 + 15 * Math.sin(a)]; }), Array.from({length: 6}, (_, i) => { const a = up + i / 6 * 2 * Math.PI; return [40 + 30 * Math.cos(a), 40 + 30 * Math.sin(a)]; }));
      let l = ''; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) l += `<line x1="${f(pts[i][0])}" y1="${f(pts[i][1])}" x2="${f(pts[j][0])}" y2="${f(pts[j][1])}" stroke="${L}" stroke-width=".5" opacity=".75"/>`;
      return glow(34, P) + l + pts.map(([x, y]) => C(x, y, 7.4, G, 1, 'rgba(255,255,255,.08)')).join('') + dot(2.6); }
    case 'New yeard': return glow(34, L) + Array.from({length: 12}, (_, i) => `<ellipse cx="40" cy="40" rx="30" ry="11" fill="none" stroke="${i % 3 ? L : G}" stroke-width=".9" transform="rotate(${i * 15} 40 40)"/>`).join('') + C(40, 40, 6, W, 1.4) + dot(2.4, G);
    // Winter solstice: the seed of life holding the first light / the circumpunct in the hexagon
    case 'Winter solsticec': return glow(30, '#8FA6F0') + C(40, 40, 26, L, 1) + C(40, 40, 13, G, 1.2) + ring6(13, 13, G, 1.2) + `<circle cx="40" cy="40" r="5" fill="#FFF1C9"/>` + dot(2.2);
    case 'Winter solsticed': return glow(30, '#8FA6F0') + poly(6, 30, up, L, 1.2) + poly(6, 30, up + Math.PI / 6, L, .6) + C(40, 40, 20, G, 1.4) + C(40, 40, 9, G, .8) + `<circle cx="40" cy="40" r="4.2" fill="#FFE7A8"/>` + [0, 1, 2, 3, 4, 5].map(i => { const a = up + i / 6 * 2 * Math.PI; return `<circle cx="${f(40 + 30 * Math.cos(a))}" cy="${f(40 + 30 * Math.sin(a))}" r="1.6" fill="${W}"/>`; }).join('');
    // Summer solstice: the flower of life in full bloom / the twelve-pointed sun wheel
    case 'Summer solsticec': return glow(34, G) + C(40, 40, 30, G, 1.4) + C(40, 40, 10, G, 1) + ring6(10, 10, G, 1) + ring6(10, 20, G, .8) + Array.from({length: 6}, (_, i) => { const a = up + Math.PI / 6 + i / 6 * 2 * Math.PI; return C(40 + 17.3 * Math.cos(a), 40 + 17.3 * Math.sin(a), 10, G, .8); }).join('') + dot(2.6, '#FFF1C9');
    case 'Summer solsticed': return glow(34, G) + C(40, 40, 32, G, 1) + poly(6, 30, up, G, 1.1) + poly(6, 30, up + Math.PI / 6, G, 1.1) + poly(3, 30, up, P, .9) + poly(3, 30, up + Math.PI, P, .9) + C(40, 40, 9, W, 1.2, 'rgba(255,241,201,.9)') + dot(3, G);
    // Equinoxes: the vesica piscis of day and night / the star of union, light above and dark below
    case 'eqSc': case 'eqAc': { const c2 = k === 'eqS' ? T_ : A_; return glow(30, c2) + `<clipPath id="sgV"><circle cx="32" cy="40" r="16"/></clipPath><circle cx="48" cy="40" r="16" fill="#FFF1C9" clip-path="url(#sgV)" opacity=".8"/>` + C(32, 40, 16, G, 1.3) + C(48, 40, 16, L, 1.3) + `<line x1="40" y1="14" x2="40" y2="66" stroke="${c2}" stroke-width="1"/><line x1="10" y1="40" x2="70" y2="40" stroke="${c2}" stroke-width=".8" stroke-dasharray="2 3"/>` + dot(2.2); }
    case 'eqSd': case 'eqAd': { const c2 = k === 'eqS' ? T_ : A_; return glow(32, c2) + C(40, 40, 31, c2, 1) + poly(3, 28, up, G, 1.4, 40, 40, 'rgba(255,231,168,.35)') + poly(3, 28, up + Math.PI, L, 1.4, 40, 40, 'rgba(38,48,110,.45)') + C(40, 40, 8, W, 1) + dot(2.4); }
    // Solar return: the golden spiral of your growth / the merkaba with the Sun inside
    case 'Solar returnc': { const bb = Math.log(1.618) / (Math.PI / 2), tM = 2.2, aa = 29 / Math.exp(bb * tM); let d = '';
      for (let i = 0; i <= 120; i++) { const t = tM - 4 * Math.PI + i / 120 * 4 * Math.PI, r = aa * Math.exp(bb * t); d += (i ? ' L' : 'M') + f(40 + r * Math.cos(t)) + ' ' + f(40 + r * Math.sin(t)); }
      return glow(32, G) + C(40, 40, 31, L, .9) + poly(4, 31, Math.PI / 4, L, .5) + `<path d="${d}" fill="none" stroke="${G}" stroke-width="1.8" stroke-linecap="round"/>` + `<circle cx="40" cy="40" r="3.4" fill="#FFE7A8"/>` + dot(1.5); }
    case 'Solar returnd': return glow(32, G) + poly(3, 30, up, G, 1.4) + poly(3, 30, up + Math.PI, G, 1.4) + `<line x1="40" y1="10" x2="40" y2="70" stroke="${L}" stroke-width=".7"/><line x1="14" y1="25" x2="66" y2="55" stroke="${L}" stroke-width=".7"/><line x1="66" y1="25" x2="14" y2="55" stroke="${L}" stroke-width=".7"/>` + C(40, 40, 8, G, 1, '#FFF1C9') + dot(2.6, G);
    // Lunar new year: the eight phases in a circle / the triple Moon
    case 'Lunar new yearc': { let ph = ''; for (let i = 0; i < 8; i++) { const a = up + i / 8 * 2 * Math.PI, x = 40 + 26 * Math.cos(a), y = 40 + 26 * Math.sin(a), p = i / 8, r = 5.4, kk = Math.cos(2 * Math.PI * p);
        ph += `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#26306E" stroke="${L}" stroke-width=".7"/>`;
        if (i === 4) ph += `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#FBF4FF"/>`;
        else if (i) { const wax = p < .5, s1 = wax ? 1 : 0, s2 = wax ? (kk > 0 ? 0 : 1) : (kk > 0 ? 1 : 0); ph += `<path d="M${f(x)} ${f(y - r)} A${r} ${r} 0 0 ${s1} ${f(x)} ${f(y + r)} A${f(Math.abs(kk) * r + .01)} ${r} 0 0 ${s2} ${f(x)} ${f(y - r)}z" fill="#FBF4FF"/>`; } }
      return glow(32, P) + C(40, 40, 26, G, .8) + poly(8, 26, up, G, .5) + ph + C(40, 40, 9, P, 1.2) + dot(2.6); }
    case 'Lunar new yeard': return glow(30, P) + `<mask id="sgL"><rect width="80" height="80" fill="#fff"/><circle cx="23" cy="40" r="10" fill="#000"/></mask><mask id="sgR"><rect width="80" height="80" fill="#fff"/><circle cx="57" cy="40" r="10" fill="#000"/></mask>` + `<circle cx="17" cy="40" r="11" fill="#FBF4FF" mask="url(#sgL)"/><circle cx="63" cy="40" r="11" fill="#FBF4FF" mask="url(#sgR)"/>` + C(40, 40, 13, G, 1.4, 'rgba(255,255,255,.95)') + C(40, 40, 20, L, .8) + C(28, 40, 20, L, .5) + C(52, 40, 20, L, .5) + `<circle cx="40" cy="40" r="3" fill="${P}"/>`;
  }
  return '';

}
function wheelToday(d) {
  return wheelNext(d).filter(e => dn(e.d) - dn(d) <= 2).map(e => {
    const gap = dn(e.d) - dn(d), W = MJ.WHEEL[e.k], sr = e.k === 'Solar return', ny = e.k === 'New year' || e.k === 'Lunar new year';
    const eq = /equinox/.test(e.k), aries = eq && e.t.getMonth() === 2, open = ui.wheelOpen === e.k + ymd(e.d);
    const loc = T('{0} at {1}', fmt(e.d, {weekday: 'long', day: 'numeric', month: 'long'}).replace(',', ''), hm(mins(e.t)));
    const utc = fmt(new Date(e.t.getUTCFullYear(), e.t.getUTCMonth(), e.t.getUTCDate()), {day: 'numeric', month: 'long'}) + ', ' + p2(e.t.getUTCHours()) + ':' + p2(e.t.getUTCMinutes());
    const when = e.k === 'New year' ? `<p class="ht small">${esc(fmt(e.d, {weekday: 'long', day: 'numeric', month: 'long'}).replace(',', ''))}</p>`
      : `<p class="ht p14"><b>${T('In your time zone:')}</b> ${esc(loc)}</p><p class="ht small">${esc(T('The exact moment is the same for the whole planet: {0} world time (UTC).', utc))}</p>`;
    return `<details class="glass card wheelc ritc"${open ? ' open' : ''} data-wk="${esc(e.k + ymd(e.d))}"><div class="shine" aria-hidden="true"></div><summary>
      ${wIcon(e.k)}<span class="ht lab2">${esc(T(gap === 0 ? 'TODAY' : gap === 1 ? 'TOMORROW' : 'IN 2 DAYS'))}</span><span class="ht ttl ritt">${esc(W.title)}</span><span class="ht it refl">${esc(W.word)}</span><span class="ht it wtap">${T('Tap to receive the transmission')}</span></summary>
      <div class="wbody">${when}${divider}
      ${lab('THE TRANSMISSION', 'h3')}<p class="ht p14">${esc(W.why)}</p>${aries ? `<p class="ht p14">${esc(MJ.ASTRO_NY)}</p>` : ''}${divider}
      ${lab('INVITATION · THREE RECALIBRATIONS', 'h3')}${W.pr.map((x, i) => `<div class="wprac"><span class="glow pi" aria-hidden="true">${['✦', '☽', '✧'][i]}</span><span class="pt"><span class="ht lab">${esc(MJ.BSM[i])}</span><span class="ht p14">${esc(x)}</span></span></div>`).join('')}
      ${eq ? `${divider}<a class="ht link" href="#journey">${T('At every equinox your Book of Moons is ready to check ›')}</a>` : ''}</div></details>`;
  }).join('');
}
function wheelCard() {
  const y = now.getFullYear(), L = wheelNext(now).slice(0, 5), all_ = wheelYear(y), cx = 150, cy = 140, R = 96;
  const lonA = t => norm(lonOf('Sun', A.MakeTime(t))), pos = (l, r) => { const a = (l - 270) / 180 * Math.PI - Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const f1 = v => v.toFixed(1);
  let pts = '';
  for (const e of all_) {
    const l = lonA(e.t), [x, yy] = pos(l, R), [lx, ly] = pos(l, R + 16), sr = e.k === 'Solar return', dx = lx - cx, anc = dx > 20 ? 'start' : dx < -20 ? 'end' : 'middle';
    if (e.k === 'New year' || e.k === 'Lunar new year') { pts += `<circle cx="${f1(x)}" cy="${f1(yy)}" r="3.4" fill="#A8F0E0" stroke="#FFFFFF" stroke-width="1"/>`; continue; }
    pts += sr ? `<path d="M${f1(x)} ${f1(yy - 8)}l2.2 5.8 5.8 2.2-5.8 2.2-2.2 5.8-2.2-5.8-5.8-2.2 5.8-2.2z" fill="#FFF3DC" stroke="#8F7FE0" stroke-width="1"/>`
      : `<circle cx="${f1(x)}" cy="${f1(yy)}" r="7" fill="#FFFFFF" stroke="#8F7FE0" stroke-width="1.2"/><text x="${f1(lx)}" y="${f1(ly + (ly > cy + 20 ? 9 : ly < cy - 20 ? -2 : 3.5))}" text-anchor="${anc}" class="svgt">${esc(up(T(e.k.split(' ')[0])))}</text>`;
  }
  const [tx, ty] = pos(lonA(now), R);
  const svg = `<svg class="wheel" viewBox="-30 0 360 280" role="img" aria-label="${esc(T('The wheel of the year, with today’s place on it'))}"><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="url(#mjHolo)" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="${R - 14}" fill="none" stroke="url(#mjHolo)" stroke-width=".7" stroke-dasharray="1 5" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="34" fill="url(#mjGlow)"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" class="sun">☉</text>${pts}
    <circle cx="${f1(tx)}" cy="${f1(ty)}" r="13" fill="url(#mjGlow)"/><circle cx="${f1(tx)}" cy="${f1(ty)}" r="4.5" fill="#E58BD0" stroke="#FFFFFF" stroke-width="1.2"/></svg>`;
  return card(`${lab('THE WHEEL OF THE YEAR')}<p class="ht p13">${T('The Sun’s turning points: solstices, equinoxes, the new years (in green) and, as a star, your solar return. The pink dot is today.')}</p>${svg}
    <ul class="uplist">${L.map(e => { const n = dn(e.d) - dn(now); return `<li><span class="ht">${esc(wName(e.k))}</span><b class="ht">${fmt(e.d)} · ${n <= 0 ? T('today') : T('in {0}d', n)}</b></li>`; }).join('')}</ul>
    ${natal() ? '' : `<p class="ht small">${T('Add your birth date in Settings › About you to see your solar return.')}</p>`}`);
}

/* Quantum letters: sealed until the day you choose */
const birthDay = () => { const b = me().birth || (P && P.birth && P.birth.date); return isDate(b) ? pd(b) : null; };
function letterWhen() {
  const t0 = dn(now), out = [];
  ensureEv(now, add(now, 45));
  const nx = k => { const e = ev.find(e => e.k === k && dn(pd(e.d)) > t0); return e && pd(e.d); };
  out.push(['full', T('Next Full Moon'), nx(2)], ['new', T('Next New Moon'), nx(0)]);
  const w = wheelNext(add(now, 1)).find(e => e.k !== 'Solar return'); if (w) out.push(['wheel', wName(w.k), w.d]);
  const b = birthDay(); if (b) { let n = new Date(now.getFullYear(), b.getMonth(), b.getDate()); if (dn(n) <= t0) n = new Date(now.getFullYear() + 1, b.getMonth(), b.getDate()); out.push(['birthday', T('My birthday'), n]); }
  out.push(['year', T('In one year'), add(now, 365)]);
  return out.filter(x => x[2]);
}
const ENV = `<svg class="env" width="40" height="30" viewBox="0 0 40 30" aria-hidden="true"><rect x="1" y="1" width="38" height="28" rx="5" fill="rgba(255,255,255,.7)" stroke="url(#mjHolo)" stroke-width="1.4"/><path d="M2 3l18 14L38 3" fill="none" stroke="#8F7FE0" stroke-width="1.2"/><circle cx="20" cy="17" r="4.2" fill="#E58BD0" stroke="#FFFFFF"/></svg>`;
const dueLetters = () => letters.filter(l => !l.r && isDate(l.o) && l.o <= ymd(now)).sort((a, b) => a.o < b.o ? -1 : 1);
function letterToday() {
  const L = dueLetters(); if (!L.length) return '';
  const l = L[0];
  return `<button class="glass card qenv" data-act="letterOpen" data-id="${esc(l.id)}"><div class="shine" aria-hidden="true"></div><svg class="qenvi" viewBox="0 0 64 46" aria-hidden="true"><rect x="2" y="2" width="60" height="42" rx="7" fill="rgba(255,255,255,.85)" stroke="#CDBAF7" stroke-width="1.6"/><path d="M4 6 L32 27 L60 6" fill="none" stroke="#8F7FE0" stroke-width="1.6"/><circle cx="32" cy="27" r="6.5" fill="#E58BD0" stroke="#fff" stroke-width="1.4"/><path d="M32 23.5l1.1 2.4 2.4 1.1-2.4 1.1-1.1 2.4-1.1-2.4-2.4-1.1 2.4-1.1z" fill="#fff"/></svg>
    <span class="ht lab">${T('A LETTER FROM YOU')}</span><span class="ht small">${esc(T('You wrote it on {0} and sealed it until today.', fmt(new Date(l.w), {day: 'numeric', month: 'long', year: 'numeric'})))}</span><span class="ht it wtap">${T(L.length > 1 ? 'Tap to open ({0} letters waiting)' : 'Tap to open', L.length)}</span></button>`;
}
function lettersCard() {
  const W = letterWhen(); if (!W.some(x => x[0] === ui.lw)) ui.lw = W[0][0];
  const nS = letters.filter(l => !l.r).length;
  if (!ui.qOpen) return `<button class="glass card qbox${ui.fresh === 'qs' ? ' fresh' : ''}" data-act="qOpen"><div class="shine" aria-hidden="true"></div><svg class="qseal" viewBox="0 0 64 46" aria-hidden="true"><rect x="2" y="2" width="60" height="42" rx="7" fill="rgba(255,255,255,.92)" stroke="#CDBAF7" stroke-width="1.6"/><path d="M4 6 L32 27 L60 6" fill="none" stroke="#8F7FE0" stroke-width="1.6"/><path d="M4 42 L24 21 M60 42 L40 21" fill="none" stroke="#CDBAF7" stroke-width="1.2"/><circle cx="32" cy="27" r="6" fill="#E58BD0" stroke="#fff" stroke-width="1.3"/><path d="M32 23.8l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="#fff"/></svg>
    <span class="ht lab">${T('QUANTUM LETTERS')}</span><span class="ht ttl h3 qtt">${T('Write to your future self')}</span><span class="ht it wtap">${T('Tap to write')}</span>${nS ? `<span class="ht small">${esc(T(nS === 1 ? '{0} letter sealed' : '{0} letters sealed', nS))}</span>` : ''}</button>`;
  const sealed = letters.filter(l => !l.r).sort((a, b) => a.o < b.o ? -1 : 1), read = letters.filter(l => l.r).sort((a, b) => a.r < b.r ? 1 : -1);
  return card(`${lab('QUANTUM LETTERS')}<p class="ht p13">${T('Write to your future self. The letter stays sealed until the day you choose, then opens on Today.')}</p>
    <label for="letterT" class="ht ql">${T('Dear me…')}</label><textarea id="letterT" class="field" rows="5" data-in="letter" placeholder="${T('What do you want to tell yourself?')}">${esc(ui.letter || '')}</textarea>
    <div class="ht ql">${T('Open it on')}</div><div class="chips opts when">${W.map(([k, l, d]) => `<button class="chip${ui.lw === k ? ' on' : ''}" data-act="letterWhen" data-v="${k}" aria-pressed="${ui.lw === k}"><span>${esc(l)}</span><small>${esc(fmt(d, {day: 'numeric', month: 'short', year: 'numeric'}))}</small></button>`).join('')}</div>
    <div class="g2"><button class="btn" data-act="letterSeal">${T('Seal the letter')}</button><button class="seg" data-act="qClose">${T('Close')}</button></div>
    ${sealed.length ? sealed.map(l => { const due = l.o <= ymd(now); return `<div class="letter">${ENV}<div class="grow"><div class="ht b14">${esc(due ? T('Ready to open') : T('Sealed until {0}', fmt(pd(l.o), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}).replace(',', '')))}</div><div class="ht small">${esc(T('Written {0}', fmt(new Date(l.w), {day: 'numeric', month: 'long', year: 'numeric'})))}</div></div>${due ? `<button class="seg" data-act="letterOpen" data-id="${esc(l.id)}">${T('Open')}</button>` : ''}</div>`; }).join('') : ''}
    ${read.length ? `<details class="remd"><summary class="ht ql">${T(read.length === 1 ? '{0} opened letter' : '{0} opened letters', read.length)}</summary>${read.map(l => `<div class="sub"><div class="ht small">${esc(T('Written {0} · opened {1}', fmt(new Date(l.w), {day: 'numeric', month: 'short', year: 'numeric'}), fmt(new Date(l.r), {day: 'numeric', month: 'short', year: 'numeric'})))}</div><p class="ht it lettertxt">${esc(l.t)}</p></div>`).join('')}</details>` : ''}`);
}

/* Two circles: the Moon outside, your cycle inside */
const rhythmOf = d => { const p = A.MoonPhase(noon(d)) / 360; return p < .125 || p >= .875 ? 0 : p < .375 ? 1 : p < .625 ? 2 : 3; };
function twoCirclesCard() {
  const cx = 150, cy = 150, R1 = 120, R2 = 80, p = A.MoonPhase(now) / 360, c = cday(now), n = S.len, f1 = v => v.toFixed(1);
  const at = (r, f) => { const a = f * 2 * Math.PI - Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  let moons = '';
  for (let i = 0; i < 8; i++) { const f = i / 8, [x, y] = at(R1, f); moons += `<circle cx="${f1(x)}" cy="${f1(y)}" r="9" class="mdark"/><path d="${litPath(f || .001, 9, x, y)}"${southern() ? ` transform="translate(${f1(2 * x)} 0) scale(-1 1)"` : ''} fill="#FFFFFF" stroke="#CDBAF7" stroke-width=".5"/>`; }
  const [mx, my] = at(R1, p), md = Math.min(30, Math.floor(p * 29.53) + 1);
  const st = S.starts.filter(isDate).sort(), last = st.filter(x => x <= ymd(now)).pop();
  let inner = '', mark = '', you = 0;
  const L0 = !cyc() && luna(now);
  if (L0) { // the inner circle is you: one dot for each night of this Moon
    const nD = dn(L0.to) - dn(L0.from) + 1;
    for (let i = 0; i < nD; i++) {
      const D = add(L0.from, i), k = ymd(D), cl = axis[k] && axis[k].clarity, [x, y] = at(R2, A.MoonPhase(noon(D)) / 360), td = k === ymd(now), fut = k > ymd(now);
      if (cl) you++;
      inner += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${cl ? (2.6 + cl * .9).toFixed(1) : td ? 5 : 2.4}" fill="${cl ? '#8F7FE0' : 'none'}" fill-opacity="${cl ? (.3 + cl * .14).toFixed(2) : 0}" stroke="${td ? '#E58BD0' : '#B9A4F2'}" stroke-width="${td ? 1.6 : .8}" opacity="${fut ? .45 : 1}"/>`;
    }
  }
  if (c) {
    for (let d = 1; d <= n; d++) { const [x, y] = at(R2, (d - 1) / n); inner += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${d === c ? 6.5 : 3.2}" fill="${scol(d)}" stroke="#FFFFFF" stroke-width="${d === c ? 1.6 : .7}"/>`; }
    if (last) { const [wx, wy] = at(R1 - 18, A.MoonPhase(noon(pd(last))) / 360); mark = `<path d="M${f1(wx)} ${f1(wy - 5)}l4 5-4 5-4-5z" fill="${SEA.Winter.col}" stroke="#FFFFFF" stroke-width=".8"/>`; }
  }
  const svg = `<svg class="circles" viewBox="0 0 300 300" role="img" aria-label="${esc(c ? T('Two circles: the Moon on day {0} of its month outside, your cycle on day {1} inside', md, c) : T('The Moon on day {0} of its month', md))}">
    <circle cx="${cx}" cy="${cy}" r="${R1}" fill="none" stroke="url(#mjHolo)" stroke-width="1.4"/>${moons}
    ${c || L0 ? `<circle cx="${cx}" cy="${cy}" r="${R2}" fill="none" stroke="url(#mjHolo)" stroke-width=".8" stroke-dasharray="1 4" stroke-linecap="round"/>${inner}` : ''}${mark}
    <circle cx="${f1(mx)}" cy="${f1(my)}" r="16" fill="url(#mjGlow)"/><circle cx="${f1(mx)}" cy="${f1(my)}" r="5" fill="#E58BD0" stroke="#FFFFFF" stroke-width="1.4"/>
    <circle cx="${cx}" cy="${cy}" r="44" fill="url(#mjGlow)"/>
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="svgt2">${esc(up(T('Moon day {0}', md)))}</text>${c ? `<text x="${cx}" y="${cy + 14}" text-anchor="middle" class="svgt2">${esc(up(T('Cycle day {0}', c)))}</text>` : L0 ? `<text x="${cx}" y="${cy + 14}" text-anchor="middle" class="svgt2">${esc(up(T('{0} nights of you', you)))}</text>` : ''}</svg>`;
  let body = '';
  if (c && last) {
    const r = MJ.RHYTHM[rhythmOf(pd(last))];
    body = `<p class="ht ttl h3">${esc(T(r[0]))}</p><p class="ht p14">${esc(r[1])}</p>
      <div class="ht ql">${T('Your Winters and their Moons')}</div><div class="wints">${st.slice(-6).reverse().map(x => { const D = pd(x); return `<span class="wint">${miniMoon(A.MoonPhase(noon(D)) / 360, 22)}<span class="ht small">${esc(fmt(D, {day: 'numeric', month: 'short'}))}</span></span>`; }).join('')}</div>
      <p class="ht small">${T('Every rhythm is natural. It can change from cycle to cycle, and it often moves with the seasons of your life.')}</p>`;
  } else if (cyc()) body = `<p class="ht p13">${T('Mark the day your Winter began on the Moon tab to see your inner circle.')}</p>`;
  else {
    const byP = PHN.map(() => []); for (const [k, a] of Object.entries(axis)) if (isDate(k) && a && a.clarity) byP[mphase(pd(k)).idx].push(a.clarity);
    const tot = byP.reduce((n, x) => n + x.length, 0), bi = byP.map((x, i) => [x.length ? avg(x) : 0, i]).sort((a, b) => b[0] - a[0])[0][1];
    body = `<p class="ht ttl h3">${T('Your inner Moon')}</p><p class="ht p14">${T('Outside, the Moon’s month. Inside, you: one dot for each night of this Moon, fuller when your clarity was higher.')}</p>
      <p class="ht p13">${tot >= 5 ? esc(T('So far your clearest nights fall at the {0}.', PHN[bi])) : T('Check in at Axis each night to fill your inner circle.')}</p>`;
  }
  const ri = rhythmOf(now);
  if (cyc()) body += `${divider}${lab('THE FOUR MOMENTS', 'h3')}<p class="ht p13">${T('The Moon’s month and a menstrual cycle move through the same four moments, like four seasons. When your season meets the Moon’s, the energy doubles; when they differ, you hold both, and that is natural too.')}</p>
    ${MJ.MOMENTS.map(([t, x], i) => `<div class="moment${i === ri ? ' on' : ''}">${miniMoon([.001, .25, .5, .75][i], 24)}<div class="grow"><div class="ht b14">${esc(t)}${i === ri ? ` <span class="w4">· ${T('the Moon now')}</span>` : ''}</div><p class="ht p13">${esc(x)}</p></div></div>`).join('')}`;
  return card(`${lab(cyc() ? 'TWO CIRCLES' : 'THE MOON AND YOU')}<p class="ht p13">${c ? T('Outside, the Moon’s month. Inside, your cycle. The pink dot is the Moon today; the diamond is where the Moon stood when your Winter began.') : T('The Moon’s month, from New Moon to New Moon. The pink dot is the Moon today.')}</p>${svg}${body}`);
}

/* Book of Moons: each Moon becomes a page */
function moonPage(L) {
  const from = ymd(L.from), to = ymd(L.to), inR = k => isDate(k) && k >= from && k <= to;
  const s = seeds[L.k] || {}, N = Object.keys(notes).filter(k => inR(k) && hasNote(notes[k])).sort();
  const cl = Object.entries(axis).filter(([k, a]) => inR(k) && a && a.clarity).map(([, a]) => a.clarity);
  const play = Object.entries(joy).filter(([k]) => inR(k)).reduce((n, [, j]) => n + (j.p || []).filter(Boolean).length, 0);
  const lt = letters.filter(l => l.w && inR(ymd(new Date(l.w)))).length;
  const ws = Object.keys(weekly).filter(k => inR(k) && weekly[k] && (weekly[k].seed || '').trim()).sort().map(k => [k, weekly[k].seed]);
  return {L, s, N, ws, cl: cl.length ? avg(cl) : null, nights: cl.length, play, lt, empty: !(s.seed || '').trim() && !ws.length && !N.length && !cl.length && !play && !lt};
}
function moonPages() {
  const out = [], first = [...Object.keys(notes), ...Object.keys(axis), ...Object.keys(joy), ...Object.keys(seeds), ...Object.keys(weekly).filter(k => weekly[k] && weekly[k].seed)].filter(isDate).sort()[0];
  let L = luna(now);
  for (let i = 0; L && i < 13; i++) { const pg = moonPage(L); if (!pg.empty) out.push(pg); if (!first || ymd(L.from) <= first) break; L = luna(add(L.from, -1)); }
  return out;
}
const range = L => fmt(L.from, L.from.getFullYear() === L.to.getFullYear() ? {day: 'numeric', month: 'long'} : {day: 'numeric', month: 'long', year: 'numeric'}) + ' – ' + fmt(L.to, {day: 'numeric', month: 'long', year: 'numeric'});
function pageBody(pg) {
  const {s, N} = pg;
  let h = '';
  if ((s.seed || '').trim()) h += `<div class="ht lab2">${T('THE SEED')}</div><p class="ht it echoq">“${esc(s.seed)}”</p>${seedLines(s)}`;
  if (pg.ws.length) h += `<div class="ht lab2">${T('SEEDS OF THE WEEK')}</div>` + pg.ws.map(([k, v]) => `<p class="ht p14"><span class="w4">${esc(T('Week of {0}', fmt(pd(k), {day: 'numeric', month: 'short'})))}</span> · <span class="it">“${esc(v)}”</span></p>`).join('');
  const stats = [pg.cl != null ? T(pg.nights === 1 ? 'Clarity {0} on {1} night' : 'Clarity {0} over {1} nights', pg.cl.toFixed(1), pg.nights) : '', pg.play ? T(pg.play === 1 ? '{0} moment of play' : '{0} moments of play', pg.play) : '', pg.lt ? T(pg.lt === 1 ? '{0} letter sealed' : '{0} letters sealed', pg.lt) : ''].filter(Boolean);
  if (stats.length) h += `<p class="ht p13">${esc(stats.join(' · '))}</p>`;
  if (N.length) h += `<div class="ht lab2">${T('MOON NOTES')}</div>` + N.map(k => { const n = notes[k], D = pd(k), m = mphase(D); return `<div class="pnote"><div class="row1">${miniMoon(m.p, 18)}<span class="ht b135">${esc(fmt(D, {weekday: 'short', day: 'numeric', month: 'short'}).replace(',', ''))} · ${esc(m.name)}</span></div>${(n.f || []).length ? `<p class="ht small">${esc(lower((n.f || []).map(feelN)))}</p>` : ''}${(n.t || '').trim() ? `<p class="ht p14 lettertxt">${esc(n.t)}</p>` : ''}</div>`; }).join('');
  return h;
}
/* the year book: after 13 Moons, every page with its own images */
function yearInfo() {
  const first = [...Object.keys(notes), ...Object.keys(axis), ...Object.keys(joy), ...Object.keys(seeds)].filter(isDate).sort()[0];
  if (!first) return {n: 0};
  let L = luna(pd(first)), n = 0; const cur = luna(now);
  while (L && n < 14) { n++; if (cur && L.k === cur.k) break; L = luna(add(L.to, 1)); }
  return {n, first};
}
const eqNear = d => wheelNext(add(d, -3)).find(e => /equinox/.test(e.k) && Math.abs(dn(e.d) - dn(d)) <= 3);
function bookCard() {
  const P_ = moonPages(), cur = luna(now), Y = yearInfo(), eq = eqNear(now);
  const dots = `<div class="ydots" aria-hidden="true">${Array.from({length: 13}, (_, i) => `<span class="${i < Y.n ? 'on' : ''}">${miniMoon(i < Y.n ? .5 : .001, 16)}</span>`).join('')}</div>`;
  return card(`${lab('BOOK OF MOONS')}<p class="ht p13">${T('Every Moon becomes a page: your seed, your Moon notes and how you felt. Save a page to keep it, print it or share it.')}</p>
    ${eq ? `<div class="eqnote"><span class="glow" aria-hidden="true">☉</span><p class="ht p14">${esc(T('The {0} is here: a moment to read back through your pages and see how far you have come.', MJ.WHEEL[eq.k].title))}</p></div>` : ''}
    ${dots}${Y.n >= 13 ? `<p class="ht p14">${T('Your year book is ready: thirteen Moons of your journey, with images.')}</p><button class="btn" data-act="yearSave">Open my year book</button>` : `<p class="ht small">${esc(T('Moon {0} of 13. After a full year of Moons, your book with images will be ready here.', Y.n || 1))}</p>`}
    ${P_.length ? P_.map((pg, i) => `<details class="remd mpage"${i === 0 && cur && pg.L.k !== cur.k ? ' open' : ''}><summary class="ht ql">${miniMoon(0.001, 18)}<span>${esc(range(pg.L))}${cur && pg.L.k === cur.k ? ` <span class="w4">· ${T('this Moon')}</span>` : ''}</span></summary>${pageBody(pg)}<button class="seg" data-act="pageSave" data-k="${pg.L.k}">Save this page</button></details>`).join('')
      : `<p class="ht p14">${T('Your first page starts now: plant a seed of the week on the Plan tab, and write Moon notes on the Moon tab.')}</p>`}`);
}
const cleanBody = h => h.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/ class="([^"]*)"/g, (_, c) => { const w = c.split(' '), k = ['pnote', 'lettertxt', 'it'].filter(x => w.includes(x)); return w.includes('lab2') ? ' class="lab"' : k.length ? ` class="${k.join(' ')}"` : ''; });
async function shareFile(file, title) {
  if (navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({files: [file], title}); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); return true;
}
/* a self-made picture for each page: the phases of that Moon over a starry sky */
function pageArt(L, i) {
  const W = 480, H = 150, f1 = v => v.toFixed(1), hue = ['#F5D6E7', '#CDBAF7', '#9FB6FF', '#A8F0E0'][i % 4];
  let st = ''; for (let j = 0; j < 26; j++) { const x = (j * 97 + i * 53) % W, y = (j * 61 + i * 29) % H, r = (j % 3) * .5 + .6; st += `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF" opacity="${.35 + (j % 4) * .15}"/>`; }
  let m = ''; for (let j = 0; j < 7; j++) { const p = (j + 1) / 8, x = 60 + j * 60, r = j === 3 ? 22 : 14; m += `<circle cx="${x}" cy="75" r="${r}" fill="#1E2E5F" stroke="${hue}" stroke-width=".8"/><path d="${litPath(p, r, x, 75)}" fill="#FFF8EE"/>`; }
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(range(L))}" style="border-radius:18px;display:block;margin:14px 0"><defs><linearGradient id="yb${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2F3D7A"/><stop offset=".6" stop-color="#1E2E5F"/><stop offset="1" stop-color="${hue}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#yb${i})"/>${st}<path d="M20 120 Q240 ${f1(60 + i * 3)} 460 120" fill="none" stroke="${hue}" stroke-width=".8" stroke-dasharray="2 5" opacity=".8"/>${m}</svg>`;
}
async function yearSave() {
  const pages = moonPages().slice().reverse(); if (!pages.length) return;
  const a = pages[0].L, b = pages[pages.length - 1].L, name = 'miraj-year-book-' + a.k + '.html';
  const cover = `<svg viewBox="0 0 480 220" width="100%" style="border-radius:22px;display:block"><defs><radialGradient id="ybc" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#4A3F8F"/><stop offset="1" stop-color="#0D1533"/></radialGradient></defs><rect width="480" height="220" fill="url(#ybc)"/>${Array.from({length: 13}, (_, i) => { const ang = i / 13 * 2 * Math.PI - Math.PI / 2, x = 240 + 160 * Math.cos(ang), y = 110 + 80 * Math.sin(ang); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="#1E2E5F" stroke="#CDBAF7" stroke-width=".7"/><path d="${litPath((i + 1) / 14, 10, x, y)}" fill="#FFF8EE"/>`; }).join('')}<circle cx="240" cy="110" r="26" fill="#FFF3DC" opacity=".9"/><circle cx="240" cy="110" r="40" fill="#F5D6E7" opacity=".15"/></svg>`;
  const body = pages.map((pg, i) => `<section><div class="k">${esc(T('MOON {0}', i + 1))}</div><h2>${esc(range(pg.L))}</h2>${pageArt(pg.L, i)}${cleanBody(pageBody(pg)) || `<p class="it">${esc(T('A quiet Moon.'))}</p>`}</section>`).join('');
  const doc = `<!DOCTYPE html><html lang="${PT ? 'pt-BR' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(T('Your year book'))}</title>
<style>body{margin:0;padding:32px 18px;font:16px/1.6 Georgia,serif;color:#24306E;background:linear-gradient(180deg,#F3EEF9,#D3D7F2) fixed}main{max-width:560px;margin:0 auto}section,header{padding:28px 24px;margin:0 0 22px;border-radius:24px;background:rgba(255,255,255,.82);box-shadow:0 18px 40px rgba(69,78,147,.2)}h1,h2{font-weight:300;letter-spacing:.08em;text-transform:uppercase;margin:6px 0}h1{font-size:30px}h2{font-size:22px}.lab,.k{font:11px/1.4 sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#6A4FC8;margin-top:18px}.it{font-style:italic;font-size:19px}p{margin:6px 0}.pnote{border-top:1px solid #CDBAF7;padding:10px 0}.lettertxt{white-space:pre-wrap}footer{margin:10px 0 30px;font:12px sans-serif;color:#5A5B9F;text-align:center}@media print{section,header{break-inside:avoid;box-shadow:none}}</style></head>
<body><main><header><div class="k">MIRAJ · ${esc(up(T('Book of Moons')))}</div><h1>${esc(T('Your year book'))}</h1><p class="it">${esc(fmt(a.from, {day: 'numeric', month: 'long', year: 'numeric'}) + ' – ' + fmt(b.to, {day: 'numeric', month: 'long', year: 'numeric'}))}</p>${cover}</header>${body}<footer>${esc(T('Written with MIRAJ, thirteen Moons of your journey.'))}</footer></main></body></html>`;
  await shareFile(new File([doc], name, {type: 'text/html'}), T('Your year book'));
}
async function pageSave(k) {
  const L = luna(pd(k)); if (!L) return;
  const pg = moonPage(L), name = 'miraj-moon-' + k + '.html';
  const body = cleanBody(pageBody(pg));
  const doc = `<!DOCTYPE html><html lang="${PT ? 'pt-BR' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(T('Book of Moons'))} · ${esc(range(L))}</title>
<style>body{margin:0;padding:40px 24px;font:16px/1.6 Georgia,serif;color:#24306E;background:linear-gradient(180deg,#F3EEF9,#D3D7F2) fixed}main{max-width:560px;margin:0 auto;padding:32px 28px;border-radius:24px;background:rgba(255,255,255,.8);box-shadow:0 18px 40px rgba(69,78,147,.2)}h1{font-weight:300;letter-spacing:.08em;text-transform:uppercase;font-size:28px;margin:0 0 4px}.lab,.k{font:11px/1.4 sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#6A4FC8;margin-top:22px}.it{font-style:italic;font-size:20px}p{margin:6px 0}.pnote{border-top:1px solid #CDBAF7;padding:10px 0}.lettertxt{white-space:pre-wrap}footer{margin-top:28px;font:12px sans-serif;color:#5A5B9F;text-align:center}</style></head>
<body><main><div class="k">MIRAJ · ${esc(up(T('Book of Moons')))}</div><h1>${esc(range(L))}</h1>${body}<footer>${esc(T('Written with MIRAJ, from one New Moon to the next.'))}</footer></main></body></html>`;
  const file = new File([doc], name, {type: 'text/html'});
  let done = false;
  if (navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({files: [file], title: T('Book of Moons')}); done = true; } catch (e) { if (e.name === 'AbortError') return; } }
  if (!done) { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); }
}

/* Breathe with the Moon: a pace and a soft tone for each part of the month */
const bGroup = i => i === 0 || i === 7 ? 'n' : i <= 3 ? 'w' : i === 4 ? 'f' : 'l';
function breathCard() {
  const B = MJ.BREATH[bGroup(mphase(now).idx)], pat = B.steps.map(x => x[1]).join(' · ');
  return card(`<div class="row1"><span class="brMini" aria-hidden="true"></span><div class="grow">${lab('BREATHE WITH THE MOON · 1 MIN')}<div class="ht ttl h3">${esc(B.name)}</div></div></div>
    <p class="ht p14">${esc(B.why)}</p><p class="ht small">${esc(T('Pace {0} seconds, with the sound of Tibetan bowls if you like: turn it off or on while you breathe.', pat))}</p>
    <button class="btn" data-act="breathe">Begin</button>`);
}
function veil(html, cls) { $('#veilIn').innerHTML = html; const v = $('#veil'); v.className = cls || ''; v.hidden = false; const b = v.querySelector('button'); if (b) b.focus({preventScroll: true}); }
function veilClose() { breathStop(); $('#veil').hidden = true; $('#veilIn').innerHTML = ''; }
let br = null;
function breathStart() {
  breathStop();
  const B = MJ.BREATH[bGroup(mphase(now).idx)];
  veil(`<div class="ht lab">${T('BREATHE WITH THE MOON')}</div><h2 class="ht ttl h2">${esc(B.name)}</h2><div class="brStage"><div class="brOrb" id="brOrb"></div></div>
    <p class="ht it brTxt" id="brTxt" aria-live="polite"></p><p class="ht small" id="brLeft"></p>
    <div class="g2 brBtns"><button class="seg" data-act="breathSound" aria-pressed="${!!S.sound}">${S.sound ? T('Sound on') : T('Sound off')}</button><button class="seg" data-act="veilClose">${T('Close')}</button></div>`, 'breath');
  br = {B, i: 0, end: Date.now() + 60000, t: null, iv: null, ac: null, out: null};
  if (S.sound) breathSound(true);
  br.iv = setInterval(() => { if (!br) return; const s = Math.max(0, Math.ceil((br.end - Date.now()) / 1000)), el = $('#brLeft'); if (el) el.textContent = s ? T('{0} left', Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')) : ''; }, 500);
  breathStep();
}
function breathStep() {
  if (!br) return;
  const n = br.B.steps.length;
  if (Date.now() >= br.end && br.i % n === 0) {
    const o = $('#brOrb'); if (o) { o.style.transition = 'transform 3s ease-in-out'; o.style.transform = 'scale(.8)'; }
    $('#brTxt').textContent = T('Well done. Take this calm with you.'); $('#brLeft').textContent = '';
    if (br.ac) { bowl(br.ac.currentTime + .05, br.f * .75, .55); bowl(br.ac.currentTime + 1.6, br.f, .35); }
    clearInterval(br.iv); return;
  }
  const [kind, sec] = br.B.steps[br.i % n]; br.i++;
  const o = $('#brOrb'); if (!o) return;
  o.style.transition = `transform ${sec}s ease-in-out`;
  if (kind !== 'hold') o.style.transform = kind === 'in' ? 'scale(1)' : 'scale(.5)';
  o.classList.toggle('hold', kind === 'hold');
  $('#brTxt').textContent = T(kind === 'in' ? 'Breathe in' : kind === 'out' ? 'Breathe out' : 'Hold');
  if (br.i > 1) breathChime(kind);
  br.t = setTimeout(breathStep, sec * 1000);
}
/* the sound: Tibetan singing bowls, struck as each breath begins */
function bowl(at, f, vol) {
  if (!br || !br.ac) return;
  const ac = br.ac, t = Math.max(at, ac.currentTime);
  // a bowl rings with partials that are not whole multiples, each one beating slowly against its twin
  [[1, 1, 11], [2.71, .42, 7], [5.12, .18, 4.5], [8.33, .07, 2.6]].forEach(([r, g, dec]) => {
    for (const det of [-.6, .6]) {
      const o = ac.createOscillator(), gg = ac.createGain();
      o.type = 'sine'; o.frequency.value = f * r + det * r;
      gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(vol * g / 2, t + .012); gg.gain.exponentialRampToValueAtTime(.0001, t + dec);
      o.connect(gg).connect(br.out); o.start(t); o.stop(t + dec + .1);
    }
  });
}
function breathSound(on) {
  if (!br) return;
  if (on && !br.ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const ac = new AC(), out = ac.createGain(), dl = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain();
    out.gain.value = .9; dl.delayTime.value = .37; fb.gain.value = .28; wet.gain.value = .25;
    out.connect(ac.destination); out.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(ac.destination);
    br.ac = ac; br.out = out; br.f = br.B.hz[0] * .6;
    // iPhone starts sound only once the context runs: wake it here, inside the tap, then ring the first bowl
    const go = () => bowl(ac.currentTime + .05, br.f, .5);
    if (ac.state !== 'running' && ac.resume) ac.resume().then(go, go); else go();
  } else if (!on && br.ac) { br.ac.close().catch(() => {}); br.ac = null; br.out = null; }
}
function breathChime(kind) { if (!br || !br.ac) return; if (kind === 'in') bowl(br.ac.currentTime + .02, br.f, .32); else if (kind === 'out') bowl(br.ac.currentTime + .02, br.f * .75, .26); }
function breathStop() { if (!br) return; clearTimeout(br.t); clearInterval(br.iv); if (br.ac) br.ac.close().catch(() => {}); br = null; }

/* the Journey link, on Today and Insight */
function journeyLink() {
  const L = luna(now), P_ = L && luna(add(L.from, -1)), fresh = L && dn(now) - dn(L.from) <= 3 && P_ && !moonPage(P_).empty;
  return `<a class="glass card rowc wk" href="#journey"><div class="shine" aria-hidden="true"></div><div class="ship">${GALAXY}</div><div><div class="ht ttl h3">Your Journey</div><div class="ht p13">${fresh ? T('A Moon has turned: its page is ready in your Book of Moons. Tap to read it.') : T('The wheel of the year, your two circles, your Book of Moons and Quantum letters.')}</div><div class="ht it wtap tapl">${T('Tap to expand')}</div></div></a>`;
}
function renderJourney() {
  let h = pageHead('INSIGHT · YOUR JOURNEY', 'Your Journey', 'Your Moons, your seasons and your words, gathered over time.') + '<div class="cards">';
  h += wheelCard() + twoCirclesCard() + bookCard();
  { const SL = meta.seals || [], cnt = {}; for (const x of SL) for (const id of x.ids) cnt[id] = (cnt[id] || 0) + 1; const nF = Object.keys(meta.sfound || {}).length;
    h += card(`${SEALDEF}${lab('YOUR SEALS')}<p class="ht p13">${T('Every 28 days, what you lived turns into seals. Surprises found: {0}.', nF)}</p><div class="seals">${MJ.SEALS.map(([id, , , n, d]) => `<div class="sealc${cnt[id] ? ' on' : ''}">${sealSvg(id, 52, !cnt[id])}<div class="ht b13">${esc(n)}${cnt[id] > 1 ? ` ×${cnt[id]}` : ''}</div><div class="ht small">${esc(d)}</div></div>`).join('')}</div>`, 'sealcard'); }
  h += '</div>';
  const keep = $('#letterT') ? $('#letterT').value : null; if (keep != null) ui.letter = keep;
  $('#v-journey').innerHTML = h;
}

/* the tour: a short walk through each part, with a light on what it explains */
let tourI = -1;
function helpOpen() {
  const H = MJ.HELP[view] || MJ.HELP.today;
  veil(`<div class="glow sgl" aria-hidden="true">?</div><div class="ht lab">${T('HOW TO USE THIS PAGE')}</div><h2 class="ht ttl h2">${esc(H[0])}</h2><ul class="ht tl helpl">${H[1].map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="g2"><button class="btn" data-act="tour">${T('Take the tour')}</button><button class="seg" data-act="veilX">${T('Close')}</button></div>`, 'help');
}
function tourOffer() {
  if (meta.tour || !$('#welcome').hidden || !$('#veil').hidden) return;
  veil(`<div class="glow sgl" aria-hidden="true">✧</div><h2 class="ht ttl h2">${T('Welcome to MIRAJ')}</h2><p class="ht p14">${T('Would you like a short tour? It shows each part of the app and how to use it.')}</p>
    <div class="g2"><button class="btn" data-act="tour">${T('Take the tour')}</button><button class="seg" data-act="tourLater">${T('Later')}</button></div>`, 'letter');
}
function tourStart() { veilClose(); meta.tour = 'seen'; save(); tourI = -1; tourGo(1); }
function tourEnd() { tourI = -1; const t = $('#tour'); if (t) t.remove(); location.hash = 'today'; }
function tourGo(dir) {
  const L = MJ.TOUR, n = tourI + dir; if (n < 0) return; if (n >= L.length) { tourEnd(); return; }
  const prev = tourI >= 0 ? L[tourI][0] : null; tourI = n; const [v, sel, title, text] = L[n];
  let t = $('#tour'); if (!t) { t = document.createElement('div'); t.id = 'tour'; t.innerHTML = '<div class="tspot" aria-hidden="true"></div><div class="tcard" role="dialog" aria-modal="true" aria-live="polite"></div>'; document.body.appendChild(t); tourSwipe(t); }
  const c = t.querySelector('.tcard'), sp = t.querySelector('.tspot');
  c.classList.add('fade');
  if (prev !== v) { sp.classList.add('off'); location.hash = v; }
  setTimeout(() => {
    c.innerHTML = `<div class="tdots" aria-label="${esc(T('{0} of {1}', n + 1, L.length))}">${L.map((_, i) => `<i class="${i === n ? 'on' : i < n ? 'done' : ''}"></i>`).join('')}</div><h2 class="ht ttl h3">${esc(title)}</h2><p class="tx">${esc(text)}</p>
      <div class="tbtns"><button class="linkbtn" data-act="tourEnd">${T('Skip')}</button><span class="grow"></span>${n ? `<button class="seg" data-act="tourBack" aria-label="${T('Back')}">‹</button>` : ''}<button class="btn" data-act="tourNext">${T(n === L.length - 1 ? 'Done' : 'Next')}</button></div>`;
    const el = document.querySelector(sel), sc = $('#scroller');
    if (!el || el.hidden || !el.offsetParent && sel !== 'nav') { const m = n + dir; if (m >= 0 && m < L.length) { tourGo(dir); return; } sp.classList.add('off'); c.classList.remove('top', 'fade'); return; }
    if (sel !== 'nav' && el.closest('header, .top')) sc.scrollTo({top: 0, behavior: 'smooth'});
    else if (sel !== 'nav') { const r0 = el.getBoundingClientRect(); sc.scrollTo({top: sc.scrollTop + r0.top + r0.height / 2 - innerHeight * (r0.height > innerHeight * .45 ? .3 : .38), behavior: 'smooth'}); }
    let last = -1, k = 0;
    const wait = () => { const y = sc.scrollTop; if (y !== last && k++ < 40) { last = y; return setTimeout(wait, 60); } place(); };
    const place = () => {
      const r = el.getBoundingClientRect(), pad = 8, h = Math.min(r.height, innerHeight * .5);
      Object.assign(sp.style, {left: Math.max(6, r.left - pad) + 'px', top: r.top - pad + 'px', width: Math.min(innerWidth - 12, r.width + pad * 2) + 'px', height: h + pad * 2 + 'px'});
      sp.classList.remove('off'); c.classList.toggle('top', r.top + h / 2 > innerHeight * .5); c.classList.remove('fade');
      const b = c.querySelector('[data-act=tourNext]'); if (b) b.focus({preventScroll: true});
    };
    setTimeout(wait, prev !== v ? 220 : 60);
  }, 200);
}
function tourSwipe(t) {
  let x0 = null;
  t.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive: true});
  t.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) tourGo(dx < 0 ? 1 : -1); });
}

const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const NOTE_Q = {life: 'Your days, in your words', wants: 'What you want, in your words', ways: 'How you reconnect, in your words'};
const note = k => { const v = me()[k + 'Note'] || ''; return `<div class="wNote"><label for="n-${k}" class="ht ql">${T(NOTE_Q[k])}</label><span class="ht cnt" data-cnt="${k}">${v.length}/50</span></div><input id="n-${k}" class="field" maxlength="50" data-me="${k}Note" autocomplete="off" value="${esc(v)}" placeholder="${T('Optional · up to 50 characters')}">`; };
function aboutForm(pre) {
  const m = me(), chip = (k, v, l, on) => `<button type="button" class="chip${on ? ' on' : ''}" data-act="meTog" data-k="${k}" data-v="${esc(v)}" aria-pressed="${!!on}">${esc(l)}</button>`;
  return `<label for="${pre}Name" class="ht ql">What should MIRAJ call you?</label><input id="${pre}Name" class="field" data-me="name" autocomplete="given-name" value="${esc(m.name || '')}" placeholder="${T('Your name')}">
    <div class="ht ql">What fills most of your days?</div><div class="chips opts col1">${MJ.LIVES.map(([v, l]) => chip('life', v, l, m.life === v)).join('')}</div>${note('life')}
    <div class="ht ql">What do you want more of now? Up to three.</div><div class="chips opts">${MJ.WANTS.map(v => chip('wants', v, wantN(v), (m.wants || []).includes(v))).join('')}</div>${note('wants')}
    <div class="ht ql">How do you like to reconnect?</div><div class="chips opts">${MJ.WAYS.map(v => chip('ways', v, wayN(v), (m.ways || []).includes(v))).join('')}</div>${note('ways')}
    <label for="${pre}Birth" class="ht ql">Birth date</label><input id="${pre}Birth" type="date" class="field" data-me="birth" value="${esc(m.birth || '')}">
    <div class="g2"><div><label for="${pre}Place" class="ht ql">Birth place</label><input id="${pre}Place" class="field" data-me="place" autocomplete="off" value="${esc(m.place || '')}" placeholder="${T('City, country')}"></div><div><label for="${pre}Time" class="ht ql">Birth time</label><input id="${pre}Time" type="time" class="field" data-me="btime" value="${esc(m.btime || '')}"></div></div><div class="plist" data-plist role="group" aria-label="${T('Places found')}"></div><p class="ht small placeok" data-pok role="status">${m.placeGeo && m.placeGeo.name === m.place ? esc(T('✓ Confirmed: {0}', m.place)) : ''}</p>`;
}
/* the birth place: a free place search (Open-Meteo); tap a result to confirm it */
const PL = {t: 0, q: '', res: []};
function placeSearch(el) {
  const box = el.closest('#welcome, #v-settings'), L = box && box.querySelector('[data-plist]'), ok = box && box.querySelector('[data-pok]');
  if (!L) return;
  if (ok) ok.textContent = '';
  const q = el.value.trim(); clearTimeout(PL.t);
  if (q.length < 2) { L.innerHTML = ''; return; }
  PL.t = setTimeout(async () => {
    PL.q = q; L.innerHTML = `<p class="ht small">${T('Searching places…')}</p>`;
    try {
      const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&format=json&language=' + (PT ? 'pt' : 'en') + '&name=' + encodeURIComponent(q.split(',')[0].trim()));
      const j = await r.json(); if (PL.q !== q) return;
      PL.res = (j.results || []).map(x => ({name: [x.name, x.admin1 && x.admin1 !== x.name ? x.admin1 : '', x.country].filter(Boolean).join(', '), lat: +(+x.latitude).toFixed(3), lon: +(+x.longitude).toFixed(3), tz: x.timezone || ''})).filter((p, i, L) => L.findIndex(y => y.name === p.name) === i);
      L.innerHTML = PL.res.length ? `<p class="ht small">${T('Tap your place to confirm it:')}</p><div class="chips opts col1">${PL.res.map((p, i) => `<button type="button" class="chip" data-act="placePick" data-i="${i}">${esc(p.name)}</button>`).join('')}</div>`
        : `<p class="ht small">${T('No place found. Check the spelling, or keep it as you typed it.')}</p>`;
    } catch (e) { if (PL.q === q) L.innerHTML = `<p class="ht small">${T('Could not search places now. Your place is kept as you typed it.')}</p>`; }
  }, 450);
}
function renderSettings() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, o = -new Date().getTimezoneOffset();
  const tzs = 'UTC' + (o >= 0 ? '+' : '−') + Math.floor(Math.abs(o) / 60) + (Math.abs(o) % 60 ? ':' + String(Math.abs(o) % 60).padStart(2, '0') : '');
  const nT = Object.keys(tasks).length, nA = Object.keys(axis).length, nW = Object.keys(weekly).length, nN = Object.keys(notes).length;
  const seg = (act, v, cur, l) => `<button class="seg${cur === v ? ' on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`;
  const loc = S.loc || (P && P.location), st = sunTimes(now), m = me();
  let h = pageHead('SETTINGS', 'Settings', 'Your data stays on this device.') + '<div class="cards">';
  h += card(`${lab('LANGUAGE · IDIOMA')}<div class="g2">${seg('lang', 'en', PT ? 'pt' : 'en', 'EN')}${seg('lang', 'pt', PT ? 'pt' : 'en', 'BR')}</div>`);
  const m0 = h.length;
  // notifications: MIRAJ's own first, the Calendar as an idea
  const ro = remOpts(), rr = remRange(), nRem = buildReminders(rr.from, REM_DAYS).length, titles = routineTitles();
  const tog = (k, l) => `<button class="chip${ro[k] ? ' on' : ''}" data-act="remopt" data-k="${k}" aria-pressed="${!!ro[k]}">${l}</button>`;
  const nInfo = S.ntf && ntfOk() ? T('MIRAJ notifications are on.') : S.ntf ? T('On, waiting for your permission: tap to allow them.') : T('MIRAJ notifications are off.');
  h += foldCard('ntf', 'NOTIFICATIONS', esc(nInfo), `${lab('MIRAJ NOTIFICATIONS', 'h3')}<p class="ht p13">${T('On from the start, for your task reminders and your agenda. On iPhone they arrive when MIRAJ is on the Home Screen (iOS 16.4 or later), even when the app is closed. You can turn them off here.')}</p><p class="ht p13">${T('To ring on time, the titles and times of your reminders for the next days go to the MIRAJ server. Nothing else leaves your phone.')}</p>
    ${ntfOk() ? `<div class="chips"><button class="chip${S.ntf ? ' on' : ''}" data-act="ntfOn" aria-pressed="${!!S.ntf}">${T('Task reminders')}</button>${S.ntf ? `<button class="chip${S.ntfAg ? ' on' : ''}" data-act="ntfAg" aria-pressed="${!!S.ntfAg}">${T('My agenda')}</button>` : ''}</div>` : ''}
    ${S.ntf ? `<div class="ht ql">${T('Every day')}</div>
    <div class="dayrow"><button class="chip${S.daily.m ? ' on' : ''}" data-act="dailyT" data-k="m" aria-pressed="${!!S.daily.m}">✦ ${T('Phrase of the morning')}</button><input class="field dtime" type="time" value="${esc(S.daily.mt)}" data-in="daily" data-k="mt" aria-label="${T('Time of the morning phrase')}"></div>
    <div class="dayrow"><button class="chip${S.daily.e ? ' on' : ''}" data-act="dailyT" data-k="e" aria-pressed="${!!S.daily.e}">☽ ${T('Evening Axis')}</button><input class="field dtime" type="time" value="${esc(S.daily.et)}" data-in="daily" data-k="et" aria-label="${T('Time of the evening Axis reminder')}"></div>
    <p class="ht small">${T('The evening reminder only comes if your Axis check-in is still open.')}</p>` : ''}
    <button class="seg" data-act="ntfOn">${!ntfOk() ? T('Allow notifications') : S.ntf ? T('Turn off notifications') : T('Turn on notifications')}</button><span class="ht small saved" id="ntfMsg" role="status"></span>
    ${divider}${lab('IDEA · ALSO IN YOUR CALENDAR', 'h3')}<p class="ht p13">${T('You can also add your reminders to your iPhone Calendar. Nothing leaves your phone.')}</p>
    <div class="ht ql">Remind me of</div><div class="chips">${tog('routine', 'My routine')}${tog('tasks', 'Task reminders')}${tog('moon', 'Moon phases')}${cyc() ? tog('seasons', 'Body seasons') : ''}${tog('dates', 'Fixed dates')}</div>
    ${ro.routine && titles.length ? `<details class="remd"><summary class="ht ql">${T('Choose routine items ({0} of {1})', titles.length - titles.filter(t => ro.skip.includes(t)).length, titles.length)}</summary><div class="chips">${titles.map(t => `<button class="chip${ro.skip.includes(t) ? '' : ' on'}" data-act="remskip" data-t="${esc(t)}" aria-pressed="${!ro.skip.includes(t)}">${esc(t)}</button>`).join('')}</div></details>` : ''}
    <p class="ht p13">${T(cyc() ? 'Routine items ring at their time. Moon phases, body seasons and fixed dates ring at 08:00 on the day; fixed dates also one week before.' : 'Routine items ring at their time. Moon phases and fixed dates ring at 08:00 on the day; fixed dates also one week before.')}</p>
    <button class="btn" data-act="rem">${esc(T('Add {0} to {1} to Calendar', fmt(rr.from), fmt(rr.to)))}</button>
    <span class="ht small saved" id="remMsg" role="status">${T('About {0} reminders.', nRem)}</span>
    <p class="ht p13">Then: tap Save to Files, open the file in the Files app and tap Add All. Tip: first create a calendar called MIRAJ in the Calendar app and choose it, so you can hide or delete all MIRAJ reminders at once.</p>
    ${meta.remUntil ? `<p class="ht p13">${esc(T('Added until {0}. That evening a reminder asks you to add the next 4 weeks.', fmt(pd(meta.remUntil), {day: 'numeric', month: 'long'})))} <button class="linkbtn" data-act="remreset">Start again from today</button></p>` : ''}`);
  const m1 = h.length;
  // about you: a short line, the full form when opened
  const lifeL = (MJ.LIVES.find(([v]) => v === m.life) || [])[1];
  const aInfo = [m.name, lifeL, (m.wants || []).map(wantN).join(', '), m.place].filter(Boolean).map(esc).join(' · ') || esc(T('Your name, your days and what you want.'));
  const savedAt = meta.meSaved && !ui.meDirty ? T('Saved ✓ {0}', hm(mins(new Date(meta.meSaved)))) : '';
  h += foldCard('about', 'ABOUT YOU', aInfo, `<p class="ht p13">Your answers tune the daily advice, messages and play. They stay on this iPhone.</p>${aboutForm('s')}
    <div class="saverow"><button class="btn" data-act="meSave">${T('Save new data')}</button><span class="ht small savedok" id="meMsg" role="status">${savedAt}</span></div>`);
  if (cyc()) {
    const lastW = S.starts.filter(isDate).sort().pop();
    const cInfo = esc(T('Cycle of {0} days · bleeding {1} days', S.len, S.bleed)) + (lastW ? ' · ' + esc(T('Last Winter: {0}', fmt(pd(lastW), {day: 'numeric', month: 'short'}))) : '');
    h += foldCard('cycle', 'YOUR CYCLE · REFERENCE', cInfo, `<div class="g2"><div><label for="cLen" class="ht ql">Cycle length (days)</label><input id="cLen" class="field" type="number" inputmode="numeric" min="21" max="40" value="${S.len}" data-ch="len"></div><div><label for="cBleed" class="ht ql">Bleeding days</label><input id="cBleed" class="field" type="number" inputmode="numeric" min="2" max="9" value="${S.bleed}" data-ch="bleed"></div></div>
    <div class="ht ql">Winter starts you marked</div>${S.starts.length ? `<div class="chips">${S.starts.slice().sort().reverse().map(x => `<span class="chip">${esc(fmt(pd(x), {day: 'numeric', month: 'short', year: 'numeric'}))}<button class="x" data-act="unstart" data-d="${x}" aria-label="${esc(T('Remove {0}', fmt(pd(x), {day: 'numeric', month: 'long'})))}">×</button></span>`).join('')}</div>` : '<p class="ht p13">None yet.</p>'}
    <p class="ht p13">Add a new one on the Moon tab: Mark Winter start, then tap the day.</p>`);
  }
  h += card(`${lab('HOW YOU USE MIRAJ')}<div class="g2">${seg('mode', 'moon', cyc() ? '' : 'moon', T('Moon and Cosmos'))}${seg('mode', 'cycle', cyc() ? 'cycle' : '', T('Moon and Cycle'))}</div>
    <p class="ht p13">${T(cyc() ? MODE_TXT.cycle : MODE_TXT.moon)}</p>`);
  h += card(`${lab('MOON VIEW')}<p class="ht p13">South of the equator, the Moon’s lit side shows on the opposite side: a waxing Moon is lit on the left.</p><div class="g3">${seg('hemi', 'auto', S.hemi || 'auto', T('Auto'))}${seg('hemi', 'N', S.hemi, T('Northern sky'))}${seg('hemi', 'S', S.hemi, T('Southern sky'))}</div>
    ${S.hemi === 'N' || S.hemi === 'S' ? '' : `<p class="ht p13">${esc(T('Auto follows your place: {0}.', T(southAuto() ? 'Southern sky' : 'Northern sky')))}</p>`}`);
  const rd = +S.rday || 0;
  h += card(`${lab('WEEKLY REVIEW DAY')}<div class="g7">${[0, 1, 2, 3, 4, 5, 6].map(i => `<button class="seg${rd === i ? ' on' : ''}" data-act="rday" data-v="${i}" aria-pressed="${rd === i}" aria-label="${WD[i]}">${WD3(i)}</button>`).join('')}</div>
    <p class="ht p13">The day you review your week and set the agenda of the next. Sunday is suggested: the Day of the Sun, for action and organisation.</p>`);
  const m2 = h.length;
  h += card(`${lab('LOOK')}<div class="g3">${seg('look', 'auto', S.look, 'Auto')}${seg('look', 'day', S.look, 'Day')}${seg('look', 'night', S.look, 'Night')}</div>
    <p class="ht p13">${esc(place() && st ? T('Auto turns MIRAJ dark after sunset (today {0} to {1} in {2}).', hm(mins(st.rise)), hm(mins(st.set)), loc.name || T('your place')) : loc ? T('Auto turns MIRAJ dark after sunset. Your saved place does not match this phone’s time zone, so it uses 06:00 to 18:30 until you update the place.') : T('Auto turns MIRAJ dark after sunset, using 06:00 to 18:30 until you set your place.'))}</p>
    <button class="seg" data-act="geo">Use this iPhone’s location</button><span class="ht small saved" id="geoMsg" role="status"></span>
    ${lab('COLOURS', 'h3')}<div class="g2">${seg('theme', 'crystal', ocean() ? 'ocean' : 'crystal', T('Crystal'))}${seg('theme', 'ocean', ocean() ? 'ocean' : 'crystal', T('Ocean'))}</div><p class="ht p13">${T('Crystal: lilac and pink. Ocean: blues and teal.')}</p>
    ${lab('TIME ZONE', 'h3')}<p class="ht p13">${esc(T('Following this iPhone: {0} ({1}). When you travel, the Moon and your day follow the phone’s clock.', tz, tzs))}</p>`);
  const m3 = h.length;
  h += card(`${lab('YOUR DATA')}<p class="ht p14">${esc(T('On this iPhone: {0} tasks, {1} nights, {2} weeks, {3} Moon notes.', nT, nA, nW, nN))} ${meta.lastBackup ? esc(T('Last backup: {0}.', fmt(new Date(meta.lastBackup), {day: 'numeric', month: 'long', year: 'numeric'}))) : T('No backup saved yet.')}</p>
    <p class="ht p13">Save a backup now and then: if MIRAJ is removed from the Home Screen, its data goes with it. A backup is one small file you can keep in Files or iCloud Drive.</p>
    <div class="g2"><button class="btn" data-act="backup">Save a backup</button><button class="seg" data-act="pick">Restore a backup</button></div><span class="ht small saved" id="dataMsg" role="status"></span>
    <p class="ht p13">${T('To use MIRAJ on your computer too: save a backup here and restore it there (or the other way round). Each device keeps its own copy until you move a backup again.')}</p>`);
  h += card(`${lab('YOUR PROFILE')}<p class="ht p14">${P ? esc(T(P.name ? 'Loaded for {0}. Phrases updated {1}.' : 'Loaded. Phrases updated {1}.', P.name, P.updated && isDate(P.updated) ? fmt(pd(P.updated), {day: 'numeric', month: 'long', year: 'numeric'}) : '–')) : 'Your profile brings your birth chart, routine, places, dates and your phrases of the day. It is a private file: it never goes into the app’s public code.'}</p>
    <p class="ht p13">${P ? 'When you receive a new profile file (new phrases, a new routine), load it here. Your logs stay as they are.' : 'Save the file you received to Files, then tap below and pick it.'}</p>
    <button class="btn" data-act="pick">${P ? 'Load a new profile' : 'Load my profile'}</button>`);
  const cl = cloud();
  const clAt = cl && cl.at ? fmt(new Date(cl.at), {day: 'numeric', month: 'long'}) + ' ' + hm(mins(new Date(cl.at))) : '';
  h += foldCard('cloud', 'CLOUD COPY', esc(cl ? (clAt ? T('On ✓ Last saved {0}.', clAt) : T('On ✓')) : T('Off. Keep a locked copy with a secret phrase.')),
    cl ? `<p class="ht cloudon">☁ ${T('Your cloud copy is on ✓')}</p>${clAt ? `<p class="ht p13">${esc(T('Last saved {0}.', clAt))}</p>` : ''}<p class="ht p13">${T('Your MIRAJ is saved in the cloud, locked with your secret phrase, a few seconds after each change. On a new device, choose Restore from the cloud and type the same phrase.')}</p>
      <div class="g2"><button class="btn" data-act="cloudPut">${T('Save now')}</button><button class="seg" data-act="cloudOff">${T('Turn off')}</button></div><span class="ht small saved" id="cloudMsg" role="status">${esc(ui.cloudMsg || '')}</span>`
    : `<p class="ht p13">${T('Choose a secret phrase. Your data is locked with it on this device before it leaves, so nobody else can read it, not even the people who made MIRAJ. On a new device, type the same phrase to bring everything back.')}</p>
      <p class="ht p13">${T('If you forget the phrase, the copy cannot be opened. Use at least 3 words and keep the phrase somewhere safe.')}</p>
      <input id="cloudP1" class="field secret" data-in="cloud" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="${esc(T('Your secret phrase'))}"><input id="cloudP2" class="field secret" data-in="cloud" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="${esc(T('Type it again'))}">
      <p class="ht small pchk" id="cloudChk" aria-live="polite">${chkHtml('', '')}</p>
      <div class="g2"><button class="btn" data-act="cloudOn">${T('Turn on')}</button><button class="seg" data-act="cloudAsk">${T('Restore from the cloud')}</button></div><span class="ht small saved" id="cloudMsg" role="status">${esc(ui.cloudMsg || '')}</span>`);
  h += card(`${lab('INSTALL ON IPHONE')}<p class="ht p13">${standalone() ? 'MIRAJ is installed on your Home Screen and works offline.' : 'Open this page in Safari, tap ☰ next to the address, then Share, View More and Add to Home Screen. MIRAJ then opens full screen and works offline.'}</p><a class="ht link" href="install.html">${T('See how, step by step, on iPhone and Android')} ›</a><p class="ht small">${T('Version {0}', APP_VERSION)}</p>`);
  h += card(`${lab('SEND A SUGGESTION')}<p class="ht p13">${T('An idea, something that felt confusing, or what you love. It goes straight to the person who creates MIRAJ.')}</p>
    <textarea id="fbT" class="field" rows="3" maxlength="2000" placeholder="${esc(T('I would love MIRAJ to…'))}"></textarea>
    <input id="fbC" class="field" type="text" maxlength="160" autocomplete="email" placeholder="${esc(T('Your email or name, if you want an answer (optional)'))}">
    <button class="btn" data-act="fbSend">${T('Send suggestion')}</button><span class="ht small saved" id="fbMsg" role="status"></span>
    <p class="ht small">${T('Only what you write here is sent. Nothing else from your MIRAJ goes with it.')}</p>`);
  // three blocks, each opens with a tap: you, look and notifications, your data
  const ntfH = h.slice(m0, m1), youH = h.slice(m1, m2), lookH = h.slice(m2, m3), dataH = h.slice(m3);
  const grp = (k, t, info, inner) => `<details class="sgrp" data-fold="${k}"${ui.fold[k] ? ' open' : ''}><summary class="sgrph"><span class="grow"><span class="ht ttl sgt">${esc(T(t))}</span><span class="ht small">${esc(T(info))}</span></span><span class="ht chev" aria-hidden="true">›</span></summary><div class="sgrpb">${inner}</div></details>`;
  h = h.slice(0, m0) + grp('gYou', 'YOU', cyc() ? 'About you, your cycle, how you use MIRAJ, Moon view, review day' : 'About you, how you use MIRAJ, Moon view, review day', youH)
    + grp('gLook', 'LOOK AND NOTIFICATIONS', 'Notifications, reminders, day and night, colours', ntfH + lookH)
    + grp('gData', 'YOUR DATA', 'Backup, profile, cloud copy, install, suggestions', dataH);
  h += '</div>';
  $('#v-settings').innerHTML = h;
}

/* ---------- the sky now: a 3D dome you turn, and your chart with today's planets ---------- */
const SKYP = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
const GLY = {Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂', Jupiter: '♃', Saturn: '♄', Asc: 'AC', MC: 'MC'};
const ZGLY = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'].map(g => g + '\uFE0E');
const skyLoc = () => { const l = S.loc || (P && P.location) || me().placeGeo; return l && typeof l.lat === 'number' ? l : {lat: southern() ? -15 : 40, lon: -new Date().getTimezoneOffset() / 4, name: ''}; };
const houseOf = (lon, nt) => { const a = nt && typeof nt.Asc === 'number' ? nt.Asc : nt && nt.Sun; return a == null ? null : mod(Math.floor(norm(lon) / 30) - Math.floor(norm(a) / 30), 12) + 1; };
const dirOf = az => MJ.DIR8[Math.round(norm(az) / 45) % 8];
const SK = {sel: null, yaw: 0, pitch: .38, run: null, pts: null, at: 0};
function skyPoints() {
  const t = A.MakeTime(now), L = skyLoc(), ob = new A.Observer(L.lat, L.lon, 0), v = (alt, az) => { const a = alt * Math.PI / 180, z = az * Math.PI / 180; return [Math.cos(a) * Math.sin(z), Math.sin(a), Math.cos(a) * Math.cos(z)]; };
  const pl = SKYP.map(k => { const e = A.Equator(k, t, ob, true, true), h = A.Horizon(t, ob, e.ra, e.dec, 'normal'); return {k, alt: h.altitude, az: h.azimuth, v: v(h.altitude, h.azimuth), lon: norm(lonOf(k, t))}; });
  const eps = 23.4393 * Math.PI / 180, ecl = [];
  for (let i = 0; i <= 72; i++) { const l = i * 5 * Math.PI / 180, ra = norm(Math.atan2(Math.sin(l) * Math.cos(eps), Math.cos(l)) * 180 / Math.PI) / 15, dec = Math.asin(Math.sin(eps) * Math.sin(l)) * 180 / Math.PI, h = A.Horizon(t, ob, ra, dec, null); ecl.push(v(h.altitude, h.azimuth)); }
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({length: 150}, () => { const y = rnd() * 2 - 1, a = rnd() * 6.283, r = Math.sqrt(1 - y * y); return [r * Math.cos(a), y, r * Math.sin(a), rnd()]; });
  // the 12 zodiac constellations, from their real stars
  const cons = Object.entries(MJ.CONST).map(([k, c]) => { const st = c.s.map(([ra, dec]) => { const h = A.Horizon(t, ob, ra, dec, null); return v(h.altitude, h.azimuth); });
    const m = st.reduce((a, q) => [a[0] + q[0], a[1] + q[1], a[2] + q[2]], [0, 0, 0]), n = Math.hypot(...m) || 1, c0 = m.map(x => x / n);
    return {k, st, l: c.l, c: c0, alt: Math.asin(c0[1]) * 180 / Math.PI}; });
  return {pl, ecl, stars, L, cons};
}
function skyDraw() {
  const cv = $('#skyCv'); if (!cv || !SK.pts) return;
  const dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const R = Math.min(W, H) * .44, cx = W / 2, cy = H / 2, cy_ = Math.cos(SK.yaw), sy = Math.sin(SK.yaw), cp = Math.cos(SK.pitch), sp = Math.sin(SK.pitch);
  const P3 = ([x, y, z]) => { const x1 = x * cy_ - z * sy, z1 = x * sy + z * cy_, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp; return [cx + x1 * R, cy - y2 * R, z2]; };
  const C = c => tint(c), ink = N ? '#F4F1FF' : '#2F3D7A';
  // the sphere and its glow
  const gr = g.createRadialGradient(cx, cy - R * .2, R * .1, cx, cy, R * 1.05);
  gr.addColorStop(0, N ? 'rgba(60,70,150,.55)' : 'rgba(255,255,255,.75)'); gr.addColorStop(1, N ? 'rgba(14,20,54,.15)' : C('rgba(205,186,247,.25)'));
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.strokeStyle = C('rgba(205,186,247,.9)'); g.lineWidth = 1.2; g.stroke();
  const path = (pts, close) => { g.beginPath(); pts.forEach((p, i) => { const [x, y] = P3(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); if (close) g.closePath(); };
  // the ground under the horizon
  const hz = Array.from({length: 73}, (_, i) => { const a = i * 5 * Math.PI / 180; return [Math.sin(a), 0, Math.cos(a)]; });
  path(hz, true); g.fillStyle = N ? 'rgba(10,14,40,.35)' : C('rgba(168,240,224,.22)'); g.fill(); g.strokeStyle = C(N ? 'rgba(168,240,224,.7)' : 'rgba(77,179,169,.8)'); g.lineWidth = 1.3; g.stroke();
  // altitude rings
  g.setLineDash([2, 5]); g.lineWidth = .8; g.strokeStyle = C(N ? 'rgba(205,186,247,.45)' : 'rgba(106,79,200,.3)');
  for (const al of [30, 60]) { const r = Math.cos(al * Math.PI / 180), y = Math.sin(al * Math.PI / 180); path(hz.map(([x, , z]) => [x * r, y, z * r]), true); g.stroke(); }
  // the ecliptic, the planets' road
  g.setLineDash([]); g.strokeStyle = C('rgba(229,139,208,.75)'); g.lineWidth = 1.4; path(SK.pts.ecl); g.stroke();
  // stars
  for (const s of SK.pts.stars) { const [x, y, z] = P3(s); if (z < 0) continue; g.globalAlpha = .25 + s[3] * .6 * (z + .2); g.fillStyle = N ? '#FFFFFF' : '#8F7FE0'; g.beginPath(); g.arc(x, y, .6 + s[3] * 1.1, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  // constellations: lines, stars and names
  SK.chit = [];
  for (const c of SK.pts.cons) {
    const sel = SK.sel === 'c:' + c.k, P_ = c.st.map(P3), [lx, ly, lz] = P3(c.c), mine = c.k === sunSign();
    // your Sun sign's constellation breathes with a soft golden light
    if (mine && lz > -.15) { const pulse = .55 + .45 * Math.sin(performance.now() / 700); g.globalAlpha = (lz < 0 ? .35 : 1) * (.5 + .5 * pulse);
      for (const [x, y] of P_) { const gl = g.createRadialGradient(x, y, 0, x, y, 11); gl.addColorStop(0, 'rgba(255,231,168,.95)'); gl.addColorStop(1, 'rgba(255,231,168,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(255,214,140,.7)'; g.lineWidth = 3; g.beginPath(); for (const [a, b] of c.l) { g.moveTo(P_[a][0], P_[a][1]); g.lineTo(P_[b][0], P_[b][1]); } g.stroke(); g.globalAlpha = 1; }
    const vis = lz > -.15; if (!vis && !sel) continue;
    const fade = lz < 0 ? .35 : 1;
    g.lineWidth = sel ? 1.6 : .9; g.strokeStyle = C(sel ? 'rgba(229,139,208,.95)' : N ? 'rgba(205,186,247,.55)' : 'rgba(106,79,200,.35)'); g.globalAlpha = fade;
    g.beginPath(); for (const [a, b] of c.l) { g.moveTo(P_[a][0], P_[a][1]); g.lineTo(P_[b][0], P_[b][1]); } g.stroke();
    g.fillStyle = sel ? '#FFFFFF' : N ? '#F4F1FF' : '#6A4FC8';
    for (const [x, y] of P_) { if (sel) { const gl = g.createRadialGradient(x, y, 0, x, y, 6); gl.addColorStop(0, 'rgba(255,255,255,.95)'); gl.addColorStop(1, 'rgba(229,139,208,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; }
      g.beginPath(); g.arc(x, y, sel ? 2 : 1.4, 0, 7); g.fill(); }
    g.font = `${sel ? 600 : 500} 10px Jost, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C(sel ? '#E58BD0' : N ? 'rgba(244,241,255,.8)' : 'rgba(69,78,147,.75)');
    g.fillText(ZGLY[MJ.SIGNS.indexOf(c.k)] + ' ' + up(sgn(c.k)), lx, ly - 12);
    if (mine) { g.font = '500 9px Jost, sans-serif'; g.fillStyle = C(N ? '#FFE7A8' : '#B07A2A'); g.fillText('✦ ' + up(T('Your constellation')), lx, ly + 2); }
    g.globalAlpha = 1; if (lz > -.15) SK.chit.push(['c:' + c.k, lx, ly - 6]);
  }
  // cardinal points
  g.font = '600 12px Jost, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]].forEach((p, i) => { const [x, y, z] = P3(p.map(v => v * 1.08)); g.globalAlpha = z < 0 ? .35 : 1; g.fillStyle = ink; g.fillText(MJ.CARD4[i], x, y); });
  // planets, far ones first
  const L = SK.pts.pl.map(p => ({p, s: P3(p.v)})).sort((a, b) => a.s[2] - b.s[2]); SK.hit = [];
  for (const {p, s: [x, y, z]} of L) {
    const sel = SK.sel === p.k, below = p.alt < 0, rr = (p.k === 'Sun' || p.k === 'Moon' ? 11 : 8) * (1 + z * .18);
    g.globalAlpha = (z < 0 ? .45 : 1) * (below ? .55 : 1);
    const gl = g.createRadialGradient(x, y, 0, x, y, rr * 2.6); gl.addColorStop(0, p.k === 'Sun' ? 'rgba(255,231,168,.95)' : C('rgba(229,139,208,.7)')); gl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(x, y, rr * 2.6, 0, 7); g.fill();
    g.fillStyle = p.k === 'Sun' ? '#FFE7A8' : '#FFFFFF'; g.strokeStyle = C(sel ? '#E58BD0' : '#6A4FC8'); g.lineWidth = sel ? 2.4 : 1.2; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); g.stroke();
    g.fillStyle = C('#6A4FC8'); g.font = `${Math.round(rr * 1.25)}px "Segoe UI Symbol", serif`; g.fillText(GLY[p.k], x, y + .5);
    if (sel || z > .2) { g.font = '500 11px Jost, sans-serif'; g.fillStyle = ink; g.fillText(pln(p.k), x, y + rr + 11); }
    SK.hit.push([p.k, x, y]);
  }
  g.globalAlpha = 1;
}
function skyLoop() {
  if (view !== 'sky' || !$('#skyCv')) { SK.run = null; return; }
  if (!SK.drag && !SK.still) SK.yaw += .0016;
  skyDraw(); SK.run = requestAnimationFrame(skyLoop);
}
function skyPanel() {
  const k = SK.sel, nt = natal();
  if (!k) return `<p class="ht p13">${T('Tap a planet in the sky or in your chart.')}</p>`;
  if (k.startsWith('c:')) { const q = k.slice(2), c = MJ.CONST[q], p = SK.pts.cons.find(x => x.k === q);
    return `<div class="row1"><span class="glow sg" aria-hidden="true">${ZGLY[MJ.SIGNS.indexOf(q)]}</span><h3 class="ht ttl h3">${esc(T('The constellation of {0}', sgn(q)))}</h3></div>${q === sunSign() ? `<p class="ht p13 myc">✦ ${esc(T('Your Sun sign: the Sun was here when you were born.'))}</p>` : ''}
    <p class="ht small">${esc(p.alt >= 0 ? T('Now {0}° above the horizon.', Math.round(p.alt)) : T('Now below the horizon.'))}</p>
    <div class="ht lab2">${T('MEANING')}</div><p class="ht p14">${esc(c.mean)}</p><div class="ht lab2">${T('MYTH')}</div><p class="ht it msg">${esc(c.myth)}</p>`; }
  if (k.startsWith('n:')) { const q = k.slice(2), l = nt[q], Np = MJ.NP[q]; return `<div class="row1"><span class="glow sg" aria-hidden="true">${GLY[q]}</span><h3 class="ht ttl h3">${esc(T('YOUR NATAL {0}', up(SKYP.includes(q) ? pln(q) : Np.name)))}</h3></div><p class="ht p14">${esc(T('In {0}, in your house {1}: {2}.', sgn(signOf(l)), houseOf(l, nt), MJ.HOUSES[houseOf(l, nt) - 1]))}</p><p class="ht p13">${esc(Np.theme)}</p>`; }
  const p = SK.pts.pl.find(x => x.k === k), Tp = MJ.TP[k], hs = nt ? houseOf(p.lon, nt) : null;
  let h = `<div class="row1"><span class="glow sg" aria-hidden="true">${GLY[k]}</span><h3 class="ht ttl h3">${esc(T('{0} in {1}', pln(k), sgn(signOf(p.lon))))}</h3></div>
    <p class="ht small">${esc(p.alt >= 0 ? T('Now {0}° above the horizon, toward the {1}.', Math.round(p.alt), dirOf(p.az)) : T('Now below the horizon, toward the {0}.', dirOf(p.az)))}</p>`;
  if (hs) {
    h += `<p class="ht p14">${esc(T('Today it moves through your house {0}: {1}.', hs, MJ.HOUSES[hs - 1]))} ${esc(`${Tp.the} ${Tp.does} ${MJ.HOUSES[hs - 1]}.`)}</p>`;
    const meet = [];
    for (const q of Object.keys(MJ.NP)) { const l = nt[q]; if (typeof l !== 'number') continue; const d = Math.abs(mod(p.lon - l + 180, 360) - 180); for (const a of MJ.ASP) { const o = Math.abs(d - a.a); if (o <= Tp.orb * (a.a === 60 ? .8 : 1) * 1.6) meet.push({q, a, o, hard: !!a.hard || (a.a === 0 && (k === 'Mars' || k === 'Saturn'))}); } }
    meet.sort((a, b) => a.o - b.o);
    h += `<div class="ht lab2">${T('MEETS YOUR CHART')}</div>` + (meet.length ? meet.slice(0, 3).map(m => `<p class="ht p14"><b>${esc(T_('{0} {1} your {2}', pln(k), m.a.w, MJ.NP[m.q].short || MJ.NP[m.q].name))}.</b> ${esc(T_('{0} in {1} {2} your natal {3} in {4}. Today it {5} {6}: {7}', Tp.the, sgn(signOf(p.lon)), m.a.verb, MJ.NP[m.q].name, sgn(signOf(nt[m.q])), Tp.does, MJ.NP[m.q].theme, m.a.tail))}</p>`).join('') : `<p class="ht p14">${T('No close meeting with your chart today: let it work softly in this part of your life.')}</p>`);
    if (meet.length) h += `<div class="ht lab2">${T('MESSAGE OF THE SKY')}</div><p class="ht it msg">${esc(meet[0].hard ? MJ.NP[meet[0].q].hard : MJ.NP[meet[0].q].flow)}</p>`;
  } else h += `<p class="ht p14">${esc(`${Tp.the} ${Tp.does} …`)}</p><p class="ht p13">${T('Add your birth date in Settings › About you to see your chart.')}</p>`;
  return h;
}
function chartSvg() {
  const nt = natal(); if (!nt) return `<p class="ht p13">${T('Add your birth date in Settings › About you to see your chart.')}</p>`;
  const c = 160, asc = typeof nt.Asc === 'number' ? nt.Asc : Math.floor(norm(nt.Sun) / 30) * 30, f1 = v => v.toFixed(1);
  const at = (lon, r) => { const a = (180 + (norm(lon) - asc)) * Math.PI / 180; return [c + r * Math.cos(a), c - r * Math.sin(a)]; };
  let s = `<svg class="chart" viewBox="0 0 320 320" role="img" aria-label="${esc(T('YOUR CHART × TODAY’S SKY'))}"><circle cx="${c}" cy="${c}" r="150" fill="none" stroke="url(#mjHolo)" stroke-width="1.4"/><circle cx="${c}" cy="${c}" r="126" fill="none" stroke="#CDBAF7" stroke-width=".8"/><circle cx="${c}" cy="${c}" r="58" fill="url(#mjGlow)" opacity=".7"/>`;
  for (let i = 0; i < 12; i++) {
    const [x1, y1] = at(i * 30, 126), [x2, y2] = at(i * 30, 150), [gx, gy] = at(i * 30 + 15, 138);
    s += `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="#CDBAF7" stroke-width=".8"/><text x="${f1(gx)}" y="${f1(gy)}" text-anchor="middle" dominant-baseline="central" class="zg">${ZGLY[i]}</text>`;
    const hs = Math.floor(asc / 30) * 30 + i * 30, [hx, hy] = at(hs + 15, 46), [l1, m1] = at(hs, 58), [l2, m2] = at(hs, 126);
    s += `<line x1="${f1(l1)}" y1="${f1(m1)}" x2="${f1(l2)}" y2="${f1(m2)}" stroke="#CDBAF7" stroke-width=".5" stroke-dasharray="1 3"/><text x="${f1(hx)}" y="${f1(hy)}" text-anchor="middle" dominant-baseline="central" class="hn">${i + 1}</text>`;
  }
  const NK = Object.keys(MJ.NP).filter(q => typeof nt[q] === 'number');
  // where today meets your chart
  for (const p of SK.pts.pl) for (const q of NK) { const d = Math.abs(mod(p.lon - nt[q] + 180, 360) - 180); for (const a of MJ.ASP) if (Math.abs(d - a.a) <= MJ.TP[p.k].orb * (a.a === 60 ? .8 : 1)) { const [x1, y1] = at(p.lon, 104), [x2, y2] = at(nt[q], 74), on = SK.sel === p.k || SK.sel === 'n:' + q; s += `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${a.hard ? '#E58BD0' : '#4DB3A9'}" stroke-width="${on ? 2 : .9}" opacity="${on ? 1 : .55}"/>`; } }
  const spread = (L, r) => { const o = L.map(([k, l]) => ({k, l, d: norm(l)})).sort((a, b) => a.d - b.d); for (let i = 1; i < o.length; i++) if (o[i].d - o[i - 1].d < 12) o[i].d = o[i - 1].d + 12; return o; };
  for (const {k, l, d} of spread(NK.map(q => [q, nt[q]]), 74)) { const [x, y] = at(d, 86), on = SK.sel === 'n:' + k; s += `<g class="cp" data-act="skySel" data-k="n:${k}" role="button" tabindex="0" aria-label="${esc(T('YOUR NATAL {0}', pln(k)))}"><circle cx="${f1(x)}" cy="${f1(y)}" r="20" fill="transparent"/><circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="${on ? '#F3E6FF' : '#FFFFFF'}" stroke="#8F7FE0" stroke-width="${on ? 2 : 1}"/><text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" dominant-baseline="central" class="${k.length > 2 && GLY[k].length > 1 ? 'pgs' : 'pg'}">${GLY[k]}</text></g>`; }
  for (const {k, d} of spread(SK.pts.pl.map(p => [p.k, p.lon]), 104)) { const [x, y] = at(d, 112), on = SK.sel === k; s += `<g class="cp" data-act="skySel" data-k="${k}" role="button" tabindex="0" aria-label="${esc(pln(k))}"><circle cx="${f1(x)}" cy="${f1(y)}" r="20" fill="transparent"/><circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="${on ? '#FBE3F0' : '#FFF6FC'}" stroke="#E58BD0" stroke-width="${on ? 2.2 : 1.2}"/><text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" dominant-baseline="central" class="pg">${GLY[k]}</text></g>`; }
  return s + `<text x="${c}" y="${c - 6}" text-anchor="middle" class="svgt2">${esc(up(T('Today')))} ◦</text><text x="${c}" y="${c + 10}" text-anchor="middle" class="svgt2">${esc(up(T('Natal')))} •</text></svg>
    <p class="ht small">${T(typeof nt.Asc === 'number' ? 'Houses from your Ascendant.' : 'Houses from your Sun sign. Add your birth time and confirm your birth place in Settings › About you for exact houses.')}</p>`;
}
function renderSky() {
  SK.pts = skyPoints(); if (!SK.sel) SK.sel = PLANETS[now.getDay()].key;
  const sun = SK.pts.pl.find(p => p.k === 'Sun'); if (!SK.at) { SK.yaw = -(sun.alt > 0 ? sun.az : SK.pts.pl[1].az) * Math.PI / 180; SK.at = 1; }
  const L = SK.pts.L;
  const back = `<a class="ht link skyback" href="#today">‹ ${T('Back to Today')}</a>`;
  let h = back + pageHead('TODAY · YOUR COSMOS', 'The sky now', 'Turn the sky with your finger. Tap a planet or a constellation.') + '<div class="cards">';
  h += card(`<div class="skywrap"><canvas id="skyCv" role="img" aria-label="${esc(T('The sky from your place, now'))}: ${esc(SK.pts.pl.filter(p => p.alt >= 0).map(p => pln(p.k)).join(', '))}"></canvas></div>
    <div class="chips skych">${SK.pts.pl.map(p => `<button class="chip${SK.sel === p.k ? ' on' : ''}" data-act="skySel" data-k="${p.k}" aria-pressed="${SK.sel === p.k}">${GLY[p.k]} ${esc(pln(p.k))}</button>`).join('')}</div>
    <div class="ht lab2 skyclab">${T('CONSTELLATIONS')}</div><div class="chips skych skycc">${MJ.SIGNS.map((q, i) => `<button class="chip${SK.sel === 'c:' + q ? ' on' : ''}" data-act="skySel" data-k="c:${q}" aria-pressed="${SK.sel === 'c:' + q}" aria-label="${esc(T('The constellation of {0}', sgn(q)))}">${ZGLY[i]}</button>`).join('')}</div>
    <p class="ht small">${esc((w => L.name ? T('Seen from {0}, {1}.', L.name, w) : T('Seen from your place, {0}.', w))(fmt(now, {day: 'numeric', month: 'short'}) + ' · ' + hm(mins(now))))}</p>
    <div class="skypanel" id="skyPanel">${skyPanel()}</div>`);
  h += card(`${lab('YOUR CHART × TODAY’S SKY')}<p class="ht p13">${T('Inside, your birth planets. Around them, today’s planets. Lines show where they meet.')}</p><div id="chartBox">${chartSvg()}</div>`);
  h += '</div>' + back;
  $('#v-sky').innerHTML = h;
  const cv = $('#skyCv'); let px = 0, py = 0, moved = 0;
  cv.onpointerdown = e => { SK.drag = true; px = e.clientX; py = e.clientY; moved = 0; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!SK.drag) return; const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; moved += Math.abs(dx) + Math.abs(dy); SK.yaw += dx * .008; SK.pitch = Math.max(-.2, Math.min(1.35, SK.pitch + dy * .006)); if (SK.still) skyDraw(); };
  cv.onpointerup = e => {
    SK.drag = false; if (moved > 8) return;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const near = L => (L || []).map(([k, hx, hy]) => [k, Math.hypot(hx - x, hy - y)]).sort((a, b) => a[1] - b[1])[0];
    const hit = near(SK.hit), ch = near(SK.chit);
    if (hit && hit[1] < 26) skySelect(hit[0]); else if (ch && ch[1] < 40) skySelect(ch[0]);
  };
  SK.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  skyDraw(); if (!SK.run && !SK.still) SK.run = requestAnimationFrame(skyLoop);
}
function skySelect(k, turn) {
  SK.sel = k;
  if (turn && k.startsWith('c:')) { const c = SK.pts.cons.find(x => x.k === k.slice(2)); if (c) { SK.yaw = Math.atan2(c.c[0], c.c[2]); SK.pitch = Math.max(-.2, Math.min(1.35, Math.atan2(c.c[1], Math.hypot(c.c[0], c.c[2])))); } } $('#skyPanel').innerHTML = skyPanel(); $('#chartBox').innerHTML = chartSvg();
  document.querySelectorAll('.skych .chip').forEach(b => { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  skyDraw();
}
const skyDive = () => `<a class="ht link dive" href="#sky"><span class="divet">${T('Tap to dive into your cosmos')}</span> <span class="divs" aria-hidden="true">✦</span></a>`;
const skyLink = () => `<a class="glass card rowc wk" href="#sky"><div class="shine" aria-hidden="true"></div><div class="glow pg" aria-hidden="true">✦</div><div><div class="ht ttl h3">${T('The sky now')}</div><div class="ht p13">${T('Turn today’s sky in 3D and see your chart with today’s planets.')}</div><div class="ht it wtap tapl">${T('Tap to open')}</div></div></a>`;

const R = {today: renderToday, day: renderDay, axis: renderAxis, weekly: renderWeekly, plan: renderPlan, moon: renderMoon, insight: renderInsight, journey: renderJourney, settings: renderSettings, sky: renderSky};
const NAV = {today: 'today', day: 'today', axis: 'axis', weekly: 'axis', plan: 'plan', moon: 'moon', insight: 'insight', journey: 'insight', sky: 'today'};
function render(v = view) { renderTop(); R[v](); try { surpPlace(v); } catch (e) {} }
function route() {
  const h = location.hash.slice(1), v = R[h] ? h : 'today', changed = v !== view;
  view = v; document.body.dataset.view = v;
  for (const s of document.querySelectorAll('main > section')) s.hidden = s.id !== 'v-' + v;
  for (const a of document.querySelectorAll('nav a')) { if (a.getAttribute('href') === '#' + NAV[v]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  render(v);
  if (changed) $('#scroller').scrollTo(0, 0);
}

/* ---------- toast ---------- */
let toastT;
function toast(txt, btn, fn) {
  $('#toastTxt').textContent = txt; const b = $('#toastBtn'); b.hidden = !btn;
  if (btn) { b.textContent = btn; b.onclick = () => { fn(); $('#toast').hidden = true; }; }
  $('#toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('#toast').hidden = true, btn ? 6000 : 3500);
}
const flash = (id, txt) => { const e = $(id); if (!e) return; e.textContent = txt; setTimeout(() => { if ($(id)) $(id).textContent = ''; }, 2500); };

/* ---------- profile, backup, restore ---------- */
function useProfile(j) {
  const ok = a => Array.isArray(a) && a.every(x => Array.isArray(x) && x.every(y => typeof y === 'string'));
  const p = {name: typeof j.name === 'string' ? j.name : '', updated: isDate(j.updated) ? j.updated : ''};
  if (j.location && typeof j.location.lat === 'number' && typeof j.location.lon === 'number') p.location = {name: String(j.location.name || ''), lat: j.location.lat, lon: j.location.lon};
  if (j.natal && typeof j.natal === 'object') { p.natal = {}; for (const k of Object.keys(MJ.NP)) if (typeof j.natal[k] === 'number') p.natal[k] = norm(j.natal[k]); }
  if (j.phrases && ok(j.phrases.phases) && j.phrases.phases.length === 8) p.phrases = {phases: j.phrases.phases, questions: ok(j.phrases.questions) && j.phrases.questions.length === 7 ? j.phrases.questions : MJ.REFLECT.questions};
  if (j.phrasesPt && ok(j.phrasesPt.phases) && j.phrasesPt.phases.length === 8) p.phrasesPt = {phases: j.phrasesPt.phases, questions: ok(j.phrasesPt.questions) && j.phrasesPt.questions.length === 7 ? j.phrasesPt.questions : MJ.REFLECT.questions};
  if (j.routine && typeof j.routine === 'object') p.routine = {sleep: Array.isArray(j.routine.sleep) ? j.routine.sleep : [], items: Array.isArray(j.routine.items) ? j.routine.items : [], notes: Array.isArray(j.routine.notes) ? j.routine.notes : []};
  if (Array.isArray(j.events)) p.events = j.events.filter(e => e && isDate(e.from) && typeof e.title === 'string');
  if (j.birth && typeof j.birth === 'object') p.birth = j.birth;
  P = p;
  if (!S.mode) S.mode = j.cycle ? 'cycle' : 'moon';
  if (j.cycle && Array.isArray(j.cycle.starts)) {
    const fresh = !S.starts.length;
    S.starts = [...new Set([...S.starts, ...j.cycle.starts.filter(isDate)])].sort();
    if (fresh) { if (+j.cycle.len >= 21 && +j.cycle.len <= 40) S.len = +j.cycle.len; if (+j.cycle.bleed >= 2 && +j.cycle.bleed <= 9) S.bleed = +j.cycle.bleed; }
  }
  save();
}
function useBackup(j) {
  const s = j.S || {}, obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  S.starts = [...new Set([...S.starts, ...(Array.isArray(s.starts) ? s.starts.filter(isDate) : [])])].sort();
  if (+s.len >= 21 && +s.len <= 40) S.len = +s.len; if (+s.bleed >= 2 && +s.bleed <= 9) S.bleed = +s.bleed;
  if (s.hemi === 'N' || s.hemi === 'S' || s.hemi === 'auto') S.hemi = s.hemi; if (s.theme === 'ocean' || s.theme === 'crystal') S.theme = s.theme; if (['auto', 'day', 'night'].includes(s.look)) S.look = s.look; if (s.rem && typeof s.rem === 'object') S.rem = s.rem;
  if (s.mode === 'moon' || s.mode === 'cycle') S.mode = s.mode; if (s.me && typeof s.me === 'object') S.me = s.me; if (+s.rday >= 0 && +s.rday <= 6) S.rday = +s.rday; if (s.lang === 'pt' || s.lang === 'en') S.lang = s.lang; if (typeof s.sound === 'boolean') S.sound = s.sound;
  for (const [k, v] of Object.entries(obj(j.tasks))) if (v && typeof v.title === 'string') tasks[k] = v;
  for (const [k, v] of Object.entries(obj(j.axis))) if (isDate(k) && v) axis[k] = v;
  for (const [k, v] of Object.entries(obj(j.weekly))) if (isDate(k) && v) weekly[k] = v;
  for (const [k, v] of Object.entries(obj(j.notes))) if (isDate(k) && v) notes[k] = v;
  for (const [k, v] of Object.entries(obj(j.dayplan))) if (isDate(k) && Array.isArray(v)) dayplan[k] = v;
  for (const [k, v] of Object.entries(obj(j.joy))) if (isDate(k) && v) joy[k] = v;
  for (const [k, v] of Object.entries(obj(j.seeds))) if (isDate(k) && v && typeof v === 'object') seeds[k] = v;
  if (Array.isArray(j.letters)) for (const l of j.letters) if (l && l.id && isDate(l.o) && typeof l.t === 'string' && !letters.some(x => x.id === l.id)) letters.push(l);
  if (j.ins && isDate(j.ins.start) && !meta.ins) meta.ins = j.ins;
  if (Array.isArray(j.seals) && !(meta.seals || []).length) meta.seals = j.seals;
  if (j.sfound && typeof j.sfound === 'object') meta.sfound = Object.assign({}, j.sfound, meta.sfound || {});
  if (j.P && typeof j.P === 'object') useProfile(Object.assign({cycle: null}, j.P));
  save();
}
/* ---------- notifications, through the iPhone Calendar ----------
   A web app on iPhone cannot ring on its own without a server, so MIRAJ writes the
   reminders into a calendar file. The Calendar rings them on time, even offline. */
const REM_DAYS = 28;
const remOpts = () => Object.assign({routine: true, tasks: true, moon: true, seasons: true, dates: true, skip: []}, S.rem || {});
function taskEvent(id, t) {
  const d = new Date(t.rem), m = d.getHours() * 60 + d.getMinutes();
  return {uid: 't-' + id + '-' + hash(t.rem), start: 'DTSTART:' + icsLocal(d, m), end: 'DTEND:' + icsLocal(d, m + 15), title: t.title, desc: t.goal || T('A task from your MIRAJ plan.'), alarms: ['-PT0M']};
}
async function icsShare(E, name) { await shareFile(new File([toIcs(E)], name, {type: 'text/calendar'}), 'MIRAJ'); }
const icsEsc = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const enc = new TextEncoder();
function icsFold(line) {
  let out = '', cur = '', n = 0;
  for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 74) { out += cur + '\r\n '; cur = ''; n = 1; } cur += ch; n += b; }
  return out + cur;
}
const p2 = n => String(n).padStart(2, '0');
const icsDate = d => d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate());
const icsLocal = (d, m) => { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, m); return icsDate(t) + 'T' + p2(t.getHours()) + p2(t.getMinutes()) + '00'; };
const icsUTC = t => t.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const hash = s => { let h = 5381; for (const c of String(s)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
function remRange() {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const after = isDate(meta.remUntil) ? add(pd(meta.remUntil), 1) : today;
  const from = after > today ? after : today;
  return {from, to: add(from, REM_DAYS - 1)};
}
function routineTitles() {
  const set = new Set();
  for (let i = 0; i < 14; i++) for (const x of agenda(add(now, i))) set.add(x.x);
  return [...set];
}
function buildReminders(from, days) {
  const o = remOpts(), E = [], to = add(from, days - 1);
  if (o.routine) for (let i = 0; i < days; i++) {
    const d = add(from, i), L = agenda(d).filter(x => !o.skip.includes(x.x));
    L.forEach((x, j) => {
      const nx = L[j + 1], dur = Math.max(5, Math.min(60, (nx ? nx.t : x.t + 15) - x.t));
      E.push({uid: 'r-' + icsDate(d) + '-' + x.t + '-' + hash(x.x), start: 'DTSTART:' + icsLocal(d, x.t), end: 'DTEND:' + icsLocal(d, x.t + dur), title: x.x, desc: x.n, alarms: ['-PT0M']});
    });
  }
  if (o.seasons && S.starts.length) for (let i = 0; i < days; i++) {
    const d = add(from, i), c = cday(d), s = season(c);
    if (s && s !== season(cday(add(d, -1)))) {
      const t = c === 1 ? T('Body · Winter begins (period expected)') : T('Body · {0} begins', ssn(s));
      E.push({uid: 's-' + icsDate(d), start: 'DTSTART;VALUE=DATE:' + icsDate(d), end: 'DTEND;VALUE=DATE:' + icsDate(add(d, 1)), title: t, desc: SEA[s].word + '. ' + SEA[s].focus, alarms: ['PT8H']});
    }
  }
  if (o.moon) {
    ensureEv(add(from, -2), add(to, 2));
    for (const e of ev) {
      const d = new Date(e.t.getFullYear(), e.t.getMonth(), e.t.getDate());
      if (d < from || d > to) continue;
      const idx = [0, 2, 4, 6][e.k];
      E.push({uid: 'm-' + icsUTC(e.t), start: 'DTSTART;VALUE=DATE:' + icsDate(d), end: 'DTEND;VALUE=DATE:' + icsDate(add(d, 1)), title: T('{0} in {1}', PHN[idx], sgn(e.s)) + ' · ' + hm(mins(e.t)), desc: PH[idx][0] + '. ' + PH[idx][1], alarms: ['PT8H']});
    }
  }
  if (o.tasks) for (const [id, t] of Object.entries(tasks)) if (t && !t.done && t.rem && !isNaN(new Date(t.rem)) && new Date(t.rem) > now) E.push(taskEvent(id, t));
  if (o.dates) for (const e of (P && P.events) || []) {
    if (!isDate(e.from)) continue;
    const a = pd(e.from), b = isDate(e.to) ? pd(e.to) : a, uid = 'e-' + e.from + '-' + hash(e.title);
    if (dn(b) < dn(now) || dn(a) - dn(now) > 400 || (meta.remEv || []).includes(uid)) continue;
    E.push({uid, start: 'DTSTART;VALUE=DATE:' + icsDate(a), end: 'DTEND;VALUE=DATE:' + icsDate(add(b, 1)), title: e.title, desc: T('Fixed date from your MIRAJ profile.'), alarms: ['-P6DT16H', 'PT8H'], fixed: true});
  }
  E.push({uid: 'x-' + icsDate(to), start: 'DTSTART:' + icsLocal(to, 20 * 60), end: 'DTEND:' + icsLocal(to, 20 * 60 + 10), title: T('MIRAJ · add your next 4 weeks of reminders'), desc: T('Open MIRAJ › Settings › Notifications.'), alarms: ['-PT0M']});
  return E;
}
function toIcs(E) {
  const stamp = icsUTC(new Date()), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MiRaj//Reminders//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:MIRAJ'];
  for (const e of E) {
    L.push('BEGIN:VEVENT', 'UID:' + e.uid + '@miraj', 'DTSTAMP:' + stamp, e.start, e.end, 'SUMMARY:' + icsEsc(e.title));
    if (e.desc) L.push('DESCRIPTION:' + icsEsc(e.desc));
    L.push('TRANSP:TRANSPARENT');
    for (const a of e.alarms) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(e.title), 'TRIGGER:' + a, 'END:VALARM');
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(icsFold).join('\r\n') + '\r\n';
}
async function addReminders() {
  const {from, to} = remRange(), E = buildReminders(from, REM_DAYS);
  const name = 'miraj-reminders-' + ymd(from) + '.ics', file = new File([toIcs(E)], name, {type: 'text/calendar'});
  let done = false;
  if (navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({files: [file], title: 'MIRAJ reminders'}); done = true; } catch (e) { if (e.name === 'AbortError') return; } }
  if (!done) { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); }
  meta.remUntil = ymd(to); meta.remEv = [...new Set([...(meta.remEv || []), ...E.filter(e => e.fixed).map(e => e.uid)])];
  save(); renderSettings(); flash('#remMsg', T('{0} reminders ready for your Calendar.', E.length));
}

/* once a month, a gentle reminder to save a backup */
function backupDue() {
  const has = Object.keys(tasks).length + Object.keys(axis).length + Object.keys(notes).length + Object.keys(weekly).length + Object.keys(seeds).length + letters.length;
  if (!has) return false;
  if (isDate(meta.bkLater) && meta.bkLater > ymd(now)) return false;
  const last = meta.lastBackup ? new Date(meta.lastBackup) : meta.ins && isDate(meta.ins.start) ? pd(meta.ins.start) : null;
  return !last || dn(now) - dn(last) >= 30;
}
function backupCard() {
  if (!backupDue()) return '';
  return card(`${lab('YOUR MONTHLY BACKUP')}<p class="ht p14">${meta.lastBackup ? esc(T('Your last backup was on {0}. Save a new one to keep your notes, seeds and letters safe.', fmt(new Date(meta.lastBackup), {day: 'numeric', month: 'long'}))) : T('Your notes, seeds and letters live only on this iPhone. Save a backup to keep them safe.')}</p>
    <div class="g2"><button class="btn" data-act="backup">Save a backup</button><button class="seg" data-act="bkLater">${T('In a week')}</button></div>`);
}
const backupData = (stamp = new Date()) => ({app: 'MiRaj', kind: 'backup', format: 4, exported: stamp.toISOString(), S, P, tasks, axis, weekly, notes, dayplan, joy, seeds, letters, ins: meta.ins || null, seals: meta.seals || [], sfound: meta.sfound || {}});
async function backup() {
  const stamp = new Date(), data = backupData(stamp);
  const name = 'miraj-backup-' + ymd(stamp) + '.json', file = new File([JSON.stringify(data, null, 1)], name, {type: 'application/json'});
  let done = false;
  if (navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({files: [file], title: 'MIRAJ backup'}); done = true; } catch (e) { if (e.name === 'AbortError') return; } }
  if (!done) { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); }
  meta.lastBackup = stamp.toISOString(); save(); render(); flash('#dataMsg', 'Backup saved.');
}
$('#file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  let j; try { j = JSON.parse(await f.text()); } catch (err) { toast('That file is not a MIRAJ file.'); return; }
  if (!j || (j.app && !/^miraj$/i.test(j.app))) { toast('That file is not a MIRAJ file.'); return; }
  if (j.kind === 'profile') { useProfile(j); toast(P.name ? T('Your profile is loaded, {0}.', P.name) : T('Your profile is loaded.')); }
  else if (j.S || j.settings || j.tasks || j.axis) { useBackup(j); toast('Backup restored.'); }
  else { toast('That file is not a MIRAJ file.'); return; }
  if (S.starts.length || P || S.mode) $('#welcome').hidden = true;
  all();
};

/* ---------- taps and typing ---------- */
const axRec = () => { const k = ymd(axDay()); return axis[k] || (axis[k] = {}); };
const markSet = k => { const w = weekly[ymd(sunday(add(pd(k), -1)))] || (weekly[ymd(sunday(add(pd(k), -1)))] = {habits: {}, rates: {}}); w.agDays = [...new Set([...(w.agDays || []), k])]; };
const wkRec = () => { const k = ymd(sunday(now)); return weekly[k] || (weekly[k] = {habits: {}, rates: {}}); };

/* a small burst of light where a thing was completed */
let lastTap = null;
document.addEventListener('pointerdown', e => { lastTap = [e.clientX, e.clientY]; }, true);
function sparkle(el, big) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let x, y; const r = el && el.isConnected ? el.getBoundingClientRect() : null;
  if (r && r.width) { x = r.left + r.width / 2; y = r.top + r.height / 2; } else if (lastTap) [x, y] = lastTap; else return;
  const box = document.createElement('div'); box.className = 'spark'; box.setAttribute('aria-hidden', 'true'); box.style.left = x + 'px'; box.style.top = y + 'px';
  const C = ['#FFFFFF', '#E58BD0', '#CDBAF7', '#A8F0E0', '#FFE7A8'];
  const N_ = big ? 24 : 12;
  for (let i = 0; i < N_; i++) { const s = document.createElement('i'), a = i / N_ * 2 * Math.PI + Math.random() * .4, d = (big ? 34 : 26) + Math.random() * (big ? 46 : 26);
    s.textContent = i % 3 ? '✦' : '·'; s.style.color = C[i % C.length]; s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(1) + 'px'); s.style.setProperty('--dy', (Math.sin(a) * d).toFixed(1) + 'px'); s.style.animationDelay = (Math.random() * 90) + 'ms'; box.appendChild(s); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 1100);
}

const ACT = {
  skySel: b => skySelect(b.dataset.k, true),
  sky: b => { const i = +b.dataset.i; ui.sky = ui.sky === i ? -1 : i; renderToday(); const el = document.querySelector(`[data-act=sky][data-i="${i}"]`); if (el) el.focus({preventScroll: true}); },
  clar: b => { const a = axRec(); a.clarity = +b.dataset.n; a.saved = new Date().toISOString(); save(); renderAxis(); sparkle($(`[data-act=clar][data-n="${b.dataset.n}"]`)); },
  prac: b => { const k = ymd(now), a = axis[k] || (axis[k] = {}), i = +b.dataset.i; a.prac = (a.prac || [false, false, false]).slice(); a.prac[i] = true; save(); renderPlan(); sparkle(null); toast(T('Practice done.'), T('Undo'), () => { a.prac[i] = false; save(); renderPlan(); }); },
  axSave: () => { const a = axRec(); for (const [f] of MJ.AXQ) { const el = $('#ax-' + f); if (el) a[f] = el.value; } a.saved = a.qsaved = new Date().toISOString(); ui.axEdit = false; if (save()) { ui.fresh = 'ax'; renderAxis(); ui.fresh = null; sparkle($('.svdi')); toast(T('Saved ✓')); } },
  noteSave: () => { const k = ymd(ui.sel), n = notes[k] || (notes[k] = {t: '', f: []}), el = $('#noteT'); if (el) n.t = el.value;
    if (!hasNote(n)) { say('#noteMsg', T('Write a few words or choose a feeling first.')); return; }
    n.saved = n.ok = new Date().toISOString(); save(); ui.noteEdit = false; ui.fresh = 'note'; renderMoon(); ui.fresh = null; sparkle($('.svdi')); },
  noteEdit: () => { ui.noteEdit = true; renderMoon(); const f = $('#noteT'); if (f) f.focus(); },
  tour: () => tourStart(),
  tourNext: () => tourGo(1),
  tourBack: () => tourGo(-1),
  tourEnd: () => tourEnd(),
  help: () => helpOpen(),
  veilX: () => veilClose(),
  fbSend: async () => { const t = ($('#fbT').value || '').trim(), c = ($('#fbC').value || '').trim(); if (t.length < 3) { say('#fbMsg', T('Write a few words first.')); $('#fbT').focus(); return; }
    say('#fbMsg', T('Sending…'));
    try { const r = await fetch(API + '/feedback', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({t, c, v: APP_VERSION, lang: PT ? 'pt' : 'en'})});
      if (r.ok) { $('#fbT').value = ''; $('#fbC').value = ''; say('#fbMsg', T('Thank you ✦ Your suggestion was sent.')); sparkle($('[data-act=fbSend]')); }
      else say('#fbMsg', T(r.status === 429 ? 'Many suggestions in a short time. Try again in an hour.' : 'It could not be sent. Try again later.'));
    } catch (e) { say('#fbMsg', T('No connection. Try again when you are online.')); } },
  fwGo: b => { const f = fwState(); f.done[b.dataset.n] = true; save(); if (b.dataset.go === 'tour') tourStart(); else location.hash = b.dataset.go; },
  fwDone: b => { const f = fwState(), n = b.dataset.n; f.done[n] = !f.done[n]; save(); renderToday(); if (f.done[n]) sparkle(null); },
  fwOff: () => { const f = fwState(); f.off = true; save(); renderToday(); toast(T('Guide hidden.'), T('Undo'), () => { f.off = false; save(); renderToday(); }); },
  cloudGo: () => { ui.fold.gData = true; ui.fold.cloud = true; location.hash = '#settings'; setTimeout(() => { const c = document.querySelector('[data-fold=cloud]'); if (c) c.scrollIntoView({behavior: 'smooth', block: 'start'}); }, 350); },
  cloudLater: () => { meta.cloudLater = ymd(add(now, 14)); save(); renderToday(); },
  moonTap: () => { const pr = predict(); veil(`<div class="glow sgl" aria-hidden="true">☽</div><div class="ht lab">${T('YOUR CYCLE')}</div><h2 class="ht ttl h3">${T('Did your period start?')}</h2>
    <p class="ht p13">${esc(pr ? T('Last start: {0}. Your cycle is about {1} days.', fmt(pr.last, {day: 'numeric', month: 'long'}), pr.len) : T('Mark the first day of your period. MIRAJ then follows your seasons.'))}</p>
    <div class="g2"><button class="btn" data-act="startOn" data-d="0">${T('Yes, today')}</button><button class="seg" data-act="startOn" data-d="1">${T('It started yesterday')}</button></div>
    <button class="linkbtn" data-act="veilClose">${T('Not now')}</button>`, 'vcyc'); },
  startOn: b => { veilClose(); setStart(add(now, -(+b.dataset.d || 0))); setTimeout(() => sparkle($('.herobox')), 60); },
  tourLater: () => { meta.tour = 'later'; save(); veilClose(); },
  axEdit: () => { ui.axEdit = true; renderAxis(); const f = $('#ax-' + MJ.AXQ[0][0]); if (f) f.focus(); },
  habd: b => { const w = wkRec(), x = MJ.HAB[+b.dataset.i], d = b.dataset.d; w.hdays = w.hdays || {}; const L = new Set(w.hdays[x] || []); const on = !L.has(d); on ? L.add(d) : L.delete(d); w.hdays[x] = [...L].sort(); w.habits = w.habits || {}; w.habits[x] = L.size; save(); renderWeekly(); if (on) sparkle(null); },
  habn: b => { const w = wkRec(), x = MJ.HAB[+b.dataset.i], n = +b.dataset.n; w.habits = w.habits || {}; w.habits[x] = w.habits[x] === n ? n - 1 : n; save(); renderWeekly(); },
  agEdit: b => { agOpen(pd(b.dataset.d)); render(); const f = document.querySelector('.agx'); if (f && !f.value) f.focus(); },
  agAdd: () => { ui.ag.rows.push({t: '', x: '', n: ''}); render(); const L = document.querySelectorAll('.agt'); if (L.length) L[L.length - 1].focus(); },
  agDel: b => { ui.ag.rows.splice(+b.dataset.i, 1); render(); },
  agCancel: () => { ui.ag = null; render(); },
  agSave: () => {
    const k = ui.ag.k, rows = ui.ag.rows.filter(r => r.x.trim() && toMin(r.t) != null);
    if (ui.ag.rows.some(r => r.x.trim() && toMin(r.t) == null)) { toast('Give every item a time, or remove it.'); return; }
    const before = dayplan[k];
    dayplan[k] = rows.map(r => ({t: toMin(r.t), x: r.x.trim(), n: r.n || ''})).sort((a, b) => a.t - b.t);
    markSet(k); ui.ag = null; save(); render();
    toast(T('Agenda saved for {0}.', fmt(pd(k), {weekday: 'long', day: 'numeric', month: 'short'}).replace(',', '')), T('Undo'), () => { if (before) dayplan[k] = before; else delete dayplan[k]; save(); render(); });
  },
  agReset: () => { const k = ui.ag.k, before = dayplan[k]; delete dayplan[k]; ui.ag = null; save(); render(); toast(T('Back to your usual routine.'), T('Undo'), () => { dayplan[k] = before; save(); render(); }); },
  agDay: b => { ui.agDay = b.dataset.d; ui.ag = null; renderWeekly(); },
  agCopy: b => { const d = pd(b.dataset.d), from = add(d, -7); agOpen(d); ui.ag.rows = agenda(from).map(x => ({t: hm(x.t), x: x.x, n: x.n || ''})); if (!ui.ag.rows.length) { ui.ag.rows.push({t: '', x: '', n: ''}); toast(T('Nothing planned last {0}.', WD[from.getDay()])); } renderWeekly(); },
  agOk: b => { markSet(b.dataset.d); save(); renderWeekly(); },
  play: b => { const k = ymd(now), j = joy[k] || (joy[k] = {}), i = +b.dataset.i; j.p = (j.p || [false, false, false]).slice(); j.p[i] = !j.p[i]; save(); renderInsight(); if (j.p[i]) sparkle(null); },
  rwPick: b => { const k = ymd(now), j = joy[k] || (joy[k] = {}); if (j.rwp != null || b.classList.contains('lit')) return;
    b.classList.add('lit'); sparkle(b, true);
    setTimeout(() => { j.rwp = +b.dataset.i; const id = j.rwo[j.rwp];
      meta.rwSeen = [...(meta.rwSeen || []).filter(x => x !== id), id].slice(-24); save(); ui.fresh = 'rw'; renderInsight(); ui.fresh = null; sparkle($('.rwi')); }, 650); },
  reward: () => { const k = ymd(now), j = joy[k] || (joy[k] = {}); j.rw = !j.rw; save(); renderInsight(); },
  insNext: () => { const r = insReport(); const got = sealsFor(r); if (got.length) { meta.seals = (meta.seals || []).concat({from: r.from, to: r.to, ids: got}).slice(-40); setTimeout(() => sparkle(null, true), 200); } meta.ins = {start: ymd(now), past: ((meta.ins && meta.ins.past) || []).concat({from: r.from, to: r.to, nights: r.nights, tasks: r.done, play: r.play}).slice(-12)}; save(); render(); $('#scroller').scrollTo(0, 0); toast('A new 28-day cycle begins today.'); },
  hab: b => { const w = wkRec(), x = MJ.HAB[+b.dataset.i]; w.habits = w.habits || {}; w.habits[x] = Math.max(0, Math.min(7, (w.habits[x] || 0) + +b.dataset.x)); save(); renderWeekly(); },
  rate: b => { const w = wkRec(); w.rates = w.rates || {}; w.rates[b.dataset.r] = +b.dataset.n; save(); renderWeekly(); },
  wkSave: () => { const w = wkRec(); for (const f of ['words', 'work', 'lesson']) { const el = $('#wk-' + f); if (el) w[f] = el.value; } w.saved = new Date().toISOString(); if (save()) { renderWeekly(); flash('#wkMsg', 'Saved'); } },
  np: b => { ui.np = b.dataset.v; renderPlan(); }, ne: b => { ui.ne = b.dataset.v; renderPlan(); },
  task: b => { const t = tasks[b.dataset.id]; if (t) { t.done = !t.done; t.doneAt = t.done ? new Date().toISOString() : null;
    if (t.rep && t.done && !t.nextId) { const nd = nextDue(t.rep, t.due ? pd(t.due) : now), id = 't' + Date.now().toString(36); tasks[id] = Object.assign({}, t, {done: false, doneAt: null, due: ymd(dn(nd) > dn(now) ? nd : add(now, 1)), nextId: null, day: null, created: new Date().toISOString()}); delete tasks[id].rem; t.nextId = id; }
    else if (t.rep && !t.done && t.nextId) { if (tasks[t.nextId] && !tasks[t.nextId].done) delete tasks[t.nextId]; t.nextId = null; }
    save(); renderPlan(); if (t.done) sparkle(null); if (t.done) { const nd = Object.values(tasks).filter(x => x && x.done && x.doneAt && ymd(new Date(x.doneAt)) === ymd(new Date())).length, w = ufo(nd && nd % 3 === 0 ? MJ.PAUSES[mod(nd / 3 - 1 + dn(now), MJ.PAUSES.length)] : null); if (joyCount(new Date()) === 3) setTimeout(() => toast('Three things done today: a reward is waiting in Insight.'), w); } } },
  taskCal: b => { const t = tasks[b.dataset.id]; if (t && t.rem) icsShare([taskEvent(b.dataset.id, t)], 'miraj-task.ics'); },
  wsPlant: b => { const el = $('#wsNew'), v = el ? el.value.trim() : ''; if (!v) { toast(T('Write your intention first.')); if (el) el.focus(); return; } const w = weekly[b.dataset.k] || (weekly[b.dataset.k] = {}); w.seed = v; ui.wsEdit = null; save(); renderPlan(); toast(T('Your seed of the week is planted.')); },
  wsEdit: b => { ui.wsEdit = b.dataset.k; renderPlan(); const f = $('#wsNew'); if (f) f.focus(); },
  yearSave: () => yearSave(),
  bkLater: () => { meta.bkLater = ymd(add(now, 7)); save(); render(); },
  ntfOn: () => ntfToggle(),
  cloudOn: () => cloudOn(),
  cloudOff: () => cloudOff(),
  cloudPut: () => cloudPut(true),
  cloudAsk: () => cloudAsk(),
  cloudGet: () => cloudGet(),
  ntfAg: () => { S.ntfAg = !S.ntfAg; save(); renderSettings(); },
  dailyT: b => { S.daily[b.dataset.k] = !S.daily[b.dataset.k]; save(); renderSettings(); },
  del: b => { const id = b.dataset.id, t = tasks[id]; if (!t) return; delete tasks[id]; save(); renderPlan(); toast(T('Task deleted.'), T('Undo'), () => { tasks[id] = t; save(); renderPlan(); }); },
  surp: b => {
    const sp = surpToday(); if (!sp) return; meta.sfound = Object.assign(meta.sfound || {}, {[sp.k]: sp.gift}); save();
    sparkle(b, true); b.remove(); const G = MJ.SURP[sp.gift], nF = Object.keys(meta.sfound).length;
    setTimeout(() => veil(`<div class="glow sgl" aria-hidden="true">✦</div><div class="ht lab">${T('A HIDDEN SURPRISE')}</div><div class="ht lab2">${esc(G[0])}</div><p class="ht it msg">${esc(G[1])}</p><p class="ht small">${esc(T(nF === 1 ? 'You found your first surprise. Three more hide in every Moon.' : 'Surprises found: {0}. Three or four hide in every Moon.', nF))}</p><button class="btn" data-act="veilClose">${T('Thank you')}</button>`, 'letter'), 450);
  },
  nk: b => { ui.nk = ui.nk === b.dataset.v ? '' : b.dataset.v; document.querySelectorAll('[data-act=nk]').forEach(x => { const on = x.dataset.v === ui.nk; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); },
  wkPlan: () => {
    const W = weekPlan(); ui.wk = W;
    const days = Array.from({length: 7}, (_, i) => add(now, i));
    veil(`<div class="glow sgl" aria-hidden="true">✦</div><div class="ht lab">${T('YOUR WEEK BY ENERGY')}</div><h2 class="ht ttl h2">${T('Arrange my week')}</h2>
      <div class="wkl">${days.map((d, i) => { const L = W.filter(([, j]) => j === i).map(([id]) => tasks[id]); const sn = cyc() ? season(cday(d)) : null;
        return `<div class="wkd"><div class="wkh"><b class="ht">${esc(i === 0 ? T('Today') : dShort(d))}</b><span class="ht small">${esc([sn ? ssn(sn) : '', mphase(noon(d)).name].filter(Boolean).join(' · '))}</span></div>${L.length ? L.map(t => `<div class="ht p14 wkt">${esc(t.title)}${KIND[t.k] && kindFits(t.k, d) ? ' <span class="ttag good">✦</span>' : ''}</div>`).join('') : `<div class="ht small wkt0">${T('Free space')}</div>`}</div>`; }).join('')}</div>
      <div class="g2"><button class="btn" data-act="wkUse">${T('Use this plan')}</button><button class="seg" data-act="veilClose">${T('Close')}</button></div>`, 'letter');
  },
  wkUse: () => { for (const [id, i] of ui.wk || []) if (tasks[id]) tasks[id].day = ymd(add(now, i)); save(); veilClose(); renderPlan(); sparkle(null, true); toast(T('Your week is arranged ✦')); },
  clearDone: () => { const gone = Object.entries(tasks).filter(([, t]) => t.done); for (const [id] of gone) delete tasks[id]; save(); renderPlan(); toast(T(gone.length === 1 ? '{0} done task cleared.' : '{0} done tasks cleared.', gone.length), T('Undo'), () => { for (const [id, t] of gone) tasks[id] = t; save(); renderPlan(); }); },
  mprev: () => { ui.mv = new Date(ui.mv.getFullYear(), ui.mv.getMonth() - 1, 1); renderMoon(); },
  mnext: () => { ui.mv = new Date(ui.mv.getFullYear(), ui.mv.getMonth() + 1, 1); renderMoon(); },
  mday: b => {
    const d = pd(b.dataset.d);
    if (ui.mark) {
      const before = S.starts.slice(), k = b.dataset.d;
      const near = S.starts.find(x => Math.abs(dn(pd(x)) - dn(d)) <= 12);
      S.starts = [...new Set(S.starts.filter(x => x !== near).concat(k))].sort();
      ui.mark = false; ui.sel = d; save(); all();
      toast(T('Winter start set: {0}.', fmt(d, {day: 'numeric', month: 'long'})), T('Undo'), () => { S.starts = before; save(); all(); });
    } else { ui.sel = d; ui.noteEdit = false; renderMoon(); }
  },
  mark: () => { ui.mark = !ui.mark; renderMoon(); },
  feel: b => { const k = ymd(ui.sel), n = notes[k] || (notes[k] = {t: '', f: []}), f = b.dataset.f; n.f = (n.f || []).includes(f) ? n.f.filter(x => x !== f) : (n.f || []).concat(f); n.saved = new Date().toISOString(); save(); renderMoon(); },
  mode: b => { S.mode = b.dataset.v; if (S.mode === 'cycle' && !S.starts.length) { save(); location.hash = 'moon'; ui.mark = true; all(); toast('Tap the day your last period began.'); return; } save(); all(); },
  rday: b => { S.rday = +b.dataset.v; ui.agDay = null; save(); renderSettings(); },
  wYou: b => { S.me = Object.assign({}, me(), {gender: b.dataset.v}); S.theme = b.dataset.v === 'm' ? 'ocean' : 'crystal'; save(); masc(); applyTheme(); wRender(); },
  placePick: b => {
    const p = PL.res[+b.dataset.i]; if (!p) return;
    S.me = Object.assign({}, me(), {place: p.name, placeGeo: p}); save(); ui.meDirty = true;
    const box = b.closest('#welcome, #v-settings'), inp = box.querySelector('[data-me=place]');
    if (inp) inp.value = p.name; box.querySelector('[data-plist]').innerHTML = ''; box.querySelector('[data-pok]').textContent = T('✓ Confirmed: {0}', p.name);
    const mm = box.querySelector('#meMsg'); if (mm) mm.textContent = '';
  },
  meSave: () => { S.me = Object.assign({}, me()); meta.meSaved = new Date().toISOString(); ui.meDirty = false; save(); all(); toast(T('Saved ✓')); },
  meTog: b => {
    const k = b.dataset.k, v = b.dataset.v; S.me = Object.assign({}, me());
    if (k === 'life') S.me.life = S.me.life === v ? '' : v;
    else { const L = (S.me[k] || []).slice(), i = L.indexOf(v); if (i >= 0) L.splice(i, 1); else { if (k === 'wants' && L.length >= 3) { toast('Choose up to three.'); return; } L.push(v); } S.me[k] = L; }
    save(); ui.meDirty = true; const mm = $('#meMsg'); if (mm) mm.textContent = ''; const box = b.closest('.chips');
    box.querySelectorAll('[data-act=meTog]').forEach(x => { const on = k === 'life' ? S.me.life === x.dataset.v : S.me[k].includes(x.dataset.v); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  },
  look: b => { S.look = b.dataset.v; save(); applyLook(); render(); },
  hemi: b => { S.hemi = b.dataset.v; save(); render(); },
  theme: b => { S.theme = b.dataset.v; save(); applyTheme(); all(); },
  lang: b => { if (S.lang === b.dataset.v && (b.dataset.v === 'pt') === PT) return; S.lang = b.dataset.v; save(); location.reload(); },
  pick: () => $('#file').click(),
  backup: () => backup(),
  rem: () => addReminders(),
  remopt: b => { const o = remOpts(); o[b.dataset.k] = !o[b.dataset.k]; S.rem = o; save(); renderSettings(); },
  remskip: b => { const o = remOpts(), t = b.dataset.t; o.skip = o.skip.includes(t) ? o.skip.filter(x => x !== t) : o.skip.concat(t); S.rem = o; save(); renderSettings(); const d = document.querySelector('.remd'); if (d) d.open = true; },
  remreset: () => { delete meta.remUntil; meta.remEv = []; save(); renderSettings(); },
  unstart: b => { const k = b.dataset.d, before = S.starts.slice(); S.starts = S.starts.filter(x => x !== k); save(); all(); toast(T('Removed {0}.', fmt(pd(k), {day: 'numeric', month: 'long'})), T('Undo'), () => { S.starts = before; save(); all(); }); },
  geo: () => {
    if (!navigator.geolocation) { flash('#geoMsg', 'Location is not available here.'); return; }
    flash('#geoMsg', 'Finding your place…');
    navigator.geolocation.getCurrentPosition(p => { S.loc = {name: T('this iPhone’s place'), lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2)}; save(); applyLook(); render(); flash('#geoMsg', 'Place updated.'); },
      () => flash('#geoMsg', 'Location was not shared. You can allow it in iPhone Settings.'), {timeout: 15000, maximumAge: 36e5});
  },
  letterWhen: b => { ui.lw = b.dataset.v; document.querySelectorAll('[data-act=letterWhen]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); },
  qOpen: () => { ui.qOpen = true; renderInsight(); const t = $('#letterT'); if (t) { t.closest('section').scrollIntoView({block: 'start', behavior: 'smooth'}); setTimeout(() => t.focus(), 300); } },
  qClose: () => { ui.qOpen = false; renderInsight(); },
  letterSeal: () => {
    const el = $('#letterT'), t = el ? el.value.trim() : ''; if (!t) { toast(T('Write your letter first.')); if (el) el.focus(); return; }
    const w = letterWhen().find(x => x[0] === ui.lw) || letterWhen()[0];
    letters.push({id: 'l' + Date.now().toString(36), w: new Date().toISOString(), o: ymd(w[2]), why: w[0], t});
    ui.letter = ''; save();
    const ch = $(`[data-act=letterWhen][data-v="${w[0]}"]`), sec = el && el.closest('section');
    if (ch) { ch.classList.add('qgo'); sparkle(ch, true); }
    if (sec) sec.classList.add('qsend');
    setTimeout(() => { ui.qOpen = false; ui.fresh = 'qs'; renderInsight(); ui.fresh = null; sparkle($('.qseal')); }, 900);
    toast(T('Sealed until {0}.', fmt(w[2], {day: 'numeric', month: 'long', year: 'numeric'})));
  },
  letterOpen: b => {
    const l = letters.find(x => x.id === b.dataset.id); if (!l) return;
    l.r = new Date().toISOString(); save();
    veil(`<div class="glow sgl" aria-hidden="true">✧</div><div class="ht lab">${T('A LETTER FROM YOU')}</div><p class="ht small">${esc(T('Written {0}', fmt(new Date(l.w), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}).replace(',', '')))}</p><p class="ht it lettertxt big">${esc(l.t)}</p><button class="btn" data-act="veilClose">${T('Keep it in my heart')}</button>`, 'letter');
    render();
  },
  pageSave: b => pageSave(b.dataset.k),
  breathe: () => breathStart(),
  breathSound: b => { S.sound = !S.sound; save(); breathSound(S.sound); b.textContent = S.sound ? T('Sound on') : T('Sound off'); b.setAttribute('aria-pressed', S.sound); },
  veilClose: () => veilClose(),
  wNext: () => wGo(1),
  wBack: () => wGo(-1),
  wMode: b => { W.mode = b.dataset.v; wRender(); },
  begin: () => {
    if (!wOk()) return;
    S.mode = W.mode;
    if (W.mode === 'cycle') { const l = +W.len, bl = +W.bleed; S.starts = [...new Set([...S.starts, W.start])].sort(); S.len = l >= 21 && l <= 40 ? l : 29; S.bleed = bl >= 2 && bl <= 9 ? bl : 5; }
    save(); $('#welcome').hidden = true; location.hash = 'today'; all(); setTimeout(() => { if (!meta.tour && $('#veil').hidden) tourStart(); }, 900);
    // MIRAJ notifications start on: ask once, while the tap still counts
    try { if (S.ntf && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().then(p => { if (p === 'granted') notify('MIRAJ', T('Notifications are on. Your task reminders will arrive here.'), 'plan', 'mj-hello'); }).catch(() => {}); } catch (e) {}
  }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && ACT[b.dataset.act]) { e.preventDefault(); ACT[b.dataset.act](b, e); } });
document.addEventListener('input', e => {
  const el = e.target; if (!el.dataset) return;
  if (el.dataset.in === 'ag' && ui.ag) { const r = ui.ag.rows[+el.dataset.i]; if (r) r[el.dataset.f] = el.value; }
  else if (el.dataset.me) { S.me = Object.assign({}, me(), {[el.dataset.me]: el.value.trim()}); if (el.dataset.me === 'place') { delete S.me.placeGeo; placeSearch(el); } ui.meDirty = true; const mm = $('#meMsg'); if (mm) mm.textContent = ''; save(); const c = el.dataset.me.endsWith('Note') && document.querySelector(`#${el.closest('#welcome') ? 'welcome' : 'v-settings'} [data-cnt="${el.dataset.me.slice(0, -4)}"]`); if (c) c.textContent = el.value.length + '/50'; }
  else if (el.dataset.w) W[el.dataset.w] = el.value;
  else if (el.dataset.in === 'cloud') { const c = $('#cloudChk'); if (c) c.innerHTML = chkHtml($('#cloudP1').value, $('#cloudP2').value); if (ui.cloudMsg) say('#cloudMsg', ''); }
  else if (el.dataset.in === 'ax') { const a = axRec(); a[el.dataset.f] = el.value; save(); }
  else if (el.dataset.in === 'wk') { const w = wkRec(); w[el.dataset.f] = el.value; save(); }
  else if (el.dataset.in === 'seed') { const k = el.dataset.k, r = seeds[k] || (seeds[k] = {}); r[el.dataset.f] = el.value; save(); }
  else if (el.dataset.in === 'daily') { if (/^\d\d:\d\d$/.test(el.value)) { S.daily[el.dataset.k] = el.value; save(); } }
  else if (el.dataset.in === 'letter') ui.letter = el.value;
  else if (el.dataset.in === 'note') { const k = ymd(ui.sel), n = notes[k] || (notes[k] = {t: '', f: []}); n.t = el.value; n.saved = new Date().toISOString(); delete n.ok; save(); const m = $('#noteMsg'); if (m) m.textContent = ''; }
});
document.addEventListener('change', e => {
  const el = e.target, v = +el.value;
  if (el.dataset.ch === 'len') { if (v >= 21 && v <= 40) { S.len = v; save(); all(); } else el.value = S.len; }
  if (el.dataset.ch === 'bleed') { if (v >= 2 && v <= 9) { S.bleed = v; save(); all(); } else el.value = S.bleed; }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'tForm') return; e.preventDefault();
  const title = $('#tTitle').value.trim(); if (!title) { $('#tTitle').focus(); return; }
  const rem = $('#tRem') ? $('#tRem').value : '';
  const rp = $('#tRep') ? $('#tRep').value : '', k = ui.nk || '';
  tasks['t' + Date.now().toString(36)] = Object.assign({title, p: ui.np, e: ui.ne, goal: $('#tGoal').value.trim(), done: false, created: new Date().toISOString()}, rem ? {rem} : {}, k ? {k} : {}, rp ? {rep: rp, due: ymd(now)} : {});
  save(); $('#tTitle').value = ''; $('#tGoal').value = ''; if ($('#tRem')) $('#tRem').value = ''; ui.nk = ''; renderPlan();
  const bd = k && !rp && !rem ? bestDay(k) : null;
  toast(rem ? T('Task added. Reminder {0}.', remTxt(rem)) : bd && dn(bd) > dn(now) ? T('Task added. Its best day: {0}.', dShort(bd)) : bd ? T('Task added. Today is a good day for it ✦') : T('Task added.'));
});
window.addEventListener('hashchange', route);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#tour')) tourEnd(); else if (e.key === 'Escape' && !$('#veil').hidden) veilClose(); });
$('#veil').addEventListener('click', e => { if (e.target.id === 'veil') veilClose(); });
document.addEventListener('toggle', e => { const d = e.target; if (!d || !d.dataset) return; if (d.dataset.wk) ui.wheelOpen = d.open ? d.dataset.wk : ''; if (d.dataset.fold) ui.fold[d.dataset.fold] = d.open; }, true);

/* ---------- time passing ---------- */
function all() { now = new Date(); ensureEv(add(now, -60), add(now, 120)); applyLook(); route(); }
function typing() { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
/* a new version reloads by itself, but never while you are writing, breathing or reading a letter */
let updReady = false;
function updReload() {
  if (!updReady) return;
  if (!document.hidden && (typing() || !$('#veil').hidden)) return;
  try { sessionStorage.setItem('mjUpdated', '1'); } catch (e) {}
  updReady = false; location.reload();
}
/* MIRAJ's own notifications: task reminders and, if chosen, the agenda */
const ntfOk = () => 'Notification' in window && Notification.permission === 'granted';
async function notify(title, body, view, tag) {
  const opt = {body, tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: {view}};
  try { const reg = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration(); if (reg && reg.showNotification) { await reg.showNotification(title, opt); return; } } catch (e) {}
  try { new Notification(title, opt); } catch (e) { toast(title); }
}
async function ntfToggle() {
  if (!('Notification' in window)) { flash('#ntfMsg', T('This browser cannot show notifications. On iPhone, open MIRAJ from the Home Screen (iOS 16.4 or later).')); return; }
  if (S.ntf && ntfOk()) { S.ntf = false; save(); renderSettings(); return; }
  let p = Notification.permission;
  if (p === 'default') { try { p = await Notification.requestPermission(); } catch (e) {} }
  if (p === 'granted') { S.ntf = true; save(); renderSettings(); pushSync(true); notify('MIRAJ', T('Notifications are on. Your task reminders will arrive here.'), 'plan', 'mj-hello'); }
  else flash('#ntfMsg', T('Notifications are blocked. Allow them in iPhone Settings › Notifications › MIRAJ.'));
}
/* daily rhythm: the phrase of the day in the morning, and a gentle call to the Axis at night if it is still open */
function dailyItems(from, days) {
  const D = S.daily || {}, L = [], hm2 = t => { const [h, m] = String(t || '').split(':').map(Number); return isNaN(h) ? null : h * 60 + (m || 0); };
  for (let i = 0; i < days; i++) {
    const d = add(from, i), d0 = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), k = ymd(d);
    const mt = hm2(D.mt), et = hm2(D.et);
    if (D.m && mt != null) L.push({at: d0 + mt * 6e4, t: T('Your phrase for today ✦'), b: reflection(d, mphase(new Date(d0 + 12 * 36e5))).phrase, v: 'today', k: 'dm' + k});
    if (D.e && et != null && !(axis[k] && (axis[k].saved || axis[k].qsaved))) L.push({at: d0 + et * 6e4, t: T('Your evening Axis'), b: T('How clear did you feel today? One minute to close the day.'), v: 'axis', k: 'de' + k});
  }
  return L;
}
function ntfTick() {
  pushSync();
  if (!S.ntf || !ntfOk()) return;
  const t0 = Date.now(), sent = meta.ntf || (meta.ntf = {}), out = [], viaServer = pushOn();
  if (!viaServer) for (const [id, t] of Object.entries(tasks)) if (t && !t.done && t.rem) { const at = new Date(t.rem).getTime(), key = 't' + id + t.rem; if (at <= t0 && t0 - at < 6 * 36e5 && !sent[key]) out.push([key, T('Reminder: {0}', t.title), t.goal || T('A task from your MIRAJ plan.'), 'plan']); }
  if (S.ntfAg && !viaServer) { const d = new Date(), mm = mins(d); for (const x of agenda(d)) { const key = 'a' + ymd(d) + x.t + hash(x.x); if (x.t <= mm && mm - x.t <= 10 && !sent[key]) out.push([key, x.x, x.n || T('From your agenda today.'), 'day']); } }
  if (!viaServer) for (const x of dailyItems(new Date(), 1)) if (x.at <= t0 && t0 - x.at < 2 * 36e5 && !sent[x.k]) out.push([x.k, x.t, x.b, x.v]);
  if (!viaServer) for (const x of ritualItems(new Date(), 1)) if (x.at <= t0 && t0 - x.at < 6 * 36e5 && !sent[x.k]) out.push([x.k, x.t, x.b, x.v]);
  if (backupDue() && !sent['bk' + ymd(new Date())] && new Date().getHours() >= 9) out.push(['bk' + ymd(new Date()), T('Time for your monthly backup'), T('Open MIRAJ › Today to save it.'), 'today']);
  if (!out.length) return;
  for (const [key, title, body, v] of out) { sent[key] = t0; notify(title, body, v, key); }
  for (const k of Object.keys(sent)) if (t0 - sent[k] > 3 * 864e5) delete sent[k];
  save();
}
/* ---------- the MIRAJ server: reminders that arrive with the app closed, and the locked cloud copy ---------- */
const API = 'https://miraj-api.rajdrayang.workers.dev';
const VAPID = 'BA06-lKPmFdRzcx2EOAMeP_7JhEUxfx4EAHVMyfNXtnSrWJUyilaEWuvAlifX-2T5I32A3Mpay1XjL7dJitGp_Q';
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = x => Uint8Array.from(atob(x.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - x.length % 4) % 4)), c => c.charCodeAt(0));
const pushCan = () => 'serviceWorker' in navigator && 'PushManager' in window && ntfOk();
const pushOn = () => !!(meta.push && meta.push.ok && S.ntf && pushCan());
/* what the server should ring: task reminders and, if chosen, the agenda of the next 7 days */
function pushItems() {
  const t0 = Date.now(), L = [];
  for (const [id, t] of Object.entries(tasks)) if (t && !t.done && t.rem) { const at = new Date(t.rem).getTime(); if (at > t0 && at < t0 + 35 * 864e5) L.push({at, t: T('Reminder: {0}', t.title), b: t.goal || T('A task from your MIRAJ plan.'), v: 'plan', k: 't' + id + t.rem}); }
  if (S.ntfAg) for (let i = 0; i < 7; i++) { const d = add(new Date(), i), d0 = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); for (const x of agenda(d)) { const at = d0 + x.t * 6e4; if (at > t0) L.push({at, t: x.x, b: x.n || T('From your agenda today.'), v: 'day', k: 'a' + ymd(d) + x.t + hash(x.x)}); } }
  for (const x of ritualItems(new Date(), 10)) if (x.at > t0 && x.at < t0 + 10 * 864e5) L.push(x);
  for (const x of dailyItems(new Date(), 7)) if (x.at > t0) L.push(x);
  return L.sort((a, b) => a.at - b.at).slice(0, 300);
}
let pushBusy = false;
async function pushSync(force) {
  if (pushBusy || !navigator.onLine) return;
  const p = meta.push || {};
  if (!S.ntf || !pushCan()) { if (p.id && p.ok) { pushBusy = true; try { await fetch(API + '/push/' + p.id, {method: 'DELETE'}); p.ok = false; meta.push = p; save(); } catch (e) {} pushBusy = false; } return; }
  const items = pushItems(), h = hash(JSON.stringify(items) + S.lang);
  if (!force && p.ok && p.h === h && Date.now() - (p.at || 0) < 12 * 36e5) return;
  pushBusy = true;
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: unb64u(VAPID)});
    const id = p.id || b64u(crypto.getRandomValues(new Uint8Array(18)));
    const r = await fetch(API + '/push/' + id, {method: 'PUT', headers: {'content-type': 'application/json'}, body: JSON.stringify({sub: sub.toJSON(), items, lang: S.lang})});
    meta.push = r.ok ? {id, ok: true, h, at: Date.now()} : {id, ok: false};
  } catch (e) { meta.push = Object.assign(p, {ok: false}); }
  pushBusy = false;
  try { localStorage.setItem(KEY, JSON.stringify({S, P, tasks, axis, weekly, notes, meta, dayplan, joy, seeds, letters})); } catch (e) {}
}

const say = (id, txt, tst) => { if (id === '#cloudMsg') ui.cloudMsg = txt; const e = $(id); if (e) e.textContent = txt; if (tst) toast(txt); };
const phraseChk = (a, b) => { const p = phraseNorm(a); return [[p.split(' ').filter(Boolean).length >= 3, '3 words or more'], [p.length >= 16, '16 characters or more'], [!!p && phraseNorm(b) === p, 'the same in both fields']]; };
const chkHtml = (a, b) => phraseChk(a, b).map(([ok, x]) => `<span class="${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${esc(T(x))}</span>`).join('');
/* the cloud copy: locked on this device with the person's secret phrase before it leaves */
var VKEY = 'miraj-cloud';
const cloud = () => { try { return JSON.parse(localStorage.getItem(VKEY) || 'null'); } catch (e) { return null; } };
const phraseNorm = x => String(x || '').normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
async function cloudKeys(phrase) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(phraseNorm(phrase)), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('miraj-cloud-v1'), iterations: 310000}, base, 512));
  return {k: b64u(bits.slice(0, 32)), id: [...bits.slice(32)].map(x => x.toString(16).padStart(2, '0')).join('')};
}
const aesKey = (k, use) => crypto.subtle.importKey('raw', unb64u(k), 'AES-GCM', false, [use]);
var cloudT = 0, cloudBusy = false;
function cloudSoon() { const c = cloud(); if (!c) return; clearTimeout(cloudT); cloudT = setTimeout(() => cloudPut(), 15000); }
async function cloudPut(show) {
  const c = cloud(); if (!c || cloudBusy) return false;
  if (!navigator.onLine) { if (show) say('#cloudMsg', T('You are offline. The copy will be saved when you are back online.')); return false; }
  cloudBusy = true; let ok = false;
  try {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({name: 'AES-GCM', iv}, await aesKey(c.k, 'encrypt'), new TextEncoder().encode(JSON.stringify(backupData())));
    const r = await fetch(API + '/vault/' + c.id, {method: 'PUT', headers: {'content-type': 'application/json'}, body: JSON.stringify({v: 1, iv: b64u(iv), ct: b64u(ct)})});
    ok = r.ok; if (ok) { c.at = new Date().toISOString(); localStorage.setItem(VKEY, JSON.stringify(c)); }
  } catch (e) {}
  cloudBusy = false;
  if (show) { if (ok) { if (view === 'settings') renderSettings(); say('#cloudMsg', T('Saved in the cloud ✓'), 1); } else say('#cloudMsg', T('Could not reach the cloud. Try again in a moment.'), 1); }
  return ok;
}
async function cloudOn() {
  const a = $('#cloudP1'), b = $('#cloudP2'), p = a ? a.value : '';
  const ck = phraseChk(p, b ? b.value : '');
  if (!ck[0][0] || !ck[1][0]) { say('#cloudMsg', T('Choose a phrase of at least 3 words and 16 characters.'), 1); return; }
  if (!ck[2][0]) { say('#cloudMsg', T('The two phrases are not the same.'), 1); return; }
  say('#cloudMsg', T('Locking your copy…'));
  const k = await cloudKeys(p);
  localStorage.setItem(VKEY, JSON.stringify({id: k.id, k: k.k, at: null}));
  if (await cloudPut()) { ui.cloudMsg = ''; renderSettings(); say('#cloudMsg', T('Cloud copy on ✓ Keep your phrase safe: without it the copy cannot be opened.'), 1); }
  else { localStorage.removeItem(VKEY); say('#cloudMsg', T('Could not reach the cloud. Try again in a moment.'), 1); }
}
async function cloudOff() {
  const c = cloud(); if (!c) return;
  if (!confirm(T('Turn off the cloud copy and delete it from the cloud? Your data stays on this device.'))) return;
  try { await fetch(API + '/vault/' + c.id, {method: 'DELETE'}); } catch (e) {}
  localStorage.removeItem(VKEY); ui.cloudMsg = ''; renderSettings(); say('#cloudMsg', T('Cloud copy turned off and deleted.'), 1);
}
function cloudAsk() {
  veil(`<div class="glow sgl" aria-hidden="true">☁</div><div class="ht lab">${T('RESTORE FROM THE CLOUD')}</div><p class="ht p14">${T('Type the secret phrase you chose when you turned on the cloud copy.')}</p>
    <input id="cloudPR" class="field secret" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="${esc(T('Your secret phrase'))}">
    <div class="g2"><button class="btn" data-act="cloudGet">${T('Restore')}</button><button class="seg" data-act="veilX">${T('Close')}</button></div><span class="ht small saved" id="cloudRMsg" role="status"></span>`, 'help');
  const f = $('#cloudPR'); if (f) f.focus();
}
async function cloudGet() {
  const f = $('#cloudPR'), p = f ? f.value : '';
  if (!phraseNorm(p)) { say('#cloudRMsg', T('Type your secret phrase.')); return; }
  if (!navigator.onLine) { say('#cloudRMsg', T('You are offline. Connect to the internet and try again.')); return; }
  say('#cloudRMsg', T('Opening your copy…'));
  let j = null, why = 'Could not reach the cloud. Try again in a moment.';
  try {
    const k = await cloudKeys(p), r = await fetch(API + '/vault/' + k.id);
    if (r.status === 404) why = 'No cloud copy was found for this phrase. Check each word and try again.';
    else if (r.ok) {
      const o = await r.json();
      try { j = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: unb64u(o.iv)}, await aesKey(k.k, 'decrypt'), unb64u(o.ct)))); } catch (e) { why = 'This copy could not be opened with this phrase.'; }
      if (j) localStorage.setItem(VKEY, JSON.stringify({id: k.id, k: k.k, at: o.at || null}));
    }
  } catch (e) {}
  if (!j) { say('#cloudRMsg', T(why)); return; }
  const lang0 = S.lang;
  useBackup(j); save(); veilClose();
  if (S.lang !== lang0) { location.reload(); return; }
  $('#welcome').hidden = true; all(); toast(T('Your MIRAJ is back ✓'));
}
function tick() {
  updReload(); ntfTick();
  const d = new Date();
  if (d.getMinutes() === now.getMinutes() && ymd(d) === ymd(now)) return;
  const newDay = ymd(d) !== ymd(now); now = d;
  if (newDay) { ui.mv = null; ui.sel = null; ui.sky = -1; ui.ag = null; }
  const wasN = N; applyLook();
  if (typing() && !newDay) { renderTop(); return; }
  if (newDay || wasN !== N || ((view === 'today' || view === 'day') && !ui.ag)) render();
}
setInterval(tick, 20000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { updReload(); pushSync(); if (cloud() && cloudT) { clearTimeout(cloudT); cloudT = 0; cloudPut(); } } else tick(); });
document.addEventListener('focusout', () => setTimeout(updReload, 400));
// the iPhone can keep MIRAJ paused for days: redraw the Moon and the serpent as soon as it comes back
window.addEventListener('pageshow', () => tick()); window.addEventListener('focus', () => tick());

/* ---------- first run ---------- */
function starHero() {
  const c = 130, R = 82, r = R / Math.sqrt(3), K = '#FFF7E4';
  const at = (rad, deg) => [c + rad * Math.sin(deg * Math.PI / 180), c - rad * Math.cos(deg * Math.PI / 180)];
  const f = p => p.map(n => n.toFixed(1)).join(' ');
  let faces = '', edges = '', inner = '', outline = '';
  for (let k = 0; k < 6; k++) {
    const T = at(R, k * 60), L = at(r, k * 60 - 30), Rt = at(r, k * 60 + 30);
    faces += `<path d="M${c} ${c} L${f(L)} L${f(T)}Z" fill="${K}" fill-opacity="${k % 2 ? .62 : .9}"/><path d="M${c} ${c} L${f(T)} L${f(Rt)}Z" fill="${K}" fill-opacity="${k % 2 ? .28 : .45}"/>`;
    edges += `M${c} ${c} L${f(T)} `; inner += `M${c} ${c} L${f(Rt)} `;
    outline += `${k ? 'L' : 'M'}${f(T)} L${f(Rt)} `;
  }
  const flare = (len, w, rot) => `<path d="M${c} ${c - len} L${c + w} ${c} L${c} ${c + len} L${c - w} ${c}Z" fill="url(#wsFl)" transform="rotate(${rot} ${c} ${c})"/>`;
  const spark = (x, y, s, d) => `<path class="mj-tw" style="animation-delay:${d}s" d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="${K}"/>`;
  return `<svg class="wStar" viewBox="0 0 260 260" width="230" height="230" role="img" aria-label="Radiant Merkaba star">
<defs><radialGradient id="wsGlow"><stop offset="0" stop-color="${K}" stop-opacity=".9"/><stop offset=".45" stop-color="${K}" stop-opacity=".25"/><stop offset="1" stop-color="${K}" stop-opacity="0"/></radialGradient>
<radialGradient id="wsGlowD"><stop offset="0" stop-color="#FFFFFF" stop-opacity="1"/><stop offset=".3" stop-color="#D9C8FF" stop-opacity=".75"/><stop offset=".65" stop-color="#B49CF0" stop-opacity=".25"/><stop offset="1" stop-color="#B49CF0" stop-opacity="0"/></radialGradient>
<radialGradient id="wsFl"><stop offset="0" stop-color="${K}"/><stop offset="1" stop-color="${K}" stop-opacity="0"/></radialGradient></defs>
<circle class="wsHalo wsHaloD" cx="${c}" cy="${c}" r="118" fill="url(#wsGlowD)"/><circle class="wsHalo" cx="${c}" cy="${c}" r="118" fill="url(#wsGlow)"/>
<g class="wsRays">${flare(126, 2.2, 0)}${flare(126, 2.2, 90)}${flare(92, 1.4, 45)}${flare(92, 1.4, 135)}</g>
<g class="wsBody"><g>${faces}</g>
<g fill="none" stroke="${K}" stroke-linejoin="round"><path d="${outline}Z" stroke-width="1.7"/><path d="${edges}" stroke-width=".9"/><path d="${inner}" stroke-width=".5" opacity=".8"/></g>
</g><circle class="wsCore" cx="${c}" cy="${c}" r="5" fill="#fff"/><circle class="mj-tw" cx="${c}" cy="${c}" r="12" fill="url(#wsFl)"/>
${spark(56, 58, 8, 0)}${spark(206, 74, 5, .9)}${spark(204, 200, 7, 1.6)}${spark(58, 206, 4.5, 2.3)}
</svg>`;
}
const W = {step: 0, mode: 'moon', start: '', len: '29', bleed: '5'};
const wSteps = () => ['intro', 'name', 'you', 'mode'].concat(W.mode === 'cycle' ? ['cycle'] : [], ['birth', 'life', 'wants', 'ways']);
const wChip = (k, v, l, on) => `<button type="button" class="chip${on ? ' on' : ''}" data-act="meTog" data-k="${k}" data-v="${esc(v)}" aria-pressed="${!!on}">${esc(l)}</button>`;
function wRender() {
  const L = wSteps(), st = L[Math.min(W.step, L.length - 1)], m = me(), n = L.length - 1, i = Math.min(W.step, n);
  $('#wMoon').innerHTML = st === 'intro' ? starHero() : '';
  if (st === 'intro') skyStart();
  document.querySelector('#welcome .wLang').hidden = st !== 'intro';
  if (st === 'intro') {
    $('#wStep').innerHTML = `<div class="wIntro"><h1 class="ht ttl">MIRAJ</h1><p class="ht lab">MI · RA · GE</p><p class="ht wWords">Mirror - Radiance - Genesis</p>
      <p class="ht lead"><span>Where light meets reflection,</span><br><span>creation remembers itself.</span></p>
      <p class="ht p14"><span>All in this planet reflects tools for us to tune</span><br><span>into the highest frequencies and experiences,</span><br><span>our true nature.</span></p>
      <p class="ht p14">Align yourself with your inner universe and naturally the universe aligns with you.</p><p class="ht lab wWel">Welcome to MIRAJ</p></div>
      <button class="btn" data-act="wNext">Start fresh</button><button class="seg" data-act="pick">I have a profile or a backup</button><a class="ht link wCloud" href="install.html">${T('How to add MIRAJ to your Home Screen')} ›</a><button class="linkbtn wCloud" data-act="cloudAsk">${T('Restore from the cloud with my secret phrase')}</button>`;
    return;
  }
  const head = `<div class="wSmall">${MERKABA}</div><div class="wProg" aria-label="${T('Step {0} of {1}', i, n)}">${L.slice(1).map((_, k) => `<i class="${k < i ? 'on' : ''}"></i>`).join('')}</div>`;
  const nav = `<div class="wNav"><button class="seg" data-act="wBack">Back</button>${i === n ? '<button class="btn" data-act="begin">Begin</button>' : '<button class="btn" data-act="wNext">Next</button>'}</div>`;
  const q = (t, hint) => `<h2 class="ht wq">${esc(T(t))}</h2>${hint ? `<p class="ht p13 wHint">${esc(T(hint))}</p>` : ''}`;
  let b = '';
  if (st === 'name') b = q('What should MIRAJ call you?') + `<input id="wName" class="field" data-me="name" autocomplete="given-name" value="${esc(m.name || '')}" placeholder="${T('Your name')}">`;
  if (st === 'you') b = q('Which feels like you?', 'This sets the colours of MIRAJ. You can change them any time in Settings.') + `<div class="wOpt">${[['f', 'Feminine', 'Crystal colours: lilac and pink'], ['m', 'Masculine', 'Ocean colours: blues and teal']].map(([v, l, x]) => `<button class="seg${m.gender === v ? ' on' : ''}" data-act="wYou" data-v="${v}" aria-pressed="${m.gender === v}">${T(l)}<small>${T(x)}</small></button>`).join('')}</div>`;
  if (st === 'mode') b = q('How do you want to use MIRAJ?') + `<div class="wOpt">${[['moon', 'Moon and Cosmos', MODE_TXT.moon], ['cycle', 'Moon and Cycle', MODE_TXT.cycle]].map(([v, l, x]) => `<button class="seg${W.mode === v ? ' on' : ''}" data-act="wMode" data-v="${v}" aria-pressed="${W.mode === v}">${T(l)}<small>${T(x)}</small></button>`).join('')}</div>`;
  if (st === 'cycle') b = q('When did your last period start?') + `<input type="date" id="wStart" class="field" data-w="start" max="${ymd(now)}" value="${esc(W.start || ymd(now))}">
    <div class="g2"><div><label for="wLen" class="ht ql">Cycle length</label><input type="number" inputmode="numeric" id="wLen" class="field" data-w="len" value="${esc(W.len)}" min="21" max="40"></div><div><label for="wBleed" class="ht ql">Bleeding days</label><input type="number" inputmode="numeric" id="wBleed" class="field" data-w="bleed" value="${esc(W.bleed)}" min="2" max="9"></div></div>`;
  if (st === 'birth') b = q('When and where were you born?', 'Your birth sky tunes the sky of the day and your messages.') + `<label for="wBirth" class="ht ql">Birth date</label><input id="wBirth" type="date" class="field" data-me="birth" max="${ymd(now)}" value="${esc(m.birth || '')}">
    <label for="wPlace" class="ht ql">Birth place</label><input id="wPlace" class="field" data-me="place" autocomplete="off" value="${esc(m.place || '')}" placeholder="${T('City, country')}"><div class="plist" data-plist role="group" aria-label="${T('Places found')}"></div><p class="ht small placeok" data-pok role="status">${m.placeGeo && m.placeGeo.name === m.place ? esc(T('✓ Confirmed: {0}', m.place)) : ''}</p>
    <label for="wTime" class="ht ql">Birth time (optional, if you know it)</label><input id="wTime" type="time" class="field" data-me="btime" value="${esc(m.btime || '')}">`;
  if (st === 'life') b = q('What fills most of your days?') + `<div class="chips opts col1">${MJ.LIVES.map(([v, l]) => wChip('life', v, l, m.life === v)).join('')}</div>${note('life')}`;
  if (st === 'wants') b = q('What do you want more of now?', 'Choose up to three.') + `<div class="chips opts">${MJ.WANTS.map(v => wChip('wants', v, wantN(v), (m.wants || []).includes(v))).join('')}</div>${note('wants')}`;
  if (st === 'ways') b = q('How do you like to reconnect?') + `<div class="chips opts">${MJ.WAYS.map(v => wChip('ways', v, wayN(v), (m.ways || []).includes(v))).join('')}</div>${note('ways')}${'<p class="ht p13 wHint">' + T('You can change these any time in Settings.') + '</p>'}`;
  $('#wStep').innerHTML = card(head + b) + nav;
}
function wOk() {
  const st = wSteps()[W.step], m = me(), need = (sel, msg) => { toast(T(msg)); const e = sel && $(sel); if (e) e.focus(); return false; };
  if (st === 'name' && !(m.name || '').trim()) return need('#wName', 'Tell MIRAJ your name.');
  if (st === 'cycle' && !isDate(W.start || (W.start = ymd(now)))) return need('#wStart', 'Choose the day your last period started.');
  if (st === 'birth' && !isDate(m.birth)) return need('#wBirth', 'Your birth date is needed for your sky.');
  if (st === 'birth' && !(m.place || '').trim()) return need('#wPlace', 'Your birth place is needed for your sky.');
  if (st === 'you' && !m.gender) return need(null, 'Choose one.');
  if (st === 'life' && !m.life) return need(null, 'Choose one.');
  if (st === 'wants' && !(m.wants || []).length) return need(null, 'Choose at least one.');
  if (st === 'ways' && !(m.ways || []).length) return need(null, 'Choose at least one.');
  return true;
}
function wGo(d) {
  if (d > 0 && W.step > 0 && !wOk()) return;
  W.step = Math.max(0, Math.min(wSteps().length - 1, W.step + d)); wRender(); $('#welcome').scrollTo(0, 0);
  const f = document.querySelector('#wStep input'); if (f && !f.value && W.step) f.focus({preventScroll: true});
}
/* ---------- the living sky behind the first page: 1 stars, 2 orbits, 3 nebula ---------- */
const SKY_KIND = +(new URLSearchParams(location.search).get('sky') || 2);
let skyRun = null;
function skyStart() {
  if (!SKY_KIND || skyRun || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('#wSky'); if (!cv) return;
  const g = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0, H = 0;
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const star = N ? [255, 255, 255] : [120, 100, 210];
  const stars = Array.from({length: SKY_KIND === 1 ? 170 : 90}, () => ({x: rnd(0, 1), y: rnd(0, 1), r: Math.random() < .08 ? rnd(1.3, 2) : rnd(.4, 1.2), ph: rnd(0, 6.3), sp: rnd(.6, 2), z: rnd(.2, 1)}));
  const dust = Array.from({length: 46}, () => ({x: rnd(0, 1), y: rnd(0, 1), r: rnd(.8, 2.2), v: rnd(.006, .02), ph: rnd(0, 6.3), c: ['#FFF3DC', '#CDBAF7', '#A8F0E0', '#F5D6E7'][Math.floor(rnd(0, 4))]}));
  const planets = [[.30, .03, 4.6, '#A8F0E0', 0], [.43, -.02, 6.4, '#F5D6E7', 2], [.57, .014, 8.2, '#CDBAF7', 4], [.74, -.01, 5.2, '#FFE7B8', 1]];
  let shoot = null, nextShoot = 1.5, t0 = performance.now(), last = t0;
  const dot = (x, y, r, col, a, glow) => { g.globalAlpha = a; if (glow) { const gr = g.createRadialGradient(x, y, 0, x, y, r * glow); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * glow, 0, 7); g.fill(); } g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; };
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  function frame(now) {
    if ($('#welcome').hidden || !$('#wSky')) { skyRun = null; return; }
    const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    g.clearRect(0, 0, W, H);
    const box = $('#wMoon').getBoundingClientRect(), cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    if (SKY_KIND === 3) {
      g.globalCompositeOperation = N ? 'lighter' : 'source-over';
      [[.3, .25, '#CDBAF7', 0], [.7, .35, '#A8F0E0', 2], [.5, .7, '#F5D6E7', 4], [.2, .85, '#9FB6FF', 1]].forEach(([x, y, c, o], i) => {
        const X = (x + .12 * Math.sin(t * .11 + o)) * W, Y = (y + .08 * Math.cos(t * .09 + o * 1.3)) * H, R = (.55 + .1 * Math.sin(t * .2 + i)) * Math.max(W, H) * .55;
        const gr = g.createRadialGradient(X, Y, 0, X, Y, R); gr.addColorStop(0, c + (N ? '40' : '66')); gr.addColorStop(1, c + '00');
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
      });
      g.globalCompositeOperation = 'source-over';
    }
    for (const s of stars) {
      if (SKY_KIND === 1) { s.y += dt * .006 * s.z; if (s.y > 1) { s.y = 0; s.x = Math.random(); } }
      const a = (.35 + .65 * (.5 + .5 * Math.sin(t * s.sp + s.ph))) * (SKY_KIND === 1 ? .6 + .4 * s.z : .7);
      dot(s.x * W, s.y * H, s.r, rgba(star, 1), a, s.r > 1.2 ? 4 : 0);
      if (s.r > 1.6) { g.strokeStyle = rgba(star, a * .6); g.lineWidth = .6; g.beginPath(); g.moveTo(s.x * W - 6, s.y * H); g.lineTo(s.x * W + 6, s.y * H); g.moveTo(s.x * W, s.y * H - 6); g.lineTo(s.x * W, s.y * H + 6); g.stroke(); }
    }
    if (SKY_KIND === 1) {
      nextShoot -= dt;
      if (!shoot && nextShoot <= 0) { shoot = {x: rnd(.2, 1.1) * W, y: rnd(-.05, .35) * H, l: 0}; nextShoot = rnd(2.5, 5); }
      if (shoot) {
        shoot.l += dt; const p = shoot.l / .9, x = shoot.x - p * W * .55, y = shoot.y + p * W * .3;
        const gr = g.createLinearGradient(x, y, x + 90, y - 50); gr.addColorStop(0, rgba(star, .95 * (1 - p))); gr.addColorStop(1, rgba(star, 0));
        g.strokeStyle = gr; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 90, y - 50); g.stroke();
        dot(x, y, 1.6, rgba(star, 1), 1 - p, 5);
        if (p >= 1) shoot = null;
      }
    }
    if (SKY_KIND === 2) {
      const base = Math.min(W, 430);
      for (const [rr, sp, pr, col, o] of planets) {
        const rx = base * rr, ry = rx * .32, tilt = -.18;
        g.save(); g.translate(cx, cy); g.rotate(tilt);
        g.strokeStyle = N ? 'rgba(205,186,247,.5)' : 'rgba(120,100,210,.4)'; g.lineWidth = 1; g.setLineDash([1.5, 4]);
        g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.stroke(); g.setLineDash([]);
        const a = o + t * sp * 6.283 * 1.2, x = rx * Math.cos(a), y = ry * Math.sin(a);
        if (!N) dot(x, y, pr + 1.2, 'rgba(120,100,210,.35)', 1, 0);
        dot(x, y, pr, col, 1, 3.4);
        dot(x - pr * .3, y - pr * .3, pr * .35, '#FFFFFF', .9, 0);
        g.restore();
      }
    }
    if (SKY_KIND === 3) for (const d of dust) {
      d.y -= dt * d.v; if (d.y < -.02) { d.y = 1.02; d.x = Math.random(); }
      const a = .25 + .55 * (.5 + .5 * Math.sin(t * 1.4 + d.ph));
      dot((d.x + .01 * Math.sin(t * .6 + d.ph)) * W, d.y * H, d.r, d.c, a, 3);
    }
    skyRun = requestAnimationFrame(frame);
  }
  skyRun = requestAnimationFrame(frame);
}
/* ---------- the quiet sky behind the main pages: twinkling stars, a comet now and then ---------- */
function bgSky() {
  const cv = $('#bgSky'); if (!cv || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('livesky');
  const g = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), rnd = (a, b) => a + Math.random() * (b - a);
  let W = 0, H = 0, comet = null, next = rnd(3, 6), t0 = performance.now(), last = t0, drawn = 0;
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const stars = Array.from({length: 75}, () => ({x: rnd(0, 1), y: rnd(0, 1), r: Math.random() < .1 ? rnd(1.2, 1.7) : rnd(.4, 1), ph: rnd(0, 6.3), sp: rnd(.4, 1.3)}));
  const dot = (x, y, r, c, a, glow) => { g.globalAlpha = a; if (glow) { const gr = g.createRadialGradient(x, y, 0, x, y, r * glow); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * glow, 0, 7); g.fill(); } g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; };
  function frame(now) {
    requestAnimationFrame(frame);
    if (now - drawn < 33) return; drawn = now;   // about 30 frames a second is enough
    const t = (now - t0) / 1000, dt = Math.min(.1, (now - last) / 1000); last = now;
    const night = document.documentElement.classList.contains('night'), col = night ? '255,255,255' : '120,100,210', top = night ? .75 : .32;
    g.clearRect(0, 0, W, H);
    for (const s of stars) dot(s.x * W, s.y * H, s.r, `rgb(${col})`, top * (.25 + .75 * (.5 + .5 * Math.sin(t * s.sp + s.ph))), s.r > 1.1 ? 3.5 : 0);
    next -= dt;
    if (!comet && next <= 0) { comet = {x: rnd(.35, 1.1) * W, y: rnd(-.05, .45) * H, l: 0, d: rnd(1.6, 2.4)}; next = rnd(7, 13); }
    if (comet) {
      comet.l += dt; const p = comet.l / comet.d, x = comet.x - p * W * .6, y = comet.y + p * W * .28, a = Math.sin(Math.PI * Math.min(1, p)) * (night ? .8 : .45);
      const gr = g.createLinearGradient(x, y, x + 110, y - 52); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.strokeStyle = gr; g.lineWidth = 1.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 110, y - 52); g.stroke();
      dot(x, y, 1.4, `rgb(${col})`, a, 4);
      if (p >= 1) comet = null;
    }
  }
  requestAnimationFrame(frame);
}
bgSky();
function welcome() {
  const w = $('#welcome'); w.hidden = false;
  document.querySelectorAll('.wLang .seg').forEach(b => { const on = (b.dataset.v === 'pt') === PT; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  wRender();
}

function trNode(root) {
  if (!PT || !MJ.UI) return;
  const fix = el => { for (const a of ['placeholder', 'aria-label', 'title']) { const v = el.getAttribute && el.getAttribute(a); if (v && MJ.UI[v.trim()]) el.setAttribute(a, MJ.UI[v.trim()]); } };
  if (root.nodeType === 3) { const t = root.data.trim(); if (t && MJ.UI[t]) root.data = root.data.replace(t, MJ.UI[t]); return; }
  if (root.nodeType !== 1) return;
  fix(root); root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(fix);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const t = n.data.trim(); if (t && MJ.UI[t]) n.data = n.data.replace(t, MJ.UI[t]); }
}
if (PT) {
  document.documentElement.lang = 'pt-BR'; trNode(document.body);
  new MutationObserver(L => { for (const m of L) for (const n of m.addedNodes) trNode(n); }).observe(document.body, {childList: true, subtree: true});
}
applyTheme();
now = new Date(); ensureEv(add(now, -60), add(now, 120)); applyLook(); route();
if (!S.starts.length && !P && S.mode !== 'moon') welcome();
try { if (sessionStorage.getItem('mjUpdated')) { sessionStorage.removeItem('mjUpdated'); setTimeout(() => toast(T('MIRAJ is up to date: version {0}.', APP_VERSION)), 600); } } catch (e) {}

/* ---------- offline and updates ---------- */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { updReady = true; updReload(); } });
  navigator.serviceWorker.addEventListener('message', e => { const v = e.data && e.data.go; if (v && R[v]) location.hash = v; });
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
}
window.__mj = {luna, echoOf, wheelYear, wheelNext, letterWhen, moonPages, rhythmOf, insReport, joyCount, routineAgenda, buildReminders, toIcs, remRange, agenda, skyLinks, mphase, cday, season, reflection, practices, isNight, timeline};
})();
