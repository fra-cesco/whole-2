// Controllo visivo e di accessibilità: 5 larghezze × 2 temi × schermate principali.
// Uso: node tools/check.js [cartella-output]   → report.json + screenshot
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const serve=require('./serve');
const root=path.join(__dirname,'..'),out=process.argv[2]||path.join(root,'out','check');fs.mkdirSync(out,{recursive:true});
const AXE=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const VP=[['phone-s',320,640],['phone',390,844],['tablet-p',768,1024],['tablet-l',1024,768],['desktop',1440,900]];
const ROUTES=['','#carriera','#finanza','#finanza:fin-home','#finanza:fin-tx','#salute','#persona','#abitudini'];
const SEED=process.env.SEED?fs.readFileSync(process.env.SEED,'utf8'):null;
(async()=>{const srv=await serve(root);const b=await chromium.launch();const rep={},fails=[];
for(const theme of ['light','dark'])for(const[n,w,h]of VP){
 const ctx=await b.newContext({viewport:{width:w,height:h},colorScheme:theme,hasTouch:w<1100});
 if(SEED)await ctx.addInitScript(s=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('wol-v1',s);sessionStorage.setItem('seeded','1')}},SEED);
 const pg=await ctx.newPage();const errs=new Set();pg.on('pageerror',e=>errs.add(e.message.slice(0,200)));pg.on('console',m=>m.type()==='error'&&!/fonts\.g/.test(m.text())&&errs.add('console: '+m.text().slice(0,200)));
 for(const r of ROUTES){const[h,leaf]=r.split(':');await pg.goto('http://localhost:8765/index.html'+h,{waitUntil:'networkidle'}).catch(()=>{});await pg.waitForTimeout(600);if(leaf){await pg.evaluate(l=>go(l),leaf);await pg.waitForTimeout(500)}
  const m=await pg.evaluate(()=>{const W=innerWidth,H=innerHeight,over=[],small=new Set(),tiny=new Set();
   for(const e of document.querySelectorAll('body *')){const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||e.closest('[hidden],dialog:not([open])'))continue;const b=e.getBoundingClientRect();if(!b.width||!b.height)continue;
    if(b.right>W+1&&!e.closest('.scroll,.tabs,.tabs2,.chips,pre,table'))over.push(e.tagName+'.'+[...e.classList].join('.'));
    if(e.matches('button,a[href],select,input:not([type=hidden]),textarea,summary,[role=button],[tabindex="0"]')&&!e.closest('.wheel,svg')&&(Math.min(b.width,b.height)<(e.matches('input[type=checkbox],input[type=radio]')?24:44)))small.add(e.tagName+(e.id?'#'+e.id:'')+'.'+[...e.classList].slice(0,2).join('.')+' '+Math.round(b.width)+'x'+Math.round(b.height));
    if([...e.childNodes].some(x=>x.nodeType===3&&x.textContent.trim())&&parseFloat(s.fontSize)<12&&parseFloat(s.fontSize)>0&&!e.closest('svg'))tiny.add(e.tagName+'.'+[...e.classList].slice(0,2).join('.')+' '+s.fontSize)}
   const fab=document.getElementById('fab')?.getBoundingClientRect();
   return{sw:document.documentElement.scrollWidth,W,over:over.slice(0,6),small:[...small].slice(0,12),nSmall:small.size,tiny:[...tiny].slice(0,8),nTiny:tiny.size,fab:fab&&{x:Math.round(fab.x),y:Math.round(fab.y)}}});
  let axe=[];if(theme==='light'||r===''){await pg.evaluate(AXE);axe=await pg.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']})).violations.map(v=>`${v.id} (${v.impact}) ×${v.nodes.length}`))}
  rep[`${theme}/${n}/${r||'#hub'}`]={...m,axe};if(m.sw>w)fails.push(`overflow ${theme}/${n}/${r}`);
  await pg.screenshot({path:`${out}/${theme}-${n}-${(r||'#hub').slice(1).replace(':','-')}.png`})}
 rep[`${theme}/${n}/errors`]=[...errs];if(errs.size)fails.push(`errors ${theme}/${n}: ${[...errs][0]}`);await ctx.close()}
fs.writeFileSync(out+'/report.json',JSON.stringify(rep,null,1));await b.close();srv.close();
const L=Object.entries(rep).filter(([k])=>!k.endsWith('errors'));
console.log('combinazioni',L.length,'| overflow',L.filter(([,v])=>v.sw>v.W).length,'| target <44 (somma)',L.reduce((a,[,v])=>a+v.nSmall,0),'| testo <12px (somma)',L.reduce((a,[,v])=>a+v.nTiny,0));
const ax={};for(const[,v]of L)for(const a of v.axe){const id=a.split(' ×')[0];ax[id]=(ax[id]||0)+1}console.log('axe:',ax);
if(fails.length){console.log('FALLITO:\n'+fails.join('\n'));process.exitCode=1}else console.log('OK: nessun overflow, nessun errore JS');})();
