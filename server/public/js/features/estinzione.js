// WHOLE 3.0 · js/features/estinzione.js
// Schede di debiti e mutui, eliminazione, rimborso anticipato totale (estinzione) o parziale.
// Il rimborso è una riga di x.anticipi: il piano (js/features/debiti.js) riparte da lì. Il pagamento è un movimento
// `mv-<id>-ant-<id del rimborso>` con src, quindi arriva in Finanza e sparisce se annulli il rimborso o elimini il debito.

// rate che servono per restituire b con rata R (null se la rata non copre gli interessi)
function nRate(b,tasso,R){const i=num(tasso)/1200;if(!(b>0))return 0;if(!(R>b*i))return null;return Math.ceil((i?-Math.log(1-b*i/R)/Math.log(1+i):b/R)-1e-6)}
const interessiRest=(b,tasso,R,n)=>{const i=num(tasso)/1200;let s=0;for(let j=0;j<n&&b>0;j++){s+=b*i;b+=b*i-R}return s};
// residuo e giorno dell'ultima rata scaduta alla data d: da lì si contano gli interessi maturati
function debAl(x,d){const p=pianoDebito(x,d);if(p)return{res:p.res,da:p.k?p.rows[p.k-1].d:x.ini};
 let da='';if(x.fine){const n=mesiTra(d,x.fine);da=addM(x.fine,-n);if(da>d)da=addM(x.fine,-n-1)}return{res:num(x.residuo),da}}
const maturati=(x,cap,d)=>{const{da}=debAl(x,d);return da&&d>da?cent(cap*num(x.tasso)/36500*daysBetween(da,d)):0};
// il debito dopo il rimborso e: {o} da salvare, oppure {err}
function conAnticipo(x,e){const{id:_,...o}=x,p=pianoDebito(x),{res}=debAl(x,e.data||today()),ult=debEventi(x).at(-1);
 if(!e.data)return{err:'Indica la data del pagamento.'};
 if(p&&e.data<x.ini)return{err:'La data è prima dell’inizio del debito.'};
 if(ult&&e.data<ult.data)return{err:`Il ${fdate(ult.data)} hai già cambiato questo debito: scegli una data uguale o successiva.`};
 if(!(res>0))return{err:'In quella data il debito è già a zero.'};
 if(e.tipo==='parz'){if(!(num(e.cap)>0))return{err:'Scrivi quanto capitale rimborsi.'};if(num(e.cap)>=res)return{err:`Il residuo è ${eur2.format(res)}: per rimborsarlo tutto scegli «Tutto il debito».`}}
 else e={...e,cap:res};
 if(p){o.anticipi=[...debAnt(x),e];o.residuo=pianoDebito(o).res;return{o,e}}
 // senza piano cambio residuo, rata e ultima rata; i valori di prima restano nella riga per poter annullare
 e={...e,prima:{rata:x.rata??'',fine:x.fine??''}};o.anticipi=[...debAnt(x),e];o.residuo=cent(res-e.cap);
 if(e.tipo==='parz'&&num(x.rata)>0){if(e.modo!=='durata')o.rata=cent(num(x.rata)*o.residuo/res);
  else{const a=nRate(res,x.tasso,num(x.rata)),b=nRate(o.residuo,x.tasso,num(x.rata));if(x.fine&&a&&b)o.fine=addM(x.fine,b-a)}}
 return{o,e}}
function senzaAnticipo(x,eid){const{id:_,...o}=x,e=debAnt(x).find(y=>y.id===eid);if(!e)return null;
 o.anticipi=debAnt(x).filter(y=>y.id!==eid);if(!o.anticipi.length)delete o.anticipi;
 if(pianoDebito(o)){o.residuo=pianoDebito(o).res;return o}
 if(e.prima){o.residuo=cent(num(o.residuo)+num(e.cap));for(const k of['rata','fine'])if(has(e.prima[k]))o[k]=e.prima[k]}
 return o}
