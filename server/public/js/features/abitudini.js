// WHOLE 3.0 · js/features/abitudini.js
// ===== abitudini
const AUTO=[['','Nessuna: la segno io'],['allen','Quando registro un allenamento'],['acqua','Dai bicchieri d’acqua di Alimentazione (quantità = bicchieri)'],['sonno','Dalle ore dormite la notte prima (quantità = ore)'],['pasti','Quando registro almeno un pasto'],['umore','Quando registro l’umore'],['lavoro','Dalle ore di Lavoro: timer e sessioni (quantità = ore, o minuti se l’unità è «min»)'],['studio','Dalle ore di Studio: timer e sessioni (quantità = ore, o minuti se l’unità è «min»)'],['farmaci','Medicinali: spunto ogni farmaco nella scheda (fatta quando li prendo tutti)']];
let HT={id:null,st:0,iv:null};
const WD=['lun','mar','mer','gio','ven','sab','dom'];
const wdOf=s=>(pd(s).getDay()+6)%7;
const tgt=h=>isTm(h)&&num(h.qta)>0?num(h.qta):Math.max(1,num(h.qta)||1);
const limOf=h=>has(h.lim)?num(h.lim):(num(h.qta)>1?num(h.qta):0);
const isCnt=h=>!isMed(h)&&(h.neg||isTm(h)||tgt(h)>1);
const isMed=h=>h.auto==='farmaci';
const WDN=['lun','mar','mer','gio','ven','sab','dom'];
const wdTxt=g=>{const a=tags(g).map(Number).filter(n=>n>=0&&n<7).sort((x,y)=>x-y);if(!a.length)return'';if(a.length===7)return'tutti i giorni';const r=[];let i=0;while(i<a.length){let j=i;while(j+1<a.length&&a[j+1]===a[j]+1)j++;r.push(j-i>=2?WDN[a[i]]+'–'+WDN[a[j]]:a.slice(i,j+1).map(n=>WDN[n]).join(', '));i=j+1}return r.join(', ')};
// giorni del mese: '5,20,u', dove «u» è l'ultimo giorno. Il 29, 30 e 31 valgono solo nei mesi che li hanno
const gmTxt=v=>{const s=tags(v),u=s.includes('u'),a=[...new Set(s.map(Number).filter(n=>n>=1&&n<=31))].sort((x,y)=>x-y);if(a.length===31)return'tutti i giorni';if(!a.length)return u?'ultimo giorno del mese':'';
 const r=[];for(let i=0,j;i<a.length;i=j+1){j=i;while(a[j+1]===a[j]+1)j++;r.push(j-i>=2?a[i]+'–'+a[j]:a.slice(i,j+1).join(', '))}return`${a.length>1||u?'giorni':'giorno'} ${r.join(', ')}${u?' e ultimo':''} del mese`};
const gmOn=(v,d)=>{const s=tags(v);return s.includes(String(+d.slice(8)))||(s.includes('u')&&addD(d,1).slice(8)==='01')};
// quando si prende un farmaco: giorni della settimana, oppure giorni del mese se quando==='mese'. n=2 è il secondo dosaggio
const medMese=x=>x.quando==='mese';
const medGg=(x,n)=>n===2?(x.dose2?(medMese(x)?x.gmese2:x.giorni2):''):(medMese(x)?x.gmese:x.giorni);
const medIn=(x,n,d)=>medMese(x)?gmOn(medGg(x,n),d):tags(medGg(x,n)).includes(String(wdOf(d)));
const medOn=(x,d)=>!tags(medGg(x,1)).length||medIn(x,1,d)||medIn(x,2,d);
const doseOn=(x,d)=>medIn(x,2,d)?x.dose2:x.dose;
// toglie i giorni dell'altra modalità; medChk dice che cosa manca
function medNorm(o){for(const k of medMese(o)?['giorni','giorni2']:['quando','gmese','gmese2'])delete o[k];if(medMese(o)&&!o.dose2)delete o.gmese2;return o}
const medChk=o=>medMese(o)&&!tags(o.gmese).length&&!tags(medGg(o,2)).length?'Scegli almeno un giorno del mese.':'';
const medFx=s=>{for(const f of s?.closest('.medf,form').querySelectorAll('.wdf')||[])f.hidden=f.classList.contains('gmf')!==(s.value==='mese')};
const MEDQ=[['','Ogni giorno o in alcuni giorni della settimana'],['mese','In giorni precisi del mese']];
const medPlan=x=>{const tx=medMese(x)?gmTxt:wdTxt,g1=tx(medGg(x,1)),g2=tx(medGg(x,2));if(x.dose2&&g2)return`${x.dose||'—'} ${g1||'gli altri giorni'} · ${x.dose2} ${g2}`;return[x.dose,g1].filter(Boolean).join(' · ')};
const slotsOf=x=>tags(x.orari).length?tags(x.orari):['una volta'];
const medStart=x=>x.dal||(x.ts?ymd(new Date(x.ts)):'');
const medAct=d=>of('farmaci').filter(x=>(!medStart(x)||medStart(x)<=d)&&(!x.al||x.al>=d)&&medOn(x,d)).sort((a,b)=>(a.chi||'').localeCompare(b.chi||'')||(a.nome||'').localeCompare(b.nome||''));
function medDay(d){const A2=medAct(d);let due=0,tk=0;const rows=[],prn=[];for(const x of A2){const P=(x.prese||{})[d]||[];if(x.prn){prn.push([x,P.length]);continue}for(const sl of slotsOf(x)){const t=P.includes(sl);due++;if(t)tk++;rows.push([x,sl,t])}}return{due,tk,rows,prn}}
function medTog(fid,d,sl,on){const x=items.get(fid);if(!x)return;const pr={...(x.prese||{})};const P=[...(pr[d]||[])];const i=P.indexOf(sl);const k=num(x.perdose)||1;const o={...x};
 if(on===undefined)on=i<0;if(on&&i<0){P.push(sl);if(has(x.scorta))o.scorta=Math.max(0,num(x.scorta)-k)}else if(!on&&i>=0){P.splice(i,1);if(has(x.scorta))o.scorta=num(x.scorta)+k}else return 0;
 if(P.length)pr[d]=P;else delete pr[d];o.prese=pr;put(fid,o,1);return 1}
function medPrn(fid,d,delta){const x=items.get(fid);if(!x)return;const pr={...(x.prese||{})};const P=[...(pr[d]||[])];const k=num(x.perdose)||1;const o={...x};
 if(delta>0){P.push(d===today()?nowHM():'presa');if(has(x.scorta))o.scorta=Math.max(0,num(x.scorta)-k)}else{if(!P.length)return;P.pop();if(has(x.scorta))o.scorta=num(x.scorta)+k}
 if(P.length)pr[d]=P;else delete pr[d];o.prese=pr;put(fid,o)}
