// WHOLE 2.0 · js/app.js
// ===== render
function render(){if(ready){lockCheck();if(!kbBooted)kbBoot();debMigra();kbMirrorSoon()}if(state.hab)habs();else if(state.area)area();else hub();
 $('status').textContent=mode==='db'?'I dati sono salvati nel tuo account e li vedi solo tu.':mode==='local'?'I dati sono salvati solo in questo browser: usa il backup nell’hub per conservarli.':ready?'':'Caricamento dei tuoi dati…'}

// ===== eventi
let last=null,tT=null;
function toast(msg,undo){$('t-msg').textContent=msg;$('t-undo').hidden=!undo;$('toast').hidden=false;clearTimeout(tT);tT=setTimeout(()=>$('toast').hidden=true,5000)}
$('sliders').addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;scores={...scores,[k]:+e.target.value};e.target.style.setProperty('--p',e.target.value*10+'%');$('o-'+k).innerHTML=outTxt(k);wheel();putScores()});
$('wheel').addEventListener('click',e=>{const a=e.target.closest('[data-s]');if(a){const s=SUBS.find(x=>x.k===a.dataset.s);go(s.l[0])}});
$('agenda').addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(a){e.preventDefault();go(a.dataset.go)}const j=e.target.closest('[data-jump]');if(j){e.preventDefault();const el=$(j.dataset.jump);el.scrollIntoView({block:'center'});(j.dataset.jump==='ruota'?$('rv-nota'):el).focus()}});
$('a-subs').addEventListener('click',e=>{const b=e.target.closest('[data-sub]');if(!b)return;state.sub[state.area.k]=b.dataset.sub;reset();area()});
$('a-leaves').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;state.leaf[curSub().k]=b.dataset.l;reset();area()});
function reset(){state.edit=null;state.q='';state.tag='';$('q').value='';$('out').hidden=true}
$('a-cfg').addEventListener('change',e=>{const k=e.target.dataset.c;if(!k)return;if(k==='durata'){const od=num(C('durata','3'))||3;if(num(C('cfuTot',180))===od*60)cfg={...cfg,cfuTot:num(e.target.value)*60}}cfg={...cfg,[k]:e.target.value};state.cfgOpen=true;putCfg();area()});
$('a-cfg').addEventListener('toggle',e=>{state.cfgOpen=e.target.open},true);
$('q').addEventListener('input',e=>{state.q=e.target.value;list(curLeaf(),L[curLeaf()])});
$('chips').addEventListener('click',e=>{const b=e.target.closest('[data-tag]');if(!b)return;state.tag=b.dataset.tag;list(curLeaf(),L[curLeaf()])});
$('tools').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)TOOLS[curLeaf()][+b.dataset.t][1]()});
const calcV=v=>{const e=String(v).replace(/\s/g,'').replace(/(\d)\.(?=\d{3}(\D|$))/g,'$1').replace(/,/g,'.');if(/^[\d.+\-*/()]+$/.test(e)&&/\d[+\-*/]/.test(e)){try{const r=Function('"use strict";return('+e+')')();if(isFinite(r))return Math.round(r*100)/100}catch(x){}}return num(e)};
function readForm(p,leaf,old){const def=L[leaf];const o={...(old||{}),leaf};
 for(const f of def.f){delete o[f[0]];const el=$(p+f[0]);if(!el)continue;if(f[2]==='c'){if(el.checked)o[f[0]]=true;continue}const v=el.value.trim();if(v!=='')o[f[0]]='nm'.includes(f[2])?calcV(v):v}
 return def.f.every(f=>!has(o[f[0]])||(!def.any&&['s','d','c','h'].includes(f[2])))?null:o}
