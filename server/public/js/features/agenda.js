// WHOLE 3.0 · js/features/agenda.js
// Sezione Agenda: cose da fare (leaf 'todo') insieme alle scadenze che arrivano dalle altre sezioni (agenda() in js/domain/calc.js).
// Una cosa da fare con una data entra in agenda(), quindi anche nell'Hub, nei promemoria e nei widget. Senza data resta solo qui, e l'Hub dice quante sono.
// Turni, ferie e festivi arrivano da giornoInfo(d), se c'è.
// Sotto-attività: voci uguali alle altre con `su` = id di quella che le contiene (un solo livello). Se il contenitore non c'è più, tornano da sole.
// `data` è quando la si vuole fare, `lim` l'ultimo giorno utile.
const todoAll=()=>of('todo');
const todoSu=x=>x?.su&&items.get(x.su)?.leaf==='todo'&&!items.get(x.su).su?x.su:'';
const todoFigli=id=>todoAll().filter(x=>x.su===id).sort((a,b)=>(a.ts||0)-(b.ts||0));
const todoArea=x=>x?.area||(todoSu(x)?items.get(x.su).area:'')||'';
const todoSuOpt=()=>[['','Nessuna: è da sola'],...todoAll().filter(x=>!x.fatta&&!todoSu(x)&&x.id!==state.agE).sort(todoSort).map(x=>[x.id,x.cosa])];
// giorno in cui sta nell'elenco: se il giorno scelto è passato ma c'è ancora tempo, oggi; se è passato il limite, il limite
function todoGiorno(x){const t=today();return x.lim&&x.lim<t?x.lim:x.lim&&x.data&&x.data<t?t:x.data||x.lim||''}
const todoTit=x=>(x.ora?x.ora+' · ':'')+x.cosa;
// per agenda(): il giorno scelto e, se è un altro, anche l'ultimo utile
function todoDue(x){if(x.fatta)return[];const g=todoGiorno(x);return g?[[g,todoTit(x)],...(x.lim&&x.lim>g?[[x.lim,'Ultimo giorno: '+x.cosa]]:[])]:[]}
const todoSort=(a,b)=>(todoGiorno(a)||'9999').localeCompare(todoGiorno(b)||'9999')||(a.ora||'99').localeCompare(b.ora||'99')||!!b.imp-!!a.imp||(a.ts||0)-(b.ts||0);
// prossima volta: dopo oggi e dopo la data attuale, contando dalla prima data (così il 31 non diventa 28 per sempre)
function todoNext(x){const m=/^(m?)(\d+)$/.exec(x.ripeti||'');if(!m||!x.data)return'';const n=+m[2],da=x.dal||x.data,min=x.data>today()?x.data:today();
 let k=m[1]?1:Math.max(1,Math.floor(daysBetween(da,min)/n)),d=da;do{d=m[1]?addM(da,n*k):addD(da,n*k);k++}while(d<=min);return d}
HOOK.todo=(o,old)=>{if((o.ripeti||o.ora)&&!o.data)o.data=o.lim||today();if(o.lim&&o.data&&o.lim<o.data)o.lim=o.data;if(!o.data)delete o.dal;else if(o.data!==old?.data)o.dal=o.data};
const todoN=n=>n===1?'1 sotto-attività':n+' sotto-attività';
// chiudere un'attività chiude anche quelle dentro; se si ripete, la volta dopo ripartono da capo. Riaprirne una dentro riapre il contenitore
function todoTog(id){const x=items.get(id);if(!x)return;const o={...x},ex=[],put1=(k,v)=>{ex.push([k,items.get(k)]);put(k,v,1)};let msg='Fatta';
 if(o.fatta){delete o.fatta;msg='Di nuovo da fare';const s=todoSu(x),p=s&&items.get(s);if(p?.fatta){const{fatta,...r}=p;put1(s,r)}}
 else{const n=todoNext(o),k=todoFigli(id),gg=n?daysBetween(o.data,n):0;
  if(n){for(const{id:c,fatta,...v}of k)put1(c,{...v,...Object.fromEntries(['data','dal','lim'].filter(f=>v[f]).map(f=>[f,addD(v[f],gg)]))});o.data=n;if(o.lim)o.lim=addD(o.lim,gg);msg+='. Prossima volta: '+agWhen(n).toLowerCase()}
  else{const ap=k.filter(c=>!c.fatta);for(const{id:c,...v}of ap)put1(c,{...v,fatta:today()});o.fatta=today();if(ap.length)msg+=', con '+todoN(ap.length)}}
 last={id,obj:x,extra:ex};put(id,o);toast(msg,true)}
