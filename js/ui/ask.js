// WHOLE 2.0 · js/ui/ask.js
// Dialogo di conferma interno: sostituisce confirm(), che il visualizzatore di Claude blocca.
// ask(testo, {ok:'Elimina', danger:true}) → Promise<boolean>
const ask=(msg,{ok='Conferma',no='Annulla',danger=false}={})=>new Promise(res=>{
 let d=document.getElementById('ask');
 if(!d){d=document.createElement('dialog');d.id='ask';d.setAttribute('aria-labelledby','ask-t');
  d.innerHTML='<form method="dialog"><p id="ask-t"></p><div class="row"><button class="btn" value="1" id="ask-ok"></button><button class="btn ghost" value="" id="ask-no"></button></div></form>';
  document.body.appendChild(d)}
 if(d.open){res(false);return}
 document.getElementById('ask-t').textContent=msg;
 const b=document.getElementById('ask-ok');b.textContent=ok;b.classList.toggle('danger',danger);
 document.getElementById('ask-no').textContent=no;d.returnValue='';
 const back=document.activeElement;
 d.addEventListener('close',()=>{res(d.returnValue==='1');try{back?.focus?.()}catch(e){}},{once:true});
 d.showModal();(danger?document.getElementById('ask-no'):b).focus()});
