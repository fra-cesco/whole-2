// WHOLE 3.0 · js/ui/cardsort.js
// Hub: si tiene premuta l'intestazione di un riquadro ([data-h]) e lo si trascina in qualsiasi punto della pagina.
// Le zone (.hz) sono cinque: due colonne sopra, la griglia #cards, due colonne sotto. La disposizione si salva in cfg.hubOrd.
// Dentro ogni sezione si spostano allo stesso modo i riquadri (TBOX, dall'intestazione) e le singole voci (TROW, come «Media ponderata»):
// restano nel loro gruppo e l'ordine si salva in cfg.tileOrd. Un MutationObserver lo rimette dopo ogni ridisegno, prima che si veda.
// Il riquadro trascinato non cambia posto nel DOM fino al rilascio: si muovono solo i segnaposto, e gli altri scorrono con transform.
let cardDrag=null;
const HZ=['hz-a','hz-b','cards','hz-c','hz-d'];
const hubDef=()=>{const o=C('cardOrd',[]),i=k=>{const n=Array.isArray(o)?o.indexOf(k):-1;return n<0?A.length:n};
 return[['ruota','storico'],['voti'],A.map(a=>a.k).sort((a,b)=>i(a)-i(b)),['agenda'],['oggi','propositi','movimento','backup']]};
// disposizione salvata: solo riquadri conosciuti, una volta sola; quelli che mancano tornano nella loro zona di partenza
const hubList=()=>{const def=hubDef(),all=def.flat(),o=C('hubOrd',null),seen=new Set();
 const L=HZ.map((z,n)=>(Array.isArray(o?.[n])?o[n]:[]).filter(k=>all.includes(k)&&!seen.has(k)&&seen.add(k)));
 def.forEach((z,n)=>L[n].push(...z.filter(k=>!seen.has(k))));return L};
const hubEl=k=>document.querySelector(`#v-hub [data-h="${k}"]`);
const hubKeys=z=>[...$(z).children].map(e=>e.dataset.h).filter(Boolean);
function hubPlace(){const L=hubList();if(HZ.every((z,n)=>hubKeys(z).join()===L[n].join()))return;HZ.forEach((z,n)=>$(z).append(...L[n].map(hubEl)))}

// ===== riquadri e voci dentro le sezioni
const TROW='#v-hub .card dl>div,#v-hub .grp>.sl,.kpis>div,#a-extra .box dl>div,#a-extra .hv-kp>div';
const TBOX='#a-extra .box,#fin [id^="p-"]>.card:not(.fc),.accg>.panel';
const tileSibs=p=>[...p.children].filter(e=>!e.hidden&&!e.matches('h1,h2,h3,h4,.fc,.card-ph'));
// nome stabile: il titolo senza numeri, mesi e parte dopo il puntino («CFU · 1° anno» resta «cfu» anche l'anno dopo)
const MESI=/\b(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)\b/g;
function tileKey(e){if(e.id)return'#'+e.id;const h=e.matches(TROW)?e.querySelector('dt,span,label'):e.matches(TBOX)?e.querySelector('h1,h2,h3,summary,.lbl'):null;
 return(h?.textContent||'').toLowerCase().replace(/\b20\d\d\b/g,y=>'a'+'z'.repeat(Math.min(9,Math.abs(yr()-y)))).split('·')[0].replace(MESI,'').replace(/[\d.,°%()]+/g,'').replace(/\s+/g,' ').trim()||'.'+([...e.classList].find(c=>c!=='settle'&&c!=='lift')||e.localName)}
const tileKeys=els=>{const n={};return els.map(e=>{const k=tileKey(e);n[k]=(n[k]||0)+1;return n[k]>1?k+'#'+n[k]:k})};
function tileCtx(p){if(p.closest('#fin'))return p.id;if(p.id==='h-kpis')return'kpi:abitudini';if(p.id==='ag-kpis')return'kpi:agenda';if(p.matches('.accg'))return'account';if(p.matches('.grp'))return'voti';
 const c=p.closest('#v-hub .card');if(c)return'kpi:'+c.dataset.h;if(!state.area)return'';if(p.id==='a-kpis')return'kpi:'+state.area.k;
 const b=p.closest('.box');return'x:'+curLeaf()+(b?'>'+tileKey(b):'')}
