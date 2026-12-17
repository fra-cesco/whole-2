// Metriche: byte trasferiti, tempo al primo contenuto utile, tempo di render con N voci.
// Uso: node tools/perf.js [N=5000]
const {chromium}=require('playwright');const path=require('path');const {execFileSync}=require('child_process');const serve=require('./serve');
const root=path.join(__dirname,'..'),N=+process.argv[2]||5000;
const seed=execFileSync('node',[path.join(__dirname,'seed.js'),String(N)],{stdio:['ignore','pipe','ignore']}).toString();
(async()=>{const srv=await serve(root);const b=await chromium.launch();const res={};
for(const[label,data]of[['vuoto',null],[N+' voci',seed]])for(const[vp,w,h]of[['phone',390,844],['desktop',1440,900]]){
 const ctx=await b.newContext({viewport:{width:w,height:h}});if(data)await ctx.addInitScript(s=>localStorage.setItem('wol-v1',s),data);
 const pg=await ctx.newPage();
 const cdp=await ctx.newCDPSession(pg);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 const t0=Date.now();await pg.goto('http://localhost:8765/index.html',{waitUntil:'load'});
 await pg.waitForFunction(()=>/salvati/.test(document.getElementById('status')?.textContent||''),null,{timeout:60000});const ready=Date.now()-t0;
 const nav=async h=>pg.evaluate(async h=>{const t=performance.now();location.hash=h;await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));return Math.round(performance.now()-t)},h);
 const bytes=await pg.evaluate(()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(e=>e.name.startsWith(location.origin)).reduce((s,e)=>s+e.decodedBodySize,0));
 const tArea=await nav('#carriera'),tHab=await nav('#abitudini'),tHub=await nav('');
 const heap=await pg.evaluate(()=>performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):null);
 res[`${label} · ${vp}`]={'pronto (ms)':ready,'→ area (ms)':tArea,'→ abitudini (ms)':tHab,'→ hub (ms)':tHub,'KB all’avvio':Math.round(bytes/1024),'heap MB':heap};await ctx.close()}
console.log('CPU rallentata ×4 (simula un telefono di fascia media)');console.table(res);await b.close();srv.close()})();
