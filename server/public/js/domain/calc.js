// WHOLE 3.0 · js/domain/calc.js
// ===== calcoli di dominio
const pl=v=>`<span class="${v>=0?'pos':'neg'}">${v>=0?'+':'−'}${eur.format(Math.abs(v))}</span>`;
function plq(x){if(!has(x.qty)||!has(x.pmc))return'';const c=num(x.qty)*num(x.pmc),v=num(x.val);return pl(v-c)+` <span class="mutd">${c?pct((v-c)/c*100):''}</span>`}
function stale(x){if(!x.agg)return'';const d=daysBetween(x.agg,today());return d>30?`<span class="warn">${d} gg fa</span>`:fshort(x.agg)}
const nextCasa=x=>x.ultima&&num(x.ogni)?addM(x.ultima,num(x.ogni)):null;
const orm=x=>num(x.kg)*(1+num(x.rep)/30);
// giorni del mese: si contano le dosi giorno per giorno; null se la scorta basta fino alla fine della terapia
function scortaMese(x,per){let s=num(x.scorta);const t=today(),n=tags(x.orari).length||1;for(let i=0;i<730;i++){const d=addD(t,i);if(x.al&&d>x.al)return null;if((x.dal&&d<x.dal)||!medOn(x,d))continue;const q=i?per:per*Math.max(0,n-((x.prese||{})[d]||[]).length)/n;if(s<q)return i;s-=q}return 730}
function giorniScorta(x){if(!has(x.scorta)||x.prn)return null;const n=tags(x.orari).length||1;if(medMese(x))return scortaMese(x,n*(num(x.perdose)||1));const dw=tags(x.giorni).length?new Set([...tags(x.giorni),...(x.dose2?tags(x.giorni2):[])]).size:7;const per=(num(x.perdose)||1)*n*dw/7;return Math.floor(num(x.scorta)/per)}
// la scorta non scende sotto zero: le dosi segnate a scorta finita si contano (sz), così togliendole la scorta non cresce dal nulla
function scMeno(o,k){if(!has(o.scorta))return;const s=num(o.scorta),m=Math.max(0,k-s);o.scorta=Math.max(0,s-k);if(m)o.sz=num(o.sz)+m;else delete o.sz}
function scPiu(o,k){if(!has(o.scorta))return;const m=Math.min(num(o.sz),k);o.scorta=num(o.scorta)+k-m;if(num(o.sz)>m)o.sz=num(o.sz)-m;else delete o.sz}
function takeDose(x,slot){const pr={...(x.prese||{})};const d=today();pr[d]=[...(pr[d]||[]),slot];const o={prese:pr};if(has(x.scorta)){const y={scorta:x.scorta,sz:x.sz};scMeno(y,num(x.perdose)||1);o.scorta=y.scorta;o.sz=y.sz}return o}
function overdue(x){if(!num(x.freq))return null;if(!x.last)return 0;const d=daysBetween(x.last,today())-num(x.freq);return d>0?d:-1}
function sleepOf(x){const a=tmin(x.letto),b=tmin(x.sveglia);if(a!==null&&b!==null&&a!==b){const tib=(b-a+1440)%1440;const sl=Math.max(0,tib-num(x.lat)-num(x.sv));return{tib,sleep:sl,eff:sl/tib}}if(has(x.ore))return{tib:0,sleep:num(x.ore)*60,eff:0};return null}
const votoN=v=>v==='30L'?num(C('lode','30')):/^\d+$/.test(v||'')?+v:null;
function libretto(){const ex=of('esami');let S=0,Cg=0,Cacq=0,ar=[],sim=0,simC=0;
 for(const e of ex){const c=num(e.cfu);if(e.stato==='Superato'){Cacq+=c;const v=votoN(e.voto);if(v!==null){S+=v*c;Cg+=c;ar.push(v)}}else if(e.stato==='Da sostenere'){const v=votoN(e.ipo);if(v!==null){sim+=v*c;simC+=c}}}
 const w=Cg?S/Cg:0,a=ar.length?ar.reduce((p,q)=>p+q,0)/ar.length:0;const ws=(Cg+simC)?(S+sim)/(Cg+simC):0;
 const tot=num(C('cfuTot',180)),rem=Math.max(0,tot-Cacq),T=num(C('target',105));const need=rem?(T*30/110*(Cg+rem)-S)/rem:null;
 return{w,a,base:w*110/30,Cacq,tot,rem,ws,simC,need,T,n:ar.length}}