const tileOrd=ctx=>{const o=C('tileOrd',null)?.[ctx];return Array.isArray(o)?o:null};
// ordine di partenza, ricordato sugli elementi che restano nella pagina
const tileBase=els=>{els.forEach((e,i)=>{e.tileN??=i});return[...els].sort((a,b)=>a.tileN-b.tileN)};
function tilePlace(){if(!ready)return;for(const p of new Set([...document.querySelectorAll(TROW+','+TBOX)].map(e=>e.parentElement))){
  const o=tileOrd(tileCtx(p));if(!o&&!p.tiled)continue;p.tiled=true;
  // le voci mai spostate restano al loro posto, le altre si dividono i posti rimasti nell'ordine salvato
  const els=tileSibs(p),base=tileBase(els),ks=tileKeys(base),known=base.map((e,i)=>[o?o.indexOf(ks[i]):-1,e]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  let n=0;const want=base.map(e=>known.includes(e)?known[n++]:e);if(want.every((e,i)=>e===els[i]))continue;
  const mk=els.map(e=>{const m=document.createComment('');e.replaceWith(m);return m});mk.forEach((m,i)=>m.replaceWith(want[i]))}}
function tileSave(p){const base=tileBase(tileSibs(p)),name=new Map(tileKeys(base).map((k,i)=>[base[i],k])),now=tileSibs(p).map(e=>name.get(e)),ctx=tileCtx(p),old=tileOrd(ctx)||[];let n=0;
 const L=old.map(k=>now.includes(k)?now[n++]:k);L.push(...now.slice(n));if(!ctx||L.join('\n')===old.join('\n'))return;
 p.tiled=true;cfg={...cfg,tileOrd:{...C('tileOrd',{}),[ctx]:L}};putCfg()}
{
const root=$('main'),hubV=$('v-hub'),grid=$('cards'),html=document.documentElement,HOLD=220,HOLD_T=300,CAP=240,MS=250,EASE='ease-out',LIFT=' scale(1.02)',EDGE=90;
let press=null,noClick=false;
const ms=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?0:MS;
const cols=e=>getComputedStyle(e).gridTemplateColumns.split(' ').length;
const dist=(r,x,y)=>Math.hypot(Math.max(r.x-x,0,x-r.x-r.w),Math.max(r.y-y,0,y-r.y-r.h));
const at=(x,y,l='')=>`translate(${x}px,${y}px)${l}`;
// posizione nella pagina senza contare le animazioni in corso
const pos=e=>{let x=0,y=0;for(let n=e;n;n=n.offsetParent){x+=n.offsetLeft;y+=n.offsetTop}
 for(let n=e.parentElement;n&&n!==document.body;n=n.parentElement){x-=n.scrollLeft;y-=n.scrollTop}return{x,y,w:e.offsetWidth,h:e.offsetHeight}};
const boxes=()=>(cardDrag.tile?tileSibs(cardDrag.zone):[...hubV.querySelectorAll('[data-h]')]).filter(e=>e!==cardDrag.card);

// esegue una modifica e fa scorrere gli altri riquadri da dove si vedono al posto nuovo
function flip(fn){const els=boxes(),old=els.map(e=>{const r=e.getBoundingClientRect();return[r.left,r.top]});
 for(const e of els)e.sortAn?.cancel();fn();
 els.map(e=>e.getBoundingClientRect()).forEach((r,i)=>{const x=old[i][0]-r.left,y=old[i][1]-r.top;if(Math.hypot(x,y)<.5)return;
  els[i].sortAn=els[i].animate([{offset:0,transform:at(x,y)},{offset:1,transform:at(0,0)}],{duration:ms(),easing:EASE});els[i].sortAn.finished.catch(()=>{})})}

// i riquadri alti si riducono durante il trascinamento, così si vede dove vanno a finire
const hole=(e,tile)=>{const p=document.createElement('div'),s=getComputedStyle(e);p.className=tile?e.className+' card-ph':'card-ph'+(e.matches('.card')?'':' wide');p.setAttribute('aria-hidden','true');
 if(tile){p.style.margin=s.margin;if(e.matches('.kpis>div,.hv-kp>div')&&getComputedStyle(e.parentElement).display==='flex'){p.style.flex='none';p.style.width=e.offsetWidth+'px'}}
 p.style.height=Math.min(cardDrag?.h??e.offsetHeight,CAP)+'px';return p};

function cardPick(){const{card,id,x,y}=press;clearTimeout(press.t);press=null;if(!card.isConnected||!ready)return;
 const tile=!card.matches('#v-hub [data-h]'),css=card.style.cssText;if(tile){const s=tileSibs(card.parentElement);if(s.filter(e=>e.getClientRects().length).length<2)return;tileBase(s)}
 html.classList.remove('enter');getSelection()?.removeAllRanges();card.style.transition='none';card.style.transform='none';
 const r=card.getBoundingClientRect(),zone=card.parentElement,ph=hole(card,tile),h=Math.min(r.height,Math.max(CAP,innerHeight*.4)),top=y-r.top>h-20?y-24:r.top;
 cardDrag={card,id,tile,css,zone,ph,home:card.nextElementSibling,gap:null,h:r.height,sx:x,sy:y,x,y,last:null,raf:0,dir:1,ext:y+scrollY};
 html.classList.add('sorting');flip(()=>{card.before(ph);card.classList.add('lift');
 Object.assign(card.style,{position:'fixed',margin:'0',left:r.left+'px',top:top+'px',width:r.width+'px',height:h+'px',maxHeight:'none',overflow:'hidden',transformOrigin:`${x-r.left}px ${y-top}px`})});
 // un contenitore con filtri o trasformazioni sposta l'origine: si corregge
 const q=card.getBoundingClientRect();card.style.left=r.left*2-q.left+'px';card.style.top=top*2-q.top+'px';
 void card.offsetWidth;card.style.transition='box-shadow .15s ease-out';
 try{card.setPointerCapture(id)}catch(e){}
 cardMove();cardDrag.raf=requestAnimationFrame(edge)}

// vicino al bordo alto o basso la pagina scorre da sola
function edge(){const d=cardDrag;if(!d)return;const v=d.y<EDGE?d.y-EDGE:d.y>innerHeight-EDGE?d.y-innerHeight+EDGE:0;
 if(v&&d.moved)scrollBy({top:Math.max(-1,Math.min(1,v/EDGE))*18,behavior:'instant'});d.raf=requestAnimationFrame(edge)}

// zona sotto il puntatore: una colonna vale per tutta l'altezza della sua fascia, anche dove è vuota
function zoneAt(x,y){let best=null,m=Infinity;for(const z of HZ){const e=$(z),r=pos(e);
  if(e!==grid&&cols(e.parentElement)>1){const b=pos(e.closest('.band'));r.y=b.y;r.h=b.h}
  const n=dist(r,x,y);if(n<m){m=n;best=e}}return best}

function cardMove(){const d=cardDrag,x=d.x+scrollX,y=d.y+scrollY;d.card.style.transform=at(d.x-d.sx,d.y-d.sy,LIFT);
 if(!d.moved&&Math.hypot(d.x-d.sx,d.y-d.sy)<6)return;d.moved=true;
 if(d.dir>0?y>d.ext:y<d.ext)d.ext=y;else if(Math.abs(y-d.ext)>24){d.dir=-d.dir;d.ext=y}
 const zone=d.tile?d.zone:zoneAt(x,y),cur=d.gap||d.ph,same=cur.parentElement===zone,mark=zone===d.zone?d.ph:d.gap||hole(d.card);
 const kids=[...zone.children].filter(e=>e!==d.card&&e!==mark&&(d.tile?!e.matches('h1,h2,h3,h4,.fc')&&e.getClientRects().length:e.dataset.h||e===d.ph));let ref;
 const flat=d.tile&&kids.some(e=>Math.abs(pos(e).x-pos(kids[0]).x)>2||Math.abs(pos(e).x-pos(mark).x)>2);
 if(flat||(zone===grid&&cols(grid)>1)){// griglia: si scambia con il riquadro più vicino
  const near=[...kids,...(same?[mark]:[])].map(e=>[dist(pos(e),x,y),e]).sort((a,b)=>a[0]-b[0])[0]?.[1];
  if(near===mark||(same&&near===d.last)){if(near===mark)d.last=null;return}
  d.last=near||null;const r=near&&pos(near),after=near&&(same?mark.compareDocumentPosition(near)&4:x>r.x+r.w/2);ref=after?kids[kids.indexOf(near)+1]||null:near||null}
 else{// colonna: si conta quanti riquadri sono sopra il puntatore, come se il segnaposto non ci fosse
  // il segnaposto va dove si trova il puntatore; un riquadro più alto si supera appena ci si entra, nel verso in cui ci si muove
  d.last=null;const m=same?pos(mark):null,sp=parseFloat(getComputedStyle(zone).rowGap)||0,H=m?m.h:Math.min(d.h,CAP);
  const lim=h=>{const l=Math.min(40,Math.max(0,h-H)/2);return(d.dir>0?Math.min(h,H)+l:h-l)+sp/2};
  ref=kids.find(e=>{const r=pos(e);return r.y+lim(r.h)-(m&&r.y>m.y?m.h+sp:0)>y})||null;
  if(same&&(kids[kids.findIndex(e=>mark.compareDocumentPosition(e)&4)]||null)===ref)return}
 flip(()=>{zone.insertBefore(mark,ref);if(zone===d.zone){d.gap?.remove();d.gap=null}else{d.gap=mark;d.zone.insertBefore(d.ph,d.home)}})}

// rilascio: il riquadro prende il posto del segnaposto e tutti scorrono alla posizione definitiva
function cardDrop(ok){const d=cardDrag;if(!d)return;cancelAnimationFrame(d.raf);const e=d.card,o=e.getBoundingClientRect(),sh=getComputedStyle(e).boxShadow,mark=d.gap||d.ph,top=mark.getBoundingClientRect().top;
 flip(()=>{if(ok)mark.before(e);else d.zone.insertBefore(e,d.home);d.ph.remove();d.gap?.remove();e.classList.remove('lift');
  e.style.cssText=d.css;
  // se la pagina sopra si accorcia, il riquadro resta comunque sotto il puntatore
  if(ok)scrollBy({top:e.getBoundingClientRect().top-top,behavior:'instant'})});
 html.classList.remove('sorting');e.style.transition='none';e.style.transformOrigin='0 0';e.classList.add('settle');
 const r=e.getBoundingClientRect(),stale=d.stale;cardDrag=null;
 e.animate([{offset:0,transform:at(o.left-r.left,o.top-r.top,LIFT),boxShadow:sh}],{duration:ms(),easing:EASE}).finished.catch(()=>{}).then(()=>{if(cardDrag?.card===e)return;e.classList.remove('settle');e.style.removeProperty('transition');e.style.removeProperty('transform-origin');if(stale&&!hubV.hidden)cards()});
 if(d.tile){if(ok)tileSave(d.zone);return}
 const L=HZ.map(hubKeys);if(ok&&JSON.stringify(L)!==JSON.stringify(hubList())){cfg={...cfg,hubOrd:L};putCfg()}}

// cosa si prende da qui: una voce intera, oppure un riquadro dalla sua intestazione; mai da pulsanti e campi
function cardHit(t){if(!t.closest||(document.body.classList.contains('sheet')&&t.closest('#fin'))||t.closest('button,input,select,textarea,.dh,a:not(.card)'))return null;
 const row=t.closest(TROW);if(row&&(!row.matches('.sl')||t.closest('label')))return row;
 const h=t.closest('h1,h2,h3,summary,.lbl');if(!h)return null;const b=h.closest(TBOX);if(b)return h.matches('summary,.lbl')&&h.parentElement!==b?null:b;
 return h.matches('h1,h2,h3')?h.closest('#v-hub [data-h]'):null}
// un ridisegno può togliere il riquadro mentre lo si trascina: si lascia perdere senza salvare
function cardLost(){const d=cardDrag;cancelAnimationFrame(d.raf);d.ph.remove();d.gap?.remove();html.classList.remove('sorting');cardDrag=null}
const obs=new MutationObserver(()=>{if(cardDrag){if(!cardDrag.card.isConnected||!cardDrag.ph.isConnected)cardLost();else return}tilePlace();obs.takeRecords()});
obs.observe(root,{childList:true,subtree:true});

const unpress=()=>{if(press)clearTimeout(press.t);press=null};
root.addEventListener('pointerdown',e=>{if(cardDrag||press||e.button||!e.isPrimary||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;noClick=false;const card=cardHit(e.target);if(!card)return;
 press={card,id:e.pointerId,x:e.clientX,y:e.clientY,t:setTimeout(cardPick,e.pointerType==='touch'?HOLD_T:HOLD)}});
addEventListener('pointermove',e=>{if(press?.id===e.pointerId){if(Math.hypot(e.clientX-press.x,e.clientY-press.y)<6)return;if(e.pointerType==='touch')return unpress();cardPick()}
 if(cardDrag?.id===e.pointerId){cardDrag.x=e.clientX;cardDrag.y=e.clientY;cardMove()}});
addEventListener('pointerup',e=>{if(press?.id===e.pointerId)unpress();if(cardDrag?.id===e.pointerId){noClick=true;setTimeout(()=>{noClick=false},60);cardDrop(true)}});
addEventListener('pointercancel',e=>{if(press?.id===e.pointerId)unpress();if(cardDrag?.id===e.pointerId)cardDrop(false)});
addEventListener('scroll',()=>{if(cardDrag)cardMove()},{passive:true});
addEventListener('keydown',e=>{if(cardDrag&&e.key==='Escape'){noClick=true;cardDrop(false)}});
// le schede sono link: niente apertura al rilascio, niente trascinamento del link, niente menu della pressione lunga
addEventListener('click',e=>{if(noClick){noClick=false;e.preventDefault();e.stopPropagation()}},true);
root.addEventListener('dragstart',e=>{if(e.target.closest?.('.card'))e.preventDefault()});
root.addEventListener('contextmenu',e=>{if(cardDrag||press)e.preventDefault()});
root.addEventListener('touchmove',e=>{if(cardDrag&&e.cancelable)e.preventDefault()},{passive:false});
}
