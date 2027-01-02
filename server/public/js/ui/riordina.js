// WHOLE 3.0 · js/ui/riordina.js
// «Riordina»: una modalità in cui ogni elemento si sposta. I comandi della pagina si fermano, i riquadri mostrano una maniglia
// e compare una barra con «Annulla», «Ripristina» e «Fine». Il trascinamento e il salvataggio sono in js/ui/cardsort.js.
{
const html=document.documentElement,on=()=>html.classList.contains('riord'),GR=TBOX+','+UNIT+',#v-hub [data-h]';
const IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M3 12h18M12 3 9.5 5.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5"/></svg>';
$('nav').insertAdjacentHTML('beforeend',`<button type="button" class="ngo" data-riord>${IC}<span>Riordina</span></button>`);
$('appbar').insertAdjacentHTML('beforeend',`<button type="button" class="ab-go ab-ri" data-riord aria-label="Riordina questa schermata">${IC}</button>`);
const bar=document.createElement('div');bar.id='rio';bar.hidden=true;bar.setAttribute('role','region');bar.setAttribute('aria-label','Riordina');
bar.innerHTML='<p id="rio-t" role="status"></p><div><button type="button" class="btn ghost sm" id="rio-u">Annulla</button><button type="button" class="btn ghost sm" id="rio-r">Ripristina</button><button type="button" class="btn sm" id="rio-f">Fine</button></div>';
document.body.appendChild(bar);
const TXT='Trascina quello che vuoi spostare: riquadri, numeri, schede, campi e menu.',dico=t=>{$('rio-t').textContent=t};
const nome=e=>((e.matches('.grp,.card,[data-h],.pz>*,'+TBOX)?e.querySelector('h1,h2,h3,h4,summary,.lbl'):e.querySelector('dt,label,span'))||e).textContent.trim().replace(/\s+/g,' ').slice(0,60);
// maniglie: si aggiungono dopo ogni ridisegno; le voci piccole diventano raggiungibili con Tab
window.riManiglie=()=>{if(!on())return;
 for(const e of document.querySelectorAll(GR)){if(e.matches('.card-ph')||(!e.firstChild&&!e.matches('details')))continue;const q=e.localName==='details'?e.querySelector('summary'):e;if(!q||[...q.children].some(x=>x.matches('.grip')))continue;
  // un riquadro solo nel suo gruppo si sposta con quello che lo contiene
  if(!e.matches(UNIT+',#v-hub [data-h]')&&tileSibs(e.parentElement).length<2)continue;
  const g=document.createElement('span');g.className='grip';g.tabIndex=0;g.setAttribute('role','button');g.setAttribute('aria-label','Sposta '+(nome(e)||'questo riquadro')+': usa le frecce');g.innerHTML='<i aria-hidden="true"></i>';q.append(g)}
 for(const e of document.querySelectorAll(TROW))if(!e.hasAttribute('tabindex')){e.tabIndex=0;e.dataset.rit='1'}};
window.riStato=()=>{$('rio-u').disabled=!ordUndo.length};
const applica=()=>{if(!$('v-hub').hidden)hub();tilePlace();window.riManiglie();window.riStato()};
function mode(v){if(v===on()||(v&&!ready))return;html.classList.toggle('riord',v);bar.hidden=!v;for(const b of document.querySelectorAll('[data-riord]'))b.setAttribute('aria-pressed',v);
 if(v){ordUndo.length=0;document.activeElement?.blur?.();dico(TXT);applica()}
 else{document.querySelectorAll('.grip').forEach(e=>e.remove());document.querySelectorAll('[data-rit]').forEach(e=>{e.removeAttribute('tabindex');delete e.dataset.rit})}}
// contesti della schermata aperta; il menu si ripristina dall'Hub
function contesti(){const S=[...document.querySelectorAll('main>section')].find(s=>!s.hidden),M={};for(const e of S.querySelectorAll(TILE))if(!e.matches(UNIT)){const c=tileCtx(e.parentElement);if(c)M[c]=null}
 const v=pageV();if(v){M[pageCtx(v)]=null;M['x:'+pageCtx(v).slice(3)]=null}else if(S.id==='v-hub')M.nav=null;return M}
document.addEventListener('click',e=>{const t=e.target;if(t.closest('[data-riord]'))return mode(!on());if(!t.closest('#rio'))return;
 if(t.id==='rio-f')mode(false);
 else if(t.id==='rio-u'){const o=ordUndo.pop();if(!o)return;cfg={...cfg,...o};putCfg();applica();dico('Ultimo spostamento annullato.')}
 else if(t.id==='rio-r'){const h=!$('v-hub').hidden;ordSalva({...(h?{hubOrd:null,cardOrd:null}:{}),...ordSet(contesti())});applica();dico('Schermata com’era all’inizio. «Annulla» rimette la tua disposizione.')}});
// i comandi della pagina non rispondono; menu e schede sì, per passare da una schermata all'altra
document.addEventListener('click',e=>{if(!on()||!e.target.closest('main')||e.target.closest('.tabs,.tabs2,.hv-nav'))return;e.preventDefault();e.stopPropagation()},true);
document.addEventListener('submit',e=>{if(on()&&e.target.closest('main')){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('keydown',e=>{if(!on())return;if(e.key==='Escape'&&!cardDrag&&!document.querySelector('dialog[open]')){mode(false);return}
 const n={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key];if(!n)return;const g=e.target.closest?.('.grip'),x=g?g.closest(GR):e.altKey||e.target.matches?.(TROW)?e.target.closest?.(TILE):null;if(!x)return;
 e.preventDefault();e.stopPropagation();const p=cardStep(x,n),f=g||e.target;f.focus({preventScroll:true});x.scrollIntoView({block:'nearest'});dico(p?nome(x)+': '+p+'.':nome(x)+' è già all’estremità.')},true);
}