const recPerY=x=>x.freq==='Settimanale'?52:12/(FREQM[x.freq||'Mensile']||1);
const nextF=(d,f)=>f==='Settimanale'?addD(d,7):addM(d,FREQM[f||'Mensile']||1);
const recDue=x=>x.prox?x.prox:(x.gen===mo()?null:mo()+'-'+p2(Math.min(28,Math.max(1,num(x.giorno)||1))));
function regRic(x){const d=recDue(x);if(!d)return null;genRic(x,d);return x.prox?{prox:nextF(x.prox,x.freq)}:{gen:mo()}}
function genRic(x,dt){const day=Math.min(28,Math.max(1,num(x.giorno)||1));put(uid(),{leaf:'movimenti',data:dt||mo()+'-'+p2(day),tipo:x.tipo||'Uscita',imp:num(x.imp),cat:x.cat,conto:x.conto,desc:x.desc,ric:x.id,ts:Date.now()},1)}
function logRoutine(r){const lines=String(r.es||'').split('\n').map(s=>s.trim()).filter(Boolean);const prev=of('serie').sort((a,b)=>(b.data||'').localeCompare(a.data||''));let n=0;
 for(const ln of lines){const m=ln.match(/^(.*?)\s+(\d+)\s*[x×]\s*(\d+)(?:\s*@?\s*([\d.,]+)\s*kg)?$/i);const es=(m?m[1]:ln).trim();const last=prev.find(p=>(p.es||'').toLowerCase()===es.toLowerCase());
  put(uid(),{leaf:'serie',data:today(),es,set:m?+m[2]:'',rep:m?+m[3]:'',kg:m&&m[4]?num(m[4]):last?num(last.kg):'',grp:r.nome,ts:Date.now()+n++},1)}
 render();toast(`${n} esercizi registrati in Serie: aggiorna i carichi se servono`,false)}
function flows(from,to,list=of('movimenti')){let i=0,o=0;const byCat={},byConto={};for(const m of list){if(!m.data||m.data<from||m.data>to||m.tipo==='Giroconto'||m.nostat||m.cat==='Rettifica saldo')continue;const nd=tags(m.dividi).length;const v=(num(m.imp)-num(m.altri))/(nd+1);if(m.tipo==='Entrata'){i+=v;byConto[m.conto||'—']=(byConto[m.conto||'—']||0)+v}else{o+=v;if(m.split)for(const[c,x]of splitOf(m))byCat[c]=(byCat[c]||0)+x/(nd+1);else byCat[m.cat||'Altro']=(byCat[m.cat||'Altro']||0)+v;byConto[m.conto||'—']=(byConto[m.conto||'—']||0)-v}}return{i,o,byCat,byConto}}
const monthR=(off=0)=>{const d=new Date();const s=new Date(d.getFullYear(),d.getMonth()+off,1),e=new Date(d.getFullYear(),d.getMonth()+off+1,0);return[ymd(s),ymd(e)]};
const yearR=()=>[yr()+'-01-01',yr()+'-12-31'];
const weekR=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));const e=new Date(d);e.setDate(e.getDate()+6);return[ymd(d),ymd(e)]};
const ASSET=['azioni','etf','obbligazioni','btp','altri'];
const sumVal=ls=>ls.reduce((t,l)=>t+of(l).reduce((s,x)=>s+num(x.val),0),0);
const debTot=()=>of('debiti').reduce((s,x)=>s+debRes(x),0);
// patrimonio netto: conti e investimenti della Finanza + immobili e veicoli − debiti (vecchi elenchi solo se la Finanza è vuota)
const patrimonio=()=>{const K=kbNums();return K?K.liq+(K.ex||0)+K.inv+sumVal(['immobili','veicoli'])-debTot():sumVal(['immobili','veicoli',...ASSET])-debTot()+contiTot()};
// ===== finanza: funzioni di calcolo
function xirr(cf){if(cf.length<2||!cf.some(c=>c[1]<0)||!cf.some(c=>c[1]>0))return NaN;const t0=pd(cf[0][0]);const f=r=>cf.reduce((s,[d,v])=>s+v/Math.pow(1+r,(pd(d)-t0)/864e5/365),0);let lo=-.99,hi=10,flo=f(lo),fhi=f(hi);if(flo*fhi>0)return NaN;for(let i=0;i<200;i++){const m=(lo+hi)/2,fm=f(m);if(Math.abs(fm)<1e-7)return m;if(flo*fm<0){hi=m}else{lo=m;flo=fm}}return(lo+hi)/2}
function mwr(){const v=of('versamenti').filter(x=>x.data&&num(x.imp)).sort((a,b)=>a.data.localeCompare(b.data));const val=sumVal(ASSET);const net=v.reduce((s,x)=>s+(x.tipo==='Prelievo'?-1:1)*num(x.imp),0);
 const cf=v.map(x=>[x.data,(x.tipo==='Prelievo'?1:-1)*num(x.imp)]);if(v.length&&val)cf.push([today(),val]);return{n:v.length,net,val,gain:val-net,r:v.length&&v[0].data<today()?xirr(cf):NaN,from:v[0]?.data}}
