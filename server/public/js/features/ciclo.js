// WHOLE 3.0 · js/features/ciclo.js
// Diario del ciclo: previsioni, calendario, sintomi, attività sessuale, temperatura basale e riepilogo per il medico.
const CYF=['Leggero','Medio','Abbondante','Molto abbondante'],CYP={m:'Mestruale',f:'Follicolare',o:'Fertile',l:'Luteale',pms:'Premestruale'};
function preg(){return C('cobj','')==='Gravidanza in corso'}
function cycList(){return of('ciclo').filter(x=>x.inizio).sort((a,b)=>a.inizio.localeCompare(b.inizio))}
function cyLogs(){return of('ciclo-giorni').filter(x=>x.data).sort((a,b)=>a.data.localeCompare(b.data))}
function bbtShift(lg){const p=lg.filter(x=>num(x.temp)>34&&num(x.temp)<43).map(x=>({d:x.data,t:num(x.temp)}));for(let i=6;i+2<p.length;i++){const m=Math.max(...p.slice(i-6,i).map(o=>o.t));if(p[i].t>m&&p[i+1].t>m&&p[i+2].t>=m+0.2-1e-9)return{date:p[i].d,cover:m}}return null}
function cyc(){const r=cycList().filter(x=>x.inizio<=today());if(!r.length)return null;const t=today(),all=cyLogs();
 const rows=r.map((x,i)=>{const nx=r[i+1],len=nx?daysBetween(x.inizio,nx.inizio):null,dur=x.fine&&x.fine>=x.inizio?daysBetween(x.inizio,x.fine)+1:null;return{x,len,dur,ok:len!=null&&len>=15&&len<=90&&!x.escludi}});
 const iv=rows.filter(o=>o.ok).map(o=>o.len),last=iv.slice(-6),est=!last.length;
 const len=est?(num(C('cdef',28))||28):avgOf(last);
 const ds=rows.filter(o=>o.dur&&o.dur<=15&&!o.x.escludi).map(o=>o.dur).slice(-6),dur=ds.length?avgOf(ds):5;
 const v=last.length>1?Math.sqrt(avgOf(last.map(x=>(x-len)**2))):null;
 const lut=Math.min(18,Math.max(9,num(C('luteale',14))||14));
 const lastX=r[r.length-1],lastS=lastX.inizio,day=daysBetween(lastS,t)+1;
 const lg=all.filter(x=>x.data>=lastS),sh=bbtShift(lg),lh=lg.filter(x=>x.lh==='Picco'||x.lh==='Positivo').pop();
 let ovC=null,src='stima';if(sh){ovC=addD(sh.date,-1);src='temperatura'}else if(lh){ovC=addD(lh.data,1);src='test LH'}
 let ov,next;if(ovC&&daysBetween(lastS,ovC)>=7){ov=ovC;next=addD(ov,lut)}else{next=addD(lastS,Math.round(len));ov=addD(next,-lut);src='stima'}
 const spread=v!=null?Math.max(1,Math.round(v)):(est?4:2);
 return{len,dur,var:v,est,next,lastS,lastX,day,ov,src,fert:[addD(ov,-5),addD(ov,1)],pms:addD(next,-5),lut,spread,late:daysBetween(next,t),rows,iv,lg,all,sh,open:!lastX.fine&&day>=1&&day<=12?lastX:null}}
function cyPhase(c,d){const r=c.rows;let k=-1;for(let i=0;i<r.length;i++)if(r[i].x.inizio<=d)k=i;if(k<0)return null;const o=r[k],cur=k===r.length-1,cd=daysBetween(o.x.inizio,d)+1;
 const L=o.len||(cur?daysBetween(o.x.inizio,c.next):Math.round(c.len)),du=o.dur||Math.round(c.dur),ovd=cur?daysBetween(o.x.inizio,c.ov)+1:L-c.lut;
 const p=cd<=du?'m':cd<ovd-5?'f':cd<=ovd+1?'o':(L-cd<5&&cd<=L)?'pms':'l';return{cd,p,k}}