// interessi e spese di incasso che non pagherai più, tolti penale e interessi maturati
function risparmio(x,o,e){const a=pianoDebito(x),b=pianoDebito(o);if(a&&b)return cent(a.interessi+a.inc*a.n+a.pen-b.interessi-b.inc*b.n-b.pen);
 const f=y=>{const r=num(y.residuo),R=num(y.rata),n=nRate(r,y.tasso,R);return n===null?null:interessiRest(r,y.tasso,R,n)+num(y.inc)*n},p=f(x),q=f(o);
 return p===null||q===null?null:cent(p-q-num(e.int)-num(e.pen))}
// il pagamento è già in Finanza (scritto a mano o importato dalla banca)?
const giaInFinanza=(imp,d)=>(kbS()?.tx||[]).some(t=>t.type==='out'&&!String(t.id).startsWith('w-')&&t.date&&Math.abs(t.amt-imp)<0.01&&Math.abs(daysBetween(t.date,d))<=5);
function salvaAnticipo(x,e,conto){const r=conAnticipo(x,e);if(r.err)return r;const imp=cent(num(r.e.cap)+num(r.e.int)+num(r.e.pen)),tot=e.tipo==='tot',gia=giaInFinanza(imp,e.data);
 if(!gia)put('mv-'+x.id+'-ant-'+e.id,{leaf:'movimenti',data:e.data,tipo:'Uscita',imp,conto:conto||x.conto||conti()[0],cat:pickCat('Mutuo e prestiti'),desc:(tot?'Estinzione anticipata ':'Rimborso anticipato ')+(x.nome||''),src:x.id,ant:e.id,ts:Date.now()},1);
 put(x.id,r.o);toast((tot?'Debito estinto. ':'Rimborso registrato. ')+(gia?'Il pagamento era già in Finanza, non l’ho ripetuto.':'Il pagamento è in Finanza → Movimenti.'),false);return r}
async function annullaAnticipo(id,eid){const x={...items.get(id),id},e=debAnt(x).find(y=>y.id===eid);if(!e)return;const mid='mv-'+id+'-ant-'+eid;
 if(!await ask(`Annullare ${e.tipo==='tot'?'l’estinzione':'il rimborso'} del ${fdate(e.data)}? Il piano torna com’era${items.has(mid)?' e il pagamento sparisce da Finanza → Movimenti':''}.`,{ok:e.tipo==='tot'?'Annulla estinzione':'Annulla rimborso',no:'Chiudi',danger:true}))return;
 if(items.has(mid))del(mid);put(id,senzaAnticipo(x,eid))}
async function debElimina(id){const x=items.get(id);if(!x)return;const lk=linkedOf(id),n=lk.length;
 const m=`Eliminare «${x.nome||'questo debito'}»?`+(n?` ${n===1?'Sparisce anche il pagamento registrato':`Spariscono anche i ${n} pagamenti registrati`} in Finanza → Movimenti e il saldo del conto cambia.`:'')+(debRes({...x,id})>0?' Se invece lo hai saldato, usa «Estingui»: lo storico resta.':'');
 if(!await ask(m,{ok:'Elimina',danger:true}))return;
 if(state.edit===id)state.edit=null;last={id,obj:x,extra:lk};for(const[k]of lk)del(k);del(id);toast(n?'Eliminato, anche da Finanza':'Debito eliminato',true)}

