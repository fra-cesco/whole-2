// WHOLE 3.0 · js/ui/glass.js
// Liquid glass e movimento: lente che scivola sulla voce attiva della barra, intestazione di vetro quando
// il contenuto le scorre sotto, passaggio animato tra le sezioni (View Transitions) ed entrata dei contenuti.
{
 const wrap=$('nav'),html=document.documentElement,still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 // lente: misura la voce attiva e sposta l'indicatore (solo transform: nessun layout durante l'animazione)
 let lastX=null;
 function lens(anim){const a=wrap.querySelector('a[aria-current=page]');if(!a||!a.offsetParent){wrap.style.setProperty('--io','0');return}
  const side=matchMedia('(min-width:1024px)').matches;
  if(side){wrap.style.setProperty('--iy',a.offsetTop+'px');wrap.style.setProperty('--ih',a.offsetHeight+'px')}
  else{wrap.style.setProperty('--ix',a.offsetLeft+'px');wrap.style.setProperty('--iw',a.offsetWidth+'px')}
  wrap.style.setProperty('--ac-cur',getComputedStyle(a).getPropertyValue('--ac')||'var(--ink)');
  wrap.style.setProperty('--io','1');
  const x=side?a.offsetTop:a.offsetLeft;
  if(anim&&lastX!==null&&x!==lastX&&!still()){wrap.classList.remove('mv');void wrap.offsetWidth;wrap.classList.add('mv')}
  lastX=x}
 new MutationObserver(()=>lens(true)).observe(wrap,{subtree:true,attributes:true,attributeFilter:['aria-current']});
 addEventListener('resize',()=>lens(false));
 // piccola vibrazione al cambio di sezione (Android), come il tocco di un interruttore
 wrap.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.getAttribute('aria-current')!=='page')try{navigator.vibrate?.(8)}catch(_){}});

 // intestazione: vetro solo quando qualcosa le scorre sotto
 const bar=$('appbar');let sc=null;
 const onScroll=()=>{const s=scrollY>8;if(s!==sc){sc=s;bar.classList.toggle('sc',s)}};
 addEventListener('scroll',onScroll,{passive:true});onScroll();

 // passaggio tra le sezioni: la barra resta ferma, il contenuto sfuma; poi i riquadri entrano in sequenza
 let enterT=0;
 const enter=()=>{if(still())return;html.classList.remove('enter');void html.offsetWidth;html.classList.add('enter');clearTimeout(enterT);enterT=setTimeout(()=>html.classList.remove('enter'),700)};
 function routeFx(){if(document.startViewTransition&&!still()&&!document.hidden){const v=document.startViewTransition(()=>{route();enter()});for(const p of[v.ready,v.finished])p.catch(()=>{})}else{route();enter()}}
 removeEventListener('hashchange',route);addEventListener('hashchange',routeFx);
 requestAnimationFrame(()=>lens(false));
}
