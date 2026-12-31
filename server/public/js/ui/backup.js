// WHOLE 3.0 · js/ui/backup.js
// «Account e backup»: copia manuale o periodica, ripristino, copie interne, account, password, PIN.
const BK_EVERY=[['1','Ogni giorno','Se inserisci dati tutti i giorni'],['7','Ogni settimana','Consigliato'],['30','Ogni mese','Se usi WHOLE ogni tanto'],['0','Solo quando lo decido io','Nessun promemoria']];
const FSA=typeof window.showDirectoryPicker==='function'&&window.top===window;

// ===== contenuto di un backup: voci, voti, impostazioni e foto. Il PIN resta fuori: vale solo per questo dispositivo
const noPin=c=>{const{pin,...r}=c||{};return r};
function bkObj(photos){const me=Vault.me();return{v:3,name:me.name,created:me.created,data:new Date().toISOString(),items:Object.fromEntries(items),scores,cfg:noPin(cfg),kv,...(photos?{photos}:{})}}
const okId=k=>typeof k==='string'&&k.length<=200&&!/[<>"'`&]/.test(k)&&!k.startsWith('_sync')&&!['_scores','_cfg','_kv','__proto__'].includes(k);
const okItem=(k,v)=>okId(k)&&isObj(v)&&typeof v.leaf==='string'&&(k!==KB_ITEM||kbStateOk(parseJ(v.json)));
const parseJ=t=>{try{return JSON.parse(t)}catch(e){return null}};
const bkItems=d=>Object.entries(isObj(d.items)?d.items:{}).filter(([k,v])=>okItem(k,v));
const bkCfg=d=>noPin(isObj(d.cfg)?d.cfg:{});
const bkKv=d=>Object.fromEntries(Object.entries(isObj(d.kv)?d.kv:{}).filter(([,v])=>typeof v==='string'));
const bkScores=d=>Object.fromEntries(Object.entries(isObj(d.scores)?d.scores:{}).filter(([,v])=>isFinite(v)));
const bkEntries=d=>[...bkItems(d),['_scores',bkScores(d)],['_cfg',{...bkCfg(d),...(d.data?{lastBk:String(d.data).slice(0,10)}:{})}],['_kv',bkKv(d)]];
async function bkPhotos(d){for(const[k,v]of Object.entries(isObj(d.photos)?d.photos:{}))if(okId(k)&&/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(v))await Vault.filePut(k,v)}

// ===== salvataggio
const bkName=ext=>`whole-backup-${today()}${ext}`;
const bkFileTxt=async()=>{await Vault.flush();return Vault.exportFile(bkObj(await Vault.fileAll()))};
const markBk=()=>{cfg={...cfg,lastBk:today(),bkLater:''};putCfg();bkRefresh()};
async function bkSave(){if(!ready)return;bkMsg('Preparo il backup…');try{const t=await bkFileTxt();const h=await bkFolder(true);
  if(h&&await bkWrite(h,t)){markBk();bkMsg(`Backup salvato nella cartella «${h.name}».`);toast('Backup salvato',false);return}
  if(await dlFile(bkName('.json'),t,'application/json')){markBk();bkMsg('Backup salvato: controlla che il file sia nei download, poi mettilo dove vuoi (anche su un altro dispositivo).');toast('Backup salvato',false)}else bkMsg('Backup non salvato.')}
 catch(e){bkMsg('Non riesco a creare il backup: '+(e?.name==='QuotaExceededError'?'lo spazio sul dispositivo è finito.':'riprova.'))}}
async function bkShare(){try{const t=await bkFileTxt();const f=new File([t],bkName('.json'),{type:'application/json'});if(!navigator.canShare?.({files:[f]}))return bkMsg('Questo dispositivo non può condividere file: usa «Salva backup adesso».');await navigator.share({files:[f],title:'Backup di WHOLE'});markBk();bkMsg('Backup condiviso.')}catch(e){if(e?.name!=='AbortError')bkMsg('Condivisione non riuscita: usa «Salva backup adesso».')}}

// ===== cartella automatica (Chrome ed Edge su computer): il file parte da solo quando scade il periodo
async function bkFolder(askUser){if(!FSA)return null;try{const h=await Vault.dirGet();if(!h)return null;let p=await h.queryPermission({mode:'readwrite'});if(p!=='granted'&&askUser)p=await h.requestPermission({mode:'readwrite'});return p==='granted'?h:null}catch(e){return null}}
async function bkWrite(h,txt){try{const base='whole-'+(Vault.me().name.normalize('NFD').replace(/[^\w]+/g,'-').replace(/^-+|-+$/g,'').toLowerCase()||'account')+'-';const f=await h.getFileHandle(base+today()+'.json',{create:true});const w=await f.createWritable();await w.write(txt);await w.close();
  // tiene le ultime 10 copie di questo account e non tocca nessun altro file
  const re=/^\d{4}-\d\d-\d\d\.json$/,old=[];for await(const n of h.keys())if(n.startsWith(base)&&re.test(n.slice(base.length)))old.push(n);old.sort();for(const n of old.slice(0,-10))await h.removeEntry(n);return true}catch(e){return false}}
async function bkPickFolder(){try{const h=await window.showDirectoryPicker({id:'whole-backup',mode:'readwrite'});await Vault.dirSet(h);const ok=await bkWrite(h,await bkFileTxt());if(ok)markBk();bkMsg(ok?`Fatto: da ora i backup vanno da soli nella cartella «${h.name}».`:'Non riesco a scrivere in quella cartella: scegline un’altra.');accRender()}catch(e){if(e?.name!=='AbortError')bkMsg('Non riesco a usare quella cartella.')}}

// ===== scadenze
const bkEvery=()=>num(C('bkEvery','7'));
const bkAge=()=>C('lastBk','')?Math.max(0,daysBetween(C('lastBk',''),today())):null;
const bkNext=()=>{const n=bkEvery();if(!n)return null;return addD(C('lastBk','')||ymd(new Date(Vault.me()?.created||Date.now())),n)};
const bkDue=()=>{const n=bkNext();return!!n&&n<=today()&&items.size>0};
const bkWhen=()=>{const a=bkAge();return a===null?(items.size?'Non hai ancora fatto un backup.':'Ancora nessun dato da salvare.'):a===0?'Ultimo backup: oggi.':`Ultimo backup: ${a===1?'ieri':a+' giorni fa'} (${fdate(C('lastBk',''))}).`};
function bkRender(){const el=$('bk-when');el.className=bkDue()?'warn':'mutd';const n=bkNext();el.textContent=bkWhen()+(n&&!bkDue()&&items.size?` Prossimo: ${fdate(n)}.`:'')}
function bkBar(){$('bkbar').hidden=!(ready&&bkDue()&&C('bkLater','')<today()&&!state.acc)}
const bkRefresh=()=>{bkRender();bkBar();accRender();if(!$('v-hub').hidden)renderAgenda()};
let bkBusy=false;
async function bkTick(){if(!ready||bkBusy||Gate.closed())return;bkBusy=true;try{
  if((await Vault.snapList())[0]?.day.slice(0,10)!==today()&&items.size){await Vault.flush();await Vault.snapPut(today(),bkObj())}
  if(bkDue()){const h=await bkFolder(false);if(h&&await bkWrite(h,await bkFileTxt())){markBk();toast('Backup periodico salvato in «'+h.name+'»',false)}}bkBar()}catch(e){}finally{bkBusy=false}}
function bkBoot(){bkTick();setTimeout(()=>covClean().catch(()=>{}),8000);setInterval(bkTick,36e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden)bkTick()})}
$('bkbar-go').addEventListener('click',bkSave);
$('bkbar-no').addEventListener('click',()=>{cfg={...cfg,bkLater:today()};putCfg();bkBar();toast('Te lo ricordo domani',false)});
$('bk-now').addEventListener('click',bkSave);