// ===== schede
function debCard(x){const p=pianoDebito(x),res=debRes(x),R=rataOra(x),A=debAnt(x),id=esc(x.id),tot=A.find(e=>e.tipo==='tot'),aperto=res>0;
 const rest=p?p.rest:nRate(res,x.tasso,R),fine=p?p.fine:x.fine,i=res*num(x.tasso)/1200,dl=[],r=(k,v)=>dl.push(`<div><dt>${k}</dt><dd>${v}</dd></div>`);
 if(aperto){if(R)r('Rata mensile',eur2.format(R+num(x.inc)));if(rest&&(p||R))r('Rate rimaste',rest);if(fine)r('Ultima rata',fdate(fine));if(i)r('Interessi nella prossima rata',eur2.format(i));if(p?.taeg!=null)r('TAEG',pctIt(p.taeg)+'%')}
 const quota=p?Math.min(100,Math.max(0,(1-res/p.P)*100)):0;
 return`<article class="debc${aperto?'':' chiuso'}" id="deb-${id}"><header><h4>${esc(x.nome||x.tipo||'Debito')}</h4>${x.tipo&&x.nome?`<span class="tag">${esc(x.tipo)}</span>`:''}</header>
 ${aperto?`<p class="debr"><b>${eur2.format(res)}</b> <span class="mutd">da restituire</span></p>`:`<p class="debr mutd">${tot?'Estinto in anticipo il '+fdate(tot.data):p?.fine?'Finito di pagare il '+fdate(p.fine):'Saldato'}</p>`}
 ${p&&aperto?`<div class="prog" aria-hidden="true"><span style="width:${quota.toFixed(1)}%"></span></div><p class="mutd">Restituito il ${pct(quota)} di ${eur.format(p.P)}</p>`:''}
 ${dl.length?`<dl>${dl.join('')}</dl>`:''}
 ${A.length?`<ul class="deba">${A.map((e,k)=>{const u=p||k===A.length-1;return`<li><span>${e.tipo==='tot'?'Estinzione':'Rimborso anticipato'} del ${fdate(e.data)}: <b>${eur2.format(num(e.cap)+num(e.int)+num(e.pen))}</b></span>${u?`<button type="button" class="btn ghost sm" data-debx="${id}" data-ev="${esc(e.id)}" aria-label="Annulla ${e.tipo==='tot'?'l’estinzione':'il rimborso'} del ${esc(fdate(e.data))}">Annulla</button>`:''}</li>`}).join('')}</ul>`:''}
 ${x.note?`<p class="mutd">${esc(x.note)}</p>`:''}${/^https:\/\//.test(x.doc||'')?`<p><a href="${esc(x.doc)}" target="_blank" rel="noopener">Apri il documento</a></p>`:''}
 <div class="row">${L.debiti.acts.map(([l,ok],k)=>ok(x)?`<button type="button" class="btn sm do" data-a="${k}" data-id="${id}">${esc(l(x))}</button>`:'').join('')}<button type="button" class="btn ghost sm" data-e="${id}">Modifica</button>${aperto?`<button type="button" class="btn ghost sm" data-debe="${id}">Estingui o rimborsa</button>`:''}<button type="button" class="btn ghost sm debd" data-debd="${id}">Elimina</button></div></article>`}
function debCards(rows){const ap=rows.filter(x=>debRes(x)>0),ch=rows.filter(x=>!(debRes(x)>0));
 return(ap.length?`<div class="debl">${ap.map(debCard).join('')}</div>`:'')+(ch.length?`<h3 class="fh">Estinti <span>${ch.length}</span></h3><div class="debl">${ch.map(debCard).join('')}</div>`:'')}
// dopo aver salvato dal modulo, riporta alla scheda
POST.debiti=(id,o,old)=>{if($('qd').open)return;if(old)toast('Modifiche salvate',false);$('deb-'+id)?.scrollIntoView({block:'center'})};
$('v-area').addEventListener('click',e=>{const b=e.target.closest('[data-debe],[data-debd],[data-debx]');if(!b)return;const d=b.dataset;
 if(d.debe)estApri(d.debe);else if(d.debd)debElimina(d.debd);else annullaAnticipo(d.debx,d.ev)});