function medBox(h,sd){const q=medDay(sd),t=today();const who=new Set(q.rows.map(r=>r[0].chi||'Io')).size>1;
 const low=of('farmaci').filter(x=>has(x.scorta)&&!x.prn&&(!x.al||x.al>=t)&&(medMese(x)?(giorniScorta(x)??99)<=7:num(x.scorta)<=slotsOf(x).length*(num(x.perdose)||1)*7));
 return`<div class="med"><p style="margin:0 0 6px"><b>${q.tk}/${q.due}</b> <span class="mutd">dosi ${sd===t?'di oggi':'del '+fdate(sd)}</span>${q.due&&q.tk<q.due?` <button type="button" class="btn sm ghost" data-medall="${esc(h.id)}" data-day="${sd}">Segna tutte prese</button>`:''}</p>
 ${q.rows.length?`<div class="medl">${q.rows.map(([x,sl,tk])=>`<label class="${tk?'on':''}"><input type="checkbox" data-medt="${esc(x.id)}" data-slot="${esc(sl)}" data-day="${sd}"${tk?' checked':''}><span><b>${esc(x.nome||'Farmaco')}</b>${doseOn(x,sd)?' · '+esc(doseOn(x,sd)):''}<br><span class="mutd">${esc(sl)}${who?' · '+esc(x.chi||'Io'):''}${has(x.scorta)?' · scorta '+num(x.scorta):''}</span></span></label>`).join('')}</div>`:'<p class="mutd" style="margin:0">Nessun farmaco a orario per questo giorno: aggiungine uno qui sotto.</p>'}
 ${q.prn.length?`<p class="mutd" style="margin:8px 0 4px">Al bisogno</p>${q.prn.map(([x,n])=>`<div class="hcnt" style="margin-bottom:6px"><button type="button" class="btn ghost sm" data-medp="${esc(x.id)}" data-day="${sd}" data-v="-1" aria-label="Togli una presa di ${esc(x.nome)}">−</button><p><b>${n}</b> ${esc(x.nome||'')}${doseOn(x,sd)?' · '+esc(doseOn(x,sd)):''}${(x.prese||{})[sd]?.length&&sd===t?`<br><span class="mutd">${x.prese[sd].join(' ')}</span>`:''}</p><button type="button" class="btn sm" data-medp="${esc(x.id)}" data-day="${sd}" data-v="1">+1</button></div>`).join('')}`:''}
 ${low.length?`<p class="warn" style="margin:6px 0 0">Scorta bassa (meno di una settimana): ${low.map(x=>esc(x.nome)+' '+num(x.scorta)).join(', ')}</p>`:''}
 ${(()=>{const M=of('farmaci').filter(x=>!x.al||x.al>=t).sort((a,b)=>(a.nome||'').localeCompare(b.nome||''));return M.length?`<details style="margin-top:8px"${state.medMan?' open':''} data-medman><summary class="mutd" style="cursor:pointer;min-height:44px;display:flex;align-items:center">Gestisci i farmaci (${M.length})</summary><ul class="medm">${M.map(x=>`<li><span><b>${esc(x.nome||'Farmaco')}</b>${x.chi&&x.chi!=='Io'?' · '+esc(x.chi):''}<br><span class="mutd">${esc(x.prn?'al bisogno':medPlan(x)||'tutti i giorni')}${x.orari?' · '+esc(x.orari):''}</span></span><span class="row"><button type="button" class="btn ghost sm" data-mede="${esc(x.id)}">Modifica</button><button type="button" class="btn ghost sm" data-meds="${esc(x.id)}" title="Non compare più da oggi, lo storico resta">Interrompi</button><button type="button" class="btn ghost sm danger" data-medx="${esc(x.id)}" aria-label="Elimina ${esc(x.nome||'farmaco')}">Elimina</button></span></li>`).join('')}</ul><p class="mutd" style="margin:6px 0 0">«Interrompi» lo toglie da oggi e tiene lo storico delle prese; «Elimina» lo cancella del tutto. Puoi annullare dal messaggio in basso.</p></details>`:''})()}
 <details style="margin-top:8px"><summary class="mutd" style="cursor:pointer;min-height:32px">+ Aggiungi un farmaco</summary><div class="medf" style="display:grid;gap:8px;margin-top:8px"><label for="mf-n-${esc(h.id)}">Farmaco<input id="mf-n-${esc(h.id)}" type="text" placeholder="es. Eutirox"></label><label for="mf-t-${esc(h.id)}">Tipo di prodotto (gli integratori non sono detraibili)<select id="mf-t-${esc(h.id)}">${['',...Object.keys(SAN_PROD)].map(v=>`<option>${v}</option>`).join('')}</select></label><div class="two"><label for="mf-dal-${esc(h.id)}">Da quando lo prendi<input id="mf-dal-${esc(h.id)}" type="date"></label><label class="chk" for="mf-pr-${esc(h.id)}" style="align-self:end"><input type="checkbox" id="mf-pr-${esc(h.id)}" checked>Considera già prese le dosi passate</label></div><div class="two"><label for="mf-d-${esc(h.id)}">Dosaggio<input id="mf-d-${esc(h.id)}" type="text" placeholder="es. 50 mcg"></label><label for="mf-o-${esc(h.id)}">Orari (facoltativi)<input id="mf-o-${esc(h.id)}" type="text" placeholder="es. 08:00, 20:00"></label></div><label for="mf-q-${esc(h.id)}">Quando lo prendi<select id="mf-q-${esc(h.id)}" data-medq="1">${MEDQ.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label>${input(['g1-'+h.id,'Giorni (nessuno = tutti i giorni)','w'],'').replace('id="f-g1-','id="mf-g1-')}${input(['m1-'+h.id,'Giorni del mese','gm'],'').replace('id="f-m1-','id="mf-m1-').replace('class="wdf','hidden class="wdf')}<div class="two"><label for="mf-d2-${esc(h.id)}">Secondo dosaggio (facoltativo)<input id="mf-d2-${esc(h.id)}" type="text" placeholder="es. 75 mcg"></label><div></div></div>${input(['g2-'+h.id,'Giorni del secondo dosaggio','w'],'').replace('id="f-g2-','id="mf-g2-')}${input(['m2-'+h.id,'Giorni del mese del secondo dosaggio','gm'],'').replace('id="f-m2-','id="mf-m2-').replace('class="wdf','hidden class="wdf')}<div class="two"><label for="mf-s-${esc(h.id)}">Scorta (unità, facoltativa)<input id="mf-s-${esc(h.id)}" type="text" inputmode="decimal" autocomplete="off"></label><label for="mf-c-${esc(h.id)}">Per chi<select id="mf-c-${esc(h.id)}">${[...new Set(['Io',...whoOpts().filter(Boolean)])].map(v=>`<option>${esc(v)}</option>`).join('')}</select></label></div><label class="chk" for="mf-p-${esc(h.id)}"><input type="checkbox" id="mf-p-${esc(h.id)}">Al bisogno (non conta nelle dosi da prendere)</label><div class="row"><button type="button" class="btn sm" data-medadd="${esc(h.id)}">Aggiungi</button><span class="mutd">Gli altri dettagli sono in Salute → Clinica → Farmaci.</span></div></div></details></div>`}
