// Avvia server + browser per i test end-to-end.
const {chromium}=require('playwright');const path=require('path');const serve=require('../tools/serve');
exports.open=async(opts={})=>{const srv=await serve(path.join(__dirname,'..'),0);const p=srv.port;const b=await chromium.launch();
 const ctx=await b.newContext({viewport:opts.viewport||{width:390,height:844}});if(opts.seed)await ctx.addInitScript(s=>{if(!sessionStorage.getItem('sd')){localStorage.setItem('wol-v1',s);sessionStorage.setItem('sd','1')}},opts.seed);
 const pg=await ctx.newPage();const errors=[];pg.on('pageerror',e=>errors.push(e.message));
 await pg.goto(`http://localhost:${p}/index.html${opts.hash||''}`);await pg.waitForFunction(()=>/salvati/.test(document.getElementById('status').textContent));
 return{pg,errors,close:async()=>{await b.close();srv.close()}}};
