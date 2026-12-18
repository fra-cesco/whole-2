// WHOLE 2.0 · js/ui/nav.js
// ===== navigazione
const state={area:null,sub:{},leaf:{},edit:null,q:'',tag:''};
const ICO={hub:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4M12 12H3"/>',carriera:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5A2.5 2.5 0 0 1 11 3h2a2.5 2.5 0 0 1 2.5 2.5V7M3 13h18"/>',finanza:'<path d="M19 7V5.5A2.5 2.5 0 0 0 16.5 3h-11A2.5 2.5 0 0 0 3 5.5v13A2.5 2.5 0 0 0 5.5 21h13a2.5 2.5 0 0 0 2.5-2.5V16"/><path d="M21 10h-4.5a2 2 0 0 0 0 4H21z"/>',salute:'<path d="M20.4 5.1a5.2 5.2 0 0 0-7.4 0L12 6.2l-1-1.1a5.2 5.2 0 0 0-7.4 7.4L12 21l8.4-8.5a5.2 5.2 0 0 0 0-7.4z"/><path d="M3.5 12.5h4.5l1.5-2.5 3 5 1.5-2.5h6"/>',persona:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',abitudini:'<circle cx="12" cy="12" r="9"/><path d="m8 12.2 2.8 2.8L16.2 9.4"/>'};
const svgI=(k,c='')=>`<svg viewBox="0 0 24 24" aria-hidden="true"${c?` style="color:${c}"`:''}>${ICO[k]}</svg>`;
$('nav').insertAdjacentHTML('beforeend',`<a href="#hub" data-r="">${svgI('hub')}<span>Hub</span></a>`+A.map(a=>`<a href="#${a.k}" data-r="${a.k}" style="--ac:${a.c}">${svgI(a.k)}<span>${a.n}</span></a>`).join('')+`<a href="#abitudini" data-r="abitudini" class="nhab" style="--ac:var(--hab)">${svgI('abitudini')}<span>Abitudini</span></a>`);
$('appbar').innerHTML=`<b>WHOLE</b><a href="#abitudini" data-r="abitudini" class="ab-hab">${svgI('abitudini')}<span>Abitudini</span></a>`;
function route(){const h=location.hash.slice(1);state.area=A.find(a=>a.k===h)||null;state.hab=h==='abitudini';state.hedit=null;state.edit=null;state.q='';state.tag='';$('q').value='';$('out').hidden=true;
 for(const a of document.querySelectorAll('nav a')){a.removeAttribute('aria-current');if(a.dataset.r===(state.hab?'abitudini':state.area?.k||''))a.setAttribute('aria-current','page')}
 $('v-hub').hidden=!!state.area||state.hab;$('v-area').hidden=!state.area;$('v-hab').hidden=!state.hab;if(state.hab){document.documentElement.style.setProperty('--a','var(--hab)');habForm()}render();if(state.area||state.hab)scrollTo(0,0)}
addEventListener('hashchange',route);
$('skip').addEventListener('click',()=>$('main').focus());
$('v-area').addEventListener('click',e=>{if(!ready)return;if(e.target.id==='pi-go'){const v=$('pi-txt').value;if(!v.trim())return toast('Incolla almeno una riga',false);pianoImport(v)}if(e.target.id==='pi-lib')pianoDaLibretto()});
// schede orizzontali: sfumatura dove c'è altro e scheda attiva sempre visibile
function tabFade(t){const m=t.scrollWidth-t.clientWidth;t.classList.toggle('fl',m>2&&t.scrollLeft>4);t.classList.toggle('fr',m>2&&t.scrollLeft<m-4)}
let tabRaf=0;function tabFx(){tabRaf=0;for(const t of document.querySelectorAll('.tabs,.tabs2,.hv-nav')){if(!t.offsetParent)continue;const a=t.querySelector('[aria-pressed=true]');if(a&&t.dataset.cur!==a.textContent){t.dataset.cur=a.textContent;const x=a.offsetLeft-t.offsetLeft;if(x<t.scrollLeft||x+a.offsetWidth>t.scrollLeft+t.clientWidth)t.scrollLeft=x-t.clientWidth/2+a.offsetWidth/2}tabFade(t)}}
new MutationObserver(()=>{if(!tabRaf)tabRaf=requestAnimationFrame(tabFx)}).observe(document.querySelector('main'),{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
document.addEventListener('scroll',e=>{const t=e.target;if(t.matches?.('.tabs,.tabs2,.hv-nav'))tabFade(t)},true);addEventListener('resize',()=>{if(!tabRaf)tabRaf=requestAnimationFrame(tabFx)});
function go(leaf){const s=leafArea(leaf);state.sub[s.a.k]=s.k;state.leaf[s.k]=leaf;if(location.hash==='#'+s.a.k)route();else location.hash=s.a.k}

// ===== KPI
function kpis(k){
 if(k==='carriera'){const lb=libretto();const c=of('candidature');return[['Media ponderata',lb.n?n1(lb.w):'–'],['Base di laurea',lb.n?n1(lb.base):'–'],[(()=>{const r=percorso();return r.anno?(r.fc?`CFU · ${r.fc}° fuori corso`:`CFU · ${r.anno}° anno`):'CFU'})(),`${lb.Cacq} / ${lb.tot}`],['Candidature attive',c.filter(x=>['Candidata','Colloquio','Offerta'].includes(x.stato)).length]]}
 if(k==='finanza'){const K=kbNums()||{liq:0,ex:0,inv:0,m:{i:0,o:0}};const pr=sumVal(['immobili','veicoli'])-debTot();return[['Patrimonio netto',eur.format(K.liq+(K.ex||0)+K.inv+pr)],['Liquidità',eur.format(K.liq)],['Investito',eur.format(K.inv)],['Uscite del mese',eur.format(K.m.o)]]}
 if(k==='salute'){const sl=of('sonno').filter(x=>x.data>=addD(today(),-7)).map(sleepOf).filter(Boolean);const avg=sl.length?fh(sl.reduce((s,x)=>s+x.sleep,0)/sl.length):'–';const[ws]=weekR();const tr=of('allenamento').filter(x=>x.data>=ws);const kc=of('alimentazione').filter(x=>x.data===today()).reduce((s,x)=>s+num(x.kcal),0);return[['Sonno medio 7 gg',avg],['Minuti di allenamento',tr.reduce((s,x)=>s+num(x.min),0)],['Kcal oggi',Math.round(kc)],['Farmaci attivi',of('farmaci').filter(x=>!x.al||x.al>=today()).length]]}
 if(k==='persona'){const ppl=['famiglia','amici','amore'].flatMap(of);return[['Libri letti nel '+yr(),of('libri').filter(x=>x.stato==='Letto'&&inY(x.al)).length],['Film visti nel '+yr(),of('film').filter(x=>x.stato==='Visto'&&inY(x.data)).length],['Da risentire',ppl.filter(x=>overdue(x)>0).length],['Interazioni del mese',of('interazioni').filter(x=>inM(x.data)).length]]}
}