// ===== ripristino: legge i formati di WHOLE 3.0 e delle versioni precedenti
const oldKdf=async(pw,salt)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['decrypt'])};
async function oldDec(o,pw){const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:Vault.ub64(o.iv)},await oldKdf(pw,Vault.ub64(o.salt)),Vault.ub64(o.data));return JSON.parse(new TextDecoder().decode(p))}
// un file apre la porta giusta: stesso account senza password, altrimenti chiede il segreto finché è giusto o si annulla
async function bkOpen(o){const loop=async(q,label,fn)=>{let m=q;for(;;){const s=await askSecret(m,label,'Apri');if(!s)return null;bkMsg('Apro il backup…');try{return await fn(s)}catch(e){if(e?.code&&e.code!=='bad_secret')throw e;m='Non è quella giusta. '+q}}};
 if(Vault.isFile(o))return await Vault.openOwn(o)||loop('Il backup è di un altro account o è stato fatto prima di ricrearlo: scrivi la sua password o il suo codice di recupero.','Password o codice',s=>Vault.openFile(o,s));
 if(o?.wholeEnc)return loop('Questo backup è cifrato: scrivi la password che avevi scelto quando l’hai creato.','Password del backup',s=>oldDec(o,s));
 return o}
async function bkImport(txt){const o=parseJ(txt);const bad=()=>bkMsg('Questo non è un backup di WHOLE: nessun dato è stato modificato.',1);if(!isObj(o))return bad();
 let d;try{d=await bkOpen(o)}catch(e){return bkMsg(Gate.errTxt(e),1)}if(!d)return bkMsg('Ripristino annullato.');
 if(Array.isArray(d.acc)&&Array.isArray(d.tx)){if(!kbStateOk(d))return bad();d={items:{[KB_ITEM]:{leaf:'_kibby',json:JSON.stringify(d),ts:Date.now()}}}}
 if(!isObj(d.items))return bad();
 const I=bkItems(d),skip=Object.keys(d.items).length-I.length;if(!I.length)return bkMsg('Il backup è vuoto: nessun dato è stato modificato.',1);
 let how='replace';if(items.size)how=await choose(`Il backup${d.data?' del '+fdate(String(d.data).slice(0,10)):''}${d.name?' di «'+d.name+'»':''} contiene ${I.length} voci. Qui ne hai ${items.size}. Con «Unisci» aggiungo solo quelle che mancano; con «Sostituisci» i dati di adesso lasciano il posto a quelli del backup.`,[['merge','Unisci',''],['replace','Sostituisci','danger']]);
 if(!how)return bkMsg('Ripristino annullato.');
 try{await bkApply(d,how)}catch(e){return bkMsg('Ripristino non riuscito: '+Gate.errTxt(e),1)}
 bkMsg(`Fatto: ${how==='merge'?'dati uniti':'dati ripristinati'} (${I.length} voci nel backup${skip?`, ${skip} non valide e saltate`:''}). Lo stato di prima è tra le copie interne qui sotto.`)}
