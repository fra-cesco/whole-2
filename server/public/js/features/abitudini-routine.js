// WHOLE 3.0 · js/features/abitudini-routine.js
// Routine: abitudini da fare una dopo l'altra (mattina, sera…). Voce {leaf:'abit-rout',nome,ora,passi:[id delle abitudini, in ordine]}.
// Una routine non ha un registro suo: legge e segna le abitudini, così serie, costanza e Hub restano gli stessi.
const roAll=()=>of('abit-rout').sort((a,b)=>(a.ora||'99').localeCompare(b.ora||'99')||(a.ts||0)-(b.ts||0));
const roPassi=r=>(r.passi||[]).map(id=>{const h=items.get(id);return h&&h.leaf==='abitudini'&&!h.arch?{...h,id}:null}).filter(Boolean);
const roOggi=(r,t)=>roPassi(r).filter(h=>habOggi(h,t));
const roFatto=(h,t)=>isDone(h,t)||isSkip(h,t);
// Hub: prima le routine, nell'ordine scelto; poi le abitudini che non ne fanno parte
function roHub(H,t){const seen=new Set();let s='';for(const r of roAll()){const P=roOggi(r,t).filter(h=>!seen.has(h.id));if(!P.length)continue;P.forEach(h=>seen.add(h.id));s+=`<li class="ro-t"><b>${esc(r.nome)}</b><span class="mutd">${r.ora?esc(r.ora)+' · ':''}${P.filter(h=>roFatto(h,t)).length} di ${P.length}</span></li>`+P.map(h=>habRiga(h,t)).join('')}
 const R=H.filter(h=>!seen.has(h.id));return s+(s&&R.length?'<li class="ro-t"><b>Altre abitudini</b></li>':'')+R.map(h=>habRiga(h,t)).join('')}
function roDraw(){const t=today(),R=roAll();
 $('h-rout').innerHTML=`<div class="ro-h"><h2>Routine</h2><button type="button" class="btn ghost sm" data-roe="">Nuova routine</button></div>`+(R.length?`<div class="ro-g">${R.map(r=>{const P=roOggi(r,t),n=P.filter(h=>roFatto(h,t)).length,nx=P.find(h=>!roFatto(h,t)),tot=roPassi(r).length;
  return`<article class="ro"><header><h3>${esc(r.nome)}</h3><span class="mutd">${r.ora?esc(r.ora)+' · ':''}${P.length?`${n} di ${P.length}`:'oggi libera'}</span></header>${P.length?`<div class="prog"><span style="width:${n/P.length*100}%"></span></div><ol class="htoday">${P.map(h=>habRiga(h,t).replace('<li','<li'+(h===nx?' data-ora="1" aria-current="step"':''))).join('')}</ol>`:`<p class="mutd">${tot?'Nessuna di queste abitudini è prevista per oggi.':'Non ha più abitudini: aggiungine una.'}</p>`}${P.length&&n===P.length?'<p><b>Routine completata.</b></p>':''}<div class="fa"><button type="button" data-roe="${esc(r.id)}">Modifica</button></div></article>`}).join('')}</div>`:'<p class="mutd">Metti in fila le abitudini che fai una dopo l’altra, per esempio al mattino o prima di dormire: WHOLE ti mostra qual è la prossima.</p>')}
// ===== finestra: nome, orario, abitudini scelte e il loro ordine
let RO='';
const roRiga=(k,nome,on)=>ordRiga(k,`<label class="chk"><input type="checkbox"${on?' checked':''}><span>${esc(nome)}</span></label>`,nome);
function roForm(id){RO=id;const r=items.get(id)||{},S=roPassi(r),si=new Set(S.map(h=>h.id)),no=habits().filter(h=>!h.arch&&!si.has(h.id));let d=$('rod');if(!d){d=document.createElement('dialog');d.id='rod';d.className='syd';d.setAttribute('aria-labelledby','rod-t');document.body.appendChild(d)}
 d.innerHTML=`<form autocomplete="off"><h2 id="rod-t">${id?'Modifica routine':'Nuova routine'}</h2><div class="two"><label for="ro-n">Nome<input id="ro-n" type="text" maxlength="60" list="ro-dl" placeholder="es. Mattina" value="${esc(r.nome||'')}"></label><label for="ro-o">A che ora, facoltativo<input id="ro-o" type="time" value="${esc(r.ora||'')}"></label></div><datalist id="ro-dl"><option value="Mattina"><option value="Pomeriggio"><option value="Sera"></datalist>
 <h3>Abitudini, in ordine</h3><p class="mutd">Spunta quelle che ne fanno parte e trascinale nell’ordine in cui le fai.</p><ol class="ord" id="ro-l">${S.map(h=>roRiga(h.id,h.nome,true)).join('')}${no.map(h=>roRiga(h.id,h.nome,false)).join('')}</ol>
 <div class="ro-add"><label for="ro-new">Aggiungi un’abitudine nuova<input id="ro-new" type="text" maxlength="80" placeholder="es. Rifare il letto"></label><button type="button" class="btn ghost sm" data-roa="1">Aggiungi</button></div>
 <p id="ro-m" role="status"></p><div class="row"><button class="btn" type="submit">Salva</button><button type="button" class="btn ghost" data-rox="1">Annulla</button>${id?'<button type="button" class="btn ghost" data-rod="1">Elimina</button>':''}</div>${PRIVN}</form>`;if(!d.open)d.showModal()}
// un'abitudine nuova si crea solo al salvataggio: finché la finestra è aperta la riga ha la chiave «+nome»
function roNuova(){const v=$('ro-new').value.trim();if(!v)return $('ro-new').focus();const k=normC(v),ex=[...$('ro-l').children].find(l=>normC(l.querySelector('label span').textContent)===k);
 if(ex)ex.querySelector('input').checked=true;else{const u=[...$('ro-l').children].filter(l=>l.querySelector('input').checked).pop(),h=roRiga('+'+v,v,true);if(u)u.insertAdjacentHTML('afterend',h);else $('ro-l').insertAdjacentHTML('afterbegin',h)}$('ro-new').value='';$('ro-m').textContent=''}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-roe],[data-roa],[data-rox],[data-rod]');if(!b||!ready)return;if(b.dataset.roe!==undefined)return roForm(b.dataset.roe);if(b.dataset.roa)return roNuova();$('rod').close();
 if(b.dataset.rod&&items.has(RO)){last={id:RO,obj:items.get(RO)};del(RO);toast('Routine eliminata: le abitudini restano',true)}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ro-new'){e.preventDefault();roNuova()}});
document.addEventListener('submit',e=>{if(!e.target.closest('#rod'))return;e.preventDefault();if(!ready)return;if($('ro-new').value.trim())roNuova();const nome=$('ro-n').value.trim(),K=[...$('ro-l').children].filter(l=>l.querySelector('input').checked).map(l=>l.dataset.ok);
 if(!nome){$('ro-m').textContent='Dai un nome alla routine.';$('ro-n').focus();return}if(!K.length){$('ro-m').textContent='Scegli o aggiungi almeno un’abitudine.';return}
 let n=0;const passi=K.map(k=>{if(!k.startsWith('+'))return k;const id=uid();put(id,{leaf:'abitudini',nome:k.slice(1),area:'',freq:'giorno',qta:1,log:{},ts:Date.now()+n++},1);return id});
 const old=items.get(RO);$('rod').close();put(RO&&old?RO:uid(),{...(old||{}),leaf:'abit-rout',nome,ora:$('ro-o').value,passi,ts:old?.ts||Date.now()});toast('Routine «'+nome+'» salvata',false)});
