// WHOLE 3.0 · js/features/turni.js
// Lavoro: calendario dei turni, rotazioni, ferie e ponti. I calcoli stanno in js/domain/turni.js.
const turNomi=()=>[...turTipi().map(x=>x.nome),RIPOSO];
Object.assign(L,{
 'turni':{any:1,n:'Turni',sort:'data',show:['data','tipo','str','note'],f:[['data','Data','d'],['tipo','Turno','s',turNomi],['dalle','Dalle (vuoto = orario del turno)','h'],['alle','Alle','h'],['pausa','Pausa in minuti (vuoto = quella del turno)','n'],['str','Ore di straordinario','n'],['note','Note (cambio con un collega, reperibilità…)','t']],
  cols:[['Orario',x=>{const o=turOrari(x);return o.dalle?esc(o.dalle+'–'+o.alle):''}],['Ore',x=>turRiposo(x.tipo)?'':n1(turOre(x))]]},
 'turni-ciclo':{n:'Rotazioni',sort:'dal',show:['nome','dal','al','seq'],f:[['nome','Nome (es. 2-2-2-2)','t'],['dal','Primo giorno della sequenza (vuoto = oggi)','d'],['al','Fino al (vuoto = sempre)','d'],['seq','Sequenza dei turni, un giorno dopo l’altro, separati da virgola','t'],['fest','Lavoro anche nei giorni festivi','c'],['note','Note','t']],
  cols:[['Giorni del giro',x=>{const S=turSeq(x.seq),no=[...new Set(S.filter(s=>!turTipo(s)))];return S.length+(no.length?`<br><span class="warn">Turni non trovati: ${esc(no.join(', '))}</span>`:'')}],['Oggi',x=>{const r=rotDi(today());return r?.id===x.id?esc(turTipo(r.S[daysBetween(r.dal,today())%r.S.length])?.nome||''):''}]]},
 'turni-tipi':{n:'Tipi di turno',show:['nome','sigla','dalle','alle'],f:[['nome','Nome (es. Mattina)','t'],['sigla','Sigla (es. M)','t'],['dalle','Dalle','h'],['alle','Alle','h'],['pausa','Pausa non pagata (minuti)','n']],
  cols:[['Ore',x=>n1(turOre({tipo:x.nome}))]]}
});
HOOK['turni-ciclo']=o=>{if(!o.dal)o.dal=today();if(o.al&&o.al<o.dal)delete o.al};
HOOK['turni-tipi']=o=>{o.nome=String(o.nome||o.sigla||'Turno').replace(/,/g,' ').trim();if(turKey(o.nome)===turKey(RIPOSO))o.nome='Riposo di turno';o.sigla=String(o.sigla||o.nome[0]).replace(/,/g,'').trim().slice(0,3)};
// se cambia il nome di un turno, lo seguono i giorni registrati e le rotazioni
POST['turni-tipi']=(id,o,old)=>{if(!old||(old.nome===o.nome&&old.sigla===o.sigla))return;const k=[old.nome,old.sigla].map(turKey);
 for(const{id:i,...x}of of('turni'))if(turKey(x.tipo)===k[0])put(i,{...x,tipo:o.nome},1);
 for(const{id:i,...x}of of('turni-ciclo')){const S=turSeq(x.seq);if(S.some(s=>k.includes(turKey(s))))put(i,{...x,seq:S.map(s=>k.includes(turKey(s))?o.nome:s).join(', ')},1)}
 render()};

const meseNome=m=>pd(m+'-01').toLocaleDateString('it-IT',{month:'long',year:'numeric'});
const gLungo=d=>pd(d).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'});
const gg=n=>n+(n===1?' giorno':' giorni');
const perTxt=(a,b)=>a===b?fshort(a):a.slice(0,7)===b.slice(0,7)?+a.slice(8)+'–'+fshort(b):fshort(a)+' – '+fshort(b);
const SETT=['L','M','M','G','V','S','D'];
const vuoti=m=>(pd(m+'-01').getDay()+6)%7;
const giorniMese=m=>{const o=[];for(let d=m+'-01';d.startsWith(m);d=addD(d,1))o.push(d);return o};

