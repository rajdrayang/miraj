/* MIRAJ server: push reminders and the locked cloud copy.
   It holds no personal data in readable form except reminder titles and times,
   which it needs to send a notification at the right moment.
   Cloud copies are encrypted on the phone with the person's secret phrase:
   this server only ever sees a locked package it cannot open.
   Suggestions sent from the app are kept for a year under fb: keys, to be read in the Cloudflare dashboard.
   Secrets (set in Cloudflare, never in this file): VAPID_JWK (the private push key).
   Plain values: VAPID_PUBLIC. Binding: KV (a Workers KV namespace). */

const CORS = {'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,PUT,POST,DELETE,OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400'};
const J = (o, s = 200) => new Response(JSON.stringify(o), {status: s, headers: {'content-type': 'application/json', ...CORS}});
const te = new TextEncoder();
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, {headers: CORS});
    const p = new URL(req.url).pathname;
    if (p === '/') return J({ok: true, app: 'miraj'});
    if (p === '/vapid') return J({key: env.VAPID_PUBLIC});
    let m = p.match(/^\/push\/([A-Za-z0-9_-]{16,64})$/);
    if (m) return push(req, env, m[1]);
    if (p === '/feedback') return feedback(req, env);
    m = p.match(/^\/vault\/([a-f0-9]{64})$/);
    if (m) return vault(req, env, m[1]);
    return J({error: 'not found'}, 404);
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(run(env)); }
};