function medTrend(h){const t=today(),N=30;const D=[...Array(N)].map((_,i)=>addD(t,i-N+1));const Q=D.map(d=>medDay(d));const V=Q.map(q=>q.due?q.tk/q.due:null);if(!V.slice(0,-1).some(v=>v!==null))return'';
 const avg=a=>{const b=a.filter(v=>v!==null);return b.length?b.reduce((s,v)=>s+v,0)/b.length*100:null};const a7=avg(V.slice(-8,-1)),a30=avg(V.slice(0,-1));
 const miss=Q.slice(0,-1).reduce((s,q)=>s+q.due-q.tk,0),prn=Q.reduce((s,q)=>s+q.prn.reduce((a,p)=>a+p[1],0),0);
 const per={};for(const[i,q]of Q.entries()){if(i===N-1)continue;for(const[x,,tk]of q.rows){const k=x.nome||'Farmaco';per[k]=per[k]||[0,0];per[k][1]++;if(tk)per[k][0]++}}
 const bars=V.map((v,i)=>v===null?'':`<rect x="${i*10+1.5}" y="${70-Math.max(v,.04)*62}" width="7" height="${Math.max(v,.04)*62}" rx="1.5" fill="${v>=1?'var(--c)':v>0?'#f5a524':'#e5484d'}"><title>${fdate(D[i])}: ${Q[i].tk}/${Q[i].due}</title></rect>`).join('');
 return`<div class="htr"><p class="mutd" style="margin:0 0 4px">Aderenza ultimi 30 giorni (dosi prese su dosi previste)</p><svg viewBox="0 0 300 74" role="img" aria-label="Percentuale di dosi prese al giorno negli ultimi 30 giorni" style="width:100%;height:auto;display:block;color:var(--mut)">${bars}<line x1="0" x2="300" y1="8" y2="8" stroke="currentColor" stroke-dasharray="3 3" opacity=".45"/></svg>
 <dl><div><dt>Aderenza ultimi 7 giorni</dt><dd>${a7===null?'–':pct(a7)}</dd></div><div><dt>Aderenza 30 giorni</dt><dd>${a30===null?'–':pct(a30)}</dd></div><div><dt>Dosi saltate in 30 giorni</dt><dd>${miss}</dd></div>${prn?`<div><dt>Prese al bisogno</dt><dd>${prn}</dd></div>`:''}</dl>
 ${Object.keys(per).length>1?`<div style="margin-top:8px">${Object.entries(per).map(([k,[a,b]])=>`<p style="display:flex;justify-content:space-between;margin:6px 0 3px"><span>${esc(k)}</span><b>${pct(a/b*100)} · ${a}/${b}</b></p><div class="prog"><span style="width:${a/b*100}%"></span></div>`).join('')}</div>`:''}</div>`}

const HSEL={},HAP=new Set(); // giorno scelto e «Altro» aperti restano così quando la schermata si ridisegna
const nowHM=()=>{const d=new Date();return p2(d.getHours())+':'+p2(d.getMinutes())};
function hAdj(id,d,delta){const h=items.get(id);if(!h)return;const log={...(h.log||{})},tm={...(h.tm||{})};const v=log[d]==='s'?0:num(log[d]);const n=Math.max(0,v+delta);
 if(n)log[d]=n;else delete log[d];const T=[...(tm[d]||[])];if(delta>0&&d===today())T.push(nowHM());else if(delta<0)T.pop();if(T.length)tm[d]=T;else delete tm[d];
 put(id,{...h,log,tm});if(h.neg&&delta>0&&n>limOf(h)&&v<=limOf(h))toast(limOf(h)?`Hai superato il limite di ${limOf(h)} per oggi`:'Ricaduta registrata: domani si riparte',false)}
function hTrend(h){const t=today(),st=hStart(h),N=30;const D=[...Array(N)].map((_,i)=>addD(t,i-N+1));const V=D.map(d=>d<st||lv(h,d)==='s'||(isTm(h)&&!num(lv(h,d))&&!dueOn(h,d))?null:num(lv(h,d)));
 const lim=h.neg?limOf(h):tgt(h);const ok=V.filter(v=>v!==null);if(!ok.length||!ok.some(v=>v>0))return'';const mx=Math.max(1,lim,...ok);const y=v=>70-v/mx*62;
 const avg=a=>{const b=a.filter(v=>v!==null);return b.length?b.reduce((s,v)=>s+v,0)/b.length:null};const a7=avg(V.slice(-8,-1)),p7=avg(V.slice(-15,-8)),a30=avg(V.slice(0,-1));
 const over=h.neg?V.filter(v=>v!==null&&v>lim).length:V.slice(0,-1).filter(v=>v!==null&&v<lim).length;
 const bars=V.map((v,i)=>v===null||!v?'':`<rect x="${i*10+1.5}" y="${y(v)}" width="7" height="${70-y(v)}" rx="1.5" fill="${h.neg?(v>lim?'#e5484d':'var(--c)'):(v>=lim?'var(--c)':'var(--mut)')}"><title>${fdate(D[i])}: ${n1(v)}</title></rect>`).join('');
 const line=lim?`<line x1="0" x2="300" y1="${y(lim)}" y2="${y(lim)}" stroke="currentColor" stroke-dasharray="3 3" opacity=".55"/><text x="298" y="${y(lim)-3}" text-anchor="end" font-size="8" fill="currentColor" opacity=".7">${h.neg?'limite':'obiettivo'} ${n1(lim)}</text>`:'';
 const avgL=a7!==null?`<line x1="${(N-8)*10}" x2="290" y1="${y(a7)}" y2="${y(a7)}" stroke="var(--c)" stroke-width="2"/>`:'';
 const tr=a7!==null&&p7!==null?(a7-p7):null;const good=tr===null?null:h.neg?tr<0:tr>0;
 const hrs=[0,0,0,0,0,0,0,0];let nt=0;for(const d of D.slice(-14))for(const x of(h.tm||{})[d]||[]){hrs[Math.min(7,Math.floor(+x.slice(0,2)/3))]++;nt++}const hm=Math.max(1,...hrs);
 const u=esc(h.unita||'volte');
 return`<div class="htr"><p class="mutd" style="margin:0 0 4px">Andamento ultimi 30 giorni (${u} al giorno)</p><svg viewBox="0 0 300 74" role="img" aria-label="Quantità registrata al giorno negli ultimi 30 giorni" style="width:100%;height:auto;display:block;color:var(--mut)">${bars}${line}${avgL}</svg>
 <dl><div><dt>Media ultimi 7 giorni</dt><dd>${a7===null?'–':n1(a7)}${tr!==null&&Math.abs(tr)>=0.05?` <span class="${good?'pos':'neg'}">${tr>0?'▲':'▼'} ${n1(Math.abs(tr))}</span>`:''}</dd></div><div><dt>Media 30 giorni</dt><dd>${a30===null?'–':n1(a30)}</dd></div><div><dt>Totale 30 giorni</dt><dd>${n1(ok.reduce((s,v)=>s+v,0))}</dd></div><div><dt>${h.neg?'Giorni oltre il limite':'Giorni sotto l’obiettivo'}</dt><dd>${over}</dd></div></dl>
 ${nt?`<p class="mutd" style="margin:6px 0 4px">A che ora (ultimi 14 giorni, ${nt} registrazioni)</p><div class="hist" style="height:40px" aria-label="Registrazioni per fascia oraria">${hrs.map((n,i)=>`<i style="height:${Math.max(3,n/hm*100)}%" title="${i*3}–${i*3+3}: ${n}"></i>`).join('')}</div><p class="hl"><span>0</span><span>12</span><span>24</span></p>`:''}</div>`}