function zainetto(){const R=of('realizzi').filter(x=>x.data&&num(x.imp)).sort((a,b)=>a.data.localeCompare(b.data)),pool=[];let saved=0,tax=0,etf=0;
 for(const x of R){const y=+x.data.slice(0,4),v=num(x.imp);if(x.esito==='Minusvalenza'){pool.push({y,res:v,tit:x.tit});continue}
  if(x.strum===ZSTR[1]){etf+=v*.26;tax+=v*.26;continue}const k=x.strum===ZSTR[2]?.4808:1;let need=v*k;
  for(const p of pool){if(need<=0)break;if(p.y+4<y||p.y>y||p.res<=0)continue;const u=Math.min(p.res,need);p.res-=u;need-=u;saved+=u*.26}
  tax+=need*.26}
 const cy=+yr(),byExp={};for(const p of pool)if(p.res>0.005&&p.y+4>=cy)byExp[p.y+4]=(byExp[p.y+4]||0)+p.res;
 return{byExp,avail:Object.values(byExp).reduce((a,b)=>a+b,0),saved,tax,etf,lost:pool.filter(p=>p.res>0.005&&p.y+4<cy).reduce((s,p)=>s+p.res,0)}}
function incomeCal(){const m=Array(12).fill(0);let nomonth=0;const add=(x,amt)=>{if(!amt)return;const ms=tags(x.mesi).map(Number).filter(v=>v>=1&&v<=12);if(!ms.length){nomonth+=amt;return}for(const k of ms)m[k-1]+=amt/ms.length};
 for(const x of of('azioni').concat(of('etf')))add(x,num(x.div));for(const x of of('obbligazioni').concat(of('btp')))add(x,num(x.val)*num(x.ced)/100);return{m,nomonth,tot:m.reduce((a,b)=>a+b,0)+nomonth}}
const vKm=v=>Math.max(num((of('veicoli').find(x=>x.nome===v)||{}).km),...of('spese-veicolo').filter(x=>x.veicolo===v).map(x=>num(x.km)),0);
const splitOf=m=>{const out=[];let rest=num(m.imp);for(const p of String(m.split||'').split(/[,;]/)){const r=p.trim().match(/^(.*?)[\s:=]+(-?[\d.,]+)\s*€?$/);if(!r||!r[1].trim())continue;const v=Math.min(rest,Math.abs(dnum(r[2])));if(!v)continue;out.push([r[1].trim(),v]);rest-=v}if(rest>0.004)out.push([m.cat||'Altro',rest]);return out};
const normD=s=>String(s||'').toLowerCase().replace(/[\d\W_]+/g,' ').trim().slice(0,32);
const sumY=(y,det)=>of('movimenti').filter(x=>x.tipo!=='Entrata'&&x.det===det&&(x.data||'').startsWith(y));
// d730 / det730: vedi js/features/detrazioni.js
function budgetAvail(b){const lim=num(b.lim);if(b.per==='Annuale'||!b.roll)return{lim,carry:0};const st=(b.dal||ymd(new Date(b.ts||Date.now()))).slice(0,7);let carry=0;for(let o=-1;o>=-60;o--){const r=monthR(o);if(r[0].slice(0,7)<st)break;carry+=lim-(flows(...r).byCat[b.cat]||0)}return{lim:lim+carry,carry}}
function forecast(){const mv=of('movimenti');if(!mv.length)return null;const t=today();const all=flows('0000',t);let bal=of('conti').length?liquidita():num(C('saldoIni',0))+all.i-all.o;
 const R=of('ricorrenti').filter(x=>!x.off);const fi=R.filter(x=>x.tipo==='Entrata').reduce((s,x)=>s+num(x.imp)*recPerY(x)/12,0),fo=R.filter(x=>x.tipo!=='Entrata').reduce((s,x)=>s+num(x.imp)*recPerY(x)/12,0);
 const out3=[-1,-2,-3].map(o=>flows(...monthR(o)).o);const vr=Math.max(0,out3.reduce((a,b)=>a+b,0)/3-fo);
 const pend=R.filter(x=>{const d=recDue(x);return d&&d<=monthR()[1]}).reduce((s,x)=>s+(x.tipo==='Entrata'?1:-1)*num(x.imp),0);const dm=new Date(new Date().getFullYear(),new Date().getMonth()+1,0).getDate(),dl=dm-new Date().getDate();
 const pts=[[monthR()[1],bal+pend-vr*dl/dm]];for(let o=1;o<=3;o++)pts.push([monthR(o)[1],pts[pts.length-1][1]+fi-fo-vr]);return{bal,fi,fo,vr,pts}}