async function bkApply(d,how){if(items.size)await Vault.snapPut(today()+' prima',bkObj());const E=new Map(bkEntries(d));const pin=C('pin',null);for(const[k,v]of SYV)E.set(k,v);
 if(how==='merge'){for(const[k,v]of items){if(k===KB_ITEM&&E.has(k))E.set(k,{...v,json:JSON.stringify(kbMerge(parseJ(v.json),parseJ(E.get(k).json))),ts:Date.now()});else E.set(k,v)}
  E.set('_scores',{...E.get('_scores'),...scores});E.set('_cfg',{...E.get('_cfg'),...cfg});E.set('_kv',{...E.get('_kv'),...kv})}
 else{const o={...E.get('_cfg'),lastBk:C('lastBk','')};if(pin)o.pin=pin;for(const k of Object.keys(cfg))if(k.startsWith('cons-'))o[k]=cfg[k];E.set('_cfg',o)} // i consensi già dati restano anche quando si sostituiscono i dati
 await bkPhotos(d);await Vault.replaceAll(E);storeFill(E);lvLoad();state.cmp='';state.edit=null;kbReload();jollyCache.clear();Sync.touch();render();accRender()}
// Finanza: unisce gli elenchi per identificativo. Se quella di adesso è ancora vuota, prende quella del backup
function kbMerge(a,b){if(!a)return b;if(!b)return a;const empty=!a.tx?.length&&!a.rec?.length&&!a.inv?.length&&(a.acc||[]).every(x=>!+x.bal);if(empty)return b;const o={...b,...a};
 for(const k of['acc','tx','rec','inv','plan','ev','grp','lists','ch']){if(!a[k]&&!b[k])continue;const ids=new Set((a[k]||[]).map(x=>x.id));o[k]=[...(a[k]||[]),...(b[k]||[]).filter(x=>!ids.has(x.id))]}
 for(const k of['cats','icats','members'])if(a[k]||b[k])o[k]=[...new Set([...(a[k]||[]),...(b[k]||[])])];for(const k of['sub','logos','bud','pmem','lhist','whole','hist','cico'])if(isObj(b[k]))o[k]={...b[k],...a[k]};return o}
