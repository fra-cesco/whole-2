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
// Termini accettati: numero di avviso, versione e data, nelle impostazioni dell'account (quindi cifrati e nel backup).
function legSegna(){const t=LEGALE.info('termini');cfg={...cfg,termini:{avviso:t.avviso,ver:t.ver,il:new Date().toISOString()}};putCfg()}
function legBar(){const a=C('termini',null);$('legbar').hidden=!(ready&&(a?.avviso||0)<LEGALE.info('termini').avviso);$('leg-acc').textContent=a?`Hai accettato i termini versione ${a.ver} il ${fdate(a.il.slice(0,10))}.`:''}
$('legbar-go').addEventListener('click',()=>legApri('termini'));
$('legbar-ok').addEventListener('click',()=>{legSegna();legBar();$('main').focus({preventScroll:true})});
