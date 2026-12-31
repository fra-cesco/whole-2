// WHOLE 3.0 · js/ui/account.js
// Ingresso: creazione dell'account, accesso, recupero, ripristino da file e blocco con PIN.
// Tutto avviene sul dispositivo (js/core/vault.js): nessun server controlla o conserva nomi e password.
const Gate=(()=>{
 const g=$('gate'),lock=$('lock'),MINPW=8;
 let fails=0,until=0,accIl='';
 const ERR={bad_secret:'La password o il codice non sono giusti.',no_name:'Scrivi un nome per l’account.',name_taken:'Su questo dispositivo c’è già un account con questo nome: scegline un altro.',no_account:'Questo account non è più sul dispositivo.',bad_file:'Il file è danneggiato o incompleto: nessun dato è stato modificato.',old_browser:'Questo browser è troppo vecchio per aprire il file: aggiornalo e riprova.'};
 const errTxt=e=>ERR[e?.code]||(e?.name==='QuotaExceededError'?'Lo spazio sul dispositivo è finito: libera un po’ di memoria e riprova.':'Qualcosa non ha funzionato: riprova.');
 const closed=()=>!g.hidden||!lock.hidden;
 // con la porta chiusa il resto dell'app non riceve né tocchi né tastiera
 const guard=()=>{const c=closed();for(const el of[$('main'),document.querySelector('nav'),$('appbar'),$('fab'),$('skip')])if(el)el.inert=c;document.documentElement.classList.toggle('gated',c)};
 for(const t of['keydown','keypress'])addEventListener(t,e=>{if(closed()&&!e.target.closest?.('dialog[open]'))e.stopPropagation()},true);

 // ===== pezzi delle schermate
 const pwField=(id,label,auto,hint='')=>`<label for="${id}">${label}<span class="pwf"><input id="${id}" type="password" autocomplete="${auto}" maxlength="200" required><button type="button" class="pws" data-show="${id}" aria-pressed="false">Mostra</button></span></label>${hint?`<p class="mutd">${hint}</p>`:''}`;
 const stayBox=()=>Vault.kind()==='idb'?`<label class="chk" for="g-stay"><input type="checkbox" id="g-stay">Resta collegato su questo dispositivo</label><p class="mutd">Se non la spunti, WHOLE chiede la password a ogni apertura. Lasciala vuota se il dispositivo lo usano anche altre persone.</p>`:'';
 const stay=()=>!!$('g-stay')?.checked;
 const msg=(t,bad=1)=>{const m=$('g-msg');if(m){m.textContent=t;m.classList.toggle('warn',!!bad)}};
 const screen=(title,html)=>{g.innerHTML=`<div class="gcard"><p class="gbrand">WHOLE</p><h1 id="g-t" tabindex="-1">${title}</h1>${Vault.kind()==='mem'?'<p class="gwarn" role="alert">Questo browser non permette di salvare dati (forse è una finestra in incognito): quando chiudi la pagina perdi tutto. Apri WHOLE in una finestra normale.</p>':''}${html}${GPRIV}</div>`;g.hidden=false;guard();g.scrollTop=0;(g.querySelector('input:not([type=checkbox]):not([type=file])')||$('g-t')).focus()};
 // invio di un modulo: blocca i doppi tocchi e mostra l'errore in parole semplici
 const onSubmit=(wait,fn)=>{const f=g.querySelector('form'),b=f.querySelector('[type=submit]'),t=b.textContent;f.addEventListener('submit',async e=>{e.preventDefault();if(b.disabled)return;
   const left=Math.ceil((until-Date.now())/1000);if(left>0)return msg(`Troppi tentativi: riprova tra ${left} secondi.`);
   b.disabled=true;b.textContent=wait;msg('',0);try{await fn();fails=0}catch(err){if(err?.code==='bad_secret'&&++fails>=5){until=Date.now()+30000*2**Math.min(5,fails-5);msg(`Troppi tentativi: riprova tra ${Math.round((until-Date.now())/1000)} secondi.`)}else msg(err?.say||errTxt(err))}finally{if(b.isConnected){b.disabled=false;b.textContent=t}}})};
 const say=t=>{throw{say:t}};
 const checkPw=(a,b)=>{if(a.length<MINPW)say(`Usa una password di almeno ${MINPW} caratteri: va bene anche una frase.`);if(a!==b)say('Le due password non coincidono.');if(/^(.)\1+$/.test(a)||/^(12345678|password|qwertyui)/i.test(a))say('Questa password si indovina subito: scegline un’altra.')};
 const PRIV=`<p class="mutd gpriv">I tuoi dati restano su questo dispositivo, cifrati con la tua password. ${SYNC_URL?'Una copia cifrata passa da un server solo se accendi la sincronizzazione o condividi qualcosa. Nemmeno':'Nessun server li riceve: nemmeno'} chi ha creato WHOLE può leggerli o recuperarli.</p>`;
 const GPRIV='<p class="gfoot"><a class="glink" href="privacy.html" data-legale="privacy">Privacy policy</a><a class="glink" href="termini.html" data-legale="termini">Termini e condizioni</a><a class="glink" href="cookie.html" data-legale="cookie">Cookie policy</a></p>';
 // si accetta premendo il pulsante: nessuna casella già spuntata. Versione e data restano nelle impostazioni (legSegna)
 const GTXT=b=>`Premendo «${b}» accetti i Termini e condizioni. Come vengono trattati i dati è spiegato nella Privacy policy.`;
 const GTERM=b=>`<p class="mutd gleg">Premendo «${b}» accetti i <a href="termini.html" data-legale="termini">Termini e condizioni</a>. Come vengono trattati i dati è spiegato nella <a href="privacy.html" data-legale="privacy">Privacy policy</a>.</p>`;

 const LINKB=c=>Sync.on()?`<button type="button"${c?` class="${c}"`:''} data-g="link">Uso già WHOLE su un altro dispositivo</button>`:'';

 // ===== schermate
 const S={
  async home(){const L=await Vault.accounts();L.length?S.login(L):S.welcome()},
  welcome(){screen('Tutta la tua vita, in ordine',`<p class="lead">Studio e lavoro, soldi, salute, persone e abitudini in un’unica app. Crea un account per cominciare: bastano un nome e una password.</p><div class="gcol"><button type="button" class="btn" data-g="register">Crea il tuo account</button>${LINKB('btn ghost')}<button type="button" class="btn ghost" data-g="restore">Ho già un backup</button></div>${PRIV}`)},
  register(){screen('Crea il tuo account',`<form novalidate>
    <label for="g-name">Il tuo nome<input id="g-name" type="text" autocomplete="username" maxlength="40" required></label>
    ${pwField('g-pw','Password','new-password',`Almeno ${MINPW} caratteri. Non serve un’email.`)}${pwField('g-pw2','Ripeti la password','new-password')}${stayBox()}
    ${GTERM('Crea account')}<button class="btn" type="submit">Crea account</button><p id="g-msg" role="status"></p></form>${PRIV}<div class="glinks"><button type="button" data-g="home">Indietro</button></div>`);
   onSubmit('Creo l’account…',async()=>{const name=$('g-name').value.trim(),pw=$('g-pw').value;if(!name)say(ERR.no_name);checkPw(pw,$('g-pw2').value);accIl=new Date().toISOString();S.code(await Vault.create({name,pw,stay:stay()}),true)})},
  // il codice si vede una volta sola: senza conferma non si va avanti
  code(code,first){screen('Il tuo codice di recupero',`<p class="lead">Se dimentichi la password, questo codice è l’unico modo per rientrare. Copialo o scrivilo su carta e tienilo in un posto sicuro.</p><output class="gcode" id="g-code">${code}</output>
    <div class="row"><button type="button" class="btn ghost" id="g-copy">Copia</button><button type="button" class="btn ghost" id="g-save">Salva in un file</button></div>
    <form novalidate><label class="chk" for="g-ok"><input type="checkbox" id="g-ok">Ho messo il codice al sicuro</label><button class="btn" type="submit">Continua</button><p id="g-msg" role="status"></p></form>`);
   $('g-copy').onclick=()=>navigator.clipboard?.writeText(code).then(()=>msg('Codice copiato.',0),()=>msg('Non riesco a copiarlo: tieni premuto sul codice per selezionarlo.'))??msg('Non riesco a copiarlo: tieni premuto sul codice per selezionarlo.');
   $('g-save').onclick=async()=>{if(await dlFile('whole-codice-di-recupero.txt',`WHOLE 3.0 · codice di recupero dell’account «${Vault.me().name}»\n\n${code}\n\nServe per rientrare se dimentichi la password. Non darlo a nessuno.\n`,'text/plain'))msg('File salvato.',0)};
   onSubmit('Un momento…',async()=>{if(!$('g-ok').checked)say('Prima metti al sicuro il codice, poi spunta la casella.');first?S.backup():shut()})},
  backup(){screen('Ogni quanto vuoi un backup?',`<p class="lead">I dati vivono solo qui: se perdi il dispositivo o cancelli i dati del browser, li recuperi soltanto da un backup. Scegli ogni quanto farlo, poi puoi cambiare idea.</p><form novalidate><div class="gopts" role="radiogroup" aria-label="Frequenza del backup">${BK_EVERY.map(([v,l,d])=>`<label class="gopt"><input type="radio" name="g-ev" value="${v}"${v==='7'?' checked':''}><span><b>${l}</b><small>${d}</small></span></label>`).join('')}</div><button class="btn" type="submit">Entra in WHOLE</button><p id="g-msg" role="status"></p></form>`);
   onSubmit('Apro WHOLE…',()=>enter({fresh:true,accetta:'Crea account',every:g.querySelector('[name=g-ev]:checked').value}))},
  login(L,pick){const many=L.length>1;screen(many?'Chi sei?':'Bentornato in WHOLE',`<form novalidate>${many?`<label for="g-acc">Account<select id="g-acc">${L.map(a=>`<option value="${esc(a.id)}"${a.id===pick?' selected':''}>${esc(a.name)}</option>`).join('')}</select></label>`:`<p class="lead">Account di <b>${esc(L[0].name)}</b></p><input type="text" autocomplete="username" value="${esc(L[0].name)}" hidden>`}
    ${pwField('g-pw','Password','current-password')}${stayBox()}<button class="btn" type="submit">Entra</button><p id="g-msg" role="status"></p></form>
    <div class="glinks"><button type="button" data-g="recover">Password dimenticata</button><button type="button" data-g="register">Crea un altro account</button>${LINKB('')}<button type="button" data-g="restore">Ripristina un backup</button></div>`);
   onSubmit('Apro i tuoi dati…',async()=>{const pw=$('g-pw').value;if(!pw)say('Scrivi la password.');await Vault.login(many?$('g-acc').value:L[0].id,pw,stay());await enter({})})},
  async recover(){const L=await Vault.accounts();if(!L.length)return S.welcome();screen('Recupera l’accesso',`<form novalidate>${L.length>1?`<label for="g-acc">Account<select id="g-acc">${L.map(a=>`<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('')}</select></label>`:''}
    <label for="g-rc">Codice di recupero<input id="g-rc" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"></label>${pwField('g-pw','Nuova password','new-password')}${pwField('g-pw2','Ripeti la nuova password','new-password')}${stayBox()}
    <button class="btn" type="submit">Cambia password ed entra</button><p id="g-msg" role="status"></p></form><p class="mutd">Senza password e senza codice i dati non si possono aprire: sono cifrati e nessuno ne ha una copia.</p><div class="glinks"><button type="button" data-g="home">Indietro</button></div>`);
   onSubmit('Controllo il codice…',async()=>{const c=$('g-rc').value;if(c.replace(/[^0-9a-z]/gi,'').length!==24)say('Il codice ha 24 caratteri: controlla di averlo scritto tutto.');checkPw($('g-pw').value,$('g-pw2').value);await Vault.recover(L.length>1?$('g-acc').value:L[0].id,c,$('g-pw').value,stay());await enter({})})},
  link(){screen('Collega questo dispositivo',`<p class="lead">Sul dispositivo dove usi già WHOLE apri «Account e backup» → «Sincronizzazione» → «Collega un altro dispositivo» e scrivi qui il codice che compare.</p><form novalidate>
    <label for="g-lc">Codice<input id="g-lc" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX"></label>${pwField('g-pw','Password del tuo account WHOLE','current-password')}${stayBox()}
    ${GTERM('Collega')}<button class="btn" type="submit">Collega</button><p id="g-msg" role="status"></p></form><p class="mutd">I dati arrivano cifrati e si aprono solo con la tua password.</p><div class="glinks"><button type="button" data-g="home">Indietro</button></div>`);
   onSubmit('Scarico i tuoi dati…',async()=>{const p=$('g-pw').value;if(!p)say('Scrivi la password.');try{await Sync.linkDevice($('g-lc').value,p,stay())}catch(e){if(/^sync_/.test(e.code))say(syErr(e));throw e}await enter({accetta:'Collega'})})},
  restore(){screen('Ripristina un backup',`<p class="lead">Scegli il file di backup di WHOLE 3.0 e scrivi la password che usavi per l’account, oppure il codice di recupero.</p><form novalidate><label for="g-file">File di backup<input id="g-file" type="file" accept=".json,.whole,application/json"></label>${pwField('g-pw','Password o codice di recupero','current-password')}${stayBox()}
    ${GTERM('Ripristina')}<button class="btn" type="submit">Ripristina</button><p id="g-msg" role="status"></p></form><p class="mutd">Hai un backup di WHOLE 2.0? Crea prima l’account: poi lo importi da «Account e backup».</p><div class="glinks"><button type="button" data-g="register">Crea un account</button><button type="button" data-g="home">Indietro</button></div>`);
   onSubmit('Apro il backup…',async()=>{const f=$('g-file').files[0];if(!f)say('Scegli il file del backup.');let o=null;try{o=JSON.parse(await f.text())}catch(e){}
     if(o&&(o.wol||o.wholeEnc))say('Questo è un backup di una versione precedente: crea prima l’account, poi importalo da «Account e backup».');if(!Vault.isFile(o))say('Questo file non è un backup di WHOLE 3.0.');
     const d=await Vault.restoreFile(o,$('g-pw').value,stay());await Vault.replaceAll(bkEntries(d));await bkPhotos(d);await enter({accetta:'Ripristina'})})}};
 g.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){S[b.dataset.g]();return}
  const s=e.target.closest('[data-show]');if(s){const i=$(s.dataset.show),on=i.type==='password';i.type=on?'text':'password';s.textContent=on?'Nascondi':'Mostra';s.setAttribute('aria-pressed',on);i.focus()}});

 // ===== entrata: carica i dati, poi apre l'app
 const shut=()=>{cfg={...cfg,codeOk:1};putCfg();g.hidden=true;g.innerHTML='';guard();accRender()};
 async function enter({fresh=false,every,resumed=false,accetta=''}){await Vault.flush();const{data,bad}=await Vault.load();storeFill(data);if(every!==undefined){cfg={...cfg,bkEvery:every,codeOk:1};putCfg()}if(accetta){legSegna(GTXT(accetta),accIl||undefined);accIl=''};lvLoad();ready=true;
  if(resumed&&C('pin',null))lockNow();
  g.hidden=true;g.innerHTML='';guard();route();if(lock.hidden)$('main').focus({preventScroll:true});
  if(bad)toast(`${bad} voci danneggiate non si possono leggere: controlla un backup`,false);
  try{navigator.storage?.persist?.().catch(()=>{})}catch(e){}
  if(fresh&&!location.hash)scrollTo(0,0);bkBoot();legBar();Sync.start(bad)}
 async function boot(){if(!Vault.ok()){screen('Serve un indirizzo sicuro','<p class="lead">WHOLE cifra i dati sul tuo dispositivo e il browser lo permette solo sulle pagine https. Apri l’app dal suo indirizzo che comincia con https://.</p>');return}
  await Vault.open();Sync.sweep();let me=null;try{me=await Vault.resume()}catch(e){}if(me){try{await enter({resumed:true});return}catch(e){}}await S.home()}

 // ===== PIN: blocco rapido dello schermo. I dati sono già protetti dalla password dell'account
 const pinHash=async(pin,salt)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);return Vault.b64(await crypto.subtle.deriveBits({name:'PBKDF2',salt:Vault.ub64(salt),iterations:250000,hash:'SHA-256'},k,256))};
 async function pinSet(pin){if(!pin){const{pin:_,...r}=cfg;cfg=r}else{const s=Vault.b64(crypto.getRandomValues(new Uint8Array(16)));cfg={...cfg,pin:{s,h:await pinHash(pin,s)}}}putCfg()}
 function lockMode(pw){lock.dataset.mode=pw?'pw':'pin';const i=$('lock-p');i.value='';i.inputMode=pw?'text':'numeric';i.maxLength=pw?200:8;$('lock-l').textContent=pw?'Password dell’account':'PIN';$('lock-alt').textContent=pw?'Usa il PIN':'Ho dimenticato il PIN';$('lock-m').textContent=''}
 function lockNow(){if(!ready||!C('pin',null)||!lock.hidden)return;for(const d of document.querySelectorAll('dialog[open]'))d.close();lockMode(false);lock.hidden=false;guard();$('lock-p').focus()}
 let pf=0,pu=0;
 $('lock-f').addEventListener('submit',async e=>{e.preventDefault();const v=$('lock-p').value,left=Math.ceil((pu-Date.now())/1000);if(left>0){$('lock-m').textContent=`Troppi tentativi: riprova tra ${left} secondi.`;return}if(!v)return;
  let ok=false;const pw=lock.dataset.mode==='pw';try{ok=pw?await Vault.check(v):(await pinHash(v,cfg.pin.s))===cfg.pin.h}catch(x){}
  $('lock-p').value='';if(ok){pf=0;lock.hidden=true;guard();if(pw){await pinSet('');accRender();toast('PIN tolto: puoi sceglierne uno nuovo da Account e backup',false)}return}
  if(++pf>=5){pf=0;pu=Date.now()+30000}$('lock-m').textContent=pu>Date.now()?'Troppi tentativi: riprova tra 30 secondi.':pw?'Password errata.':'PIN errato.';$('lock-p').focus()});
 $('lock-alt').addEventListener('click',()=>{lockMode(lock.dataset.mode!=='pw');$('lock-p').focus()});
 let hidAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hidAt=Date.now();return}if(hidAt&&Date.now()-hidAt>60000)lockNow()});
 return{boot,closed,lockNow,pinSet,checkPw,errTxt,showCode:c=>S.code(c,false),MINPW}})();