// attività sessuale: sta nel campo «rapporti» del diario; «No» e vuoto non contano
const CYH='<svg class="cy-ht" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.5 2 12 2 8a5.2 5.2 0 0 1 10-2.1A5.2 5.2 0 0 1 22 8c0 4-3 7.5-10 13z"/></svg>';
const cySex=x=>!!x.rapporti&&x.rapporti!=='No';
const cySexDays=()=>new Set(cyLogs().filter(cySex).map(x=>x.data));
const cySolo=x=>!Object.entries(x).some(([k,v])=>!['id','leaf','ts','data','rapporti'].includes(k)&&v!==''&&v!=null&&v!==false);
function cySexTg(d){const t=today();if(d>t){toast('Puoi segnare solo oggi e i giorni passati',false);return}
 const r=cyLogs().filter(x=>x.data===d),on=r.filter(cySex),old=r.map(({id,...z})=>[id,z]);
 if(on.length){for(const{id,...z}of on){delete z.rapporti;if(cySolo(z))del(id);else put(id,z,1)}last={id:old[0][0],obj:old[0][1],extra:old.slice(1)};render();toast('Tolto dal '+fshort(d),true)}
 else if(r.length){put(old[0][0],{...old[0][1],rapporti:'Sì'});last={id:old[0][0],obj:old[0][1]};toast('Attività sessuale segnata il '+fshort(d),true)}
 else{const id=uid();put(id,{leaf:'ciclo-giorni',data:d,rapporti:'Sì',ts:Date.now()});last={id,neu:true};toast('Attività sessuale segnata il '+fshort(d),true)}
 document.querySelector(`#v-area [data-cyd="${d}"]`)?.focus({preventScroll:true})}
function cySexBox(c){const D=[...cySexDays()].filter(d=>d<=today()).sort();if(!D.length)return'';const n=D.filter(d=>d>=c.lastS),f=n.filter(d=>d>=c.fert[0]&&d<=c.fert[1]).length;
 return`<div class="box"><h3>Attività sessuale</h3>${preg()?'':`<p class="big">${n.length} <small>${n.length===1?'giorno':'giorni'} in questo ciclo</small></p>`}<p class="mutd">Ultimo giorno segnato: ${fdate(D[D.length-1])}.${!preg()&&n.length?` Nella finestra fertile stimata: ${f}.`:''}</p></div>`}
function cyMarks(c,from,to){const M={},t=today(),add=(d,k)=>{if(d>=from&&d<=to)(M[d]=M[d]||new Set).add(k)};
 for(const o of c.rows){const x=o.x;let e=x.fine&&x.fine>=x.inizio?x.fine:(x===c.lastX?(c.day<=Math.round(c.dur)?t:addD(x.inizio,Math.round(c.dur)-1)):addD(x.inizio,Math.round(c.dur)-1));if(daysBetween(x.inizio,e)>20)e=addD(x.inizio,20);for(let d=x.inizio;d<=e;d=addD(d,1))add(d,'p')}
 for(const x of c.all){if(CYF.includes(x.flusso))add(x.data,'p');else if(x.flusso==='Spotting')add(x.data,'s');if(!cySolo(x))add(x.data,'log')}
 if(!preg()){const L=Math.round(c.len),s0=c.late>0?t:c.next;for(let k=0;k<4;k++){const s=addD(s0,k*L),ov=k?addD(s,-c.lut):c.ov;
  for(let i=0;i<Math.round(c.dur);i++){const d=addD(s,i);if(d>=t)add(d,'pp')}
  for(let i=-5;i<=1;i++){const d=addD(ov,i);if(d>=c.lastS)add(d,i===0?'ov':'f')}
  for(let i=1;i<=5;i++){const d=addD(s,-i);if(d>=c.lastS&&d>=t)add(d,'pms')}}}
 return M}
