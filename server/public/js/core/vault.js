// WHOLE 3.0 · js/core/vault.js
// Account e dati stanno su questo dispositivo: da qui non parte nessuna richiesta di rete (la sincronizzazione facoltativa è in js/core/sync.js).
//  · Ogni account ha una chiave casuale (32 byte). La chiave è salvata due volte, cifrata: con la password e con il codice di recupero.
//  · Dalla chiave si ricavano (HKDF) una chiave AES-GCM 256 per i dati e una HMAC per i nomi dei record: su disco non resta niente di leggibile.
//  · I record stanno in IndexedDB; se il browser lo blocca si usa localStorage, altrimenti la memoria (con avviso).
const Vault=(()=>{
 const te=new TextEncoder(),td=new TextDecoder(),ITER=600000,DB='whole3',STORES=['acc','rec','file','snap','ses'];
 const S=()=>crypto.subtle;
 const b64=u=>{u=new Uint8Array(u);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
 const ub64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
 const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
 const hex=u=>[...u].map(x=>x.toString(16).padStart(2,'0')).join('');
 class VErr extends Error{constructor(code){super(code);this.code=code}}

 // ===== dove si salva
 const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 function idb(db){
  const run=(st,mode,fn)=>new Promise((ok,no)=>{let out;const t=db.transaction(st,mode);t.oncomplete=()=>ok(out);t.onerror=t.onabort=()=>no(t.error||new Error('tx'));Promise.resolve(fn(t.objectStore(st))).then(v=>out=v,no)});
  const range=p=>IDBKeyRange.bound(p,p+'\uffff');
  return{kind:'idb',get:(st,k)=>run(st,'readonly',s=>req(s.get(k))),all:(st,p='')=>run(st,'readonly',s=>req(s.getAll(p?range(p):undefined))),keys:(st,p='')=>run(st,'readonly',s=>req(s.getAllKeys(p?range(p):undefined))),
   write:(st,puts,dels=[])=>run(st,'readwrite',s=>{for(const v of puts)s.put(v);for(const k of dels)s.delete(k)}),clear:(st,p)=>run(st,'readwrite',s=>req(s.delete(range(p))))}}
 // localStorage o memoria: stessa interfaccia; i byte cifrati diventano testo
 function flat(kind,ls){const P='w3:';const enc=v=>JSON.stringify(v,(k,x)=>x instanceof Uint8Array?{$b:b64(x)}:x),dec=s=>JSON.parse(s,(k,x)=>x&&typeof x==='object'&&typeof x.$b==='string'?ub64(x.$b):x);
  const list=(st,p)=>{const o=[];for(let i=0;i<ls.length;i++){const k=ls.key(i);if(k.startsWith(P+st+'|'+p))o.push(k)}return o};
  return{kind,get:async(st,k)=>{const s=ls.getItem(P+st+'|'+k);return s?dec(s):undefined},all:async(st,p='')=>list(st,p).map(k=>dec(ls.getItem(k))),keys:async(st,p='')=>list(st,p).map(k=>k.slice((P+st+'|').length)),
   write:async(st,puts,dels=[])=>{for(const v of puts)ls.setItem(P+st+'|'+v.k,enc(v));for(const k of dels)ls.removeItem(P+st+'|'+k)},clear:async(st,p)=>{for(const k of list(st,p))ls.removeItem(k)}}}
 const memLS=()=>{const m=new Map();return{get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v))},removeItem:k=>{m.delete(k)}}};
 let be=null,cur=null,beP=null;
 const open=()=>beP||(beP=(async()=>{
  try{const db=await new Promise((ok,no)=>{const r=indexedDB.open(DB,1);const tm=setTimeout(()=>no(new Error('timeout')),6000);
    r.onupgradeneeded=()=>{for(const s of STORES)r.result.createObjectStore(s,{keyPath:'k'})};r.onsuccess=()=>{clearTimeout(tm);ok(r.result)};r.onerror=()=>{clearTimeout(tm);no(r.error)}});
   db.onversionchange=()=>db.close();be=idb(db)}
  catch(e){try{const ls=window.localStorage;ls.setItem('w3:t','1');ls.removeItem('w3:t');be=flat('ls',ls)}catch(x){be=flat('mem',memLS())}}
  return be})());

 // ===== chiavi
 async function kek(secret,salt,iter){const k=await S().importKey('raw',te.encode(secret),'PBKDF2',false,['deriveKey']);
  return S().deriveKey({name:'PBKDF2',salt,iterations:iter,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
 const seal=async(key,bytes)=>{const iv=rnd(12);return{iv,ct:new Uint8Array(await S().encrypt({name:'AES-GCM',iv},key,bytes))}};
 const unseal=async(key,o)=>new Uint8Array(await S().decrypt({name:'AES-GCM',iv:o.iv},key,o.ct));
 async function derive(master){const h=await S().importKey('raw',master,'HKDF',false,['deriveKey']);const p=i=>({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:te.encode(i)});
  return{data:await S().deriveKey(p('whole/data'),h,{name:'AES-GCM',length:256},false,['encrypt','decrypt']),name:await S().deriveKey(p('whole/name'),h,{name:'HMAC',hash:'SHA-256',length:256},false,['sign'])}}
 // codice di recupero: 24 caratteri senza lettere ambigue (circa 119 bit)
 const ABC='23456789ABCDEFGHJKMNPQRSTUVWXYZ';
 const newCode=()=>{let s='';while(s.length<24)for(const b of rnd(40))if(b<ABC.length*8&&s.length<24)s+=ABC[b%ABC.length];return s.match(/.{4}/g).join('-')};
 const normCode=s=>String(s||'').toUpperCase().replace(/[^0-9A-Z]/g,'');
 const normPw=s=>String(s??'').normalize('NFC');
 async function wrap(master,secret){const s=rnd(16);return{s,i:ITER,...await seal(await kek(secret,s,ITER),master)}}
 async function unwrap(w,secret){try{return await unseal(await kek(secret,w.s,w.i),w)}catch(e){throw new VErr('bad_secret')}}

 // ===== account
 const accounts=async()=>{await open();return(await be.all('acc')).sort((a,b)=>(b.last||0)-(a.last||0))};
 const pub=a=>({id:a.k,name:a.name,created:a.created,last:a.last});
 const clean=n=>String(n||'').replace(/\s+/g,' ').trim().slice(0,40);
 const sameName=(a,b)=>clean(a).toLocaleLowerCase('it')===clean(b).toLocaleLowerCase('it');
 async function freeName(n){const L=await accounts();let x=clean(n)||'Account',i=2;while(L.some(a=>sameName(a.name,x)))x=clean(n).slice(0,34)+' ('+(i++)+')';return x}
 async function start(acc,master,stay){const keys=await derive(master);master.fill(0);return attach(acc,keys,stay)}
 async function attach(acc,keys,stay){cur={acc,keys,dirty:new Map(),files:new Map()};acc.last=Date.now();await be.write('acc',[acc]);
  if(be.kind==='idb'&&stay)await be.write('ses',[{k:'login',id:acc.k,keys}]);
  listen();return pub(acc)}
 async function create({name,pw,stay}){await open();name=clean(name);if(!name)throw new VErr('no_name');if((await accounts()).some(a=>sameName(a.name,name)))throw new VErr('name_taken');
  const master=rnd(32),code=newCode();const acc={k:hex(rnd(8)),name,created:Date.now(),last:0,w:await wrap(master,normPw(pw)),r:await wrap(master,normCode(code))};
  await be.write('acc',[acc]);await start(acc,master,stay);return code}
 const find=async id=>{const a=await be.get('acc',id);if(!a)throw new VErr('no_account');return a};
 async function login(id,pw,stay){await open();const a=await find(id);return start(a,await unwrap(a.w,normPw(pw)),stay)}
 async function recover(id,code,pw,stay){await open();const a=await find(id);const m=await unwrap(a.r,normCode(code));a.w=await wrap(m,normPw(pw));await be.write('acc',[a]);return start(a,m,stay)}
 async function resume(){await open();if(be.kind!=='idb')return null;let s;try{s=await be.get('ses','login')}catch(e){return null}if(!s)return null;const a=await be.get('acc',s.id);if(!a){await be.write('ses',[],['login']);return null}return attach(a,s.keys,true)}
 async function check(pw){const m=await unwrap(cur.acc.w,normPw(pw));m.fill(0);return true}
 async function changePw(old,pw){const a=await find(cur.acc.k);const m=await unwrap(a.w,normPw(old));a.w=await wrap(m,normPw(pw));m.fill(0);await be.write('acc',[a]);cur.acc=a}
 async function changeCode(pw){const a=await find(cur.acc.k);const m=await unwrap(a.w,normPw(pw)),code=newCode();a.r=await wrap(m,normCode(code));m.fill(0);await be.write('acc',[a]);cur.acc=a;return code}
 async function rename(name){name=clean(name);if(!name)throw new VErr('no_name');if((await accounts()).some(a=>a.k!==cur.acc.k&&sameName(a.name,name)))throw new VErr('name_taken');const a=await find(cur.acc.k);a.name=name;await be.write('acc',[a]);cur.acc=a;return name}
 async function stayOn(on){if(be.kind!=='idb')return false;if(on)await be.write('ses',[{k:'login',id:cur.acc.k,keys:cur.keys}]);else await be.write('ses',[],['login']);return on}
 const staying=async()=>be.kind==='idb'&&(await be.get('ses','login'))?.id===cur.acc.k;
 async function logout(){await flush();if(be.kind==='idb')await be.write('ses',[],['login']);try{bc?.postMessage({t:'out',a:cur.acc.k})}catch(e){}cur=null}
 async function remove(){const id=cur.acc.k;cur.dead=true;if(be.kind==='idb')await be.write('ses',[],['login','dir/'+id]);for(const st of['rec','file','snap'])await be.clear(st,id+'/');await be.write('acc',[],[id]);try{bc?.postMessage({t:'out',a:id})}catch(e){}cur=null}

 // ===== record cifrati
 const key=async id=>cur.acc.k+'/'+b64(await S().sign('HMAC',cur.keys.name,te.encode(id))).replace(/[+/=]/g,c=>({'+':'-','/':'_','=':''}[c]));
 const encRec=async(id,v)=>({k:await key(id),...await seal(cur.keys.data,te.encode(JSON.stringify([id,v])))});
 const decRec=async r=>JSON.parse(td.decode(await unseal(cur.keys.data,r)));
 async function load(){const rows=await be.all('rec',cur.acc.k+'/');const out=new Map();let bad=0;
  for(let i=0;i<rows.length;i+=400)for(const p of await Promise.all(rows.slice(i,i+400).map(r=>decRec(r).catch(()=>null)))){if(p)out.set(p[0],p[1]);else bad++}
  return{data:out,bad}}
 // coda di scrittura: più modifiche ravvicinate finiscono in una sola transazione, sempre nell'ordine giusto
 let running=null,timer=0,onState=()=>{},onMark=()=>{},onFile=()=>{};
 function mark(id,get){if(!cur||cur.dead)return;cur.dirty.set(id,get);onMark(id);if(!timer)timer=setTimeout(()=>{timer=0;flush().catch(()=>{})},0)}
 function flush(){if(running)return running.then(()=>cur?.dirty.size?flush():undefined);if(!cur||!cur.dirty.size)return Promise.resolve();
  const me=cur;running=(async()=>{const batch=[...me.dirty];me.dirty.clear();try{const puts=[],dels=[];
    for(const[id,get]of batch){const v=get();if(v===undefined)dels.push(await key(id));else puts.push(await encRec(id,v))}
    if(me.dead)return;await be.write('rec',puts,dels);onState('ok');try{bc?.postMessage({t:'rec',a:me.acc.k,ids:batch.map(b=>b[0])})}catch(e){}}
   catch(e){for(const[id,get]of batch)if(!me.dirty.has(id))me.dirty.set(id,get);onState(e?.name==='QuotaExceededError'?'full':'err');throw e}})().finally(()=>{running=null});
  return running}
 const pending=()=>!!(cur&&(cur.dirty.size||running));
 const read=async id=>{const r=await be.get('rec',await key(id));return r?(await decRec(r))[1]:undefined};
 // sostituisce tutti i dati dell'account in una sola transazione
 async function replaceAll(entries){await flush().catch(()=>{});cur.dirty.clear();const puts=[];for(const[id,v]of entries)puts.push(await encRec(id,v));const keep=new Set(puts.map(p=>p.k));const old=(await be.keys('rec',cur.acc.k+'/')).filter(k=>!keep.has(k));await be.write('rec',puts,old);try{bc?.postMessage({t:'all',a:cur.acc.k})}catch(e){}}

 // ===== foto e altri file (stessa cifratura)
 const filePut=async(id,data,quiet)=>{await be.write('file',[await encRec('f:'+id,data)]);if(!quiet)onFile(id,true)};
 const fileGet=async id=>{const r=await be.get('file',await key('f:'+id));return r?(await decRec(r))[1]:undefined};
 const fileDel=async(id,quiet)=>{await be.write('file',[],[await key('f:'+id)]);if(!quiet)onFile(id,false)};
 const fileAll=async()=>{const o={};for(const r of await be.all('file',cur.acc.k+'/')){try{const[id,v]=await decRec(r);o[id.slice(2)]=v}catch(e){}}return o};

 // ===== copie interne automatiche
 async function snapPut(day,obj){const p=cur.acc.k+'/';await be.write('snap',[{k:p+day,day,at:Date.now(),...await seal(cur.keys.data,await zip(JSON.stringify(obj)))}]);const ks=(await be.keys('snap',p)).sort();if(ks.length>7)await be.write('snap',[],ks.slice(0,ks.length-7))}
 const snapList=async()=>(await be.all('snap',cur.acc.k+'/')).map(s=>({day:s.day,at:s.at})).sort((a,b)=>b.day.localeCompare(a.day));
 const snapGet=async day=>{const r=await be.get('snap',cur.acc.k+'/'+day);if(!r)throw new VErr('no_snap');return JSON.parse(await unzip(await unseal(cur.keys.data,r)))};

 // ===== file di backup: si apre con la password o con il codice di recupero, su qualsiasi dispositivo
 const pipe=async(u,s)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
 async function zip(txt){const u=te.encode(txt);if(typeof CompressionStream!=='function')return u;try{const z=await pipe(u,new CompressionStream('gzip'));return z}catch(e){return u}}
 async function unzip(u){if(!(u[0]===0x1f&&u[1]===0x8b))return td.decode(u);if(typeof DecompressionStream!=='function')throw new VErr('old_browser');return td.decode(await pipe(u,new DecompressionStream('gzip')))}
 const pack=w=>({s:b64(w.s),i:w.i,iv:b64(w.iv),ct:b64(w.ct)}),unpack=w=>({s:ub64(w.s),i:w.i,iv:ub64(w.iv),ct:ub64(w.ct)});
 async function exportFile(obj){const a=await find(cur.acc.k);const c=await seal(cur.keys.data,await zip(JSON.stringify(obj)));
  return JSON.stringify({whole:3,app:'WHOLE 3.0',data:new Date().toISOString(),nota:'Backup cifrato di WHOLE: si apre solo con la password dell’account o con il codice di recupero.',w:pack(a.w),r:pack(a.r),iv:b64(c.iv),ct:b64(c.ct)})}
 const isFile=o=>!!(o&&o.whole===3&&o.w&&o.r&&o.iv&&o.ct);
 async function openWith(o,keys){return JSON.parse(await unzip(await unseal(keys.data,{iv:ub64(o.iv),ct:ub64(o.ct)})))}
 // con la chiave dell'account aperto (stesso account): non serve nessuna password
 const openOwn=async o=>{try{return await openWith(o,cur.keys)}catch(e){return null}};
 async function masterOf(o,secret){const L=[[o.w,normPw(secret)]];const c=normCode(secret);if(c.length===24)L.unshift([o.r,c]);for(const[w,s]of L){if(!(w.i>=1000&&w.i<=5e6))throw new VErr('bad_file');try{return await unwrap(unpack(w),s)}catch(e){}}throw new VErr('bad_secret')}
 async function openFile(o,secret){const m=await masterOf(o,secret);const d=await openWith(o,await derive(m));m.fill(0);return d}
 // dal login: ricrea l'account sul dispositivo con la stessa password e lo stesso codice
 async function restoreFile(o,secret,stay){await open();const m=await masterOf(o,secret);let d;try{d=await openWith(o,await derive(m))}catch(e){throw new VErr(e.code||'bad_file')}
  const acc={k:hex(rnd(8)),name:await freeName(d.name),created:d.created||Date.now(),last:0,w:unpack(o.w),r:unpack(o.r)};await be.write('acc',[acc]);await start(acc,m,stay);return d}

 // ===== stesso account su un altro dispositivo: viaggiano solo le chiavi già cifrate con password e codice di recupero (js/core/sync.js le chiude in un'altra busta)
 const pass=()=>({name:cur.acc.name,created:cur.acc.created,w:pack(cur.acc.w),r:pack(cur.acc.r)});
 const passOpen=(p,secret)=>masterOf(p,secret);
 async function passStart(p,master,stay){await open();const acc={k:hex(rnd(8)),name:await freeName(p.name),created:p.created||Date.now(),last:0,w:unpack(p.w),r:unpack(p.r)};await be.write('acc',[acc]);return start(acc,master,stay)}
 // cancellazioni sul server rimaste in sospeso senza rete
 const todoPut=(id,j)=>be.write('ses',[{k:'del/'+id,...j}]),todoAll=async()=>{await open();return be.all('ses','del/')},todoDel=id=>be.write('ses',[],['del/'+id]);

 // ===== cartella scelta per i backup automatici (solo dove il browser lo permette)
 const dirGet=async()=>be.kind==='idb'?(await be.get('ses','dir/'+cur.acc.k))?.h:undefined;
 const dirSet=async h=>h?be.write('ses',[{k:'dir/'+cur.acc.k,h}]):be.write('ses',[],['dir/'+cur.acc.k]);

 // ===== più schede aperte insieme
 let bc=null,onMsg=()=>{};
 function listen(){if(bc||typeof BroadcastChannel!=='function')return;bc=new BroadcastChannel('whole3');bc.onmessage=e=>{const m=e.data;if(cur&&m?.a===cur.acc.k)onMsg(m)}}
 addEventListener('pagehide',()=>{flush().catch(()=>{})});document.addEventListener('visibilitychange',()=>{if(document.hidden)flush().catch(()=>{})});
 return{ok:()=>!!(window.crypto&&crypto.subtle),open,kind:()=>be?.kind,accounts:async()=>(await accounts()).map(pub),create,login,recover,resume,check,changePw,changeCode,rename,stayOn,staying,logout,remove,me:()=>cur?pub(cur.acc):null,
  load,mark,flush,pending,read,replaceAll,filePut,fileGet,fileDel,fileAll,snapPut,snapList,snapGet,exportFile,isFile,openOwn,openFile,restoreFile,dirGet,dirSet,b64,ub64,pass,passOpen,passStart,todoPut,todoAll,todoDel,
  set onState(f){onState=f},set onMark(f){onMark=f},set onFile(f){onFile=f},set onMessage(f){onMsg=f}}})();
