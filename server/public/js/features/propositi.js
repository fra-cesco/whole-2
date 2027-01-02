// WHOLE 3.0 · js/features/propositi.js
// Buoni propositi, anno per anno. Voce {leaf:'propositi',anno:'2027',testo,area,come,…}. `come` dice da dove arriva l'andamento:
//  'una'   si segna quando è raggiunto (fatto = data)
//  'conta' si aggiunge a mano fino a n (log = {data: quantità}, così due dispositivi non si sovrascrivono)
//  'abit'  segue un'abitudine (abit = id): le volte restano nel registro dell'abitudine
//  'src:…' si legge da un'altra sezione (PRPS): qui non si copia niente
// `via` = messo da parte. Mai giudizi: si dice quanto è stato fatto e quanto manca.
const PRPS={
 libri:{n:'Libri letti',u:['libro','libri'],l:'libri',a:'persona',cfg:'goalLibri',def:12,f:y=>annoVoci(ANNO.find(s=>s.l==='libri'),y).length},
 film:{n:'Film visti',u:['film','film'],l:'film',a:'persona',cfg:'goalFilm',def:50,f:y=>annoVoci(ANNO.find(s=>s.l==='film'),y).length},
 concerti:{n:'Concerti ed eventi',u:['evento','eventi'],l:'concerti',a:'persona',f:y=>annoVoci(ANNO.find(s=>s.l==='concerti'),y).length},
 viaggi:{n:'Viaggi fatti',u:['viaggio','viaggi'],l:'viaggi',a:'persona',f:y=>of('viaggi').filter(x=>x.stato==='Fatto'&&inY(x.al||x.dal,y)).length},
 interazioni:{n:'Incontri e chiamate con le persone care',u:['contatto','contatti'],l:'interazioni',a:'persona',f:y=>of('interazioni').filter(x=>inY(x.data,y)&&x.data<=today()).length},
 esami:{n:'Esami superati',u:['esame','esami'],l:'esami',a:'carriera',f:y=>of('esami').filter(x=>x.stato==='Superato'&&inY(x.data,y)).length},
 studio:{n:'Ore di studio',u:['ora','ore'],l:'ripasso',a:'carriera',f:y=>oreNel('studio',y+'-01-01',y+'-12-31')/60},
 risparmio:{n:'Soldi risparmiati (entrate meno uscite)',eur:1,l:'fin-home',a:'finanza',f:y=>{const r=kbFlow(y);return r.i-r.o}},
 allen:{n:'Allenamenti fatti',u:['allenamento','allenamenti'],l:'allenamento',a:'salute',f:y=>of('allenamento').filter(x=>inY(x.data,y)&&x.data<=today()).length},
 km:{n:'Chilometri percorsi',u:['km','km'],l:'allenamento',a:'salute',f:y=>of('allenamento').filter(x=>inY(x.data,y)&&x.data<=today()).reduce((s,x)=>s+num(x.km),0)}};
const PRPC=[['una','Lo segno quando l’ho raggiunto'],['conta','Conto io, fino a un numero'],['abit','Con un’abitudine']];
// idee da cui partire: [testo, area, come, numero o volte a settimana]
const PRPI=[['Leggere 12 libri','persona','src:libri',12],['Allenarmi tre volte a settimana','salute','abit',3],['Mettere da parte 1.000 €','finanza','src:risparmio',1000],['Sentire più spesso le persone care','persona','src:interazioni',50],['Fare un viaggio che rimando da tempo','persona','una'],['Imparare una cosa nuova','carriera','una']];
const prpSrc=p=>PRPS[/^src:(\w+)$/.exec(p?.come||'')?.[1]]||null;
const prpAll=y=>of('propositi').filter(p=>p.anno===y).sort((a,b)=>(a.ts||0)-(b.ts||0));
const prpAbit=p=>{const h=p.come==='abit'&&items.get(p.abit);return h&&h.leaf==='abitudini'?{...h,id:p.abit}:null};
const prpNum=(p,v)=>prpSrc(p)?.eur?eur.format(v):(Math.round(v*100)/100).toLocaleString('it-IT');
const prpU=(p,n)=>{const S=prpSrc(p);return S?(S.eur?'':S.u[n===1?0:1]):p.unita||''};
// giorni dell'anno in cui l'abitudine è riuscita, dal suo inizio
function prpVolte(h,y){let n=0,d=hStart(h);const a=y+'-01-01',t=today(),z=y+'-12-31'<t?y+'-12-31':t;for(d=d<a?a:d;d<=z;d=addD(d,1))if(isDone(h,d))n++;return n}
// andamento: v = fatto, n = traguardo, p = percentuale, ok = raggiunto
function prpSt(p){const S=prpSrc(p);if(S||p.come==='conta'){const v=Math.round((S?S.f(p.anno):Object.values(p.log||{}).reduce((s,x)=>s+num(x),0))*100)/100,n=num(p.n);return{v,n,p:n>0?Math.max(0,Math.min(100,v/n*100)):0,ok:n>0&&v>=n}}
 return{ok:!!p.fatto,p:p.fatto?100:0}}