function cyCal(c){const off=state.cyM||0,b=new Date();b.setDate(1);b.setMonth(b.getMonth()+off);const y=b.getFullYear(),m=b.getMonth(),nd=new Date(y,m+1,0).getDate(),from=ymd(new Date(y,m,1)),to=ymd(new Date(y,m,nd)),M=c?cyMarks(c,from,to):{},lead=(new Date(y,m,1).getDay()+6)%7,t=today(),P=preg(),SX=cySexDays(),UM=umoreGiorni(),sm=!!state.cyS;
 let h='<span></span>'.repeat(lead);
 for(let d=1;d<=nd;d++){const ds=ymd(new Date(y,m,d)),s=M[ds]||new Set(),k=['p','ov','pp','f','pms'].find(z=>s.has(z))||'';
  const lab=[s.has('p')&&'mestruazione',s.has('pp')&&!s.has('p')&&'mestruazione prevista',s.has('ov')&&'ovulazione stimata',s.has('f')&&'finestra fertile',s.has('pms')&&'premestruale',s.has('s')&&'spotting',SX.has(ds)&&'attività sessuale',UM[ds]&&'umore: '+UM[ds].t,s.has('log')&&'diario compilato'].filter(Boolean).join(', ');
  h+=`<button type="button" class="cyd${k?' k-'+k:''}${ds===t?' td':''}" data-cyd="${ds}" aria-label="${d}${lab?', '+lab:''}"${ds===t?' aria-current="date"':''}>${d}${s.has('s')?'<i class="sp"></i>':''}${UM[ds]?`<em aria-hidden="true">${UM[ds].e}</em>`:''}${s.has('log')?'<i class="lg"></i>':''}${SX.has(ds)?CYH:''}</button>`}
 const mn=new Date(y,m,1).toLocaleDateString('it-IT',{month:'long',year:'numeric'});
 return`<div class="box cy-cal"><div class="cy-mh"><button type="button" class="btn ghost sm" data-cym="-1" aria-label="Mese precedente">‹</button><h3>${mn}</h3><button type="button" class="btn ghost sm" data-cym="1" aria-label="Mese successivo">›</button></div><div class="cy-wd" aria-hidden="true">${['L','M','M','G','V','S','D'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cy-g${Object.keys(UM).some(d=>d>=from&&d<=to)?' um':''}">${h}</div><div class="cy-lg"><span><i class="k-p"></i>Mestruazione</span>${P?'':'<span><i class="k-pp"></i>Prevista</span><span><i class="k-f"></i>Fertile</span><span><i class="k-ov"></i>Ovulazione</span><span><i class="k-pms"></i>Premestruale</span>'}<span>${CYH}Attività sessuale</span><span><em aria-hidden="true">🙂</em>Umore</span><span><i class="dot"></i>Diario</span></div><button type="button" class="btn sm${sm?'':' ghost'} cy-sb" id="cy-sex" aria-pressed="${sm}">${CYH}${sm?'Fatto':'Segna attività sessuale'}</button><p class="mutd" style="margin:8px 0 0">${sm?'Tocca i giorni da segnare, anche passati. Un altro tocco li toglie.':'Tocca un giorno per registrare flusso, attività sessuale, sintomi, umore, temperatura o test.'}</p></div>`}
function cyRing(c){const L=Math.max(Math.round(c.len),c.day,daysBetween(c.lastS,c.next)+1),R=78,CC=2*Math.PI*R;
 const seg=(a,b,col)=>{if(b<a)return'';const s=(a-1)/L*CC,l=(b-a+1)/L*CC;return`<circle r="${R}" fill="none" stroke="${col}" stroke-width="14" stroke-dasharray="${Math.max(1,l-2).toFixed(1)} ${CC.toFixed(1)}" stroke-dashoffset="${(-s).toFixed(1)}" transform="rotate(-90)"/>`};
 const ovd=daysBetween(c.lastS,c.ov)+1,du=Math.round(c.dur),nd=daysBetween(c.lastS,c.next)+1,ph=cyPhase(c,today());
 const a=((Math.min(c.day,L)-.5)/L)*2*Math.PI-Math.PI/2;
 return`<svg class="cy-ring" viewBox="-100 -100 200 200" role="img" aria-label="Giorno ${c.day} del ciclo${ph?', fase '+CYP[ph.p].toLowerCase():''}"><circle r="${R}" fill="none" stroke="var(--line)" stroke-width="14"/>${seg(1,du,'var(--sal)')}${seg(Math.max(du+1,ovd-5),ovd+1,'color-mix(in srgb,var(--per) 45%,transparent)')}${seg(ovd,ovd,'var(--per)')}${seg(Math.max(ovd+2,nd-5),nd-1,'color-mix(in srgb,var(--hab) 35%,transparent)')}<circle cx="${(R*Math.cos(a)).toFixed(1)}" cy="${(R*Math.sin(a)).toFixed(1)}" r="10" fill="var(--card)" stroke="var(--ink)" stroke-width="3"/><text y="-4" text-anchor="middle" class="r1">Giorno ${c.day}</text><text y="20" text-anchor="middle" class="r2">${c.late>0?'in ritardo':ph?CYP[ph.p]:''}</text></svg>`}
