// MiRaj service worker: keeps the app working offline.
// Bump VERSION whenever any file in app/ changes, so the iPhone picks up the update.
const VERSION='miraj-2026-12-19.17';
const ASSETS=['./','index.html','manifest.webmanifest','js/texts.js','js/texts.pt.js','js/app.js','vendor/astronomy.browser.min.js',
  'fonts/cormorant.woff2','fonts/cormorant-italic.woff2','fonts/jost.woff2','fonts/manrope.woff2','fonts/symbols.woff2',
  'icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
// a new version takes over as soon as it is downloaded, instead of waiting for every MiRaj window to close
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(VERSION).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('index.html'):null);
    if(hit)return hit;
    const res=await fetch(r);if(res.ok)c.put(r,res.clone());return res;
  }));
});
