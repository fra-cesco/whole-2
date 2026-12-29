// WHOLE 3.0 · js/ui/marchio.js
// ===== segno «Quattro in uno»: quattro cerchi, uno per area, e l'apertura dell'Hub
// Ordine dei cerchi: in senso orario da in alto a destra, come A (Carriera, Finanza, Salute, Persona).
const SEGNO={d:18.5,luce:['#D5DFFF','#FFE4B8','#FFD3D1','#C3EEE4'],pos:[[1,-1],[1,1],[-1,1],[-1,-1]]};
const OGG={
 carriera:`<defs><radialGradient id="oc" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#8FB0FF"/><stop offset=".55" stop-color="#3F6BEA"/><stop offset="1" stop-color="#1F3FA8"/></radialGradient><radialGradient id="oc2" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#FFE3A8"/><stop offset=".55" stop-color="#F2B544"/><stop offset="1" stop-color="#B97812"/></radialGradient></defs><path d="M25 24v-6a7 7 0 0 1 7-7h8a7 7 0 0 1 7 7v6" fill="none" stroke="#1F3FA8" stroke-width="6"/><rect x="6" y="21" width="60" height="42" rx="11" fill="url(#oc)"/><path d="M6 38c18 8 42 8 60 0" fill="none" stroke="#1F3FA8" stroke-opacity=".55" stroke-width="3"/><rect x="30" y="36" width="12" height="13" rx="4" fill="url(#oc2)"/>`,
 finanza:`<defs><radialGradient id="of" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#FFE9B0"/><stop offset=".55" stop-color="#F5B63F"/><stop offset="1" stop-color="#B46E08"/></radialGradient></defs><path d="M10 47v9c0 6 12 10 26 10s26-4 26-10v-9z" fill="#B9750F"/><ellipse cx="36" cy="47" rx="26" ry="10" fill="url(#of)"/><path d="M10 34v9c0 6 12 10 26 10s26-4 26-10v-9z" fill="#B9750F"/><ellipse cx="36" cy="34" rx="26" ry="10" fill="url(#of)"/><path d="M10 21v9c0 6 12 10 26 10s26-4 26-10v-9z" fill="#B9750F"/><ellipse cx="36" cy="21" rx="26" ry="10" fill="url(#of)"/><ellipse cx="36" cy="21" rx="16" ry="5.6" fill="none" stroke="#B9750F" stroke-opacity=".6" stroke-width="2.4"/>`,
 salute:`<defs><radialGradient id="os" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#FFB3A8"/><stop offset=".55" stop-color="#EE5557"/><stop offset="1" stop-color="#A51E35"/></radialGradient></defs><path d="M36 64C18 52 6 41 6 27 6 16 14 9 23 9c6 0 10 3 13 8 3-5 7-8 13-8 9 0 17 7 17 18 0 14-12 25-30 37z" fill="url(#os)"/><path d="M16 24c1-5 4-7 8-7" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round" fill="none"/>`,
 persona:`<defs><radialGradient id="op" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#9BEBD8"/><stop offset=".55" stop-color="#1BAE94"/><stop offset="1" stop-color="#0A6455"/></radialGradient><radialGradient id="op2" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#D5F7EE"/><stop offset=".55" stop-color="#6FD3BF"/><stop offset="1" stop-color="#1D8C78"/></radialGradient></defs><circle cx="48" cy="24" r="11" fill="url(#op2)"/><path d="M30 62c0-14 8-23 18-23s18 9 18 23z" fill="url(#op2)"/><circle cx="27" cy="21" r="14" fill="url(#op)"/><path d="M4 65c0-17 10-27 23-27s23 10 23 27z" fill="url(#op)"/>`};