function todoDel(id){const ex=todoFigli(id).map(({id,...o})=>[id,o]);last={id,obj:items.get(id),extra:ex};if([id,...ex.map(e=>e[0])].includes(state.agE)){state.agE=null;agForm()}for(const[k]of ex)del(k);del(id);toast('Eliminata'+(ex.length?', con '+todoN(ex.length):''),true)}

const agWhen=d=>{const n=daysBetween(today(),d);return n===0?'Oggi':n===1?'Domani':n===-1?'Ieri':Math.abs(n)<300?fshort(d):fdate(d)};
const agInfo=d=>typeof giornoInfo==='function'?giornoInfo(d):[];
const agCol=k=>A.find(a=>a.k===k)?.c||'var(--mut)';
// data limite, solo se dice qualcosa in più della data accanto
const agLim=(x,d)=>!x.lim||x.fatta?'':x.lim<today()?`<span class="ag-lim scad">Scaduta ${esc(x.lim===addD(today(),-1)?'ieri':'il '+agWhen(x.lim))}</span>`:x.lim===d&&!x.data?'<span class="ag-lim">Ultimo giorno</span>':`<span class="ag-lim">Entro ${esc(x.lim===today()?'oggi':x.lim===addD(today(),1)?'domani':'il '+agWhen(x.lim))}</span>`;
const agCk=(x,id)=>`<button type="button" role="checkbox" aria-checked="${!!x.fatta}" class="ag-ck" data-todo="${esc(id)}" aria-label="${esc((x.fatta?'Segna come da fare: ':'Segna come fatta: ')+x.cosa)}"></button>`;
const agX=(x,id)=>`<button type="button" class="ag-x" data-todo-d="${esc(id)}" aria-label="${esc('Elimina: '+x.cosa)}">×</button>`;
// le attività dentro un'altra: sempre visibili sotto, con il campo per aggiungerne
function agDentro(id,x){const k=todoFigli(id),add=state.agP===id;
 return(k.length?`<ul class="ag-k">${k.map(c=>`<li class="${c.fatta?'fatta':''}">${agCk(c,c.id)}<div class="ag-b"><a href="#agenda" data-todo-e="${esc(c.id)}">${c.imp?'<b class="ag-imp">Importante</b> ':''}${esc(todoTit(c))}</a>${!c.fatta&&(c.data||c.lim)?`<p class="mutd">${[c.data&&esc(agWhen(todoGiorno(c))),agLim(c)].filter(Boolean).join(' ')}</p>`:''}</div>${agX(c,c.id)}</li>`).join('')}</ul>`:'')
  +(x.fatta?'':add?`<form class="ag-ad" data-su="${esc(id)}" autocomplete="off"><input id="ag-ad" type="text" aria-label="${esc('Nuova sotto-attività di '+x.cosa)}" placeholder="Sotto-attività"><button class="btn sm" type="submit">Aggiungi</button><button class="btn ghost sm" type="button" data-agp="">Chiudi</button></form>`:`<button type="button" class="ag-pl" data-agp="${esc(id)}" aria-label="${esc('Aggiungi una sotto-attività a '+x.cosa)}">+ Sotto-attività</button>`)}
