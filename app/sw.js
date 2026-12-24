// MIRAJ service worker: keeps the app working offline.
// Bump VERSION whenever any file in app/ changes, so the iPhone picks up the update.
const VERSION='miraj-2026-12-24.54';
const ASSETS=['./','index.html','install.html','manifest.webmanifest','js/texts.js','js/texts.pt.js','js/app.js','vendor/astronomy.browser.min.js',
  'fonts/cormorant.woff2','fonts/cormorant-italic.woff2','fonts/jost.woff2','fonts/manrope.woff2','fonts/symbols.woff2',
  'icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
// a new version takes over as soon as it is downloaded, instead of waiting for every MIRAJ window to close
// the host may answer install.html with a redirect to /install; Safari refuses to open a page from a redirected copy, so keep a clean copy
const clean=res=>res.redirected?res.blob().then(b=>new Response(b,{status:res.status,statusText:res.statusText,headers:res.headers})):Promise.resolve(res);
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>Promise.all(ASSETS.map(u=>fetch(new Request(u,{cache:'reload'})).then(res=>{if(!res.ok)throw new Error(u);return clean(res).then(cr=>c.put(u,cr));})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// a reminder sent by the MIRAJ server arrives here, even when the app is closed
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){}
  e.waitUntil(self.registration.showNotification(d.title||'MIRAJ',{body:d.body||'',tag:d.tag||'mj',icon:'icons/icon-192.png',badge:'icons/icon-192.png',data:{view:d.view||'today'}}));});
self.addEventListener('notificationclick',e=>{e.notification.close();const v=(e.notification.data&&e.notification.data.view)||'today';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c){c.navigate&&c.url.indexOf('#'+v)<0&&c.postMessage({go:v});return c.focus();}}return self.clients.openWindow('./#'+v);}));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(VERSION).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('index.html'):null);
    if(hit)return clean(hit);
    const res=await fetch(r);if(res.ok&&!res.redirected)c.put(r,res.clone());return res;
  }));
});