$('f').addEventListener('submit',e=>{e.preventDefault();if(!ready)return;const leaf=curLeaf(),def=L[leaf];
 const old=state.edit&&items.get(state.edit);const o=readForm('f-',leaf,old);
 if(!o){$('f-msg').textContent='Compila almeno un campo di testo o un numero.';return}
 if(leaf==='farmaci'&&!old&&!o.dal){$('f-msg').textContent='Indica da quando prendi il farmaco: serve per calcolare bene l’aderenza.';$('f-dal')?.focus();return}
 HOOK[leaf]?.(o,old);o.ts=old?.ts||Date.now();const id=state.edit||uid();state.edit=null;if(leaf==='casa'&&old?.ultima&&old.ultima!==o.ultima&&items.has('mv-'+id+'-'+old.ultima))del('mv-'+id+'-'+old.ultima);syncMv(id,o);put(id,o);POST[leaf]?.(id,o,old)});
$('f').addEventListener('click',e=>{if(e.target.id==='f-cancel'){state.edit=null;area()}});
$('v-area').addEventListener('input',e=>{if(e.target.id==='gt-kg'||e.target.id==='gt-1rm')gymCalc();if(e.target.id==='af-p'){const v=calcV(e.target.value);$('af-r').textContent=v>0?'Potrai permettertelo: '+affordShort(v)+'.':''}});
$('v-area').addEventListener('change',e=>{if(e.target.id==='gt-ex'){const o=e.target.selectedOptions[0];if(o&&o.dataset.orm){$('gt-1rm').value=Math.round(num(o.dataset.orm)*2)/2;gymCalc()}}});
$('v-area').addEventListener('click',e=>{const t=e.target;if(t.closest?.('#fin'))return; // la Finanza ha i suoi pulsanti (data-e, data-d, data-a…): non vanno letti come quelli di WHOLE

 if(t.id==='rt-go'){const c=$('rt-c').value,v=calcV($('rt-v').value),d=v-(bals()[c]||0);if(!$('rt-v').value.trim())return;if(Math.abs(d)<0.005)return toast('Il saldo è già corretto',false);put(uid(),{leaf:'movimenti',data:today(),tipo:d>0?'Entrata':'Uscita',imp:Math.round(Math.abs(d)*100)/100,conto:c,cat:'Rettifica saldo',desc:'Rettifica del saldo',ts:Date.now()});toast('Saldo di «'+c+'» rettificato',false);return}
 if(t.dataset.gsx){const[g,f,to,v]=t.dataset.gsx.split('|');const o={leaf:'spese-gruppo',gruppo:g,tipo:'Rimborso',data:today(),desc:'Pareggio',imp:+v,pag:f,tra:to,ts:Date.now()};const id=uid();syncMv(id,o);put(id,o);toast('Pagamento registrato: '+f+' → '+to,false);return}
 if(t.dataset.rest!==undefined){startRest(+t.dataset.rest);return}
 if(t.dataset.tdee){cfg={...cfg,kcal:+t.dataset.tdee};putCfg();render();toast('Nuovo obiettivo: '+t.dataset.tdee+' kcal',false);return}
 if(t.id==='fast-go'){cfg={...cfg,fastStart:Date.now()};putCfg();render();return}
 if(t.id==='fast-stop'){const st=num(C('fastStart',0));if(st){put(uid(),{leaf:'digiuni',inizio:new Date(st).toISOString(),fine:new Date().toISOString(),ore:Math.round((Date.now()-st)/36e5*10)/10,ts:Date.now()},1)}cfg={...cfg,fastStart:0};putCfg();render();return}
 if(t.dataset.addric!==undefined){const g=SG[+t.dataset.addric];if(g){put(uid(),{leaf:'ricorrenti',desc:g.desc,tipo:'Uscita',imp:g.imp,cat:g.cat,conto:g.conto,giorno:Math.min(28,g.giorno||1),gen:mo(),ts:Date.now()});toast('Aggiunto ai ricorrenti: '+g.desc,false)}return}
 const ed=t.dataset.e,d=t.dataset.d,a=t.dataset.a;
 if(ed){state.edit=ed;area();$('f').scrollIntoView({block:'start'});$('f').querySelector('input,select')?.focus()}
 if(d){const lk=linkedOf(d);last={id:d,obj:items.get(d),extra:lk};for(const[k]of lk)del(k);del(d);toast(lk.length?'Eliminata, anche dal cash flow':'Voce eliminata',true)}
 if(a!==undefined&&t.dataset.id){const leaf=curLeaf(),x={id:t.dataset.id,...items.get(t.dataset.id)};const r=L[leaf].acts[+a][2](x);if(r){const{id,...o}=x;const n={...o,...r};syncMv(id,n);put(id,n)}}
 if(t.dataset.seen){const x=items.get(t.dataset.seen);put(uid(),{leaf:'interazioni',data:today(),chi:x.nome,tipo:'Altro',ts:Date.now()},1);put(t.dataset.seen,{...x,last:today()})}
 if(t.id==='w-plus'||t.id==='w-min'){const k='acqua-'+today(),c=num((items.get(k)||{}).n);put(k,{leaf:'acqua',data:today(),n:Math.max(0,c+(t.id==='w-plus'?1:-1))})}});
