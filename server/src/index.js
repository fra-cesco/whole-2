// WHOLE · server di sincronizzazione (Cloudflare Workers + Durable Objects)
// Ogni «stanza» (i dispositivi di una persona, un gruppo di spesa, un conto condiviso) è un oggetto separato con il suo piccolo archivio.
// Il server conserva: contenuti cifrati che non può leggere, ora e dispositivo dell'ultima modifica, chi può entrare e con quale permesso.
// Chiavi, nomi, importi e tipi di dato non arrivano mai qui in chiaro. Le regole complete sono in README.md.
import {DurableObject} from 'cloudflare:workers';

const MAXV=1800000,MAXPUT=500,MAXROOM=150e6,PAGE=500,PAGEB=3e6,MAXMEM=50,DAY=864e5,KEEP=365*DAY,SKEW=300000;
const CORS={'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,content-type','access-control-max-age':'86400'};
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store',...CORS}});
class Err extends Error{constructor(s,c){super(c);this.s=s}}
const no=(s,c)=>{throw new Err(s,c)};
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const str=(v,max,re)=>typeof v==='string'&&v.length<=max&&(!re||re.test(v));
const TOK=/^[\w-]{40,60}$/,B64=/^[A-Za-z0-9+/=]*$/;

export class Room extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.q=(s,...a)=>ctx.storage.sql.exec(s,...a);this.init();
  ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))}
 init(){this.q('CREATE TABLE IF NOT EXISTS rec(id TEXT PRIMARY KEY,t INTEGER,d TEXT,seq INTEGER,v TEXT)');this.q('CREATE INDEX IF NOT EXISTS rec_seq ON rec(seq)');
  this.q('CREATE TABLE IF NOT EXISTS mem(id TEXT PRIMARY KEY,h TEXT UNIQUE,role TEXT,name TEXT,created INTEGER,last INTEGER)');
  this.q('CREATE TABLE IF NOT EXISTS inv(h TEXT PRIMARY KEY,role TEXT,exp INTEGER)');this.q('CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY,v)')}
 meta(k,d=0){return this.q('SELECT v FROM meta WHERE k=?',k).toArray()[0]?.v??d}
 setMeta(k,v){this.q('INSERT INTO meta(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v',k,v)}
 async fetch(rq){const u=new URL(rq.url),[,,kind,,op]=u.pathname.split('/');
  try{if(rq.headers.get('upgrade')==='websocket')return await this.live(rq);
   const b=await rq.json().catch(()=>no(400,'json'));if(!b||typeof b!=='object')no(400,'json');
   if(kind==='i')return J(await this.invite(op,b));
   const tok=(rq.headers.get('authorization')||'').replace(/^Bearer /,'');if(!TOK.test(tok))no(401,'token');const h=await sha(tok);
   if(op==='create')return J(await this.create(h,b));if(op==='join')return J(await this.join(h,b));
   const me=this.who(h),f={sync:this.sync,members:this.members,newinvite:this.newInvite,role:this.role,remove:this.remove,token:this.token,leave:this.leave,destroy:this.destroy}[op];
   if(!f)no(404,'op');return J(await f.call(this,me,b))}
  catch(e){if(e instanceof Err)return J({err:e.message,now:Date.now()},e.s);throw e}}
 who(h){const m=this.q('SELECT * FROM mem WHERE h=?',h).toArray()[0];if(!m)no(this.meta('created')?401:404,this.meta('created')?'removed':'gone');
  const n=Date.now();if(n-m.last>DAY/2)this.q('UPDATE mem SET last=? WHERE id=?',n,m.id);return m}

 // ===== codice di invito: una busta cifrata con il codice stesso, che il server non conosce. Scade da sola
 async invite(op,b){const v=this.meta('blob','');if(op==='put'){if(v)no(409,'exists');if(!str(b.v,6000,B64)||!b.v)no(400,'blob');const exp=Date.now()+Math.min(Math.max(+b.ttl||0,60000),7*DAY);this.setMeta('blob',b.v);this.setMeta('exp',exp);await this.ctx.storage.setAlarm(exp);return{ok:1}}
  if(!v||this.meta('exp')<Date.now()){if(!v)await this.wipe();no(404,'gone')}
  if(op==='get')return{v};no(404,'op')}

 // ===== stanza
 add(h,role,name){const id=crypto.randomUUID().slice(0,8),n=Date.now();this.q('INSERT INTO mem VALUES(?,?,?,?,?,?)',id,h,role,name,n,n);return id}
 name(b){if(!str(b.name,400,B64))no(400,'name');return b.name}
 async create(h,b){if(this.meta('created'))no(409,'exists');const name=this.name(b);this.setMeta('created',Date.now());const id=this.add(h,'owner',name);await this.ctx.storage.setAlarm(Date.now()+30*DAY);return{id,role:'owner',now:Date.now()}}
 newInvite(me,b){if(me.role!=='owner')no(403,'role');if(!str(b.h,64,/^[0-9a-f]{64}$/)||!['owner','edit','view'].includes(b.role))no(400,'invite');this.q('DELETE FROM inv WHERE exp<?',Date.now());
  if(this.q('SELECT count(*) n FROM inv').one().n>=20)no(429,'invites');this.q('INSERT INTO inv VALUES(?,?,?)',b.h,b.role,Date.now()+Math.min(Math.max(+b.ttl||0,60000),7*DAY));return{ok:1}}
 async join(h,b){if(!this.meta('created')){await this.wipe();no(404,'gone')}if(!TOK.test(b.inv||''))no(400,'invite');const name=this.name(b),ih=await sha(b.inv);
  const i=this.q('SELECT * FROM inv WHERE h=?',ih).toArray()[0];if(!i||i.exp<Date.now())no(403,'invite');if(this.q('SELECT count(*) n FROM mem').one().n>=MAXMEM)no(429,'members');
  this.q('DELETE FROM inv WHERE h=?',ih);const id=this.add(h,i.role,name);this.tell();return{id,role:i.role,now:Date.now()}}
 members(me){return{list:this.q('SELECT id,role,name,created,last FROM mem ORDER BY created').toArray().map(m=>({...m,me:m.id===me.id}))}}
 role(me,b){if(me.role!=='owner')no(403,'role');if(!['edit','view'].includes(b.role)||b.id===me.id)no(400,'role');this.q('UPDATE mem SET role=? WHERE id=?',b.role,String(b.id));this.tell();return{ok:1}}
 kick(id){for(const w of this.ctx.getWebSockets(id))try{w.close(4001,'removed')}catch(e){}}
 remove(me,b){if(me.role!=='owner')no(403,'role');if(b.id===me.id)no(400,'self');this.q('DELETE FROM mem WHERE id=?',String(b.id));this.kick(String(b.id));this.tell();return{ok:1}}
 // cambia la chiave d'accesso di chi chiama: serve quando si scollega un dispositivo perso, che conosceva quella vecchia
 token(me,b){if(!str(b.h,64,/^[0-9a-f]{64}$/))no(400,'token');this.q('UPDATE mem SET h=? WHERE id=?',b.h,me.id);this.kick(me.id);return{ok:1}}
 // chi esce non cancella il lavoro degli altri: se era l'unico proprietario, il posto passa a chi c'è da più tempo. L'ultimo che esce cancella tutto
 async leave(me){this.q('DELETE FROM mem WHERE id=?',me.id);this.kick(me.id);const L=this.q('SELECT id,role FROM mem ORDER BY created').toArray();if(!L.length)return this.destroy({role:'owner'});
  if(!L.some(m=>m.role==='owner'))this.q("UPDATE mem SET role='owner' WHERE id=?",(L.find(m=>m.role==='edit')||L[0]).id);this.tell();return{ok:1}}
 async destroy(me){if(me.role!=='owner')no(403,'role');for(const w of this.ctx.getWebSockets())try{w.close(4004,'gone')}catch(e){}await this.wipe();return{ok:1}}
 async wipe(){await this.ctx.storage.deleteAlarm();await this.ctx.storage.deleteAll();this.init()}
 // una stanza che nessuno usa da un anno si cancella da sola
 async alarm(){if(this.meta('blob',''))return this.wipe();const last=this.q('SELECT max(last) m FROM mem').one().m||0;if(Date.now()-last>KEEP)return this.wipe();await this.ctx.storage.setAlarm(Date.now()+30*DAY)}

 // ===== scambio: riceve le modifiche nuove e restituisce quelle degli altri. Per ogni voce vale la modifica più recente
 sync(me,b){const now=Date.now(),puts=Array.isArray(b.puts)?b.puts:[];let since=Math.max(0,+b.since||0),seq=+this.meta('seq');const mine=new Set();
  if(puts.length){if(me.role==='view')no(403,'view');if(puts.length>MAXPUT)no(413,'many');
   for(const p of puts)if(!p||!str(p.id,40,/^[\w-]{16,40}$/)||!Number.isSafeInteger(p.t)||p.t<0||!str(p.d,24,/^[\w-]+$/)||!str(p.v,MAXV,B64))no(400,'rec');
   if(puts.some(p=>p.t>now+SKEW))no(409,'clock');
   this.ctx.storage.transactionSync(()=>{let size=+this.meta('size'),n=0;
    for(const p of puts){const o=this.q('SELECT t,d,length(v) l FROM rec WHERE id=?',p.id).toArray()[0];if(o&&(o.t>p.t||(o.t===p.t&&o.d>=p.d)))continue;
     size+=p.v.length-(o?.l||0);if(size>MAXROOM)no(413,'full');this.q('INSERT INTO rec VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET t=excluded.t,d=excluded.d,seq=excluded.seq,v=excluded.v',p.id,p.t,p.d,++seq,p.v);mine.add(p.id);n++}
    if(n){this.setMeta('seq',seq);this.setMeta('size',size)}});
   if(mine.size)this.tell(seq,b.s)}
  const recs=[];let to=since,bytes=0,more=false;
  for(const r of this.q('SELECT id,t,d,seq,v FROM rec WHERE seq>? ORDER BY seq LIMIT ?',since,PAGE+1)){if(recs.length>=PAGE||(bytes&&bytes+r.v.length>PAGEB)){more=true;break}to=r.seq;if(mine.has(r.id))continue;bytes+=r.v.length;recs.push(r)}
  return{now,seq:to,recs,more,role:me.role}}

 // ===== avvisi in tempo reale: dice solo «c'è qualcosa di nuovo», mai che cosa
 tell(seq=0,skip=''){const m=JSON.stringify({seq});for(const w of this.ctx.getWebSockets())try{if(!skip||w.deserializeAttachment()?.s!==skip)w.send(m)}catch(e){}}
 async live(rq){const P=(rq.headers.get('sec-websocket-protocol')||'').split(',').map(s=>s.trim());if(P[0]!=='whole1'||!TOK.test(P[1]||''))no(401,'token');const me=this.who(await sha(P[1]));
  const[c,s]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(s,[me.id]);s.serializeAttachment({s:str(P[2],24,/^[\w-]+$/)?P[2]:''});return new Response(null,{status:101,webSocket:c,headers:{'sec-websocket-protocol':'whole1'}})}
 webSocketMessage(){}
 webSocketClose(w,code){try{w.close(code===1005||code===1006?1000:code)}catch(e){}}
}

export default{async fetch(rq,env){
 if(rq.method==='OPTIONS')return new Response(null,{status:204,headers:CORS});
 const p=new URL(rq.url).pathname,m=/^\/v1\/([ri])\/([\w-]{22})\/([a-z]{2,12})$/.exec(p);if(!m)return p==='/'?(env.ASSETS?env.ASSETS.fetch(new Request(new URL('/index.html',rq.url))):new Response('WHOLE sync',{headers:CORS})):J({err:'path'},404);
 const ws=rq.headers.get('upgrade')==='websocket';if(ws?m[3]!=='live':rq.method!=='POST')return J({err:'method'},405);
 if(+(rq.headers.get('content-length')||0)>12e6)return J({err:'many'},413);
 const ip=rq.headers.get('cf-connecting-ip')||'x',rl=m[1]==='i'||m[3]==='create'||m[3]==='join'?env.RL_NEW:env.RL_ALL;if(rl&&!(await rl.limit({key:ip})).success)return J({err:'slow'},429);
 const ns=env.JURISDICTION?env.ROOM.jurisdiction(env.JURISDICTION):env.ROOM;
 try{return await ns.get(ns.idFromName(m[1]+':'+m[2])).fetch(rq)}catch(e){return J({err:'server'},503)}}};
