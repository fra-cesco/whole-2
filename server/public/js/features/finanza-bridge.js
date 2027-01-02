// WHOLE 3.0 · js/features/finanza-bridge.js
// ===== Finanza: ponte tra WHOLE e il motore incorporato (js/features/finanza/engine.js)
const KB_OLD=new Set(['azioni','etf','obbligazioni','btp','altri','operazioni','proventi','versamenti','realizzi','storico','movimenti','conti','budget','ricorrenti','previste','obiettivi','sfide','gruppi','spese-gruppo','liste','desideri']);
const KB_IN=['Stipendio/Pensione','Interessi','Cashback','Rimborsi','Regali ricevuti'],KB_OUT=['Casa e utenze','Spesa alimentare','Abbonamenti','Trasporti','Salute','Svago','Commissioni e costi'];
const KB_CMAP={'Casa':'Casa e utenze','Utenze':'Casa e utenze','Affitto':'Casa e utenze','Stipendio':'Stipendio/Pensione','Spesa':'Spesa alimentare','Alimentari':'Spesa alimentare','Spesa alimentare':'Spesa alimentare','Trasporti':'Trasporti','Auto':'Trasporti','Salute':'Salute','Svago':'Svago','Tempo libero':'Svago','Abbonamenti':'Abbonamenti','Commissioni e costi':'Commissioni e costi','Cashback':'Cashback','Rimborsi':'Rimborsi','Interessi':'Interessi','Dividendi':'Interessi','Regali ricevuti':'Regali ricevuti'};
const kbDef=()=>({acc:[{id:'a1',name:'Banca',type:'corrente',bal:0,fee:{}},{id:'a2',name:'Portafoglio',type:'contanti',bal:0,fee:{}}],tx:[],rec:[],inv:[]});
window.WHOLE={accRen:(S,da,a)=>contoRinominato(S,da,a),copy:(t,m)=>copyText(t,m),dl:(n,t,ty)=>dlFile(n,t,ty),ask:(m,o)=>ask(m,o),name:()=>Vault.me()?.name||''};
// lo stato della Finanza si accetta da un backup solo se ha la forma giusta: elenchi al loro posto, date e importi validi, identificativi semplici
const kbStateOk=o=>isObj(o)&&Array.isArray(o.acc)&&o.acc.length>0&&Array.isArray(o.tx)&&['acc','tx','rec','inv','plan','ev','grp','lists','ch'].every(k=>o[k]===undefined||(Array.isArray(o[k])&&o[k].every(x=>isObj(x)&&/^[\w-]{1,120}$/.test(String(x.id)))))&&o.tx.every(t=>/^\d{4}-\d\d-\d\d$/.test(t.date)&&isFinite(t.amt));
let kbApi=null,kbT=null,kbPrevLeaf='',KBC={r:null,s:null};
const kbWin=()=>kbApi&&kbApi.S&&kbApi.S.acc?kbApi:null;
const kbLocal=()=>KV.getItem(KBK)||'';
// testo dello stato della Finanza: ricalcolato solo dopo un salvataggio (IV) o mentre il motore è a metà di una modifica
const kbRaw=()=>{const w=kbWin();return w?JSON.stringify(w.S):kbLocal()};
const kbS=()=>{const r=kbRaw();if(KBC.r===r)return KBC.s;let s=null;try{s=r?JSON.parse(r):null}catch(e){}KBC={r,s};return s};
const kbSave=()=>{clearTimeout(kbT);kbT=setTimeout(()=>{const r=kbRaw();if(r)KV.setItem(KBK,r)},400)};
function kbMut(fn){const w=kbWin();if(w){if(fn(w.S)===false)return;w.save();try{w.render()}catch(e){}return}
 const s=JSON.parse(JSON.stringify(kbS()||kbDef()));if(fn(s)===false)return;KBC={r:null,s:null};KV.setItem(KBK,JSON.stringify(s))}
