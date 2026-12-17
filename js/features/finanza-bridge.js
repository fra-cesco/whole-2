// WHOLE 2.0 · js/features/finanza-bridge.js
// ===== Finanza (finanza.html): motore completo con l'aspetto di WHOLE
const KBK='famiglia-beta-v1';
const KB_OLD=new Set(['azioni','etf','obbligazioni','btp','altri','operazioni','proventi','versamenti','realizzi','storico','movimenti','conti','budget','ricorrenti','previste','obiettivi','sfide','gruppi','spese-gruppo','liste','desideri']);
const KB_IN=['Stipendio/Pensione','Interessi','Cashback','Rimborsi','Regali ricevuti'],KB_OUT=['Casa e utenze','Spesa alimentare','Abbonamenti','Trasporti','Salute','Svago','Commissioni e costi'];
const KB_CMAP={'Casa':'Casa e utenze','Utenze':'Casa e utenze','Affitto':'Casa e utenze','Stipendio':'Stipendio/Pensione','Spesa':'Spesa alimentare','Alimentari':'Spesa alimentare','Spesa alimentare':'Spesa alimentare','Trasporti':'Trasporti','Auto':'Trasporti','Salute':'Salute','Svago':'Svago','Tempo libero':'Svago','Abbonamenti':'Abbonamenti','Commissioni e costi':'Commissioni e costi','Cashback':'Cashback','Rimborsi':'Rimborsi','Interessi':'Interessi','Dividendi':'Interessi','Regali ricevuti':'Regali ricevuti'};
const kbDef=()=>({acc:[{id:'a1',name:'Banca',type:'corrente',bal:0,fee:{}},{id:'a2',name:'Portafoglio',type:'contanti',bal:0,fee:{}}],tx:[],rec:[],inv:[]});
window.WHOLE={dl:(n,t,ty)=>dlFile(n,t,ty),ask:(m,o)=>ask(m,o)};
let kbFr=null,kbLast='',kbT=null,kbBooted=false,kbPrevLeaf='',KBC={r:null,s:null};
const kbWin=()=>{try{const w=kbFr?.contentWindow;return w&&w.S&&w.S.acc&&typeof w.save==='function'?w:null}catch(e){return null}};
const kbLocal=()=>{try{return localStorage.getItem(KBK)||''}catch(e){return''}};
const kbRaw=()=>{const w=kbWin();if(w)return JSON.stringify(w.S);return kbLocal()||items.get('kibby-state')?.json||''};
const kbS=()=>{const r=kbRaw();if(KBC.r===r)return KBC.s;let s=null;try{s=r?JSON.parse(r):null}catch(e){}KBC={r,s};return s};
function kbPersist(raw){if(!raw||raw===kbLast)return;kbLast=raw;if(items.get('kibby-state')?.json===raw)return;const ts=Date.now();try{localStorage.setItem('whole-kb-ts',String(ts))}catch(e){}put('kibby-state',{leaf:'_kibby',json:raw,ts},1)}
const kbSave=()=>{clearTimeout(kbT);kbT=setTimeout(()=>kbPersist(kbRaw()),700)};
function kbMut(fn){const w=kbWin();if(w){if(fn(w.S)===false)return;w.save();try{w.render()}catch(e){}kbSave();return}
 const s=JSON.parse(JSON.stringify(kbS()||kbDef()));if(fn(s)===false)return;const raw=JSON.stringify(s);try{localStorage.setItem(KBK,raw)}catch(e){}KBC={r:null,s:null};kbPersist(raw)}
function kbBoot(){kbBooted=true;const it=items.get('kibby-state'),loc=kbLocal();let lts=0;try{lts=+localStorage.getItem('whole-kb-ts')||0}catch(e){}
 if(it?.json&&it.json!==loc){if(!loc||num(it.ts)>lts){try{localStorage.setItem(KBK,it.json);localStorage.setItem('whole-kb-ts',String(it.ts))}catch(e){}kbLast=it.json}else kbPersist(loc)}else if(loc&&!it)kbPersist(loc);else if(it)kbLast=it.json}