let AC={v:-1};
function autoMaps(){if(AC.v===IV)return AC;const m={v:IV,allen:new Set([...of('allenamento'),...of('serie')].map(x=>x.data)),pasti:new Set(of('alimentazione').map(x=>x.data)),umore:new Set(of('umore').map(x=>x.data)),sonno:{},acqua:{},farm:{},lavoro:{},studio:{}};
 for(const k of Object.keys(TM))for(const x of of(TM[k].leaf))if(x.data&&num(x.min)>0)m[k][x.data]=(m[k][x.data]||0)+num(x.min);
 for(const x of of('sonno')){const s=sleepOf(x);if(s&&x.data)m.sonno[addD(x.data,1)]=Math.round(s.sleep/6)/10}
 for(const[k,v]of items)if(v.leaf==='acqua'&&v.data)m.acqua[v.data]=num(v.n);
 AC=m;return m}
function autoV(h,d){const m=autoMaps();if(TM[h.auto])return tmDay(h,d);switch(h.auto){case'allen':return m.allen.has(d)?tgt(h):0;case'pasti':return m.pasti.has(d)?tgt(h):0;case'umore':return m.umore.has(d)?tgt(h):0;case'sonno':return m.sonno[d]||0;case'acqua':return m.acqua[d]||0;case'farmaci':{const q=medDay(d);return q.due?(q.tk>=q.due?tgt(h):q.tk/q.due*tgt(h)):0}}return 0}
const lv=(h,d)=>{const v=(h.log||{})[d];if(isTm(h)&&v!=='s')return Math.max(num(v),tmDay(h,d))||undefined;if(v!==undefined||!h.auto||h.neg)return v;const a=autoV(h,d);return a?a:undefined};
const isDone=(h,d)=>h.neg?(d<=today()&&d>=hStart(h)&&lv(h,d)!=='s'&&num(lv(h,d))<=limOf(h)):(lv(h,d)!=='s'&&num(lv(h,d))>=tgt(h));
const isSkip=(h,d)=>lv(h,d)==='s';
const inR=(d,a,b)=>!!(a&&b&&d>=a&&d<=b);
const offDay=(h,d)=>inR(d,h.pausaDal,h.pausa)||inR(d,C('vacDal',''),C('vacAl',''))||tmOff(h,d);
const dueOn=(h,d)=>(!offDay(h,d)||isDone(h,d))&&(h.freq==='giorni'?tags(h.giorni).includes(String(wdOf(d))):!isMed(h)||isDone(h,d)||medDay(d).due>0); // Medicinali: i giorni senza dosi non contano
const jollyCache=new Map();
function jollyDays(h){const key=IV+'|'+h.id+JSON.stringify(h.log||{})+h.jolly+h.giorni+h.freq+C('vacDal','')+C('vacAl','')+h.pausa+today()+(h.auto==='lavoro'?C('gLav','')+C('patrono','')+C('festExtra',''):'');const c=jollyCache.get(h.id);if(c&&c.k===key)return c.v;const v=new Set(),J=num(h.jolly),t=today();
 if(J&&h.freq!=='sett'){const used={};for(let d=hStart(h);d<t;d=addD(d,1)){if(!dueOn(h,d)||isSkip(h,d)||isDone(h,d))continue;const w=wkS(d);if((used[w]||0)<J){used[w]=(used[w]||0)+1;v.add(d)}}}
 jollyCache.set(h.id,{k:key,v});return v}
function strength(h){const t=today();let sc=0;
 if(h.freq==='sett'){const N=perW(h),m=Math.pow(.5,1/3);for(let w=wkS(hStart(h));w<=t;w=addD(w,7)){const c=wkCount(h,w);if(w===wkS(t)&&c<N)break;if(wkSkip(h,w)&&c<N)continue;sc=sc*m+Math.min(1,c/N)*(1-m)}return sc*100}
 const m=Math.pow(.5,1/13),J=jollyDays(h);for(let d=hStart(h);d<=t;d=addD(d,1)){if(!dueOn(h,d)||isSkip(h,d)||J.has(d))continue;const v=lv(h,d);const x=h.neg?(isDone(h,d)?1:0):Math.min(1,num(v)/tgt(h));if(d===t&&x<1)break;sc=sc*m+x*(1-m)}return sc*100}
const totDone=h=>{if(h.neg||h.auto){let n=0;for(let d=hStart(h);d<=today();d=addD(d,1))if(isDone(h,d))n++;return n}return Object.keys(h.log||{}).filter(d=>isDone(h,d)).length};
const wkS=d=>addD(d,-wdOf(d));
const wkCount=(h,w)=>{let n=0;for(let i=0;i<7;i++)if(isDone(h,addD(w,i)))n++;return n};
const wkSkip=(h,w)=>{for(let i=0;i<7;i++){const d=addD(w,i);if(isSkip(h,d)||offDay(h,d))return true}return false};
const hStart=h=>{const k=Object.keys(h.log||{}).sort()[0];let c=ymd(new Date(h.ts||Date.now()));if(h.auto==='farmaci'){const f=of('farmaci').filter(x=>!x.prn).map(x=>[x.dal,...Object.keys(x.prese||{})].filter(Boolean).sort()[0]).filter(Boolean).sort()[0];if(f&&f<c)c=f}if(isTm(h)){const f=Object.keys(autoMaps()[h.auto]).sort()[0];if(f&&f<c)c=f}return k&&k<c?k:c};
const perW=h=>Math.max(1,num(h.volte)||1);
function streaks(h){const t=today(),st=hStart(h);let cur=0,best=0,run=0;
 if(h.freq==='sett'){const N=perW(h);for(let w=wkS(st);w<=t;w=addD(w,7)){const ok=wkCount(h,w)>=N;if(ok){run++;best=Math.max(best,run)}else if(!wkSkip(h,w)&&w!==wkS(t))run=0}
  let w=wkS(t);if(wkCount(h,w)<N)w=addD(w,-7);while(w>=wkS(st)&&(wkCount(h,w)>=N||wkSkip(h,w))){if(wkCount(h,w)>=N)cur++;w=addD(w,-7)}return{cur,best:Math.max(best,cur),u:'sett.'}}
 const J=jollyDays(h);
 for(let d=st;d<=t;d=addD(d,1)){if(!dueOn(h,d)||isSkip(h,d)||J.has(d))continue;if(isDone(h,d)){run++;best=Math.max(best,run)}else if(d!==t)run=0}
 let d=t;if(!isDone(h,d))d=addD(d,-1);while(d>=st){if(!dueOn(h,d)||isSkip(h,d)||J.has(d)){d=addD(d,-1);continue}if(isDone(h,d)){cur++;d=addD(d,-1)}else break}
 return{cur,best:Math.max(best,cur),u:'gg'}}
