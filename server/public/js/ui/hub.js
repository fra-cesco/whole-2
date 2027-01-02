// WHOLE 3.0 · js/ui/hub.js
// ===== hub
const WSM=matchMedia('(max-width:600px)');WSM.addEventListener?.('change',()=>wheel());
function wheel(){
 const sm=WSM.matches;$('wheel').setAttribute('viewBox',sm?'-318 -205 636 410':'-300 -250 600 500');const n=SUBS.length,R=sm?138:170,st=2*Math.PI/n;let h='<defs>'+A.map(a=>`<radialGradient id="wg-${a.k}" cx="0" cy="0" r="${R}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${a.c}" stop-opacity=".55"/><stop offset=".75" stop-color="${a.c}" stop-opacity=".95"/><stop offset="1" stop-color="${a.c}"/></radialGradient>`).join('')+'</defs>';
 for(let r=1;r<=10;r++)h+=`<circle r="${R*r/10}" fill="none" stroke="var(--line)" stroke-width="${r%5?1:2}"/>`;
 const arc=(r,a0,a1)=>{const x0=r*Math.sin(a0),y0=-r*Math.cos(a0),x1=r*Math.sin(a1),y1=-r*Math.cos(a1);return`M0 0L${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z`};
 SUBS.forEach((s,i)=>{const a0=i*st,a1=a0+st,v=num(scores[s.k]);
  h+=`<path d="${arc(R,a0,a1)}" fill="${s.a.c}" opacity=".12"/>`;
  h+=v>0?`<path class="s" data-a="${s.a.k}" data-s="${s.k}" d="${arc(R*v/10,a0+.012,a1-.012)}" fill="url(#wg-${s.a.k})" stroke="var(--bg)" stroke-width="2" stroke-linejoin="round"><title>${s.n}: ${v}</title></path>`:`<path class="s" data-a="${s.a.k}" data-s="${s.k}" d="${arc(R,a0,a1)}" fill="transparent"><title>${s.n}: senza voto</title></path>`;
  const m=a0+st/2,lx=(R+18)*Math.sin(m),ly=-(R+18)*Math.cos(m),anc=Math.abs(lx)<12?'middle':lx>0?'start':'end';
  h+=`<text x="${lx.toFixed(1)}" y="${(ly+5).toFixed(1)}" text-anchor="${anc}" font-size="15" font-weight="600" fill="var(--ink)">${s.n} <tspan font-weight="800" fill="${s.a.c}">${v||'–'}</tspan></text>`});
 const vals=SUBS.map(s=>num(scores[s.k])).filter(v=>v>0);const avg=vals.length?n1(vals.reduce((a,b)=>a+b,0)/vals.length):'–';
 const cs=cmpSnap();if(cs)SUBS.forEach((s,i)=>{const v0=num(cs.s?.[s.k]);if(v0>0)h+=`<path d="${arc(R*v0/10,i*st+.012,(i+1)*st-.012)}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 4" opacity=".75" pointer-events="none"/>`});
 h+=`<circle r="${sm?44:40}" fill="var(--card)" stroke="var(--line)"/><text class="c1" y="${sm?10:7}" text-anchor="middle" font-size="26" font-weight="600" font-family="Outfit,sans-serif" fill="var(--ink)">${avg}</text><text class="c2" y="${sm?30:25}" text-anchor="middle" font-size="11" fill="var(--mut)">media</text>`;
 $('wheel').innerHTML=h;$('rv-cap').textContent=cs?`Linea tratteggiata: la ruota del ${fdate(cs.data)} (media ${n1(snapAvg(cs))}).`:'';apertura()}