// ===== calendario dei turni
function turCal(){const m=state.tuM||(state.tuM=mo()),t=today(),sel=state.tuD||'';
 return`<div class="tuh"><button type="button" class="btn ghost sm" data-tum="-1" aria-label="Mese precedente">‹</button><h3 aria-live="polite">${esc(meseNome(m))}</h3><button type="button" class="btn ghost sm" data-tum="1" aria-label="Mese successivo">›</button>${m===mo()?'':'<button type="button" class="btn ghost sm" data-tum="0">Oggi</button>'}</div>
 <div class="tug"><div class="tuw" aria-hidden="true">${SETT.map(s=>`<span>${s}</span>`).join('')}</div><div class="tud">${giorniMese(m).map((d,i)=>{const I=giornoInfo(d),T=I.filter(v=>v.k==='turno'),f=I.find(v=>v.k==='festivo'),a=giornoLav(d).lav&&I.find(v=>v.k==='assenza');
  const lab=gLungo(d)+(I.length?': '+I.map(v=>v.t+(v.dalle?' '+v.dalle+'–'+v.alle:'')).join(', '):'');const reg=turIdx().reg.has(d);
  return`<button type="button" data-tud="${d}" aria-pressed="${d===sel}" aria-label="${esc(lab)}"${i?'':` style="grid-column:${vuoti(m)+1}"`} class="${f||pd(d).getDay()===0?'rosso ':''}${d===t?'oggi':''}"><b>${+d.slice(8)}</b>${a?`<i class="as">${esc((a.t||'F').slice(0,2))}</i>`:T.length?`<i>${esc(T.map(v=>turTipo(v.t)?.sigla||v.t.slice(0,2)).join('+'))}${reg?'<sup>•</sup>':''}</i>`:I.some(v=>v.k==='riposo')?`<i class="rp">–${reg?'<sup>•</sup>':''}</i>`:''}</button>`}).join('')}</div></div>
 <p class="mutd tul">In rosso domeniche e festivi. Le lettere sono le sigle dei turni, – è riposo, Fe sono le ferie, • un giorno segnato a mano.</p>${sel?turGiorno(sel):'<p class="mutd">Tocca un giorno per cambiare il turno o segnare le ferie.</p>'}`}
function turGiorno(d){const I=giornoInfo(d),R=turIdx().reg.get(d)||[],cur=R.length===1?turKey(R[0].tipo):'';
 return`<div class="tue"><h4>${esc(gLungo(d))}</h4><p>${I.length?I.map(v=>esc(v.t+(v.dalle?' '+v.dalle+'–'+v.alle:''))).join(' · '):giornoLav(d).lav?'Giorno di lavoro':'Giorno libero'}</p>
 ${R.length>1?`<p class="mutd">Ci sono ${R.length} turni in questo giorno: modificali dall’elenco qui sotto.</p>`:`<div class="row" role="group" aria-label="Turno del giorno">${turNomi().map(n=>`<button type="button" class="btn sm ghost" data-tus="${esc(n)}" aria-pressed="${turKey(n)===cur}">${esc(n)}</button>`).join('')}</div>`}
 <div class="row">${R.length===1?`<button type="button" class="btn sm ghost" data-e="${esc(R[0].id)}">Orari, straordinari e note</button><button type="button" class="btn sm ghost" data-tux="${esc(R[0].id)}">${rotDi(d)?'Torna alla rotazione':'Togli il turno'}</button>`:''}${giornoLav(d).lav&&!assenzaDi(d)?'<button type="button" class="btn sm ghost" data-tuf="1">Segna ferie</button>':''}</div></div>`}