$('bk-file').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f&&ready)f.text().then(bkImport,()=>bkMsg('Non riesco a leggere il file.',1))});
$('bk-pick').addEventListener('click',()=>$('bk-file').click());
$('bk-go').addEventListener('click',()=>{const t=$('bk-txt').value.trim();if(!t)return bkMsg('Incolla prima il testo del backup.',1);bkImport(t)});

// ===== schermata
const bkMsg=(t,bad)=>{$('bk-msg').textContent=t;$('bk-msg').classList.toggle('warn',!!bad)};
const acMsg=(t,bad)=>{$('ac-msg').textContent=t;$('ac-msg').classList.toggle('warn',!!bad)};
async function accRender(){if(!ready||$('v-acc').hidden)return;promRender();autoRender();syRender();consRender();const me=Vault.me();$('ac-title').textContent=me.name;$('ac-since').textContent='Account creato il '+fdate(ymd(new Date(me.created)))+' · '+(items.size===1?'1 voce salvata':items.size+' voci salvate')+' su questo dispositivo.';
 const n=bkNext();$('bk-state').textContent=bkWhen();$('bk-state').className='big2'+(bkDue()?' warn':'');$('bk-next').textContent=!n?'Nessun promemoria: lo fai tu quando vuoi.':bkDue()?'È ora di farne uno nuovo.':'Il prossimo è previsto per il '+fdate(n)+'.';
 if(document.activeElement!==$('bk-ev'))$('bk-ev').value=String(bkEvery());if(document.activeElement!==$('ac-name'))$('ac-name').value=me.name;
 $('pin-state').textContent=C('pin',null)?'Attivo: WHOLE chiede il PIN quando lo apri e quando torni dopo più di un minuto.':'Non attivo. Con il PIN chi prende in mano il tuo dispositivo sbloccato non vede i tuoi dati.';$('pin-off').hidden=!C('pin',null);$('pin-set').textContent=C('pin',null)?'Cambia PIN':'Attiva il PIN';
 $('ac-code-t').textContent=C('codeOk',0)?'Serve per rientrare se dimentichi la password. Se non lo trovi più, creane uno nuovo.':'Non risulta che tu abbia messo al sicuro il codice: creane uno nuovo e conservalo.';$('bk-share').hidden=!(navigator.canShare&&matchMedia('(pointer:coarse)').matches);
 const h=FSA?await Vault.dirGet().catch(()=>null):null;$('bk-dir').hidden=!FSA;$('bk-dir-t').textContent=h?`I backup vanno da soli nella cartella «${h.name}».`:'Scegli una cartella: WHOLE ci scrive il backup da solo, quando scade il periodo e l’app è aperta.';$('bk-dir-set').textContent=h?'Cambia cartella':'Scegli cartella';$('bk-dir-off').hidden=!h;$('bk-manual').hidden=!!h;
 const S=await Vault.snapList().catch(()=>[]);$('bk-snaps').innerHTML=S.length?S.map(s=>`<li><span>${fdate(s.day.slice(0,10))} <span class="mutd">alle ${new Date(s.at).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})}${s.day.length>10?' · prima di un ripristino':''}</span></span><button type="button" class="btn ghost sm" data-snap="${esc(s.day)}">Torna a questa</button></li>`).join(''):'<li class="mutd">La prima copia si crea domani, o appena riapri WHOLE con qualche dato.</li>';
 $('ac-stay-w').hidden=Vault.kind()!=='idb';$('ac-stay').checked=await Vault.staying().catch(()=>false);
 let sp='';try{const e=await navigator.storage?.estimate?.(),p=await navigator.storage?.persisted?.();if(e?.usage)sp=`Spazio usato: ${n1(e.usage/1048576)} MB. `;sp+=p?'Il browser ha promesso di non cancellare i dati da solo.':'Il browser potrebbe cancellare i dati se non apri WHOLE per molto tempo: installa l’app nella schermata Home e tieni un backup.'}catch(e){}$('ac-space').textContent=sp}
