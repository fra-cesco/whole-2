// WHOLE 3.0 · js/features/agenda.js
// Sezione Agenda: cose da fare (leaf 'todo') insieme alle scadenze che arrivano dalle altre sezioni (agenda() in js/domain/calc.js).
// Una cosa da fare con una data entra in agenda(), quindi anche nell'Hub, nei promemoria e nei widget. Senza data resta solo qui, e l'Hub dice quante sono.
// Turni, ferie e festivi arrivano da giornoInfo(d), se c'è.
const todoAll=()=>of('todo');
const todoSort=(a,b)=>(a.data||'9999').localeCompare(b.data||'9999')||(a.ora||'99').localeCompare(b.ora||'99')||!!b.imp-!!a.imp||(a.ts||0)-(b.ts||0);
// prossima volta: dopo oggi e dopo la data attuale, contando dalla prima data (così il 31 non diventa 28 per sempre)
function todoNext(x){const m=/^(m?)(\d+)$/.exec(x.ripeti||'');if(!m||!x.data)return'';const n=+m[2],da=x.dal||x.data,min=x.data>today()?x.data:today();
 let k=m[1]?1:Math.max(1,Math.floor(daysBetween(da,min)/n)),d=da;do{d=m[1]?addM(da,n*k):addD(da,n*k);k++}while(d<=min);return d}
HOOK.todo=(o,old)=>{if((o.ripeti||o.ora)&&!o.data)o.data=today();if(!o.data)delete o.dal;else if(o.data!==old?.data)o.dal=o.data};
function todoTog(id){const x=items.get(id);if(!x)return;last={id,obj:x};const o={...x};
 if(o.fatta){delete o.fatta;put(id,o);return toast('Di nuovo da fare',true)}
 const n=todoNext(o);if(n)o.data=n;else o.fatta=today();put(id,o);toast(n?'Fatta. Prossima volta: '+agWhen(n).toLowerCase():'Fatta',true)}

const agWhen=d=>{const n=daysBetween(today(),d);return n===0?'Oggi':n===1?'Domani':n===-1?'Ieri':Math.abs(n)<300?fshort(d):fdate(d)};
const agInfo=d=>typeof giornoInfo==='function'?giornoInfo(d):[];
const agCol=k=>A.find(a=>a.k===k)?.c||'var(--mut)';
// una riga: la cosa da fare ha la casella, la scadenza porta alla sua sezione
function agRow([d,tx,l,id],full){const t=today(),x=l==='todo'&&items.get(id),late=d&&d<t&&!x?.fatta;
 const w=d?`<time datetime="${d}">${agWhen(d)}</time>`:'';
 if(x)return`<li class="ag-t${late?' late':''}${x.fatta?' fatta':''}${d?'':' sd'}">${w}<div style="--ac:${agCol(x.area)}"><button type="button" role="checkbox" aria-checked="${!!x.fatta}" class="ag-ck" data-todo="${esc(id)}" aria-label="${esc((x.fatta?'Segna come da fare: ':'Segna come fatta: ')+x.cosa)}"></button><div class="ag-b"><a href="#agenda" data-todo-e="${esc(id)}">${x.imp?'<b class="ag-imp">Importante</b> ':''}${esc(tx)}</a>${full&&(x.ripeti||x.area||x.note)?`<p class="mutd">${[x.ripeti&&(L.todo.f[3][3].find(r=>r[0]===x.ripeti)||[])[1],A.find(a=>a.k===x.area)?.n,x.note].filter(Boolean).map(esc).join(' · ')}</p>`:''}</div>${full?`<button type="button" class="ag-x" data-todo-d="${esc(id)}" aria-label="${esc('Elimina: '+x.cosa)}">×</button>`:''}</div></li>`;
 const s=leafArea(l);return`<li class="${late?'late':''}">${w}${s?`<a href="#${s.a.k}" data-go="${esc(l)}"><i style="background:${s.a.c}"></i>${esc(tx)}</a>`:`<a href="${l==='_ruota'?'#hub':'#account'}"${l==='_ruota'?' data-jump="ruota"':''}><i style="background:var(--ink)"></i>${esc(tx)}</a>`}</li>`}