$('v-area').addEventListener('change',e=>{const t=e.target;if(t.dataset.dose&&t.checked){const x={id:t.dataset.dose,...items.get(t.dataset.dose)};const{id,...o}=x;put(id,{...o,...takeDose(x,t.dataset.slot)})}});
$('t-undo').addEventListener('click',()=>{if(last?.neu){for(const[k]of linkedOf(last.id))del(k);del(last.id)}else{for(const[k,v]of last?.extra||[])put(k,v,1);if(last?.obj)put(last.id,last.obj)}last=null;$('toast').hidden=true});
$('qa').addEventListener('submit',e=>{e.preventDefault();if(!ready)return;const v=calcV($('qa-imp').value);if(!v){$('qa-ok').textContent='Inserisci un importo.';return}
 kbAddTx({data:today(),tipo:$('qa-tipo').value,imp:v,cat:$('qa-cat').value,conto:$('qa-conto').value||conti()[0],desc:$('qa-desc').value.trim()});render();$('qa-imp').value='';$('qa-desc').value='';$('qa-ok').textContent='Registrato in Finanza → Movimenti'});
const bkData=()=>JSON.stringify({wol:1,data:today(),items:Object.fromEntries(items),scores,cfg});
const markBk=()=>{cfg={...cfg,lastBk:today()};putCfg();bkRender();renderAgenda()};
let dlNS;try{if(window.claude?.use)claude.use('downloads').then(x=>dlNS=x,()=>dlNS=null)}catch(e){}
const DLERR={declined:'Salvataggio annullato.',rate_limited:'C’è già una richiesta di salvataggio aperta: riprova tra poco.',host_unavailable:'Qui non posso salvare file: apri l’app da un browser o usa «Copia come testo».'};
async function dlFile(name,text,type){if(dlNS){try{await dlNS.save({filename:name,data:text});return true}catch(e){const m=DLERR[e?.code]||'Il file non si può salvare qui: usa «Copia come testo».';toast(m);return false}}if(dlNS===null&&window.claude?.use){toast('Il salvataggio di file non è disponibile qui: usa «Copia come testo».');return false}legacyDl(name,text,type);return true}
function legacyDl(name,text,type){const b=new Blob([text],{type});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
$('bk-dl').addEventListener('click',async()=>{if(!ready)return;if(await dlFile('whole-backup-'+today()+'.json',bkData(),'application/json')){markBk();$('bk-msg').textContent=`File salvato: ${items.size} voci.`}});
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function kdf(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function encTxt(txt,pw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const c=await crypto.subtle.encrypt({name:'AES-GCM',iv},await kdf(pw,salt),new TextEncoder().encode(txt));return JSON.stringify({wholeEnc:1,salt:b64(salt),iv:b64(iv),data:b64(c)})}
async function decTxt(o,pw){const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(o.iv)},await kdf(pw,ub64(o.salt)),ub64(o.data));return new TextDecoder().decode(p)}
async function sha(t){return b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))}
$('bk-enc').addEventListener('click',async()=>{if(!ready)return;const pw=$('bk-pw').value;if(pw.length<6){$('bk-msg').textContent='Scegli una password di almeno 6 caratteri.';return}try{const t=await encTxt(bkData(),pw);if(await dlFile('whole-backup-cifrato-'+today()+'.json',t,'application/json')){markBk();$('bk-msg').textContent='Backup cifrato salvato. Conserva la password: senza non si apre.'}}catch(e){$('bk-msg').textContent='Cifratura non disponibile in questo browser.'}});
$('pin-set').addEventListener('click',async()=>{const v=$('pin-n').value.trim();if(v&&!/^\d{4,8}$/.test(v)){$('bk-msg').textContent='Il PIN deve avere da 4 a 8 cifre.';return}const salt=uid();cfg={...cfg,pinS:v?salt:'',pinH:v?await sha(salt+v):''};putCfg();$('pin-n').value='';try{sessionStorage.setItem('whole-unlock','1')}catch(e){}$('bk-msg').textContent=v?'PIN salvato: verrà chiesto alla prossima apertura.':'PIN tolto.'});
function lockCheck(){let u=false;try{u=sessionStorage.getItem('whole-unlock')==='1'}catch(e){}$('lock').hidden=!(C('pinH','')&&!u);if(!$('lock').hidden)$('lock-p').focus()}
$('lock-f').addEventListener('submit',async e=>{e.preventDefault();if(await sha(C('pinS','')+$('lock-p').value)===C('pinH','')){try{sessionStorage.setItem('whole-unlock','1')}catch(x){}$('lock').hidden=true;$('lock-p').value=''}else{$('lock-m').textContent='PIN errato.';$('lock-p').value=''}});
async function importText(txt){try{let o0=JSON.parse(txt);if(o0&&o0.wholeEnc){const pw=$('bk-pw').value;if(!pw){$('bk-msg').textContent='È un backup cifrato: scrivi la password in «Backup cifrato e blocco con PIN» e riprova.';$('bk-pw').closest('details').open=true;return}try{txt=await decTxt(o0,pw)}catch(e){$('bk-msg').textContent='Password errata: nessun dato è stato modificato.';return}}const o=JSON.parse(txt);if(!o||!o.items)throw 0;let n=0;for(const[k,v]of Object.entries(o.items))if(v&&typeof v==='object'&&typeof v.leaf==='string'){put(k,v,1);n++}if(o.scores){scores={...scores,...o.scores};putScores()}if(o.cfg){cfg={...cfg,...o.cfg};putCfg()}render();$('bk-msg').textContent=`Importate ${n} voci${o.data?' dal backup del '+fdate(o.data):''}. Le voci già presenti con lo stesso identificativo sono state aggiornate, le altre restano.`;$('bk-imp').hidden=true;$('bk-fw').hidden=true}catch(e){$('bk-msg').textContent='Questo non è un backup valido di WHOLE: nessun dato è stato modificato.'}}
$('bk-file').addEventListener('change',e=>{const f=e.target.files[0];if(!f||!ready)return;f.text().then(importText);e.target.value=''});
$('bk-copy').addEventListener('click',()=>{const t=bkData();const ok=()=>{$('bk-msg').textContent=`Backup copiato: ${items.size} voci.`;markBk()};try{navigator.clipboard.writeText(t).then(ok,()=>{$('bk-imp').hidden=false;$('bk-txt').value=t;$('bk-msg').textContent='Copia il testo dal riquadro.'})}catch(e){$('bk-imp').hidden=false;$('bk-txt').value=t}});
$('bk-open').addEventListener('click',()=>{$('bk-imp').hidden=false;$('bk-fw').hidden=false;$('bk-txt').value='';$('bk-txt').focus()});
$('bk-go').addEventListener('click',()=>{if(ready)importText($('bk-txt').value)});
// CSV della sezione
function csvLeaf(leaf){const def=L[leaf],rows=of(leaf).sort((a,b)=>String(b.data||b.dal||'').localeCompare(String(a.data||a.dal||'')));const q=v=>{v=String(v??'');return/[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
 const head=def.f.map(f=>f[1]);const body=rows.map(x=>def.f.map(f=>{const v=x[f[0]];if(!has(v))return'';if(f[2]==='c')return v?'sì':'';if(f[2]==='m'||f[2]==='n')return String(v).replace('.',',');return v}));
 return'\ufeff'+[head,...body].map(r=>r.map(q).join(';')).join('\r\n')}
$('tools').addEventListener('click',e=>{if(e.target.closest('[data-csv]')){const l=curLeaf();dlFile('whole-'+l+'-'+today()+'.csv',csvLeaf(l),'text/csv').then(ok=>ok&&toast(`CSV di ${L[l].n} salvato`))}});
// storico ruota: eventi
$('rv-save').addEventListener('click',()=>{if(!ready)return;if(!SUBS.some(s=>num(scores[s.k])>0)){$('rv-when').textContent='Dai prima un voto ad almeno un ambito.';return}const id='ruota-'+today();put(id,{leaf:'ruota',data:today(),s:{...scores},nota:$('rv-nota').value.trim()||(items.get(id)||{}).nota||'',ts:Date.now()});$('rv-nota').value='';toast('Valutazione salvata nello storico')});
$('rv-cmp').addEventListener('change',e=>{state.cmp=e.target.value;hub()});
$('rv-int').addEventListener('change',e=>{cfg={...cfg,rvInt:e.target.value};putCfg();hub()});
$('rv-list').addEventListener('click',e=>{const b=e.target.closest('[data-rvdel]');if(!b)return;const id=b.dataset.rvdel;last={id,obj:items.get(id)};if(state.cmp===id)state.cmp='';del(id);toast('Valutazione eliminata',true)});
// vacanza
$('vac').addEventListener('change',e=>{const k={'vac-dal':'vacDal','vac-al':'vacAl'}[e.target.id];if(!k)return;cfg={...cfg,[k]:e.target.value};if(cfg.vacDal&&!cfg.vacAl)cfg.vacAl=cfg.vacDal;putCfg();jollyCache.clear();habs()});
$('vac-off').addEventListener('click',()=>{cfg={...cfg,vacDal:'',vacAl:''};putCfg();jollyCache.clear();habs()});
// inserimento rapido
function qfRender(leaf){const def=L[leaf];$('qf-leaf').value=leaf;
 $('qf-fields').innerHTML=def.f.map(f=>input(f,f[2]==='d'&&(f[0]==='data'||f[0]==='dal')?today():'')).join('').replace(/(id|for)="f-/g,'$1="qi-').replace(/ list="dl-ex"/g,'');
 const rc=tags(C('recent',''));$('qd-rec').innerHTML=rc.filter(l=>L[l]).map(l=>`<button type="button" data-ql="${l}"${l===leaf?' aria-pressed="true"':''}>${esc(L[l].n)}</button>`).join('')}
function qOpen(){if(!ready)return;const sel=$('qf-leaf');if(!sel.options.length)sel.innerHTML=A.map(a=>`<optgroup label="${esc(a.n)}">`+a.subs.flatMap(s=>s.l.filter(l=>!L[l].custom).map(l=>`<option value="${l}">${esc(s.n)} · ${esc(L[l].n)}</option>`)).join('')+'</optgroup>').join('');
 const rc=tags(C('recent',''));const l=state.area?curLeaf():rc.find(x=>L[x])||'movimenti';$('qf-msg').textContent='';qfRender(l);$('qd').showModal();$('qf-fields').querySelector('input:not([type=date]):not([type=checkbox]),textarea,select')?.focus()}
$('fab').addEventListener('click',()=>{const w=kbWin(),wr=$('kb-wrap');if(w&&wr&&!wr.hidden&&!$('v-area').hidden){try{w.render();w.openSheet('c-tx');setTimeout(()=>{try{$('mAmt').focus()}catch(e){}},80)}catch(e){qOpen()}return}qOpen()});
document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='n'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('qd').open&&!e.target.closest('input,textarea,select,[contenteditable]')){e.preventDefault();qOpen()}});
$('qf-leaf').addEventListener('change',e=>{qfRender(e.target.value);$('qf-msg').textContent=''});
$('qd-rec').addEventListener('click',e=>{const b=e.target.closest('[data-ql]');if(b){qfRender(b.dataset.ql);$('qf-msg').textContent=''}});
$('qf-close').addEventListener('click',()=>$('qd').close());
$('qf-msg').addEventListener('click',e=>{if(e.target.id==='qf-undo')$('t-undo').click(),$('qf-msg').textContent='Annullato.'});
$('qd').addEventListener('close',()=>{if(last?.neu)toast('Voci aggiunte. L’ultima si può ancora annullare',true)});
$('qf').addEventListener('submit',e=>{e.preventDefault();if(!ready)return;const leaf=$('qf-leaf').value,def=L[leaf];const o=readForm('qi-',leaf,null);if(!o){$('qf-msg').textContent='Compila almeno un campo di testo o un numero.';return}
 HOOK[leaf]?.(o,null);o.ts=Date.now();const id=uid();syncMv(id,o);put(id,o);POST[leaf]?.(id,o,null);last={id,obj:null,neu:true};
 cfg={...cfg,recent:[leaf,...tags(C('recent','')).filter(x=>x!==leaf)].slice(0,6).join(',')};putCfg();
 const s=leafArea(leaf);qfRender(leaf);$('qf-msg').innerHTML=`Salvato in ${esc(s.a.n)} → ${esc(def.n)}. Puoi aggiungerne un altro. <button type="button" class="btn ghost sm" id="qf-undo">Annulla</button>`;$('qf-fields').querySelector('input:not([type=date]):not([type=checkbox]),textarea,select')?.focus()});