$('bk-ev').addEventListener('change',e=>{cfg={...cfg,bkEvery:e.target.value,bkLater:''};putCfg();bkRefresh();bkMsg('Frequenza aggiornata.')});
$('bk-save').addEventListener('click',bkSave);$('bk-share').addEventListener('click',bkShare);$('bk-dir-set').addEventListener('click',bkPickFolder);
$('bk-dir-off').addEventListener('click',async()=>{await Vault.dirSet(null);accRender();bkMsg('Cartella tolta: i file già salvati restano dove sono.')});
$('bk-snaps').addEventListener('click',async e=>{const b=e.target.closest('[data-snap]');if(!b)return;const d=await Vault.snapGet(b.dataset.snap).catch(()=>null);if(!d)return bkMsg('Questa copia non si può leggere.',1);if(!await ask(`Tornare ai dati del ${fdate(b.dataset.snap.slice(0,10))}? Quelli di adesso diventano una copia interna, così puoi tornare indietro.`,{ok:'Torna a questa'}))return;try{await bkApply(d,'replace');bkMsg('Fatto: dati riportati alla copia scelta.')}catch(x){bkMsg('Non riuscito: '+Gate.errTxt(x),1)}});
// formati leggibili: utili per spostare i dati altrove, ma chiunque abbia il file li legge
const bkPlain=()=>JSON.stringify({wol:1,data:today(),items:Object.fromEntries(items),scores,cfg:noPin(cfg)});
$('bk-json').addEventListener('click',async()=>{if(await ask('Questo file non è cifrato: chi lo trova può leggere tutto. Lo salvo lo stesso?',{ok:'Salva file leggibile'})&&await dlFile('whole-dati-leggibili-'+today()+'.json',bkPlain(),'application/json'))bkMsg('File leggibile salvato: '+items.size+' voci (senza le foto).')});
$('bk-copy').addEventListener('click',async()=>{const t=await bkFileTxt();const box=()=>{$('bk-txt').value=t;$('bk-txt').select();bkMsg('Non riesco a copiarlo da solo: copia il testo dal riquadro qui sotto e conservalo.')};try{await navigator.clipboard.writeText(t);markBk();bkMsg('Backup cifrato copiato: incollalo in una nota o in un file e conservalo.')}catch(e){box()}});