function turRiep(){const m=state.tuM||mo(),r=turMese(m),per=Object.entries(r.per).sort((a,b)=>b[1]-a[1]);let nx=null;for(let i=0;i<60&&!nx;i++){const d=addD(today(),i),v=giornoInfo(d).find(v=>v.k==='turno');if(v)nx=[i,d,v]}
 return(nx?`<div class="box"><h3>Prossimo turno</h3><p class="big">${esc(nx[2].t)}</p><p>${nx[0]===0?'Oggi':nx[0]===1?'Domani':esc(gLungo(nx[1]))}${nx[2].dalle?', '+esc(nx[2].dalle)+'–'+esc(nx[2].alle):''}</p></div>`:'')
 +(r.n?`<div class="box"><h3>Ore del mese</h3><p class="big">${n1(r.ore)} <small>ore</small></p><p class="mutd">${r.n===1?'1 giorno di lavoro':r.n+' giorni di lavoro'}, ${r.rip} ${r.rip===1?'libero':'liberi'}${r.ass?` e ${r.ass} di assenza`:''}${r.str?` · ${n1(r.str)} ore di straordinario`:''}</p></div><div class="box"><h3>Turni del mese</h3>${bars(per,v=>v)}<p class="mutd" style="margin-top:8px">${r.notti} ${r.notti===1?'notte':'notti'} · ${r.fest} fra domeniche e festivi</p></div>`:'')}
EXTRA.turni=()=>{const none=!of('turni').length&&!of('turni-ciclo').length;
 return`${none?'<div class="box" style="margin-bottom:16px"><h3>Lavori a turni?</h3><p>Imposta una volta la rotazione e il calendario si riempie da solo. Le eccezioni le segni toccando il giorno.</p><div class="row" style="margin-top:10px"><button type="button" class="btn sm" data-tugo="turni-ciclo">Imposta la rotazione</button><button type="button" class="btn sm ghost" data-tugo="turni-tipi">Orari dei turni</button></div></div>':''}<div class="box tuc" style="margin-bottom:16px" id="tu-cal">${turCal()}</div>${none?'':`<div class="sum">${turRiep()}</div>`}`};
TOOLS.turni=[['Esporta i turni dei prossimi 60 giorni (.ics)',()=>{const ev=[];for(let i=0;i<60;i++){const d=addD(today(),i);giornoInfo(d).forEach((v,n)=>{if(v.k==='turno')ev.push({id:'turno'+n,d,h:v.dalle,dur:v.dalle&&v.alle?((tmin(v.alle)-tmin(v.dalle)+1440)%1440||1440):0,t:'Turno: '+v.t})})}icsFile('turni.ics',ev)}]];

// ===== rotazioni e tipi
const ROT=[['Lun–ven','Giornata x5, Riposo x2','lun'],['2-2-2-2','Mattina x2, Pomeriggio x2, Notte x2, Riposo x2'],['6 giorni su 8','Mattina x6, Riposo x2, Pomeriggio x6, Riposo x2, Notte x6, Riposo x2'],['Settimane alterne','Mattina x5, Riposo x2, Pomeriggio x5, Riposo x2','lun']];
EXTRA['turni-ciclo']=()=>`<div class="box" style="margin-bottom:16px"><h3>Componi la rotazione</h3><p>Tocca un esempio o aggiungi i turni nell’ordine in cui li fai: la sequenza si scrive nel modulo e ricomincia da capo quando finisce.</p>
 <div class="row tub" role="group" aria-label="Esempi di rotazione">${ROT.map(([n],i)=>`<button type="button" class="btn sm ghost" data-tup="${i}">${esc(n)}</button>`).join('')}</div>
 <div class="row tub" role="group" aria-label="Aggiungi un giorno alla sequenza">${turNomi().map(n=>`<button type="button" class="btn sm ghost" data-tua="${esc(n)}">+ ${esc(n)}</button>`).join('')}<button type="button" class="btn sm ghost" data-tua="">Togli l’ultimo</button></div>
 <p class="mutd">Puoi usare le sigle e ripetere i giorni, per esempio «M x2, P x2, R x2». Se due rotazioni si sovrappongono vale quella iniziata più tardi.</p></div>`;
