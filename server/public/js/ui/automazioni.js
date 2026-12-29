// WHOLE 3.0 · js/ui/automazioni.js
// Riquadro «Automazioni iPhone» in Account e backup: preset per Comandi Rapidi, con i passaggi da seguire.
// Un'app non può creare un'automazione al posto dell'utente: può spiegare i passaggi oppure aprire un comando già pronto condiviso con iCloud.
//   link.web  comando con le sole azioni di Apple; link.app  comando con l'azione di WHOLE (AutomazioniIntents.swift).
//   Finché un link è vuoto si vedono solo i passaggi. Un link va creato da un iPhone: Comandi Rapidi → Condividi → Copia link iCloud.
// Nell'app per iPhone src/native.js mette in autoTel {attiva(): Promise<boolean>}.
let autoTel=null;
const PRESET=[
 {k:'pay',n:'Dopo un pagamento con Apple Pay',cosa:'Movimento',min:2,testo:'Hai pagato qualcosa? Registra il movimento in WHOLE.',
  t27:'«Wallet» e lascia «Qualsiasi carta», oppure scegli le tue',t26:'«Wallet» (fino a iOS 18 si chiama «Transazione») e scegli le carte',
  info:'Parte quando avvicini l’iPhone per pagare, non quando apri Wallet con il doppio clic: così non ricevi avvisi a vuoto. Con la carta fisica non parte, e con i pagamenti online potrebbe non partire.',link:{web:'',app:''}},
 {k:'banca',n:'Quando avvisa l’app della banca',cosa:'Movimento',min:2,testo:'Hai pagato qualcosa? Registra il movimento in WHOLE.',solo27:1,
  t27:'l’arrivo di una notifica e seleziona l’app della tua banca',
  info:'Copre anche la carta fisica e gli acquisti online, se la banca ti manda una notifica. Se avvisa anche per Apple Pay, attiva solo questa.',link:{web:'',app:''}},
 {k:'sveglia',n:'Quando spegni la sveglia',cosa:'Sonno',min:0,testo:'Come hai dormito? Registra il sonno in WHOLE.',
  t27:'«Sveglia» e l’opzione «Interrompi»',t26:'«Sveglia» e l’opzione «Interrompi»',
  info:'Se la usi, spegni il promemoria del sonno a orario fisso qui sopra: così l’avviso arriva una volta sola.',link:{web:'',app:''}},
 {k:'allen',n:'Alla fine di un allenamento',cosa:'Allenamento',min:2,testo:'Allenamento finito? Registralo in WHOLE.',
  t27:'l’allenamento di Apple Watch, «Qualsiasi allenamento» e «Finisce»',t26:'«Allenamento Apple Watch», «Qualsiasi allenamento» e «Finisce»',
  info:'Serve un Apple Watch abbinato all’iPhone.',link:{web:'',app:''}}];
const autoAndroid=/Android/i.test(navigator.userAgent),autoIos=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
let autoVer=27;
// passaggi di un preset per la versione di iOS scelta, con l'azione di WHOLE (app) o con quelle di Apple (web)
function autoPassi(a,v=autoVer,app=!!autoTel){
 const az=app?[`Cerca «WHOLE» e aggiungi l’azione «Ricordami di registrare». Imposta «${a.cosa}» e ${a.min===1?'1 minuto':a.min+' minuti'}.`]
  :[...(a.min?[`Cerca l’azione «Attendi» e imposta ${a.min*60} secondi.`]:[]),`Aggiungi l’azione «Mostra notifica» e incolla questo testo: <q>${esc(a.testo)}</q> <button type="button" class="btn ghost sm" data-auto-copia="${a.k}">Copia il testo</button>`];
 return v===27?['Apri Comandi Rapidi, vai in «Tutti i comandi rapidi» e tocca +. Se ti chiede di descrivere il comando, tocca «Modifica» in alto a destra.',`Tocca «Automazione» e scegli ${a.t27}. Controlla che l’interruttore «Automazione» sia acceso e spegni «Conferma prima di eseguire», se c’è.`,...az,'Tocca il pulsante ⓘ, poi «Privacy», e accendi «Consenti esecuzione quando bloccato».','Torna indietro: il comando si salva da solo.']
  :['Apri Comandi Rapidi, tocca «Automazione» in basso, poi + in alto a destra.',`Scegli ${a.t26}.`,'Scegli «Esegui immediatamente», poi tocca «Avanti» e crea un’automazione vuota.',...az,'Tocca «Fine».']}
function autoRender(){const box=$('au-list');$('p-auto').hidden=autoAndroid;if(autoAndroid)return;
 const aperti=new Set([...box.querySelectorAll('details[open]')].map(d=>d.dataset.auto)),L=PRESET.filter(a=>autoVer===27||!a.solo27);
 $('au-dove').textContent=autoIos?'':'Si preparano dall’iPhone: apri WHOLE lì per seguire i passaggi.';
 $('au-tel').hidden=!autoTel;
 box.innerHTML=L.map(a=>{const l=a.link[autoTel?'app':'web'];return`<details data-auto="${a.k}"${aperti.has(a.k)?' open':''}><summary>${a.n}</summary><div class="aub"><p>${a.info}</p>${l?`<p><a class="btn sm" href="${esc(l)}" target="_blank" rel="noopener noreferrer">Aggiungi il comando già pronto</a></p><p class="mutd">Dopo averlo aggiunto accendi il suo interruttore «Automazione». Se preferisci farlo a mano, ecco i passaggi.</p>`:''}<ol>${autoPassi(a).map(x=>`<li>${x}</li>`).join('')}</ol>${autoIos?`<p><a class="btn ghost sm" href="${autoVer===27?'shortcuts://create-shortcut':'shortcuts://'}">Apri Comandi Rapidi</a></p>`:''}</div></details>`}).join('');
 $('au-nota').textContent=autoTel?'Toccando l’avviso si apre WHOLE sul modulo giusto. L’avviso non contiene importi né altri dati.':'L’avviso arriva da Comandi Rapidi: dopo averlo letto, apri WHOLE per registrare.'}
const autoMsg=t=>{$('au-msg').textContent=t};
$('au-v').addEventListener('change',e=>{autoVer=+e.target.value;autoRender()});
$('au-tel').addEventListener('click',async()=>{if(autoTel)autoMsg(await autoTel.attiva()?'Le notifiche di WHOLE sono attive.':'Le notifiche di WHOLE sono spente: attivale dalle impostazioni del telefono.')});
$('au-list').addEventListener('click',async e=>{const b=e.target.closest('[data-auto-copia]');if(!b)return;const a=PRESET.find(x=>x.k===b.dataset.autoCopia);try{await navigator.clipboard.writeText(a.testo);autoMsg('Testo copiato.')}catch(x){autoMsg('Non riesco a copiarlo: tieni premuto il testo e copialo a mano.')}});
// dall'Hub, sotto l'inserimento veloce di un movimento: apre il preset dei pagamenti
$('qa-auto').hidden=!autoIos;
$('qa-auto').addEventListener('click',e=>{e.preventDefault();location.hash='account';setTimeout(()=>{autoRender();const d=$('au-list').querySelector('[data-auto=pay]');if(d){d.open=true;$('p-auto').scrollIntoView({block:'start'});d.querySelector('summary').focus({preventScroll:true})}},400)});
