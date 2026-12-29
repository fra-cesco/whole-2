// WHOLE 3.0 · js/features/detrazioni.js
// Detrazioni 730 al 19%, raccolte da tutte le sezioni:
// - Salute → Visite ed esami: il costo di ogni visita (salvo «Detraibile nel 730: No»)
// - Finanza: le uscite in categoria Salute (farmacia, ticket, dentista, occhiali…), secondo il tipo di prodotto (`t.san`, sotto)
// - Movimenti segnati come detraibili nella versione precedente
// - Debiti e mutui: interessi (e istruttoria) del mutuo per l'abitazione principale, fino a 4.000 € l'anno
// È una stima: per la dichiarazione fanno fede scontrini, fatture e il precompilato.
const FRANCH=129.11,MUTUO_MAX=4000,DET_CAT='Salute';
const detEx=()=>new Set(C('det730ex',[])||[]),detIn=()=>new Set(C('det730in',[])||[]);
// Tipo di una spesa sanitaria della Finanza. Resta nel movimento: t.san = una di queste chiavi, t.sanq = parte detraibile di uno scontrino misto.
// Integratori e parafarmaci non sono medicinali e non si detraggono, nemmeno con la ricetta (Agenzia delle Entrate, ris. 256/E e 396/E del 2008).
const SAN={farm:'Sì: farmaco',disp:'Sì: dispositivo medico CE',altro:'Sì: visita, esame, ticket',no:'No: integratore o parafarmaco',mix:'In parte: scontrino misto'};
const SAN_PROD={'Farmaco':'farm','Integratore o parafarmaco':'no','Dispositivo medico':'disp'};
const SAN_NO=/integrator|parafarmac|multivitamin|cosmetic|erborister|proteine|creatina|palestra/,
 SAN_SI=[['disp',/dispositiv\w* medic|occhiali da vista|lenti a contatto|misuratore|aerosol|termometro|siring|apparecchio acustico|plantar/],['farm',/\bfarmac[oi]\b|medicinal|antibiotic/],['altro',/\bvisit[ae]\b|\bticket\b|dentist|\besam[ei]\b|\banalisi\b|psicolog|fisioterap|oculist|ospedal|ecografi|radiografi|ortodon/]];
// proposta dal testo del movimento o dal tipo scritto nella scheda del farmaco. Senza un indizio chiaro, o con indizi contrari, resta vuota
function sanProposta(txt){const n=' '+String(txt||'').toLowerCase()+' ';
 for(const f of of('farmaci')){const k=SAN_PROD[f.prod],nm=(f.nome||'').trim().toLowerCase();if(k&&nm.length>3&&n.includes(nm))return k}
 const si=SAN_SI.find(([,re])=>re.test(n)),no=SAN_NO.test(n);return no?(si?'':'no'):si?si[0]:''}
const sanCat=c=>c===DET_CAT||/salute|farmac|medic|sanitar|integrator/i.test(c||'');
const sanDi=t=>t.san&&Object.hasOwn(SAN,t.san)?t.san:sanProposta((t.note||'')+' '+(t.sub||''));
// le visite di Salute hanno già la loro scelta («Detraibile nel 730»): lì comanda la visita
const sanBloc=t=>String(t.id).startsWith('w-')&&!!items.get(String(t.id).slice(2))?.det||items.get(items.get(String(t.id).slice(2))?.src)?.leaf==='clinica';
// cambiando il tipo vale la nuova scelta, non una spunta messa prima
function sanReset(id){const k=(String(id).startsWith('w-')?'m:'+String(id).slice(2):'f:'+id),a=C('det730ex',[])||[],b=C('det730in',[])||[];
 if(!a.includes(k)&&!b.includes(k))return;cfg={...cfg,det730ex:a.filter(x=>x!==k),det730in:b.filter(x=>x!==k)};putCfg()}
Object.assign(window.WHOLE,{san:SAN,sanP:sanProposta,sanCat,sanDi,sanBloc,sanReset});
// interessi pagati nell'anno y con le rate già scadute (piano alla francese), più l'istruttoria nell'anno di inizio e i costi di un'estinzione anticipata
function interessiAnno(x,y,da=today()){const p=pianoDebito(x,da);const in_=d=>d<=da&&d.slice(0,4)===y;
 // chi rimborsa in anticipo paga anche interessi maturati e penale: contano pure loro
 let s=debAnt(x).filter(e=>in_(e.data)).reduce((t,e)=>t+num(e.int)+num(e.pen),0);
 for(const r of p?.rows||[])if(in_(r.d))s+=r.int;
 if(p&&in_(x.ini))s+=p.istr;return cent(s)}
