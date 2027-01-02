// WHOLE 3.0 · js/app.js
// ===== render
function render(){if(!ready)return;debMigra();kbMirrorSoon();if(state.acc)accRender();else if(state.hab)habs();else if(state.ag)agView();else if(state.pr)prpView();else if(state.area)area();else hub();statusTxt();bkBar()}
function statusTxt(){$('status').textContent=saveState==='full'?'Attenzione: lo spazio è finito e le ultime modifiche non sono salvate. Fai un backup e libera memoria.':saveState==='err'?'Attenzione: non riesco a salvare le ultime modifiche. Fai un backup.':Sync.self()?'I dati sono salvati su questo dispositivo e sui tuoi altri dispositivi collegati. Sul server passano solo cifrati.':'I dati sono salvati solo su questo dispositivo, cifrati con il tuo account.'}

// ===== eventi
let last=null,tT=null;
function toast(msg,undo){$('t-msg').textContent=msg;$('t-undo').hidden=!undo;$('toast').hidden=false;clearTimeout(tT);tT=setTimeout(()=>$('toast').hidden=true,5000)}
$('sliders').addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;scores={...scores,[k]:+e.target.value};e.target.style.setProperty('--p',e.target.value*10+'%');$('o-'+k).innerHTML=outTxt(k);wheel();putScores()});
$('wheel').addEventListener('click',e=>{const a=e.target.closest('[data-s]');if(a){const s=SUBS.find(x=>x.k===a.dataset.s);go(s.l[0])}});
$('agenda').addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(a){e.preventDefault();go(a.dataset.go)}const j=e.target.closest('[data-jump]');if(j){e.preventDefault();const el=$(j.dataset.jump);el.scrollIntoView({block:'center'});(j.dataset.jump==='ruota'?$('rv-nota'):el).focus()}});
$('a-subs').addEventListener('click',e=>{const b=e.target.closest('[data-sub]');if(!b)return;state.sub[state.area.k]=b.dataset.sub;reset();area()});
$('a-leaves').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;state.leaf[curSub().k]=b.dataset.l;reset();area()});
function reset(){state.edit=null;state.q='';state.tag='';$('q').value='';$('out').hidden=true}
$('a-cfg').addEventListener('change',e=>{const k=e.target.dataset.c;if(!k)return;if(k==='durata'){const od=num(C('durata','3'))||3;if(num(C('cfuTot',180))===od*60)cfg={...cfg,cfuTot:num(e.target.value)*60}}cfg={...cfg,[k]:e.target.inputMode==='decimal'?(e.target.value.trim()===''?'':String(num(e.target.value))):e.target.value};state.cfgOpen=true;putCfg();goalSet(k,cfg[k]);area()});
$('a-cfg').addEventListener('toggle',e=>{state.cfgOpen=e.target.open},true);
$('q').addEventListener('input',e=>{state.q=e.target.value;list(curLeaf(),L[curLeaf()])});
$('chips').addEventListener('click',e=>{const b=e.target.closest('[data-tag]');if(!b)return;state.tag=b.dataset.tag;list(curLeaf(),L[curLeaf()])});
$('tools').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)TOOLS[curLeaf()][+b.dataset.t][1]()});
// importi scritti come conto: «10+2,5», «3*(4-1)». Piccolo interprete, senza eseguire codice
const calcV=v=>{const N=t=>num(!t.includes(',')&&/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(t)?t.replace(/\./g,''):t);const s=String(v??'').replace(/[\s€]/g,'').replace(/[×x]/gi,'*').replace(/÷/g,'/').replace(/−/g,'-');if(!/\d[+\-*/]/.test(s)||!/^[\d.,+\-*/()]+$/.test(s))return N(s);
 const T=s.match(/[\d.,]+|[+\-*/()]/g);let i=0,bad=false;
 const atom=()=>{const t=T[i++];if(t==='-')return-atom();if(t==='+')return atom();if(t==='('){const r=sum();if(T[i++]!==')')bad=true;return r}if(!/^[\d.,]+$/.test(t||'')){bad=true;return 0}return N(t)};
 const mul=()=>{let r=atom();while(T[i]==='*'||T[i]==='/'){const o=T[i++],b=atom();r=o==='*'?r*b:r/b}return r};
 const sum=()=>{let r=mul();while(T[i]==='+'||T[i]==='-'){const o=T[i++],b=mul();r=o==='+'?r+b:r-b}return r};
 const r=sum();return bad||i<T.length||!isFinite(r)?num(v):Math.round(r*100)/100};
function readForm(p,leaf,old){const def=L[leaf];const o={...(old||{}),leaf};
 for(const f of def.f){delete o[f[0]];const el=$(p+f[0]);if(!el)continue;if(f[2]==='c'){if(el.checked)o[f[0]]=true;continue}const v=el.value.trim();if(v!=='')o[f[0]]='nm'.includes(f[2])?calcV(v):v}
 return def.f.every(f=>!has(o[f[0]])||(!def.any&&['s','d','c','h','p'].includes(f[2])))?null:o}