addEventListener('storage',e=>{if(e.key===KBK&&e.newValue){KBC={r:null,s:null};kbSave()}});
setInterval(()=>{if(kbWin())kbSave()},5000);
const kbAccId=(S,n)=>{const a=S.acc.find(a=>a.name===n&&!a.closed)||S.acc.find(a=>!a.closed)||S.acc[0];return a?.id};
function kbCat(S,c,inc){S.cats=S.cats||[];S.icats=S.icats||[];const k=KB_CMAP[c]||c||(inc?'Rimborsi':'Altro');if(![...KB_IN,...KB_OUT,...S.cats,...S.icats].includes(k))(inc?S.icats:S.cats).push(k);return k}
const kbTxOf=(S,x,id)=>{const type=x.tipo==='Entrata'?'in':x.tipo==='Giroconto'?'tr':'out';const t={id,date:x.data||today(),type,amt:Math.round(num(x.imp)*100)/100,acc:kbAccId(S,x.conto),note:x.desc||x.cat||''};
 if(type==='tr'){t.to=kbAccId(S,x.verso);t.cat='Giroconto'}else t.cat=kbCat(S,x.cat,type==='in');return t};
// le spese registrate nelle altre sezioni (casa, auto, viaggi, salute, studio, lavoro, regali…) finiscono tra i movimenti della Finanza
const kbSig=x=>[x.data,x.tipo,x.imp,x.conto,x.verso,x.cat,x.desc].join('|');
function kbWant(){const w={};for(const x of of('movimenti')){if(!x.src)continue;const so=items.get(x.src);if(!so||KB_OLD.has(so.leaf))continue;w['w-'+x.id]=x}return w}
function kbMirror(){if(!ready)return;const want=kbWant(),s=kbS()||{},seen=s.whole||{};let ch=false;
 for(const[id,x]of Object.entries(want))if(seen[id]!==kbSig(x)){ch=true;break}
 if(!ch)for(const id of Object.keys(seen))if(!want[id]){ch=true;break}
 if(!ch)return;
 kbMut(S=>{S.whole=S.whole||{};S.tx=S.tx||[];
  for(const[id,x]of Object.entries(want)){const g=kbSig(x);if(S.whole[id]===g)continue;const t=kbTxOf(S,x,id);const i=S.tx.findIndex(y=>y.id===id);if(i>=0)S.tx[i]={...S.tx[i],...t};else S.tx.push(t);S.whole[id]=g}
  for(const id of Object.keys(S.whole))if(!want[id]){S.tx=S.tx.filter(y=>y.id!==id);delete S.whole[id]}})}
let kbMT=null;const kbMirrorSoon=()=>{clearTimeout(kbMT);kbMT=setTimeout(kbMirror,250)};
function kbAddTx(o){kbMut(S=>{S.tx=S.tx||[];S.tx.push(kbTxOf(S,o,'q'+uid()))})}
// importazione una tantum di conti, movimenti e ricorrenti di WHOLE
const kbOldN=()=>of('conti').length+of('movimenti').filter(x=>!x.src||KB_OLD.has(items.get(x.src)?.leaf)).length+of('ricorrenti').length;
function kbImport(){let na=0,nt=0,nr=0;
 kbMut(S=>{S.acc=S.acc||[];S.tx=S.tx||[];S.rec=S.rec||[];
  const fresh=S.acc.length&&S.acc.every(a=>['a1','a2'].includes(a.id)&&!+a.bal)&&!S.tx.length&&!S.rec.length&&!(S.inv||[]).length;
  if(fresh&&of('conti').length)S.acc=[];
  const TY={'Conto corrente':'corrente','Carta di credito':'corrente','Carta prepagata':'corrente','Contanti':'contanti','Risparmi':'deposito','Conto deposito':'deposito','Investimenti':'investimento'};
  for(const c of of('conti')){if(!c.nome||S.acc.some(a=>a.name===c.nome))continue;S.acc.push({id:'wa-'+c.id,name:c.nome,type:TY[c.tipo]||'corrente',bal:num(c.saldoIni),fee:{},...(c.chiuso?{closed:true}:{})});na++}
  for(const x of of('movimenti')){if(x.src&&!KB_OLD.has(items.get(x.src)?.leaf))continue;const id='wm-'+x.id;if(S.tx.some(t=>t.id===id))continue;S.tx.push(kbTxOf(S,x,id));nt++}
  const FQ={Settimanale:'w',Mensile:'m',Trimestrale:'q',Annuale:'a'};
  for(const r of of('ricorrenti')){const id='wr-'+r.id;if(S.rec.some(x=>x.id===id))continue;let st;try{st=recDue(r)}catch(e){st=null}const gd=num(r.giorno);if(gd&&(!st||st<=today())){const t=today();const mk=m=>{const b=addM(t.slice(0,7)+'-01',m);const last=new Date(+b.slice(0,4),+b.slice(5,7),0).getDate();return b.slice(0,8)+p2(Math.min(gd,last))};st=mk(0);if(st<=t)st=mk(1)}if(!st||st<=today())st=addD(today(),1);
   const dir=r.tipo==='Entrata'?'in':'out';S.rec.push({id,name:r.desc||r.cat||'Ricorrente',kind:'',dir,amt:num(r.imp),acc:kbAccId(S,r.conto),cat:kbCat(S,r.cat,dir==='in'),freq:FQ[r.freq]||'m',start:st,n:0});nr++}});
 cfg={...cfg,kbImp:today()};putCfg();render();toast(`Importati in Finanza: ${na} conti, ${nt} movimenti e ${nr} ricorrenti`,false)}