// ===== account
const acForm=(id,fn)=>$(id).addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('[type=submit]');if(b.disabled)return;b.disabled=true;acMsg('');try{await fn()}catch(x){acMsg(x?.say||Gate.errTxt(x),1)}finally{b.disabled=false}});
acForm('ac-ren',async()=>{const n=await Vault.rename($('ac-name').value);accRender();avatar();acMsg('Ora l’account si chiama «'+n+'».')});
acForm('ac-pw',async()=>{const a=$('ac-p0').value,b=$('ac-p1').value;Gate.checkPw(b,$('ac-p2').value);try{await Vault.changePw(a,b)}catch(e){throw e.code==='bad_secret'?{say:'La password attuale non è giusta.'}:e}for(const i of['ac-p0','ac-p1','ac-p2'])$(i).value='';acMsg('Password cambiata. I backup già salvati si aprono ancora con quella vecchia: fanne uno nuovo.')});
acForm('pin-f',async()=>{const v=$('pin-n').value.trim();if(!/^\d{4,8}$/.test(v))throw{say:'Il PIN deve avere da 4 a 8 cifre.'};if(v!==$('pin-n2').value.trim())throw{say:'I due PIN non coincidono.'};await Gate.pinSet(v);$('pin-n').value=$('pin-n2').value='';accRender();acMsg('PIN attivo. Se lo dimentichi entri con la password dell’account.')});
$('pin-off').addEventListener('click',async()=>{await Gate.pinSet('');accRender();acMsg('PIN tolto.')});
$('ac-code').addEventListener('click',async()=>{const p=await askSecret('Per creare un nuovo codice di recupero scrivi la password. Quello vecchio smette di funzionare su questo dispositivo.','Password dell’account');if(!p)return;try{Gate.showCode(await Vault.changeCode(p))}catch(e){acMsg(Gate.errTxt(e),1)}});
$('ac-stay').addEventListener('change',async e=>{await Vault.stayOn(e.target.checked);acMsg(e.target.checked?'Resti collegato su questo dispositivo.':'Da ora WHOLE chiede la password a ogni apertura.')});
const leave=()=>{ready=false;history.replaceState(null,'',location.pathname+location.search);location.reload()};
$('ac-out').addEventListener('click',async()=>{try{await Vault.logout()}catch(e){return acMsg('Ci sono modifiche che non riesco a salvare: fai un backup prima di uscire.',1)}leave()});
$('ac-del').addEventListener('click',async()=>{if(!await ask('Eliminare l’account e tutti i suoi dati da questo dispositivo? Non si può annullare: restano solo i backup che hai salvato tu.',{ok:'Continua',danger:true}))return;const p=await askSecret('Ultimo passo: scrivi la password per eliminare tutto.','Password dell’account','Elimina per sempre');if(!p)return;try{await Vault.check(p)}catch(e){return acMsg('Password errata: non ho eliminato niente.',1)}
 let ovunque=true;if(Sync.self()){const c=await choose('Vuoi cancellare anche la copia cifrata sul server? I tuoi altri dispositivi tengono i loro dati, ma smettono di aggiornarsi tra loro.',[['tutto','Cancella anche dal server','danger'],['qui','Solo da questo dispositivo','ghost']]);if(!c)return acMsg('Non ho eliminato niente.');ovunque=c==='tutto'}await Sync.leaveAll(ovunque);await Vault.remove();leave()});
const avatar=()=>{const n=Vault.me()?.name||'';for(const e of document.querySelectorAll('[data-av]'))e.textContent=(n.trim()[0]||'').toLocaleUpperCase('it')};

// ===== più schede aperte: quello che salvi in una compare nelle altre
Vault.onMessage=async m=>{if(m.t==='out')return leave();if(!ready)return;if(m.t==='all'){const{data}=await Vault.load();storeFill(data);kbReload();Sync.touch();return render()}
 let fin=false;for(const id of m.ids){const v=await Vault.read(id).catch(()=>undefined);if(id.startsWith('_sync')){if(v===undefined)SYV.delete(id);else SYV.set(id,v)}else if(id==='_scores')scores=v||{};else if(id==='_cfg')cfg=v||{};else if(id==='_kv')kv=v||{};else if(v===undefined)items.delete(id);else items.set(id,v);if(id===KB_ITEM)fin=true}
 IV++;if(fin)kbReload();Sync.touch();if(!document.activeElement?.closest('form'))render()};
Vault.onState=s=>{if(s!==saveState){saveState=s;statusTxt();if(s!=='ok')toast(s==='full'?'Spazio finito: le ultime modifiche non sono salvate. Fai un backup.':'Le ultime modifiche non sono salvate: riprovo alla prossima.',false)}};