$('f').addEventListener('submit',e=>{e.preventDefault();if(!ready)return;const leaf=curLeaf(),def=L[leaf];
 const old=state.edit&&items.get(state.edit);const o=readForm('f-',leaf,old);
 if(!o){$('f-msg').textContent='Compila almeno un campo di testo o un numero.';return}
 if(leaf==='farmaci'&&!old&&!o.dal){$('f-msg').textContent='Indica da quando prendi il farmaco: serve per calcolare bene l’aderenza.';$('f-dal')?.focus();return}
 HOOK[leaf]?.(o,old);const no=def.chk?.(o);if(no){$('f-msg').textContent=no;return}o.ts=old?.ts||Date.now();const id=state.edit||uid();state.edit=null;if(leaf==='casa'&&old?.ultima&&old.ultima!==o.ultima&&items.has('mv-'+id+'-'+old.ultima))del('mv-'+id+'-'+old.ultima);syncMv(id,o);rinomina(leaf,id,o,old);put(id,o);POST[leaf]?.(id,o,old)});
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
 if(ed&&items.get(ed)?.leaf==='routine')skApri(ed);
 else if(ed){state.edit=ed;area();$('f').scrollIntoView({block:'start'});$('f').querySelector('input,select')?.focus()}
 if(d){const lk=linkedOf(d);last={id:d,obj:items.get(d),extra:lk};for(const[k]of lk)del(k);del(d);toast(lk.length?'Eliminata, anche dal cash flow':'Voce eliminata',true)}
 if(a!==undefined&&t.dataset.id){const leaf=curLeaf(),x={id:t.dataset.id,...items.get(t.dataset.id)};const r=L[leaf].acts[+a][2](x);if(r){const{id,...o}=x;const n={...o,...r};syncMv(id,n);put(id,n)}}
 if(t.dataset.seen){const x=items.get(t.dataset.seen);put(uid(),{leaf:'interazioni',data:today(),chi:x.nome,tipo:'Altro',ts:Date.now()},1);put(t.dataset.seen,{...x,last:today()})}
 if(t.id==='w-plus'||t.id==='w-min'){const k='acqua-'+today(),c=num((items.get(k)||{}).n);put(k,{leaf:'acqua',data:today(),n:Math.max(0,c+(t.id==='w-plus'?1:-1))})}});
$('v-area').addEventListener('change',e=>{const t=e.target;if(t.dataset.dose&&t.checked){const x={id:t.dataset.dose,...items.get(t.dataset.dose)};const{id,...o}=x;put(id,{...o,...takeDose(x,t.dataset.slot)})}});
$('t-undo').addEventListener('click',()=>{if(last?.neu){for(const[k]of linkedOf(last.id))del(k);del(last.id)}else{for(const[k,v]of last?.extra||[])put(k,v,1);if(last?.obj)put(last.id,last.obj)}last=null;$('toast').hidden=true});
$('qa').addEventListener('submit',e=>{e.preventDefault();if(!ready)return;const v=calcV($('qa-imp').value);if(!v){$('qa-ok').textContent='Inserisci un importo.';return}
 kbAddTx({data:today(),tipo:$('qa-tipo').value,imp:v,cat:$('qa-cat').value,conto:$('qa-conto').value||conti()[0],desc:$('qa-desc').value.trim()});render();$('qa-imp').value='';$('qa-desc').value='';$('qa-ok').textContent='Registrato in Finanza → Movimenti'});
// ===== salvataggio di file: dentro Claude passa dalla sua finestra di conferma, altrove è un normale download
const dlHost=window.claude?.use?Promise.resolve().then(()=>window.claude.use('downloads')).catch(()=>null):null;
const DLERR={declined:'Salvataggio annullato.',rate_limited:'C’è già una richiesta di salvataggio aperta: riprova tra poco.'};
async function dlFile(name,text,type){if(dlHost){const h=await dlHost;if(!h){toast('Qui i file non si possono salvare: in Account e backup usa «Copia il backup come testo».',false);return false}
  try{await h.save({filename:name,data:text});return true}catch(e){toast(DLERR[e?.code]||'Il file non si può salvare qui: usa «Copia il backup come testo».',false);return false}}
 const u=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return true}