// quanto serve al mese per arrivarci, solo nell'anno in corso
function prpPasso(p,s){if(s.ok)return'';const t=today();if(p.anno>yr())return'Si parte il 1° gennaio.';const r=s.n-s.v;if(p.anno<yr())return'';const z=p.entro||p.anno+'-12-31',m=Math.round(daysBetween(t,z)/30.4),q=r/m;
 const man=`${r===1&&!prpSrc(p)?.eur?'Manca':'Mancano'} ${prpNum(p,r)}`;return m<2||q<1?man+'.':`${man}: circa ${prpNum(p,Math.ceil(q))} al mese.`}
// per agenda(): solo le date non ancora passate, così un proposito non risulta mai «in ritardo»
const prpDue=p=>p.entro&&p.entro>=today()&&!p.via&&!prpSt(p).ok?[[p.entro,'Proposito: '+p.testo]]:[];
L.propositi={n:'Buoni propositi',noq:true,due:prpDue,f:[['anno','Anno','t'],['testo','Proposito','t'],['area','Area','t'],['come','Come lo seguo','t'],['fatti','Fatto finora','n'],['n','Traguardo','n'],['unita','Unità','t'],['entro','Entro il','d'],['perche','Perché','t'],['stato','Stato','t']],
 csv:p=>{const S=prpSrc(p),s=prpSt(p),h=prpAbit(p);return{...p,area:A.find(a=>a.k===p.area)?.n||'',come:S?S.n:h?'Abitudine: '+h.nome:(PRPC.find(c=>c[0]===p.come)||[])[1],fatti:h?prpVolte(h,p.anno):has(s.v)?s.v:'',unita:h?'volte':S?.eur?'€':prpU(p,2),stato:s.ok?'Raggiunto':p.via?'Messo da parte':'In corso'}}};
const prpDi=id=>of('propositi').find(p=>p.abit===id&&p.come==='abit'&&p.anno===yr()&&!p.via);

// ===== obiettivi di Cultura: se c'è un proposito su libri o film, il numero è uno solo
const goalCult=l=>{const S=PRPS[l];if(!S?.cfg)return 0;const p=prpAll(yr()).find(x=>x.come==='src:'+l&&!x.via);return p?num(p.n):num(C(S.cfg,S.def))};
function goalSet(k,v){const l=Object.keys(PRPS).find(x=>PRPS[x].cfg===k),p=l&&num(v)>0&&prpAll(yr()).find(x=>x.come==='src:'+l&&!x.via);if(!p)return;const{id,...o}=p;put(id,{...o,n:num(v)},1)}

