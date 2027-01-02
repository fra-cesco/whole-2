// WHOLE 3.0 · js/ui/cardsort.js
// Ogni cosa si sposta. Tre livelli, un solo trascinamento:
// - Hub: i riquadri ([data-h]) vanno in qualsiasi zona di HZ; la disposizione sta in cfg.hubOrd.
// - Pagine (Carriera, Finanza, Salute, Persona, Agenda, Abitudini): gli elementi di .pz (riquadri, modulo, elenco, impostazioni) vanno in una
//   delle quattro zone: sopra, colonna sinistra, colonna destra, sotto. Contesto «pg:<sezione>».
// - Dentro un gruppo: riquadri (TBOX), voci (TROW) e, solo con «Riordina» attivo, schede, campi e menu (TMOD). Restano nel loro gruppo.
// L'ordine sta in cfg.tileOrd; quello dell'area Salute in cfg.ordSal, che senza consenso non si sincronizza.
// Un MutationObserver rimette l'ordine dopo ogni ridisegno, prima che si veda. Si prende dall'intestazione tenendo premuto, oppure con «Riordina» (js/ui/riordina.js).
// Il riquadro trascinato non cambia posto nel DOM fino al rilascio: si muovono solo i segnaposto, e gli altri scorrono con transform.
let cardDrag=null,cardStep=()=>'';
// la zona in cima è l'ultima: le disposizioni salvate prima della 6.0.2 hanno solo le prime cinque
const HZ=['hz-a','hz-b','cards','hz-c','hz-d','hz-t'];
const hubDef=()=>{const o=C('cardOrd',[]),i=k=>{const n=Array.isArray(o)?o.indexOf(k):-1;return n<0?A.length:n};
 return[['ruota','storico'],['voti'],A.map(a=>a.k).sort((a,b)=>i(a)-i(b)),['agenda'],['oggi','propositi','movimento','backup'],['apre','invito']]};
// disposizione salvata: solo riquadri conosciuti, una volta sola; quelli che mancano tornano nella loro zona di partenza
const hubList=()=>{const def=hubDef(),all=def.flat(),o=C('hubOrd',null),seen=new Set();
 const L=HZ.map((z,n)=>(Array.isArray(o?.[n])?o[n]:[]).filter(k=>all.includes(k)&&!seen.has(k)&&seen.add(k)));
 def.forEach((z,n)=>L[n].push(...z.filter(k=>!seen.has(k))));return L};
const hubEl=k=>document.querySelector(`#v-hub [data-h="${k}"]`);
const hubKeys=z=>[...$(z).children].map(e=>e.dataset.h).filter(Boolean);
function hubPlace(){const L=hubList();if(HZ.every((z,n)=>hubKeys(z).join()===L[n].join()))return;HZ.forEach((z,n)=>$(z).append(...L[n].map(hubEl)))}

// ===== ordine salvato, per contesto
const ordSal=ctx=>{const k=(ctx.split(':')[1]||'').split('>')[0];return k==='salute'||/^(tabs:hv|schede)/.test(ctx)||SUBS.some(s=>s.a.k==='salute'&&(s.k===k||s.l.includes(k)))};
const tileOrd=ctx=>{const o=(ordSal(ctx)?C('ordSal',null)?.[ctx]:null)??C('tileOrd',null)?.[ctx];return Array.isArray(o)?o:null};
const ordStato=()=>({hubOrd:cfg.hubOrd,cardOrd:cfg.cardOrd,tileOrd:cfg.tileOrd,ordSal:cfg.ordSal});
const ordUndo=[];
function ordSalva(n){ordUndo.push(ordStato());if(ordUndo.length>50)ordUndo.shift();cfg={...cfg,...n};putCfg();window.riStato?.()}
// scrive (o con null toglie) l'ordine di alcuni contesti
function ordSet(M){const t={...(isObj(cfg.tileOrd)?cfg.tileOrd:{})},s={...(isObj(cfg.ordSal)?cfg.ordSal:{})};for(const[k,v]of Object.entries(M)){delete t[k];delete s[k];if(v)(ordSal(k)?s:t)[k]=v}return{tileOrd:t,ordSal:s}}