// ===== finestra: simula mentre scrivi, registra solo con il pulsante
function estApri(id){const x={...items.get(id),id};let d=$('dest');
 if(!d){d=document.createElement('dialog');d.id='dest';d.setAttribute('aria-labelledby','dest-t');document.body.appendChild(d)}
 const n=(k,l)=>`<label for="es-${k}">${l} (€)<input id="es-${k}" type="text" inputmode="decimal" autocomplete="off"></label>`;
 const mutuo=x.tipo==='Mutuo';
 d.innerHTML=`<form><h3 id="dest-t">Rimborso anticipato: ${esc(x.nome||'debito')}</h3>
 <fieldset><legend>Quanto vuoi rimborsare?</legend><label class="chk"><input type="radio" name="es-t" value="tot" checked>Tutto il debito</label><label class="chk"><input type="radio" name="es-t" value="parz">Solo una parte</label></fieldset>
 <div class="esg"><label for="es-data">Data del pagamento<input id="es-data" type="date" value="${today()}"></label>
 <div id="es-p" class="esg" hidden>${n('cap','Capitale che rimborsi')}<label for="es-modo">Dopo il rimborso<select id="es-modo"><option value="rata">Rata più bassa, stessa durata</option><option value="durata">Stessa rata, finisci prima</option></select></label></div>
 ${n('int','Interessi maturati dall’ultima rata')}${n('pen','Penale o spese della banca')}
 <label for="es-conto">Paghi dal conto<select id="es-conto">${conti().map(c=>`<option${c===x.conto?' selected':''}>${esc(c)}</option>`).join('')}</select></label></div>
 <p class="mutd">${mutuo?'Nei mutui delle persone fisiche per comprare o ristrutturare casa la penale non è ammessa, se stipulati dal 2 febbraio 2007 (ristrutturazione: da aprile 2007).':'Nel credito ai consumatori la penale arriva al massimo all’1% di quanto rimborsi, 0,5% se manca un anno o meno.'} Fa fede il conteggio della banca: puoi correggere gli importi.</p>
 <div class="box esr" id="es-r" aria-live="polite"></div>
 <div class="row"><button class="btn" type="submit" id="es-ok">Registra</button><button class="btn ghost" type="button" id="es-no">Annulla</button></div></form>`;
 const f=d.querySelector('form'),v=k=>calcV($('es-'+k).value);let man=false;const eid=uid();
 const leggi=()=>({id:eid,tipo:f.elements['es-t'].value,data:$('es-data').value,cap:v('cap'),int:Math.max(0,v('int')),pen:Math.max(0,v('pen')),modo:$('es-modo').value,ts:Date.now()});
 const upd=()=>{let e=leggi();$('es-p').hidden=e.tipo==='tot';if(e.tipo==='tot')delete e.modo;
  if(!man&&e.data){const m=maturati(x,e.tipo==='tot'?debAl(x,e.data).res:e.cap,e.data);$('es-int').value=m?fmtImp(m):'';e={...e,int:m}}
  $('es-ok').textContent=e.tipo==='tot'?'Estingui il debito':'Registra il rimborso';
  const r=conAnticipo(x,e),fut=e.data>today();$('es-ok').disabled=!!r.err||fut;
  if(r.err){$('es-r').innerHTML=`<p>${esc(r.err)}</p>`;return}
  const o=r.o,y=r.e,a=pianoDebito(x,e.data),b=pianoDebito(o,e.data),ri=risparmio(x,o,y),righe=[];const row=(k,w)=>righe.push(`<div><dt>${k}</dt><dd>${w}</dd></div>`);
  row('Capitale',eur2.format(y.cap));if(y.int)row('Interessi maturati',eur2.format(y.int));if(y.pen)row('Penale o spese',eur2.format(y.pen));
  if(e.tipo==='parz'){row('Residuo dopo',eur2.format(b?b.res:o.residuo));const R0=a?a.rata:num(x.rata),R1=b?b.rata:num(o.rata),F0=a?a.fine:x.fine,F1=b?b.fine:o.fine;
   if(e.modo==='durata'){if(F0&&F1)row('Ultima rata',`${fdate(F1)} invece di ${fdate(F0)}`)}else if(R0)row('Nuova rata',`${eur2.format(R1)} invece di ${eur2.format(R0)}`)}
  if(ri!==null)row(ri>=0?'Risparmi in tutto':'Spendi in più',eur2.format(Math.abs(ri)));
  $('es-r').innerHTML=`<h4>Paghi ${eur2.format(y.cap+y.int+y.pen)}</h4><dl>${righe.join('')}</dl>${fut?'<p>È una simulazione: potrai registrarlo dal giorno del pagamento.</p>':''}`};
 f.addEventListener('input',e=>{if(e.target.id==='es-int')man=!!e.target.value.trim();upd()});f.addEventListener('change',upd);
 $('es-no').onclick=()=>d.close();
 f.addEventListener('submit',e=>{e.preventDefault();if($('es-ok').disabled)return;const y=leggi();if(y.tipo==='tot')delete y.modo;const c=$('es-conto').value;d.close();salvaAnticipo({...items.get(id),id},y,c);$('deb-'+id)?.scrollIntoView({block:'center'})});
 upd();d.showModal();f.elements['es-t'][0].focus()}