// ===== storico della ruota
const snaps=()=>of('ruota').filter(x=>x.data).sort((a,b)=>b.data.localeCompare(a.data));
const snapAvg=x=>{const v=SUBS.map(s=>num(x.s?.[s.k])).filter(v=>v>0);return v.length?v.reduce((a,b)=>a+b,0)/v.length:0};
function cmpSnap(){const S=snaps();if(state.cmp==='none')return null;if(state.cmp){const x=S.find(x=>x.id===state.cmp);if(x)return x}return S.find(x=>x.data<today())||null}
function outTxt(k){const v=num(scores[k]),cs=cmpSnap();let d='';if(cs&&num(cs.s?.[k])>0&&v>0){const df=v-num(cs.s[k]);if(df)d=`<sup class="${df>0?'up':'dn'}">${df>0?'▲':'▼'}${Math.abs(df)}</sup>`}return(v||'–')+d}
function rvRender(){const S=snaps(),t=today(),ls=S[0],iv=num(C('rvInt','90'));
 $('rv-when').innerHTML=ls?`Ultima valutazione salvata: <b>${fdate(ls.data)}</b>${iv?` · prossima entro il ${fdate(addD(ls.data,iv))}`:''}.`:'Salva periodicamente i voti per vedere come cambia la tua ruota nel tempo: ogni salvataggio diventa un punto di confronto.';
 const ri=$('rv-int');if(document.activeElement!==ri)ri.value=String(C('rvInt','90'));
 const rc=$('rv-cmp');if(document.activeElement!==rc){const cs=cmpSnap();rc.innerHTML=`<option value="none">Nessun confronto</option>`+S.map(x=>`<option value="${esc(x.id)}"${cs&&cs.id===x.id?' selected':''}>${fdate(x.data)} · media ${n1(snapAvg(x))}</option>`).join('');if(!cs)rc.value='none'}
 const ch=[...S].reverse().slice(-24);$('rv-trend').innerHTML=ch.length>1?`<p class="mutd" style="margin:0 0 4px">Media della ruota nel tempo</p>`+colsChart(ch.map(x=>[snapAvg(x),fdate(x.data)+': '+n1(snapAvg(x))]),{lab:[fshort(ch[0].data),fshort(ch[ch.length-1].data)]}):'';
 $('rv-list').innerHTML=S.slice(0,12).map((x,i)=>{const p=S[i+1];const df=p?snapAvg(x)-snapAvg(p):0;return`<li><span>${fdate(x.data)}</span><b>${n1(snapAvg(x))}${p&&Math.abs(df)>=.05?`<sup class="${df>0?'up':'dn'}">${df>0?'▲':'▼'}${n1(Math.abs(df))}</sup>`:''}</b><span class="mutd">${esc(x.nota||'')}</span><button type="button" data-rvdel="${esc(x.id)}" aria-label="Elimina la valutazione del ${fdate(x.data)}">×</button></li>`}).join('')}
// ===== dati accanto ai voti
const avgOf=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
function evid(k){const t=today(),w=addD(t,-6),m=addD(t,-29);const out=[];try{
 if(k==='studio'){const lb=libretto();if(lb.n)out.push('media '+n1(lb.w)+' · '+lb.Cacq+'/'+lb.tot+' CFU');const pe=of('esami').filter(x=>x.data>=t&&!has(x.voto)).length;if(pe)out.push(quanti(pe,'esame','esami')+' in programma');const o=oreNel('studio',w);if(o)out.push(oreMin(o)+' di studio in 7 giorni')}
 if(k==='lavoro'){const o=oreNel('lavoro',w);if(o)out.push(oreMin(o)+' di lavoro in 7 giorni');const c=of('candidature');const at=c.filter(x=>['Candidata','Colloquio','Offerta'].includes(x.stato)).length;if(c.length)out.push(quanti(at,'candidatura attiva','candidature attive')+' su '+c.length);const g=giornoInfo(t).filter(v=>v.k==='turno'||v.k==='assenza').map(v=>v.t+(v.dalle?' '+v.dalle+'–'+v.alle:''));if(g.length)out.push('oggi: '+g.join(', '))}
 if(k==='proprieta'){const sc=agenda().filter(([d,,l])=>leafArea(l)?.k==='proprieta'&&d<=addD(t,45));if(sc.length)out.push(quanti(sc.length,'scadenza','scadenze')+' nei prossimi 45 giorni');const y=['spese-veicolo','spese-casa'].flatMap(of).filter(x=>x.data>=addD(t,-365)).reduce((s,x)=>s+num(x.imp),0);if(y)out.push(eur.format(y)+' di spese in 12 mesi')}
 if(k==='asset'){const K=kbNums();if(K?.inv)out.push(eur.format(K.inv)+' investiti')}
 if(k==='cashflow'){const K=kbNums();if(K){out.push('liquidità '+eur.format(K.liq));const f=K.p;if(f.i||f.o){out.push('mese scorso '+(f.i-f.o>=0?'+':'')+eur.format(f.i-f.o));if(f.i)out.push('risparmio '+pct((f.i-f.o)/f.i*100));if(f.i&&f.v>0)out.push('investimento '+pct(f.v/f.i*100))}}}
 if(k==='clinica'){const md=Object.entries(moodDays()).filter(([d])=>d>=addD(t,-6)).map(x=>x[1]);if(md.length)out.push('umore medio '+n1(avgOf(md))+'/5');const bp=of('pressione').filter(x=>x.data>=m&&num(x.sist));if(bp.length)out.push('pressione media '+Math.round(avgOf(bp.map(x=>num(x.sist))))+'/'+Math.round(avgOf(bp.map(x=>num(x.diast)))));const fa=of('farmaci').filter(x=>!x.al||x.al>=t).length;const si=of('sintomi').filter(x=>x.data>=m).length;if(fa)out.push(quanti(fa,'farmaco attivo','farmaci attivi'));if(si)out.push(quanti(si,'sintomo','sintomi')+' in 30 giorni');const pr=of('clinica').filter(x=>x.prox&&x.prox>=t).sort((a,b)=>a.prox.localeCompare(b.prox))[0];if(pr)out.push('prossimo controllo '+fshort(pr.prox))}
 if(k==='allenamento'){const mn=of('allenamento').filter(x=>x.data>=w).reduce((s,x)=>s+num(x.min),0);out.push(mn+' di '+num(C('minSett',150))+' minuti in 7 giorni')}
 if(k==='alimentazione'){const by={};for(const x of of('alimentazione'))if(x.data>=w)by[x.data]=(by[x.data]||0)+num(x.kcal);const a=avgOf(Object.values(by));if(isFinite(a))out.push(Math.round(a)+' kcal di media (obiettivo '+num(C('kcal',2000))+')');const ps=of('peso').filter(x=>x.data).sort((a,b)=>b.data.localeCompare(a.data));if(ps[0])out.push('peso '+n1(num(ps[0].kg||ps[0].peso))+' kg')}
 if(k==='sonno'){const sl=of('sonno').filter(x=>x.data>=w).map(sleepOf).filter(Boolean);if(sl.length)out.push(fh(avgOf(sl.map(x=>x.sleep)))+' di media in 7 notti (obiettivo '+num(C('oreGoal',8))+' h)')}
 if(k==='cultura'){const lb=of('libri').filter(x=>x.stato==='Letto'&&inY(x.al)).length,fm=of('film').filter(x=>x.stato==='Visto'&&inY(x.data)).length;if(lb||fm)out.push(lb+' di '+num(C('goalLibri',12))+' libri e '+fm+' film nel '+yr())}
 if(k==='relazioni'){const ppl=['famiglia','amici','amore'].flatMap(of);const dr=ppl.filter(x=>overdue(x)>0).length;const it=of('interazioni').filter(x=>x.data>=m).length;if(ppl.length||it)out.push(quanti(it,'interazione','interazioni')+' in 30 giorni'+(dr?' · '+quanti(dr,'persona','persone')+' da risentire':''))}
 if(k==='viaggi'){const v=of('viaggi');const nx=v.filter(x=>x.dal&&x.dal>=t&&x.stato!=='Sogno').sort((a,b)=>a.dal.localeCompare(b.dal))[0];const fy=v.filter(x=>x.stato==='Fatto'&&inY(x.dal)).length;if(nx)out.push(nx.nome+' '+inGg(daysBetween(t,nx.dal)));if(v.length)out.push(quanti(fy,'viaggio fatto','viaggi fatti')+' nel '+yr())}
 const H=habits().filter(h=>!h.arch&&h.area===k);if(H.length){const r=H.map(rate30).filter(isFinite);out.push((H.length===1?'abitudine «'+H[0].nome+'»':H.length+' abitudini')+(r.length?' al '+pct(avgOf(r)):''))}
 }catch(e){}
 return out.length?out.join(' · '):'Ancora nessun dato in questa sezione.'}