// ===== avvio
route();
(async()=>{
 let db=null,user=null;
 try{if(window.claude?.use){[db,user]=await Promise.all([claude.use('db'),claude.use('user')])}}catch(e){}
 let me=null;try{me=db&&user?await user.id():null}catch(e){}
 if(!db||!me){mode='local';lsLoad();ready=true;render();return}
 col=db.collection('data/users/'+me);
 const tm=setTimeout(()=>{if(!ready)$('status').textContent='Il caricamento sta impiegando più del solito. Ricarica la pagina tra poco.'},10000);
 col.onSnapshot(snap=>{clearTimeout(tm);if(snap.metadata?.fromCache&&!snap.docs.length&&!ready)return;
  items.clear();IV++;for(const d of snap.docs){const v=d.data();if(v.leaf==='_scores'){if(!timers._scores)scores={...(v.s||{})}}else if(v.leaf==='_cfg'){if(!timers._cfg)cfg={...(v.c||{})}}else items.set(d.id,v)}
  mode='db';ready=true;const ae=document.activeElement;if(ae&&ae.closest&&ae.closest('#f')&&state.area)return hub2();if(ae&&ae.closest&&ae.closest('#hf')&&state.hab)return;render()},()=>{clearTimeout(tm);$('status').textContent='Non riesco a leggere i tuoi dati. Ricarica la pagina.'});
 function hub2(){const leaf=curLeaf();$('a-extra').innerHTML=(EXTRA[leaf]||(()=>''))(leaf);list(leaf,L[leaf])}
})();