// ===== anno mostrato: quello in corso; a dicembre si può già preparare il prossimo
const prpY=()=>state.prY||yr();
const prpYears=()=>[...new Set([...of('propositi').map(p=>p.anno).filter(Boolean),yr(),...(today().slice(5,7)==='12'?[String(+yr()+1)]:[])])].sort().reverse();
const prpCol=p=>A.find(a=>a.k===p.area)?.c||'var(--mut)';
const prpBar=(s,l)=>`<div class="prog" role="progressbar" aria-label="${esc(l)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(s.p)}"><span style="width:${s.p.toFixed(1)}%"></span></div>`;
function prpCard(p){const s=prpSt(p),S=prpSrc(p),h=prpAbit(p),y=p.anno,t=today(),id=esc(p.id),ora=y===yr(),pas=y<yr(),a=A.find(x=>x.k===p.area),ed=!p.via&&y<=yr();let b='';
 if(s.n!==undefined)b=`<p class="pp-n"><b>${prpNum(p,s.v)}</b> di ${prpNum(p,s.n)} ${esc(prpU(p,s.n))}</p>${prpBar(s,p.testo)}${prpPasso(p,s)?`<p class="mutd">${prpPasso(p,s)}</p>`:''}`
  +(p.come==='conta'&&ed?`<form class="pp-ad" data-ppa="${id}" autocomplete="off"><input type="text" inputmode="decimal" id="pp-a-${id}" value="1" aria-label="${esc('Quanto aggiungere a '+p.testo)}"><button class="btn ghost sm" type="submit">Aggiungi</button></form>`:'');
 else if(p.come==='abit'){if(!h)b='<p class="mutd">L’abitudine collegata non c’è più. Con «Modifica» puoi sceglierne un’altra.</p>';
  else{const n=prpVolte(h,y),st=ora?streaks(h):null,og=ora&&!p.via&&habOggi(h,t);b=`<p class="pp-n"><b>${n}</b> ${n===1?'volta':'volte'} nel ${y}</p><p class="mutd">${og?'':esc(h.nome)+' · '}${esc(freqTxt(h))}${st?.cur?' · serie in corso: '+st.cur+' '+st.u:''}</p>${og?`<ul class="htoday">${habRiga(h,t)}</ul>`:''}`}}
 const mano=s.n===undefined&&ed;
 return`<article class="pp${s.ok?' ok':''}" data-tk="${esc(p.id)}" style="--c:${prpCol(p)}"><header><h3>${esc(p.testo)}</h3>${s.ok?'<span class="pp-ok">Raggiunto</span>':''}</header>
 ${a||p.entro?`<p class="mutd">${[a&&esc(a.n),p.entro&&'entro il '+fdate(p.entro),p.fatto&&'raggiunto il '+fdate(p.fatto)].filter(Boolean).join(' · ')}</p>`:p.fatto?`<p class="mutd">Raggiunto il ${fdate(p.fatto)}</p>`:''}${p.perche?`<p class="pp-w">${esc(p.perche)}</p>`:''}${b}
 <div class="fa">${mano?`<button type="button" class="do" data-ppf="${id}">${s.ok?'Non ancora raggiunto':'Segna raggiunto'}</button>`:''}${S&&!p.via?`<button type="button" data-ppg="${esc(S.l)}">Apri ${esc(L[S.l]?.custom?'Finanza':L[S.l].n)}</button>`:h?'<button type="button" data-ppg="">Apri Abitudini</button>':''}${pas&&!prpAll(yr()).some(x=>x.da===p.id)?`<button type="button" data-ppr="${id}">Riprendi nel ${yr()}</button>`:''}<button type="button" data-ppe="${id}">Modifica</button></div></article>`}
function prpView(){const y=prpY(),P=prpAll(y),V=P.filter(p=>!p.via),via=P.filter(p=>p.via),ok=V.filter(p=>prpSt(p).ok),su=V.filter(p=>!prpSt(p).ok),Y=prpYears(),pas=y<yr();
 const gg=daysBetween(today(),y+'-12-31');
 $('pp-kpis').innerHTML=[[su.length,pas?'Non conclusi':y>yr()?'In programma':'In corso'],[ok.length,ok.length===1?'Raggiunto':'Raggiunti'],...(y===yr()?[[gg,gg===1?'Giorno alla fine dell’anno':'Giorni alla fine dell’anno']]:[])].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('');
 $('pp-y').innerHTML=Y.length>1?Y.map(v=>`<button type="button" data-ppy="${v}" aria-pressed="${v===y}">${v}</button>`).join(''):'';
 const grp=(t,l)=>l.length?`${t?`<h3 class="fh">${t} <span>${l.length}</span></h3>`:''}<div class="pp-g">${l.map(prpCard).join('')}</div>`:'';
 const idee=pas||V.length>2?[]:PRPI.map((r,i)=>[r,i]).filter(([r])=>!P.some(p=>p.testo===r[0]||r[2].startsWith('src:')&&p.come===r[2]));
 $('pp-list').innerHTML=(P.length?'':`<div class="empty">${pas?`Nessun proposito nel ${y}.`:`Che cosa vuoi portare con te nel ${y}? Ne bastano due o tre: scrivili con parole tue, oppure parti da un’idea.`}</div>`)
  +grp('',su)+grp('Raggiunti',ok)+(idee.length?`<h3 class="fh">Idee da cui partire</h3><div class="chips">${idee.map(([r,i])=>`<button type="button" data-ppi="${i}">${esc(r[0])}</button>`).join('')}</div>`:'')
  +(via.length?`<details class="pp-via"${state.prVia?' open':''}><summary class="fh">Messi da parte <span>${via.length}</span></summary><div class="pp-g">${via.map(prpCard).join('')}</div></details>`:'')
  +(of('propositi').length?'<div class="tools ag-csv"><button type="button" class="btn ghost sm" id="pp-csv">Esporta CSV</button></div>':'');
 $('pp-new').hidden=pas}

