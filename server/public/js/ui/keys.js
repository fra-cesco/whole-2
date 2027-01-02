// WHOLE 3.0 · js/ui/keys.js
// Tastiera e «Vai a…»: palette di navigazione (⌘K / Ctrl+K), ricerca nella sezione (/ o ⌘F / Ctrl+F),
// guida alle scorciatoie (?), frecce nelle barre di schede. Su Mac si mostra ⌘, altrove Ctrl.
{
const MAC=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent);
const MOD=MAC?'⌘':'Ctrl';
const typing=t=>t.closest?.('input,textarea,select,[contenteditable]');
// --- voci della palette: hub, abitudini, aree, sotto-aree e sezioni
const entries=()=>[{t:'Hub',d:'Ruota della vita',go:()=>location.hash=''},{t:'Agenda',d:'Cose da fare, scadenze e calendario',go:()=>location.hash='agenda'},{t:'Abitudini',d:'Habit tracker',go:()=>location.hash='abitudini'},{t:'Buoni propositi',d:'Che cosa vuoi fare quest’anno',go:()=>location.hash='propositi'},{t:'Account e backup',d:'Copia dei dati, password, PIN',go:()=>location.hash='account'},{t:'Privacy policy',d:'Come vengono trattati i tuoi dati',go:()=>legApri('privacy')},{t:'Termini e condizioni',d:'Le regole per usare WHOLE',go:()=>legApri('termini')},
 ...A.flatMap(a=>[{t:a.n,d:'Area',go:()=>location.hash=a.k},...a.subs.flatMap(s=>s.l.filter(l=>L[l]&&!L[l].custom).map(l=>({t:L[l].n,d:a.n+' · '+s.n,go:()=>go(l)})))])];
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let sel=0,shown=[];
function palette(){let d=$('pal');
 if(!d){d=document.createElement('dialog');d.id='pal';d.setAttribute('aria-label','Vai a');
  d.innerHTML='<form method="dialog"><label for="pal-q" class="vh">Vai a</label><input id="pal-q" type="search" placeholder="Vai a… (es. esami, sonno, conti)" autocomplete="off" role="combobox" aria-controls="pal-l" aria-expanded="true"><ul id="pal-l" role="listbox"></ul><p class="mutd">↑ ↓ per scegliere · Invio per aprire · Esc per chiudere</p></form>';
  document.body.appendChild(d);
  const draw=()=>{const q=norm($('pal-q').value.trim());shown=entries().filter(e=>!q||norm(e.t+' '+e.d).includes(q)).slice(0,40);sel=Math.min(sel,Math.max(0,shown.length-1));
   $('pal-l').innerHTML=shown.map((e,i)=>`<li role="option" id="pal-${i}" aria-selected="${i===sel}" data-i="${i}"><b>${esc(e.t)}</b><span>${esc(e.d)}</span></li>`).join('')||'<li class="mutd">Nessuna sezione trovata</li>';
   $('pal-q').setAttribute('aria-activedescendant',shown.length?'pal-'+sel:'');$('pal-'+sel)?.scrollIntoView({block:'nearest'})};
  const pick=i=>{const e=shown[i];if(!e)return;d.close();e.go()};
  $('pal-q').addEventListener('input',()=>{sel=0;draw()});
  $('pal-q').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(shown.length-1,sel+1);draw()}else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);draw()}else if(e.key==='Enter'){e.preventDefault();pick(sel)}});
  $('pal-l').addEventListener('click',e=>{const li=e.target.closest('[data-i]');if(li)pick(+li.dataset.i)});
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  d._draw=draw}
 if(d.open)return;$('pal-q').value='';sel=0;d._draw();d.showModal();$('pal-q').focus()}
window.WHOLE_palette=palette;
// --- guida alle scorciatoie
const KEYS=[[MOD+' K','Vai a una sezione'],['/ oppure '+MOD+' F','Cerca nella sezione aperta'],['N','Aggiungi velocemente'],['← →','Cambia scheda (quando una scheda ha il focus)'],['Esc','Chiudi finestre e pannelli'],['?','Mostra questa guida']];
function help(){let d=$('kh');if(!d){d=document.createElement('dialog');d.id='kh';d.setAttribute('aria-labelledby','kh-t');
  d.innerHTML=`<form method="dialog"><h3 id="kh-t">Scorciatoie da tastiera</h3><dl>${KEYS.map(([k,t])=>`<dt><kbd>${esc(k)}</kbd></dt><dd>${esc(t)}</dd>`).join('')}</dl><div class="row"><button class="btn">Chiudi</button></div></form>`;document.body.appendChild(d)}
 if(!d.open)d.showModal()}
// --- pulsanti «Vai a» nella barra laterale e nella barra in alto
$('nav').insertAdjacentHTML('beforeend',`<button type="button" class="ngo" data-pal><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>Vai a…</span><kbd>${MOD} K</kbd></button>`);
$('appbar').insertAdjacentHTML('beforeend',`<button type="button" class="ab-go" data-pal aria-label="Vai a una sezione"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>`);
document.addEventListener('click',e=>{if(e.target.closest('[data-pal]'))palette()});
// --- scorciatoie globali
document.addEventListener('keydown',e=>{const mod=MAC?e.metaKey:e.ctrlKey,k=e.key.toLowerCase();
 if(document.querySelector('dialog[open]:not(#pal)')&&!(mod&&k==='k'))return;
 if(mod&&!e.altKey&&k==='k'){e.preventDefault();palette();return}
 const q=$('q');const canSearch=state.area&&q&&q.offsetParent;
 if(canSearch&&((mod&&k==='f'&&!e.shiftKey)||(e.key==='/'&&!typing(e.target)))){e.preventDefault();q.focus();q.select();return}
 if(e.key==='?'&&!typing(e.target)&&!mod){e.preventDefault();help();return}
 if(e.key==='Escape'&&e.target===q&&q.value){q.value='';q.dispatchEvent(new Event('input',{bubbles:true}))}});
// --- frecce nelle barre di schede (roving focus, come una tablist)
document.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;const bar=e.target.closest?.('.tabs,.tabs2,.hv-nav');if(!bar||e.target.tagName!=='BUTTON')return;
 const bs=[...bar.querySelectorAll('button')].filter(b=>b.offsetParent);let i=bs.indexOf(e.target);if(i<0)return;e.preventDefault();
 i=e.key==='Home'?0:e.key==='End'?bs.length-1:(i+(e.key==='ArrowRight'?1:-1)+bs.length)%bs.length;bs[i].focus();bs[i].scrollIntoView({block:'nearest',inline:'nearest'})});
}