// una riga: la cosa da fare ha la casella, la scadenza porta alla sua sezione
function agRow([d,tx,l,id],full){const t=today(),x=l==='todo'&&items.get(id),late=d&&d<t&&!x?.fatta;
 const w=d?`<time datetime="${d}">${agWhen(d)}</time>`:'';
 if(x){const s=todoSu(x),k=s?[]:todoFigli(id),kf=k.filter(c=>c.fatta).length,li=agLim(x,d),
   inf=[s&&'In: '+esc(items.get(s).cosa),k.length&&`${kf} di ${k.length} fatte`,...(full?[x.ripeti&&(L.todo.f.find(f=>f[0]==='ripeti')[3].find(r=>r[0]===x.ripeti)||[])[1],A.find(a=>a.k===todoArea(x))?.n,x.note].filter(Boolean).map(esc):[])].filter(Boolean).join(' · ');
  return`<li class="ag-t${late?' late':''}${x.fatta?' fatta':''}${d?'':' sd'}">${w}<div style="--ac:${agCol(todoArea(x))}">${agCk(x,id)}<div class="ag-b"><a href="#agenda" data-todo-e="${esc(id)}">${x.imp?'<b class="ag-imp">Importante</b> ':''}${esc(tx)}</a>${li?' '+li:''}${inf?`<p class="mutd">${inf}</p>`:''}${full&&!s?agDentro(id,x):''}</div>${full?agX(x,id):''}</div></li>`}
 if(l==='propositi')return`<li>${w}<a href="#propositi"><i style="background:${agCol(items.get(id)?.area)}"></i>${esc(tx)}</a></li>`;
 const s=leafArea(l);return`<li class="${late?'late':''}">${w}${s?`<a href="#${s.a.k}" data-go="${esc(l)}"><i style="background:${s.a.c}"></i>${esc(tx)}</a>`:`<a href="${l==='_ruota'?'#hub':'#account'}"${l==='_ruota'?' data-jump="ruota"':''}><i style="background:var(--ink)"></i>${esc(tx)}</a>`}</li>`}
const agTodo=x=>[x.fatta||todoGiorno(x),todoTit(x),'todo',x.id];

// ===== riquadro dell'Hub
function renderAgenda(){const vis=new Set(),ag=agenda().filter(r=>r[2]!=='todo'||!vis.has(r[3])&&vis.add(r[3])),pr=promRighe(),sd=todoAll().filter(x=>!x.fatta&&!todoSu(x)&&!todoGiorno(x)).length;
 $('agenda').innerHTML=pr+(ag.length?ag.slice(0,25).map(r=>agRow(r)).join(''):pr?'':'<li><span></span><span class="mutd">Niente in vista. Le cose da fare e le scadenze che inserisci compariranno qui.</span></li>');
 $('ag-all').textContent='Apri l’agenda'+(sd?` (${sd===1?'1 cosa':sd+' cose'} da fare senza data)`:'')+' →'}