// i dati della Finanza sono cambiati fuori dal motore (backup ripristinato, altra scheda): il motore li rilegge
function kbReload(){KBC={r:null,s:null};if(!kbApi)return;const r=kbLocal();try{kbApi.S=r?JSON.parse(r):kbDef();kbApi.ensure();kbApi.render()}catch(e){}}
const kbAccId=(S,n)=>{const a=S.acc.find(a=>a.name===n&&!a.closed)||S.acc.find(a=>a.name===n)||S.acc.find(a=>!a.closed)||S.acc[0];return a?.id};
function kbCat(S,c,inc){S.cats=S.cats||[];S.icats=S.icats||[];let k=KB_CMAP[c]||c||(inc?'Rimborsi':'Altro');for(let g=0;S.ren?.[k]&&g<10;g++)k=S.ren[k]; // categoria rinominata nella Finanza
 if(![...KB_IN,...KB_OUT,...S.cats,...S.icats].includes(k))(inc?S.icats:S.cats).push(k);return k}
const kbTxOf=(S,x,id)=>{const type=x.tipo==='Entrata'?'in':x.tipo==='Giroconto'?'tr':'out';const t={id,date:x.data||today(),type,amt:Math.round(num(x.imp)*100)/100,acc:kbAccId(S,x.conto),note:x.desc||x.cat||''};
 if(type==='tr'){t.to=kbAccId(S,x.verso);t.cat='Giroconto'}else t.cat=kbCat(S,x.cat,type==='in');return t};
// le spese registrate nelle altre sezioni (casa, auto, viaggi, salute, studio, lavoro, regali…) finiscono tra i movimenti della Finanza
const kbSig=x=>[x.data,x.tipo,x.imp,x.conto,x.verso,x.cat,x.desc].join('|');
// voce già registrata: cambia solo ciò che è cambiato nella sezione, così conto e categoria corretti nella Finanza restano
function kbDiff(S,sig,x,t){const v=String(sig||'').split('|');if(v.length!==7||v[1]!==String(x.tipo))return t;const n={...t},eq=(i,k)=>v[i]===String(x[k]??'');
 if(eq(0,'data'))delete n.date;if(eq(2,'imp'))delete n.amt;if(eq(3,'conto'))delete n.acc;if(eq(4,'verso'))delete n.to;if(eq(5,'cat'))delete n.cat;if(eq(6,'desc')&&(x.desc||eq(5,'cat')))delete n.note;return n}
function kbWant(){const w={};for(const x of of('movimenti')){if(!x.src)continue;const so=items.get(x.src);if(so?KB_OLD.has(so.leaf):!Sync.part())continue;w['w-'+x.id]=x}return w}
function kbMirror(){if(!ready)return;const want=kbWant(),s=kbS()||{},seen=s.whole||{};let ch=false;
 for(const[id,x]of Object.entries(want))if(seen[id]!==kbSig(x)){ch=true;break}
 if(!ch)for(const id of Object.keys(seen))if(!want[id]){ch=true;break}
 if(!ch)return;
 kbMut(S=>{S.whole=S.whole||{};S.tx=S.tx||[];
  for(const[id,x]of Object.entries(want)){const g=kbSig(x);if(S.whole[id]===g)continue;const t=kbTxOf(S,x,id);const i=S.tx.findIndex(y=>y.id===id);if(i>=0)S.tx[i]={...S.tx[i],...kbDiff(S,S.whole[id],x,t)};else S.tx.push(t);S.whole[id]=g}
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
  for(const x of of('movimenti').sort((a,b)=>(a.ts||0)-(b.ts||0))){if(x.src&&!KB_OLD.has(items.get(x.src)?.leaf))continue;const id='wm-'+x.id;if(S.tx.some(t=>t.id===id))continue;S.tx.push(kbTxOf(S,x,id));nt++}
  const FQ={Settimanale:'w',Mensile:'m',Trimestrale:'q',Annuale:'a'};
  for(const r of of('ricorrenti')){const id='wr-'+r.id;if(S.rec.some(x=>x.id===id))continue;let st;try{st=recDue(r)}catch(e){st=null}const gd=num(r.giorno);if(gd&&(!st||st<=today())){const t=today();const mk=m=>{const b=addM(t.slice(0,7)+'-01',m);const last=new Date(+b.slice(0,4),+b.slice(5,7),0).getDate();return b.slice(0,8)+p2(Math.min(gd,last))};st=mk(0);if(st<=t)st=mk(1)}if(!st||st<=today())st=addD(today(),1);
   const dir=r.tipo==='Entrata'?'in':'out';S.rec.push({id,name:r.desc||r.cat||'Ricorrente',kind:'',dir,amt:num(r.imp),acc:kbAccId(S,r.conto),cat:kbCat(S,r.cat,dir==='in'),freq:FQ[r.freq]||'m',start:st,n:0});nr++}});
 cfg={...cfg,kbImp:today()};putCfg();render();toast(`Importati in Finanza: ${quanti(na,'conto','conti')}, ${quanti(nt,'movimento','movimenti')} e ${quanti(nr,'ricorrente','ricorrenti')}`,false)}
