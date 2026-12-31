// WHOLE 3.0 · js/features/anno.js
// Cultura: riepilogo di un anno intero. A gennaio l'invito compare da solo in cima alla sezione; il pulsante tra gli strumenti c'è sempre.
// Non salva nulla: legge le voci e conta solo quelle finite, con una data dell'anno scelto e non futura.
const ANNO=[
 {l:'libri',n:'Libri',uno:'libro letto',tanti:'libri letti',dk:'al',ok:x=>x.stato==='Letto',piu:[['Autore più letto',x=>x.aut?[x.aut]:[]]]},
 {l:'film',n:'Film',uno:'film visto',tanti:'film visti',dk:'data',ok:x=>x.stato==='Visto',piu:[['Regia più vista',x=>tags(x.aut)],['Genere più visto',x=>tags(x.gen)]]},
 {l:'serietv',n:'Serie TV',uno:'serie finita',tanti:'serie finite',dk:'data',ok:x=>x.stato==='Vista',piu:[['Piattaforma più usata',x=>tags(x.aut)]]},
 {l:'musica',n:'Musica',uno:'ascolto',tanti:'ascolti',dk:'data',sq:1,ok:x=>stOf('musica',x)==='Ascoltato',piu:[['Artista più ascoltato',x=>x.aut?[x.aut]:[]]]},
 {l:'concerti',n:'Concerti ed eventi',uno:'evento',tanti:'eventi',dk:'data',ok:()=>true,tit:x=>x.art,piu:[['Più presente',x=>x.art?[x.art]:[]]]},
 {l:'esperienze',n:'Altre esperienze',uno:'esperienza',tanti:'esperienze',dk:'data',ok:x=>x.stato==='Fatto',piu:[['Tipo più frequente',x=>x.tipo?[x.tipo]:[]]]}];
const annoVoci=(s,y)=>of(s.l).filter(x=>s.ok(x)&&inY(x[s.dk],y)&&x[s.dk]<=today());
const annoTutti=()=>[...new Set(ANNO.flatMap(s=>of(s.l).filter(x=>s.ok(x)&&x[s.dk]&&x[s.dk]<=today()).map(x=>x[s.dk].slice(0,4))))].sort().reverse();
// i più presenti: solo se compaiono almeno due volte e i pari merito sono al massimo tre
function annoPiu(D,f){const n={};for(const x of D)for(const k of new Set(f(x)))n[k]=(n[k]||0)+1;const m=Math.max(0,...Object.values(n)),t=Object.keys(n).filter(k=>n[k]===m);return m>1&&t.length<4?[t.join(', '),m]:null}
function annoDati(y){const S=ANNO.map(s=>({s,D:annoVoci(s,y),p:annoVoci(s,String(y-1)).length})),mesi=Array(12).fill(0);
 for(const{s,D}of S)for(const x of D)mesi[+x[s.dk].slice(5,7)-1]++;
 return{S:S.filter(v=>v.D.length),mesi,senza:ANNO.reduce((t,s)=>t+of(s.l).filter(x=>s.ok(x)&&!x[s.dk]).length,0)}}
const annoMese=(i,o='long')=>new Date(2026,i,1).toLocaleDateString('it-IT',{month:o});
function annoSez({s,D,p},y){const T=s.tit||(x=>x.tit),somma=k=>D.reduce((t,x)=>t+num(x[k]),0),riga=(l,v)=>v?`<div><dt>${l}</dt><dd>${v}</dd></div>`:'';
 const top=D.filter(x=>num(x.voto)>=4||x.like).sort((a,b)=>num(b.voto)-num(a.voto)||!!b.like-!!a.like||String(b[s.dk]).localeCompare(a[s.dk])).slice(0,3),V=D.filter(x=>num(x.voto)),d=D.length-p;
 const voce=x=>{const st=`<b>${esc(T(x)||'Senza titolo')}</b>${num(x.voto)?`<span class="st">${stars(x.voto)}</span>`:x.like?'<span class="hrt" title="Mi è piaciuto">♥</span>':''}`;
  return`<li>${MEDIA[s.l]?`${poster({tit:x.tit,cov:x.cov},1,s.sq)}`:''}${st}</li>`};
 return`<section><h3>${s.n}</h3><p><b>${quanti(D.length,s.uno,s.tanti)}</b>${p?` <span class="mutd">· ${d?`${Math.abs(d)} in ${d>0?'più':'meno'} del ${y-1}`:`come nel ${y-1}`}</span>`:''}</p>
 ${top.length?`<p class="mutd">I preferiti</p><ol class="an-top${MEDIA[s.l]?'':' an-txt'}">${top.map(voce).join('')}</ol>`:''}
 <dl class="fs-d">${s.piu.map(([l,f])=>{const r=annoPiu(D,f);return r?riga(l,`${esc(r[0])} <span class="mutd">· ${r[1]} volte</span>`):''}).join('')}${V.length?riga('Voto medio',n1(V.reduce((t,x)=>t+num(x.voto),0)/V.length)+' su 5'):''}${s.l==='libri'&&somma('pag')?riga('Pagine',somma('pag').toLocaleString('it-IT')):''}${s.l==='film'?riga('Al cinema',D.filter(x=>x.dove==='Cinema').length):''}${s.l==='concerti'&&somma('prezzo')?riga('Biglietti',eur2.format(somma('prezzo'))):''}${s.l==='esperienze'&&somma('ore')?riga('Ore',n1(somma('ore'))):''}</dl></section>`}