// ===== sezione
function agForm(){const x=state.agE&&items.get(state.agE),v=x||{data:state.agD||''};
 const F=k=>input(L.todo.f.find(f=>f[0]===k),v[k]).replace(/(id|for)="f-/g,'$1="ag-');
 $('agf').innerHTML=`<h3>${x?'Modifica':'Aggiungi una cosa da fare'}</h3>${F('cosa')}<div class="ag-more"><div class="two">${F('data')}${F('ora')}</div><div class="row"><button type="button" class="btn ghost sm" data-agq="0">Oggi</button><button type="button" class="btn ghost sm" data-agq="1">Domani</button><button type="button" class="btn ghost sm" data-agq="">Senza data</button></div>
 ${F('lim')}
 <details${x&&(x.su||x.ripeti||x.area||x.imp||x.note)?' open':''}><summary>Altre opzioni</summary><div class="ag-opt">${x&&todoFigli(state.agE).length?'':F('su')}${F('ripeti')}${F('area')}${F('imp')}${F('note')}</div></details></div>
 <div class="row"><button class="btn" type="submit">${x?'Salva':'Aggiungi'}</button>${x?'<button class="btn ghost" type="button" id="ag-no">Annulla</button>':''}</div><p class="mutd" id="ag-msg" role="status" style="margin:0"></p>${PRIVN}`;
 // sul telefono data e opzioni compaiono quando si comincia a scrivere, così l'elenco resta in vista
 $('agf').classList.toggle('on',!!x)}
function agEdit(id){state.agE=id;if(location.hash!=='#agenda'){location.hash='agenda';return}agForm();$('agf').scrollIntoView({block:'center'});$('ag-cosa').focus({preventScroll:true})}

function agMonth(){const m=state.agM||(state.agM=mo()),a=m+'-01',z=addD(addM(a,1),-1),t=today(),per={},UM=umoreGiorni();
 for(const[d,,l,id]of agenda(a,z))(per[d]=per[d]||[]).push(l==='todo'?agCol(todoArea(items.get(id))):l==='propositi'?agCol(items.get(id)?.area):leafArea(l)?.a.c||'var(--ink)');
 const n=daysBetween(a,z)+1,off=(pd(a).getDay()+6)%7;
 $('ag-m').innerHTML=`<div class="agm-h"><button type="button" class="btn ghost sm" data-agm="-1" aria-label="Mese precedente">‹</button><b aria-live="polite">${esc(pd(a).toLocaleDateString('it-IT',{month:'long',year:'numeric'}))}</b><button type="button" class="btn ghost sm" data-agm="1" aria-label="Mese successivo">›</button></div>
 <div class="agm${Object.keys(UM).some(d=>d.startsWith(m))?' um':''}">${WD.map(w=>`<span aria-hidden="true">${w[0].toUpperCase()}</span>`).join('')}${'<i></i>'.repeat(off)}${[...Array(n)].map((_,i)=>{const d=addD(a,i),c=per[d]||[],inf=agInfo(d),fes=inf.some(v=>v.k==='festivo'),tu=inf.filter(v=>v.k!=='festivo'),wd=(off+i)%7,um=UM[d];
  return`<button type="button" data-agd="${d}" class="${d===t?'td':''}${fes||wd===6?' fes':''}" aria-pressed="${d===state.agD}" aria-label="${esc([fdate(d),c.length?c.length+(c.length===1?' voce':' voci'):'',...inf.map(v=>v.t),um?'umore: '+um.t:''].filter(Boolean).join(', '))}"${tu.length?` style="--tu:${esc(tu[0].c||'var(--mut)')}"`:''}>${i+1}${um?`<em aria-hidden="true">${um.e}</em>`:''}<span${tu.length?' class="tu"':''}>${c.slice(0,3).map(k=>`<i style="background:${k}"></i>`).join('')}</span></button>`}).join('')}</div>`}

const agGrp=(t,rows,cls='')=>rows.length?`<h3 class="fh${cls}">${esc(t)} <span>${rows.length}</span></h3><ul class="agenda">${rows.map(r=>agRow(r,1)).join('')}</ul>`:'';
const agInf=d=>{const v=[...agInfo(d)],um=umoreGiorni()[d];if(um)v.push({t:um.e+' Umore: '+um.t,leaf:um.leaf});return v.length?`<p class="ag-inf">${v.map(x=>{const h=x.dalle?` ${esc(x.dalle)}${x.alle?'–'+esc(x.alle):''}`:'';return x.leaf&&leafArea(x.leaf)?`<a href="#${leafArea(x.leaf).a.k}" data-go="${esc(x.leaf)}">${esc(x.t)}${h}</a>`:`<span>${esc(x.t)}${h}</span>`}).join('')}</p>`:''};
function agView(){const t=today(),T=todoAll().sort(todoSort),open=T.filter(x=>!x.fatta&&(!todoSu(x)||todoGiorno(x))),su=open.filter(x=>!todoSu(x)),F=state.agF||'',D=state.agD;
 // scadenze delle altre sezioni nella finestra normale, cose da fare senza limiti di data; nello stesso giorno prima le cose da fare
 const sc=agenda().filter(r=>r[2]!=='todo'),mix=(td,s)=>[...(F==='scad'?[]:td.map(agTodo)),...(F==='todo'?[]:s)].sort((a,b)=>a[0].localeCompare(b[0]));
 const nel=(a,b)=>open.filter(x=>{const g=todoGiorno(x);return g&&g>=a&&g<=b}),tra=(a,b)=>mix(nel(a,b),sc.filter(r=>r[0]>=a&&r[0]<=b));
 const w=addD(t,7);$('ag-kpis').innerHTML=[[su.length,'Da fare'],[nel(t,t).length+sc.filter(r=>r[0]===t).length,'Oggi'],[nel('0000',addD(t,-1)).length+sc.filter(r=>r[0]<t).length,'In ritardo'],[nel(addD(t,1),w).length+sc.filter(r=>r[0]>t&&r[0]<=w).length,'Prossimi 7 giorni']].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('');
 $('ag-chips').innerHTML=[['','Tutto'],['todo','Cose da fare'],['scad','Scadenze']].map(([k,l])=>`<button type="button" data-agf="${k}" aria-pressed="${F===k}">${l}</button>`).join('');
 agMonth();let h='';const scr=$('ag-ad')?.value||'',foc=document.activeElement?.id==='ag-ad';
 if(D){const rows=mix(T.filter(x=>x.fatta?x.fatta===D&&!todoSu(x):todoGiorno(x)===D||x.lim===D),agenda(D,D).filter(r=>r[2]!=='todo'));
  h=`<div class="listhead"><h2>${esc(pd(D).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'}))}</h2><button type="button" class="btn ghost sm" data-agd="">Tutti i giorni</button></div>${agInf(D)}${rows.length?`<ul class="agenda">${rows.map(r=>agRow(r,1)).join('')}</ul>`:'<div class="empty">Niente in questo giorno.</div>'}`}
 else{const pr=F==='todo'?'':promRighe(),og=tra(t,t),inf=agInf(t),done=T.filter(x=>x.fatta&&!todoSu(x)).sort((a,b)=>b.fatta.localeCompare(a.fatta)||(b.ts||0)-(a.ts||0));
  h=agGrp('In ritardo',tra('0000',addD(t,-1)))+(og.length||pr||inf?`<h3 class="fh">Oggi${og.length?` <span>${og.length}</span>`:''}</h3>${inf}<ul class="agenda">${pr}${og.map(r=>agRow(r,1)).join('')}</ul>`:'')
   +agGrp('Domani',tra(addD(t,1),addD(t,1)))+agGrp('Prossimi 7 giorni',tra(addD(t,2),w))+agGrp('Più avanti',tra(addD(t,8),'9999'))+(F==='scad'?'':agGrp('Senza data',su.filter(x=>!todoGiorno(x)).map(agTodo)));
  if(!h)h=`<div class="empty">${F==='scad'?'Nessuna scadenza in vista. Quelle che inserisci nelle altre sezioni compaiono qui da sole.':'Niente da fare per ora. Aggiungi la prima cosa con il modulo.'}</div>`;
  if(done.length&&F!=='scad')h+=`<details class="ag-done"${state.agDone?' open':''}><summary class="fh">Fatte <span>${done.length}</span></summary><ul class="agenda">${done.slice(0,50).map(x=>agRow(agTodo(x),1)).join('')}</ul>${done.length>50?`<p class="mutd">Qui vedi le ultime 50.</p>`:''}<button type="button" class="btn ghost sm" id="ag-clean">Elimina tutte le fatte</button></details>`;
  if(T.length&&F!=='scad')h+='<div class="tools ag-csv"><button type="button" class="btn ghost sm" id="ag-csv">Esporta CSV</button></div>'}
 $('ag-list').innerHTML=h;const ad=$('ag-ad');if(ad){ad.value=scr;if(foc)ad.focus({preventScroll:true})}}

$('ag-cal').open=matchMedia('(min-width:821px)').matches;
$('agf').addEventListener('focusin',e=>{if(e.target.id==='ag-cosa')$('agf').classList.add('on')});
$('agf').addEventListener('submit',e=>{e.preventDefault();if(!ready)return;const id=state.agE&&items.has(state.agE)?state.agE:uid(),old=items.get(id),o=readForm('ag-','todo',old);
 if(!has(o?.cosa)){$('ag-msg').textContent='Scrivi che cosa devi fare.';$('ag-cosa').focus();return}
 if(o.lim&&o.data&&o.lim<o.data){$('ag-msg').textContent='La data limite viene prima del giorno in cui vuoi farla.';$('ag-lim').focus();return}
 if(old?.fatta)o.fatta=old.fatta;HOOK.todo(o,old);o.ts=old?.ts||Date.now();state.agE=null;if(state.agF==='scad')state.agF='';if(state.agD&&state.agD!==todoGiorno(o)&&state.agD!==o.lim)state.agD='';put(id,o);agForm();toast(old?'Modifica salvata':'Aggiunta all’agenda',false);if(!old)$('ag-cosa').focus({preventScroll:true})});
$('agf').addEventListener('click',e=>{const q=e.target.closest('[data-agq]');if(q){const v=q.dataset.agq;$('ag-data').value=v===''?'':addD(today(),+v);if(v==='')$('ag-ora').value='';return}if(e.target.id==='ag-no'){state.agE=null;agForm()}});
$('ag-list').addEventListener('submit',e=>{const f=e.target.closest('.ag-ad');if(!f)return;e.preventDefault();const c=$('ag-ad').value.trim();if(!ready||!c||!items.has(f.dataset.su))return $('ag-ad').focus();
 $('ag-ad').value='';put(uid(),{leaf:'todo',cosa:c,su:f.dataset.su,ts:Date.now()});$('ag-ad')?.focus({preventScroll:true})});
$('v-ag').addEventListener('toggle',e=>{if(e.target.matches('.ag-done'))state.agDone=e.target.open},true);
// stessi tocchi nell'Hub e nella sezione
for(const k of['agenda','v-ag'])$(k).addEventListener('click',e=>{const b=e.target.closest('[data-todo],[data-todo-e]');if(!b||!ready)return;e.preventDefault();const id=b.dataset.todo;if(!id)return agEdit(b.dataset.todoE);
 todoTog(id);document.querySelector(`#${k} [data-todo="${id}"]`)?.focus({preventScroll:true})});
$('v-ag').addEventListener('click',async e=>{if(!ready)return;const b=e.target.closest('button,a');if(!b)return;const{agf,agm,agd,agp,todoD,go:g,prom,jump}=b.dataset;
 if(agf!==undefined){state.agF=agf;agView();$('ag-chips').querySelector(`[data-agf="${agf}"]`).focus()}
 else if(agm){state.agM=addM(state.agM+'-01',+agm).slice(0,7);agMonth();$('ag-m').querySelector(`[data-agm="${agm}"]`).focus()}
 else if(agd!==undefined){state.agD=agd===state.agD?'':agd;if(!state.agE&&$('ag-data'))$('ag-data').value=state.agD;agView();if(state.agD)$('ag-m').querySelector(`[data-agd="${agd}"]`)?.focus({preventScroll:true});if(agd&&matchMedia('(max-width:820px)').matches)$('ag-list').scrollIntoView({block:'nearest'})}
 else if(agp!==undefined){const p=state.agP;if($('ag-ad'))$('ag-ad').value='';state.agP=agp;agView();(agp?$('ag-ad'):document.querySelector(`#ag-list [data-agp="${p}"]`))?.focus({preventScroll:true})}
 else if(todoD)todoDel(todoD)
 else if(g){e.preventDefault();go(g)}else if(prom){e.preventDefault();promApri(prom)}
 else if(jump){e.preventDefault();location.hash='hub';setTimeout(()=>$(jump).scrollIntoView({block:'center'}),400)}
 else if(b.id==='ag-csv'){if(await dlFile('whole-cose-da-fare-'+today()+'.csv',csvLeaf('todo'),'text/csv'))toast('CSV salvato',false)}
 else if(b.id==='ag-clean'){const D=todoAll().filter(x=>todoSu(x)?items.get(x.su).fatta:x.fatta);if(!await ask(`Eliminare ${D.length===1?'la cosa già fatta':'le '+D.length+' cose già fatte'}?`,{ok:'Elimina',danger:true}))return;const ex=D.map(({id,...o})=>[id,o]);for(const[id]of ex)del(id);last={extra:ex.slice(1),id:ex[0][0],obj:ex[0][1]};toast('Fatte eliminate',true)}});