function cyQuick(c){const t=today(),rec=c&&daysBetween(c.lastS,t)>=0&&daysBetween(c.lastS,t)<=10,tl=cyLogs().find(x=>x.data===t);
 return`<div class="row cy-q">${rec?'':'<button type="button" class="btn sm" id="cy-start">Il ciclo è iniziato oggi</button>'}${c&&c.open?'<button type="button" class="btn sm ghost" id="cy-end">È finito oggi</button>':''}<button type="button" class="btn sm ghost" id="cy-today">${tl?'Modifica il diario di oggi':'Come stai oggi?'}</button></div>`}
function cyDev(c){const out=[],t=today(),R=c.rows.filter(o=>o.ok).slice(-6),L=R.map(o=>o.len),r6=c.rows.slice(-6);
 const sh=L.filter(x=>x<21).length,lo=L.filter(x=>x>35).length;
 if(sh)out.push(`Cicli brevi (meno di 21 giorni) in ${sh} ${sh===1?'ciclo':'cicli'} su ${L.length}`);
 if(lo)out.push(`Cicli lunghi (più di 35 giorni) in ${lo} ${lo===1?'ciclo':'cicli'} su ${L.length}`);
 if(L.length>=3){const d=Math.max(...L)-Math.min(...L);if(d>=10)out.push(`Ciclo irregolare: tra il più corto e il più lungo ci sono ${d} giorni`)}
 const pr=r6.filter(o=>o.dur>=8).length;if(pr)out.push(`Flusso di 8 giorni o più in ${pr} ${pr===1?'ciclo':'cicli'}`);
 const hv=new Set(),pn=new Set(),sp=new Set();r6.forEach(o=>{if(o.x.flusso==='Molto abbondante')hv.add(o.x.inizio);if(num(o.x.dolore)>=7)pn.add(o.x.inizio)});
 const k0=c.rows.length-6;for(const x of c.all){const ph=cyPhase(c,x.data);if(!ph||ph.k<k0)continue;const key=c.rows[ph.k].x.inizio;if(x.flusso==='Molto abbondante')hv.add(key);if(num(x.dolore)>=7)pn.add(key);if(x.flusso==='Spotting'&&ph.p!=='m')sp.add(key)}
 if(hv.size>=2)out.push(`Flusso molto abbondante in ${hv.size} cicli`);
 if(pn.size>=2)out.push(`Dolore forte (7/10 o più) in ${pn.size} cicli`);
 if(sp.size>=2)out.push(`Spotting fuori dalla mestruazione in ${sp.size} cicli`);
 if(c.rows[0].x.inizio<addD(t,-200)&&c.rows.filter(o=>o.x.inizio>=addD(t,-180)).length<2)out.push('Meno di 2 cicli negli ultimi 6 mesi');
 return out}
