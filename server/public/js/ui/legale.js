// WHOLE 3.0 · js/ui/legale.js
// Apre i testi legali in una finestra dentro l'app: funzionano offline e non si perde quello che si stava scrivendo.
// I link portano comunque alle pagine pubbliche (privacy.html, termini.html, recesso.html, cookie.html) (Ctrl/Cmd+clic le apre in un'altra scheda).
const PRIVT=SYNC_URL?'I dati sono cifrati. Escono da questo dispositivo solo se lo scegli tu.':'I dati restano su questo dispositivo.';
const PRIVN=`<p class="fpriv">${PRIVT} <a href="privacy.html" data-legale="privacy">Privacy policy</a></p>`;
// con la sincronizzazione disponibile cambiano anche le frasi scritte in index.html
if(SYNC_URL){for(const e of document.querySelectorAll('.fpriv'))e.outerHTML=PRIVN;
 $('dove-t').textContent='Su questo dispositivo, cifrati con la tua password. Se accendi la sincronizzazione o condividi un gruppo o un conto, una copia cifrata passa da un server: chi lo gestisce non ha la chiave per leggerla.';
 $('dove-l').textContent='Su un altro dispositivo i dati compaiono solo se lo colleghi dalla sincronizzazione, oppure con un backup.'}
function legApri(k){let d=$('leg');
 if(!d){d=document.createElement('dialog');d.id='leg';d.setAttribute('aria-labelledby','leg-t');document.body.appendChild(d);
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-legx]'))d.close()});
  d.addEventListener('close',()=>{try{d.back?.focus?.({preventScroll:true})}catch(e){}})}
 if(!d.open)d.back=document.activeElement;
 d.innerHTML=`<div class="legh"><h1 id="leg-t" tabindex="-1">${LEGALE.info(k).titolo}</h1><button type="button" class="btn ghost sm" data-legx="1">Chiudi</button></div><div class="legale" tabindex="0" role="region" aria-labelledby="leg-t">${LEGALE.testo(k)}</div>`;
 if(!d.open)d.showModal();d.querySelector('.legale').scrollTop=0;$('leg-t').focus()}
document.addEventListener('click',e=>{const a=e.target.closest?.('[data-legale]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();legApri(a.dataset.legale)});
// Registro dei consensi: ogni sì e ogni ritiro resta con data, ora, testo e versione. Una chiave per voce nelle impostazioni dell'account, quindi cifrata,
// nel backup e sincronizzata senza sovrascrivere le altre. Non si modifica e non si cancella: sparisce solo con l'account.
const CONSN={termini:'Termini e condizioni',sync:'Sincronizzazione',salute:'Dati sulla salute nella sincronizzazione'};
function consReg(tipo,si,ver,testo,il=new Date().toISOString()){cfg={...cfg,[`cons-${il}-${tipo}`]:{tipo,si:si?1:0,il,ver,testo}};putCfg()}
function consLista(){const L=Object.entries(cfg).filter(([k,v])=>k.startsWith('cons-')&&isObj(v)&&CONSN[v.tipo]&&!isNaN(Date.parse(v.il))).map(([,v])=>v),c=L.length;
 // dati prima del registro: si mostrano con quello che era stato salvato
 const t=C('termini',null),s=Sync.on()?Sync.consenso():null,add=(tipo,il,ver,testo)=>{if(il&&!isNaN(Date.parse(il))&&!L.some(x=>x.tipo===tipo&&x.il===il))L.push({tipo,si:1,il,ver,testo})};
 if(t)add('termini',t.il,t.ver,'');if(s?.sync)add('sync',s.sync.il,s.sync.ver,s.sync.testo);if(s?.sal)add('salute',s.sal.il,s.sal.ver,s.sal.testo);
 return L.sort((a,b)=>Date.parse(b.il)-Date.parse(a.il)||(c?b.tipo.localeCompare(a.tipo):0))}
const consRender=()=>{const L=consLista();$('cons-w').hidden=!L.length;$('cons-l').innerHTML=L.map(x=>`<li><b>${CONSN[x.tipo]}: ${x.si?(x.tipo==='termini'?'accettati':'consenso dato'):'consenso ritirato'}</b><small>${new Date(x.il).toLocaleString('it-IT',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})}${x.ver?` · versione ${esc(x.ver)}`:''}</small><span>${x.testo?`${!x.si&&/^Acconsento/.test(x.testo)?'Consenso che valeva prima: ':''}«${esc(x.testo)}»`:'Il testo non veniva ancora salvato.'}</span></li>`).join('')};
// Termini accettati: numero di avviso, versione e data. Il testo è la frase vicina al pulsante toccato.
function legSegna(testo,il=new Date().toISOString()){const t=LEGALE.info('termini');cfg={...cfg,termini:{avviso:t.avviso,ver:t.ver,il}};consReg('termini',1,t.ver,testo,il)}
function legBar(){const a=C('termini',null);$('legbar').hidden=!(ready&&(a?.avviso||0)<LEGALE.info('termini').avviso);$('leg-acc').textContent=a?`Hai accettato i termini versione ${a.ver} il ${fdate(a.il.slice(0,10))}.`:'';consRender()}
$('legbar-go').addEventListener('click',()=>legApri('termini'));
$('legbar-ok').addEventListener('click',()=>{legSegna($('legbar').querySelector('p').textContent.trim()+' «'+$('legbar-ok').textContent.trim()+'»');legBar();$('main').focus({preventScroll:true})});