function det730(y){const ex=detEx(),inc=detIn(),rows=[],S=kbS(),scelti=new Set((S?.tx||[]).filter(t=>t.san&&String(t.id).startsWith('wm-')).map(t=>String(t.id).slice(3)));
 for(const x of of('movimenti')){if(x.tipo==='Entrata'||!x.det||!(x.data||'').startsWith(y)||scelti.has(x.id))continue;const so=x.src&&items.get(x.src);
  rows.push({key:'m:'+x.id,data:x.data,desc:x.desc||x.cat||'',imp:num(x.imp),kind:x.det==='Spesa sanitaria'?'san':'alt',cash:/contanti/i.test(x.pagam||''),orig:so?.leaf==='clinica'?'Visite ed esami':'Movimenti'})}
 const cash=new Set((S?.acc||[]).filter(a=>a.type==='contanti').map(a=>a.id));
 for(const t of S?.tx||[]){const id=String(t.id);if(t.type!=='out'||!(t.cat===DET_CAT||(t.san&&sanCat(t.cat)))||!(t.date||'').startsWith(y))continue;
  if(id.startsWith('w-')&&(!t.san||sanBloc(t)))continue;            // copia di una spesa di WHOLE: contata sopra se detraibile, qui solo se il tipo è scelto in Finanza
  if(!t.san&&id.startsWith('wm-')&&items.get(id.slice(3))?.det)continue;     // importata dalla versione precedente e già segnata
  const k=sanDi(t),amt=+t.amt||0;                                  // farmaci e dispositivi medici restano detraibili anche in contanti
  rows.push({key:(id.startsWith('w-')?'m:'+id.slice(2):'f:'+id),tx:id,san:k,data:t.date,desc:t.note||t.sub||t.cat,imp:k==='mix'?Math.min(amt,+t.sanq||0):amt,spesa:amt,kind:'san',cash:cash.has(t.acc)&&(!k||k==='altro'),orig:'Finanza'})}
 for(const x of of('debiti')){if(!x.primaCasa)continue;const I=interessiAnno(x,y);if(I>0)rows.push({key:'d:'+x.id,data:y+'-12-31',desc:'Interessi mutuo '+(x.nome||''),imp:Math.min(I,MUTUO_MAX),tot:I,kind:'mutuo',orig:'Debiti e mutui'})}
 for(const r of rows)r.on=!ex.has(r.key)&&(r.san!=='no'||inc.has(r.key));
 rows.sort((a,b)=>a.data.localeCompare(b.data));
 const sum=k=>Math.round(rows.filter(r=>r.on&&r.kind===k).reduce((s,r)=>s+r.imp,0)*100)/100;
 const San=sum('san'),A=sum('alt'),M=Math.min(MUTUO_MAX,sum('mutuo'));
 return{rows,S:San,A,M,det:Math.round((Math.max(0,San-FRANCH)+A+M)*19)/100,cash:rows.filter(r=>r.on&&r.kind==='san'&&r.cash),dub:rows.filter(r=>r.on&&r.san===''),noDet:cent(rows.reduce((s,r)=>s+(r.san==='no'&&!r.on?r.spesa:r.san==='mix'?r.spesa-r.imp:0),0))}}
// compatibilità con il riepilogo di Cash flow della versione precedente
function d730(y){const d=det730(y);return{...d,san:d.rows.filter(r=>r.on&&r.kind==='san'),alt:d.rows.filter(r=>r.on&&r.kind==='alt')}}
function det730Text(y){const d=det730(y),on=d.rows.filter(r=>r.on),li=k=>on.filter(r=>r.kind===k).map(r=>`- ${fdate(r.data)} ${r.desc}: ${eur2.format(r.imp)}${r.san==='mix'?` (parte di ${eur2.format(r.spesa)})`:''}${r.cash?' (contanti)':''}${r.san===''?' (tipo da controllare)':''}`);
 return[`Spese detraibili ${y} (stima)`,'',`Sanitarie: ${eur2.format(d.S)} (franchigia ${eur2.format(FRANCH)})`,...li('san'),
  ...(d.A?['',`Altre al 19%: ${eur2.format(d.A)}`,...li('alt')]:[]),...(d.M?['',`Interessi mutuo abitazione principale: ${eur2.format(d.M)}`,...li('mutuo')]:[]),
  '',`Detrazione stimata (19%): ${eur2.format(d.det)}`].join('\n')}