function cySym(c){const m={},nC=new Set(),addS=(s,k,cd,p)=>{const o=m[s]=m[s]||{cy:new Set(),cd:[],p:{}};o.cy.add(k);o.cd.push(cd);o.p[p]=(o.p[p]||0)+1};
 for(const x of c.all){const ph=cyPhase(c,x.data);if(!ph)continue;const tg=tags(x.sint);if(tg.length)nC.add(ph.k);for(const s of tg)addS(s.toLowerCase(),ph.k,ph.cd,ph.p)}
 c.rows.forEach((o,k)=>{const tg=tags(o.x.sint);if(tg.length)nC.add(k);for(const s of tg)addS(s.toLowerCase(),k,1,'m')});
 const tot=Math.max(nC.size,1);
 return Object.entries(m).map(([s,o])=>{const cd=o.cd.sort((a,b)=>a-b),lo=cd[Math.floor((cd.length-1)*.2)],hi=cd[Math.ceil((cd.length-1)*.8)],p=Object.entries(o.p).sort((a,b)=>b[1]-a[1])[0][0];return{s,n:o.cy.size,tot,lo,hi,p}}).sort((a,b)=>b.n-a.n||a.s.localeCompare(b.s)).slice(0,8)}
function cyMood(c){const a={};for(const x of c.all){const ph=cyPhase(c,x.data);if(!ph)continue;const o=a[ph.p]=a[ph.p]||{u:[],e:[],d:[]};if(num(x.umore))o.u.push(num(x.umore));if(num(x.energia))o.e.push(num(x.energia));if(x.dolore!=null&&x.dolore!=='')o.d.push(num(x.dolore))}
 const ks=['m','f','o','l','pms'].filter(k=>a[k]&&(a[k].u.length||a[k].e.length||a[k].d.length));if(ks.length<2)return'';const f=(v,u)=>v.length?n1(avgOf(v))+`<small>/${u}</small>`:'–';
 return`<div class="box"><h3>Come stai nelle varie fasi</h3><table class="cy-t"><thead><tr><th scope="col">Fase</th><th scope="col">Umore</th><th scope="col">Energia</th><th scope="col">Dolore</th></tr></thead><tbody>${ks.map(k=>`<tr><th scope="row">${CYP[k]}</th><td>${f(a[k].u,5)}</td><td>${f(a[k].e,5)}</td><td>${f(a[k].d,10)}</td></tr>`).join('')}</tbody></table><p class="mutd">Medie dal diario del ciclo: utile per pianificare allenamenti e impegni.</p></div>`}
function cyBbt(c){const pts=c.lg.filter(x=>num(x.temp)>34&&num(x.temp)<43).map(x=>({cd:daysBetween(c.lastS,x.data)+1,t:num(x.temp)}));if(pts.length<3)return'';
 const W=600,H=200,px=60,py=22,X=Math.max(Math.round(c.len),...pts.map(p=>p.cd)),lo=Math.min(...pts.map(p=>p.t))-.15,hi=Math.max(...pts.map(p=>p.t))+.15,dg=v=>v.toFixed(2).replace('.',',');
 const x=cd=>px+(cd-1)/Math.max(1,X-1)*(W-px*2),y=t=>H-py-(t-lo)/(hi-lo)*(H-py*2),sh=c.sh,shd=sh?daysBetween(c.lastS,sh.date)+1:0;
 return`<div class="box"><h3>Temperatura basale</h3><svg viewBox="0 0 ${W} ${H}" class="cy-bbt" role="img" aria-label="Temperatura basale del ciclo in corso">${sh?`<line x1="${px}" x2="${W-px}" y1="${y(sh.cover).toFixed(1)}" y2="${y(sh.cover).toFixed(1)}" stroke="var(--per)" stroke-width="2" stroke-dasharray="6 5"/>`:''}<path d="${pts.map((p,i)=>(i?'L':'M')+x(p.cd).toFixed(1)+' '+y(p.t).toFixed(1)).join('')}" fill="none" stroke="var(--sal)" stroke-width="2.5" stroke-linejoin="round"/>${pts.map(p=>`<circle cx="${x(p.cd).toFixed(1)}" cy="${y(p.t).toFixed(1)}" r="4.5" fill="var(--sal)"/>`).join('')}<text x="0" y="${py+6}" class="ax">${dg(hi)}°</text><text x="0" y="${H-py}" class="ax">${dg(lo)}°</text><text x="${px}" y="${H-2}" class="ax">g. 1</text><text x="${W-px}" y="${H-2}" class="ax" text-anchor="end">g. ${X}</text></svg><p class="mutd">${sh?`Rialzo termico dal giorno ${shd}: l’ovulazione è probabilmente avvenuta il giorno ${shd-1}. La linea tratteggiata è la linea di copertura (${dg(sh.cover)} °C) e le previsioni usano questo dato.`:'Nessun rialzo termico ancora: servono 3 temperature sopra le 6 precedenti, la terza più alta di almeno 0,2 °C. Misurala al risveglio, prima di alzarti, sempre alla stessa ora.'}</p></div>`}