// spese di un gruppo arrivate da altre persone: il motore registra la mia quota tra i movimenti, anche se la Finanza non è aperta
let kbPT=null;function kbPend(){clearTimeout(kbPT);kbPT=setTimeout(()=>{if(!ready||!(kbS()?.grp||[]).some(g=>g.pend))return;if(kbApi)return kbApi.gPend();kbLoad(()=>{kbBoot(true);kbApi?.gPend()})},50)}
let kbKo=false;
function kbBoot(bg){if(kbApi||kbKo)return;let wrap=$('kb-wrap');if(!wrap){wrap=document.createElement('div');wrap.id='kb-wrap';wrap.hidden=!!bg;$('z-b').append(wrap)}
 try{kbApi=finBoot(wrap);$('p-tx').append($('p-rec'))}catch(e){kbKo=true;console.warn('finanza',e);wrap.innerHTML='<p class="note" role="alert">La Finanza non si è aperta: forse i file dell’app su questo dispositivo sono incompleti. I tuoi dati sono al sicuro.<br><small>Dettaglio: '+esc(String(e?.message||e).slice(0,160))+'</small></p><p><button type="button" class="btn" data-appfix>Ripara e riapri</button></p>';return}
 kbNumWatch(wrap);
 kbApi.onNav(t=>{kbTop();try{kbOnTab(t)}catch(e){}});kbApi.onSave(()=>{kbSave();kbRefreshSoon()});if(!bg)kbGoTab();kbMirror();kbApi.gPend()}
// riquadro con l'app: il motore (≈270 KB) si scarica solo la prima volta che si apre la Finanza
let kbLoading=null;
function kbLoad(cb){const wrap=$('kb-wrap');if(wrap&&!wrap.firstChild)wrap.innerHTML='<p class="note" role="status">Carico la Finanza…</p>';
 const get=(tag,attrs)=>new Promise((res,rej)=>{const el=Object.assign(document.createElement(tag),attrs,{onload:res,onerror:rej});document.head.appendChild(el)});
 if(!kbLoading)kbLoading=Promise.all([get('link',{rel:'stylesheet',href:'css/finanza.css'}),get('script',{src:'js/features/finanza/engine.js'})]);
 kbLoading.then(()=>{if(wrap)wrap.querySelector('.note')?.remove();cb()},()=>{kbLoading=null;if(wrap)wrap.innerHTML='<p class="note" role="alert">Non riesco a caricare la Finanza. Controlla la connessione e riapri la sezione.</p>'})}
function kbShow(leaf){const on=!!FIN_TAB[leaf];let wrap=$('kb-wrap');
 if(!on){if(wrap)wrap.hidden=true;kbPrevLeaf='';return}
 if(!wrap){wrap=document.createElement('div');wrap.id='kb-wrap';$('z-b').append(wrap)}
 wrap.hidden=false;
 if(!kbApi){if(typeof finBoot!=='function'){kbLoad(()=>{const cur=state.area?.k==='finanza'&&!$('v-area').hidden&&curLeaf();if(cur&&FIN_TAB[cur])kbShow(cur)});return}
   kbBoot();if(!kbApi)return}
 if(kbPrevLeaf!==leaf){kbPrevLeaf=leaf;kbGoTab()}}

