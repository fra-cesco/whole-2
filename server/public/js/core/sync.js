// WHOLE 3.0 · js/core/sync.js
// Sincronizzazione facoltativa tra i dispositivi di una persona, nei gruppi di spesa e nei conti condivisi.
//  · Ogni «stanza» ha una chiave casuale che non arriva mai al server: là ci sono solo contenuti cifrati (vedi server/README.md).
//  · I dati sono divisi in voci piccole (una spesa, un movimento, un’abitudine): per ognuna vale l'ultima modifica, da qualunque dispositivo.
//  · Non serve segnalare le modifiche: si confronta lo stato con l'impronta dell'ultima volta (l'«ombra»), quindi vale per ogni sezione, anche nuova.
// Stanze: self = i miei dispositivi · grp = gruppo di spesa · acc = un mio conto condiviso · ext = un conto di un'altra persona
//         ct = una persona della rubrica: canale tra me e lei, dove passano gli inviti senza più codici.
const SYV=new Map(); // _sync (stanze) · _syncs:<stanza> (ombra) · _syncx:<stanza> (conto altrui): nel Vault come il resto, mai nei backup
const Sync=(()=>{
 const te=new TextEncoder(),td=new TextDecoder(),S$=()=>crypto.subtle,rnd=n=>crypto.getRandomValues(new Uint8Array(n));
 const b64u=u=>Vault.b64(u).replace(/[+/=]/g,c=>({'+':'-','/':'_','=':''}[c])),ub64u=s=>Vault.ub64(s.replace(/-/g,'+').replace(/_/g,'/'));
 const hex=u=>[...new Uint8Array(u)].map(x=>x.toString(16).padStart(2,'0')).join(''),sha=async t=>hex(await S$().digest('SHA-256',te.encode(t)));
 class SErr extends Error{constructor(code){super(code);this.code='sync_'+code}}
 // impronta veloce (cyrb53): serve solo a capire se una voce è cambiata
 const hash=v=>{const s=JSON.stringify(v);let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};

 // ===== stato
 const on=()=>!!SYNC_URL;
 const st=()=>SYV.get('_sync')||{dev:'',rooms:{}};
 const mark=k=>Vault.mark(k,()=>SYV.get(k));
 function setSt(fn){const n=structuredClone(st());if(!n.dev)n.dev=b64u(rnd(6)).replace(/[^\w]/g,'x');fn(n);SYV.set('_sync',n);mark('_sync')}
 const rooms=()=>Object.entries(st().rooms).map(([rid,r])=>({rid,...r}));
 const room=rid=>st().rooms[rid]?{rid,...st().rooms[rid]}:null;
 const self=()=>rooms().find(r=>r.kind==='self')||null;
 const shOf=rid=>{const k='_syncs:'+rid;if(!SYV.has(k))SYV.set(k,{since:0,m:{}});return SYV.get(k)};
 const markSh=rid=>mark('_syncs:'+rid);
 const X=rid=>{const k='_syncx:'+rid;if(!SYV.has(k))SYV.set(k,{a:null,t:{}});return SYV.get(k)};
 const CT=rid=>{const k='_syncx:'+rid;if(!SYV.has(k))SYV.set(k,{n:{},o:{}});return SYV.get(k)};
 let off=0,lastT=0;const now=()=>lastT=Math.max(Date.now()+off,lastT+1);
 const info={state:'idle',last:0,err:''};let onChange=()=>{};const setInfo=(s,e='')=>{info.state=s;info.err=e;if(s==='ok')info.last=Date.now();onChange()};

 // ===== chiavi e rete
 const kc=new Map();
 async function keys(rid,key){if(!kc.has(rid+key)){const h=await S$().importKey('raw',ub64u(key),'HKDF',false,['deriveKey']);const p=i=>({name:'HKDF',hash:'SHA-256',salt:te.encode(rid),info:te.encode(i)});
   kc.set(rid+key,{data:await S$().deriveKey(p('whole-sync/data'),h,{name:'AES-GCM',length:256},false,['encrypt','decrypt']),name:await S$().deriveKey(p('whole-sync/name'),h,{name:'HMAC',hash:'SHA-256',length:256},false,['sign'])})}return kc.get(rid+key)}
 const seal=async(k,o)=>{const iv=rnd(12),c=new Uint8Array(await S$().encrypt({name:'AES-GCM',iv},k,te.encode(JSON.stringify(o))));const u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return Vault.b64(u)};
 const unseal=async(k,s)=>{const u=Vault.ub64(s);return JSON.parse(td.decode(await S$().decrypt({name:'AES-GCM',iv:u.subarray(0,12)},k,u.subarray(12))))};
 const recId=async(K,k)=>b64u(await S$().sign('HMAC',K.name,te.encode(k))).slice(0,22);
 // la voce porta dentro di sé nome, ora e dispositivo: il server non può spostarla né ridatarla senza che si veda
 const enc=async(K,k,v,t,d)=>({id:await recId(K,k),t,d,v:await seal(K.data,v===undefined?[k,t,d]:[k,t,d,v])});
 async function dec(K,r){try{const[k,t,d,...v]=await unseal(K.data,r.v);return typeof k==='string'&&t===r.t&&d===r.d&&await recId(K,k)===r.id?{k,t,d,v:v[0]}:null}catch(e){return null}}
 async function post(p,body,tok){let r;try{r=await fetch(SYNC_URL+'/v1/'+p,{method:'POST',headers:{'content-type':'application/json',...(tok?{authorization:'Bearer '+tok}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout?.(45000),cache:'no-store',credentials:'omit'})}catch(e){throw new SErr('net')}
  const o=await r.json().catch(()=>({}));if(o.now)off=o.now-Date.now();if(!r.ok)throw new SErr(o.err||'server');return o}
 const api=(r,op,body={})=>post(`r/${r.rid}/${op}`,body,r.tok);
 const encName=async(r,n)=>seal((await keys(r.rid,r.key)).data,String(n).slice(0,60));
 const devName=()=>{const u=navigator.userAgent,o=/iPhone/.test(u)?'iPhone':/iPad/.test(u)||(/Mac/.test(u)&&navigator.maxTouchPoints>1)?'iPad':/Android/.test(u)?'Android':/Windows/.test(u)?'Windows':/Mac/.test(u)?'Mac':/Linux|CrOS/.test(u)?'Computer':'Dispositivo';
  const b=window.Capacitor?.isNativePlatform?.()?'app':/Edg\//.test(u)?'Edge':/Firefox|FxiOS/.test(u)?'Firefox':/Chrome|CriOS/.test(u)?'Chrome':/Safari/.test(u)?'Safari':'browser';return o+' · '+b};

 // ===== che cosa si scambia. Ogni voce ha un nome: i/ voci delle sezioni, l/ giorni delle abitudini, s/ voti, c/ impostazioni, f… Finanza, y/ stanze, p/ foto
 const SALUTE=new Set(['clinica','farmaci','valori','pressione','glicemia','vaccini','sintomi','umore','ciclo','ciclo-giorni','medici','workout','allenamento','serie','routine','esercizi','alimentazione','ricette','alimenti','peso','sonno','acqua','digiuni']);
 const SCFG=new Set(['sangue','allergie','condizioni','emerg','ciclo','cobj','cdef','luteale','sesso','kcal','gP','gC','gG','gFib','gSale','acqua','ritmo','fastGoal','fastStart','oreGoal','svGoal','sr','trainer','fx','ordSal']);
 const LCFG=new Set(['pin','codeOk','lastBk','bkLater','bkEvery','recent']); // valgono solo per questo dispositivo
 const FL=['acc','tx','rec','inv','plan','ev','ch'],FM=['logos','bud','pmem','lhist','whole','hist','cico','ren'],FX=new Set([...FL,...FM,'grp','lists','lastAcc','cfInit']);
 const BADK=/^(__proto__|constructor|prototype)$/;
 const nest=(o,ks)=>{const r={...o};for(const k of ks)delete r[k];return r};
 function finFlat(M,S){for(const l of FL)for(const x of S[l]||[])if(x?.id)M.set(`f/${l}/${x.id}`,x);if((S.acc||[]).length)M.set('fo/acc',S.acc.map(a=>a.id));
  for(const l of S.lists||[]){M.set('fl/'+l.id,nest(l,['items']));for(const i of l.items||[])M.set(`fli/${l.id}/${i.id}`,i)}if((S.lists||[]).length)M.set('fo/lists',S.lists.map(l=>l.id));
  for(const g of S.grp||[]){if(g.sh){const accs={};for(const e of[...g.exp||[],...g.set||[]])if(e.acc)accs[e.id]=e.acc;M.set('fg/'+g.id,{...nest(g,['mem','exp','set','pend']),accs});continue}
   M.set('fg/'+g.id,nest(g,['mem','exp','set','pend']));for(const m of g.mem||[])M.set(`fgm/${g.id}/${m.id}`,m);for(const e of g.exp||[])M.set(`fgx/${g.id}/${e.id}`,e);for(const s of g.set||[])M.set(`fgs/${g.id}/${s.id}`,s)}
  for(const k of FM)if(isObj(S[k]))for(const[a,v]of Object.entries(S[k]))M.set(`fm/${k}/${a}`,v);
  for(const k of Object.keys(S))if(!FX.has(k)&&S[k]!==undefined)M.set('fk/'+k,S[k])}
 function selfFlat(r){const M=new Map([['z/sal',r.sal||{on:!r.noSal}]]);for(const[id,v]of items){if(id===KB_ITEM||(r.noSal&&SALUTE.has(v.leaf)))continue;if(isObj(v.log)){M.set('i/'+id,{...v,log:{}});for(const[d,n]of Object.entries(v.log))M.set(`l/${id}/${d}`,n)}else M.set('i/'+id,v)}
  for(const[k,v]of Object.entries(scores))M.set('s/'+k,v);for(const[k,v]of Object.entries(cfg))if(!LCFG.has(k)&&v!==undefined&&!(r.noSal&&SCFG.has(k)))M.set('c/'+k,v);
  const S=kbS();if(S)finFlat(M,S);for(const x of rooms())if(x.kind!=='self')M.set('y/'+x.rid,nest(x,['rid']));return M}
 const upsert=(L,x)=>{const i=L.findIndex(y=>y.id===x.id);if(i>=0)L[i]=x;else L.push(x)};
 function finApply(S,k,v){const[p,a,...rest]=k.split('/'),b=rest.join('/'),del=v===undefined;if(BADK.test(a)||BADK.test(b))return;
  const lst=(o,n)=>o[n]=Array.isArray(o[n])?o[n]:[];const put=(o,n,id)=>{if(del)o[n]=lst(o,n).filter(x=>x.id!==id);else if(isObj(v)&&v.id===id)upsert(lst(o,n),v)};
  if(p==='f'&&FL.includes(a))return put(S,a,b);
  if(p==='fo'&&(a==='acc'||a==='lists')&&Array.isArray(v)){const at=x=>{const i=v.indexOf(x.id);return i<0?1e6:i};lst(S,a).sort((x,y)=>at(x)-at(y));return}
  if(p==='fl'){if(del)S.lists=lst(S,'lists').filter(l=>l.id!==a);else upsert(lst(S,'lists'),{...v,items:S.lists.find(l=>l.id===a)?.items||[]});return}
  if(p==='fli'){const l=lst(S,'lists').find(l=>l.id===a);if(l)put(l,'items',b);return}
  if(p==='fg'){const g=lst(S,'grp').find(g=>g.id===a);if(del){S.grp=S.grp.filter(g=>g.id!==a);return}const n={...v,mem:g?.mem||[],exp:g?.exp||[],set:g?.set||[],...(g?.pend?{pend:g.pend}:{})};if(n.sh)for(const e of[...n.exp,...n.set])if(n.accs?.[e.id])e.acc=n.accs[e.id];upsert(S.grp,n);return}
  if(p==='fgm'||p==='fgx'||p==='fgs'){const g=lst(S,'grp').find(g=>g.id===a);if(g&&!g.sh)put(g,{fgm:'mem',fgx:'exp',fgs:'set'}[p],b);return}
  if(p==='fm'&&FM.includes(a)){if(!isObj(S[a]))S[a]={};if(del)delete S[a][b];else S[a][b]=v;return}
  if(p==='fk'&&!FX.has(a)){if(del)delete S[a];else S[a]=v}}
 const ORD=['z','y','i','l','s','c','fg','fl','f','fo'],ord=k=>{const p=k.split('/')[0],i=ORD.indexOf(p);return p==='p'?99:i<0?50:i};
 // tolto il consenso sulla salute: dal server spariscono i contenuti, ma ogni dispositivo tiene i suoi
 const isSal=(k,v)=>{const i=k.indexOf('/'),p=k.slice(0,i),a=k.slice(i+1);return p==='i'?SALUTE.has((v||items.get(a))?.leaf):p==='c'&&SCFG.has(a)};
 function selfApply(r,L){let fin=[],cf=0,sc=0,noSal=r.noSal;
  for(const{k,v}of L){const i=k.indexOf('/'),p=k.slice(0,i),a=k.slice(i+1),del=v===undefined;if(BADK.test(a))continue;
   if(k==='z/sal'){if(isObj(v)){noSal=v.on?0:1;setSal(r.rid,v)}continue}if(noSal&&isSal(k,v))continue;
   if(p==='i'){if(!okId(a)||a===KB_ITEM||a.startsWith('_sync'))continue;if(del)items.delete(a);else if(isObj(v)&&typeof v.leaf==='string'){const o=items.get(a);items.set(a,isObj(v.log)?{...v,log:{...(o?.log||{})}}:v)}else continue;IV++;Vault.mark(a,()=>items.get(a))}
   else if(p==='l'){const j=a.lastIndexOf('/'),id=a.slice(0,j),d=a.slice(j+1),o=items.get(id);if(!o||BADK.test(d))continue;const log={...o.log};if(del)delete log[d];else log[d]=v;items.set(id,{...o,log});IV++;Vault.mark(id,()=>items.get(id))}
   else if(p==='s'){scores={...scores};if(del)delete scores[a];else scores[a]=v;sc=1}
   else if(p==='c'){if(LCFG.has(a))continue;cfg={...cfg};if(del)delete cfg[a];else cfg[a]=v;cf=1}
   else if(p==='y'){if(!/^[\w-]{22}$/.test(a))continue;if(del){if(st().rooms[a])forget(a)}else if(isObj(v)&&['grp','acc','ext','ct'].includes(v.kind)){const o=st().rooms[a];if(o&&o.tok!==v.tok)drop401.delete(a);setSt(n=>{n.rooms[a]=v});if(v.kind==='ct')hot.add(a)}else delete shOf(r.rid).m[k]}
   else if(p[0]==='f')fin.push({k,v});
   // voce di una versione più nuova dell'app: non è mia, quindi non la segno. Dopo l'aggiornamento si rilegge tutto (PV)
   else delete shOf(r.rid).m[k]}
  if(cf)putCfg();if(sc)putScores();if(fin.length)finMut(S=>{for(const x of fin)finApply(S,x.k,x.v)})}

 const setSal=(rid,s)=>setSt(n=>{const x=n.rooms[rid];x.sal={on:!!s.on,il:String(s.il||''),testo:String(s.testo||''),ver:String(s.ver||'')};if(s.on)delete x.noSal;else x.noSal=1});
 // dà o ritira il consenso sulla salute lasciando accesa la sincronizzazione, su tutti i propri dispositivi
 async function setHealth(on,{testo='',ver='',il=new Date().toISOString()}={}){const r=self();if(!r)return;diff();setSal(r.rid,{on,il,testo,ver});diff();onChange();again=!!busy;await run();if(dirty(r.rid).length)await run()}
 // consensi in vigore, per il registro in «Account e backup»
 const consenso=()=>{const r=self(),c=st().cons;return r?{sync:c?.il?c:null,sal:r.sal?.on&&r.sal.il?r.sal:null}:null};
 const healthOn=()=>{const r=self();return!!r&&!r.noSal};

 // la Finanza si modifica nel motore se è aperto, altrimenti nel suo stato salvato. Non si ridisegna mentre si scrive in un modulo
 let lateRender=false;const typing=()=>!!document.activeElement?.closest?.('form,dialog,#fin input,#fin select,#fin textarea');
 function finMut(fn,empty={acc:[],tx:[],rec:[],inv:[]}){const w=kbWin();if(w){fn(w.S);w.noUndo();w.save();lateRender=true;return}
  const s=JSON.parse(JSON.stringify(kbS()||empty));fn(s);KBC={r:null,s:null};KV.setItem(KBK,JSON.stringify(s))}
 function paint(){if(!ready)return;if(typing()){lateRender=true;return}if(lateRender){lateRender=false;try{kbWin()?.render()}catch(e){}}jollyCache.clear();render()}
 document.addEventListener('focusout',()=>setTimeout(()=>{if(lateRender&&!typing())paint()},300));

 // ----- gruppi di spesa: i conti da cui paga ciascuno restano privati (accs, solo tra i propri dispositivi)
 const T=(v,n=120)=>String(v??'').replace(/[<>"`]/g,'').slice(0,n),ID=v=>typeof v==='string'&&/^[\w-]{1,60}$/.test(v)&&!BADK.test(v)?v:null,DT=v=>/^\d{4}-\d\d-\d\d$/.test(v)?v:null,AM=v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<1e9?Math.round(v*100)/100:0;
 const NM=o=>Object.fromEntries(Object.entries(isObj(o)?o:{}).filter(([k,v])=>ID(k)&&AM(v)>0).map(([k,v])=>[k,AM(v)]));
 const cleanX=(id,e)=>{if(!isObj(e)||!DT(e.date)||!ID(e.payer)||!(AM(e.amt)>0))return null;const p=NM(e.pays);return{id,date:e.date,desc:T(e.desc)||'Spesa',amt:AM(e.amt),payer:e.payer,...(Object.keys(p).length>1?{pays:p}:{}),cat:T(e.cat,40)||'Svago',mode:['eq','amt','sh'].includes(e.mode)?e.mode:'eq',who:(Array.isArray(e.who)?e.who:[]).filter(ID).slice(0,100),parts:NM(e.parts)}};
 const cleanS=(id,s)=>isObj(s)&&DT(s.date)&&ID(s.from)&&ID(s.to)&&AM(s.amt)>0?{id,date:s.date,from:s.from,to:s.to,amt:AM(s.amt)}:null;
 const grpOf=r=>(kbS()?.grp||[]).find(g=>g.id===r.ref&&g.sh===r.rid);
 function grpFlat(r){const g=grpOf(r);if(!g)return null;const M=new Map([['m',{name:T(g.name,60)}]]);
  for(const m of g.mem||[])M.set('p/'+m.id,m.me?{name:T(g.nick||Vault.me()?.name,40),u:1}:{name:T(m.name,40),...(m.u?{u:1}:{})});
  for(const e of g.exp||[]){const c=cleanX(e.id,e);if(c)M.set('x/'+e.id,c)}for(const s of g.set||[]){const c=cleanS(s.id,s);if(c)M.set('s/'+s.id,c)}return M}
 function grpApply(r,L){let need=false;finMut(S=>{const g=(S.grp||[]).find(g=>g.id===r.ref);if(!g)return;const pend=new Set(g.pend||[]);
   for(const{k,v,by}of L){const[p,id]=k.split('/'),del=v===undefined;
    if(p==='m'&&!del&&T(v?.name,60).trim())g.name=T(v.name,60);if(id&&!ID(id))continue;
    if(p==='p'){if(id===g.me){if(!del&&T(v?.name).trim())g.nick=T(v.name,40);if(!g.mem.some(m=>m.id===id))g.mem.unshift({id,name:'Io',me:true});continue}if(del)g.mem=g.mem.filter(m=>m.id!==id);else upsert(g.mem,{id,name:T(v?.name,40)||'?',...(v?.u?{u:1}:{})})}
    if(p==='x'||p==='s'){const n=p==='x'?'exp':'set',old=(g[n]||[]).find(e=>e.id===id);if(del)g[n]=(g[n]||[]).filter(e=>e.id!==id);else{const c=(p==='x'?cleanX:cleanS)(id,v);if(!c)continue;const acc=old?.acc||g.accs?.[id];upsert(g[n]=g[n]||[],acc?{...c,acc}:c)}
     if(by!==g.me)pend.add(id)}}
   if(pend.size){g.pend=[...pend];need=true}});
  if(need)kbPend()}

 // ----- un mio conto condiviso: chi ha il permesso può scrivere solo i movimenti, mai le impostazioni; quelli nati da altre sezioni sono bloccati
 const lock=t=>t.type==='tr'||!!t.gx||!!t.oid||t.id.startsWith('w-');
 const accOf=(S,r)=>(S?.acc||[]).find(a=>a.id===r.ref);
 function accFlat(r){const S=kbS(),a=accOf(S,r);if(!a)return null;const M=new Map([['a',{name:T(a.name,60),type:T(a.type,20),bal:AM(+a.bal||0),closed:!!a.closed,cats:[kbCats().slice(0,80)].flat()}]]);
  for(const t of S.tx||[]){if(t.acc!==a.id&&t.to!==a.id)continue;M.set('t/'+t.id,txOut(t,a.id))}return M}
 const txOut=(t,aid)=>({date:t.date,k:t.type==='tr'?(t.to===aid?'in':'out'):t.type,amt:AM(t.amt),cat:T(t.cat,60),note:T(t.note,200),...(lock(t)?{l:1}:{})});
 function accApply(r,L){const sh=shOf(r.rid),redo=k=>{if(sh.m[k])sh.m[k][0]='!'};
  finMut(S=>{const a=accOf(S,r);if(!a)return;for(const{k,v}of L){const id=k.slice(2);if(k[0]!=='t'||!ID(id)){redo(k);continue}const t=S.tx.find(x=>x.id===id);
    if(t&&((t.acc!==a.id&&t.to!==a.id)))continue;if(t&&hash(v===undefined?null:v)===hash(txOut(t,a.id)))continue;if(t&&lock(t)){redo(k);continue}
    if(v===undefined){S.tx=S.tx.filter(x=>x.id!==id);continue}if(!DT(v?.date)||!(AM(v.amt)>0)||!['in','out'].includes(v.k)||v.l){redo(k);continue}
    const n={id,date:v.date,type:v.k,amt:AM(v.amt),acc:a.id,note:T(v.note,200)};n.cat=kbCat(S,T(v.cat,40),v.k==='in');if(t){if(t.cat!==n.cat)delete t.sub;Object.assign(t,n)}else S.tx.push(n)}})}
 // ----- il conto di un altro: sta fuori dalla mia Finanza, così non entra nei miei totali
 const extFlat=r=>{if(r.role==='view')return null;const x=X(r.rid);if(!x.a)return null;const M=new Map([['a',x.a]]);for(const[id,t]of Object.entries(x.t))M.set('t/'+id,t);return M};
 function extApply(r,L){const x=X(r.rid);for(const{k,v}of L){if(k==='a'){if(isObj(v))x.a={name:T(v.name,60),type:T(v.type,20),bal:AM(v.bal),closed:!!v.closed,cats:(Array.isArray(v.cats)?v.cats:[]).slice(0,80).map(c=>T(c,60))}}else{const id=k.slice(2);if(!ID(id))continue;if(v===undefined)delete x.t[id];else if(DT(v?.date))x.t[id]={date:v.date,k:v.k==='in'?'in':'out',amt:AM(v.amt),cat:T(v.cat,60),note:T(v.note,200),...(v.l?{l:1}:{})}}}mark('_syncx:'+r.rid)}
 // ----- una persona della rubrica: i due nomi (n) e gli inviti (o). Dopo la risposta l'invito perde le chiavi e resta solo l'esito
 const TK=/^[\w-]{16,60}$/,other=r=>r.side==='a'?'b':'a';
 const cleanP=p=>isObj(p)&&['grp','acc'].includes(p.kind)&&/^[\w-]{22}$/.test(p.rid)&&TK.test(p.key)&&TK.test(p.inv)&&['edit','view'].includes(p.role)&&(p.kind==='acc'||ID(p.ref))?{kind:p.kind,rid:p.rid,key:p.key,inv:p.inv,role:p.role,label:T(p.label,60),...(p.kind==='grp'?{ref:p.ref}:{})}:null;
 const cleanO=o=>{if(!isObj(o)||!['a','b'].includes(o.from)||!/^[\w-]{22}$/.test(o.rid)||!['grp','acc'].includes(o.kind))return null;const b={from:o.from,rid:o.rid,kind:o.kind,t:+o.t||0};if(['si','no'].includes(o.esito))return{...b,esito:o.esito};const p=cleanP(o.p);return p&&p.rid===o.rid&&p.kind===o.kind?{...b,exp:+o.exp||0,p}:null};
 function ctFlat(r){const c=CT(r.rid),M=new Map();for(const s of['a','b'])if(c.n[s])M.set('n/'+s,c.n[s]);for(const[id,o]of Object.entries(c.o))M.set('o/'+id,o);return M}
 function ctApply(r,L){const c=CT(r.rid);for(const{k,v}of L){const[p,id]=k.split('/');if(p==='n'&&(id==='a'||id==='b')){if(isObj(v))c.n[id]={name:T(v.name,40)||'?',pid:TK.test(v.pid)?v.pid:''}}else if(p==='o'&&ID(id)){const o=v===undefined?null:cleanO(v);if(o)c.o[id]=o;else delete c.o[id]}}mark('_syncx:'+r.rid)}
 const FLAT={self:selfFlat,grp:grpFlat,acc:accFlat,ext:extFlat,ct:ctFlat},APPLY={self:selfApply,grp:grpApply,acc:accApply,ext:extApply,ct:ctApply};

 // ===== confronto: trova che cosa è cambiato qui. stamp: ora da dare alle modifiche che derivano da quelle appena ricevute
 function diff(stamp){const S=kbS();for(const r of rooms()){if(!FLAT[r.kind])continue;const F=FLAT[r.kind](r),sh=shOf(r.rid),m=sh.m;if(!F)continue;const dev=st().dev,first=!Object.keys(m).length;let ch=false;
   // Finanza illeggibile o assente: non è una cancellazione. Si riscarica
   if(r.kind==='self'&&!S&&Object.keys(m).some(k=>k.startsWith('f/')&&m[k][0])){for(const k of Object.keys(m))if(k[0]==='f')delete m[k];sh.since=0;ch=true}
   const tm=s=>Math.max(first?1:stamp||now(),(s?.[1]||0)+1);
   for(const[k,v]of F){const h=hash(v),s=m[k];if(!s||s[0]!==h){m[k]=[h,tm(s),dev,1];ch=true}}
   for(const k of Object.keys(m))if(m[k][0]&&k.slice(0,2)!=='p/'&&!F.has(k)||(r.kind==='grp'&&m[k][0]&&k.slice(0,2)==='p/'&&!F.has(k))){m[k]=['',tm(m[k]),dev,1];ch=true}
   if(ch)markSh(r.rid)}}
 const dirty=rid=>Object.entries(shOf(rid).m).filter(([,s])=>s[3]);

 // ===== scambio con il server
 const sess=b64u(rnd(9)).replace(/-/g,'_');const drop401=new Map();
 // orologio del dispositivo avanti: la risposta del server lo corregge (off), e anche l'ultima ora usata (lastT) va riportata indietro, se no il rifiuto si ripete per sempre
 async function exchange(r,soloLeggi){const K=await keys(r.rid,r.key),sh=shOf(r.rid),got=[];let since=sh.since,more=false,role=r.role;const D=r.role==='view'||soloLeggi?[]:dirty(r.rid).sort((a,b)=>ord(a[0])-ord(b[0])||a[1][1]-b[1][1]);let i=0;const F=D.length?FLAT[r.kind](r):null;
  const files=r.kind==='self';const g=r.kind==='grp'?grpOf(r):null;
  do{const puts=[],sent=[];let n=0;
   while(i<D.length&&puts.length<200&&n<2e6){const[k,s]=D[i++],isF=files&&k.startsWith('p/');let v=!s[0]?undefined:isF?await Vault.fileGet(k.slice(2)):F?.get(k);if(s[0]&&v===undefined)continue;
    if(g&&v&&(k[0]==='x'||k[0]==='s'))v={...v,by:g.me};const e=await enc(K,k,v,s[1],s[2]);if(e.v.length>1.79e6){s.length=3;continue}n+=e.v.length;puts.push(e);sent.push([k,s[1]])}
   let o;try{o=await api(r,'sync',{since,puts,s:sess})}catch(e){if(e.code==='sync_clock'){lastT=0;const t=now();for(const[,s]of D)if(s[3]&&s[1]>t)s[1]=t;markSh(r.rid)}throw e}
   for(const[k,t]of sent)if(sh.m[k]?.[1]===t)sh.m[k].length=3;if(sent.length)markSh(r.rid);
   got.push(...o.recs);since=o.seq;more=o.more;role=o.role}while(i<D.length||more);
  const L=[];for(let j=0;j<got.length;j+=300)L.push(...(await Promise.all(got.slice(j,j+300).map(x=>dec(K,x)))).filter(Boolean));
  return{L,since,role}}
 // applica in un colpo solo tutto quello che è arrivato, dopo aver segnato le modifiche fatte qui nel frattempo
 async function take(r,{L,since,role}){if(!room(r.rid))return;diff();const sh=shOf(r.rid),A=[],files=[];let mx=0;
  for(const x of L){let v=x.v,by;if(r.kind==='grp'&&isObj(v)&&'by'in v){({by,...v}=v)}const s=sh.m[x.k];if(s&&(s[1]>x.t||(s[1]===x.t&&s[2]>=x.d)))continue;sh.m[x.k]=[v===undefined?'':hash(v),x.t,x.d];mx=Math.max(mx,x.t);
   if(r.kind==='self'&&x.k.startsWith('p/')){sh.m[x.k][0]=v===undefined?'':'f';files.push([x.k.slice(2),v])}else A.push({k:x.k,v,by})}
  if(sh.since!==since){sh.since=since;markSh(r.rid)}
  if(role!==r.role&&room(r.rid)){setSt(n=>{n.rooms[r.rid].role=role});onChange()}
  if(A.length){A.sort((a,b)=>ord(a.k)-ord(b.k));APPLY[r.kind]({...r,role},A);markSh(r.rid);diff(mx);paint();onChange()}
  for(const[id,v]of files)if(okId(id)){if(v===undefined)await Vault.fileDel(id,1);else if(/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(v))await Vault.filePut(id,v,1)}
  if(files.length)markSh(r.rid)}

 // le persone della rubrica si rileggono solo quando il loro canale avvisa (o c'è qualcosa da mandare): non pesano a ogni modifica
 const hot=new Set(),heat=()=>{for(const r of rooms())if(r.kind==='ct')hot.add(r.rid)};
 let busy=null,again=false,tm=0,leader=false,fails=0;
 async function round(){let fail=null;diff();
  for(const r of[...rooms()].sort((a,b)=>(a.kind==='self')-(b.kind==='self'))){if(!room(r.rid)||!FLAT[r.kind])continue;if(r.kind==='grp'&&!grpOf(r)||r.kind==='acc'&&!accOf(kbS(),r)){orphan(r);continue}orphans.delete(r.rid);if(r.kind==='ct'&&!hot.delete(r.rid)&&!dirty(r.rid).length&&W.has(r.rid))continue;
   try{let q=r;if(r.kind==='self'&&dirty(r.rid).some(([k,s])=>s[0]&&isSal(k))){await take(r,await exchange(r,true));q=room(r.rid);if(!q)continue}
    await take(q,await exchange(q));drop401.delete(r.rid);if(r.kind==='ct'&&room(r.rid))await stale(r)}catch(e){if(e.code==='sync_removed'||e.code==='sync_gone')lost(r,e.code);else{fail=e;if(r.kind==='ct')hot.add(r.rid)}}}
  if(rooms().some(r=>r.role!=='view'&&dirty(r.rid).length)&&!fail)again=true;
  if(fail){fails++;setInfo(fail.code==='sync_net'?'offline':fail.code==='sync_full'?'full':'err',fail.code)}else{fails=0;setInfo('ok')}
  wsAll();if(fail)later(fail.code==='sync_clock'&&fails<3?200:Math.min(300000,4000*2**Math.min(6,fails)))}
 function run(){if(!leader||!on()||!rooms().length)return Promise.resolve();if(busy){again=true;return busy}clearTimeout(tm);tm=0;setInfo('busy');
  return busy=round().catch(e=>{console.warn('sync',e?.name);setInfo('err')}).finally(()=>{busy=null;if(again){again=false;later(300)}})}
 function later(ms){if(!leader||!rooms().length)return;clearTimeout(tm);tm=setTimeout(()=>{tm=0;run()},ms)}
 const touch=()=>{if(leader&&on()&&rooms().length){if(busy)again=true;else later(fails?4000:900)}};
 // gruppo o conto eliminato qui: si aspetta che passi il tempo per «Annulla», poi si esce dalla stanza
 const orphans=new Map();
 function orphan(r){const sh=shOf(r.rid);if(!Object.keys(sh.m).length)return;const t=orphans.get(r.rid);if(!t){orphans.set(r.rid,Date.now());later(12000);return}if(Date.now()-t<11000){later(3000);return}orphans.delete(r.rid);api(r,r.kind==='acc'?'destroy':'leave').then(()=>forget(r.rid),e=>{if(/removed|gone/.test(e.code))forget(r.rid)})}
 // accesso tolto o stanza cancellata. Se ho altri miei dispositivi può essere solo cambiata la chiave: prima aspetto che arrivi quella nuova
 function lost(r,code){if(r.kind!=='self'&&self()&&code==='sync_removed'){const t=drop401.get(r.rid);if(!t){drop401.set(r.rid,Date.now());later(5000);return}if(Date.now()-t<60000){later(15000);return}}
  const n=nameOf(r);if(r.kind==='self')for(const x of rooms())if(x.kind!=='self'&&code==='sync_removed')forget(x.rid);forget(r.rid);notice=({self:'La sincronizzazione su questo dispositivo è stata spenta da un altro tuo dispositivo. I dati che hai qui restano.',grp:`Non fai più parte del gruppo condiviso «${n}»: qui resta la copia di adesso.`,acc:`Il conto «${n}» non è più condiviso.`,ext:`Non hai più accesso al conto «${n}».`,ct:n?`${n} non è più nella tua rubrica.`:''})[r.kind];if(ready&&notice)toast(notice,false);onChange();paint()}
 let notice='';
 const nameOf=r=>r.kind==='grp'?(kbS()?.grp||[]).find(g=>g.id===r.ref)?.name||r.label||'':r.kind==='acc'?accOf(kbS(),r)?.name||'':r.kind==='ext'?X(r.rid).a?.name||r.label||'':r.kind==='ct'?CT(r.rid).n[other(r)]?.name||'':'';
 function forget(rid){const r=room(rid);if(!r)return;wsClose(rid);if(r.kind==='grp'&&(kbS()?.grp||[]).some(g=>g.sh===rid))finMut(S=>{for(const g of S.grp)if(g.sh===rid){delete g.sh;delete g.accs}});
  setSt(n=>{delete n.rooms[rid]});for(const k of['_syncs:','_syncx:'])if(SYV.has(k+rid)){SYV.delete(k+rid);mark(k+rid)}onChange()}

 // ===== avvisi in tempo reale
 const W=new Map();
 function wsClose(rid){const w=W.get(rid);W.delete(rid);if(w){w.dead=1;clearInterval(w.iv);try{w.s.close()}catch(e){}}}
 function wsAll(){if(!leader||typeof WebSocket!=='function')return;const L=rooms().filter(r=>FLAT[r.kind]);for(const rid of[...W.keys()])if(!L.some(r=>r.rid===rid&&W.get(rid).tok===r.tok))wsClose(rid);for(const r of L)if(!W.has(r.rid)&&navigator.onLine!==false&&!document.hidden)wsOpen(r)}
 function wsOpen(r){let s;try{s=new WebSocket(SYNC_URL.replace(/^http/,'ws')+`/v1/r/${r.rid}/live`,['whole1',r.tok,sess])}catch(e){return}const w={s,tok:r.tok,iv:0,dead:0};W.set(r.rid,w);
  // appena il canale si apre si ricontrolla: un avviso partito mentre si apriva sarebbe perso. Se non risponde più al ping, si riapre
  s.onopen=()=>{hot.add(r.rid);if(busy)again=true;else later(80);let ok=1;w.pong=()=>{ok=1};w.iv=setInterval(()=>{if(!ok){wsClose(r.rid);later(100);return}ok=0;try{s.send('ping')}catch(e){}},55000)};s.onmessage=e=>{w.pong?.();if(e.data!=='pong'){hot.add(r.rid);if(busy)again=true;else later(80)}};
  s.onclose=()=>{clearInterval(w.iv);if(!w.dead){W.delete(r.rid);later(5000+Math.random()*3000)}};s.onerror=()=>{}}
 addEventListener('online',()=>{fails=0;later(200)});document.addEventListener('visibilitychange',()=>{if(!document.hidden){fails=0;later(100)}else if(leader&&tm&&rooms().length)run()});setInterval(()=>{if(!document.hidden){heat();later(100)}},300000);

 const PV=2; // aumenta quando si aggiunge un tipo di voce tra i propri dispositivi
 // una sola scheda parla con il server; le altre ricevono i dati da lei
 function start(bad){if(!on())return;if(bad)for(const r of rooms()){const F=FLAT[r.kind](r),sh=shOf(r.rid);if(F)for(const k of Object.keys(sh.m))if(!F.has(k)&&sh.m[k][0])delete sh.m[k];sh.since=0;markSh(r.rid)}
  {const r=self(),sh=r&&shOf(r.rid);if(r&&sh.pv!==PV){sh.pv=PV;sh.since=0;markSh(r.rid)}}
  sweep();heat();const go=()=>{leader=true;later(50);setTimeout(()=>fileCheck().catch(()=>{}),6000)};
  if(navigator.locks?.request)navigator.locks.request('whole3-sync-'+Vault.me().id,()=>{go();return new Promise(()=>{})}).catch(go);else go()}
 // foto e copertine
 function onFile(id,put){const r=self();if(!r)return;const m=shOf(r.rid).m;m['p/'+id]=[put?'f':'',now(),st().dev,1];markSh(r.rid);touch()}
 async function fileCheck(){const r=self();if(!r)return;const m=shOf(r.rid).m;let ch=0;for(const id of Object.keys(await Vault.fileAll()))if(!m['p/'+id]?.[0]){m['p/'+id]=[ 'f',now(),st().dev,1];ch=1}if(ch){markSh(r.rid);touch()}}

 // ===== codici: 20 caratteri. Il server riceve solo una busta che si apre con il codice, e il codice non gli arriva mai
 const ABC='23456789ABCDEFGHJKMNPQRSTUVWXYZ';
 const newCode=()=>{let s='';while(s.length<20)for(const b of rnd(40))if(b<ABC.length*8&&s.length<20)s+=ABC[b%ABC.length];return s.match(/.{4}/g).join('-')};
 const norm=s=>String(s||'').toUpperCase().replace(/[^0-9A-Z]/g,'');
 async function codeKeys(code){const h=await S$().importKey('raw',te.encode(norm(code)),'HKDF',false,['deriveBits','deriveKey']);const p=i=>({name:'HKDF',hash:'SHA-256',salt:te.encode('whole-invito'),info:te.encode(i)});
  return{iid:b64u(await S$().deriveBits(p('id'),h,128)),key:await S$().deriveKey(p('key'),h,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}}
 const mint=async(rid,role,extra,ttl)=>{const r=room(rid),inv=b64u(rnd(32));await api(r,'newinvite',{h:await sha(inv),role,ttl});return{kind:r.kind,rid,key:r.key,inv,role,...extra}};
 async function wrap(p,ttl){const code=newCode(),{iid,key}=await codeKeys(code);await post(`i/${iid}/put`,{v:await seal(key,p),ttl});return code}
 const invite=async(rid,role,extra,ttl)=>wrap(await mint(rid,role,extra,ttl),ttl);
 async function peek(code){if(norm(code).length!==20)throw new SErr('code');const{iid,key}=await codeKeys(code);let v;try{({v}=await post(`i/${iid}/get`,{}))}catch(e){throw e.code==='sync_gone'?new SErr('code'):e}try{return await unseal(key,v)}catch(e){throw new SErr('code')}}
 async function enter(p,name){const r={rid:p.rid,key:p.key,tok:b64u(rnd(32)),kind:p.kind,role:p.role};const o=await api(r,'join',{inv:p.inv,name:await encName(r,name)});return{...r,role:o.role}}
 async function create(kind,extra,name){const r={rid:b64u(rnd(16)),key:b64u(rnd(32)),tok:b64u(rnd(32)),kind,role:'owner',...extra};await api(r,'create',{name:await encName(r,name)});return r}
 const keep=r=>setSt(n=>{const{rid,...x}=r;n.rooms[rid]=x});

 // ===== i miei dispositivi
 async function enable({noSal,cons}){if(self())return;const r=await create('self',{...(noSal?{noSal:1}:{}),sal:{on:!noSal,il:cons?.il||'',testo:cons?.salute||'',ver:cons?.ver||''}},devName());keep(r);setSt(n=>{n.cons=cons});await fileCheck();onChange();return run()}
 const pairCode=()=>{const r=self();return invite(r.rid,'owner',{acc:Vault.pass(),...(r.noSal?{noSal:1}:{}),sal:r.sal,cons:st().cons},30*6e4)};
 // dal nuovo dispositivo: prima si controlla la password e si scarica tutto, poi si crea l'account qui
 async function linkDevice(code,pw,stay){const p=await peek(code);if(p.kind!=='self')throw new SErr('kind');const master=await Vault.passOpen(p.acc,pw);const r={...await enter(p,devName()),...(p.noSal?{noSal:1}:{}),sal:p.sal};
  const x=await exchange(r);await Vault.passStart(p.acc,master,stay);storeFill(new Map());keep(r);setSt(n=>{n.cons=p.cons});await take(r,x);await Vault.flush()}
 async function leaveAll(everywhere){const jobs=[];for(const r of rooms())if(r.kind==='self')jobs.push([r,everywhere?'destroy':'leave']);else if(everywhere||!self())jobs.push([r,r.kind==='acc'||r.kind==='ct'?'destroy':'leave']);
  for(const[r,op]of jobs)try{await api(r,op)}catch(e){if(!/removed|gone/.test(e.code))await Vault.todoPut(r.rid,{rid:r.rid,tok:r.tok,op})}}
 // richieste di cancellazione rimaste in sospeso senza rete, anche di account già eliminati da qui
 async function sweep(){if(!on())return;try{for(const j of await Vault.todoAll())try{await api(j,j.op);await Vault.todoDel(j.rid)}catch(e){if(/removed|gone/.test(e.code))await Vault.todoDel(j.rid)}}catch(e){}}
 async function disable(everywhere){const r=self();if(!r)return;await api(r,everywhere?'destroy':'leave').catch(e=>{if(!/removed|gone/.test(e.code))throw e});forget(r.rid)}
 const members=async rid=>{const r=room(rid),K=await keys(rid,r.key);return Promise.all((await api(r,'members')).list.map(async m=>({...m,name:T(await unseal(K.data,m.name).catch(()=>'?'),60)})))};
 async function removeMember(rid,id){await api(room(rid),'remove',{id});if(room(rid).kind!=='self')return;
  // il dispositivo tolto conosceva anche le chiavi d'accesso a gruppi e conti: le cambio, e i miei altri dispositivi ricevono quelle nuove
  for(const r of rooms())if(r.kind!=='self'){const tok=b64u(rnd(32));await api(r,'token',{h:await sha(tok)});setSt(n=>{n.rooms[r.rid].tok=tok})}run()}

 // ===== rubrica: il primo codice crea anche un canale con la persona; da lì in poi gli inviti le arrivano da soli
 const WEEK=7*864e5,me40=()=>T(Vault.me().name,40);
 const pid=()=>{if(!TK.test(cfg.pid||'')){cfg={...cfg,pid:b64u(rnd(16))};putCfg()}return cfg.pid};
 const setCt=(rid,fn)=>{fn(CT(rid));mark('_syncx:'+rid)};
 const contacts=()=>rooms().filter(r=>r.kind==='ct').map(r=>({...r,...CT(r.rid),them:CT(r.rid).n[other(r)]})).filter(c=>c.them).sort((a,b)=>a.them.name.localeCompare(b.them.name,'it'));
 // inviti ricevuti e ancora da accettare
 const offers=()=>contacts().flatMap(c=>Object.entries(c.o).filter(([,o])=>o.from!==c.side&&o.p&&o.exp>now()&&!room(o.rid)).map(([id,o])=>({ct:c.rid,id,from:c.them.name,kind:o.kind,role:o.p.role,label:o.p.label})));
 // a che punto è una persona rispetto a un mio gruppo o conto: '' mai invitata · 'attesa' · 'si' · 'no'
 const offerState=(c,rid)=>{const o=Object.values(c.o).filter(o=>o.rid===rid).sort((a,b)=>b.t-a.t)[0];return!o?'':o.esito||(o.exp>now()?'attesa':'')};
 async function newContact(){const r=await create('ct',{side:'a',exp:now()+WEEK+36e5},Vault.me().name);keep(r);setCt(r.rid,c=>{c.n.a={name:me40(),pid:pid()}});return mint(r.rid,'owner',{},WEEK)}
 // il canale di un codice mai usato si cancella dopo la scadenza; gli inviti scaduti spariscono
 async function stale(r){const c=CT(r.rid);if(r.side==='a'&&!c.n.b&&r.exp&&r.exp<now()){await api(r,'destroy');return forget(r.rid)}
  for(const[id,o]of Object.entries(c.o))if(o.from===r.side&&o.p&&o.exp<now()){setCt(r.rid,c=>{delete c.o[id]});diff();again=true}}
 // chi usa un codice entra anche nel canale di chi lo ha invitato, se non è già in rubrica
 async function enterContact(p){if(!isObj(p.ct)||p.ct.kind!=='ct'||!/^[\w-]{22}$/.test(p.ct.rid)||p.pid===pid())return null;const ex=contacts().find(c=>c.them.pid&&c.them.pid===p.pid);if(ex)return ex.rid;
  const r={...await enter(p.ct,Vault.me().name),kind:'ct',side:'b'},x=await exchange(r);keep(r);await take(r,x);setCt(r.rid,c=>{c.n.b={name:me40(),pid:pid()};c.n.a=c.n.a||{name:T(p.from,40)||'?',pid:p.pid||''}});onChange();return r.rid}
 // la persona è entrata con un codice: resta in rubrica, e si sa che è già dentro
 async function remember(p){try{const c=await enterContact(p);if(c)setCt(c,x=>{x.o[uid()]={from:other(room(c)),rid:p.rid,kind:p.kind,t:now(),esito:'si'}});touch()}catch(e){console.warn('rubrica',e?.code||e?.name)}}
 async function offer(ct,kind,ref,role){const c=room(ct),r=byRef(kind,ref);if(!c||!r)throw new SErr('gone');const p=await mint(r.rid,role,{label:nameOf(r),...(kind==='grp'?{ref}:{})},WEEK);
  setCt(ct,x=>{for(const[id,o]of Object.entries(x.o))if(o.rid===r.rid)delete x.o[id];x.o[uid()]={from:c.side,rid:r.rid,kind,t:now(),exp:now()+WEEK,p}});onChange();await run();if(room(ct)&&dirty(ct).length)await run();return!room(ct)||!dirty(ct).length}
 const offerGet=(ct,id)=>{const r=room(ct),o=r&&CT(ct).o[id];return o?.p&&o.from!==r.side?{...o.p,from:CT(ct).n[o.from]?.name||''}:null};
 function offerEnd(ct,id,esito){if(!room(ct)||!CT(ct).o[id])return;setCt(ct,c=>{const{p,exp,...o}=c.o[id];c.o[id]={...o,esito}});onChange();touch()}
 const contactCode=async()=>wrap({kind:'ct',ct:await newContact(),pid:pid(),from:me40()},WEEK);
 async function dropContact(rid){await api(room(rid),'destroy').catch(e=>{if(!/removed|gone/.test(e.code))throw e});forget(rid)}

 // ===== gruppi e conti
 const byRef=(kind,ref)=>rooms().find(r=>r.kind===kind&&r.ref===ref)||null;
 async function shareGroup(gid){const g=(kbS()?.grp||[]).find(g=>g.id===gid),me=g?.mem.find(m=>m.me);if(!g||!me||g.sh)return;const r=await create('grp',{ref:gid,label:T(g.name,60)},Vault.me().name);keep(r);
  finMut(S=>{const x=S.grp.find(g=>g.id===gid);x.sh=r.rid;x.me=me.id;x.nick=x.nick||Vault.me().name});onChange();await run()}
 const groupCode=async gid=>{const r=byRef('grp',gid),p=await mint(r.rid,'edit',{ref:gid,label:nameOf(r),from:me40()},WEEK);return wrap({...p,ct:await newContact(),pid:pid()},WEEK)};
 async function joinGroup(p,pick){if((kbS()?.grp||[]).some(g=>g.id===p.ref&&g.sh))throw new SErr('already');const r={...await enter(p,Vault.me().name),ref:p.ref,label:T(p.label,60)};let done=false;
  try{const x=await exchange(r),P=x.L.filter(y=>/^p\//.test(y.k)&&y.v&&!y.v.u&&ID(y.k.slice(2))).map(y=>[y.k.slice(2),T(y.v.name,40)]);const c=await pick(P,T(p.label,60));if(!c)return false;const me=c.id||uid();
   finMut(S=>{const old=(S.grp=S.grp||[]).find(g=>g.id===p.ref);const g={id:p.ref,name:T(p.label,60)||'Gruppo',mem:[{id:me,name:'Io',me:true}],exp:[],set:[],link:!!c.link,acc:c.link?(S.acc.find(a=>a.type!=='persona'&&!a.closed)||{}).id||null:null,created:today(),sh:r.rid,me,nick:P.find(x=>x[0]===me)?.[1]||T(Vault.me().name,40)};if(old)S.grp[S.grp.indexOf(old)]=g;else S.grp.push(g)},kbDef());
   keep(r);shOf(r.rid);await take(r,{...x,L:x.L.filter(y=>y.k!=='p/'+me)});done=true;await remember(p);onChange();await run();return true}finally{if(!done)api(r,'leave').catch(()=>{})}}
 async function leaveGroup(gid){const r=byRef('grp',gid);await api(r,'leave').catch(e=>{if(!/removed|gone/.test(e.code))throw e});forget(r.rid);paint()}
 async function shareAccount(aid){if(byRef('acc',aid))return;keep(await create('acc',{ref:aid},Vault.me().name));onChange();await run()}
 async function accountCode(aid,role){await shareAccount(aid);const r=byRef('acc',aid),p=await mint(r.rid,role,{label:nameOf(r),from:me40()},WEEK);return wrap({...p,ct:await newContact(),pid:pid()},WEEK)}
 async function unshareAccount(aid){const r=byRef('acc',aid);await api(r,'destroy').catch(e=>{if(!/removed|gone/.test(e.code))throw e});forget(r.rid)}
 async function joinAccount(p){if(room(p.rid))throw new SErr('already');const r={...await enter(p,Vault.me().name),kind:'ext',label:T(p.label,60),from:T(p.from,40)};const x=await exchange(r);keep(r);await take(r,x);await remember(p);onChange();await run()}
 async function leaveExt(rid){await api(room(rid),'leave').catch(e=>{if(!/removed|gone/.test(e.code))throw e});forget(rid);paint()}
 function extPut(rid,id,v){const r=room(rid),x=X(rid);if(r?.role!=='edit'&&r?.role!=='owner')return false;if(x.t[id]?.l)return false;if(v)x.t[id]=v;else delete x.t[id];mark('_syncx:'+rid);touch();return true}
 const extList=()=>rooms().filter(r=>r.kind==='ext').map(r=>({...r,...X(r.rid)}));
 return{contacts,offers,offerState,offer,offerGet,offerEnd,enterContact,contactCode,dropContact,shareAccount,heat,on,info,self,rooms,room,byRef,start,touch,run,onFile,enable,disable,pairCode,linkDevice,leaveAll,sweep,members,removeMember,setRole:(rid,id,role)=>api(room(rid),'role',{id,role}),peek,shareGroup,groupCode,joinGroup,leaveGroup,accountCode,unshareAccount,joinAccount,leaveExt,extPut,extList,part:()=>!!self()?.noSal,setHealth,healthOn,consenso,SALUTE,
  get notice(){return notice},set onChange(f){onChange=f}}})();