function cyHist(c){const r=c.rows.slice(-12);if(r.length<2&&!r[0].dur)return'';const mx=Math.max(40,...r.map(o=>o.len||c.day));
 return`<div class="box"><h3>Storico dei cicli</h3><ul class="cy-h">${r.slice().reverse().map(o=>{const cur=o.x===c.lastX,L=o.len||(cur?Math.max(c.day,1):null),du=o.dur||(cur&&!o.x.fine?Math.min(Math.max(c.day,1),Math.round(c.dur)):Math.round(c.dur)),w=L||du;
  return`<li class="${o.x.escludi?'ex':''}"><span class="d">${fshort(o.x.inizio)}</span><span class="bar"><i style="width:${(w/mx*100).toFixed(1)}%"><b style="width:${Math.min(100,du/w*100).toFixed(1)}%"></b></i></span><span class="v">${o.len?o.len+' gg':cur?'in corso':'–'}${o.x.escludi?' <small>escluso</small>':''}</span></li>`}).join('')}</ul><p class="mutd">In rosso i giorni di flusso. «Escludi dalle previsioni», nel singolo ciclo, toglie dalle medie un ciclo anomalo (gravidanza, stop della pillola, malattia).</p></div>`}
function cyReport(){const c=cyc();if(!c)return'Nessun ciclo registrato.';const S=cySym(c),D=cyDev(c);
 return[`Riepilogo del ciclo al ${fdate(today())}`,`Ultima mestruazione: ${fdate(c.lastS)}`,`Durata media del ciclo: ${Math.round(c.len)} giorni${c.var!=null?' (variabilità ±'+Math.round(c.var)+')':''}${c.est?' (valore abituale, pochi dati)':''}`,`Durata media del flusso: ${n1(c.dur)} giorni`,'','Ultimi cicli:',...c.rows.slice(-6).map(o=>`- ${fdate(o.x.inizio)}: ${o.len?o.len+' giorni':'in corso'}${o.dur?', flusso '+o.dur+' gg':''}${o.x.flusso?', '+o.x.flusso.toLowerCase():''}${o.x.dolore!=null&&o.x.dolore!==''?', dolore '+o.x.dolore+'/10':''}${o.x.escludi?' (escluso dalle medie)':''}`),
  ...(S.length?['','Sintomi ricorrenti:',...S.map(s=>`- ${s.s}: ${s.n} ${s.n===1?'ciclo':'cicli'} su ${s.tot}, ${s.lo===s.hi?'di solito il giorno '+s.lo:'di solito giorni '+s.lo+'–'+s.hi}`)]:[]),...(D.length?['','Da segnalare:',...D.map(x=>'- '+x)]:[])].join('\n')}