// CSV della sezione
function csvLeaf(leaf){const def=L[leaf],rows=of(leaf).map(def.csv||(x=>x)).sort((a,b)=>String(b.data||b.dal||'').localeCompare(String(a.data||a.dal||'')));const q=v=>{v=String(v??'');return/[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
 const F=def.f.filter(f=>f[2]!=='p');const head=F.map(f=>f[1]);const body=rows.map(x=>F.map(f=>{let v=x[f[0]];if(!has(v))return'';if(leaf==='todo'&&f[0]==='su')v=items.get(v)?.cosa||'';if(f[2]==='c')return v?'sì':'';if(f[2]==='m'||f[2]==='n')return String(v).replace('.',',');return v}));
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
 TGL=leaf;$('qf-fields').innerHTML=def.f.filter(f=>f[0]!=='fatta').map(f=>input(f,f[2]==='d'&&(f[0]==='data'||f[0]==='dal')?today():'')).join('').replace(/(id|for)="f-/g,'$1="qi-').replace(/ list="dl-ex"/g,'');nodFx(leaf,'qi-');
 const rc=tags(C('recent',''));$('qd-rec').innerHTML=rc.filter(l=>L[l]&&!L[l].noq).map(l=>`<button type="button" data-ql="${l}"${l===leaf?' aria-pressed="true"':''}>${esc(L[l].n)}</button>`).join('')}
function qOpen(){if(!ready)return;const sel=$('qf-leaf');if(!sel.options.length)sel.innerHTML='<optgroup label="Agenda"><option value="todo">Cose da fare</option></optgroup>'+A.map(a=>`<optgroup label="${esc(a.n)}">`+a.subs.flatMap(s=>s.l.filter(l=>!L[l].custom&&!L[l].noq).map(l=>`<option value="${l}">${esc(s.n)} · ${esc(L[l].n)}</option>`)).join('')+'</optgroup>').join('');
 const rc=tags(C('recent',''));let l=state.area?curLeaf():state.ag?'todo':rc.find(x=>L[x]&&!L[x].noq)||'umore';if(![...sel.options].some(o=>o.value===l))l='umore'; // le sezioni con una schermata propria (Finanza, Allenati) non hanno questo modulo
 $('qf-msg').textContent='';qfRender(l);$('qd').showModal();$('qf-fields').querySelector('input:not([type=date]):not([type=checkbox]),textarea,select')?.focus()}
$('fab').addEventListener('click',()=>{if(state.pr&&ready){if(prpY()<yr())state.prY='';render();return prpForm('')}const w=kbWin(),wr=$('kb-wrap');if(w&&wr&&!wr.hidden&&!$('v-area').hidden){try{w.render();w.openSheet('c-tx');setTimeout(()=>{try{$('mAmt').focus()}catch(e){}},80)}catch(e){qOpen()}return}qOpen()});
document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='n'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('qd').open&&!e.target.closest('input,textarea,select,[contenteditable]')){e.preventDefault();qOpen()}});
$('qf-leaf').addEventListener('change',e=>{qfRender(e.target.value);$('qf-msg').textContent=''});
$('qd-rec').addEventListener('click',e=>{const b=e.target.closest('[data-ql]');if(b){qfRender(b.dataset.ql);$('qf-msg').textContent=''}});
$('qf-close').addEventListener('click',()=>$('qd').close());
$('qf-msg').addEventListener('click',e=>{if(e.target.id==='qf-undo')$('t-undo').click(),$('qf-msg').textContent='Annullato.'});
$('qd').addEventListener('close',()=>{if(last?.neu)toast('Voci aggiunte. L’ultima si può ancora annullare',true)});
$('qf').addEventListener('submit',e=>{e.preventDefault();if(!ready)return;const leaf=$('qf-leaf').value,def=L[leaf];const o=readForm('qi-',leaf,null);if(def.req&&!has(o?.[def.req])){$('qf-msg').textContent='Scrivi che cosa devi fare.';$('qi-'+def.req).focus();return}if(!o){$('qf-msg').textContent='Compila almeno un campo di testo o un numero.';return}
 HOOK[leaf]?.(o,null);const no=def.chk?.(o);if(no){$('qf-msg').textContent=no;return}o.ts=Date.now();const id=uid();syncMv(id,o);put(id,o);POST[leaf]?.(id,o,null);last={id,obj:null,neu:true};
 cfg={...cfg,recent:[leaf,...tags(C('recent','')).filter(x=>x!==leaf)].slice(0,6).join(',')};putCfg();
 const s=leafArea(leaf);qfRender(leaf);$('qf-msg').innerHTML=`Salvato in ${esc(s?s.a.n:'Agenda')} → ${esc(def.n)}. Puoi aggiungerne un altro. <button type="button" class="btn ghost sm" id="qf-undo">Annulla</button>`;$('qf-fields').querySelector('input:not([type=date]):not([type=checkbox]),textarea,select')?.focus()});

// ===== avvio: vedi js/ui/account.js (Gate.boot)
// scheda di emergenza modificabile sul posto
$('v-area').addEventListener('click',e=>{const id=e.target.id;if(id==='em-edit'){state.emEdit=true;area();$('em-sangue')?.focus();return}if(id==='em-cancel'){state.emEdit=false;area();return}
 if(id==='em-save'&&ready){const n={};for(const k of['sangue','allergie','condizioni','emerg'])n[k]=$('em-'+k).value.trim();cfg={...cfg,...n};state.emEdit=false;putCfg();area();toast('Scheda di emergenza salvata',false)}});
// app rimasta aperta durante la notte: quando la si riprende, «oggi» deve essere oggi. Non si ridisegna mentre si scrive in un modulo
let giorno=today();function nuovoGiorno(){if(document.hidden||!ready||today()===giorno||document.activeElement?.closest?.('form,dialog')||document.querySelector('dialog[open]'))return;giorno=today();jollyCache.clear();render()}
document.addEventListener('visibilitychange',nuovoGiorno);setInterval(nuovoGiorno,60000);
