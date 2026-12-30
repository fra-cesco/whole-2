// WHOLE 3.0 · js/ui/ordina.js
// Elenchi da mettere in ordine: si trascina la maniglia oppure si usano le frecce. Le righe si leggono dal DOM al salvataggio.
// ordRiga(chiave,contenuto) → <li>; ordina(titolo,[{n,s}]) → Promise: gli indici nel nuovo ordine, o null se si annulla
const ordRiga=(k,html,nome)=>`<li data-ok="${esc(k)}"><span class="ord-h" aria-hidden="true">≡</span><div class="ord-c">${html}</div><button type="button" class="ord-b" data-ov="-1" aria-label="Sposta su ${esc(nome)}">↑</button><button type="button" class="ord-b" data-ov="1" aria-label="Sposta giù ${esc(nome)}">↓</button></li>`;
const ordLeggi=ol=>[...ol.children].map(l=>l.dataset.ok);
function ordina(titolo,L0){return new Promise(res=>{let d=$('ordd');if(!d){d=document.createElement('dialog');d.id='ordd';d.className='syd';d.setAttribute('aria-labelledby','ordd-t');document.body.appendChild(d)}if(d.open)return res(null);
 d.innerHTML=`<form method="dialog"><h2 id="ordd-t">${esc(titolo)}</h2><p class="mutd">Trascina dalle righette o usa le frecce.</p><ol class="ord">${L0.map((x,i)=>ordRiga(i,`<b>${esc(x.n)}</b>${x.s?`<small>${esc(x.s)}</small>`:''}`,x.n)).join('')}</ol><div class="row"><button class="btn" value="1">Salva l’ordine</button><button class="btn ghost" value="">Annulla</button></div></form>`;
 d.returnValue='';d.addEventListener('close',()=>res(d.returnValue==='1'?ordLeggi(d.querySelector('.ord')).map(Number):null),{once:true});d.showModal()})}
{let D=null;
const ferma=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// sposta una riga e fa scorrere le altre fino al posto nuovo
const muovi=(li,ref)=>{const ol=li.parentElement,R=[...ol.children].filter(e=>e!==D?.li),y0=R.map(e=>e.getBoundingClientRect().top);ol.insertBefore(li,ref);if(!ferma())R.forEach((e,i)=>{const dy=y0[i]-e.getBoundingClientRect().top;if(Math.abs(dy)>1)e.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:160,easing:'ease-out'})})};
const segui=()=>{const{li,y}=D;li.style.transform='';const r=li.getBoundingClientRect();li.style.transform=`translateY(${y-D.dy-r.top}px)`};
const passo=()=>{if(!D)return;const{li,y}=D;for(let n=li.parentElement.children.length;n--;){const su=li.previousElementSibling,giu=li.nextElementSibling;
 if(su&&y<su.offsetTop+su.offsetHeight/2+D.base())muovi(li,su);else if(giu&&y>giu.offsetTop+giu.offsetHeight/2+D.base())muovi(li,giu.nextElementSibling);else break}segui()};
const bordo=()=>{if(!D)return;const b=D.box.getBoundingClientRect(),a=Math.max(0,b.top),z=Math.min(innerHeight,b.bottom),v=D.y<a+50?-8:D.y>z-50?8:0;if(v){D.box.scrollTop+=v;passo()}D.raf=requestAnimationFrame(bordo)};
document.addEventListener('pointerdown',e=>{const h=e.target.closest?.('.ord-h');if(!h||D||e.button||!e.isPrimary)return;e.preventDefault();const li=h.closest('li'),r=li.getBoundingClientRect(),ol=li.parentElement;
 // .ord ha position:relative, quindi offsetTop delle righe parte dalla lista e non conta le animazioni in corso
 D={li,id:e.pointerId,y:e.clientY,dy:e.clientY-r.top,box:li.closest('dialog')||document.scrollingElement,base:()=>ol.getBoundingClientRect().top};li.classList.add('su');try{h.setPointerCapture(e.pointerId)}catch(x){}D.raf=requestAnimationFrame(bordo)});
document.addEventListener('pointermove',e=>{if(D?.id===e.pointerId){D.y=e.clientY;passo()}});
const giu=e=>{if(D?.id!==e.pointerId)return;cancelAnimationFrame(D.raf);D.li.style.transform='';D.li.classList.remove('su');D=null};
for(const t of['pointerup','pointercancel'])document.addEventListener(t,giu);
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ov]');if(!b)return;const li=b.closest('li'),v=+b.dataset.ov,o=v<0?li.previousElementSibling:li.nextElementSibling;if(o){muovi(li,v<0?o:o.nextElementSibling);li.scrollIntoView({block:'nearest'});b.focus()}});
}