function rate30(h){const t=today(),st=hStart(h);if(h.freq==='sett'){let n=0;for(let i=0;i<28;i++)if(isDone(h,addD(t,-i)))n++;return Math.min(100,n/(perW(h)*4)*100)}
 let due=0,ok=0;for(let i=0;i<30;i++){const d=addD(t,-i);if(d<st||!dueOn(h,d)||isSkip(h,d))continue;due++;if(isDone(h,d))ok++}return due?ok/due*100:NaN}
const freqTxt=h=>h.freq==='giorni'?tags(h.giorni).map(i=>WD[+i]).join(' · ')||'nessun giorno scelto':h.freq==='sett'?perW(h)+' volte a settimana':h.auto==='lavoro'&&!h.neg?'nei giorni di lavoro':'ogni giorno';
const hCls=(h,d)=>h.neg&&num(lv(h,d))>limOf(h)&&lv(h,d)!=='s'?'slip':h.neg&&d<hStart(h)?'off':isSkip(h,d)?'skip':isDone(h,d)?'done':num(lv(h,d))>0?'part':offDay(h,d)||(h.freq!=='sett'&&!dueOn(h,d))?'off':h.freq!=='sett'&&jollyDays(h).has(d)?'skip':'';
const habits=()=>of('abitudini').sort((a,b)=>(a.ts||0)-(b.ts||0));
const subOf=k=>SUBS.find(s=>s.k===k);
function cycle(id,d){const h=items.get(id);if(!h||isTm(h))return;const log={...(h.log||{})},v=log[d];
 if(isMed(h)&&v===undefined){const q=medDay(d);if(q.due&&q.tk<q.due){for(const[x,sl,tk]of q.rows)if(!tk)medTog(x.id,d,sl,true);put(id,{...h});toast('Tutte le dosi segnate come prese',false);return}}
 if(h.neg||(tgt(h)>1&&v!=='s'&&num(v)<tgt(h))){hAdj(id,d,1);return}
 if(v===undefined&&h.auto){const a=autoV(h,d);if(a>=tgt(h)){log[d]='s';put(id,{...h,log});return}}
 if(v==='s')delete log[d];else if(num(v)>=tgt(h))log[d]='s';else log[d]=num(v)+1;put(id,{...h,log})}