/* ---------- the reminders of one device ---------- */
async function push(req, env, id) {
  const k = 'u:' + id;
  if (req.method === 'DELETE') { await env.KV.delete(k); await index(env, id, null); return J({ok: true}); }
  if (req.method !== 'PUT') return J({error: 'method'}, 405);
  let b; try { b = await req.json(); } catch (e) { return J({error: 'json'}, 400); }
  const s = b && b.sub;
  if (!s || typeof s.endpoint !== 'string' || !/^https:\/\//.test(s.endpoint) || !s.keys || !s.keys.p256dh || !s.keys.auth) return J({error: 'subscription'}, 400);
  const t0 = Date.now();
  const items = (Array.isArray(b.items) ? b.items : []).filter(x => x && typeof x.at === 'number' && x.at > t0 - 36e5 && x.at < t0 + 40 * 864e5)
    .slice(0, 300).map(x => ({at: x.at, t: str(x.t, 140), b: str(x.b, 240), v: str(x.v, 16), k: str(x.k, 90)}));
  const u = {sub: {endpoint: s.endpoint, keys: {p256dh: str(s.keys.p256dh, 200), auth: str(s.keys.auth, 60)}}, items, lang: str(b.lang, 5)};
  await env.KV.put(k, JSON.stringify(u));
  await index(env, id, next(u));
  return J({ok: true, items: items.length});
}
const next = u => u.items.reduce((n, x) => Math.min(n, x.at), Infinity);
async function index(env, id, at) {
  const ix = JSON.parse(await env.KV.get('idx') || '{}');
  if (at == null || at === Infinity) { if (!(id in ix)) return; delete ix[id]; } else { if (ix[id] === at) return; ix[id] = at; }
  await env.KV.put('idx', JSON.stringify(ix));
}

/* every minute: send what is due */
async function run(env) {
  const ix = JSON.parse(await env.KV.get('idx') || '{}'), t0 = Date.now(), log = [];
  let dirty = false;
  for (const [id, at] of Object.entries(ix)) {
    if (at > t0 + 20e3) continue;
    const u = JSON.parse(await env.KV.get('u:' + id) || 'null');
    if (!u) { delete ix[id]; dirty = true; continue; }
    const due = u.items.filter(x => x.at <= t0 + 20e3), gone = [];
    for (const x of due) {
      if (x.at < t0 - 30 * 6e4) continue; // too late to be useful
      const r = await send(env, u.sub, {title: x.t, body: x.b, view: x.v || 'today', tag: x.k || 'mj'});
      log.push([id.slice(0, 6), r]);
      if (r === 404 || r === 410) { gone.push(1); break; }
    }
    if (gone.length) { await env.KV.delete('u:' + id); delete ix[id]; dirty = true; continue; }
    u.items = u.items.filter(x => x.at > t0 + 20e3);
    await env.KV.put('u:' + id, JSON.stringify(u));
    const n = next(u); if (n === Infinity) delete ix[id]; else ix[id] = n; dirty = true;
  }
  if (dirty) await env.KV.put('idx', JSON.stringify(ix));
  if (log.length) await env.KV.put('log', JSON.stringify({at: new Date(t0).toISOString(), log}));
}

/* ---------- Web Push: VAPID (RFC 8292) and aes128gcm encryption (RFC 8291) ---------- */
async function hmac(key, data) { const k = await crypto.subtle.importKey('raw', key, {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, data)); }
const hkdf = async (salt, ikm, info, n) => (await hmac(await hmac(salt, ikm), cat(info, new Uint8Array([1])))).slice(0, n);
async function encrypt(sub, payload) {
  const ua = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({name: 'ECDH', namedCurve: 'P-256'}, true, ['deriveBits']);
  const as = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, {name: 'ECDH', namedCurve: 'P-256'}, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({name: 'ECDH', public: uaKey}, eph.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(te.encode('WebPush: info\0'), ua, as), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(te.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, cat(te.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv: nonce}, key, cat(te.encode(payload), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([as.length]), as, ct);
}
async function vapid(env, endpoint) {
  const jwk = JSON.parse(env.VAPID_JWK);
  const key = await crypto.subtle.importKey('jwk', {kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y, d: jwk.d}, {name: 'ECDSA', namedCurve: 'P-256'}, false, ['sign']);
  const h = b64u(te.encode(JSON.stringify({typ: 'JWT', alg: 'ES256'}))), c = b64u(te.encode(JSON.stringify({aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://github.com/rajdrayang/miraj'})));
  const sig = await crypto.subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, key, te.encode(h + '.' + c));
  return `vapid t=${h}.${c}.${b64u(sig)}, k=${env.VAPID_PUBLIC}`;
}
async function send(env, sub, msg) {
  try {
    const body = await encrypt(sub, JSON.stringify(msg));
    const r = await fetch(sub.endpoint, {method: 'POST', body, headers: {Authorization: await vapid(env, sub.endpoint), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '3600', Urgency: 'high'}});
    return r.status;
  } catch (e) { return 'err'; }
}

/* ---------- the locked cloud copy ---------- */
async function vault(req, env, id) {
  const k = 'v:' + id;
  if (req.method === 'GET') { const v = await env.KV.get(k); return v ? new Response(v, {headers: {'content-type': 'application/json', ...CORS}}) : J({error: 'none'}, 404); }
  if (req.method === 'DELETE') { await env.KV.delete(k); return J({ok: true}); }
  if (req.method !== 'PUT') return J({error: 'method'}, 405);
  const t = await req.text();
  if (t.length > 5e6) return J({error: 'too large'}, 413);
  let o; try { o = JSON.parse(t); } catch (e) { return J({error: 'json'}, 400); }
  if (!o || o.v !== 1 || typeof o.iv !== 'string' || typeof o.ct !== 'string') return J({error: 'format'}, 400);
  await env.KV.put(k, JSON.stringify({v: 1, iv: o.iv, ct: o.ct, at: new Date().toISOString()}));
  return J({ok: true});
}

/* ---------- a suggestion from the app: kept for a year, read in the Cloudflare dashboard (KV, keys fb:) ---------- */
async function feedback(req, env) {
  if (req.method !== 'POST') return J({error: 'method'}, 405);
  let b; try { b = await req.json(); } catch (e) { return J({error: 'json'}, 400); }
  const t = str(b && b.t, 2000).trim(); if (t.length < 3) return J({error: 'empty'}, 400);
  // at most 5 suggestions an hour from one place, to keep the box clean
  const ip = req.headers.get('cf-connecting-ip') || 'x', rk = 'fbr:' + (await sha(ip)).slice(0, 16), n = +(await env.KV.get(rk)) || 0;
  if (n >= 5) return J({error: 'later'}, 429);
  await env.KV.put(rk, String(n + 1), {expirationTtl: 3600});
  const at = new Date().toISOString(), k = 'fb:' + at + ':' + Math.random().toString(36).slice(2, 6);
  await env.KV.put(k, JSON.stringify({at, t, c: str(b.c, 160).trim(), v: str(b.v, 40), lang: str(b.lang, 5)}), {expirationTtl: 365 * 864e2});
  return J({ok: true});
}
const sha = async x => [...new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode(x)))].map(v => v.toString(16).padStart(2, '0')).join('');