// ===== campi numerici della Finanza: su Android un <input type=number> perde la virgola («3,5» → vuoto o 35).
// Li trasformo in campi di testo con tastiera decimale; il motore continua a leggere il valore con il punto.
const KB_VAL=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
const kbNorm=v=>{v=String(v??'').replace(/[\s€%]/g,'').replace(/−/g,'-');if(v.includes(','))v=v.replace(/\./g,'').replace(',','.');else if(/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(v))v=v.replace(/\./g,'');return/^-?(\d+\.?\d*|\.\d+)$/.test(v)?v:''};
const kbShow2=v=>{v=String(v??'');return/^-?\d+(\.\d+)?$/.test(v)?v.replace('.',','):v};
function kbNumFix(el){if(el.dataset.kbnum||el.id==='mAmt')return;el.dataset.kbnum='1';const cur=KB_VAL.get.call(el);
 el.type='text';if(!el.inputMode||el.inputMode==='numeric')el.inputMode='decimal';el.autocomplete='off';
 Object.defineProperty(el,'value',{configurable:true,get(){return kbNorm(KB_VAL.get.call(this))},set(x){KB_VAL.set.call(this,kbShow2(x))}});
 if(cur!=='')el.value=cur;const min=el.min===''?null:+el.min,max=el.max===''?null:+el.max;
 // il campo di testo non controlla più minimo, massimo e lettere: lo faccio io, con lo stesso avviso del browser
 el.addEventListener('input',()=>{const raw=KB_VAL.get.call(el).trim(),v=kbNorm(raw);el.setCustomValidity(raw&&v===''?'Scrivi un numero, per esempio 12,50.':min!==null&&v!==''&&+v<min?'Il valore non può essere minore di '+min+'.':max!==null&&v!==''&&+v>max?'Il valore non può essere maggiore di '+max+'.':'')})}
function kbNumWatch(root){const fix=n=>{if(n.nodeType!==1)return;if(n.matches('input[type=number]'))kbNumFix(n);n.querySelectorAll?.('input[type=number]').forEach(kbNumFix)};
 fix(root);new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)fix(n)}).observe(root,{childList:true,subtree:true})}