// ===== riquadri e voci dentro le sezioni
const TROW='#v-hub .card dl>div,#v-hub .grp>.sl,.kpis>div,.pz .box dl>div,.pz .hv-kp>div';
const TMOD='main .tabs>button,main .tabs2>button,main .hv-nav>button,#nav>a,#f>:is(label,fieldset),#hf>:is(label,fieldset),.ara>.ar,#p-app [data-mod]';
const TBOX='.pz .box,#fin [id^="p-"]>.card:not(.fc),#p-tx>#p-rec,.accg>.panel,.ppz>*,#sliders>.grp,#h-list>.hb,.pp-g>.pp,.debl>.debc,.ro-g>.ro,.hv-rts>.hv-rt';
const UNIT='.pz>:not(#kb-wrap,.card-ph)',TILE=TROW+','+TMOD+','+TBOX;
const tileSibs=p=>[...p.children].filter(e=>!e.hidden&&e.matches(TILE)&&!e.matches(UNIT+',.card-ph'));
// nome stabile: l'identificativo se c'è, altrimenti il titolo senza numeri, mesi e parte dopo il puntino («CFU · 1° anno» resta «cfu» anche l'anno dopo)
const MESI=/\b(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)\b/g;
function tileKey(e){const D=e.dataset;if(D.tk)return'='+D.tk;if(e.id)return'#'+e.id;
 if(e.matches(TMOD)){const k=D.sub||D.l||D.k||e.getAttribute('href')||e.querySelector('input,select,textarea')?.id;if(k)return'#'+k}
 if(D.gx&&!e.matches('.box'))return'.'+(e.classList[0]||e.localName);
 const h=e.matches(TROW)?e.querySelector('dt,span,label'):e.matches(TMOD)?e.querySelector('span:last-child')||e:e.matches(TBOX)?e.querySelector('h1,h2,h3,summary,.lbl'):null;
 return(h?.textContent||'').toLowerCase().replace(/\b20\d\d\b/g,y=>'a'+'z'.repeat(Math.min(9,Math.abs(yr()-y)))).split('·')[0].replace(MESI,'').replace(/[\d.,°%()]+/g,'').replace(/\s+/g,' ').trim()||'.'+([...e.classList].find(c=>c!=='settle'&&c!=='lift')||e.localName)}
const tileKeys=els=>{const n={};return els.map(e=>{const k=tileKey(e);n[k]=(n[k]||0)+1;return n[k]>1?k+'#'+n[k]:k})};
const TCTX={'h-kpis':'kpi:abitudini','ag-kpis':'kpi:agenda','pp-kpis':'kpi:propositi',nav:'nav',hf:'f:abitudini',sliders:'voti-aree','apre-a':'apre','h-list':'abitudini'};
function tileCtx(p){if(TCTX[p.id])return TCTX[p.id];if(p.closest('#fin'))return p.id||'fin-app';if(p.matches('.accg'))return'account';if(p.matches('.ppz'))return'pg:propositi';if(p.matches('.grp'))return'voti';
 if(p.matches('.pp-g'))return'propositi';if(p.matches('.ro-g'))return'routine';
 const c=p.closest('#v-hub .card');if(c)return'kpi:'+c.dataset.h;if(!state.area)return'';const a=state.area.k;if(p.id==='a-kpis')return'kpi:'+a;if(p.id==='a-subs')return'tabs:'+a;if(p.id==='a-leaves')return'tabs:'+curSub().k;
 if(p.id==='f')return'f:'+curLeaf();if(p.matches('.hv-nav'))return'tabs:hv';if(p.matches('.hv-rts'))return'schede';if(p.matches('.debl'))return'debiti';
 const b=p.closest('.box');return'x:'+curLeaf()+(b?'>'+tileKey(b):'')}