// ===== Hub: riquadro sempre presente; a fine dicembre e a gennaio l'invito in alto, finché non c'è un proposito
function prpInvY(){const t=today(),y=t.slice(5)>='12-26'?String(+yr()+1):t.slice(5,7)==='01'?yr():'';return y&&!prpAll(y).length&&C('prpNo','')!==y?y:''}
function prpHub(){const y=yr(),V=prpAll(y).filter(p=>!p.via),su=V.filter(p=>!prpSt(p).ok),n=V.length-su.length,iy=prpInvY();
 $('pp-h-t').textContent='Buoni propositi '+y;
 $('pp-h').innerHTML=su.slice(0,5).map(p=>{const s=prpSt(p),h=prpAbit(p);return`<li style="--c:${prpCol(p)}"><p><b>${esc(p.testo)}</b><span class="mutd">${s.n!==undefined?`${prpNum(p,s.v)} di ${prpNum(p,s.n)} ${esc(prpU(p,s.n))}`:h?quanti(prpVolte(h,y),'volta','volte'):p.entro?'entro il '+fshort(p.entro):'in corso'}</span></p>${s.n!==undefined?prpBar(s,p.testo):''}</li>`}).join('')
  +(su.length>5?`<li class="mutd">e altri ${su.length-5}</li>`:'')+(n?`<li class="mutd">${n===1?'1 già raggiunto':n+' già raggiunti'}</li>`:'')||`<li class="mutd">Ancora nessuno. Puoi cominciare in qualsiasi momento dell’anno.</li>`;
 $('pp-h-a').textContent=V.length?'Tutti i propositi →':'Aggiungi un proposito →';
 // in alto c'è sempre un accesso: l'invito grande finché l'anno è vuoto, poi una riga che apre la sezione
 const lk=!iy||V.length?`<a class="pp-lk" href="#propositi"><span><b>Buoni propositi ${y}</b><span class="mutd">${V.length?(n?`Raggiunti: ${n} di ${V.length}`:quanti(V.length,'proposito in corso','propositi in corso')):'Ancora nessuno: aggiungi il primo'}</span></span><span aria-hidden="true">→</span></a>`:'';
 $('pp-inv').hidden=false;$('pp-inv').innerHTML=`<div class="wrap">${lk}${iy?`<div class="pp-inv"><div><h2>Buoni propositi per il ${iy}</h2><p>Scegli poche cose che contano. WHOLE ti mostra come vanno, usando anche quello che già registri.</p></div><div class="row"><button type="button" class="btn" data-ppv="${iy}">Scegli i propositi</button><button type="button" class="btn ghost" data-ppn="${iy}">Non ora</button></div></div>`:''}</div>`}