EXTRA['turni-tipi']=()=>of('turni-tipi').length?'':`<div class="box" style="margin-bottom:16px"><h3>Stai usando i turni di partenza</h3><p>${TIPI0.map(x=>`${esc(x.nome)} (${x.sigla}) ${x.dalle}–${x.alle}`).join(' · ')}</p><div class="row" style="margin-top:10px"><button type="button" class="btn sm" data-tu0="1">Modifica questi turni</button></div><p class="mutd" style="margin-top:8px">Se ne aggiungi uno tuo dal modulo, nell’elenco restano solo i tuoi.</p></div>`;

// ===== ferie e ponti
// giorni di lavoro ancora scoperti fra a e b, raggruppati: un gruppo per ogni voce di ferie da creare
function ferieBuchi(a,b){const G=[];let g=null;for(let d=a,i=0;d<=b&&i<400;d=addD(d,1),i++){if(assenzaDi(d)){g=null;continue}if(!giornoLav(d).lav)continue;if(!g)G.push(g={dal:d,al:d,n:0});g.al=d;g.n++}return G}
function feriePrendi(G,note){let id='';for(const g of G){id=uid();put(id,{leaf:'ferie',data:g.dal,...(g.al>g.dal?{al:g.al}:{}),tipo:'Ferie',ore:g.n*oreGiorno(),note,ts:Date.now()},1)}last=G.length===1?{id,obj:null,neu:true}:null;render();toast('Ferie aggiunte: '+gg(G.reduce((s,g)=>s+g.n,0)),G.length===1)}
const poAnno=()=>+(state.poY||(new Date().getMonth()>=10?+yr()+1:yr()));
const poNome=w=>[...new Set(w.f.map(x=>x[1]))].join(' e ')||'Fra due riposi';
let PO=[];
function poRiga(w){const i=PO.push(w)-1;return`<li><div><b>${esc(poNome(w))}</b><span>${perTxt(w.dal,w.al)}: <strong>${gg(w.tot)} di fila</strong></span><span class="mutd">Ferie: ${w.buchi.map(b=>perTxt(b.dal,b.al)).join(' e ')} (${gg(w.k)})</span></div><button type="button" class="btn sm ghost" data-pok="${i}" aria-label="Aggiungi le ferie per ${esc(poNome(w))}, ${esc(perTxt(w.dal,w.al))}">Aggiungi</button></li>`}
function poCal(y,P){const su=new Set(P.flatMap(w=>w.buchi).flatMap(b=>{const o=[];for(let d=b.dal;d<=b.al;d=addD(d,1))o.push(d);return o}));
 return`<details class="poc"${state.poC?' open':''}><summary>Calendario ${y} con festivi, ferie e giorni consigliati</summary><p class="mutd"><span class="k rosso">1</span> festivo <span class="k as">1</span> ferie o permessi <span class="k su">1</span> consigliato <span class="k no">1</span> riposo</p><div class="pom">${[...Array(12)].map((_,i)=>{const m=y+'-'+p2(i+1),F=[],A=[],S=[];
  const h=giorniMese(m).map((d,j)=>{const g=giornoLav(d),a=assenzaDi(d),n=+d.slice(8);if(g.f)F.push(n+' '+g.f);if(a&&g.lav)A.push(n);if(su.has(d))S.push(n);return`<span${j?'':` style="grid-column:${vuoti(m)+1}"`} class="${a&&g.lav?'as':su.has(d)?'su':g.f?'rosso':g.lav?'':'no'}">${n}</span>`}).join('');
  return`<div role="img" aria-label="${esc(meseNome(m)+(F.length?'. Festivi: '+F.join(', '):'')+(A.length?'. Assenze: '+A.join(', '):'')+(S.length?'. Consigliati: '+S.join(', '):''))}"><b>${esc(pd(m+'-01').toLocaleDateString('it-IT',{month:'long'}))}</b><div class="pog">${h}</div></div>`}).join('')}</div></details>`}