// raggio di ogni cerchio: dal voto medio dell'area (0-10); senza voti resta piccolo e tenue
function segnoSvg(voti){const d=SEGNO.d,r=voti.map(v=>v>0?15+1.5*v:18),f=n=>n.toFixed(2);
 let h=SEGNO.pos.map(([x,y],i)=>`<circle cx="${x*d}" cy="${y*d}" r="${f(r[i])}" fill="${A[i].c}"${voti[i]>0?'':' opacity=".35"'}/>`).join('');
 for(let i=0;i<4;i++){const j=(i+1)%4,[p,q]=[SEGNO.pos[i],SEGNO.pos[j]].map(([x,y])=>[x*d,y*d]),D=2*d;if(!(voti[i]>0&&voti[j]>0)||D>=r[i]+r[j])continue;
  const a=(r[i]**2-r[j]**2+D*D)/(2*D),k=Math.sqrt(r[i]**2-a*a),ux=(q[0]-p[0])/D,uy=(q[1]-p[1])/D,m=[p[0]+a*ux,p[1]+a*uy],s=[m[0]-k*uy,m[1]+k*ux],e=[m[0]+k*uy,m[1]-k*ux];
  h+=`<path d="M${f(s[0])} ${f(s[1])}A${f(r[i])} ${f(r[i])} 0 0 0 ${f(e[0])} ${f(e[1])}A${f(r[j])} ${f(r[j])} 0 0 0 ${f(s[0])} ${f(s[1])}Z" fill="${SEGNO.luce[i]}"/>`}
 return h+'<circle r="8.5" fill="#fff"/>'}
const areaVoto=a=>{const v=a.subs.map(s=>num(scores[s.k])).filter(v=>v>0);return v.length?v.reduce((x,y)=>x+y,0)/v.length:0};
// il messaggio dice dove guardare, senza giudicare
const SPAZIO={carriera:'La carriera chiede spazio',finanza:'Le finanze chiedono spazio',salute:'La salute chiede spazio',persona:'Le tue passioni chiedono spazio'};
function apertura(){
 const V=A.map(areaVoto),con=V.filter(v=>v>0),tutti=SUBS.filter(s=>num(scores[s.k])>0),box=$('apre');
 let t='Da dove partiamo?',p='Dai un voto alle tue aree: i cerchi crescono con te.',l='Dai i primi voti',go='sliders',k='';
 if(con.length){const media=tutti.reduce((s,x)=>s+num(scores[x.k]),0)/tutti.length,min=Math.min(...con),i=V.indexOf(min),gap=Math.max(...con)-min;
  const s=[...tutti].sort((a,b)=>num(scores[a.k])-num(scores[b.k]))[0],pari=tutti.every(x=>num(scores[x.k])===num(scores[s.k]));
  if(con.length<4){t='La tua ruota prende forma';p='Mancano i voti di '+A.filter((a,n)=>!V[n]).map(a=>a.n).join(', ')+'.';l='Completa i voti'}
  else if(gap>=1.5){t=SPAZIO[A[i].k];k=A[i].k;p='Media '+n1(media)+'. Il voto più basso è '+s.n+', '+n1(num(scores[s.k]))+'.';l='Apri '+s.n;go=s.k}
  else{t=min>=6?'Sei in equilibrio':'C’è spazio per crescere';p='Media '+n1(media)+(pari?'.':'. Da curare: '+s.n+', '+n1(num(scores[s.k]))+'.');l=pari?'Rivedi i voti':'Apri '+s.n;go=pari?'sliders':s.k}}
 box.dataset.k=k;$('apre-s').innerHTML=segnoSvg(V);$('apre-s').setAttribute('aria-label','I tuoi quattro cerchi: '+A.map((a,i)=>a.n+' '+(V[i]?n1(V[i]):'senza voto')).join(', '));
 $('apre-t').textContent=t;$('apre-p').textContent=p;const b=$('apre-b');b.textContent=l;b.dataset.vai=go;
 $('apre-a').innerHTML=A.map((a,i)=>`<a class="ar" href="#${a.k}" style="--c:${a.c}"><span class="ar-n">${a.n}</span><span class="ar-d">${a.subs.slice(0,2).map(s=>s.n).join(' e ')}</span><b>${V[i]?n1(V[i]):'–'}</b><svg viewBox="0 0 72 72" aria-hidden="true">${OGG[a.k]}</svg></a>`).join('')}
$('apre-b').addEventListener('click',e=>{if(!ready)return;const k=e.currentTarget.dataset.vai,s=SUBS.find(x=>x.k===k);if(s)go(s.l[0]);else{$('sliders').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('s-'+SUBS[0].k).focus({preventScroll:true})}});
