// WHOLE 3.0 · js/ui/promemoria.js
// Riquadro «Promemoria» in Account e backup, righe «Da registrare» nell'Agenda dell'Hub e apertura del modulo giusto.
// L'app per telefono mette in promTel {attiva(): Promise<boolean>, nota: testo}: senza, i promemoria si vedono solo dentro WHOLE.
let promTel=null;
const PROMN={sonno:'Sonno',mov:'Movimenti economici',pasti:'Pasti',allen:'Allenamento',farm:'Farmaci'};
const promSet=(k,o)=>{const c=isObj(C('prom',null))?C('prom',null):{};cfg={...cfg,prom:{...c,[k]:{...(isObj(c[k])?c[k]:{}),...o}}};putCfg()};
function promRender(){const c=promCfg(),box=$('pr-list');if(box.contains(document.activeElement)&&document.activeElement.matches('input:not([type=checkbox])'))return;
 const ora=(k,f,l,v=c[k][f])=>`<label for="pr-${k}-${f}">${l}<input type="time" id="pr-${k}-${f}" data-prk="${k}" data-prf="${f}" value="${esc(v)}"></label>`;
 const nr=(k,f,l)=>`<label for="pr-${k}-${f}">${l}<input type="text" inputmode="decimal" id="pr-${k}-${f}" data-prk="${k}" data-prf="${f}" value="${esc(c[k][f])}"></label>`;
 const G=tags(c.allen.giorni),uso=c.sonno.modo==='uso';
 const D={sonno:(promUso?`<label for="pr-sonno-modo">Quando<select id="pr-sonno-modo" data-prk="sonno" data-prf="modo"><option value="uso"${uso?' selected':''}>Quando riprendo il telefono</option><option value="ora"${uso?'':' selected'}>A un orario fisso</option></select></label>`:'')
   +`<div class="two">${uso?nr('sonno','ore','Dopo quante ore senza usarlo'):''}${ora('sonno','ora',uso?'Al più tardi alle':'Orario')}</div>`,
  mov:`<div class="two">${nr('mov','ogni','Ogni quante ore')}${ora('mov','dalle','Dalle')}${ora('mov','alle','Alle')}</div><p class="mutd">Se ne hai appena registrato uno, l’avviso salta.</p>`,
  pasti:`<div class="two">${PASTI.map(([k,n])=>ora('pasti',k,n)).join('')}</div><p class="mutd">Togli l’orario ai pasti che non vuoi ricordare.</p>`,
  allen:`${ora('allen','ora','Orario')}<fieldset class="prg"><legend>Giorni</legend><div class="wdays">${WD.map((d,i)=>`<label><input type="checkbox" data-prg="${i}"${G.includes(String(i))?' checked':''}>${d}</label>`).join('')}</div></fieldset>`,
  farm:`${ora('farm','ora','Per i farmaci senza orario')}<p class="mutd">Gli altri seguono gli orari scritti nella scheda di ogni farmaco.</p>`};
 box.innerHTML=Object.keys(PROMN).filter(k=>k!=='farm'||leafArea('farmaci')).map(k=>`<div class="prr"><label class="chk" for="pr-${k}"><input type="checkbox" id="pr-${k}" data-pron="${k}"${c[k].on?' checked':''}>${PROMN[k]}</label>${c[k].on?`<div class="prd">${D[k]}</div>`:''}</div>`).join('');
 $('pr-nota').textContent=promTel?promTel.nota:'Qui WHOLE non può avvisarti quando è chiuso: quello che manca compare nell’Agenda dell’Hub. Le notifiche arrivano con l’app per telefono.'}
const promMsg=t=>{$('pr-msg').textContent=t};
$('p-prom').addEventListener('change',async e=>{const t=e.target,{pron,prk,prf,prg}=t.dataset;if(!ready)return;
 if(pron){const on=t.checked;if(on&&promTel&&!await promTel.attiva()){t.checked=false;return promMsg('Le notifiche di WHOLE sono spente: attivale dalle impostazioni del telefono.')}
  promSet(pron,{on:on?1:0});promMsg(PROMN[pron]+(on?': promemoria attivo.':': promemoria spento.'));promRender();$('pr-'+pron)?.focus();return render()}
 if(prg!==undefined){promSet('allen',{giorni:[...document.querySelectorAll('[data-prg]')].filter(x=>x.checked).map(x=>x.dataset.prg).join(',')});promMsg('Giorni aggiornati.');return render()}
 if(!prk)return;const v=t.inputMode==='decimal'?calcV(t.value):t.value;
 // il sonno ha un orario di partenza diverso nei due modi
 promSet(prk,prf==='modo'?{modo:v,ora:''}:{[prf]:v});t.blur();promMsg('Promemoria aggiornato.');promRender();$(t.id)?.focus?.();render()});

// ===== Hub: quello che manca oggi, in cima all'agenda
const promCol={mov:'fin'};
const promRighe=()=>promMancano().map(v=>`<li><time datetime="${today()}">Oggi</time><a href="#hub" data-prom="${v.k==='pasti'?'pasti:'+v.pasto:v.k}"><i style="background:var(--${promCol[v.k]||'sal'})"></i>${v.k==='farm'?'Farmaci da segnare':'Da registrare: '+v.nome}${v.k==='farm'?' · '+v.ora:''}</a></li>`).join('');
$('agenda').addEventListener('click',e=>{const a=e.target.closest('[data-prom]');if(a){e.preventDefault();promApri(a.dataset.prom)}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready&&!$('v-hub').hidden&&promOn())renderAgenda()});
// apre il modulo già pronto: dal tocco su una riga o su una notifica
function promApri(x){const[k,pasto]=String(x).split(':');const hubAnd=fn=>{if(location.hash&&location.hash!=='#hub'){location.hash='hub';setTimeout(fn,60)}else fn()};
 if(k==='farm'&&leafArea('farmaci'))return go('farmaci');
 if(k==='mov')return hubAnd(()=>{$('qa').scrollIntoView({block:'center'});$('qa-imp').focus()});
 const l={sonno:'sonno',pasti:'alimentazione',allen:'allenamento'}[k];if(!l)return hubAnd(()=>$('agenda').scrollIntoView({block:'center'}));
 qOpen();qfRender(l);if(k==='sonno')$('qi-data').value=addD(today(),-1);if(pasto&&PASTI.some(p=>p[1]===pasto))$('qi-pasto').value=pasto}