const agTodo=x=>[x.fatta||x.data||'',(x.ora?x.ora+' · ':'')+x.cosa,'todo',x.id];

// ===== riquadro dell'Hub
function renderAgenda(){const ag=agenda(),pr=promRighe(),sd=todoAll().filter(x=>!x.fatta&&!x.data).length;
 $('agenda').innerHTML=pr+(ag.length?ag.slice(0,25).map(r=>agRow(r)).join(''):pr?'':'<li><span></span><span class="mutd">Niente in vista. Le cose da fare e le scadenze che inserisci compariranno qui.</span></li>');
 $('ag-all').textContent='Apri l’agenda'+(sd?` (${sd===1?'1 cosa':sd+' cose'} da fare senza data)`:'')+' →'}

// ===== sezione
function agForm(){const x=state.agE&&items.get(state.agE),v=x||{data:state.agD||''};
 const F=k=>input(L.todo.f.find(f=>f[0]===k),v[k]).replace(/(id|for)="f-/g,'$1="ag-');
 $('agf').innerHTML=`<h3>${x?'Modifica':'Aggiungi una cosa da fare'}</h3>${F('cosa')}<div class="ag-more"><div class="two">${F('data')}${F('ora')}</div><div class="row"><button type="button" class="btn ghost sm" data-agq="0">Oggi</button><button type="button" class="btn ghost sm" data-agq="1">Domani</button><button type="button" class="btn ghost sm" data-agq="">Senza data</button></div>
 <details${x&&(x.ripeti||x.area||x.imp||x.note)?' open':''}><summary>Altre opzioni</summary><div class="ag-opt">${F('ripeti')}${F('area')}${F('imp')}${F('note')}</div></details></div>
 <div class="row"><button class="btn" type="submit">${x?'Salva':'Aggiungi'}</button>${x?'<button class="btn ghost" type="button" id="ag-no">Annulla</button>':''}</div><p class="mutd" id="ag-msg" role="status" style="margin:0"></p>${PRIVN}`;
 // sul telefono data e opzioni compaiono quando si comincia a scrivere, così l'elenco resta in vista
 $('agf').classList.toggle('on',!!x)}
function agEdit(id){state.agE=id;if(location.hash!=='#agenda'){location.hash='agenda';return}agForm();$('agf').scrollIntoView({block:'center'});$('ag-cosa').focus({preventScroll:true})}

function agMonth(){const m=state.agM||(state.agM=mo()),a=m+'-01',z=addD(addM(a,1),-1),t=today(),per={};
 for(const[d,,l,id]of agenda(a,z))(per[d]=per[d]||[]).push(l==='todo'?agCol(items.get(id)?.area):leafArea(l)?.a.c||'var(--ink)');
 const n=daysBetween(a,z)+1,off=(pd(a).getDay()+6)%7;
 $('ag-m').innerHTML=`<div class="agm-h"><button type="button" class="btn ghost sm" data-agm="-1" aria-label="Mese precedente">‹</button><b aria-live="polite">${esc(pd(a).toLocaleDateString('it-IT',{month:'long',year:'numeric'}))}</b><button type="button" class="btn ghost sm" data-agm="1" aria-label="Mese successivo">›</button></div>
 <div class="agm">${WD.map(w=>`<span aria-hidden="true">${w[0].toUpperCase()}</span>`).join('')}${'<i></i>'.repeat(off)}${[...Array(n)].map((_,i)=>{const d=addD(a,i),c=per[d]||[],inf=agInfo(d),fes=inf.some(v=>v.k==='festivo'),tu=inf.filter(v=>v.k!=='festivo'),wd=(off+i)%7;
  return`<button type="button" data-agd="${d}" class="${d===t?'td':''}${fes||wd===6?' fes':''}" aria-pressed="${d===state.agD}" aria-label="${esc([fdate(d),c.length?c.length+(c.length===1?' voce':' voci'):'',...inf.map(v=>v.t)].filter(Boolean).join(', '))}"${tu.length?` style="--tu:${esc(tu[0].c||'var(--mut)')}"`:''}>${i+1}<span${tu.length?' class="tu"':''}>${c.slice(0,3).map(k=>`<i style="background:${k}"></i>`).join('')}</span></button>`}).join('')}</div>`}

const agGrp=(t,rows,cls='')=>rows.length?`<h3 class="fh${cls}">${esc(t)} <span>${rows.length}</span></h3><ul class="agenda">${rows.map(r=>agRow(r,1)).join('')}</ul>`:'';
const agInf=d=>{const v=agInfo(d);return v.length?`<p class="ag-inf">${v.map(x=>{const h=x.dalle?` ${esc(x.dalle)}${x.alle?'–'+esc(x.alle):''}`:'';return x.leaf&&leafArea(x.leaf)?`<a href="#${leafArea(x.leaf).a.k}" data-go="${esc(x.leaf)}">${esc(x.t)}${h}</a>`:`<span>${esc(x.t)}${h}</span>`}).join('')}</p>`:''};
function agView(){const t=today(),T=todoAll().sort(todoSort),open=T.filter(x=>!x.fatta),F=state.agF||'',D=state.agD;
 // scadenze delle altre sezioni nella finestra normale, cose da fare senza limiti di data; nello stesso giorno prima le cose da fare
 const sc=agenda().filter(r=>r[2]!=='todo'),mix=(td,s)=>[...(F==='scad'?[]:td.map(agTodo)),...(F==='todo'?[]:s)].sort((a,b)=>a[0].localeCompare(b[0]));
 const tra=(a,b)=>mix(open.filter(x=>x.data&&x.data>=a&&x.data<=b),sc.filter(r=>r[0]>=a&&r[0]<=b));
 const w=addD(t,7);$('ag-kpis').innerHTML=[[open.length,'Da fare'],[open.filter(x=>x.data===t).length+sc.filter(r=>r[0]===t).length,'Oggi'],[open.filter(x=>x.data&&x.data<t).length+sc.filter(r=>r[0]<t).length,'In ritardo'],[open.filter(x=>x.data>t&&x.data<=w).length+sc.filter(r=>r[0]>t&&r[0]<=w).length,'Prossimi 7 giorni']].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('');
 $('ag-chips').innerHTML=[['','Tutto'],['todo','Cose da fare'],['scad','Scadenze']].map(([k,l])=>`<button type="button" data-agf="${k}" aria-pressed="${F===k}">${l}</button>`).join('');
 agMonth();let h='';
 if(D){const rows=mix(T.filter(x=>(x.fatta||x.data)===D),agenda(D,D).filter(r=>r[2]!=='todo'));
  h=`<div class="listhead"><h2>${esc(pd(D).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'}))}</h2><button type="button" class="btn ghost sm" data-agd="">Tutti i giorni</button></div>${agInf(D)}${rows.length?`<ul class="agenda">${rows.map(r=>agRow(r,1)).join('')}</ul>`:'<div class="empty">Niente in questo giorno.</div>'}`}
 else{const pr=F==='todo'?'':promRighe(),og=tra(t,t),inf=agInf(t),done=T.filter(x=>x.fatta).sort((a,b)=>b.fatta.localeCompare(a.fatta)||(b.ts||0)-(a.ts||0));
  h=agGrp('In ritardo',tra('0000',addD(t,-1)))+(og.length||pr||inf?`<h3 class="fh">Oggi${og.length?` <span>${og.length}</span>`:''}</h3>${inf}<ul class="agenda">${pr}${og.map(r=>agRow(r,1)).join('')}</ul>`:'')
   +agGrp('Domani',tra(addD(t,1),addD(t,1)))+agGrp('Prossimi 7 giorni',tra(addD(t,2),w))+agGrp('Più avanti',tra(addD(t,8),'9999'))+(F==='scad'?'':agGrp('Senza data',open.filter(x=>!x.data).map(agTodo)));
  if(!h)h=`<div class="empty">${F==='scad'?'Nessuna scadenza in vista. Quelle che inserisci nelle altre sezioni compaiono qui da sole.':'Niente da fare per ora. Aggiungi la prima cosa con il modulo.'}</div>`;
  if(done.length&&F!=='scad')h+=`<details class="ag-done"${state.agDone?' open':''}><summary class="fh">Fatte <span>${done.length}</span></summary><ul class="agenda">${done.slice(0,50).map(x=>agRow(agTodo(x),1)).join('')}</ul>${done.length>50?`<p class="mutd">Qui vedi le ultime 50.</p>`:''}<button type="button" class="btn ghost sm" id="ag-clean">Elimina tutte le fatte</button></details>`;
  if(T.length&&F!=='scad')h+='<div class="tools ag-csv"><button type="button" class="btn ghost sm" id="ag-csv">Esporta CSV</button></div>'}
 $('ag-list').innerHTML=h}

$('ag-cal').open=matchMedia('(min-width:821px)').matches;
$('agf').addEventListener('focusin',e=>{if(e.target.id==='ag-cosa')$('agf').classList.add('on')});
$('agf').addEventListener('submit',e=>{e.preventDefault();if(!ready)return;const id=state.agE&&items.has(state.agE)?state.agE:uid(),old=items.get(id),o=readForm('ag-','todo',old);
 if(!has(o?.cosa)){$('ag-msg').textContent='Scrivi che cosa devi fare.';$('ag-cosa').focus();return}
 if(old?.fatta)o.fatta=old.fatta;HOOK.todo(o,old);o.ts=old?.ts||Date.now();state.agE=null;if(state.agF==='scad')state.agF='';if(state.agD&&state.agD!==o.data)state.agD='';put(id,o);agForm();toast(old?'Modifica salvata':'Aggiunta all’agenda',false);if(!old)$('ag-cosa').focus({preventScroll:true})});
$('agf').addEventListener('click',e=>{const q=e.target.closest('[data-agq]');if(q){const v=q.dataset.agq;$('ag-data').value=v===''?'':addD(today(),+v);if(v==='')$('ag-ora').value='';return}if(e.target.id==='ag-no'){state.agE=null;agForm()}});
$('v-ag').addEventListener('toggle',e=>{if(e.target.matches('.ag-done'))state.agDone=e.target.open},true);
// stessi tocchi nell'Hub e nella sezione
for(const k of['agenda','v-ag'])$(k).addEventListener('click',e=>{const b=e.target.closest('[data-todo],[data-todo-e]');if(!b||!ready)return;e.preventDefault();const id=b.dataset.todo;if(!id)return agEdit(b.dataset.todoE);
 todoTog(id);document.querySelector(`#${k} [data-todo="${id}"]`)?.focus({preventScroll:true})});
$('v-ag').addEventListener('click',async e=>{if(!ready)return;const b=e.target.closest('button,a');if(!b)return;const{agf,agm,agd,todoD,go:g,prom,jump}=b.dataset;
 if(agf!==undefined){state.agF=agf;agView();$('ag-chips').querySelector(`[data-agf="${agf}"]`).focus()}
 else if(agm){state.agM=addM(state.agM+'-01',+agm).slice(0,7);agMonth();$('ag-m').querySelector(`[data-agm="${agm}"]`).focus()}
 else if(agd!==undefined){state.agD=agd===state.agD?'':agd;if(!state.agE&&$('ag-data'))$('ag-data').value=state.agD;agView();if(state.agD)$('ag-m').querySelector(`[data-agd="${agd}"]`)?.focus({preventScroll:true});if(agd&&matchMedia('(max-width:820px)').matches)$('ag-list').scrollIntoView({block:'nearest'})}
 else if(todoD){last={id:todoD,obj:items.get(todoD)};if(state.agE===todoD){state.agE=null;agForm()}del(todoD);toast('Eliminata',true)}
 else if(g){e.preventDefault();go(g)}else if(prom){e.preventDefault();promApri(prom)}
 else if(jump){e.preventDefault();location.hash='hub';setTimeout(()=>$(jump).scrollIntoView({block:'center'}),400)}
 else if(b.id==='ag-csv'){if(await dlFile('whole-cose-da-fare-'+today()+'.csv',csvLeaf('todo'),'text/csv'))toast('CSV salvato',false)}
 else if(b.id==='ag-clean'){const D=todoAll().filter(x=>x.fatta);if(!await ask(`Eliminare ${D.length===1?'la cosa già fatta':'le '+D.length+' cose già fatte'}?`,{ok:'Elimina',danger:true}))return;const ex=D.map(({id,...o})=>[id,o]);for(const[id]of ex)del(id);last={extra:ex.slice(1),id:ex[0][0],obj:ex[0][1]};toast('Fatte eliminate',true)}});