function pontiBox(){PO=[];const y=poAnno(),disp=ferieGiorni(y),mx=Math.max(0,Math.min(60,Math.floor(state.poMax??disp))),P=pontiPiano(y,mx),K=P.reduce((s,w)=>s+w.k,0),T=P.reduce((s,w)=>s+w.tot,0),{rossi}=pontiCerca(y,0),G=pontiGratis(y),LI=pontiLista(y);
 return`<div class="box wide po" id="po-box"><h3>Ponti: meno ferie, più giorni liberi</h3>
 <div class="poi"><label for="po-y">Anno<select id="po-y">${[+yr(),+yr()+1].map(v=>`<option${v===y?' selected':''}>${v}</option>`).join('')}</select></label><label for="po-n">Giorni di ferie da usare<input id="po-n" type="text" inputmode="decimal" autocomplete="off" value="${mx}"></label></div>
 <p class="mutd">${y===+yr()?`Te ne restano ${disp} da programmare quest’anno.`:`Ne maturi ${disp} nel ${y}, tolti quelli già programmati e senza i residui.`}${rossi?'':' La tua rotazione comprende i festivi, quindi qui trovi i periodi migliori fra un riposo e l’altro.'}</p>
 ${P.length?`<p class="pos2">Con <b>${gg(K)} di ferie</b> stai a casa <b>${gg(T)}</b>, in ${P.length===1?'un periodo':P.length+' periodi'}.</p><ul class="pol">${P.map(poRiga).join('')}</ul>${mx>K&&rossi?`<p class="mutd">Gli altri ${gg(mx-K)} usali quando vuoi: non ci sono altri festivi da agganciare.</p>`:''}`:`<p>${mx?'Con questi giorni non c’è un ponte da agganciare. Prova ad aumentarli o guarda l’altro anno.':'Scrivi quanti giorni vuoi usare per vedere il piano migliore.'}</p>`}
 ${G.length?`<p class="mutd"><b>Senza usare ferie:</b> ${G.map(r=>`${esc(poNome(r))} (${perTxt(r.a,r.b)}, ${gg(daysBetween(r.a,r.b)+1)})`).join(' · ')}</p>`:''}
 ${LI.length?`<details class="poa"${state.poA?' open':''}><summary>Tutte le possibilità del ${y} (${LI.length})</summary><ul class="pol">${LI.map(poRiga).join('')}</ul></details>`:''}${poCal(y,P)}
 ${C('patrono','')?'':'<p class="mutd">Aggiungi il santo patrono della tua città nelle «Impostazioni di Lavoro»: conta come festivo.</p>'}</div>`}
function ferieViaggi(){const V=of('viaggi').filter(x=>x.dal&&x.dal>=today()&&x.stato!=='Sogno'&&x.stato!=='Fatto').map(x=>[x,ferieBuchi(x.dal,x.al&&x.al>x.dal?x.al:x.dal)]).filter(x=>x[1].length);
 return V.length?`<div class="box"><h3>Viaggi senza ferie</h3><ul class="pol">${V.map(([x,G])=>`<li><div><b>${esc(x.nome||x.dest||'Viaggio')}</b><span class="mutd">${perTxt(x.dal,x.al&&x.al>x.dal?x.al:x.dal)}: servono ${gg(G.reduce((s,g)=>s+g.n,0))}</span></div><button type="button" class="btn sm ghost" data-pov="${esc(x.id)}" aria-label="Aggiungi le ferie per ${esc(x.nome||'il viaggio')}">Aggiungi</button></li>`).join('')}</ul></div>`:''}
EXTRA.ferie=()=>{const g=oreGiorno(),y=yr(),box=(lab,tipi,anno,res)=>{const s=ferieSaldo(tipi,anno,res);return`<div class="box"><h3>${lab}</h3><p class="big">${n1(s.mat-s.us)} <small>ore</small></p><p class="mutd">Maturate ${n1(s.mat)} (residuo ${n1(num(res))}) · usate ${n1(s.us)}${s.pr?` · programmate ${n1(s.pr)}`:''}</p><p class="mutd">A fine anno: ${n1(s.fine)} ore, ${n1(s.fine/g)} giorni</p></div>`};
 const mal=of('ferie').filter(x=>x.data&&(x.tipo==='Malattia'||x.tipo==='Permesso')).reduce((s,x)=>s+assOre(x,y),0);
 return`<div class="sum">${box('Ferie disponibili',['Ferie'],C('ferieY',160),C('ferieRes',0))}${box('ROL ed ex festività',['ROL','Ex festività'],C('rolY',104),C('rolRes',0))}<div class="box"><h3>Malattia e permessi ${y}</h3><p class="big">${n1(mal/g)} <small>giorni</small></p><p class="mutd">Ore annue, patrono e giorni di lavoro si impostano in «Impostazioni di Lavoro»</p></div>${ferieViaggi()}${pontiBox()}</div>`};