let detY=null,detOpen=false;
function det730Box(){const ys=[String(+yr()-1),yr()],D=ys.map(det730);
 const info='<p class="mutd" style="margin:6px 0 0">Detraibili al 19% oltre i primi 129,11 €: farmaci con scontrino intestato (codice fiscale), visite specialistiche, esami e analisi, ticket, dentista, fisioterapia con prescrizione, psicologo, occhiali e lenti, dispositivi medici con marchio CE; anche per i familiari a carico. Non lo sono integratori (nemmeno con la ricetta), parafarmaci, cosmetici e palestra: lo scontrino della farmacia indica per ogni prodotto se è un farmaco o un dispositivo medico. Visite e prestazioni private vanno pagate in modo tracciabile; farmaci, dispositivi medici e prestazioni del servizio sanitario nazionale anche in contanti.</p>';
 if(!D.some(d=>d.rows.length))return`<div class="box"><h3>Detrazioni 730</h3><p class="mutd" style="margin:0">Qui si sommano da sole le spese mediche: il costo delle visite in Salute → Visite ed esami e le uscite in categoria «Salute» della Finanza (farmacia, ticket, dentista…). Con un mutuo per la casa in cui vivi, spunta «abitazione principale» nel debito: si aggiungono gli interessi.</p>${info}</div>`;
 const y=ys.includes(detY)?detY:ys[0],d=D[ys.indexOf(y)];
 const row=(yy,x,i)=>`<div><dt>${yy}${i?' (finora)':' · nel 730 di quest’anno'}: sanitarie ${eur.format(x.S)}${x.A?' + altre '+eur.format(x.A):''}${x.M?' + interessi mutuo '+eur.format(x.M):''}</dt><dd class="pos">${eur.format(x.det)}</dd></div>`;
 const cashN=d.cash.length,dubN=d.dub.length;
 const tipo=r=>r.san===undefined?'':`<select data-san="${esc(r.tx)}" aria-label="Tipo di spesa: ${esc(r.desc)}" style="width:100%;margin:0 0 10px">${Object.entries({'':'Tipo da indicare',...SAN}).filter(([k])=>k!=='mix'||r.san==='mix').map(([k,n])=>`<option value="${k}"${k===r.san?' selected':''}>${esc(n)}</option>`).join('')}</select>`;
 return`<div class="box det730"><h3>Detrazioni 730 (19%)</h3><dl>${ys.map((yy,i)=>row(yy,D[i],i)).join('')}</dl>
  ${cashN?`<p class="warn" style="margin:6px 0 0">${cashN} ${cashN===1?'spesa sanitaria pagata':'spese sanitarie pagate'} in contanti nel ${y}: restano detraibili solo farmaci, dispositivi medici e prestazioni del servizio sanitario nazionale. Togli la spunta a quelle che non lo sono.</p>`:''}
  ${dubN?`<p class="warn" style="margin:6px 0 0">${dubN===1?'Una spesa':dubN+' spese'} del ${y} in «Salute» senza tipo: per ora ${dubN===1?'è contata':'sono contate'} come ${dubN===1?'detraibile':'detraibili'}. Indica il tipo qui sotto se dentro ci sono integratori o parafarmaci.</p>`:''}
  ${d.noDet?`<p class="mutd" style="margin:6px 0 0">Non detraibili nel ${y}, già tolti dal conto: ${eur2.format(d.noDet)}.</p>`:''}
  <details id="det730d"${detOpen?' open':''}><summary>Spese del ${y}: ${d.rows.length} · togli la spunta a quelle da non contare</summary>
  <div class="row" style="gap:8px;margin:8px 0">${ys.map(yy=>`<button type="button" class="btn sm" data-det730y="${yy}" aria-pressed="${yy===y}">${yy}</button>`).join('')}<button type="button" class="btn sm" data-det730copy="${y}">Copia il riepilogo</button></div>
  ${d.rows.length?`<ul style="list-style:none;margin:0;padding:0">${d.rows.map(r=>`<li><label style="display:flex;gap:10px;align-items:center;min-height:var(--tap)"><input type="checkbox" data-det730="${esc(r.key)}"${r.on?' checked':''}><span style="flex:1">${esc(r.desc)}<br><small class="mutd">${fdate(r.data)} · ${esc(r.orig)}${r.cash?' · contanti':''}${r.tot>r.imp?` · interessi ${eur2.format(r.tot)}, detraibili fino a 4.000 €`:''}${r.san==='mix'?` · parte detraibile di ${eur2.format(r.spesa)}`:''}</small></span><b>${eur2.format(r.imp)}</b></label>${tipo(r)}</li>`).join('')}</ul>`:'<p class="mutd">Nessuna spesa in questo anno.</p>'}
  ${info}</details></div>`}
document.addEventListener('change',e=>{const k=e.target.dataset?.det730;if(k===undefined)return;const s=detEx(),n=detIn();if(e.target.checked){s.delete(k);n.add(k)}else{s.add(k);n.delete(k)}cfg={...cfg,det730ex:[...s],det730in:[...n]};putCfg();detOpen=true;render()});
document.addEventListener('change',e=>{const id=e.target.dataset?.san;if(id===undefined)return;const v=e.target.value;sanReset(id);
 kbMut(S=>{const t=S.tx.find(t=>String(t.id)===id);if(!t)return false;if(v)t.san=v;else delete t.san;if(v!=='mix')delete t.sanq});detOpen=true;render()});
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-det730y],[data-det730copy]');if(!b)return;
 if(b.dataset.det730y){detY=b.dataset.det730y;detOpen=true;render();return}
 copy(det730Text(b.dataset.det730copy))});
document.addEventListener('toggle',e=>{if(e.target.id==='det730d')detOpen=e.target.open},true);