// ===== quando la Finanza salva: aggiorna subito i numeri di WHOLE intorno (intestazione e riepilogo sopra la Finanza)
let kbRT=null;const kbRefreshSoon=()=>{clearTimeout(kbRT);kbRT=setTimeout(kbRefresh,120)};
function kbRefresh(){if(!state.area||state.area.k!=='finanza'||$('v-area').hidden)return;KBC={r:null,s:null};const leaf=curLeaf();
 $('a-kpis').innerHTML=kpis('finanza').map(([l,v])=>`<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('');
 const f=EXTRA[leaf]||EXTRA[curSub().k];if(f&&!document.activeElement?.closest('[data-gx]'))extra(f(leaf))}
// ===== Finanza nel documento: porta la sezione in vista quando cambia scheda
function kbTop(){const wr=$('kb-wrap');if(!wr||document.body.classList.contains('sheet'))return;const t=wr.getBoundingClientRect().top;const off=(document.querySelector('.appbar')?.offsetHeight||0)+8;if(t<off)scrollBy(0,t-off)}
function kbGoTab(){const w=kbWin();if(!w)return;const want=FIN_TAB[kbPrevLeaf]||'home';if(w.tab!==want&&!(want==='tx'&&w.tab==='rec')){w.tab=want;try{w.render()}catch(e){}}}
EXTRA['fin-home']=()=>{const n=kbOldN();return(n&&!C('kbImp','')?`<div class="box" style="margin-bottom:12px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap"><p style="margin:0">Nella versione precedente della Finanza hai ${n} tra conti, movimenti e ricorrenti: portali qui con un tocco.</p><button type="button" class="btn sm" id="kb-imp">Importa</button></div>`:'')+`<div class="sum" style="margin-bottom:12px">${det730Box()}</div>`};
document.addEventListener('click',e=>{if(e.target.id==='kb-imp')kbImport()});
// ===== Asset: riepilogo dal portafoglio della Finanza (non dai vecchi elenchi azioni/ETF/obbligazioni)
const KB_OLDINV={azioni:'Azioni',etf:'ETF e fondi',obbligazioni:'Obbligazioni',btp:'Titoli di Stato',altri:'Altro'};
const kbOldInv=()=>Object.keys(KB_OLDINV).flatMap(l=>of(l)).filter(x=>num(x.val)>0);
function kbImportInv(){let n=0;kbMut(S=>{S.inv=S.inv||[];
 for(const x of kbOldInv()){const id='wi-'+x.id;if(S.inv.some(i=>i.id===id))continue;const val=num(x.val),q=num(x.qty)>0?num(x.qty):1;
  const cost=num(x.pmc)>0?num(x.pmc):num(x.inv)>0?num(x.inv)/q:val/q,px=val/q,dy=num(x.div)>0?num(x.div)/val*100:num(x.ced);
  const type=x.leaf==='altri'&&ITY_OK(x.tipo)?x.tipo:KB_OLDINV[x.leaf];
  const p={id,name:x.nome||'Investimento',type,px,qty:0,cost:0,isin:x.isin||'',ops:[{id:'wio-'+x.id,date:x.agg||today(),type:'buy',q,p:cost,fee:0,init:1}]};
  if(dy>0){p.dv=true;p.dy=Math.round(dy*100)/100;p.df=x.leaf==='btp'||x.leaf==='obbligazioni'?'s':'a'}
  p.qty=q;p.cost=cost;S.inv.push(p);n++}});
 cfg={...cfg,kbInvImp:today()};putCfg();render();toast(n?`Portati nel portafoglio della Finanza: ${n} investimenti`:'Erano già tutti nel portafoglio',false)}
const ITY_OK=t=>['ETF e fondi','Azioni','Obbligazioni','Titoli di Stato','Fondo pensione','Criptovalute','Forex','Valute (FIAT)','Peer to peer lending','Crowdfunding','Oro e materie prime','Immobiliare (REIT)','Private equity','Polizze e gestioni','Altro'].includes(t);
EXTRA['fin-inv']=()=>{const K=kbNums()||{liq:0,ex:0,inv:0,cost:0,ren:0,npos:0};const g=K.inv-K.cost,imm=sumVal(['immobili']),vei=sumVal(['veicoli']),deb=debTot();
 const old=kbOldInv(),oldTot=old.reduce((s,x)=>s+num(x.val),0);
 const imp=old.length&&!C('kbInvImp','')?`<div class="box" style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap"><p style="margin:0">Nella versione precedente avevi ${old.length} investimenti per ${eur.format(oldTot)} che non sono nel portafoglio: portali qui con un tocco.</p><button type="button" class="btn sm" id="kb-impinv">Importa</button></div>`:'';
 return`<div class="sum" style="margin-bottom:12px">${imp}<div class="box"><h3>Portafoglio</h3><p class="big">${eur.format(K.inv)}</p>${K.cost?`<p>${pl(g)} <span class="mutd">${pct(g/K.cost*100)} su ${eur.format(K.cost)} investiti</span></p>`:''}<p class="mutd">${K.npos?`${K.npos} ${K.npos===1?'posizione':'posizioni'}`:'Nessuna posizione: aggiungila con «+ Nuovo» qui sotto'}${K.ren?` · rendita stimata ${eur.format(K.ren)} l’anno netti`:''}</p></div>
 <div class="box"><h3>Patrimonio netto</h3><p class="big">${eur.format(patrimonio())}</p><dl><div><dt>Liquidità</dt><dd>${eur.format(K.liq)}</dd></div>${K.ex?`<div><dt>Conti fuori dalla liquidità</dt><dd>${eur.format(K.ex)}</dd></div>`:''}<div><dt>Investimenti</dt><dd>${eur.format(K.inv)}</dd></div>${imm?`<div><dt>Immobili</dt><dd>${eur.format(imm)}</dd></div>`:''}${vei?`<div><dt>Veicoli</dt><dd>${eur.format(vei)}</dd></div>`:''}${deb?`<div><dt>Debiti</dt><dd class="neg">−${eur.format(deb)}</dd></div>`:''}</dl></div></div>`};
document.addEventListener('click',e=>{if(e.target.id==='kb-impinv')kbImportInv()});
// entrate, uscite e investito di un mese («2027-01») o di un anno («2027»), come nel Riepilogo della Finanza
function kbFlow(p){const S=kbS(),t=today();let i=0,o=0,v=0;for(const x of S?.tx||[]){if(!x.date.startsWith(p)||x.date>t)continue;if(x.cat==='Investimenti'||x.cat==='Spiccioli investiti'){v+=x.type==='out'?x.amt:x.type==='in'?-x.amt:0;continue}if(x.type==='in')i+=x.amt;else if(x.type==='out')o+=x.amt}return{i,o,v}}
// numeri della Finanza per la ruota, l'hub e l'agenda
function kbNums(){const S=kbS();if(!S||!S.acc)return null;const t=today(),m=t.slice(0,7);const bOf=a=>{let b=+a.bal||0;for(const x of S.tx||[]){if(x.date>t)continue;if(x.type==='in'&&x.acc===a.id)b+=x.amt;else if(x.type==='out'&&x.acc===a.id)b-=x.amt;else if(x.type==='tr'){if(x.acc===a.id)b-=x.amt;if(x.to===a.id)b+=x.amt}}return b};const out=a=>!!(a.fee?.noliq||(a.gid&&(S.grp||[]).some(g=>g.id===a.gid&&g.noliq)));
 // quote già comprese nel saldo del conto: tolte dalla sua liquidità, contano tra gli investimenti
 const lb=a=>{const b=bOf(a),v=(S.inv||[]).filter(i=>i.acc===a.id&&i.inSaldo).reduce((s,i)=>s+(+i.qty||0)*(+i.px||0),0);return v&&b>0?Math.max(0,b-v):b};
 const liq=S.acc.reduce((s,a)=>s+(out(a)?0:lb(a)),0),ex=S.acc.reduce((s,a)=>s+(out(a)?lb(a):0),0);
 const inv=(S.inv||[]).reduce((s,i)=>s+(+i.qty||0)*(+i.px||0),0),cost=(S.inv||[]).reduce((s,i)=>s+(+i.qty||0)*(+i.cost||0),0);
 // rendita annua netta stimata: cedole e dividendi delle posizioni a distribuzione (aliquota × valore, meno la ritenuta)
 const ren=(S.inv||[]).reduce((s,i)=>i.dv&&+i.dy>0?s+(+i.qty||0)*(+i.px||0)*(+i.dy)/100*(1-(i.dt==null?26:+i.dt)/100):s,0);
 const fl=kbFlow;
 const pm=addM(t.slice(0,7)+'-01',-1).slice(0,7);return{liq,ex,inv,cost,ren,npos:(S.inv||[]).filter(i=>(+i.qty||0)>0).length,m:fl(m),p:fl(pm)}}
function kbDue(from,to){const S=kbS();if(!S)return[];const out=[];const iso=d=>ymd(d);
 for(const r of S.rec||[]){let n=r.n||0,g=0,d;const at=k=>{if(r.freq==='w'){const x=pd(r.start);x.setDate(x.getDate()+7*k);return iso(x)}return addM(r.start,k*({m:1,q:3,a:12}[r.freq]||1))};while((d=at(n))<=to&&g++<400){if(d>=from&&d>today())out.push([d,(r.dir==='in'?'Entrata: ':'Pagamento: ')+r.name+' '+eur2.format(+r.amt||0),'fin-cal']);n++}}
 for(const p of S.plan||[])if(p.due>=from&&p.due<=to)out.push([p.due,'Spesa prevista: '+p.name,'fin-cal']);
 // eventi del calendario, anche quelli che si ripetono ogni settimana, mese o anno
 for(const e of S.ev||[]){if(!e.d)continue;const at=k=>e.rep==='w'?addD(e.d,7*k):addM(e.d,k*(e.rep==='a'?12:1));let n=0,d;if(e.rep&&e.d<from)n=Math.max(0,Math.floor(daysBetween(e.d,from)/({w:7,a:366}[e.rep]||31)));
  for(let g=0;(d=at(n))<=to&&g<400;g++,n++){if(d>=from&&(!e.rep||d>=today()))out.push([d,e.t,'fin-cal']);if(!e.rep)break}}
 return out}

Object.assign(L,{'fin-home':{n:'Panoramica',custom:true,f:[]},'fin-tx':{n:'Movimenti',custom:true,f:[]},'fin-acc':{n:'Conti',custom:true,f:[]},'fin-cal':{n:'Calendario',custom:true,f:[]},'fin-app':{n:'Altro',custom:true,f:[]},'fin-inv':{n:'Investimenti',custom:true,f:[]}});
const FIN_TAB={'fin-home':'home','fin-tx':'tx','fin-acc':'acc','fin-cal':'cal','fin-app':'app','fin-inv':'inv'},TAB_FIN={home:'fin-home',tx:'fin-tx',rec:'fin-tx',acc:'fin-acc',cal:'fin-cal',app:'fin-app',inv:'fin-inv'};
function kbOnTab(t){const lf=TAB_FIN[t];if(!lf||$('kb-wrap')?.hidden||!state.area||state.area.k!=='finanza'||kbPrevLeaf===lf)return;kbPrevLeaf=lf;const sk=lf==='fin-inv'?'asset':'cashflow';state.sub.finanza=sk;state.leaf[sk]=lf;reset();area()}
const kbCats=()=>{const S=kbS();return S?[...KB_OUT,...(S.cats||[]),...KB_IN,...(S.icats||[])].filter(c=>!(S.hidden||[]).includes(c)):cats()};