function habs(){const H=habits().filter(h=>!h.arch),t=today();
 const dueT=H.filter(h=>h.freq==='sett'||dueOn(h,t));const doneT=dueT.filter(h=>isDone(h,t)).length;
 const sk=H.map(h=>[h,streaks(h)]);const top=sk.sort((a,b)=>b[1].cur-a[1].cur)[0];const r=H.map(rate30).filter(isFinite);
 const fz=H.map(strength);
 $('h-kpis').innerHTML=[[`${doneT} / ${dueT.length}`,'Fatte oggi'],[fz.length?pct(avgOf(fz)):'–','Forza media delle abitudini'],[top&&top[1].cur?`${top[1].cur} ${top[1].u}`:'–',top&&top[1].cur?'Serie più lunga: '+top[0].nome:'Serie più lunga in corso'],[r.length?pct(r.reduce((a,b)=>a+b,0)/r.length):'–','Costanza ultimi 30 giorni']].map(([v,l])=>`<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')+(inR(t,C('vacDal',''),C('vacAl',''))?`<div><b>In vacanza</b><span>fino al ${esc(fdate(C('vacAl','')))}</span></div>`:'');
 for(const[id,k]of[['vac-dal','vacDal'],['vac-al','vacAl']]){const el=$(id);if(document.activeElement!==el)el.value=C(k,'')}
 roDraw();hfVedi();
 const days=[...Array(7)].map((_,i)=>addD(t,i-6));
 const card=h=>{const s=streaks(h),sub=subOf(h.area),r=rate30(h),q=tgt(h);
  const wk=h.freq==='sett'?` · ${wkCount(h,wkS(t))} di ${perW(h)} questa settimana`:'';
  const hs=wkS(addD(t,-7*17));const heat=[...Array(18*7)].map((_,i)=>{const d=addD(hs,i);if(d>t)return'<i class="o"></i>';const c=hCls(h,d);return`<i class="${c==='done'?'d':c==='part'?'p':c==='skip'?'s':c==='off'?'o':c==='slip'?'r':''}" title="${fdate(d)}"></i>`}).join('');
  return`<article class="hb" data-hb="${esc(h.id)}"${sub?` style="--c:${sub.a.c}"`:''}><header><h3>${sub?`<span class="dot" style="background:${sub.a.c}"></span>`:''}${esc(h.nome)}</h3><span class="mutd">${esc(freqTxt(h))}${h.neg?(limOf(h)?` · massimo ${limOf(h)} ${esc(h.unita||'')} al giorno`:' · da evitare'):q>1||isTm(h)?` · ${n1(q)} ${esc(h.unita||'')} al giorno`:''}${wk}</span></header>
  ${(()=>{const md=isMed(h),cn=isCnt(h)||md,sd=cn&&HSEL[h.id]&&days.includes(HSEL[h.id])?HSEL[h.id]:t;const lim=h.neg?limOf(h):q;
  return`<div class="days">${days.map(d=>{const v=lv(h,d);return`<button type="button" class="${hCls(h,d)}${cn&&d===sd?' sel':''}" ${cn?'data-hsel':'data-hab'}="${esc(h.id)}" data-day="${d}" aria-label="${esc(h.nome)}, ${fdate(d)}"${cn?` aria-pressed="${d===sd}"`:''}><span>${d===t?'oggi':WD[wdOf(d)]}</span><b>${md?(()=>{const m=medDay(d);return m.due&&d>=hStart(h)?m.tk+'/'+m.due:pd(d).getDate()})():isTm(h)?(v!=='s'&&num(v)?n1(num(v)):'–'):(h.neg||q>1)&&v!=='s'&&num(v)?num(v)+(lim?'/'+lim:''):pd(d).getDate()}</b></button>`}).join('')}</div>
  ${md?medBox(h,sd):isTm(h)?tmHab(h,sd):cn?`<div class="hcnt"><button type="button" class="btn ghost sm" data-hadj="${esc(h.id)}" data-day="${sd}" data-v="-1" aria-label="Togli uno">−</button><p><b>${lv(h,sd)==='s'?0:num(lv(h,sd))}</b>${lim?` <span class="mutd">/ ${lim}</span>`:''} ${esc(h.unita||'')}<br><span class="mutd">${sd===t?'oggi':fdate(sd)}${(h.tm||{})[sd]?.length?' · '+h.tm[sd].slice(-6).join(' '):''}</span></p><button type="button" class="btn sm" data-hadj="${esc(h.id)}" data-day="${sd}" data-v="1">+1</button></div>`:''}`})()}
  ${h.pausa&&h.pausa>=t?`<p class="mutd" style="margin:0">In pausa fino al ${fdate(h.pausa)}: nessun giorno conta.</p>`:''}
  ${/min/i.test(h.unita||'')&&!h.neg&&!isTm(h)?`<button class="btn ghost sm hb-tm" type="button" data-htimer="${esc(h.id)}">${HT.id===h.id?'■ '+fmtS((Date.now()-HT.st)/1000):'▶ Timer'}</button>`:''}
  <details class="hb-d" data-hmore="${esc(h.id)}"${HAP.has(h.id)?' open':''}><summary>Altro<span class="sr"> su ${esc(h.nome)}</span></summary><div>
  ${h.nota?`<p class="mutd" style="margin:0">${esc(h.nota)}</p>`:''}
  ${isMed(h)?medTrend(h):isCnt(h)?hTrend(h):''}
  ${!s.cur&&totDone(h)&&!(h.pausa&&h.pausa>=t)?`<p style="margin:0">Nessun problema se hai saltato qualche giorno: riparti da oggi. Finora l’hai fatta <b>${totDone(h)} volte</b> e la forza dell’abitudine non riparte da zero.</p>`:''}
  <dl><div><dt>Forza dell’abitudine</dt><dd>${pct(strength(h))}</dd></div><div><dt>Serie in corso</dt><dd>${s.cur} ${s.u}</dd></div><div><dt>Record</dt><dd>${s.best} ${s.u}</dd></div><div><dt>Costanza 30 giorni</dt><dd>${pct(r)}</dd></div><div><dt>Volte in totale</dt><dd>${totDone(h)}</dd></div>${num(h.jolly)&&h.freq!=='sett'?`<div><dt>Giorni jolly</dt><dd>${num(h.jolly)} a settimana</dd></div>`:''}</dl>
  ${h.auto?`<p class="mutd" style="margin:0">Si spunta da solo: ${esc((AUTO.find(a=>a[0]===h.auto)||[0,''])[1])}.</p>`:''}${h.neg?`<p class="mutd" style="margin:0">${limOf(h)?`Registra con +1 ogni volta: la serie conta i giorni entro il limite di ${limOf(h)}.`:'Da evitare: registra con +1 ogni ricaduta. La serie conta i giorni senza.'} Tocca un giorno per correggerlo.</p>`:isTm(h)?'<p class="mutd" style="margin:0">Tocca un giorno per vederne le ore.</p>':q>1?'<p class="mutd" style="margin:0">Tocca un giorno per correggerlo, poi usa − e +1.</p>':''}
  <div class="hn"><label class="sr" for="hn-${esc(h.id)}">Nota di oggi</label><input id="hn-${esc(h.id)}" type="text" placeholder="Nota di oggi (come è andata?)" value="${esc((h.notes||{})[t]||'')}" data-hnote="${esc(h.id)}"></div>
  ${Object.keys(h.notes||{}).length?`<details><summary class="mutd" style="cursor:pointer">Note (${Object.keys(h.notes).length})</summary>${Object.entries(h.notes).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,10).map(([d,n])=>`<p style="margin:4px 0"><b>${fshort(d)}</b> ${esc(n)}</p>`).join('')}</details>`:''}
  <div class="heat" aria-label="Ultime 18 settimane">${heat}</div>
  <div class="fa"><button type="button" data-hedit="${esc(h.id)}">Modifica</button></div></div></details></article>`};
 const arch=habits().filter(h=>h.arch);
 $('h-list').innerHTML=(H.length?H.map(card).join(''):'<div class="empty">Nessuna abitudine. Creane una con il modulo: per esempio «Leggere 20 pagine», «Camminare» tre volte a settimana o «Acqua» 8 bicchieri al giorno.</div>')+(arch.length?`<details><summary class="fh" style="cursor:pointer;min-height:44px">Archiviate <span>${arch.length}</span></summary><div class="hbs">${arch.map(card).join('')}</div></details>`:'')}
// il modulo sta chiuso finché non serve: così la schermata comincia dalle abitudini
function hfVedi(){const v=!!(state.hedit||state.hnew||!habits().some(h=>!h.arch));$('hf').hidden=!v;$('h-new').hidden=v}
function hfChiudi(id){state.hedit=null;state.hnew=false;habForm();if(id)document.querySelector(`[data-hb="${CSS.escape(id)}"]`)?.scrollIntoView({block:'center'})}
function habForm(){hfVedi();const h=state.hedit&&items.get(state.hedit)||{};const g=tags(h.giorni);
 $('hf').innerHTML=`<h3>${state.hedit?'Modifica abitudine':'Nuova abitudine'}</h3>${!state.hedit&&!habits().some(x=>x.auto==='farmaci'&&!x.arch)?'<button type="button" class="btn ghost sm" data-hmed="1" style="justify-self:start;display:inline-flex;gap:8px;align-items:center">'+TI.pill+'Crea l’abitudine Medicinali</button>':''}${state.hedit?'':Object.keys(TM).filter(k=>!tmAbit(k)).map(k=>`<button type="button" class="btn ghost sm" data-tmh="${k}" style="justify-self:start">Crea l’abitudine ${TM[k].abit}</button>`).join('')}
 <label for="h-nome">Abitudine<input id="h-nome" type="text" value="${esc(h.nome)}" placeholder="es. Leggere 20 pagine"></label>
 <label for="h-area">Ambito della ruota<select id="h-area"><option value="">Nessuno</option>${SUBS.map(s=>`<option value="${s.k}"${h.area===s.k?' selected':''}>${s.a.n} · ${s.n}</option>`).join('')}</select></label>
 <label for="h-freq">Frequenza<select id="h-freq">${[['giorno','Ogni giorno'],['giorni','In giorni precisi'],['sett','Un numero di volte a settimana']].map(([v,l])=>`<option value="${v}"${(h.freq||'giorno')===v?' selected':''}>${l}</option>`).join('')}</select></label>
 <div id="h-gw"${h.freq==='giorni'?'':' hidden'}><p class="mutd" style="margin:0 0 6px">Giorni</p><div class="wdays">${WD.map((d,i)=>`<label><input type="checkbox" id="h-g${i}"${g.includes(String(i))?' checked':''}>${d}</label>`).join('')}</div></div>
 <label for="h-volte" id="h-vw"${h.freq==='sett'?'':' hidden'}>Volte a settimana<input id="h-volte" type="number" min="1" max="7" value="${esc(h.volte||3)}"></label>
 <div class="two"><label for="h-qta" id="h-qw"${h.neg?' hidden':''}>Quantità al giorno<input id="h-qta" type="text" inputmode="decimal" autocomplete="off" value="${esc(String(h.qta||1).replace('.',','))}"></label><label for="h-unita">Unità<input id="h-unita" type="text" value="${esc(h.unita)}" placeholder="es. bicchieri"></label></div>
 <label for="h-auto">Spunta automatica<select id="h-auto">${AUTO.map(([v,l])=>`<option value="${v}"${(h.auto||'')===v?' selected':''}>${l}</option>`).join('')}</select></label>
 <label class="chk" for="h-neg"><input type="checkbox" id="h-neg"${h.neg?' checked':''}>Abitudine da evitare o da limitare (es. sigarette, caffè, snack notturni)</label>
 <label for="h-lim" id="h-lw"${h.neg?'':' hidden'}>Limite massimo al giorno (0 = da evitare del tutto)<input id="h-lim" type="number" min="0" value="${esc(has(h.lim)?h.lim:num(h.qta)>1?h.qta:0)}"></label>
 <label for="h-nota">Quando e perché<input id="h-nota" type="text" value="${esc(h.nota)}" placeholder="es. dopo il caffè del mattino"></label>
 <label for="h-jolly" id="h-jw"${h.freq==='sett'?' hidden':''}>Giorni jolly a settimana<select id="h-jolly">${[['0','Nessuno'],['1','1: un giorno mancato a settimana non rompe la serie'],['2','2 giorni a settimana']].map(([v,l])=>`<option value="${v}"${String(num(h.jolly))===v?' selected':''}>${l}</option>`).join('')}</select></label>
 <label for="h-pausa">In pausa fino al (facoltativo)<input id="h-pausa" type="date" value="${esc(h.pausa&&h.pausa>=today()?h.pausa:'')}"></label>
 ${state.hedit?`<label class="chk" for="h-arch"><input type="checkbox" id="h-arch"${h.arch?' checked':''}>Archiviata (resta lo storico)</label>`:''}
 <div class="row"><button class="btn" type="submit">${state.hedit?'Salva':'Aggiungi'}</button>${state.hedit||state.hnew?'<button class="btn ghost" type="button" id="h-cancel">Annulla</button>':''}${state.hedit?'<button class="btn ghost" type="button" id="h-del">Elimina</button>':''}</div><p class="mutd" id="h-msg" style="margin:0"></p>${PRIVN}`}
const habOggi=(h,t)=>!h.arch&&(!offDay(h,t)||(isTm(h)&&(tmOf(h.auto)||num(lv(h,t)))))&&(h.freq==='sett'||dueOn(h,t)||(isTm(h)&&tmOf(h.auto)));
function habRiga(h,t){if(isTm(h))return tmTick(h,t);const v=lv(h,t),q=tgt(h);return`<li><span>${esc(h.nome)}${h.freq==='sett'?` <span class="mutd">· ${wkCount(h,wkS(t))}/${perW(h)} sett.</span>`:''}</span><button type="button" class="tick ${hCls(h,t)}" data-hab="${esc(h.id)}" data-day="${t}" aria-label="Segna ${esc(h.nome)}"><b>${isMed(h)?(()=>{const m=medDay(t);return m.due?(m.tk>=m.due?'presi':m.tk+'/'+m.due+' dosi'):'nessuna dose'})():h.neg?(limOf(h)?(num(v)>0&&v!=='s'?num(v)+'/'+limOf(h)+' +1':'0/'+limOf(h)+' +1'):(num(v)>0&&v!=='s'?num(v)+' · +1':'evitato')):v==='s'?'saltata':isDone(h,t)?'fatto':q>1?n1(num(v))+'/'+q:'segna'}</b></button></li>`}
function habToday(){const t=today(),H=habits().filter(h=>habOggi(h,t));$('h-today').innerHTML=H.length?roHub(H,t):'<li class="mutd">Nessuna abitudine per oggi.</li>'}
document.addEventListener('change',e=>{if(e.target.matches?.('[data-medq],#f-quando,#qi-quando'))medFx(e.target)});
// «Dal … al …»: segna più giorni del mese in una volta; «dal 25 al 5» passa dalla fine del mese
document.addEventListener('click',e=>{const b=e.target.closest('[data-gmr]');if(!b)return;const fs=b.closest('fieldset'),[a,z]=[...fs.querySelectorAll('select')].map(s=>+s.value);for(const c of fs.querySelectorAll('[data-wd]')){const g=+c.dataset.wd;if(a<=z?g>=a&&g<=z:g>=a||g<=z)c.checked=true}fs.querySelector('[data-wd]').dispatchEvent(new Event('change',{bubbles:true}))});
document.addEventListener('change',e=>{const c=e.target.closest?.('[data-wd]');if(c){const fs=c.closest('fieldset'),hv=fs.querySelector('input[type=hidden]');hv.value=[...fs.querySelectorAll('[data-wd]')].filter(x=>x.checked).map(x=>x.dataset.wd).join(',');return}});
document.addEventListener('change',e=>{const n=e.target.dataset?.hnote;if(!n||!ready)return;const h=items.get(n);if(!h)return;const notes={...(h.notes||{})};const v=e.target.value.trim();if(v)notes[today()]=v;else delete notes[today()];put(n,{...h,notes},1)});
document.addEventListener('click',e=>{const tm=e.target.closest('[data-htimer]');if(tm&&ready){const id=tm.dataset.htimer;if(HT.id===id){const mins=Math.max(1,Math.round((Date.now()-HT.st)/6e4));clearInterval(HT.iv);HT={id:null,st:0,iv:null};const h=items.get(id);if(h){const log={...(h.log||{})};const v=log[today()];log[today()]=(v==='s'?0:num(v))+mins;put(id,{...h,log});toast(mins+' minuti aggiunti a «'+h.nome+'»',false)}}else{clearInterval(HT.iv);HT={id,st:Date.now(),iv:setInterval(()=>{const b=document.querySelector(`[data-htimer="${CSS.escape(id)}"]`);if(b)b.textContent='■ '+fmtS((Date.now()-HT.st)/1000)},1000)};tm.textContent='■ 0:00'}return}
 const me=e.target.closest('[data-mede],[data-meds],[data-medx]');if(me&&ready){const id=me.dataset.mede||me.dataset.meds||me.dataset.medx,x=items.get(id);if(!x)return;state.medMan=true;
  if(me.dataset.mede){go('farmaci');setTimeout(()=>{state.edit=id;area();$('f').scrollIntoView({block:'start'});$('f').querySelector('input,select')?.focus()},80);return}
  if(me.dataset.meds){last={id,obj:x,extra:[]};put(id,{...x,al:addD(today(),-1)});toast(`${x.nome||'Farmaco'} interrotto da oggi`,true);return}
  const lk=linkedOf(id);last={id,obj:x,extra:lk};for(const[k]of lk)del(k);del(id);toast(`${x.nome||'Farmaco'} eliminato`,true);return}
 const mt=e.target.closest('[data-medt]');if(mt&&ready){medTog(mt.dataset.medt,mt.dataset.day,mt.dataset.slot,mt.checked);render();return}
 const mp=e.target.closest('[data-medp]');if(mp&&ready){medPrn(mp.dataset.medp,mp.dataset.day,+mp.dataset.v);return}
 const ma=e.target.closest('[data-medall]');if(ma&&ready){const q=medDay(ma.dataset.day);for(const[x,sl,tk]of q.rows)if(!tk)medTog(x.id,ma.dataset.day,sl,true);render();return}
 const mn=e.target.closest('[data-medadd]');if(mn&&ready){const k=mn.dataset.medadd,g=s=>$(s+k);const nome=g('mf-n-').value.trim();if(!nome){g('mf-n-').focus();toast('Scrivi il nome del farmaco',false);return}const o={leaf:'farmaci',nome,prod:g('mf-t-').value,dose:g('mf-d-').value.trim(),giorni:g('mf-g1-').value,orari:g('mf-o-').value.trim(),dose2:g('mf-d2-').value.trim(),giorni2:g('mf-g2-').value,quando:g('mf-q-').value,gmese:g('mf-m1-').value,gmese2:g('mf-m2-').value,dal:g('mf-dal-').value,ts:Date.now()};if(!o.dal){g('mf-dal-').focus();toast('Indica da quando prendi '+nome,false);return}medNorm(o);const no=medChk(o);if(no){toast(no,false);return}if(!o.dose2)delete o.giorni2;if(o.dose2&&!medGg(o,2)){g('mf-d2-').focus();toast('Scegli i giorni del secondo dosaggio',false);return}const sc=g('mf-s-').value;if(sc!=='')o.scorta=num(sc);const c=g('mf-c-').value;if(c&&c!=='Io')o.chi=c;if(g('mf-p-').checked)o.prn=true;for(const f of Object.keys(o))if(o[f]==='')delete o[f];if(g('mf-pr-').checked)medBackfill(o);put(uid(),o);toast(nome+' aggiunto',false);return}
 const hm=e.target.closest('[data-hmed]');if(hm&&ready){const id=uid();put(id,{leaf:'abitudini',nome:'Medicinali',area:SUBS.some(s=>s.k==='clinica')?'clinica':'',freq:'giorno',qta:1,auto:'farmaci',nota:'Spunta ogni farmaco quando lo prendi',log:{},ts:Date.now()});toast('Abitudine «Medicinali» creata',false);return}
 const sl=e.target.closest('[data-hsel]');if(sl&&ready){HSEL[sl.dataset.hsel]=sl.dataset.day;habs();return}
 const ad=e.target.closest('[data-hadj]');if(ad&&ready){hAdj(ad.dataset.hadj,ad.dataset.day,+ad.dataset.v);return}
 const b=e.target.closest('[data-hab]');if(b&&ready)cycle(b.dataset.hab,b.dataset.day);
 const ed=e.target.closest('[data-hedit]');if(ed){state.hedit=ed.dataset.hedit;habForm();$('hf').scrollIntoView({block:'start'})}});
$('hf').addEventListener('change',e=>{if(e.target.id==='h-neg'){$('h-lw').hidden=!e.target.checked;$('h-qw').hidden=e.target.checked}if(e.target.id==='h-freq'){$('h-gw').hidden=e.target.value!=='giorni';$('h-vw').hidden=e.target.value!=='sett';$('h-jw').hidden=e.target.value==='sett'}});
$('hf').addEventListener('click',e=>{if(e.target.id==='h-cancel')hfChiudi(state.hedit);if(e.target.id==='h-del'){const id=state.hedit;last={id,obj:items.get(id)};state.hedit=null;habForm();del(id);toast('Abitudine eliminata',true)}});
$('hf').addEventListener('submit',e=>{e.preventDefault();if(!ready)return;const nome=$('h-nome').value.trim();if(!nome){$('h-msg').textContent='Dai un nome all’abitudine.';return}
 const old=state.hedit&&items.get(state.hedit);const freq=$('h-freq').value;
 const o={...(old||{}),leaf:'abitudini',nome,area:$('h-area').value,freq,giorni:WD.map((_,i)=>$('h-g'+i).checked?String(i):'').filter(Boolean).join(','),volte:Math.min(7,Math.max(1,Math.round(num($('h-volte').value))||3)),qta:num($('h-qta').value)>0?num($('h-qta').value):1,unita:$('h-unita').value.trim(),nota:$('h-nota').value.trim(),log:old?.log||{},ts:old?.ts||Date.now()};
 if(freq==='giorni'&&!o.giorni){$('h-msg').textContent='Scegli almeno un giorno.';return}
 o.auto=$('h-auto').value;if(!o.auto)delete o.auto;if($('h-neg').checked){o.neg=true;o.lim=Math.max(0,num($('h-lim').value));o.qta=1}else{delete o.neg;delete o.lim}
 o.jolly=num($('h-jolly').value);const pz=$('h-pausa').value;if(pz){if(pz!==old?.pausa||!o.pausaDal)o.pausaDal=old?.pausa===pz&&old?.pausaDal?old.pausaDal:today();o.pausa=pz}else if(old?.pausa&&old.pausa>=today()){o.pausa=addD(today(),-1)}
 const a=$('h-arch');if(a&&a.checked)o.arch=true;else delete o.arch;
 const id=state.hedit||uid();put(id,o);hfChiudi(id)});
$('h-new').addEventListener('click',()=>{state.hnew=true;habForm();$('hf').scrollIntoView({block:'start'});$('h-nome').focus({preventScroll:true})});
$('v-hab').addEventListener('toggle',e=>{const k=e.target.dataset?.hmore;if(k){if(e.target.open)HAP.add(k);else HAP.delete(k)}},true);