function subsGuess(){const t=today(),from=addD(t,-200);const g={};for(const m of of('movimenti')){if(m.tipo==='Entrata'||m.src||m.ric||!m.data||m.data<from)continue;const k=normD(m.desc);if(k.length<3)continue;(g[k]=g[k]||[]).push(m)}
 const have=new Set(of('ricorrenti').map(x=>normD(x.desc)));const out=[];for(const[k,ms]of Object.entries(g)){const mon=new Set(ms.map(m=>m.data.slice(0,7)));if(mon.size<3||have.has(k))continue;const v=ms.map(m=>num(m.imp));if(Math.max(...v)>Math.min(...v)*1.2)continue;
  const l=ms.sort((a,b)=>b.data.localeCompare(a.data))[0];out.push({desc:l.desc,imp:num(l.imp),cat:l.cat,conto:l.conto,giorno:+l.data.slice(8),n:mon.size})}return out}
const isWatch=x=>x.stato==='Watchlist'||x.stato==='Da vedere';

// ===== agenda
// voci {data, testo, sezione, id}. Senza intervallo: ultimi 30 giorni e prossimi 45, più le cose da fare in ritardo da più tempo
function agenda(da,a){const out=[];const t=today(),from=da||addD(t,-30),to=a||addD(t,45);
 const latest={};for(const l of['spese-veicolo','spese-casa'])for(const x of of(l)){if(!x.scad&&!x.kmScad)continue;const k=l+(x.veicolo||x.imm||'')+x.tipo;if(!latest[k]||(x.data||'')>(latest[k].data||''))latest[k]=x}
 for(const x of Object.values(latest)){if(x.scad)out.push([x.scad,(x.tipo||'Scadenza')+': '+(x.veicolo||x.imm||''),x.leaf]);if(num(x.kmScad)&&x.veicolo){const k=vKm(x.veicolo),r=num(x.kmScad)-k;if(r<=1500)out.push([t,`${x.tipo||'Scadenza'}: ${x.veicolo} — ${r>0?'mancano '+r.toLocaleString('it-IT')+' km':'superati i '+num(x.kmScad).toLocaleString('it-IT')+' km'}`,x.leaf])}}
 {const cy=cyc(),td=today();if(cy&&C('ciclo','No')==='Sì'&&!preg()){out.push(cy.late>0?[td,'Ciclo in ritardo di '+cy.late+(cy.late===1?' giorno':' giorni'),'ciclo']:[cy.next,'Ciclo previsto (stima)','ciclo']);if(C('cobj','')==='Cercare una gravidanza'&&cy.fert[1]>=td)out.push([cy.fert[0]<td?td:cy.fert[0],'Finestra fertile fino al '+fshort(cy.fert[1]),'ciclo'])}}
 try{out.push(...kbDue(from,to))}catch(e){}
 for(const[l,d]of Object.entries(L))if(d.due&&!KB_OLD.has(l))for(const x of of(l))for(const[dd,tx]of d.due(x))if(dd)out.push([dd,tx,l,x.id]);
 const iv=num(C('rvInt','90'));if(iv){const ls=snaps()[0];const sc=SUBS.some(s=>num(scores[s.k])>0);if(ls){const dd=addD(ls.data,iv);out.push([dd>t?dd:t,'Rivaluta la ruota della vita','_ruota'])}else if(sc)out.push([t,'Salva la prima valutazione della ruota','_ruota'])}
 if(bkDue())out.push([t,bkAge()===null?'Fai il primo backup dei tuoi dati':'È ora di un nuovo backup','_backup']);
 return out.filter(([d,,l])=>(d>=from||!da&&l==='todo')&&d<=to).filter(([d,,l])=>!(d<t&&['inventario','date'].includes(l))).sort((a,b)=>a[0].localeCompare(b[0]))}
// il disegno sta in js/features/agenda.js