// ===== finestra
let PRP={id:'',y:''};
function prpForm(id,pre={}){const p=items.get(id)||pre,S=prpSrc(p),H=habits().filter(h=>!h.arch||h.id===p.abit),come=p.come||'una';PRP={id,y:items.get(id)?.anno||prpY()};
 let d=$('ppd');if(!d){d=document.createElement('dialog');d.id='ppd';d.className='syd';d.setAttribute('aria-labelledby','ppd-t');document.body.appendChild(d)}
 const op=(v,l,on)=>`<option value="${esc(v)}"${on?' selected':''}>${esc(l)}</option>`,src=Object.entries(PRPS).filter(([,s])=>leafArea(s.l)),n=has(p.n)?String(p.n).replace('.',','):'';
 d.innerHTML=`<form autocomplete="off" novalidate><h2 id="ppd-t">${id?'Modifica proposito':'Nuovo proposito per il '+PRP.y}</h2>
 <label for="pp-t">Che cosa vuoi fare<input id="pp-t" type="text" maxlength="120" placeholder="es. Leggere di più" value="${esc(p.testo||'')}"></label>
 <label for="pp-c">Come vuoi seguirlo<select id="pp-c">${PRPC.map(([v,l])=>op(v,l,v===come)).join('')}<optgroup label="Si aggiorna da solo con i dati di WHOLE">${src.map(([k,s])=>op('src:'+k,s.n,come==='src:'+k)).join('')}</optgroup></select></label>
 <div class="two" data-ppx="n"><label for="pp-q"><span id="pp-ql"></span><input id="pp-q" type="text" inputmode="decimal" value="${esc(n)}"></label><label for="pp-u" id="pp-uw">Di che cosa<input id="pp-u" type="text" maxlength="30" placeholder="es. quadri, lettere" value="${esc(p.unita||'')}"></label></div>
 <div class="acol" data-ppx="abit"><label for="pp-h-s">Quale abitudine<select id="pp-h-s">${op('','Creane una nuova',!p.abit)}${H.map(h=>op(h.id,h.nome,h.id===p.abit)).join('')}</select></label><label for="pp-v" id="pp-vw">Quante volte<select id="pp-v">${op('7','Ogni giorno',false)}${[1,2,3,4,5,6].map(k=>op(k,quanti(k,'volta','volte')+' a settimana',k===(p.volte||3))).join('')}</select></label></div>
 <label for="pp-ar">Area<select id="pp-ar">${op('','Nessuna',!p.area)}${A.map(a=>op(a.k,a.n,a.k===p.area)).join('')}</select></label>
 <label for="pp-e">Entro quando, se vuoi una data<input id="pp-e" type="date" min="${PRP.y}-01-01" max="${PRP.y}-12-31" value="${esc(p.entro||'')}"></label>
 <label for="pp-w">Perché conta per te, facoltativo<textarea id="pp-w" rows="2" maxlength="300">${esc(p.perche||'')}</textarea></label>
 <p id="pp-m" role="status"></p><div class="row"><button class="btn" type="submit">${id?'Salva':'Aggiungi'}</button><button type="button" class="btn ghost" data-ppz="no">Annulla</button></div>
 ${id?`<div class="row"><button type="button" class="btn ghost sm" data-ppz="via">${p.via?'Riprendi':'Metti da parte'}</button><button type="button" class="btn ghost sm" data-ppz="del">Elimina</button></div>`:''}${PRIVN}</form>`;
 prpFx();if(!d.open)d.showModal();d.scrollTop=0;if(!id)$('pp-t').focus()}
function prpFx(){const c=$('pp-c').value,S=prpSrc({come:c});document.querySelector('#ppd [data-ppx=n]').hidden=!S&&c!=='conta';document.querySelector('#ppd [data-ppx=abit]').hidden=c!=='abit';$('pp-uw').hidden=!!S;$('pp-vw').hidden=!!$('pp-h-s').value;
 $('pp-ql').textContent=S?.eur?'Quanto (€)':S?`Quanti ${S.u[1]}`.replace('Quanti ore','Quante ore'):'Fino a quanto'}
function prpSave(){const old=items.get(PRP.id),id=old?PRP.id:uid(),testo=$('pp-t').value.trim(),come=$('pp-c').value,S=prpSrc({come}),n=calcV($('pp-q').value),entro=$('pp-e').value,y=PRP.y;
 const no=(m,k)=>{$('pp-m').textContent=m;$(k).focus()};
 if(!testo)return no('Scrivi che cosa vuoi fare.','pp-t');if((S||come==='conta')&&!(n>0))return no('Scrivi un numero maggiore di zero.','pp-q');
 if(S&&prpAll(y).some(p=>p.id!==id&&p.come===come&&!p.via))return no('C’è già un proposito che segue questo dato nel '+y+'.','pp-c');
 if(entro&&!inY(entro,y))return no('Scegli una data nel '+y+'.','pp-e');
 const o={leaf:'propositi',anno:y,testo,come,ts:old?.ts||Date.now()};for(const k of['via','da'])if(old?.[k])o[k]=old[k];
 if($('pp-ar').value)o.area=$('pp-ar').value;else if(S)o.area=S.a;if(entro)o.entro=entro;const w=$('pp-w').value.trim();if(w)o.perche=w;
 if(S||come==='conta')o.n=n;if(come==='conta'){o.log=old?.log||{};const u=$('pp-u').value.trim();if(u)o.unita=u}
 if(come==='una'||come==='abit')if(old?.fatto)o.fatto=old.fatto;
 if(come==='abit'){o.abit=$('pp-h-s').value;if(!o.abit){const v=+$('pp-v').value;o.abit=uid();put(o.abit,{leaf:'abitudini',nome:testo,area:'',freq:v===7?'giorno':'sett',volte:v===7?3:v,qta:1,log:{},ts:Date.now()},1)}}
 // libri e film: lo stesso numero è l'obiettivo di Cultura
 if(S?.cfg&&y===yr()&&!o.via){cfg={...cfg,[S.cfg]:n};putCfg()}
 $('ppd').close();put(id,o);toast(old?'Proposito aggiornato':come==='abit'&&!$('pp-h-s').value?'Proposito aggiunto, con la sua abitudine':'Proposito aggiunto',false)}
