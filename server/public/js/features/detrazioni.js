// WHOLE 3.0 · js/features/detrazioni.js
// Detrazioni 730 al 19%, raccolte da tutte le sezioni:
// - Salute → Visite ed esami: il costo di ogni visita (salvo «Detraibile nel 730: No»)
// - Finanza: le uscite in categoria Salute (farmacia, ticket, dentista, occhiali…), escludibili una per una
// - Movimenti segnati come detraibili nella versione precedente
// - Debiti e mutui: interessi (e istruttoria) del mutuo per l'abitazione principale, fino a 4.000 € l'anno
// È una stima: per la dichiarazione fanno fede scontrini, fatture e il precompilato.
const FRANCH=129.11,MUTUO_MAX=4000,DET_CAT='Salute';
const detEx=()=>new Set(C('det730ex',[])||[]);
// interessi pagati nell'anno y con le rate già scadute (piano alla francese), più l'istruttoria nell'anno di inizio e i costi di un'estinzione anticipata
function interessiAnno(x,y,da=today()){const p=pianoDebito(x,da);const in_=d=>d<=da&&d.slice(0,4)===y;
 // chi rimborsa in anticipo paga anche interessi maturati e penale: contano pure loro
 let s=debAnt(x).filter(e=>in_(e.data)).reduce((t,e)=>t+num(e.int)+num(e.pen),0);
 for(const r of p?.rows||[])if(in_(r.d))s+=r.int;
 if(p&&in_(x.ini))s+=p.istr;return cent(s)}
function det730(y){const ex=detEx(),rows=[];
 for(const x of of('movimenti')){if(x.tipo==='Entrata'||!x.det||!(x.data||'').startsWith(y))continue;const so=x.src&&items.get(x.src);
  rows.push({key:'m:'+x.id,data:x.data,desc:x.desc||x.cat||'',imp:num(x.imp),kind:x.det==='Spesa sanitaria'?'san':'alt',cash:/contanti/i.test(x.pagam||''),orig:so?.leaf==='clinica'?'Visite ed esami':'Movimenti'})}
 const S=kbS(),cash=new Set((S?.acc||[]).filter(a=>a.type==='contanti').map(a=>a.id));
 for(const t of S?.tx||[]){const id=String(t.id);if(t.type!=='out'||t.cat!==DET_CAT||!(t.date||'').startsWith(y))continue;
  if(id.startsWith('w-'))continue;                                  // copia di una spesa di WHOLE: contata sopra se detraibile
  if(id.startsWith('wm-')&&items.get(id.slice(3))?.det)continue;     // importata dalla versione precedente e già segnata
  rows.push({key:'f:'+id,data:t.date,desc:t.note||t.sub||t.cat,imp:+t.amt||0,kind:'san',cash:cash.has(t.acc),orig:'Finanza'})}
 for(const x of of('debiti')){if(!x.primaCasa)continue;const I=interessiAnno(x,y);if(I>0)rows.push({key:'d:'+x.id,data:y+'-12-31',desc:'Interessi mutuo '+(x.nome||''),imp:Math.min(I,MUTUO_MAX),tot:I,kind:'mutuo',orig:'Debiti e mutui'})}
 for(const r of rows)r.on=!ex.has(r.key);
 rows.sort((a,b)=>a.data.localeCompare(b.data));
 const sum=k=>Math.round(rows.filter(r=>r.on&&r.kind===k).reduce((s,r)=>s+r.imp,0)*100)/100;
 const San=sum('san'),A=sum('alt'),M=Math.min(MUTUO_MAX,sum('mutuo'));
 return{rows,S:San,A,M,det:Math.round((Math.max(0,San-FRANCH)+A+M)*19)/100,cash:rows.filter(r=>r.on&&r.kind==='san'&&r.cash)}}
// compatibilità con il riepilogo di Cash flow della versione precedente
function d730(y){const d=det730(y);return{...d,san:d.rows.filter(r=>r.on&&r.kind==='san'),alt:d.rows.filter(r=>r.on&&r.kind==='alt')}}
function det730Text(y){const d=det730(y),on=d.rows.filter(r=>r.on),li=k=>on.filter(r=>r.kind===k).map(r=>`- ${fdate(r.data)} ${r.desc}: ${eur2.format(r.imp)}${r.cash?' (contanti)':''}`);
 return[`Spese detraibili ${y} (stima)`,'',`Sanitarie: ${eur2.format(d.S)} (franchigia ${eur2.format(FRANCH)})`,...li('san'),
  ...(d.A?['',`Altre al 19%: ${eur2.format(d.A)}`,...li('alt')]:[]),...(d.M?['',`Interessi mutuo abitazione principale: ${eur2.format(d.M)}`,...li('mutuo')]:[]),
  '',`Detrazione stimata (19%): ${eur2.format(d.det)}`].join('\n')}