// riquadro con l'app
function kbShow(leaf){const on=!!FIN_TAB[leaf];let wrap=$('kb-wrap');
 if(!on){if(wrap)wrap.hidden=true;kbPrevLeaf='';return}
 if(!wrap){wrap=document.createElement('div');wrap.id='kb-wrap';$('a-extra').after(wrap)}
 wrap.hidden=false;
 if(!kbFr){kbFr=document.createElement('iframe');kbFr.title='Finanza';kbFr.src='finanza.html';kbFr.addEventListener('load',()=>{const w=kbWin();if(!w)return;kbFitInit(w);
   if(!kbLocal()&&items.get('kibby-state')?.json){try{w.S=JSON.parse(items.get('kibby-state').json);w.ensure();w.render()}catch(e){}}
   kbTheme();const n0=w.nav;w.nav=function(){n0.apply(this,arguments);kbTop();try{kbOnTab(w.tab)}catch(e){}};kbGoTab();kbMirror()});wrap.appendChild(kbFr)}
 if(kbPrevLeaf!==leaf){kbPrevLeaf=leaf;kbGoTab()}}

// ===== Finanza senza scorrimento interno: il riquadro prende l'altezza del contenuto, le schede aperte vanno a schermo intero
let kbRaf=0;
function kbTop(){const wr=$('kb-wrap');if(!wr||wr.classList.contains('ov'))return;const t=wr.getBoundingClientRect().top;const off=(document.querySelector('.appbar')?.offsetHeight||0)+8;if(t<off)scrollBy(0,t-off)}
function kbOv(d){if(d.body.classList.contains('sheet'))return true;const cp=d.querySelector('.calc-pad');if(cp&&cp.getClientRects().length)return true;return[...d.body.children].some(e=>e.tagName==='DIV'&&e.style.position==='fixed'&&e.style.zIndex==='95')}
function kbFit(){kbRaf=0;const w=kbWin(),wr=$('kb-wrap');if(!w||!wr||wr.hidden||!kbFr)return;const d=w.document;if(!d.body)return;
 const ov=kbOv(d);
 if(ov&&!wr.classList.contains('ov')){wr.style.minHeight=kbFr.offsetHeight+'px';wr.classList.add('ov')}
 if(!ov&&wr.classList.contains('ov')){wr.classList.remove('ov');wr.style.minHeight=''}
 if(!ov){const m=d.querySelector('main');const h=Math.ceil((m?m.getBoundingClientRect().bottom+w.scrollY:d.documentElement.scrollHeight)+24);if(Math.abs(kbFr.offsetHeight-h)>2)kbFr.style.height=h+'px';
  const r=kbFr.getBoundingClientRect(),nv=document.querySelector('nav'),bn=nv&&nv.getBoundingClientRect().top>innerHeight/2?nv.offsetHeight:0;
  d.documentElement.style.setProperty('--vbot',Math.max(200,Math.min(h,innerHeight-bn-r.top))+'px')}
 else d.documentElement.style.setProperty('--vbot','100vh')}
const kbFitSoon=()=>{if(!kbRaf)kbRaf=requestAnimationFrame(kbFit)};
function kbFitInit(w){const d=w.document;const st=d.createElement('style');st.textContent='html:not(.wsheet){overflow:hidden}#toast,#ptoast{top:calc(var(--vbot,100vh) - 150px)!important;bottom:auto!important}';d.head.appendChild(st);
 const ro=new w.ResizeObserver(kbFitSoon);ro.observe(d.body);const m=d.querySelector('main');if(m)ro.observe(m);
 new w.MutationObserver(()=>{d.documentElement.classList.toggle('wsheet',kbOv(d));kbFitSoon()}).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden','open']});
 kbFitSoon()}