// dall'anno prima: stesso proposito, andamento da zero
function prpRipr(id){const{fatto,log,via,entro,...o}=items.get(id),y=yr(),k=`pr-${y}-${id}`;if(items.has(k)||prpSrc(o)&&prpAll(y).some(p=>p.come===o.come&&!p.via))return toast('Nel '+y+' c’è già un proposito uguale',false);
 put(k,{...o,anno:y,da:id,...(o.come==='conta'?{log:{}}:{}),ts:Date.now()},1);const S=prpSrc(o);if(S?.cfg){cfg={...cfg,[S.cfg]:num(o.n)};putCfg()}state.prY='';render();scrollTo(0,0);toast('Ripreso nel '+y,false)}

document.addEventListener('click',async e=>{const b=e.target.closest?.('button');if(!b||!ready)return;const{ppy,ppe,ppi,ppf,ppg,ppr,ppv,ppn,ppz}=b.dataset;
 if(b.id==='pp-new')prpForm('');
 else if(b.id==='pp-csv'){if(await dlFile('whole-buoni-propositi-'+today()+'.csv',csvLeaf('propositi'),'text/csv'))toast('CSV salvato',false)}
 else if(ppy){state.prY=ppy;prpView();$('pp-y').querySelector(`[data-ppy="${ppy}"]`)?.focus()}
 else if(ppe)prpForm(ppe);
 else if(ppi){const[testo,area,come,n]=PRPI[ppi];prpForm('',{testo,area,come,...(come==='abit'?{volte:n}:{n})})}
 else if(ppf){const o=items.get(ppf),{fatto,...r}=o;last={id:ppf,obj:o};put(ppf,fatto?r:{...r,fatto:o.anno===yr()?today():o.anno+'-12-31'});toast(fatto?'Di nuovo in corso':'Proposito raggiunto',true)}
 else if(ppg!==undefined){if(ppg)go(ppg);else location.hash='abitudini'}
 else if(ppr)prpRipr(ppr);
 else if(ppv){state.prGo=ppv;location.hash='propositi'}
 else if(ppn){cfg={...cfg,prpNo:ppn};putCfg();prpHub()}
 else if(ppz){const id=PRP.id,o=items.get(id);$('ppd').close();if(ppz==='no'||!o)return;last={id,obj:o};if(ppz==='del'){del(id);toast(o.come==='abit'?'Proposito eliminato: l’abitudine resta':'Proposito eliminato',true)}
  else{const{via,...r}=o;put(id,via?r:{...r,via:true});toast(via?'Proposito ripreso':'Messo da parte: lo ritrovi in fondo',true)}}});
document.addEventListener('change',e=>{if(e.target.id==='pp-c'||e.target.id==='pp-h-s')prpFx();if(e.target.id==='pp-c'&&!$('pp-ar').value)$('pp-ar').value=prpSrc({come:e.target.value})?.a||''});
document.addEventListener('submit',e=>{if(e.target.closest('#ppd')){e.preventDefault();if(ready)prpSave();return}
 const id=e.target.dataset?.ppa;if(!id)return;e.preventDefault();const o=items.get(id),v=calcV($('pp-a-'+id).value);if(!ready||!o||!v)return;const d=o.anno===yr()?today():o.anno+'-12-31',s=prpSt(o);
 if(s.v+v<0)return toast('Il totale non può scendere sotto zero',false);const log={...(o.log||{})},x=Math.round((num(log[d])+v)*100)/100;if(x)log[d]=x;else delete log[d];
 last={id,obj:o};const n={...o,log};put(id,n);toast(!s.ok&&prpSt(n).ok?'Proposito raggiunto':'Aggiornato',true);$('pp-a-'+id)?.focus({preventScroll:true})});
$('v-pr').addEventListener('toggle',e=>{if(e.target.matches('.pp-via'))state.prVia=e.target.open},true);
