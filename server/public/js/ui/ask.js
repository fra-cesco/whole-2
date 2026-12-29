// WHOLE 3.0 · js/ui/ask.js
// Dialoghi interni al posto di confirm() e prompt().
// choose(testo,[[valore,etichetta,classe]],{input}) → Promise: il valore scelto ('' se annullato) oppure, con input, il testo scritto
const choose=(msg,opts,{input:inp=null,no='Annulla',safe=false}={})=>new Promise(res=>{
 let d=document.getElementById('ask');
 if(!d){d=document.createElement('dialog');d.id='ask';d.setAttribute('aria-labelledby','ask-t');document.body.appendChild(d)}
 if(d.open){res('');return}
 d.innerHTML='<form method="dialog"><p id="ask-t"></p>'+(inp?`<label for="ask-in">${esc(inp.label)}<input id="ask-in" type="${inp.type||'text'}" autocomplete="${inp.auto||'off'}"></label>`:'')+
  `<div class="row">${opts.map(([v,l,c],i)=>`<button class="btn ${c||''}" value="${esc(v)}"${i===0?' id="ask-ok"':''}>${esc(l)}</button>`).join('')}<button type="button" class="btn ghost" id="ask-no">${esc(no)}</button></div></form>`;
 document.getElementById('ask-t').textContent=msg;d.returnValue='';
 const back=document.activeElement,field=document.getElementById('ask-in');
 document.getElementById('ask-no').addEventListener('click',()=>d.close(''));
 d.addEventListener('close',()=>{const v=d.returnValue;const out=inp?(v?field.value:''):v;if(field)field.value='';res(out);try{back?.focus?.()}catch(e){}},{once:true});
 d.showModal();(field||document.getElementById(safe?'ask-no':'ask-ok')).focus()});
// ask(testo,{ok:'Elimina',danger:true}) → Promise<boolean>
const ask=(msg,{ok='Conferma',no='Annulla',danger=false}={})=>choose(msg,[['1',ok,danger?'danger':'']],{no,safe:danger}).then(v=>v==='1');
// askSecret(testo,etichetta) → Promise<string> ('' se annullato)
const askSecret=(msg,label,ok='Continua')=>choose(msg,[['1',ok,'']],{input:{label,type:'password',auto:'current-password'}});
// copia negli appunti; dove il browser lo vieta mostra il testo già selezionato
async function copyText(t,msg='Copiato negli appunti'){try{await navigator.clipboard.writeText(t);toast(msg,false);return true}catch(e){}
 let d=$('cpy');if(!d){d=document.createElement('dialog');d.id='cpy';d.setAttribute('aria-labelledby','cpy-t');d.innerHTML='<form method="dialog"><p id="cpy-t">Il browser non permette di copiare da solo: seleziona il testo e copialo.</p><label class="vh" for="cpy-x">Testo da copiare</label><textarea id="cpy-x" rows="8" readonly></textarea><div class="row"><button class="btn">Chiudi</button></div></form>';document.body.appendChild(d)}
 $('cpy-x').value=t;if(!d.open)d.showModal();$('cpy-x').select();return false}
