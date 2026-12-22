// WHOLE 2.0 · service worker (generato da tools/build-sw.js: non modificare a mano)
// Funziona offline dopo la prima apertura. Ogni nuova versione dei file cambia VER e aggiorna la cache.
const VER='whole-c7f6d58a379e';
const APP=["./","css/app.css","css/finanza.css","css/glass.css","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","index.html","js/app.js","js/core/bp.js","js/core/pwa.js","js/core/stack.js","js/core/store.js","js/core/util.js","js/domain/calc.js","js/domain/schema.js","js/features/abitudini.js","js/features/allenamento.js","js/features/debiti.js","js/features/detrazioni.js","js/features/finanza-bridge.js","js/features/finanza/engine.js","js/features/salute.js","js/features/sezioni.js","js/features/studio.js","js/ui/area.js","js/ui/ask.js","js/ui/glass.js","js/ui/hub.js","js/ui/keys.js","js/ui/nav.js","js/ui/tools.js","manifest.webmanifest"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VER).then(c=>c.addAll(APP.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!font)return;
 // pagina: prima la rete (versione più recente), poi la cache se sei offline
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(VER).then(x=>x.put('./',c));return res}).catch(()=>caches.match('./')));return}
 // font: dalla cache, aggiornati in background
 if(font){e.respondWith(caches.open(VER).then(c=>c.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>hit);return hit||net})));return}
 // file dell'app: prima la rete, saltando la cache del browser (così un aggiornamento arriva subito), poi la cache se sei offline
 e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const c=res.clone();caches.open(VER).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})))});