function cyDash(){const c=cyc(),q=cyQuick(c),dc=num(C('cdef',28))||28;
 if(!c)return`<div class="cy-top">${q}<div class="box"><h3>Inizia il diario del ciclo</h3><p class="mutd">Tocca «Il ciclo è iniziato oggi» oppure aggiungi qui sotto il primo giorno dell’ultimo ciclo. Fino a quando non ci sono dati WHOLE usa una durata di ${dc} giorni, che puoi cambiare nelle impostazioni di Clinica, e la stima migliora a ogni ciclo. Dal calendario puoi anche segnare sintomi, umore, temperatura basale e test.</p></div>${cyCal(null)}</div>`;
 const t=today(),P=preg(),obj=C('cobj','Solo monitorare');let hero,warn='';
 if(P){const dd=daysBetween(c.lastS,t),w=Math.floor(dd/7),dpp=addD(c.lastS,280);hero=`<div class="box cy-hero cy-pg"><div><h3>Gravidanza</h3><p class="big">${w}+${dd%7} <small>settimane</small></p><p>${w<14?'1°':w<28?'2°':'3°'} trimestre · data presunta del parto <b>${fdate(dpp)}</b>${dpp>=t?' ('+inGg(daysBetween(t,dpp))+')':''}</p><p class="mutd">Calcolata dal primo giorno dell’ultima mestruazione (${fdate(c.lastS)}); le previsioni del ciclo sono in pausa. Cambia l’obiettivo nelle impostazioni di Clinica quando vuoi riprenderle.</p></div></div>`}
 else{const fx=t>=c.fert[0]&&t<=c.fert[1],hi=t>=addD(c.ov,-2)&&t<=c.ov;
  hero=`<div class="box cy-hero">${cyRing(c)}<dl class="cy-dl"><div><dt>Prossimo ciclo${c.est?' (stima generica)':''}</dt><dd>${c.late>0?`<b>In ritardo di ${c.late} ${c.late===1?'giorno':'giorni'}</b><small>era previsto il ${fshort(c.next)}</small>`:`<b>${fshort(c.next)}</b> · ${daysBetween(t,c.next)===0?'oggi':'tra '+daysBetween(t,c.next)+(daysBetween(t,c.next)===1?' giorno':' giorni')}<small>probabile tra il ${fshort(addD(c.next,-c.spread))} e il ${fshort(addD(c.next,c.spread))}</small>`}</dd></div><div><dt>Finestra fertile</dt><dd>${fx?'<b>Oggi sei nei giorni fertili</b><br>':''}${fshort(c.fert[0])} – ${fshort(c.fert[1])}<small>ovulazione ${c.src==='stima'?'stimata':'rilevata da '+c.src} il ${fshort(c.ov)}${obj==='Cercare una gravidanza'?' · probabilità di concepimento oggi: '+(hi?'alta':fx?'media':'bassa'):''}</small></dd></div><div><dt>Fase premestruale</dt><dd>dal ${fshort(c.pms)}</dd></div></dl></div>`;
  if(c.late>=3)warn=`<div class="box cy-warn"><h3>Ciclo in ritardo</h3><p>Il ciclo è in ritardo di ${quanti(c.late,'giorno','giorni')} rispetto alla stima. Stress, viaggi, malattia, dieta e sport intenso possono spostarlo. Se una gravidanza è possibile, un test è affidabile già dal primo giorno di ritardo: puoi segnarne il risultato nel diario.</p></div>`}
 const st=`<div class="sum"><div class="box"><h3>Durata media del ciclo</h3><p class="big">${Math.round(c.len)} <small>giorni</small></p><p class="mutd">${c.est?'valore abituale: servono due cicli registrati':'media degli ultimi '+Math.min(6,c.iv.length)+(Math.min(6,c.iv.length)===1?' ciclo':' cicli')}</p></div><div class="box"><h3>Durata del flusso</h3><p class="big">${n1(c.dur)} <small>giorni</small></p><p class="mutd">${c.rows.some(o=>o.dur)?'in media':'stima: segna l’ultimo giorno o premi «È finito oggi»'}</p></div><div class="box"><h3>Regolarità</h3><p class="big">${c.var==null?'–':'±'+Math.round(c.var)+' <small>gg</small>'}</p><p class="mutd">${c.var==null?'servono almeno tre cicli':c.var<=2?'molto regolare':c.var<=4?'regolare':'variabile: le stime hanno un margine più ampio'}</p></div></div>`;
 const D=cyDev(c),S=cySym(c);
 const dev=`<div class="box"><h3>Segnali da tenere d’occhio</h3>${D.length?`<ul class="cy-li">${D.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="mutd">Non sono diagnosi: se un segnale si ripete, parlane con il medico. Il riepilogo da copiare è nei pulsanti in fondo.</p>`:'<p class="mutd">Nessuna anomalia negli ultimi cicli (durata, regolarità, flusso, dolore e spotting).</p>'}</div>`;
 const sym=`<div class="box"><h3>Sintomi ricorrenti</h3>${S.length?`<ul class="cy-sym">${S.map(s=>`<li><span><b>${esc(s.s)}</b><small>${s.lo===s.hi?'di solito il giorno '+s.lo:s.hi-s.lo>12?'in giorni diversi del ciclo':'di solito giorni '+s.lo+'–'+s.hi} · fase ${CYP[s.p].toLowerCase()}</small></span><span class="n">${s.n}/${s.tot}<small>cicli</small></span></li>`).join('')}</ul>`:'<p class="mutd">Segna i sintomi nel diario (toccando un giorno del calendario): dopo un paio di cicli qui vedi quali si ripetono e in che giorni, così puoi prevederli.</p>'}</div>`;
 return`<div class="cy-top">${q}${hero}${cyCal(c)}</div>${warn}${st}<div class="cy-ins">${dev}${sym}${cySexBox(c)}${P?'':cyBbt(c)}${cyMood(c)}${cyHist(c)}</div><p class="mutd cy-fn">${obj.startsWith('Evitare')?'<b>Attenzione:</b> ':''}Le stime si basano sui tuoi cicli passati e non sono un metodo contraccettivo né una diagnosi.</p>`}

EXTRA.ciclo=()=>cyDash();
EXTRA['ciclo-giorni']=()=>{const c=cyc();return`<div class="cy-top">${cyQuick(c)}${cyCal(c)}</div>`};
TOOLS.ciclo=[['Copia il riepilogo per il ginecologo',()=>copy(cyReport())]];
HOOK.ciclo=o=>{if(o.fine&&o.inizio&&o.fine<o.inizio)[o.inizio,o.fine]=[o.fine,o.inizio]};
// il flusso segnato nel diario apre o allunga il ciclo corrispondente
HOOK['ciclo-giorni']=o=>{if(!o.data||!CYF.includes(o.flusso))return;const r=cycList(),cur=r.filter(x=>x.inizio<=o.data&&daysBetween(x.inizio,o.data)<=10).pop();
 if(cur){if(cur.fine&&cur.fine<o.data){const{id,...z}=cur;put(id,{...z,fine:o.data},1)}return}
 const soon=r.find(x=>x.inizio>o.data&&daysBetween(o.data,x.inizio)<=3);if(soon){const{id,...z}=soon;put(id,{...z,inizio:o.data},1);return}
 put(uid(),{leaf:'ciclo',inizio:o.data,flusso:o.flusso,ts:Date.now()},1)};
$('v-area').addEventListener('click',e=>{const b=e.target.closest('[data-cyd],[data-cym],#cy-start,#cy-end,#cy-today,#cy-sex');if(!b||!ready)return;const t=today();
 if(b.dataset.cym){state.cyM=(state.cyM||0)+Number(b.dataset.cym);area();return}
 if(b.id==='cy-start'){put(uid(),{leaf:'ciclo',inizio:t,ts:Date.now()});toast('Ciclo iniziato oggi: le previsioni sono aggiornate',false);return}
 if(b.id==='cy-end'){const c=cyc();if(c&&c.open){const{id,...z}=c.open;put(id,{...z,fine:t});toast('Fine del ciclo registrata',false)}return}
 if(b.id==='cy-sex'){state.cyS=!state.cyS;area();$('cy-sex')?.focus({preventScroll:true});return}
 if(b.dataset.cyd&&state.cyS){cySexTg(b.dataset.cyd);return}
 const d=b.dataset.cyd||t,ex=cyLogs().find(x=>x.data===d);
 if(ex){go('ciclo-giorni');setTimeout(()=>{state.edit=ex.id;area();$('f')?.scrollIntoView({block:'start'})},60)}
 else{state.prefill={data:d};go('ciclo-giorni');setTimeout(()=>{$('f')?.scrollIntoView({block:'start'});$('f-flusso')?.focus()},80)}});
// uscendo dalla sezione il calendario torna ad aprire il diario
addEventListener('hashchange',()=>{state.cyS=false});