// ===== eventi
// ridisegna solo i riquadri in alto, così quello che stai scrivendo nel modulo resta; il fuoco torna sul comando usato
function turRidis(sel){const l=curLeaf();$('a-extra').innerHTML=EXTRA[l](l);if(sel)document.querySelector('#a-extra '+sel)?.focus({preventScroll:true})}
$('a-extra').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!ready)return;const D=b.dataset;
 if(D.tum!==undefined){state.tuM=D.tum==='0'?mo():addM((state.tuM||mo())+'-01',+D.tum).slice(0,7);state.tuD=D.tum==='0'?today():'';turRidis(D.tum==='0'?`[data-tud="${today()}"]`:`[data-tum="${D.tum}"]`)}
 else if(D.tud){state.tuD=state.tuD===D.tud?'':D.tud;turRidis(`[data-tud="${D.tud}"]`)}
 else if(D.tus){const d=state.tuD,R=turIdx().reg.get(d)||[];if(R.length>1)return;const{id,...o}=R[0]||{id:'tu-'+d,leaf:'turni',data:d,ts:Date.now()};if(turKey(o.tipo)!==turKey(D.tus)){delete o.dalle;delete o.alle;delete o.pausa}put(id,{...o,tipo:D.tus});document.querySelector(`#a-extra [data-tus="${CSS.escape(D.tus)}"]`)?.focus({preventScroll:true})}
 else if(D.tux){last={id:D.tux,obj:items.get(D.tux)};del(D.tux);toast('Turno del giorno tolto',true)}
 else if(D.tuf)feriePrendi([{dal:state.tuD,al:state.tuD,n:1}],'');
 else if(D.tugo)go(D.tugo);
 else if(D.tu0){TIPI0.forEach((x,i)=>put(uid(),{leaf:'turni-tipi',...x,ts:Date.now()+i},1));render();toast('Ora puoi modificarli dall’elenco',false)}
 else if(D.tup!==undefined){const[n,s,l]=ROT[+D.tup];$('f-nome').value=n;$('f-seq').value=s;$('f-dal').value=l?addD(today(),-((new Date().getDay()+6)%7)):today();toast('Esempio inserito nel modulo: controlla il primo giorno e salva',false)}
 else if(D.tua!==undefined){const q=$('f-seq'),S=turSeq(q.value);if(D.tua)S.push(D.tua);else S.pop();q.value=S.join(', ');toast(S.length?`Sequenza di ${gg(S.length)}: ${S.map(s=>turTipo(s)?.sigla||s).join(' ')}`:'Sequenza vuota',false)}
 else if(D.pok!==undefined){const w=PO[+D.pok];if(!w)return;if(state.poMax!==undefined)state.poMax=Math.max(0,state.poMax-w.k);feriePrendi(ferieBuchi(w.buchi[0].dal,w.buchi.at(-1).al),'Ponte: '+poNome(w))}
 else if(D.pov){const x=items.get(D.pov);if(x)feriePrendi(ferieBuchi(x.dal,x.al&&x.al>x.dal?x.al:x.dal),'Viaggio: '+(x.nome||x.dest||''))}});
$('a-extra').addEventListener('change',e=>{if(e.target.id==='po-y'){state.poY=e.target.value;delete state.poMax;turRidis('#po-y')}else if(e.target.id==='po-n'){if(e.target.value.trim()==='')delete state.poMax;else state.poMax=Math.max(0,Math.min(60,Math.floor(calcV(e.target.value))));turRidis('')}});
$('a-extra').addEventListener('toggle',e=>{if(e.target.matches('.poc'))state.poC=e.target.open;if(e.target.matches('.poa'))state.poA=e.target.open},true);