addEventListener('scroll',kbFitSoon,{passive:true});addEventListener('resize',kbFitSoon);
function kbGoTab(){const w=kbWin();if(!w)return;const want=FIN_TAB[kbPrevLeaf]||'home';if(w.tab!==want&&!(want==='tx'&&w.tab==='rec')){w.tab=want;try{w.render();kbFitSoon()}catch(e){}}}
EXTRA['fin-home']=()=>{const n=kbOldN();return n&&!C('kbImp','')?`<div class="box" style="margin-bottom:12px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap"><p style="margin:0">Nella versione precedente della Finanza hai ${n} tra conti, movimenti e ricorrenti: portali qui con un tocco.</p><button type="button" class="btn sm" id="kb-imp">Importa</button></div>`:''};
document.addEventListener('click',e=>{if(e.target.id==='kb-imp')kbImport()});
// numeri della Finanza per la ruota, l'hub e l'agenda
function kbNums(){const S=kbS();if(!S||!S.acc)return null;const t=today(),m=t.slice(0,7);const liq=S.acc.reduce((s,a)=>{let b=+a.bal||0;for(const x of S.tx||[]){if(x.date>t)continue;if(x.type==='in'&&x.acc===a.id)b+=x.amt;else if(x.type==='out'&&x.acc===a.id)b-=x.amt;else if(x.type==='tr'){if(x.acc===a.id)b-=x.amt;if(x.to===a.id)b+=x.amt}}return s+b},0);
 const inv=(S.inv||[]).reduce((s,i)=>s+(+i.qty||0)*(+i.px||0),0);const isI=c=>c==='Investimenti'||c==='Spiccioli investiti';
 const fl=p=>{let i=0,o=0;for(const x of S.tx||[]){if(x.date.slice(0,7)!==p||x.date>t||isI(x.cat))continue;if(x.type==='in')i+=x.amt;else if(x.type==='out')o+=x.amt}return{i,o}};
 const pm=addM(t.slice(0,7)+'-01',-1).slice(0,7);return{liq,inv,m:fl(m),p:fl(pm)}}
function kbDue(from,to){const S=kbS();if(!S)return[];const out=[];const iso=d=>ymd(d);
 for(const r of S.rec||[]){let n=r.n||0,g=0,d;const at=k=>{if(r.freq==='w'){const x=pd(r.start);x.setDate(x.getDate()+7*k);return iso(x)}return addM(r.start,k*({m:1,q:3,a:12}[r.freq]||1))};while((d=at(n))<=to&&g++<400){if(d>=from&&d>today())out.push([d,(r.dir==='in'?'Entrata: ':'Pagamento: ')+r.name+' '+eur2.format(+r.amt||0),'fin-cal']);n++}}
 for(const p of S.plan||[])if(p.due>=from&&p.due<=to)out.push([p.due,'Spesa prevista: '+p.name,'fin-cal']);
 for(const e of S.ev||[])if(!e.rep&&e.d>=from&&e.d<=to)out.push([e.d,e.t,'fin-cal']);
 return out}

Object.assign(L,{'fin-home':{n:'Panoramica',custom:true,f:[]},'fin-tx':{n:'Movimenti',custom:true,f:[]},'fin-acc':{n:'Conti',custom:true,f:[]},'fin-cal':{n:'Calendario',custom:true,f:[]},'fin-app':{n:'Altro',custom:true,f:[]},'fin-inv':{n:'Investimenti',custom:true,f:[]}});
const FIN_TAB={'fin-home':'home','fin-tx':'tx','fin-acc':'acc','fin-cal':'cal','fin-app':'app','fin-inv':'inv'},TAB_FIN={home:'fin-home',tx:'fin-tx',rec:'fin-tx',acc:'fin-acc',cal:'fin-cal',app:'fin-app',inv:'fin-inv'};
function kbOnTab(t){const lf=TAB_FIN[t];if(!lf||!state.area||state.area.k!=='finanza'||kbPrevLeaf===lf)return;kbPrevLeaf=lf;const sk=lf==='fin-inv'?'asset':'cashflow';state.sub.finanza=sk;state.leaf[sk]=lf;reset();area()}
function kbTheme(){const w=kbWin();if(!w)return;const t=document.documentElement.dataset.theme;if(t)w.document.documentElement.dataset.theme=t;else delete w.document.documentElement.dataset.theme}
new MutationObserver(kbTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
const kbCats=()=>{const S=kbS();return S?[...KB_OUT,...(S.cats||[]),...KB_IN,...(S.icats||[])].filter(c=>!(S.hidden||[]).includes(c)):cats()};