function sliders(){
 if(!$('sliders').children.length)$('sliders').innerHTML=A.map(a=>`<div class="grp" style="--c:${a.c}"><h3><i style="background:${a.c}"></i>${a.n}</h3>`+a.subs.map(s=>`<div class="sl"><label for="s-${s.k}">${s.n}</label><input type="range" id="s-${s.k}" data-k="${s.k}" min="0" max="10" step="1" aria-describedby="e-${s.k}"><output id="o-${s.k}"></output><small id="e-${s.k}"></small></div>`).join('')+`</div>`).join('');
 for(const s of SUBS){const el=$('s-'+s.k);if(document.activeElement!==el)el.value=num(scores[s.k]);el.style.setProperty('--p',el.value*10+'%');$('o-'+s.k).innerHTML=outTxt(s.k);$('e-'+s.k).textContent=evid(s.k)}}
function cards(){if(cardDrag){cardDrag.stale=true;return}for(const a of A){let e=hubEl(a.k);if(!e){e=document.createElement('a');e.className='card';e.href='#'+a.k;e.dataset.h=a.k;e.draggable=false;e.style.setProperty('--c',a.c);$('cards').append(e)}
  e.innerHTML=`<h3>${a.n} →</h3><dl>${kpis(a.k).map(([l,v])=>`<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`}
 hubPlace()}
function hub(){wheel();sliders();rvRender();bkRender();cards();renderAgenda();habToday();prpHub();
 const qn=$('qa-conto');if(document.activeElement!==qn){const v=qn.value;qn.innerHTML=conti().map(c=>`<option${c===v?' selected':''}>${esc(c)}</option>`).join('')}
 const qc=$('qa-cat');if(document.activeElement!==qc){const v=qc.value;qc.innerHTML=kbCats().map(c=>`<option${c===v?' selected':''}>${esc(c)}</option>`).join('')}}

