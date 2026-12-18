// Genera sw.js con l'elenco dei file dell'app e una versione calcolata dal loro contenuto.
// Va rieseguito (npm run sw) dopo ogni modifica, prima di pubblicare su GitHub Pages.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.join(__dirname,'..');
const walk=d=>fs.readdirSync(path.join(root,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=['index.html','manifest.webmanifest',...walk('css'),...walk('js'),...walk('icons')].map(f=>f.split(path.sep).join('/')).sort();
const h=crypto.createHash('sha256');for(const f of files)h.update(f).update(fs.readFileSync(path.join(root,f)));
const ver=h.digest('hex').slice(0,12);
fs.writeFileSync(path.join(root,'sw.js'),`// WHOLE 2.0 · service worker (generato da tools/build-sw.js: non modificare a mano)
// Funziona offline dopo la prima apertura. Ogni nuova versione dei file cambia VER e aggiorna la cache.
const VER='whole-${ver}';
const APP=${JSON.stringify(['./',...files],null,0)};
self.addEventListener('install',e=>{e.waitUntil(caches.open(VER).then(c=>c.addAll(APP.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 const font=/^fonts\\.(googleapis|gstatic)\\.com$/.test(u.hostname);if(u.origin!==location.origin&&!font)return;
 // pagina: prima la rete (versione più recente), poi la cache se sei offline
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(VER).then(x=>x.put('./',c));return res}).catch(()=>caches.match('./')));return}
 // font: dalla cache, aggiornati in background
 if(font){e.respondWith(caches.open(VER).then(c=>c.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>hit);return hit||net})));return}
 // file dell'app: prima la rete, saltando la cache del browser (così un aggiornamento arriva subito), poi la cache se sei offline
 e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const c=res.clone();caches.open(VER).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})))});
`);
console.log('sw.js',ver,files.length,'file');
