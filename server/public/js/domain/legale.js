// WHOLE 3.0 · js/domain/legale.js
// Testi legali: unica fonte sia per la finestra dentro l'app (js/ui/legale.js) sia per le pagine pubbliche (tools/build-legal.js → privacy.html, termini.html, recesso.html, cookie.html).
// I dati del titolare si scrivono UNA volta qui sotto; finché un valore è tra parentesi quadre viene evidenziato e il controllo di rilascio lo segnala.
// Se cambia il testo: aggiorna `ver` e `data`, poi `npm run legal`.
const TITOLARE={
 nome:'[NOME E COGNOME DEL TITOLARE]',
 indirizzo:'[INDIRIZZO DEL TITOLARE]',
 email:'[EMAIL DI CONTATTO]',
 telefono:'[TELEFONO DI CONTATTO]',
 store:'[NOME DELLO SVILUPPATORE SUGLI STORE]',
 posta:'[FORNITORE DELLA CASELLA EMAIL E PAESE]',
 hosting:'[FORNITORE DI HOSTING E PAESE]',
 hostingLog:'[GIORNI DI CONSERVAZIONE DEI REGISTRI DELL’HOSTING]'
};
// Edizione dell'app: 'completa' (web) oppure 'store' (prima versione per App Store e Google Play, senza le sezioni mediche).
// Non si cambia a mano: `node tools/build-legal.js --store=<cartella dell'app>` scrive lì legale.js e le pagine legali per gli store.
const EDIZIONE='completa';
const LEGALE=(()=>{
 const T=TITOLARE,x=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
 const mail=T.email.includes('@')?`<a href="mailto:${T.email}">${T.email}</a>`:T.email;
 const tab=(cap,head,rows)=>`<table class="ltab"><caption>${cap}</caption><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td data-h="${head[i]}">${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
 const ul=a=>`<ul>${a.map(v=>`<li>${v}</li>`).join('')}</ul>`;
 const privacy={titolo:'Privacy policy',ver:'0.18',data:'2 gennaio 2027',sync:{ver:'0.19',data:'2 gennaio 2027'},html:(store,sy)=>`
<p>Informativa sul trattamento dei dati personali per chi usa WHOLE, ai sensi degli articoli 13 e 14 del Regolamento (UE) 2016/679 («GDPR»).</p>
<h2>In breve</h2>
${ul([sy?'Quello che scrivi in WHOLE resta sul tuo dispositivo, cifrato. <b>Una copia cifrata passa da un server solo se accendi la sincronizzazione o condividi un gruppo o un conto.</b> Chi ha creato l’app non ha la chiave per leggerla. Non sono cifrati pochi dati di widget e promemoria, se li attivi: vedi la sezione 2.':'Quello che scrivi in WHOLE <b>resta sul tuo dispositivo</b>, cifrato. Fanno eccezione pochi dati, se attivi i widget o un promemoria per Android: li trovi nella sezione 2. Chi ha creato l’app non lo riceve e non può leggerlo.',
 'Non ci sono pubblicità, statistiche, profilazione, cookie o servizi di tracciamento. L’elenco di ciò che l’app salva sul dispositivo è nella <a href="cookie.html" data-legale="cookie">Cookie policy</a>. I tuoi dati non vengono venduti né usati per il marketing.',
 'Per usare l’app bastano un nome, anche inventato, e una password. Non servono email o numero di telefono.',
 `I dati escono dal dispositivo solo se lo decidi tu: quando ${sy?'accendi la sincronizzazione, ':''}salvi un backup, esporti, copi, condividi o apri un link.`,
 'Puoi cancellare tutto dall’app, in qualsiasi momento, da «Account e backup».'])}
<h2>1. Chi è il titolare</h2>
<p>Il titolare del trattamento è ${T.nome}, ${T.indirizzo}, sviluppatore di WHOLE, presente su App Store e Google Play come ${T.store}.</p>
<p>Per qualsiasi domanda sulla privacy o per esercitare i tuoi diritti scrivi a ${mail}.</p>
<h2>2. Dati che inserisci nell’app</h2>
<p>${sy?`Questi dati vengono elaborati <b>sul tuo dispositivo</b>, per farti usare le funzioni che scegli. Il titolare non può leggerli. Ne conserva una copia cifrata solo se usi la sincronizzazione o la condivisione, spiegate nella sezione 3.`:`Questi dati vengono elaborati <b>solo sul tuo dispositivo</b>, per farti usare le funzioni che scegli. Il titolare non vi accede, non li riceve e non ne conserva copie.`} Tranne nome e password dell’account, che servono per entrare, sei tu a scegliere che cosa inserire.</p>
${tab('Dati inseriti, sezione per sezione',['Dove','Quali dati','A cosa servono'],[
 ['Account','Nome, password, codice di recupero, PIN facoltativo; consensi dati e ritirati, con testo, versione, data e ora','Aprire i tuoi dati e proteggerli. Password e codice non vengono salvati; del PIN resta solo un’impronta cifrata'],
 ['Hub e abitudini','Voti ai vari ambiti della vita, note sul periodo, abitudini e loro registro giornaliero, routine','Mostrare l’andamento nel tempo e le serie'],
 ['Agenda','Cose da fare e sotto-attività, con data, ora, data limite, ripetizione, area e note, se le aggiungi','Elencare impegni e scadenze giorno per giorno'],
 ['Buoni propositi','Che cosa vuoi fare nell’anno, area, traguardo, quantità raggiunte, abitudine collegata, data e motivo, se li aggiungi','Mostrare come vanno durante l’anno'],
 ['Carriera','Esami, orari e tasse universitarie, candidature, colloqui, contatti di lavoro, retribuzione, buste paga, ore di lavoro e di studio, turni e giorni di lavoro, santo patrono e giorni di chiusura, ferie e assenze per malattia, curriculum','Medie, scadenze, calendario dei turni e riepiloghi di studio e lavoro'],
 ['Finanza','Conti, saldi, movimenti (anche spese sanitarie, se le registri), foto degli scontrini, budget e obiettivi, investimenti, debiti, spese di gruppo, immobili, veicoli, garanzie','Bilancio, patrimonio, scadenze e spese detraibili'],
 ...(store?[
  ['Salute · benessere','Umore; diario del ciclo, solo se lo attivi: date e flusso, sintomi, temperatura, test di ovulazione e di gravidanza, attività sessuale con o senza protezione, contraccettivo','Diario personale e previsioni indicative']]:[
  ['Salute · clinica','Visite, farmaci (dosi, giorni, orari e scorte), valori degli esami, pressione, glicemia, vaccini, sintomi, umore, medici; gruppo sanguigno, allergie, condizioni note e contatto di emergenza','Diario personale, promemoria e scheda di emergenza'],
  ['Salute · ciclo','Date e flusso, sintomi, temperatura, test di ovulazione e di gravidanza, attività sessuale con o senza protezione, contraccettivo','Diario del ciclo e previsioni indicative']]),
 ['Salute · corpo','Allenamenti e schede, alimentazione, peso e misure, sonno; se vuoi, il sesso da usare per gli standard di forza','Andamento, obiettivi e riepiloghi'],
 ['Persona','Libri, film, serie TV, musica ed eventi, con copertine, voti e recensioni; corsi, viaggi, prenotazioni, documenti e loro scadenze; nomi, recapiti, compleanni e note su familiari, amici, partner; regali e prestiti','Liste, ricordi, promemoria e contatti']])}
<h3>Dati sulla salute e sulla vita sessuale</h3>
<p>La sezione Salute, diario del ciclo compreso, e le spese sanitarie possono contenere dati particolarmente delicati, protetti dall’articolo 9 del GDPR. Sono facoltative: se non le compili, il resto dell’app funziona lo stesso. ${sy?`Il titolare non può leggerli e non li usa per pubblicità, marketing o ricerca. L’area Salute entra nella copia sincronizzata solo con il tuo consenso esplicito, separato dagli altri.`:`Il titolare non li riceve, quindi non può usarli per pubblicità, marketing o ricerca né comunicarli ad altri.`}</p>
<p>L’attività sessuale si vede solo nel diario del ciclo. Non compare in agenda, promemoria, widget o nel riepilogo per il ginecologo. È però compresa nei backup e nel file leggibile, se li salvi.</p>
${store?'<p>Questa versione non ha sezioni per visite, farmaci, esami o vaccini. Se ripristini un backup che contiene questi dati, l’app non li mostra, ma restano cifrati nel suo archivio e nei backup successivi. Per toglierli dal dispositivo elimina l’account.</p>\n':''}<h3>Dati di altre persone</h3>
<p>Puoi annotare informazioni su altre persone, per esempio il compleanno di un amico o ${store?'le idee regalo per un familiare':'i farmaci di un familiare'}. ${sy?`Anche questi dati restano sul tuo dispositivo, salvo che tu usi la sincronizzazione o la condivisione. Inserisci`:`Anche questi dati restano solo sul tuo dispositivo. Inserisci`} solo quello che ti serve e pensaci bene prima di esportarlo o condividerlo. Se usi WHOLE fuori dall’ambito personale o domestico, per esempio per i tuoi clienti, sei tu a dover rispettare le norme sulla privacy verso quelle persone.</p>
<h3>File che importi</h3>
<p>Backup, estratti conto, liste di film e immagini vengono letti sul tuo dispositivo. Titoli e copertine non vengono cercati online.</p>
<h3>Permessi del telefono</h3>
<p>L’app installata può chiederti questi permessi. Sono facoltativi e puoi toglierli dalle impostazioni del telefono.</p>
${ul(['<b>Fotocamera</b> (solo iPhone): per fotografare uno scontrino o una copertina. L’immagine resta nell’app, cifrata.',
 '<b>Face ID o impronta:</b> per sbloccare l’app. Il controllo lo fa il telefono: WHOLE riceve solo l’esito, mai il volto o l’impronta.',
 '<b>Notifiche:</b> create sul telefono, senza passare da un server. Dicono solo quante cose hai in agenda o quale sezione ti sei dimenticato di compilare, mai che cosa hai scritto. Se crei un’automazione con Comandi Rapidi di Apple, l’avviso ti ricorda solo di registrare, per esempio, un pagamento: WHOLE non riceve importi, negozi o altri dati da Apple Pay, dalla banca o dall’orologio.',
 '<b>Archivio</b> (solo fino ad Android 10): per salvare backup ed esportazioni.'])}
<h3>Promemoria e widget</h3>
<p>Queste funzioni dell’app installata sono facoltative. Per funzionare anche ad app chiusa salvano alcuni dati <b>non cifrati</b> nello spazio privato dell’app. Il titolare non li riceve.</p>
${ul(['<b>Promemoria del sonno «Quando riprendo il telefono»</b> (solo Android): circa ogni 15 minuti l’app controlla se lo schermo è in uso. Salva l’ora dell’ultimo uso, dopo quante ore avvisarti, il testo dell’avviso e le date dell’ultimo avviso e dell’ultima registrazione del sonno. Si cancellano quando spegni il promemoria.',
 '<b>Widget:</b> sono spenti finché non li attivi in «Account e backup». Salvano, per 14 giorni, quante voci hai in agenda e quante abitudini hai completato, più i voti della ruota della vita e la loro media.',
 '<b>Titoli e importi nei widget:</b> solo se attivi una seconda opzione, salvano anche fino a 4 titoli dell’agenda al giorno e il totale delle uscite del mese. Chi guarda la schermata Home può leggerli. Le voci di Salute, ciclo compreso, compaiono sempre come «Una voce di Salute».',
 '<b>Schermata di blocco:</b> i widget mostrano solo conteggi e media, mai titoli o importi.',
 '<b>Cancellazione:</b> i dati dei widget si cancellano quando spegni l’opzione, togli «Resta collegato», esci o elimini l’account. Togliere il widget dallo schermo non basta.'])}
<h2>3. Dati che il titolare può ricevere</h2>
<p>${sy?`Sono gli unici dati che possono arrivare al titolare. Non comprendono mai, in forma leggibile, ciò che hai scritto nell’app, a meno che tu non lo inserisca in un messaggio.`:`Sono gli unici dati che possono arrivare al titolare. Non comprendono mai ciò che hai scritto nell’app, a meno che tu non lo inserisca in un messaggio.`}</p>
${tab('Dati ricevuti, scopo e base giuridica',['Quando','Quali dati','Perché e con quale base giuridica','Per quanto tempo'],[
 ['Scrivi al titolare','Indirizzo email, nome e contenuto del messaggio','Risponderti: richiesta che arriva da te (art. 6, par. 1, lett. b). Se eserciti un diritto: obbligo di legge (lett. c)','12 mesi dall’ultima risposta. Le richieste sui diritti fino a 5 anni, per poter dimostrare di aver risposto'],
 ['Apri la versione web o questa pagina su internet',`Indirizzo IP, data e ora, tipo di browser, file richiesti. ${sy?'Li tratta':'Li registra'} il fornitore di hosting`,'Consegnare le pagine e proteggerle da abusi: legittimo interesse (lett. f)',sy?'WHOLE non tiene registri degli accessi. Cloudflare segue i tempi della propria informativa':T.hostingLog],
 ['Scarichi l’app da uno store o lasci una recensione','Numeri complessivi di download; rapporti sugli errori, se hai scelto di condividerli nelle impostazioni del telefono; recensione e nome pubblico','Capire se l’app funziona e rispondere alle recensioni: legittimo interesse (lett. f)','Secondo le regole dello store; il titolare non ne crea archivi propri']])}
<p>Per i dati della sezione 2 la base giuridica è fornirti le funzioni che hai chiesto (art. 6, par. 1, lett. b). ${sy?`L’elaborazione avviene sul dispositivo, sotto il tuo controllo. Per la sincronizzazione vale quanto scritto qui sotto.`:`L’elaborazione avviene sul dispositivo, sotto il tuo controllo.`}</p>
<p>Quando la base è il legittimo interesse puoi opporti: vedi la sezione 9.</p>
${sy?`<h3>Sincronizzazione e condivisione</h3>
<p>Sono funzioni facoltative, <b>spente finché non le accendi tu</b>. Servono a tenere aggiornati i tuoi dispositivi e a usare un gruppo di spesa o un conto insieme ad altre persone. I dati vengono cifrati sul tuo dispositivo prima di partire e la chiave non arriva mai al server.</p>
${tab('Che cosa c’è sul server',['Che cosa','In quale forma','Per quanto tempo'],[
 ['Voci, importi, foto, nomi di persone, gruppi, conti e dispositivi; rubrica e inviti','Solo cifrati: né il titolare né il fornitore possono leggerli','Finché tieni accesa la funzione'],
 ['Codici casuali di archivi, voci e dispositivi; ora dell’ultima modifica; numero e dimensione delle voci','Leggibili, ma senza nomi o contenuti','Come sopra. Delle voci eliminate resta un segnaposto senza contenuto'],
 ['Accessi: ruolo di chi partecipa, data di ingresso, ultimo uso','Leggibili, collegati a un codice e non a un nome','Fino alla revoca o alla cancellazione'],
 ['Codici di invito','Validi una volta sola','30 minuti per un dispositivo, 7 giorni per gruppi e conti'],
 ['Indirizzo IP','Usato al momento per limitare gli abusi','WHOLE non lo salva. Il fornitore di rete lo tratta per far funzionare e proteggere il servizio']])}
<p><b>Basi giuridiche.</b> La sincronizzazione parte solo con il tuo consenso (art. 6, par. 1, lett. a, e art. 9, par. 2, lett. a). Per l’area Salute il consenso è separato e facoltativo. Per i gruppi, i conti condivisi e la rubrica la base è fornirti la funzione che hai chiesto (art. 6, par. 1, lett. b). La protezione dagli abusi si basa sul legittimo interesse (lett. f).</p>
<p><b>Attenzione alle altre sezioni.</b> Anche spese mediche, note, abitudini, propositi e impegni possono rivelare qualcosa sulla tua salute. Si sincronizzano con il primo consenso: se non vuoi, non accendere la funzione o non scrivere lì quelle informazioni.</p>
<p><b>Come ci ripensi.</b> Puoi ritirare i consensi quando vuoi da «Account e backup». Con «Ritira il consenso sulla salute» l’area Salute viene tolta dal server appena c’è rete e il resto continua. Con «Su tutti, e cancella dal server» si cancella tutta la copia. Ciò che è avvenuto prima resta lecito. Ogni consenso e ogni ritiro vengono salvati con testo, versione, data e ora: li trovi in «Account e backup» → «I tuoi consensi».</p>
<p><b>Rubrica delle persone.</b> Quando una persona usa un tuo codice, o tu usi il suo, i due account aprono un canale cifrato, così gli inviti successivi arrivano senza un nuovo codice. Contiene i due nomi, un codice casuale per ciascuno, gli inviti e le risposte. Il server non può leggerli, ma può vedere che gli stessi accessi usano lo stesso canale. Ogni invito va accettato: nessuno viene aggiunto da solo. «Togli dalla rubrica» cancella il canale dal server per entrambi; i gruppi e i conti già condivisi restano. Se il codice non viene usato, l’app cancella il canale vuoto dopo 7 giorni, alla prima apertura con la rete.</p>
<p><b>Se condividi.</b> Chi inviti in un gruppo vede e modifica nomi, spese e pagamenti del gruppo. Chi inviti in un conto ne vede nome, saldo e movimenti, e può modificarli solo se glielo permetti. Se togli l’accesso, quella persona non riceve più niente ma può conservare ciò che ha già ricevuto.</p>
`:''}<h2>4. Chi altro può trattare i dati</h2>
${ul([`<b>Apple e Google</b>, che gestiscono App Store e Google Play. Trattano i dati del tuo account e dei download come titolari autonomi: ${x('https://www.apple.com/it/legal/privacy/','privacy di Apple')}, ${x('https://policies.google.com/privacy?hl=it','privacy di Google')}.`,
 `<b>Hosting</b> della versione web e di questa pagina: ${sy?'Cloudflare, Inc. (Stati Uniti), lo stesso fornitore del server di sincronizzazione':T.hosting}. ${sy?'Nelle pagine non ci sono':'Non riceve'} i dati che scrivi nell’app.`,
 `<b>Casella email</b> usata per risponderti: ${T.posta}.`,...(sy?[
 `<b>Cloudflare, Inc.</b> (Stati Uniti), che ospita il server di sincronizzazione come responsabile del trattamento e conserva solo dati cifrati e dati tecnici: ${x('https://www.cloudflare.com/privacypolicy/','privacy di Cloudflare')}, ${x('https://www.cloudflare.com/gdpr/subprocessors/','elenco dei suoi fornitori')}.`,
 '<b>Le persone che inviti</b> in un gruppo o in un conto condiviso, per i soli dati di quel gruppo o conto.']:[])])}
<p>I dati possono essere comunicati alle autorità quando la legge lo impone. ${sy?`Il titolare, però, può consegnare solo ciò che ha: al massimo copie cifrate che non può aprire e i dati tecnici della sezione 3.`:`Il titolare, però, può consegnare solo ciò che ha: non i dati che hai scritto nell’app.`}</p>
<h2>5. Quando i dati escono dal dispositivo</h2>
<p>Succede solo con un tuo gesto:</p>
${ul([...(sy?['<b>Sincronizzazione e condivisione:</b> una copia cifrata passa dal server descritto nella sezione 3.']:[]),'<b>Backup completo:</b> un file cifrato, che si apre con la password o con il codice di recupero.',
 '<b>File leggibile, CSV, calendario, riepiloghi, codice di recupero salvato in un file e backup della sola Finanza senza password:</b> non sono cifrati. Chi ottiene il file può leggerlo.',
 '<b>Copia e condividi:</b> il contenuto passa agli appunti o all’app che scegli tu.',
 `<b>Link esterni:</b> se apri un grafico o la scheda di un titolo, il sito vede il tuo indirizzo IP e il codice del titolo. I siti sono ${x('https://www.tradingview.com/privacy-policy/','TradingView')} e ${x('https://www.justetf.com/','justETF')}. Lo stesso vale per i link che inserisci tu. Ogni sito ha la propria informativa.`,
 '<b>Cartelle sincronizzate:</b> se salvi un backup in una cartella collegata a un servizio come iCloud o Google Drive, il file arriva anche lì.',
 '<b>Copie del telefono:</b> nell’app installata i tuoi dati sono esclusi dalle copie su iCloud e su Google. Su Android possono passare a un nuovo telefono solo con il trasferimento diretto tra i due dispositivi. Se usi la versione web, dipende dal browser e dalle impostazioni del telefono.',
 '<b>File su Android:</b> nell’app installata backup ed esportazioni finiscono nella cartella Documenti → WHOLE. Se la sincronizzi con un servizio online, i file arrivano anche lì.'])}
<h2>6. Trasferimenti fuori dall’Unione europea</h2>
<p>${sy?`Gli archivi della sincronizzazione sono creati nell’Unione europea. Cloudflare è però un’azienda statunitense: la rete può ricevere la richiesta in un altro Paese e il codice dell’archivio può essere registrato fuori dall’Unione per fatturazione e assistenza.`:`Il titolare non trasferisce all’estero i dati che scrivi nell’app, perché non li riceve.`} I fornitori della sezione 4 possono trattare i propri dati anche fuori dallo Spazio economico europeo, per esempio negli Stati Uniti. In questi casi il trasferimento si basa su una decisione di adeguatezza o sulle clausole contrattuali standard della Commissione europea (artt. 45 e 46 del GDPR). Puoi chiedere al titolare quali garanzie si applicano.</p>
<h2>7. Per quanto tempo restano e come si cancellano</h2>
${ul([...(sy?['<b>Copia sul server:</b> si cancella con «Su tutti, e cancella dal server», oppure scegliendo «Cancella anche dal server» quando elimini l’account. Se manca la rete, l’app riprova quando la riapri su quel dispositivo. Le copie tecniche del fornitore per il ripristino durano fino a 30 giorni. Un archivio che nessuno apre da circa un anno si cancella da solo.','«Solo su questo dispositivo» ferma gli aggiornamenti ma non cancella la copia sul server.']:[]),'I dati nell’app restano finché non li cancelli tu. Una voce eliminata può restare nelle copie interne, sempre cifrate, finché non viene sostituita: l’app tiene le ultime 7, al massimo una al giorno.',
 'Con <b>Account e backup → Elimina l’account</b> cancelli subito dal dispositivo account, voci, immagini e copie interne.',
 'I file che hai salvato o condiviso fuori dall’app vanno cancellati da te, dove li hai messi.',
 'Disinstallare l’app o cancellare i dati del browser elimina i dati: senza un backup non si possono recuperare. Su iPhone si cancella anche la cartella Backup dell’app; su Android i file in Documenti → WHOLE restano, finché non li elimini tu.',
 'I messaggi inviati al titolare si cancellano su richiesta, salvo obblighi di legge.'])}
<h2>8. Come sono protetti</h2>
<p>Voci, foto e copie interne sono cifrate (AES-GCM a 256 bit) con una chiave protetta dalla tua password. Restano leggibili sul dispositivo il nome dell’account e le date di creazione e di ultimo accesso e, solo se attivi quelle funzioni, i dati di promemoria e widget descritti nella sezione 2. Se scegli «Resta collegato», chi usa il tuo dispositivo sbloccato può aprire l’app: puoi togliere l’opzione o impostare un PIN.</p>
<p>Nessuno può recuperare la password al posto tuo. ${sy?`Se perdi sia la password sia il codice di recupero, i dati non si possono più aprire, nemmeno quelli sul server.`:`Se perdi sia la password sia il codice di recupero, i dati non si possono più aprire.`}</p>
<h2>9. I tuoi diritti</h2>
<p>Hai diritto di accedere ai tuoi dati, correggerli, cancellarli, limitarne l’uso, riceverli in un formato leggibile da altri programmi e opporti al trattamento (articoli da 15 a 22 del GDPR).</p>
${ul(['<b>Per i dati nell’app</b> puoi fare tutto da solo: modifica o elimina le singole voci, esportale da «Account e backup», elimina l’account. Il titolare non può farlo al posto tuo, perché non ha accesso.',
 `<b>Per i dati ricevuti dal titolare</b> scrivi a ${mail}. Riceverai una risposta entro un mese. Nei casi complessi il termine può essere prorogato di altri due mesi: in quel caso ti verrà detto entro il primo. È gratuito.`])}
<p>Non vengono prese decisioni automatizzate con effetti giuridici su di te. Le previsioni e i suggerimenti dell’app sono calcoli eseguiti sul tuo dispositivo.</p>
${sy?`<p><b>Per la copia sul server</b> puoi fare tutto dall’app. Il titolare vede solo codici casuali: non può sapere quale archivio è il tuo né leggerlo, quindi da solo non può trovarlo, correggerlo o consegnartelo (art. 11 del GDPR). Se non hai più nessun dispositivo collegato, scrivi: ti dirà che cosa si può fare.</p>
`:''}<h3>Reclamo al Garante</h3>
<p>Se pensi che i tuoi dati siano trattati in modo scorretto puoi presentare reclamo al Garante per la protezione dei dati personali, Piazza Venezia 11, 00187 Roma: ${x('https://www.garanteprivacy.it/it/diritti/come-agire-per-tutelare-i-tuoi-dati-personali/reclamo','istruzioni e modello')}. Se vivi in un altro Paese dell’Unione puoi rivolgerti all’autorità locale.</p>
<h2>10. Minori</h2>
<p>WHOLE non è pensata per chi ha meno di 14 anni. Se hai meno di 14 anni, usala solo con un genitore o con chi ne fa le veci.${sy?' Sotto i 14 anni il consenso alla sincronizzazione deve darlo un genitore.':''}</p>
<h2>11. Modifiche</h2>
<p>Se questa informativa cambia, qui troverai la nuova versione con la data. Se i cambiamenti sono importanti, per esempio se un giorno alcuni dati dovessero uscire dal dispositivo, l’app ti avviserà prima e, dove serve, ti chiederà il consenso.</p>`};
 // `avviso`: aumentalo solo quando una modifica è importante (e pubblicala almeno 30 giorni prima che valga). Chi ha già un account vede una striscia che invita a rileggere i termini.
 const termini={titolo:'Termini e condizioni',ver:'0.2',data:'29 dicembre 2026',avviso:1,sync:{ver:'0.3',data:'29 dicembre 2026',avviso:2},html:(store,sy)=>`
<p>Queste sono le regole per usare WHOLE. Creando un account le accetti. Se non sei d’accordo, non creare l’account.</p>
<h2>In breve</h2>
${ul(['WHOLE è <b>gratuita</b>: oggi non ci sono pagamenti, abbonamenti o acquisti nell’app.',
 'I dati stanno sul tuo dispositivo e <b>il backup dipende da te</b>. Se perdi sia la password sia il codice di recupero, nessuno può recuperarli.',
 'WHOLE ti aiuta a tenere in ordine le informazioni. <b>Non sostituisce</b> il medico, il commercialista o il consulente finanziario.',
 'Puoi smettere quando vuoi ed eliminare l’account dall’app.',
 'Questi termini non limitano i diritti che la legge riconosce ai consumatori.'])}
<h2>1. Chi fornisce WHOLE</h2>
<p>WHOLE è sviluppata e fornita da ${T.nome}, ${T.indirizzo}, presente su App Store e Google Play come ${T.store}. In questi termini è «lo sviluppatore».</p>
<p>Per domande, segnalazioni o reclami: ${mail}, telefono ${T.telefono}.</p>
<h2>2. Che cos’è WHOLE</h2>
<p>WHOLE è un’app personale per annotare e organizzare studio, lavoro, spese, benessere, relazioni, impegni e abitudini. Funziona sul tuo dispositivo, anche senza internet. ${sy?'La sincronizzazione tra dispositivi e la condivisione con altre persone sono facoltative e passano da un server che conserva solo dati cifrati.':'Non ha un server, non sincronizza i dati tra dispositivi e non ne conserva copie altrove.'}</p>
<p>Alcune funzioni, come widget e promemoria, esistono solo nell’app installata e dipendono dal tuo telefono.</p>
<h2>3. Chi può usarla</h2>
<p>Puoi usare WHOLE se hai almeno 14 anni. Se hai meno di 18 anni, leggi questi termini con un genitore o con chi ne fa le veci e usa l’app con il suo consenso.</p>
<h2>4. Account, password e backup</h2>
${ul([(sy?'L’account esiste solo sui dispositivi in cui lo crei o lo colleghi.':'L’account esiste solo sul dispositivo in cui lo crei.')+' Non serve un’email e puoi usare un nome inventato.',
 'Conserva al sicuro la password e il codice di recupero. Lo sviluppatore non li conosce e non può reimpostarli.',
 'Fai backup regolari e conservali anche fuori dal dispositivo. Se lo perdi, si rompe, cancelli i dati del browser o disinstalli l’app, senza un backup i dati sono persi.',
 'Se altre persone usano il tuo dispositivo, togli «Resta collegato» o imposta un PIN.',
 'Puoi eliminare l’account in qualsiasi momento da «Account e backup». L’eliminazione è immediata e non si può annullare.'])}
${sy?`<h3>Sincronizzazione e condivisione</h3>
${ul(['<b>Non è un backup.</b> Se cancelli o modifichi qualcosa, succede su tutti i dispositivi. Continua a fare i backup.',
 'Se due dispositivi cambiano la stessa voce, resta la modifica più recente.',
 'Chi ha un tuo codice di invito può entrare: mandalo solo alla persona giusta. Chi lo usa entra anche nella tua rubrica e può mandarti altri inviti: decidi tu se accettarli.',
 'In un gruppo di spesa tutti possono modificare. In un conto condiviso decidi tu chi vede e chi modifica, e puoi togliere l’accesso quando vuoi.',
 'Quello che una persona ha già ricevuto resta sul suo dispositivo anche dopo la revoca. Condividi solo ciò che hai il diritto di condividere.',
 'La funzione può avere limiti di spazio e interruzioni. Se venisse chiusa, un avviso nell’app te lo dirà almeno 30 giorni prima, salvo urgenze di legge o di sicurezza. I dati sui tuoi dispositivi restano.'])}
`:''}<h2>5. Prezzo e pagamenti</h2>
<p>Questa versione di WHOLE è gratuita. Non contiene pubblicità, acquisti nell’app o abbonamenti, e non ti chiede dati di pagamento. Restano a tuo carico solo i costi della connessione, se il tuo operatore li applica.</p>
<p>Se in futuro ci saranno funzioni a pagamento, prima dell’acquisto vedrai il prezzo finale, la durata, l’eventuale rinnovo e come disdire. <b>Non ti verrà addebitato nulla senza un acquisto confermato da te</b>, e questi termini verranno aggiornati prima. Avrai anche 14 giorni per ripensarci, nei casi previsti dalla legge: vedi <a href="recesso.html" data-legale="recesso">Diritto di recesso</a>.</p>
<h2>6. Che cosa puoi fare con l’app</h2>
<p>Lo sviluppatore ti concede una licenza personale, gratuita, non esclusiva e non trasferibile per usare WHOLE sui tuoi dispositivi. Il codice, la grafica, il nome e il marchio WHOLE restano dello sviluppatore o di chi gliene ha concesso l’uso.</p>
<p><b>Quello che scrivi resta tuo.</b> Lo sviluppatore non acquista alcun diritto sui tuoi contenuti.</p>
<p>Ti chiediamo di non:</p>
${ul(['usare WHOLE per attività illegali o per violare i diritti di altre persone;',
 'registrare dati di altri senza una buona ragione, o condividerli senza che siano d’accordo quando serve;',
 'rivendere l’app, distribuirne copie modificate o presentarla come tua;',
 'aggirare le protezioni dell’app per entrare nei dati di un’altra persona.'])}
<p>Restano validi gli usi del software che la legge ti consente comunque e le licenze dei componenti di terzi, come i caratteri tipografici.</p>
<h2>7. Che cosa WHOLE non è</h2>
${ul(['<b>Non è un dispositivo medico.</b> Non fa diagnosi, non controlla la tua salute e non sostituisce il medico. Non cambiare una cura in base a ciò che vedi nell’app. In caso di emergenza chiama il 112.',
 '<b>Non è un metodo contraccettivo.</b> Le previsioni del ciclo e dei giorni fertili sono stime basate sulle date che inserisci e possono essere sbagliate.',
 '<b>Non è consulenza finanziaria, fiscale o legale.</b> Saldi, rate, rendimenti, detrazioni e riepiloghi per il 730 sono calcoli indicativi sui dati che inserisci. Verificali con la banca, un CAF o un professionista prima di decidere o dichiarare.',
 '<b>Non è un personal trainer o un nutrizionista.</b> Se hai una malattia, un infortunio o una gravidanza, chiedi al medico prima di seguire un programma.',
 '<b>Non è una sveglia di sicurezza.</b> Promemoria e scadenze possono arrivare in ritardo o non arrivare, per esempio con il risparmio energetico. Non affidarti solo a loro per farmaci, pagamenti o impegni importanti.'])}
<h2>8. Aggiornamenti e fine del servizio</h2>
<p>Lo sviluppatore può correggere errori e aggiungere, cambiare o togliere funzioni, per esempio per motivi di sicurezza, per rispettare la legge o le regole degli store, o per migliorare l’app. Fa il possibile perché WHOLE funzioni bene, ma non può garantire che sia sempre priva di errori o compatibile con ogni dispositivo.</p>
<p>Se WHOLE non venisse più distribuita, lo sviluppatore cercherà di avvisarti nell’app almeno 30 giorni prima, così puoi esportare i dati. Finché resta installata e il sistema la supporta, l’app continua ad aprirsi${sy?' anche senza la sincronizzazione':', perché non dipende da un server'}.</p>
<p>Puoi smettere di usare WHOLE in qualsiasi momento, senza costi e senza doverlo comunicare.</p>
<h2>9. Responsabilità</h2>
<p>Nei limiti consentiti dalla legge, e tenendo conto che l’app è gratuita, lo sviluppatore non risponde dei danni che dipendono da:</p>
${ul(['perdita di password, codice di recupero, dispositivo o file di backup;',
 'dati inseriti in modo sbagliato o incompleto;',
 'decisioni prese basandosi solo sui calcoli, sulle stime o sui promemoria dell’app;',
 'file esportati, copiati o condivisi da te;',
 'siti e servizi di altri che apri dall’app, come TradingView e justETF, che hanno le proprie condizioni;',
 'guasti del dispositivo, del sistema operativo o della rete, e altri eventi fuori dal suo controllo.'])}
<p><b>Niente in questi termini esclude o limita</b> la responsabilità dello sviluppatore per dolo o colpa grave, per morte o danni alla persona causati da una sua azione o omissione, o in ogni altro caso in cui la legge non lo permette. Se sei un consumatore restano validi tutti i diritti del Codice del consumo, comprese le garanzie sui contenuti e servizi digitali quando si applicano.</p>
<h2>10. Se hai scaricato l’app da uno store</h2>
<p>Valgono anche le condizioni di App Store o Google Play che hai accettato con il tuo account. Questo contratto è però tra te e lo sviluppatore: Apple e Google non sono responsabili dell’app né della sua assistenza.</p>
<p>Per la versione App Store vale inoltre quanto segue:</p>
${ul(['puoi usare l’app sui dispositivi Apple che possiedi o controlli, secondo le regole d’uso dell’App Store, comprese quelle su «In famiglia» e sugli acquisti per volumi;',
 'manutenzione, assistenza e garanzie spettano allo sviluppatore. Se l’app non rispetta una garanzia applicabile puoi avvisare Apple, che rimborsa il prezzo eventualmente pagato. Nei limiti di legge, Apple non ha altri obblighi di garanzia;',
 'i reclami sull’app o sul suo uso, compresi quelli su sicurezza, conformità alla legge, privacy, tutela dei consumatori e proprietà intellettuale, vanno rivolti allo sviluppatore e non ad Apple;',
 'dichiari di non trovarti in un Paese sotto embargo degli Stati Uniti o da loro indicato come sostenitore del terrorismo, e di non essere in una lista statunitense di soggetti vietati o limitati;',
 'mentre usi l’app rispetti anche i contratti che hai con altri, per esempio con il tuo operatore telefonico;',
 'Apple e le sue società controllate sono terzi beneficiari di questi termini e, dopo la tua accettazione, possono farli valere nei tuoi confronti.'])}
<h2>11. Modifiche ai termini</h2>
<p>Lo sviluppatore può cambiare questi termini per un motivo valido: una nuova legge, una regola degli store, una funzione nuova o cambiata, una correzione. La versione e la data in cima al testo ti dicono qual è quella in vigore.</p>
<p>Se la modifica è importante, un avviso nell’app ti invita a leggerla <b>almeno 30 giorni prima</b> che valga per te, salvo che la legge o la sicurezza richiedano tempi più brevi. Se non sei d’accordo puoi esportare i dati ed eliminare l’account, senza costi. Una modifica non può farti pagare qualcosa che non hai acquistato né togliere diritti già maturati.</p>
<h2>12. Legge applicabile e foro</h2>
<p>Questi termini sono regolati dalla legge italiana. Se sei un consumatore e vivi in un altro Paese, mantieni anche le tutele obbligatorie previste dalla legge di quel Paese.</p>
<p>Se c’è un problema, scrivi prima allo sviluppatore: spesso si risolve così. Se sei un consumatore, per le controversie è competente il <b>giudice del luogo in cui hai la residenza o il domicilio</b> (art. 66-bis del Codice del consumo). Puoi anche rivolgerti a un organismo di risoluzione alternativa delle controversie. Se non sei un consumatore valgono le regole ordinarie.</p>
<h2>13. Altre regole</h2>
<p>Se una parte di questi termini non fosse valida, il resto resta in vigore. Il modo in cui vengono trattati i dati è spiegato nella <a href="privacy.html" data-legale="privacy">Privacy policy</a>.</p>`};
 // Diritto di recesso (artt. 49-59 Codice del consumo). Finché l'app è gratuita spiega solo come smettere; le altre parti valgono dal primo acquisto.
 // Prima di attivare i pagamenti va riletto: chi vende (store o sviluppatore), tipo di prodotto e, se si vende dal sito, pulsante «Recedere dal contratto qui» (art. 54-bis).
 const recesso={titolo:'Diritto di recesso',ver:'0.1',data:'29 dicembre 2026',html:()=>`
<p>Il diritto di recesso ti permette di ripensarci dopo un acquisto a distanza, senza dare spiegazioni. Qui trovi quando si applica a WHOLE e come usarlo.</p>
<h2>In breve</h2>
${ul(['<b>Oggi WHOLE è gratuita</b>: non c’è nulla da pagare né da farsi rimborsare. Puoi smettere quando vuoi.',
 'Se un giorno comprerai qualcosa in WHOLE, avrai <b>14 giorni</b> per ripensarci, salvo le eccezioni della sezione 4.',
 'Disdire un abbonamento e recedere sono due cose diverse: vedi la sezione 5.'])}
<h2>1. Finché WHOLE è gratuita</h2>
<p>Puoi smettere in qualsiasi momento, senza motivo, senza costi e senza comunicarlo. Per cancellare i dati usa «Account e backup» → «Elimina l’account». Disinstallare l’app non basta sempre a cancellare i backup che hai salvato altrove.</p>
<p>Le sezioni da 2 a 6 varranno dal giorno in cui ci saranno acquisti. Questa pagina verrà aggiornata prima.</p>
<h2>2. I 14 giorni</h2>
<p>Se compri come consumatore puoi recedere entro 14 giorni dal giorno in cui concludi il contratto (art. 52 del Codice del consumo). Non devi spiegare perché e non ci sono penali. Basta inviare la comunicazione prima che il termine scada.</p>
<p>Se non ti fosse stato detto che hai questo diritto, il termine si allungherebbe di 12 mesi (art. 53).</p>
<h2>3. Come recedere</h2>
${ul(['<b>Acquisti su App Store:</b> dal tuo Apple Account apri la cronologia acquisti, scegli l’ordine e usa l’opzione per recedere. Trovi tutto nelle '+x('https://www.apple.com/legal/internet-services/itunes/it/terms.html','condizioni di Apple')+'.',
 '<b>Acquisti su Google Play:</b> usa il modulo o i contatti indicati nei '+x('https://play.google.com/intl/it_it/about/play-terms/','termini di Google Play')+'.',
 `<b>Acquisti fatti direttamente dallo sviluppatore:</b> oggi non sono possibili. Se lo diventassero, troveresti anche un pulsante per recedere online. Potrai comunque scrivere a ${mail}, con il modulo qui sotto o con parole tue, e riceverai una conferma con data e ora.`])}
<p>Negli store il pagamento e il rimborso sono gestiti da Apple o da Google. Se hai difficoltà, scrivi a ${mail}.</p>
<h2>4. Quando il recesso non vale o vale in parte</h2>
${ul(['<b>Contenuti digitali disponibili subito.</b> Perdi il diritto di recesso solo se hai dato il consenso espresso a iniziare subito, hai riconosciuto che così lo perdi e hai ricevuto la conferma dell’acquisto (art. 59, comma 1, lett. o).',
 '<b>Servizi già iniziati su tua richiesta.</b> Puoi ancora recedere, ma può esserti chiesta la parte di prezzo per i giorni già usati (art. 57, comma 3). Se il servizio è stato completato, il recesso può non valere più (art. 59, comma 1, lett. a).',
 '<b>Acquisti per lavoro o per la tua attività.</b> Il diritto di recesso di legge riguarda solo i consumatori.'])}
<p>Se un acquisto rientra in uno di questi casi, dovrà esserti detto prima di pagare. Se qualcosa non funziona restano sempre valide le garanzie di legge, anche dopo i 14 giorni.</p>
<h2>5. Disdire non è recedere</h2>
${ul(['<b>Recedere</b>, entro 14 giorni, scioglie il contratto e dà diritto al rimborso, tolto quanto previsto dalla sezione 4.',
 '<b>Disdire</b> un abbonamento, quando vuoi, ferma i rinnovi successivi. Di solito resta attivo fino alla fine del periodo già pagato. Si fa dalle impostazioni degli abbonamenti dello store.'])}
<p>Eliminare l’account o disinstallare WHOLE non disdice un abbonamento comprato in uno store.</p>
<h2>6. Rimborso</h2>
<p>Il rimborso arriva entro 14 giorni da quando comunichi il recesso, con lo stesso metodo di pagamento e senza spese per te (art. 56). Dopo il recesso le funzioni a pagamento si disattivano. I dati che hai scritto restano tuoi.</p>
<h2>7. Modulo di recesso tipo</h2>
<p>È il modulo previsto dalla legge (allegato I, parte B, del Codice del consumo). Non è obbligatorio usarlo. Serve per gli acquisti fatti direttamente dallo sviluppatore: per gli store segui la sezione 3.</p>
<div class="modulo">
<p>(Compilare e restituire il presente modulo solo se si desidera recedere dal contratto)</p>
<p>Destinatario: ${T.nome}, ${T.indirizzo}, ${mail}</p>
<p>Con la presente io/noi (*) notifichiamo il recesso dal mio/nostro (*) contratto di vendita dei seguenti beni/servizi (*): ……………………</p>
<p>Ordinato il (*)/ricevuto il (*): ……………………</p>
<p>Nome del/dei consumatore(i): ……………………</p>
<p>Indirizzo del/dei consumatore(i): ……………………</p>
<p>Firma del/dei consumatore(i) (solo se il presente modulo è notificato in versione cartacea): ……………………</p>
<p>Data: ……………………</p>
<p>(*) Cancellare la dicitura inutile.</p>
</div>
<p>Le altre regole sono nei <a href="termini.html" data-legale="termini">Termini e condizioni</a>. Come vengono usati i dati che invii è spiegato nella <a href="privacy.html" data-legale="privacy">Privacy policy</a>.</p>`};
 // Cookie policy (art. 122 del Codice privacy, linee guida del Garante del 10 giugno 2021). Un test confronta l'elenco con ciò che l'app salva davvero nel browser.
 const cookie={titolo:'Cookie policy',ver:'0.1',data:'31 dicembre 2026',html:(store,sy)=>`
<p>Qui trovi che cosa WHOLE salva nel browser o nel telefono, a che cosa serve e quanto dura.</p>
<h2>In breve</h2>
${ul(['<b>WHOLE non usa cookie.</b> Non ci sono nemmeno statistiche, pixel, pubblicità o altri strumenti che ti seguono.',
 'Per funzionare salva i tuoi dati e i file dell’app nella memoria del tuo dispositivo. Sono strumenti tecnici: senza, l’app non potrebbe aprirsi né ricordare quello che scrivi.',
 'Per questo non vedi un banner da accettare: non c’è nulla per cui serva il tuo consenso.'])}
<h2>1. Che cosa sono</h2>
<p>I cookie sono piccoli testi che un sito salva nel browser e che il browser rimanda al sito a ogni visita. Esistono anche altri modi per salvare dati sul dispositivo, come l’archivio e la cache del browser. Le regole sono le stesse: se servono solo a far funzionare ciò che hai chiesto basta informarti, altrimenti serve il tuo consenso (art. 122 del Codice in materia di protezione dei dati personali).</p>
<h2>2. Che cosa salva WHOLE</h2>
<p>Sono tutti strumenti <b>tecnici</b> e di <b>prima parte</b>: li crea WHOLE e li può leggere solo WHOLE, da questo indirizzo o da questa app. A differenza dei cookie, non vengono inviati da soli a nessun server.</p>
${tab('Strumenti tecnici usati da WHOLE',['Strumento','A che cosa serve','Quanto dura'],[
 ['Archivio del browser «whole3», parte «acc»','Riconoscere il tuo account: nome, date di creazione e ultimo accesso, chiave protetta dalla password','Finché non elimini l’account'],
 ['«whole3», parte «rec»','Conservare voci, impostazioni e voti, cifrati','Finché non elimini la voce o l’account'],
 ['«whole3», parte «file»','Conservare foto degli scontrini e copertine, cifrate','Finché non le elimini'],
 ['«whole3», parte «snap»','Tenere copie interne cifrate, per rimediare a un errore','Le ultime 7, al massimo una al giorno'],
 ['«whole3», parte «ses»',`«Resta collegato» e cartella dei backup, se li usi${sy?'; cancellazioni dal server ancora da completare':''}`,`Fino a quando esci o togli l’opzione${sy?'; le cancellazioni, finché non sono completate':''}`],
 ['Archivio locale del browser, voci che iniziano con «w3:»','Sostituire «whole3» se il browser non lo permette. Contiene gli stessi dati, con la stessa cifratura','Come sopra. Di solito non viene usato'],
 ['Cache «whole3-…» e service worker','Aprire WHOLE anche senza internet. Contengono solo i file dell’app, nessun tuo dato','La cache cambia a ogni versione. Entrambi restano finché non cancelli i dati del sito']])}
<p>L’archivio «whole3» viene creato, vuoto, già alla prima apertura. La cache e il service worker esistono solo nella versione web.</p>
<p>Nell’app installata, promemoria e widget salvano altri dati solo se li attivi: sono descritti nella sezione 2 della <a href="privacy.html" data-legale="privacy">Privacy policy</a>.</p>
<h2>3. Strumenti di altri</h2>
<p>WHOLE non carica contenuti da altri siti: caratteri, icone e codice sono dentro l’app. Nessuna altra azienda salva o legge dati sul tuo dispositivo tramite WHOLE.</p>
${ul([...(sy?['<b>Cloudflare</b> ospita le pagine e il server di sincronizzazione. WHOLE non gli chiede di usare cookie. Se un giorno servisse un suo cookie di sicurezza, lo troverai prima in questa pagina.']:[]),
 '<b>Link esterni:</b> se apri un grafico, la scheda di un titolo o un link che hai inserito tu, vai su un altro sito, che può usare i propri cookie e ha la propria informativa.'])}
<h2>4. Come cancellarli</h2>
${ul(['<b>Tutti i tuoi dati:</b> «Account e backup» → «Elimina l’account». I file dell’app nella cache restano, ma non contengono nulla di tuo.',
 '<b>Solo «Resta collegato»:</b> togli l’opzione o esci dall’account.',
 '<b>Tutto, compresi i file dell’app:</b> cancella i dati del sito dalle impostazioni del browser, oppure disinstalla l’app. <b>Fai prima un backup:</b> senza, i dati non si recuperano.'])}
<p>Se il browser blocca ogni archivio, WHOLE si apre ma perde tutto quando la chiudi. L’app ti avvisa.</p>
<h2>5. Se qualcosa cambia</h2>
<p>Prima di usare strumenti che non sono tecnici, WHOLE aggiornerà questa pagina e ti chiederà il consenso. Potrai rifiutare con la stessa facilità con cui accetti, e cambiare idea quando vuoi.</p>
<p>Titolare del trattamento: ${T.nome}. Per domande scrivi a ${mail}. I tuoi diritti e il reclamo al Garante sono spiegati nella <a href="privacy.html" data-legale="privacy">Privacy policy</a>.</p>`};
 // evidenzia i segnaposto ancora da compilare
 const segna=h=>h.replace(/\[[A-ZÀ-Ù][A-ZÀ-Ù0-9’' /]{4,}\]/g,m=>`<mark class="ph">${m}</mark>`);
 const BOZZA='<p class="bozza"><b>Bozza da far rivedere a un professionista.</b> Non è ancora il testo definitivo: le parti evidenziate sono da compilare.</p>';
 const doc={privacy,termini,recesso,cookie};
 // con l'indirizzo del server (js/core/sync-url.js) i testi parlano anche di sincronizzazione e cambiano versione da soli
 const conSync=()=>typeof SYNC_URL!=='undefined'&&!!SYNC_URL;
 const info=(k,sy=conSync())=>({...doc[k],...(sy?doc[k].sync:{})});
 const testo=(k,ed=EDIZIONE,sy=conSync())=>{const d=info(k,sy);return`${BOZZA}<p class="lver">Versione ${d.ver} · ${d.data}</p>${segna(d.html(ed==='store',sy))}`};
 return{doc,info,testo,mancanti:()=>Object.values(TITOLARE).filter(v=>v.startsWith('['))}})();
if(typeof module!=='undefined')module.exports=LEGALE;