// ordine di partenza, ricordato sugli elementi che restano nella pagina
const tileBase=els=>{els.forEach((e,i)=>{e.tileN??=i});return[...els].sort((a,b)=>a.tileN-b.tileN)};
function tilePlace(){if(!ready)return;pagePlace();const P=new Set();for(const e of document.querySelectorAll(TILE))if(!e.matches(UNIT))P.add(e.parentElement);
 for(const p of P){const o=tileOrd(tileCtx(p));if(!o&&!p.tiled)continue;p.tiled=true;
  // le voci mai spostate restano al loro posto, le altre si dividono i posti rimasti nell'ordine salvato
  const els=tileSibs(p),base=tileBase(els),ks=tileKeys(base),known=base.map((e,i)=>[o?o.indexOf(ks[i]):-1,e]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  let n=0;const want=base.map(e=>known.includes(e)?known[n++]:e);if(want.every((e,i)=>e===els[i]))continue;
  const mk=els.map(e=>{const m=document.createComment('');e.replaceWith(m);return m});mk.forEach((m,i)=>m.replaceWith(want[i]))}
 // l'elenco delle liste già usate resta sotto il suo campo
 for(const t of document.querySelectorAll('#f>.tg-pick')){const l=$(t.dataset.for)?.closest('#f>label');if(l&&l.nextElementSibling!==t)l.after(t)}}
function tileSave(p){const base=tileBase(tileSibs(p)),name=new Map(tileKeys(base).map((k,i)=>[base[i],k])),now=tileSibs(p).map(e=>name.get(e)),ctx=tileCtx(p),old=tileOrd(ctx)||[];let n=0;
 const L=old.map(k=>now.includes(k)?now[n++]:k);L.push(...now.slice(n));if(!ctx||L.join('\n')===old.join('\n'))return;
 p.tiled=true;ordSalva(ordSet({[ctx]:L}))}

// ===== pagine: quattro zone, nell'ordine sopra, sinistra, destra, sotto
const PZ={area:['a-extra','z-l','z-r','z-b'],ag:['ag-t','ag-l','ag-r','ag-b'],hab:['hb-t','hb-l','hb-r','hb-b']};
const PZF={area:[['a-cfg'],['f'],['l-w'],['kb-wrap']],ag:[[],['agf','ag-cal'],['ag-w'],[]],hab:[['h-rout'],['hf'],['h-w','vac'],[]]};
const pageV=()=>state.area?'area':state.ag?'ag':state.hab?'hab':'';
// le sezioni senza modulo ed elenco (Finanza, allenamento in corso) hanno solo sopra e sotto
const pageOn=v=>v==='area'&&L[curLeaf()].custom?[0,3]:[0,1,2,3];
const pageCtx=v=>'pg:'+(v==='area'?curLeaf():v);
const pageEls=v=>PZ[v].flatMap(z=>[...$(z).children]).filter(e=>!e.matches('.card-ph'));
function pageKeys(v){const E=pageEls(v),G=E.filter(e=>e.dataset.gx).sort((a,b)=>a.gn-b.gn);if(G.some(e=>!e.gk))tileKeys(G).forEach((k,i)=>{G[i].gk=k});for(const e of E)if(!e.dataset.gx)e.gk='#'+e.id;
 const D=PZF[v].map(l=>l.map(k=>'#'+k).filter(k=>$(k.slice(1))));D[0].push(...G.map(e=>e.gk));return{M:new Map(E.map(e=>[e.gk,e])),D}}
function pageSaved(v){const ctx=pageCtx(v),o=tileOrd(ctx),x=o?null:tileOrd('x:'+ctx.slice(3));return[0,1,2,3].map(i=>{const l=o?o[i]:i?null:x;return Array.isArray(l)?l:[]})}
function pagePlace(){const v=pageV();if(!v)return;const{M,D}=pageKeys(v),on=pageOn(v),seen=new Set();
 const W=pageSaved(v).map((l,i)=>on.includes(i)?l.filter(k=>M.has(k)&&!seen.has(k)&&seen.add(k)):[]);
 // un elemento mai spostato va dopo quello che lo precede di solito
 D.forEach((d,i)=>{if(on.includes(i))d.forEach((k,n)=>{if(seen.has(k))return;seen.add(k);let at=0;for(let j=n;j--;){const q=W[i].indexOf(d[j]);if(q>=0){at=q+1;break}}W[i].splice(at,0,k)})});
 on.forEach(i=>{const z=$(PZ[v][i]),fix=e=>!e.dataset.gx;let r=z.firstElementChild;
  for(const k of W[i]){const e=M.get(k);
   // modulo ed elenco restano fermi se si può: si spostano gli altri, così non si perde quello che si sta scrivendo
   while(r&&r!==e&&fix(e)&&e.parentElement===z&&!fix(r)){const n=r.nextElementSibling;z.append(r);r=n}
   if(r===e)r=r.nextElementSibling;else z.insertBefore(e,r)}})}
function pageSave(v){const{M}=pageKeys(v),on=pageOn(v),old=pageSaved(v),N=PZ[v].map((z,i)=>on.includes(i)?[...$(z).children].map(e=>e.gk).filter(Boolean):old[i]);
 // gli elementi che oggi non ci sono conservano il loro posto
 old.forEach((l,i)=>{if(on.includes(i))l.forEach((k,n)=>{if(!M.has(k)&&!N.some(x=>x.includes(k)))N[i].splice(Math.min(n,N[i].length),0,k)})});
 if(JSON.stringify(N)!==JSON.stringify(old))ordSalva(ordSet({[pageCtx(v)]:N,['x:'+pageCtx(v).slice(3)]:null}))}
function hubSave(){const L=HZ.map(hubKeys);if(JSON.stringify(L)!==JSON.stringify(hubList()))ordSalva({hubOrd:L})}
{
const root=$('main'),hubV=$('v-hub'),html=document.documentElement,HOLD=220,HOLD_T=300,CAP=240,MS=250,EASE='ease-out',LIFT=' scale(1.02)',EDGE=90;
let press=null,noClick=false;
const ms=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?0:MS;
const cols=e=>getComputedStyle(e).gridTemplateColumns.split(' ').length;
const dist=(r,x,y)=>Math.hypot(Math.max(r.x-x,0,x-r.x-r.w),Math.max(r.y-y,0,y-r.y-r.h));
const at=(x,y,l='')=>`translate(${x}px,${y}px)${l}`;
// posizione nella pagina senza contare le animazioni in corso
const pos=e=>{let x=0,y=0;for(let n=e;n;n=n.offsetParent){x+=n.offsetLeft;y+=n.offsetTop}
 for(let n=e.parentElement;n&&n!==document.body;n=n.parentElement){x-=n.scrollLeft;y-=n.scrollTop}return{x,y,w:e.offsetWidth,h:e.offsetHeight}};
const isGrid=z=>z.matches('.cards,.pz-g');
const boxes=()=>(cardDrag.tile?tileSibs(cardDrag.zone):cardDrag.zones.flatMap(z=>[...z.children])).filter(e=>e!==cardDrag.card&&!e.matches('.card-ph'));

// esegue una modifica e fa scorrere gli altri riquadri da dove si vedono al posto nuovo
function flip(fn){const els=boxes(),old=els.map(e=>{const r=e.getBoundingClientRect();return[r.left,r.top]});
 for(const e of els)e.sortAn?.cancel();fn();
 els.map(e=>e.getBoundingClientRect()).forEach((r,i)=>{const x=old[i][0]-r.left,y=old[i][1]-r.top;if(Math.hypot(x,y)<.5)return;
  els[i].sortAn=els[i].animate([{offset:0,transform:at(x,y)},{offset:1,transform:at(0,0)}],{duration:ms(),easing:EASE});els[i].sortAn.finished.catch(()=>{})})}

// i riquadri alti si riducono durante il trascinamento, così si vede dove vanno a finire
const hole=(e,tile)=>{const p=document.createElement('div'),s=getComputedStyle(e);p.className=tile?e.className+' card-ph':'card-ph'+(e.matches('.card,.box:not(.wide)')?'':' wide');p.setAttribute('aria-hidden','true');
 if(tile){p.style.margin=s.margin;if(getComputedStyle(e.parentElement).display==='flex'){p.style.flex='none';p.style.width=e.offsetWidth+'px'}}
 p.style.height=Math.min(cardDrag?.h??e.offsetHeight,CAP)+'px';return p};

function cardPick(){const{card,id,x,y}=press;clearTimeout(press.t);press=null;if(!card.isConnected||!ready)return;
 const hub=card.matches('#v-hub [data-h]'),unit=card.matches(UNIT),tile=!hub&&!unit,css=card.style.cssText,v=pageV(),zones=hub?HZ.map($):unit?pageOn(v).map(i=>$(PZ[v][i])):null;if(tile){const s=tileSibs(card.parentElement);if(s.filter(e=>e.getClientRects().length).length<2)return;tileBase(s)}
 html.classList.remove('enter');getSelection()?.removeAllRanges();card.style.transition='none';card.style.transform='none';
 const r=card.getBoundingClientRect(),zone=card.parentElement,ph=hole(card,tile),h=Math.min(r.height,Math.max(CAP,innerHeight*.4)),top=y-r.top>h-20?y-24:r.top;
 cardDrag={card,id,tile,hub,v,zones,css,zone,ph,home:card.nextElementSibling,gap:null,h:r.height,sx:x,sy:y,x,y,last:null,raf:0,dir:1,fix:!!card.closest('nav')};cardDrag.ext=y+(cardDrag.fix?0:scrollY);
 html.classList.add('sorting');flip(()=>{card.before(ph);card.classList.add('lift');
 Object.assign(card.style,{position:'fixed',margin:'0',left:r.left+'px',top:top+'px',width:r.width+'px',height:h+'px',maxHeight:'none',overflow:'hidden',transformOrigin:`${x-r.left}px ${y-top}px`})});
 // un contenitore con filtri o trasformazioni sposta l'origine: si corregge
 const q=card.getBoundingClientRect();card.style.left=r.left*2-q.left+'px';card.style.top=top*2-q.top+'px';
 void card.offsetWidth;card.style.transition='box-shadow .15s ease-out';
 try{card.setPointerCapture(id)}catch(e){}
 cardMove();cardDrag.raf=requestAnimationFrame(edge)}

// vicino al bordo alto o basso la pagina scorre da sola
function edge(){const d=cardDrag;if(!d)return;const v=d.y<EDGE?d.y-EDGE:d.y>innerHeight-EDGE?d.y-innerHeight+EDGE:0;
 if(v&&d.moved&&!d.fix)scrollBy({top:Math.max(-1,Math.min(1,v/EDGE))*18,behavior:'instant'});
 const z=d.zone;if(d.tile&&d.moved&&z.scrollWidth>z.clientWidth+2){const b=z.getBoundingClientRect(),h=d.x<b.left+48?-9:d.x>b.right-48?9:0;if(h){const s=z.scrollLeft;z.scrollLeft+=h;if(z.scrollLeft!==s)cardMove()}}
 d.raf=requestAnimationFrame(edge)}

// zona sotto il puntatore: una colonna vale per tutta l'altezza della sua fascia, anche dove è vuota
function zoneAt(x,y){let best=null,m=Infinity;for(const e of cardDrag.zones){if(!e.getClientRects().length)continue;const r=pos(e);
  if(!isGrid(e)&&cols(e.parentElement)>1){const b=pos(e.closest('.leaf,.band'));r.y=b.y;r.h=b.h}
  const n=dist(r,x,y);if(n<m){m=n;best=e}}return best}

function cardMove(){const d=cardDrag,x=d.x+(d.fix?0:scrollX),y=d.y+(d.fix?0:scrollY);d.card.style.transform=at(d.x-d.sx,d.y-d.sy,LIFT);
 if(!d.moved&&Math.hypot(d.x-d.sx,d.y-d.sy)<6)return;d.moved=true;
 if(d.dir>0?y>d.ext:y<d.ext)d.ext=y;else if(Math.abs(y-d.ext)>24){d.dir=-d.dir;d.ext=y}
 const zone=d.tile?d.zone:zoneAt(x,y),cur=d.gap||d.ph,same=cur.parentElement===zone,mark=zone===d.zone?d.ph:d.gap||hole(d.card);
 const kids=[...zone.children].filter(e=>e!==d.card&&e!==mark&&(d.tile?(e===d.ph||e.matches(TILE))&&e.getClientRects().length:!d.hub||e.dataset.h||e===d.ph)&&(e===d.ph||e.getClientRects().length));let ref;
 const flat=(d.tile||zone.matches('.pz-g'))&&kids.some(e=>Math.abs(pos(e).x-pos(kids[0]).x)>2||Math.abs(pos(e).x-pos(mark).x)>2);
 if(flat||(zone.matches('.cards')&&cols(zone)>1)){// griglia: si scambia con il riquadro più vicino
  const near=[...kids,...(same?[mark]:[])].map(e=>[dist(pos(e),x,y),e]).sort((a,b)=>a[0]-b[0])[0]?.[1];
  if(near===mark||(same&&near===d.last)){if(near===mark)d.last=null;return}
  d.last=near||null;const r=near&&pos(near),after=near&&(same?mark.compareDocumentPosition(near)&4:x>r.x+r.w/2);ref=after?kids[kids.indexOf(near)+1]||null:near||null}
 else{// colonna: si conta quanti riquadri sono sopra il puntatore, come se il segnaposto non ci fosse
  // il segnaposto va dove si trova il puntatore; un riquadro più alto si supera appena ci si entra, nel verso in cui ci si muove
  d.last=null;const m=same?pos(mark):null,sp=parseFloat(getComputedStyle(zone).rowGap)||0,H=m?m.h:Math.min(d.h,CAP);
  const lim=h=>{const l=Math.min(40,Math.max(0,h-H)/2);return(d.dir>0?Math.min(h,H)+l:h-l)+sp/2};
  ref=kids.find(e=>{const r=pos(e);return r.y+lim(r.h)-(m&&r.y>m.y?m.h+sp:0)>y})||null;
  if(same&&(kids[kids.findIndex(e=>mark.compareDocumentPosition(e)&4)]||null)===ref)return}
 // in un gruppo ci sono anche titoli e pulsanti che non si spostano: «in fondo» vuol dire dopo l'ultimo elemento spostabile
 if(!ref&&d.tile){const l=[...kids,mark].filter(e=>e.parentElement===zone).sort((a,b)=>a.compareDocumentPosition(b)&4?-1:1).at(-1);ref=l===mark?mark.nextSibling:l.nextSibling}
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
 if(ok)if(d.tile)tileSave(d.zone);else if(d.hub)hubSave();else pageSave(d.v)}

// un riquadro solo nel suo gruppo non ha dove andare: si prende quello che lo contiene
const solo=e=>{while(e&&!e.matches('#v-hub [data-h],'+UNIT)&&tileSibs(e.parentElement).filter(x=>x.getClientRects().length).length<2)e=e.parentElement.closest(TBOX+','+UNIT+',#v-hub [data-h]');return e};
// cosa si prende da qui: una voce intera, oppure un riquadro dalla sua intestazione; mai da pulsanti e campi. Con «Riordina» qualsiasi punto va bene
function cardHit(t){if(!t.closest||(document.body.classList.contains('sheet')&&t.closest('#fin')))return null;
 if(html.classList.contains('riord')){const g=t.closest('.grip');if(g)return solo(g.closest(TBOX+','+UNIT+',#v-hub [data-h]'));return t.closest('#fin :is([data-lp],.dh)')?null:solo(t.closest(TILE+','+UNIT+',#v-hub [data-h]'))}
 if(!t.closest('main')||t.closest('button,input,select,textarea,.dh,a:not(.card)'))return null;
 const row=t.closest(TROW);if(row&&(!row.matches('.sl')||t.closest('label')))return row;
 const h=t.closest('h1,h2,h3,h4,summary,.lbl');if(!h)return null;const b=h.closest('#sliders')?null:h.closest(TBOX+','+UNIT);if(b)return h.matches('summary,.lbl')&&h.parentElement!==b?null:solo(b);
 return h.matches('h1,h2,h3')?h.closest('#v-hub [data-h]'):null}
// con la tastiera: un posto avanti o indietro; i riquadri delle pagine e dell'Hub passano anche da una zona all'altra
cardStep=(e,n)=>{if(!e||cardDrag||!ready)return'';const see=l=>l.filter(x=>x.getClientRects().length);
 if(!e.matches('#v-hub [data-h],'+UNIT)){const p=e.parentElement;tileBase(tileSibs(p));const L=see(tileSibs(p)),o=L[L.indexOf(e)+n];if(!o)return'';if(n<0)o.before(e);else o.after(e);tileSave(p);const N=see(tileSibs(p));return`posto ${N.indexOf(e)+1} di ${N.length}`}
 const hub=e.matches('[data-h]'),v=pageV(),Z=hub?['hz-t','hz-a','hz-b','cards','hz-c','hz-d'].map($):pageOn(v).map(i=>$(PZ[v][i])),z=e.parentElement,L=see([...z.children]),o=L[L.indexOf(e)+n];
 if(o){if(n<0)o.before(e);else o.after(e)}else{const q=Z[Z.indexOf(z)+n];if(!q)return'';if(n<0)q.append(e);else q.prepend(e)}
 if(hub)hubSave();else pageSave(v);const N=see(Z.flatMap(q=>[...q.children]));return`posto ${N.indexOf(e)+1} di ${N.length}`};
// un ridisegno può togliere il riquadro mentre lo si trascina: si lascia perdere senza salvare
function cardLost(){const d=cardDrag;cancelAnimationFrame(d.raf);d.ph.remove();d.gap?.remove();html.classList.remove('sorting');cardDrag=null}
const obs=new MutationObserver(()=>{if(cardDrag){if(!cardDrag.card.isConnected||!cardDrag.ph.isConnected)cardLost();else return}tilePlace();window.riManiglie?.();obs.takeRecords()});
obs.observe(root,{childList:true,subtree:true});

const unpress=()=>{if(press)clearTimeout(press.t);press=null};
document.addEventListener('pointerdown',e=>{if(cardDrag||press||e.button||!e.isPrimary||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;noClick=false;const card=cardHit(e.target);if(!card)return;
 press={card,g:!!e.target.closest('.grip'),id:e.pointerId,x:e.clientX,y:e.clientY,t:setTimeout(cardPick,e.target.closest('.grip')?0:e.pointerType==='touch'?HOLD_T:HOLD)}});
addEventListener('pointermove',e=>{if(press?.id===e.pointerId){if(Math.hypot(e.clientX-press.x,e.clientY-press.y)<6)return;if(e.pointerType==='touch'&&!press.g)return unpress();cardPick()}
 if(cardDrag?.id===e.pointerId){cardDrag.x=e.clientX;cardDrag.y=e.clientY;cardMove()}});
addEventListener('pointerup',e=>{if(press?.id===e.pointerId)unpress();if(cardDrag?.id===e.pointerId){noClick=true;setTimeout(()=>{noClick=false},60);cardDrop(true)}});
addEventListener('pointercancel',e=>{if(press?.id===e.pointerId)unpress();if(cardDrag?.id===e.pointerId)cardDrop(false)});
addEventListener('scroll',()=>{if(cardDrag)cardMove()},{passive:true});
addEventListener('keydown',e=>{if(cardDrag&&e.key==='Escape'){noClick=true;cardDrop(false)}});
// le schede sono link: niente apertura al rilascio, niente trascinamento del link, niente menu della pressione lunga
addEventListener('click',e=>{if(noClick){noClick=false;e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('dragstart',e=>{if(e.target.closest?.('.card')||html.classList.contains('riord'))e.preventDefault()});
document.addEventListener('contextmenu',e=>{if(cardDrag||press)e.preventDefault()});
document.addEventListener('touchmove',e=>{if(cardDrag&&e.cancelable)e.preventDefault()},{passive:false});
}