function annoApri(y){const Y=annoTutti();if(!Y.length)return show('Il riepilogo compare quando hai almeno un titolo finito, con la sua data.');
 const pref=today().slice(5,7)==='01'?String(yr()-1):yr();y=Y.includes(String(y))?String(y):Y.includes(pref)?pref:Y[0];
 let d=$('and');if(!d){d=document.createElement('dialog');d.id='and';d.className='syd';d.setAttribute('aria-labelledby','an-t');document.body.appendChild(d)}
 const{S,mesi,senza}=annoDati(y),mx=Math.max(...mesi),best=mesi.filter(n=>n===mx).length===1&&mx>1?mesi.indexOf(mx):-1,tot=mesi.reduce((a,b)=>a+b,0);
 d.style.setProperty('--c','var(--per)');
 d.innerHTML=`<h2 id="an-t">Il tuo ${y} in Cultura</h2>${y===yr()?'<p class="mutd">L’anno è ancora in corso: il riepilogo si aggiorna da solo.</p>':''}
 ${Y.length>1?`<label for="an-y" class="an-y">Anno<select id="an-y">${Y.map(v=>`<option${v===y?' selected':''}>${v}</option>`).join('')}</select></label>`:''}
 <div class="hist" role="img" aria-label="Titoli per mese: ${mesi.map((n,i)=>annoMese(i)+' '+n).join(', ')}">${mesi.map((n,i)=>`<i style="height:${Math.max(3,n/mx*100)}%" title="${annoMese(i)}: ${n}"></i>`).join('')}</div><p class="hl" aria-hidden="true"><span>gen</span><span>dic</span></p>
 <p>${tot===1?'1 titolo in tutto':tot+' titoli in tutto'}${best>=0?`. Il mese più ricco è stato <b>${annoMese(best)}</b>, con ${mx}`:''}.</p>
 ${S.map(v=>annoSez(v,y)).join('')}
 ${senza?`<p class="mutd">${senza===1?'Un titolo finito non ha una data, quindi non rientra':senza+' titoli finiti non hanno una data, quindi non rientrano'} in nessun anno.</p>`:''}
 <div class="row"><button type="button" class="btn" data-anx="1">Chiudi</button></div>`;
 covLoad(d);if(!d.open)d.showModal();d.scrollTop=0}
// a gennaio, in cima a ogni scheda di Cultura, l'anno appena finito
function annoInvito(){if(today().slice(5,7)!=='01')return'';const y=String(yr()-1),{S}=annoDati(y);if(!S.length)return'';
 return`<div class="an-inv"><div><h3>Il tuo ${y} in Cultura</h3><p>${S.map(({s,D})=>quanti(D.length,s.uno,s.tanti)).join(' · ')}</p></div><button type="button" class="btn" data-anno="${y}">Apri il riepilogo</button></div>`}
for(const l of SUBS.find(s=>s.k==='cultura').l){const E=EXTRA[l];EXTRA[l]=k=>annoInvito()+(E?E(k):'');TOOLS[l]=(TOOLS[l]||[]).concat([['Riepilogo dell’anno',()=>annoApri()]])}
document.addEventListener('click',e=>{const t=e.target.closest?.('[data-anno],[data-anx]');if(!t||!ready)return;if(t.dataset.anx)$('and').close();else annoApri(t.dataset.anno)});
document.addEventListener('change',e=>{if(e.target.id==='an-y'){annoApri(e.target.value);$('an-y')?.focus()}});