let detY=null,detOpen=false;
function det730Box(){const ys=[String(+yr()-1),yr()],D=ys.map(det730);
 const info='<p class="mutd" style="margin:6px 0 0">Detraibili al 19% oltre i primi 129,11 €: farmaci con scontrino intestato (codice fiscale), visite specialistiche, esami e analisi, ticket, dentista, fisioterapia con prescrizione, psicologo, occhiali e lenti, dispositivi medici con marchio CE; anche per i familiari a carico. Non lo sono integratori, cosmetici e palestra. Visite e prestazioni private vanno pagate in modo tracciabile; farmaci, dispositivi medici e prestazioni del servizio sanitario nazionale anche in contanti.</p>';
 if(!D.some(d=>d.rows.length))return`<div class="box"><h3>Detrazioni 730</h3><p class="mutd" style="margin:0">Qui si sommano da sole le spese mediche: il costo delle visite in Salute → Visite ed esami e le uscite in categoria «Salute» della Finanza (farmacia, ticket, dentista…). Con un mutuo per la casa in cui vivi, spunta «abitazione principale» nel debito: si aggiungono gli interessi.</p>${info}</div>`;
 const y=ys.includes(detY)?detY:ys[0],d=D[ys.indexOf(y)];
 const row=(yy,x,i)=>`<div><dt>${yy}${i?' (finora)':' · nel 730 di quest’anno'}: sanitarie ${eur.format(x.S)}${x.A?' + altre '+eur.format(x.A):''}${x.M?' + interessi mutuo '+eur.format(x.M):''}</dt><dd class="pos">${eur.format(x.det)}</dd></div>`;
 const cashN=d.cash.length;
 return`<div class="box det730"><h3>Detrazioni 730 (19%)</h3><dl>${ys.map((yy,i)=>row(yy,D[i],i)).join('')}</dl>
  ${cashN?`<p class="warn" style="margin:6px 0 0">${cashN} ${cashN===1?'spesa sanitaria pagata':'spese sanitarie pagate'} in contanti nel ${y}: restano detraibili solo farmaci, dispositivi medici e prestazioni del servizio sanitario nazionale. Togli la spunta a quelle che non lo sono.</p>`:''}
  <details id="det730d"${detOpen?' open':''}><summary>Spese del ${y}: ${d.rows.length} · togli la spunta a quelle da non contare</summary>
  <div class="row" style="gap:8px;margin:8px 0">${ys.map(yy=>`<button type="button" class="btn sm" data-det730y="${yy}" aria-pressed="${yy===y}">${yy}</button>`).join('')}<button type="button" class="btn sm" data-det730copy="${y}">Copia il riepilogo</button></div>
  ${d.rows.length?`<ul style="list-style:none;margin:0;padding:0">${d.rows.map(r=>`<li><label style="display:flex;gap:10px;align-items:center;min-height:var(--tap)"><input type="checkbox" data-det730="${esc(r.key)}"${r.on?' checked':''}><span style="flex:1">${esc(r.desc)}<br><small class="mutd">${fdate(r.data)} · ${esc(r.orig)}${r.cash?' · contanti':''}${r.tot>r.imp?` · interessi ${eur2.format(r.tot)}, detraibili fino a 4.000 €`:''}</small></span><b>${eur2.format(r.imp)}</b></label></li>`).join('')}</ul>`:'<p class="mutd">Nessuna spesa in questo anno.</p>'}
  ${info}</details></div>`}
document.addEventListener('change',e=>{const k=e.target.dataset?.det730;if(k===undefined)return;const s=detEx();if(e.target.checked)s.delete(k);else s.add(k);cfg={...cfg,det730ex:[...s]};putCfg();detOpen=true;render()});
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-det730y],[data-det730copy]');if(!b)return;
 if(b.dataset.det730y){detY=b.dataset.det730y;detOpen=true;render();return}
 copy(det730Text(b.dataset.det730copy))});
document.addEventListener('toggle',e=>{if(e.target.id==='det730d')detOpen=e.target.open},true);
