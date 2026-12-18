// WHOLE 2.0 · js/features/finanza/engine.js
// Motore della Finanza (ex finanza.html), ora nel documento principale.
// Tutto vive nello scope di finBoot: nessuna variabile globale in comune con il resto di WHOLE.
// finBoot(wrap) va chiamata una volta: inserisce il markup (FIN_HTML) in wrap e avvia il motore su #fin.
const FIN_HTML="<div id=\"fin\">\n<div class=\"fmain\">\n<div class=\"top\"><h1 hidden></h1><span id=\"st\">Solo su questo dispositivo</span> <button type=\"button\" data-open=\"c-bak\">Backup</button></div>\n<div id=\"ttl\"></div>\n<button id=\"shClose\" hidden>Chiudi ✕</button>\n<div id=\"ftoast\" hidden><span>Eliminato</span><button id=\"undo\">Annulla</button></div>\n<div id=\"fnav\" hidden></div>\n\n<div class=\"card fc\" id=\"c-tx\" data-k=\"out\"><h2>Nuovo movimento</h2>\n  <form id=\"fTx\" class=\"g2\">\n    <div class=\"seg full\"><button type=\"button\" data-k=\"out\" aria-pressed=\"true\">Spesa</button><button type=\"button\" data-k=\"in\" aria-pressed=\"false\">Entrata</button><button type=\"button\" data-k=\"tr\" aria-pressed=\"false\">Giroconto</button></div>\n    <label class=\"full\">Importo (€)<input id=\"mAmt\" class=\"amtin\" type=\"number\" inputmode=\"none\" step=\"0.01\" min=\"0\" placeholder=\"0,00\" required></label>\n    \n    <div id=\"calcPad\" class=\"calc-pad\"><div class=\"calc-head\"><span id=\"calcExpr\"></span><button type=\"button\" class=\"calc-done\" data-calcdone=\"1\">▾ Chiudi</button></div><div class=\"calc\">\n      <button type=\"button\" class=\"fn\" data-calc=\"C\">C</button><button type=\"button\" class=\"fn\" data-calc=\"⌫\">⌫</button><button type=\"button\" class=\"op\" data-calc=\"/\">÷</button><button type=\"button\" class=\"op\" data-calc=\"*\">×</button>\n      <button type=\"button\" data-calc=\"7\">7</button><button type=\"button\" data-calc=\"8\">8</button><button type=\"button\" data-calc=\"9\">9</button><button type=\"button\" class=\"op\" data-calc=\"-\">−</button>\n      <button type=\"button\" data-calc=\"4\">4</button><button type=\"button\" data-calc=\"5\">5</button><button type=\"button\" data-calc=\"6\">6</button><button type=\"button\" class=\"op\" data-calc=\"+\">+</button>\n      <button type=\"button\" data-calc=\"1\">1</button><button type=\"button\" data-calc=\"2\">2</button><button type=\"button\" data-calc=\"3\">3</button><button type=\"button\" class=\"eq\" data-calc=\"=\">=</button>\n      <button type=\"button\" class=\"z\" data-calc=\"0\">0</button><button type=\"button\" data-calc=\".\">,</button><button type=\"button\" class=\"ok\" data-calc=\"ok\">OK</button></div>\n    </div>\n    <label id=\"wTo\" hidden class=\"full\">Verso il conto<select id=\"mTo\"></select></label>\n    <label class=\"full\"><input id=\"mNote\" maxlength=\"60\" placeholder=\"Nota (facoltativa) · es. Netflix, Conad, Benzina\"></label>\n    <div id=\"wCatG\" class=\"full\"><div class=\"lbl\" style=\"margin-bottom:6px\">Categoria</div><div id=\"catGrid\" class=\"cgrid\"></div></div>\n    <label id=\"wCat\" hidden><span class=\"lt\">Categoria<i id=\"pvCat\" class=\"pv\"></i></span><select id=\"mCat\"></select></label>\n    <label id=\"wSub\" hidden>Sottocategoria<select id=\"mSub\"></select></label>\n    <div id=\"subGrid\" class=\"full\" hidden></div>\n    <details class=\"full mo\" id=\"mMore\"><summary><span id=\"mSum\"></span><span class=\"mo-t\">Più opzioni</span></summary><div class=\"g2\">\n      <label>Data<input id=\"mDate\" type=\"date\" required></label>\n      <label><span id=\"mAccL\">Conto</span><select id=\"mAcc\"></select></label><label class=\"full\">Etichette<input id=\"mTags\" list=\"tagList\" maxlength=\"60\" autocomplete=\"off\" placeholder=\"vacanza2027, casa\"></label><label class=\"full\">Foto dello scontrino<input type=\"file\" id=\"mPh\" accept=\"image/*\"></label><div id=\"mPhPv\" class=\"full\"></div><label class=\"full\" id=\"wFx\" style=\"flex-direction:row;align-items:center;gap:8px\"><input type=\"checkbox\" id=\"mFx\"> <span style=\"color:var(--ink);font-size:15px\">Spesa in valuta estera</span></label><div id=\"fxBox\" class=\"full g2\" hidden><label>Importo in valuta<input id=\"fxAmt\" type=\"number\" step=\"0.01\" min=\"0\" inputmode=\"decimal\"></label><label>Valuta<select id=\"fxCur\"></select></label><label class=\"full\"><span id=\"fxRateL\">Cambio: 1 € =</span><input id=\"fxRate\" type=\"number\" step=\"0.0001\" min=\"0\" inputmode=\"decimal\"></label><p class=\"hint full\" id=\"fxHint\"></p></div>\n      <label id=\"wBon\" hidden>Tipo di bonifico<select id=\"mBon\"><option value=\"ord\">Ordinario</option><option value=\"ist\">Istantaneo</option><option value=\"est\">Estero</option></select></label>\n      <label class=\"full\">Ripeti<select id=\"mRep\"><option value=\"\">Non si ripete</option><option value=\"w\">Ogni settimana</option><option value=\"m\">Ogni mese</option><option value=\"q\">Ogni 3 mesi</option><option value=\"a\">Ogni anno</option></select></label>\n      <label class=\"full\" id=\"wSplit\" style=\"flex-direction:row;align-items:center;gap:8px\"><input type=\"checkbox\" id=\"mSplit\"> <span style=\"color:var(--ink);font-size:15px\">Usa più conti per questo movimento</span></label>\n      <div id=\"splitBox\" class=\"full\" hidden></div>\n      <label class=\"full\" id=\"wShare\" style=\"flex-direction:row;align-items:center;gap:8px\"><input type=\"checkbox\" id=\"mShare\"> <span style=\"color:var(--ink);font-size:15px\">Dividi con amici o parenti</span></label>\n      <div id=\"shareBox\" class=\"full\" hidden></div>\n      <label class=\"full\" id=\"wWho\">Chi ha speso<select id=\"mWho\"></select></label>\n      <label class=\"full\" id=\"wSpic\" hidden style=\"flex-direction:row;align-items:center;gap:8px\"><input type=\"checkbox\" id=\"mSpic\"> <span style=\"color:var(--ink);font-size:15px\">Accantona gli spicci in un altro conto</span></label>\n      <div id=\"spicBox\" class=\"full g2\" hidden><label>Arrotonda a<select id=\"spStep\"><option value=\"1\">1 €</option><option value=\"2\">2 €</option><option value=\"5\">5 €</option><option value=\"10\">10 €</option></select></label><label>Sposta su<select id=\"spAcc\"></select></label><p class=\"hint full\" id=\"spHint\"></p></div>\n    </div></details>\n    <p class=\"hint full\" id=\"mFee\"></p>\n    <button class=\"primary full\" type=\"submit\">Aggiungi</button>\n  </form></div>\n  <div class=\"card fc\" id=\"c-accd\"><div id=\"accdBody\"></div></div>\n  <div class=\"card fc\" id=\"c-bak\"><h2>Backup ed esportazione</h2><p class=\"hint\">Copia il testo per salvarlo, oppure incollalo qui per ripristinare. Il CSV si apre in Excel.</p><textarea id=\"bTxt\" rows=\"9\" style=\"width:100%;font:13px monospace;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:10px\"></textarea><div style=\"display:flex;gap:8px;flex-wrap:wrap;margin-top:10px\"><button type=\"button\" id=\"bExp\">Backup completo</button><button type=\"button\" id=\"bCsv\">Movimenti CSV</button><button type=\"button\" id=\"bImp\">Ripristina da testo</button></div><h2 style=\"margin-top:24px\">Loghi di banche e abbonamenti</h2><p class=\"hint\">I loghi appaiono in automatico se il nome del conto o del movimento contiene il nome della banca o del servizio (es. Netflix, Spotify, Revolut). Per usare il logo ufficiale, scegli il servizio e carica un’immagine.</p><div class=\"g2\" style=\"margin-top:8px\"><label>Banca o servizio<select id=\"lgK\"></select></label><label>Immagine<input id=\"lgF\" type=\"file\" accept=\"image/*\"></label></div><div style=\"display:flex;gap:12px;align-items:center;margin-top:10px\"><span id=\"lgP\"></span><button type=\"button\" id=\"lgX\">Torna al logo predefinito</button></div></div>\n<div class=\"card fc\" id=\"c-fam\"><h2>Famiglia</h2><p class=\"hint\">Aggiungi chi spende e incassa, poi scegli chi nei movimenti.</p><form id=\"fFam\" class=\"g2\"><label class=\"full\">Nome<input id=\"fName\" maxlength=\"20\" required></label><button class=\"primary full\" type=\"submit\">Aggiungi persona</button></form><div id=\"lFam\" style=\"margin-top:8px\"></div></div>\n<div class=\"card fc\" id=\"c-edit\"><h2>Modifica movimento</h2>\n<form id=\"fEdit\" class=\"g2\">\n<label>Importo (€)<input id=\"eAmt\" type=\"number\" inputmode=\"decimal\" step=\"0.01\" min=\"0\" required></label>\n<label>Data<input id=\"eDate\" type=\"date\" required></label>\n<label><span id=\"eAccL\">Conto</span><select id=\"eAcc\"></select></label>\n<label id=\"wETo\">Verso il conto<select id=\"eTo\"></select></label>\n<label id=\"wECat\" class=\"full\">Categoria<select id=\"eCat\"></select></label>\n<label id=\"wEWho\" class=\"full\">Chi<select id=\"eWho\"></select></label>\n<label class=\"full\">Nota<input id=\"eNote\" maxlength=\"60\"></label><div class=\"full\"><div id=\"ePhV\"></div><label style=\"margin-top:6px\">Foto dello scontrino<input type=\"file\" id=\"ePhF\" accept=\"image/*\"></label><p class=\"hint\" style=\"margin-top:4px\">Le foto restano su questo telefono e non entrano nel backup.</p></div><label class=\"full\">Etichette<input id=\"eTags\" list=\"tagList\" maxlength=\"60\" autocomplete=\"off\" placeholder=\"vacanza2027, casa\"></label>\n<button class=\"primary full\" type=\"submit\">Salva modifiche</button></form></div>\n<div class=\"card fc\" id=\"c-settle\"><h2 id=\"sTitle\">Salda</h2><p class=\"hint\" id=\"sHint\"></p>\n<form id=\"fSet\" class=\"g2\"><label>Importo (€)<input id=\"sAmt\" type=\"number\" inputmode=\"decimal\" step=\"0.01\" min=\"0\" required></label><label>Data<input id=\"sDate\" type=\"date\" required></label><label class=\"full\" style=\"flex-direction:row;align-items:center;gap:8px\"><input type=\"checkbox\" id=\"sSplit\"> <span style=\"color:var(--ink);font-size:15px\">Usa più conti</span></label><label class=\"full\" id=\"wSAcc\">Conto<select id=\"sAcc\"></select></label><div id=\"sBox\" class=\"full\" hidden></div><button class=\"primary full\" type=\"submit\" id=\"sSub\">Conferma pagamento</button></form></div>\n<div class=\"card fc\" id=\"c-cat\"><h2>Categorie e sottocategorie</h2><form id=\"fCat\" class=\"g2\"><label class=\"full\">Nome<input id=\"cName\" maxlength=\"30\" placeholder=\"Es. Animali, Palestra, Regali\" required></label><label>Tipo<select id=\"cKind\"><option value=\"out\">Spesa</option><option value=\"in\">Entrata</option></select></label><label>Sottocategoria di<select id=\"cParent\"></select></label><button class=\"primary full\" type=\"submit\">Aggiungi categoria</button></form><div id=\"lCat\" style=\"margin-top:8px\"></div></div>\n  \n<div class=\"card fc\" id=\"c-gnew\"><h2>Nuovo gruppo</h2><form id=\"fGnew\" class=\"g2\">\n  <label class=\"full\">Nome del gruppo<input id=\"gnName\" maxlength=\"30\" required placeholder=\"Es. Vacanza in Sardegna, Casa, Calcetto\"></label>\n  <div class=\"full\"><div class=\"lbl\" style=\"margin-bottom:6px\">Partecipanti oltre a te</div><div id=\"gnMem\" class=\"chips\"></div>\n    <div style=\"display:flex;gap:6px;margin-top:8px\"><input id=\"gnAdd\" maxlength=\"20\" placeholder=\"Nome (es. Marco)\"><button type=\"button\" id=\"gnAddB\">Aggiungi</button></div></div>\n  <label class=\"full\" style=\"flex-direction:row;align-items:center;gap:10px\"><input type=\"checkbox\" id=\"gnLink\" checked> <span style=\"color:var(--ink);font-size:15px\">Collega ai miei conti<small class=\"sbt\">La tua quota diventa una spesa; crediti e debiti finiscono nel conto del gruppo</small></span></label>\n  <label class=\"full\" id=\"wGnAcc\">Conto con cui paghi di solito<select id=\"gnAcc\"></select></label>\n  <p class=\"hint full\" id=\"gnHint\"></p>\n  <button class=\"primary full\" type=\"submit\">Crea gruppo</button></form></div>\n<div class=\"card fc\" id=\"c-imp\"><h2>Importa estratto conto</h2>\n  <p class=\"hint\">Scarica dalla tua banca l'elenco dei movimenti in formato CSV (da Excel: File → Salva con nome → CSV) e caricalo qui. Prima di salvare controlli tutto.</p>\n  <div class=\"g2\" style=\"margin-top:10px\"><label>Sul conto<select id=\"impAcc\"></select></label><label>File della banca<input type=\"file\" id=\"impF\" accept=\".csv,.txt,.tsv,.xls,.htm,.html,text/csv,text/plain\"></label>\n    <details class=\"full mo\"><summary><span>Oppure incolla il testo copiato</span><span class=\"mo-t\">Apri</span></summary><div><textarea id=\"impTxt\" rows=\"5\" style=\"width:100%;font:13px monospace;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:10px\" placeholder=\"Data;Descrizione;Importo\"></textarea><button type=\"button\" id=\"impGo\" style=\"margin-top:8px\">Leggi il testo</button></div></details></div>\n  <p class=\"hint\" id=\"impMsg\"></p><div id=\"impMap\"></div><div id=\"impList\"></div>\n  <button class=\"primary\" type=\"button\" id=\"impSave\" hidden style=\"margin-top:12px\">Importa</button></div>\n<div class=\"card fc\" id=\"c-stat\"><div id=\"statBody\"></div></div>\n<div class=\"card fc\" id=\"c-bud\"><div id=\"budBody\"></div></div>\n<div class=\"card fc\" id=\"c-px\"><div id=\"pxBody\"></div></div>\n<div class=\"card fc\" id=\"c-ev\"><div id=\"evBody\"></div></div>\n<div class=\"card fc\" id=\"c-list\"><div id=\"lsBody\"></div></div><div class=\"card fc\" id=\"c-litem\"><div id=\"ltBody\"></div></div><div class=\"card fc\" id=\"c-lpay\"><div id=\"lpBody\"></div></div>\n<div class=\"card fc\" id=\"c-subs\"><div id=\"subsBody\"></div></div>\n<div class=\"card fc\" id=\"c-tags\"><div id=\"tagsBody\"></div></div><datalist id=\"tagList\"></datalist>\n<div class=\"card fc\" id=\"c-plan\"><h2 id=\"plT\">Nuova spesa prevista</h2><form id=\"fPlan\" class=\"g2\">\n  <label class=\"full\">Che cosa<input id=\"plN\" maxlength=\"40\" required placeholder=\"Es. Assicurazione auto, Regali di Natale, Vacanze\"></label>\n  <label>Importo (€)<input id=\"plA\" type=\"number\" min=\"0\" step=\"0.01\" inputmode=\"decimal\" required></label>\n  <label>Entro il<input id=\"plD\" type=\"date\" required></label>\n  <label>Categoria<select id=\"plC\"></select></label>\n  <label>Metto da parte su<select id=\"plTo\"></select></label>\n  <label class=\"full\" style=\"flex-direction:row;align-items:center;gap:10px\"><input type=\"checkbox\" id=\"plR\"> <span style=\"color:var(--ink);font-size:15px\">Si ripete ogni anno</span></label>\n  <p class=\"hint full\" id=\"plH\"></p>\n  <button class=\"primary full\" type=\"submit\" id=\"plSub\">Aggiungi</button></form>\n  <div id=\"plMore\" hidden style=\"margin-top:18px\">\n    <h2>Accantona ora</h2>\n    <div class=\"g2\"><label>Importo (€)<input id=\"plSA\" type=\"number\" min=\"0\" step=\"0.01\" inputmode=\"decimal\"></label><label id=\"wPlSF\">Dal conto<select id=\"plSF\"></select></label></div>\n    <button type=\"button\" id=\"plAccB\" style=\"width:100%;margin-top:8px\">Accantona</button>\n    <h2 style=\"margin-top:18px\">È arrivato il momento?</h2>\n    <button type=\"button\" id=\"plPay\" style=\"width:100%\">Registra la spesa</button>\n    <div id=\"plHist\" style=\"margin-top:12px\"></div>\n    <button type=\"button\" id=\"plDel\" style=\"width:100%;margin-top:14px;color:var(--out)\">Elimina la spesa prevista</button>\n  </div></div>\n<div class=\"card fc\" id=\"c-grp\"><div id=\"grpBody\"></div></div>\n<div class=\"card fc\" id=\"c-gx\"><h2 id=\"gxT\">Nuova spesa</h2><form id=\"fGx\" class=\"g2\">\n  <label class=\"full\">Importo (€)<input id=\"gxAmt\" class=\"amtin\" type=\"number\" inputmode=\"decimal\" step=\"0.01\" min=\"0\" required placeholder=\"0,00\"></label>\n  <label class=\"full\">Descrizione<input id=\"gxDesc\" maxlength=\"40\" required placeholder=\"Es. Cena, Benzina, Spesa, Affitto casa\"></label>\n  <label>Data<input id=\"gxDate\" type=\"date\" required></label>\n  <label id=\"wGxCat\">La mia categoria<select id=\"gxCat\"></select></label>\n  <div class=\"full\"><div class=\"lbl\" style=\"margin-bottom:6px\">Pagato da</div><div id=\"gxPay\" class=\"chips\"></div></div>\n  <label class=\"full\" id=\"wGxAcc\">Pagato con il conto<select id=\"gxAcc\"></select></label>\n  <div class=\"full\"><div class=\"lbl\" style=\"margin-bottom:6px\">Come dividere</div><div class=\"seg\" id=\"gxMode\"><button type=\"button\" data-gm=\"eq\">Parti uguali</button><button type=\"button\" data-gm=\"amt\">Importi</button><button type=\"button\" data-gm=\"sh\">Quote</button></div>\n    <div id=\"gxSplit\" style=\"margin-top:10px\"></div><p class=\"hint\" id=\"gxRem\"></p></div>\n  <button class=\"primary full\" type=\"submit\" id=\"gxSub\">Aggiungi spesa</button><button type=\"button\" class=\"full\" id=\"gxDel\" hidden style=\"color:var(--out)\">Elimina spesa</button></form></div>\n<div class=\"card fc\" id=\"c-gs\"><h2>Registra un pagamento</h2><p class=\"hint\" id=\"gsHint\">Per pareggiare i conti tra i partecipanti.</p><form id=\"fGs\" class=\"g2\">\n  <label>Chi paga<select id=\"gsFrom\"></select></label><label>A chi<select id=\"gsTo\"></select></label>\n  <label>Importo (€)<input id=\"gsAmt\" type=\"number\" inputmode=\"decimal\" step=\"0.01\" min=\"0\" required></label><label>Data<input id=\"gsDate\" type=\"date\" required></label>\n  <label class=\"full\" id=\"wGsAcc\">Il mio conto<select id=\"gsAcc\"></select></label>\n  <button class=\"primary full\" type=\"submit\">Registra pagamento</button></form></div>\n<section id=\"p-home\">\n  <div class=\"card hero\"><div class=\"lbl\">Patrimonio netto</div><p class=\"big\" id=\"nw\"></p>\n    <div id=\"nwBar\" class=\"nwbar\"></div><div class=\"g2\" style=\"margin-top:12px\"><div class=\"tapb\" data-go=\"acc\"><div class=\"lbl\">Liquidità ›</div><b id=\"liq\"></b></div><div class=\"tapb\" data-go=\"inv\"><div class=\"lbl\">Investito ›</div><b id=\"invt\"></b></div></div></div>\n  <div class=\"card\"><h2 class=\"hgo\" data-go=\"tx\">Questo mese</h2><div class=\"g2 tapb\" data-go=\"tx\"><div><div class=\"lbl\">Entrate</div><b class=\"inc\" id=\"min\"></b></div><div><div class=\"lbl\">Uscite</div><b class=\"out\" id=\"mout\"></b></div></div><button type=\"button\" data-open=\"c-stat\" style=\"margin-top:12px;width:100%\">📊 Statistiche e report</button></div>\n  <div class=\"card\" id=\"cLists\"><h2>Liste</h2><div id=\"hLists\"></div><div class=\"chips\" style=\"margin-top:10px\"><button type=\"button\" data-lsnew=\"spesa\">+ Spesa</button><button type=\"button\" data-lsnew=\"desideri\">+ Desideri</button><button type=\"button\" data-lsnew=\"futuri\">+ Acquisti futuri</button></div></div>\n  <div class=\"card\" id=\"cFc\"><h2>Saldo previsto</h2><div id=\"hFc\"></div></div>\n  <div class=\"card\" id=\"cBud\"><h2 style=\"display:flex;justify-content:space-between;align-items:center\">Budget del mese <button type=\"button\" data-open=\"c-bud\">Imposta</button></h2><div id=\"hBud\"></div></div>\n  <div class=\"card\" id=\"cPlan\"><h2 style=\"display:flex;justify-content:space-between;align-items:center\">Spese previste <button type=\"button\" data-plopen=\"\">+ Nuova</button></h2><div id=\"hPlan\"></div></div>\n  <div class=\"card\"><h2 class=\"hgo\" data-go=\"tx\">Prossime scadenze (30 giorni)</h2><div id=\"hDue\"></div></div>\n  <div class=\"card\"><h2 class=\"hgo\" data-go=\"tx\">Spese per categoria</h2><div id=\"hCat\"></div></div>\n  <div class=\"card\" id=\"cWho\"><h2>Spese per persona</h2><div id=\"hWho\"></div></div>\n  <div class=\"card\" id=\"cCh\"><h2 style=\"display:flex;justify-content:space-between;align-items:center\">Challenge <button type=\"button\" data-open=\"c-ch\">+ Nuova</button></h2><div id=\"hCh\"></div></div>\n  <div class=\"card fc\" id=\"c-ch\"><h2>Nuova challenge</h2>\n  <form id=\"fCh\" class=\"g2\">\n    <label class=\"full\">Tipo di sfida<select id=\"chK\"><option value=\"save\">Risparmia una cifra</option><option value=\"cat\">Spendi meno in una categoria (questo mese)</option><option value=\"inv\">Investi una cifra</option><option value=\"nospend\">Giorni senza spese (questo mese)</option></select></label>\n    <label id=\"chAmtL\">Obiettivo (€)<input id=\"chAmt\" type=\"number\" min=\"1\" step=\"0.01\" inputmode=\"decimal\" required></label>\n    <label id=\"wChEnd\">Entro il<input id=\"chEnd\" type=\"date\"></label>\n    <label id=\"wChCat\" class=\"full\" hidden>Categoria<select id=\"chCat\"></select></label>\n    <p class=\"hint full\" id=\"chHint\"></p>\n    <button class=\"primary full\" type=\"submit\">Inizia la challenge</button>\n  </form></div>\n  <div class=\"card\"><h2 class=\"hgo\" data-go=\"acc\">Conti</h2><div id=\"hAcc\"></div></div>\n</section>\n\n<section id=\"p-tx\" hidden>\n  <div class=\"card\" id=\"cGrp\"><h2 style=\"display:flex;justify-content:space-between;align-items:center\">Gruppi di spesa <button type=\"button\" data-open=\"c-gnew\">+ Nuovo</button></h2><div id=\"lGrp\"></div></div>\n  <div class=\"card\"><h2 style=\"display:flex;justify-content:space-between;align-items:center\">Movimenti <button type=\"button\" data-open=\"c-fam\">Famiglia</button> <button type=\"button\" data-open=\"c-cat\">Categorie</button> <button type=\"button\" data-open=\"c-imp\">Importa</button> <button type=\"button\" data-open=\"c-tags\">Etichette</button></h2>\n<div class=\"g2\" style=\"margin-bottom:8px\"><input id=\"fQ\" placeholder=\"Cerca movimenti…\"><select id=\"fM\" aria-label=\"Mese\"></select><select id=\"fS\" style=\"grid-column:1/-1\" aria-label=\"Ordina per\"><option value=\"d\">Più recenti</option><option value=\"a\">Per importo</option><option value=\"n\">Alfabetico</option></select></div><div id=\"lTx\"></div></div>\n</section>\n\n<section id=\"p-rec\" hidden>\n  <div class=\"card fc\" id=\"c-rec\"><h2>Nuovo movimento ricorrente</h2>\n  <form id=\"fRec\" class=\"g2\">\n    <div class=\"full\"><div class=\"lbl\" style=\"margin-bottom:6px\">Scegli un modello</div><div id=\"rTpl\" class=\"tpl\"></div></div>\n    <label class=\"full\"><span class=\"lt\">Nome<i id=\"pvRec\" class=\"pv\"></i></span><input id=\"rName\" required maxlength=\"40\" placeholder=\"Es. Stipendio, Netflix, Luce\"></label>\n    <label>Importo (€)<input id=\"rAmt\" type=\"number\" inputmode=\"decimal\" step=\"0.01\" min=\"0\" required></label>\n    <label>Conto<select id=\"rAcc\"></select></label>\n    <label>Frequenza<select id=\"rFreq\"><option value=\"m\">Mensile</option><option value=\"q\">Trimestrale</option><option value=\"a\">Annuale</option><option value=\"w\">Settimanale</option></select></label>\n    <label><span id=\"rStartL\">Prima scadenza</span><input id=\"rStart\" type=\"date\" required></label>\n    <details class=\"full mo\"><summary><span>Tipo, categoria e ritenuta</span><span class=\"mo-t\">Più opzioni</span></summary><div class=\"g2\">\n      <label>Tipo<select id=\"rKind\"><option value=\"stipendio\">Stipendio</option><option value=\"pensione\">Pensione</option><option value=\"interessi\">Interessi attivi</option><option value=\"abbonamento\">Abbonamento</option><option value=\"utenza\">Utenza</option><option value=\"altro\">Altro (uscita)</option><option value=\"gestione\">Costo di gestione conto</option></select></label>\n      <label id=\"wTax\">Ritenuta (%)<input id=\"rTax\" type=\"number\" value=\"26\" min=\"0\" max=\"100\"></label>\n      <label class=\"full\">Categoria<select id=\"rCat\"></select></label>\n    </div></details>\n    <p class=\"hint full\" id=\"rHint\"></p>\n    <button class=\"primary full\" type=\"submit\" id=\"rSub\">Aggiungi regola</button><button type=\"button\" class=\"full\" id=\"rCancel\" hidden>Annulla modifica</button>\n  </form></div>\n  <div class=\"card\"><h2 style=\"display:flex;justify-content:space-between;align-items:center\">Regole ricorrenti <span style=\"display:flex;gap:6px\"><button type=\"button\" data-open=\"c-subs\">Abbonamenti</button><button type=\"button\" data-open=\"c-rec\">+ Nuova</button></span></h2><div id=\"lRec\"></div></div>\n</section>\n\n<section id=\"p-acc\" hidden>\n  <div class=\"card\"><label>Mostra i conti di<select id=\"fOwn\"></select></label></div>\n  <div class=\"card fc\" id=\"c-acc\"><h2>Nuovo conto</h2>\n  <form id=\"fAcc\" class=\"g2\">\n    <label><span class=\"lt\">Nome<i id=\"pvAcc\" class=\"pv\"></i></span><input id=\"aName\" required maxlength=\"30\" placeholder=\"Es. Conto deposito\"></label>\n    <label>Saldo iniziale (€)<input id=\"aBal\" type=\"number\" step=\"0.01\" value=\"0\"></label>\n    <label>Tipo di conto<select id=\"aType\"><option value=\"corrente\">Conto corrente / carta di debito</option><option value=\"contanti\">Contanti</option><option value=\"risparmi\">Risparmi</option><option value=\"credito\">Carta di credito</option><option value=\"deposito\">Conto deposito</option><option value=\"investimento\">Conto investimento</option></select></label>\n    <label id=\"wAFido\">Fido o limite (€, facoltativo)<input id=\"aFido\" type=\"number\" min=\"0\" step=\"0.01\"></label>\n    <label class=\"full\">Intestatario<select id=\"aOwn\"></select></label>\n    <button class=\"primary full\" type=\"submit\">Aggiungi conto</button>\n  </form></div>\n  <div class=\"card\"><h2 style=\"display:flex;justify-content:space-between;align-items:center\">Conti e costi di gestione <button type=\"button\" data-open=\"c-acc\">+ Nuovo</button></h2><div id=\"lAcc\"></div>\n  <p class=\"hint\">Canone e bollo generano in automatico un movimento ricorrente. Le commissioni di bonifico si applicano ai giroconti. Gli interessi si calcolano sul saldo a inizio periodo (tasso annuo lordo, anno di 365 giorni) e vengono accreditati al netto della ritenuta. Per pagare una carta di credito fai un giroconto dal conto corrente alla carta.</p></div>\n</section>\n\n<section id=\"p-inv\" hidden>\n  <div class=\"card fc\" id=\"c-inv\"><h2>Nuovo investimento</h2>\n  <form id=\"fInv\" class=\"g2\">\n    <label class=\"full\">Nome<input id=\"iName\" required maxlength=\"40\" placeholder=\"Es. ETF MSCI World, Apple\"></label>\n    <label>Tipo<select id=\"iType\"></select></label>\n    <label>Capitale investito (€)<input id=\"iCap\" type=\"number\" step=\"any\" min=\"0\" inputmode=\"decimal\"></label>\n    <details class=\"full mo\" id=\"iDQ\"><summary><span>Quantità e prezzi</span><span class=\"mo-t\">Apri</span></summary><div class=\"g2\">\n      <label>Quantità<input id=\"iQty\" type=\"number\" step=\"any\" min=\"0\" inputmode=\"decimal\"></label>\n      <label>Prezzo medio di carico (€)<input id=\"iCost\" type=\"number\" step=\"any\" min=\"0\" inputmode=\"decimal\"></label>\n      <label>Prezzo attuale (€)<input id=\"iPx\" type=\"number\" step=\"any\" min=\"0\" inputmode=\"decimal\"></label>\n      <label>Data acquisto<input id=\"iDate\" type=\"date\"></label>\n      <label>Commissioni (€)<input id=\"iFee\" type=\"number\" step=\"0.01\" min=\"0\" value=\"0\" inputmode=\"decimal\"></label>\n    </div></details>\n    <details class=\"full mo\" id=\"iDA\"><summary><span>Conto e intestatario</span><span class=\"mo-t\">Apri</span></summary><div class=\"g2\">\n      <label class=\"full\">Conto dove è investito<select id=\"iAcc\"></select></label>\n      <label class=\"full\">Intestatario<select id=\"iOwn\"></select></label>\n      <label class=\"full\" style=\"flex-direction:row;align-items:center;gap:8px\"><input id=\"iDeduct\" type=\"checkbox\" style=\"width:auto\" checked> Scala il costo dal conto (disattiva se lo possedevi già)</label>\n      <label class=\"full\" style=\"flex-direction:row;align-items:center;gap:8px\"><input id=\"iIn\" type=\"checkbox\" style=\"width:auto\"> Il suo valore è già compreso nel saldo del conto (non contarlo due volte)</label>\n    </div></details>\n    <details class=\"full mo\" id=\"iDD\"><summary><span id=\"iDDs\">Dividendo</span><span class=\"mo-t\">Apri</span></summary><div class=\"g2\">\n      <label class=\"full\" style=\"flex-direction:row;align-items:center;gap:8px\"><input id=\"iDiv\" type=\"checkbox\" style=\"width:auto\"> <span id=\"iDivL\">Distribuisce dividendi (lascia spento se è ad accumulo)</span></label>\n      <label>Aliquota annua (%)<input id=\"iDy\" type=\"number\" step=\"any\" min=\"0\" inputmode=\"decimal\" placeholder=\"Es. 3,5\"></label>\n      <label>Frequenza<select id=\"iDf\"></select></label>\n    </div></details>\n    <details class=\"full mo\" id=\"iDC\"><summary><span>Codici e grafico</span><span class=\"mo-t\">Apri</span></summary><div class=\"g2\">\n      <label class=\"full\">Codice ISIN<input id=\"iIsin\" maxlength=\"12\" placeholder=\"Es. IE00B4L5Y983\" style=\"text-transform:uppercase\"></label>\n      <label class=\"full\">Simbolo o link TradingView<input id=\"iTv\" maxlength=\"40\" placeholder=\"Es. NASDAQ:AAPL\"></label>\n    </div></details>\n    <p class=\"hint full\" id=\"iHint\">Bastano nome, tipo e capitale. Il resto si apre dalle tendine.</p>\n    <button class=\"primary full\" type=\"submit\">Aggiungi</button>\n  </form></div>\n  <div class=\"card fc\" id=\"c-pos\"><div id=\"posTop\"></div><div id=\"posChart\"></div><div id=\"posBody\"></div></div>\n<div class=\"card fc\" id=\"c-op\"><h2 id=\"opT\">Operazione</h2><form id=\"fOp\" class=\"g2\">\n<div class=\"seg full\"><button type=\"button\" data-ok=\"buy\" aria-pressed=\"true\">Acquisto</button><button type=\"button\" data-ok=\"sell\" aria-pressed=\"false\">Vendita</button><button type=\"button\" data-ok=\"div\" aria-pressed=\"false\">Dividendo</button></div>\n<label>Data<input id=\"oDate\" type=\"date\" required></label>\n<label id=\"wOq\">Quantità<input id=\"oQ\" type=\"number\" step=\"any\" min=\"0\" inputmode=\"decimal\"></label>\n<label id=\"wOp\">Prezzo (€)<input id=\"oP\" type=\"number\" step=\"any\" min=\"0\" inputmode=\"decimal\"></label>\n<label id=\"wOf\">Commissioni (€)<input id=\"oF\" type=\"number\" step=\"0.01\" min=\"0\" value=\"0\" inputmode=\"decimal\"></label>\n<label id=\"wOa\" hidden>Importo lordo (€)<input id=\"oA\" type=\"number\" step=\"0.01\" min=\"0\" inputmode=\"decimal\"></label>\n<label id=\"wOt\" hidden>Ritenuta (%)<input id=\"oT\" type=\"number\" min=\"0\" max=\"100\" value=\"26\"></label>\n<p class=\"hint full\" id=\"oH\"></p><button class=\"primary full\" type=\"submit\">Registra</button></form></div>\n<div class=\"card\"><h2 style=\"display:flex;justify-content:space-between;align-items:center\">Portafoglio <span style=\"display:flex;gap:6px\"><button type=\"button\" data-open=\"c-px\">Prezzi</button><button type=\"button\" data-open=\"c-inv\">+ Nuovo</button></span></h2><div id=\"lInv\"></div>\n  </div>\n</section>\n<section id=\"p-cal\" hidden><div class=\"card\"><div id=\"calBody\"></div></div></section>\n<section id=\"p-app\" hidden><div class=\"card\"><div id=\"appBody\"></div></div></section>\n</div>\n</div>";
function finBoot(wrap){
wrap.insertAdjacentHTML('beforeend',FIN_HTML);const FINROOT=wrap.querySelector('#fin');
var onNav=null,onSave=null;
function finTop(){const t=FINROOT.getBoundingClientRect().top,off=(document.querySelector('.appbar')?.offsetHeight||0)+8;if(t<off||t>innerHeight)scrollBy(0,t-off)}

var KEY="famiglia-beta-v1";
var CATS=["Stipendio/Pensione","Interessi","Casa e utenze","Spesa alimentare","Abbonamenti","Trasporti","Salute","Svago","Commissioni e costi"];
var ITYPES={"ETF e fondi":26,"Azioni":26,"Obbligazioni":26,"Titoli di Stato":12.5,"Fondo pensione":20,"Criptovalute":33,"Forex":26,"Valute (FIAT)":26,"Peer to peer lending":26,"Crowdfunding":26,"Oro e materie prime":26,"Immobiliare (REIT)":26,"Private equity":26,"Polizze e gestioni":26,"Altro":26};
var FREQ={m:"mensile",q:"trimestrale",a:"annuale",w:"settimanale"};
var KIND={stipendio:["in","Stipendio/Pensione"],pensione:["in","Stipendio/Pensione"],interessi:["in","Interessi"],abbonamento:["out","Abbonamenti"],utenza:["out","Casa e utenze"],altro:["out","Casa e utenze"],gestione:["out","Commissioni e costi"]};
/* conti predefiniti: "Banca" tra i conti correnti, "Portafoglio" tra i contanti */
function defAcc(){return [{id:"a1",name:"Banca",type:"corrente",bal:0,fee:{}},{id:"a2",name:"Portafoglio",type:"contanti",bal:0,fee:{}}]}
var S={acc:defAcc(),tx:[],rec:[],inv:[]};
var $=function(i){return document.getElementById(i)};
var eur=new Intl.NumberFormat("it-IT",{style:"currency",currency:"EUR"});
var kind="out",tab="home",ref=null,first=true,editRec=null,openAcc={},shareSel=[],payer="me",shVals={},editTx=null,settleId=null,settleP=null;
function resetRec(){editRec=null;$("fRec").reset();$("rStart").value=today;$("rCat").innerHTML=catOpts("in");$("rCat").value="Stipendio/Pensione";$("wTax").hidden=true;$("rStartL").textContent="Prima scadenza";$("rSub").textContent="Aggiungi regola";$("rCancel").hidden=true;$("rHint").textContent="";$("c-rec").querySelector("h2").textContent="Nuovo movimento ricorrente"}
function pad(n){return String(n).padStart(2,"0")}
function iso(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
var today=iso(new Date());
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function addM(s,m){var d=new Date(s+"T00:00"),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+m);var last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,last));return iso(d)}
function recDate(r,n){if(r.freq==="w"){var d=new Date(r.start+"T00:00");d.setDate(d.getDate()+7*n);return iso(d)}return addM(r.start,n*({m:1,q:3,a:12}[r.freq]))}
function accById(id){return S.acc.filter(function(a){return a.id===id})[0]}
function accName(id){var a=accById(id);return a?a.name:"?"}
var balC=null;
function bal(a){if(!balC)balC={};if(balC[a.id]===undefined)balC[a.id]=balRaw(a);return balC[a.id]}
function balRaw(a){var b=+a.bal||0;S.tx.forEach(function(t){if(t.date>today)return;if(t.type==="in"&&t.acc===a.id)b+=t.amt;else if(t.type==="out"&&t.acc===a.id)b-=t.amt;else if(t.type==="tr"){if(t.acc===a.id)b-=t.amt;if(t.to===a.id)b+=t.amt}});return b}

function run(){var a=runRec(),b=runInt();return a||b}
function runRec(){var ch=false;S.rec.forEach(function(r){r.n=r.n||0;var d,g=0;
  while((d=recDate(r,r.n))<=today&&g++<400){var net=r.amt,note=r.name;
    if(r.kind==="interessi"){net=r.amt*(1-(r.tax==null?26:r.tax)/100);note=r.name+" (lordo "+eur.format(r.amt)+")"}
    if(!S.tx.some(function(x){return x.rid===r.id&&x.date===d})){var nt={id:uid(),date:d,type:r.dir,amt:Math.round(net*100)/100,acc:r.acc,cat:r.cat,note:note,auto:1,rid:r.id};S.tx.push(nt);perks(nt)}r.n++;ch=true}});return ch}

function idate(a,n){var s=a.istart,f=(a.fee||{}).ifreq||"m";if(f==="d"||f==="w"){var d=new Date(s+"T00:00");d.setDate(d.getDate()+n*(f==="d"?1:7));return iso(d)}return addM(s,n*(f==="m"?1:12))}
function balAt(a,d){var b=+a.bal||0;S.tx.forEach(function(t){if(t.date>d)return;if(t.type==="in"&&t.acc===a.id)b+=t.amt;else if(t.type==="out"&&t.acc===a.id)b-=t.amt;else if(t.type==="tr"){if(t.acc===a.id)b-=t.amt;if(t.to===a.id)b+=t.amt}});return b}
function runInt(){var ch=false;S.acc.forEach(function(a){var f=a.fee||{},rate=+f.rate||0;if(!rate||!a.istart)return;a.ni=a.ni||0;var g=0;
  while(idate(a,a.ni+1)<=today&&g++<800){var p=idate(a,a.ni),q=idate(a,a.ni+1),days=Math.round((new Date(q+"T00:00")-new Date(p+"T00:00"))/864e5),base=balAt(a,p);
    if(base>0){var gross=base*rate/100*days/365,net=Math.round(gross*(1-(f.itax==null?26:f.itax)/100)*100)/100;
      if(net>0)S.tx.push({id:uid(),date:q,type:"in",amt:net,acc:a.id,cat:"Interessi",note:"Interessi (lordo "+eur.format(gross)+")",auto:1})}
    a.ni++;ch=true}});return ch}
function syncFees(a){var f=a.fee||{};
  [["c_"+a.id,"Canone "+a.name,f.canone,f.cfreq||"m"],["b_"+a.id,"Imposta di bollo "+a.name,f.bollo,"a"]].forEach(function(x){
    var i=S.rec.findIndex(function(r){return r.id===x[0]}),amt=+x[2]||0;
    if(!amt){if(i>=0)S.rec.splice(i,1);return}
    if(i>=0){S.rec[i].amt=amt;S.rec[i].freq=x[3]}
    else S.rec.push({id:x[0],name:x[1],kind:"gestione",dir:"out",amt:amt,acc:a.id,cat:"Commissioni e costi",freq:x[3],start:today,n:1})});
}

/* salvataggio e sincronizzazione */
function save(){balC=null;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
  if(ref){ref.set({json:JSON.stringify(S)}).catch(function(){$("st").textContent="Errore di sincronizzazione"})}}
var INCATS=["Stipendio/Pensione","Interessi","Cashback","Rimborsi","Regali ricevuti"];
function hid(c){return(S.hidden||[]).indexOf(c)<0}
function exCats(){return CATS.filter(function(c){return INCATS.indexOf(c)<0}).concat(S.cats||[]).filter(hid)}
function inCats(){return INCATS.concat(S.icats||[]).filter(hid)}
function catsFor(k){return k==="in"?inCats():exCats()}
function allCats(){return exCats().concat(inCats())}
function catOpts(k){var cn={};S.tx.forEach(function(t){cn[t.cat]=(cn[t.cat]||0)+1});var c=catsFor(k).slice().sort(function(a,b){return(cn[b]||0)-(cn[a]||0)}).map(function(x){return[x,x]});c.push(["__new","＋ Nuova categoria…"]);return opts(c)}
function buildSub(){setTimeout(pvUpd,0);var c=$("mCat").value,L=(S.sub||{})[c]||[];$("wSub").hidden=!L.length||kind==="tr";$("mSub").innerHTML='<option value="">—</option>'+L.map(function(x){return '<option>'+esc(x)+'</option>'}).join("")}
function fillCat(){var k=$("cKind").value,v=$("cParent").value;$("cParent").innerHTML='<option value="">— nessuna: nuova categoria —</option>'+catsFor(k).map(function(c){return '<option>'+esc(c)+'</option>'}).join("");if(v)$("cParent").value=v}
function ensure(){S.cats=S.cats||[];S.icats=S.icats||[];S.sub=S.sub||{};S.members=(S.members&&S.members.length)?S.members:["Io"];S.acc=S.acc||[];S.tx=S.tx||[];S.rec=S.rec||[];S.inv=S.inv||[];
  /* se c'è ancora solo il vecchio conto iniziale mai usato, lo sostituisce con i nuovi conti predefiniti */
  var a0=S.acc[0];if(S.acc.length===1&&a0.id==="a1"&&a0.name==="Conto corrente"&&!(+a0.bal)&&!S.tx.length&&!S.rec.length&&!S.inv.length)S.acc=defAcc();
  S.inv.forEach(function(i){ops(i);if(i.dv===undefined)i.dv=!!(+i.dy>0||i.ops.some(function(o){return o.type==="div"}))});S.acc.forEach(dropFido);seedSub();applyRen()}
try{var raw=localStorage.getItem(KEY);if(raw){S=JSON.parse(raw);ensure()}}catch(e){}
/* Privacy: nessuna sincronizzazione sui server. Nell'artifact la vecchia copia online si legge una sola volta e solo se questo browser non ha dati; non si scrive mai sul server (ref resta null). */
try{if(window.claude&&window.claude.use){window.claude.use("db").then(function(db){
  if(!db)return;var r0=db.doc("family/state"),un=null,done=false;
  un=r0.onSnapshot(function(s){if(done)return;done=true;try{if(typeof un==="function")un()}catch(e){}
    var loc=null;try{loc=localStorage.getItem(KEY)}catch(e){}
    if(!loc&&s.exists&&s.data().json){try{S=JSON.parse(s.data().json);ensure();if(run()){}save();render()}catch(e){}}},function(){});
}).catch(function(){})}}catch(e){}

/* ===== Icone, loghi e colori ===== */
var IP={
home:'<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>',
swap:'<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
card:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/>',
trend:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
repeat:'<path d="M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3"/>',
wallet:'<path d="M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 7l2-3h11l1 3M16 14h2"/>',
percent:'<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2"/><circle cx="17" cy="17" r="2"/>',
bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
flame:'<path d="M12 22c4 0 7-3 7-7 0-3-2-5-3-7-1 2-2 3-3 3 0-3-1-6-4-8 0 4-4 6-4 12 0 4 3 7 7 7z"/>',
drop:'<path d="M12 3s7 7 7 12a7 7 0 01-14 0c0-5 7-12 7-12z"/>',
wifi:'<path d="M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h.01"/>',
phone:'<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
wrench:'<path d="M15 5a4 4 0 00-4 5l-8 8 3 3 8-8a4 4 0 005-4l-3 2-3-3z"/>',
shield:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
fork:'<path d="M6 3v7a2 2 0 004 0V3M8 3v18M17 3c-2 2-3 5-3 8h3v10"/>',
coffee:'<path d="M4 8h13v6a5 5 0 01-5 5H9a5 5 0 01-5-5zM17 10h2a2 2 0 010 4h-2M7 2v3M11 2v3"/>',
cart:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11L21 7H6"/>',
play:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
fuel:'<path d="M4 21V5a2 2 0 012-2h6a2 2 0 012 2v16M4 21h10M14 9h2a2 2 0 012 2v5a1.5 1.5 0 003 0V8l-3-3M6 8h6"/>',
bus:'<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 21v-4M16 21v-4"/>',
car:'<path d="M4 16l2-6a2 2 0 011.9-1.4h8.2A2 2 0 0118 10l2 6v3h-3v-2H7v2H4zM4 13h16"/>',
heart:'<path d="M12 21s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 6-8 11-8 11z"/>',
pill:'<rect x="2" y="9" width="20" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="M9 9l6 6"/>',
cross:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
gamepad:'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5M16 11h.01M18.5 14h.01"/>',
book:'<path d="M4 4h6a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-6a3 3 0 00-1 .2M20 4v14h-7"/>',
plane:'<path d="M2 16l20-8-8 20-3-9z"/>',
dumbbell:'<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
shirt:'<path d="M8 3L3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 01-8 0z"/>',
bag:'<path d="M5 8h14l-1 13H6zM9 8a3 3 0 016 0"/>',
paw:'<circle cx="6" cy="10" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="14" cy="6" r="2"/><circle cx="18" cy="10" r="2"/><path d="M12 12c-3 0-5 3-5 5 0 2 2 2 5 1 3 1 5 1 5-1 0-2-2-5-5-5z"/>',
cap:'<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',
smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14a5 5 0 008 0M9 9.5h.01M15 9.5h.01"/>',
sparkle:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
ticket:'<path d="M3 9V7a1 1 0 011-1h16a1 1 0 011 1v2a3 3 0 000 6v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2a3 3 0 000-6z"/><path d="M14 6v12"/>',
receipt:'<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6"/>',
gift:'<path d="M3 8h18v4H3zM12 8v13M5 12v9h14v-9M12 8c-2 0-4-1-4-3s3-2 4 3c1-5 4-5 4-3s-2 3-4 3"/>',
coin:'<circle cx="12" cy="12" r="9"/><path d="M15 9a3.5 3.5 0 100 6M8 11h5M8 13h5"/>',
undo:'<path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0114 0M16 4.5a3.5 3.5 0 010 7M18 14a7 7 0 013 6"/>',
landmark:'<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18"/>',
piggy:'<path d="M19 12a7 7 0 00-7-6H9a5 5 0 00-5 5c0 2 1 3 2 4v3h3v-1h4v1h3v-3c2-1 3-2 3-3zM2 10h2M15 11h.01"/>',
cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
pencil:'<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>'};
function I(n,s){s=s||20;return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IP[n]||IP.tag)+'</svg>'}
function nz(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
/* categorie e sottocategorie: [parola chiave, icona, colore] */
var R=[[/dividend|cedol/,"coin","#0B9D4A"],[/stipend|pension|salari|lavoro/,"wallet","#0B9D4A"],[/interess/,"percent","#0E9AA7"],[/cashback/,"coin","#E0A100"],[/rimbors/,"undo","#0E9AA7"],[/regal/,"gift","#D6409F"],[/spicc|investim/,"trend","#0B9D4A"],[/condivis/,"users","#4263EB"],[/giroconto|saldo deb/,"swap","#1664B0"],
[/commission|costi|canone|bollo|imposta|tasse|tributi/,"receipt","#7B8794"],[/luce|elettric|energia/,"bolt","#E0A100"],[/\bgas\b|riscald/,"flame","#E8590C"],[/acqua|idric/,"drop","#1C7ED6"],[/internet|fibra|wifi|adsl/,"wifi","#7048E8"],[/telefon|cellular|mobile|ricaric/,"phone","#7048E8"],[/affitto|mutuo|condomin/,"key","#8A6D3B"],[/manutenz|riparaz|idraul|lavori/,"wrench","#868E96"],[/assicuraz|polizz/,"shield","#4263EB"],[/casa|utenz|rifiuti|\btari\b/,"home","#8A6D3B"],
[/ristor|pizz|trattor|cena|pranzo|aperitiv|delivery/,"fork","#E8590C"],[/\bbar\b|caff|colazion/,"coffee","#A9743A"],[/spesa|aliment|supermerc|market|frutta|verdur/,"cart","#2F9E44"],[/abbonam|stream/,"play","#E03131"],[/carburant|benzin|diesel|rifornim/,"fuel","#E8590C"],[/treno|\bbus\b|metro|mezzi|taxi|pedagg|autostrad|trasport|biglietto/,"bus","#1C7ED6"],[/\bauto\b|\bmoto\b|parcheggi|scooter/,"car","#1C7ED6"],
[/salute|benessere/,"heart","#E03131"],[/farmac|medicin/,"pill","#E03131"],[/medic|dentist|visit|ospedal|analisi|sanit/,"cross","#E03131"],[/cinema|film/,"film","#AE3EC9"],[/music|concert|spettacol/,"music","#AE3EC9"],[/giochi|videogam|gaming|console/,"gamepad","#AE3EC9"],[/libr|lettur|giornal|edicola/,"book","#4263EB"],[/viagg|vacanz|hotel|\bvol[oi]\b|ferie|weekend/,"plane","#1098AD"],[/sport|palestra|fitness|piscina|calcio/,"dumbbell","#2F9E44"],[/abbigli|vestit|scarp|moda/,"shirt","#D6409F"],[/shopping|acquist|online|elettronic/,"bag","#D6409F"],[/anim|cane|gatt|veterin/,"paw","#A9743A"],[/scuola|istruz|univers|corsi|formaz|retta|mensa/,"cap","#4263EB"],[/figli|bambin|bimb|nido|giocattol/,"smile","#F59F00"],[/cura|parrucc|estetic|bellezza|barbier/,"sparkle","#D6409F"],[/svago|tempo libero|hobby|event|intratten|uscite/,"ticket","#AE3EC9"],[/contanti|prelievo|bancomat/,"cash","#2F9E44"]];
function cm(n){var o=S.cico&&S.cico[n];if(o)return[null,o[0],o[1]];n=nz(n);for(var i=0;i<R.length;i++)if(R[i][0].test(n))return R[i];return null}
function hue(n){var h=0,s=nz(n);for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%360;return "hsl("+h+",52%,46%)"}
function ccol(n){var r=cm(n);return r?r[2]:hue(n)}
function chip(ic,col,sm){return '<i class="ci'+(sm?' sm':'')+'" style="--c:'+col+'">'+I(ic,sm?15:19)+'</i>'}
function ci(n,par,sm){var r=cm(n)||(par&&cm(par))||null;return chip(r?r[1]:"tag",r?r[2]:hue(n),sm)}
/* banche e servizi: [chiave, regex, sfondo, testo, sigla, nome, svg facoltativo] */
var B=[
["intesa",/intesa|isybank/,"#00734B","#fff","IS","Intesa Sanpaolo"],["unicredit",/unicredit/,"#E2001A","#fff","U","UniCredit"],["fineco",/fineco/,"#0B4F8A","#fff","F","Fineco"],["poste",/poste|bancoposta|evolution/,"#FDE100","#0A3A9B","P","Poste Italiane"],["bper",/\bbper\b/,"#B0102B","#fff","B","BPER"],["bancobpm",/banco bpm|\bbpm\b/,"#0A3D91","#fff","BP","Banco BPM"],["mediolanum",/mediolanum/,"#0D7CBB","#fff","M","Mediolanum"],["mps",/\bmps\b|monte dei paschi/,"#1B3A6B","#fff","MPS","Monte dei Paschi"],["bnl",/\bbnl\b/,"#00A651","#fff","BNL","BNL"],["ca",/credit agricole|cariparma/,"#00833E","#fff","CA","Crédit Agricole"],["sella",/\bsella\b/,"#0063AF","#fff","S","Banca Sella"],["ing",/\bing\b/,"#FF6200","#fff","ING","ING"],
["revolut",/revolut/,"#191C1F","#fff","R","Revolut"],["n26",/\bn26\b/,"#36A18B","#fff","N26","N26"],["hype",/\bhype\b/,"#0066FF","#fff","h","Hype"],["satispay",/satispay/,"#E5261F","#fff","S","Satispay"],["paypal",/paypal/,"#003087","#fff","P","PayPal"],["wise",/\bwise\b/,"#9FE870","#163300","W","Wise"],["tr",/trade republic/,"#1A1A1A","#fff","TR","Trade Republic"],["amex",/american express|\bamex\b/,"#2E77BC","#fff","AX","American Express"],["visa",/\bvisa\b/,"#1A1F71","#fff","VISA","Visa"],["mc",/mastercard/,"#EB001B","#fff","MC","Mastercard"],
["netflix",/netflix/,"#141414","#E50914","N","Netflix"],
["spotify",/spotify/,"#1DB954","#000","","Spotify",'<path d="M4 9c5-1.6 11-1.2 16 1.6M5 13c4-1.1 9-.8 13 1.3M6.2 16.8c3-.8 6-.5 9 1" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round"/>'],
["youtube",/youtube/,"#FF0000","#fff","","YouTube",'<path d="M9 7v10l8-5z" fill="#fff"/>'],
["disney",/disney/,"#113CCF","#fff","D+","Disney+"],["prime",/prime/,"#00A8E1","#fff","prime","Prime Video"],["amazon",/amazon/,"#FF9900","#111","a","Amazon"],["apple",/apple|icloud|app store/,"#1D1D1F","#fff","A","Apple"],
["dazn",/dazn/,"#F8F32B","#000","DAZN","DAZN"],["sky",/\bsky\b/,"#0072C9","#fff","sky","Sky"],["now",/\bnow\b/,"#00D1B2","#0A0A0A","NOW","NOW"],["timvision",/timvision|\btim\b/,"#0031A8","#fff","TIM","TIM"],["paramount",/paramount/,"#0064FF","#fff","P+","Paramount+"],["audible",/audible/,"#F8991C","#111","A","Audible"],["chatgpt",/chatgpt|openai/,"#10A37F","#fff","GPT","ChatGPT"],["claude",/claude|anthropic/,"#C96442","#fff","C","Claude"],["google",/google/,"#4285F4","#fff","G","Google"],["microsoft",/microsoft|office 365|m365|onedrive/,"#0078D4","#fff","M","Microsoft"],["dropbox",/dropbox/,"#0061FF","#fff","D","Dropbox"],["discord",/discord/,"#5865F2","#fff","D","Discord"],["twitch",/twitch/,"#9146FF","#fff","T","Twitch"],["playstation",/playstation|\bpsn\b|ps plus/,"#003791","#fff","PS","PlayStation"],["xbox",/xbox/,"#107C10","#fff","X","Xbox"],["nintendo",/nintendo/,"#E60012","#fff","N","Nintendo"],
["vodafone",/vodafone/,"#E60000","#fff","V","Vodafone"],["iliad",/iliad/,"#E5004C","#fff","iliad","Iliad"],["windtre",/windtre|wind tre/,"#F37021","#fff","W3","WindTre"],["fastweb",/fastweb/,"#FFD100","#111","FW","Fastweb"]];
function BR(s){s=nz(s);if(!s)return null;for(var i=0;i<B.length;i++)if(B[i][1].test(s))return B[i];return null}
function lgo(b,sm){var u=(S.logos||{})[b[0]],k=b[4].length,fs=k<2?.46:k<3?.38:k<4?.3:.24;
  return '<i class="lg'+(sm?' sm':'')+'" style="--b:'+(u?'#fff':b[2])+';--f:'+b[3]+';--k:'+fs+'" title="'+esc(b[5])+'">'+(u?'<img alt="" src="'+esc(u)+'">':b[6]?'<svg viewBox="0 0 24 24" aria-hidden="true">'+b[6]+'</svg>':esc(b[4]))+'</i>'}
function av(n,sm){return '<i class="lg'+(sm?' sm':'')+'" style="--b:'+hue(n)+';--f:#fff;--k:.46">'+esc((n||"?").trim().charAt(0).toUpperCase())+'</i>'}
var TM={corrente:["landmark","#1664B0"],contanti:["cash","#2F9E44"],risparmi:["piggy","#E8590C"],credito:["card","#AE3EC9"],deposito:["landmark","#0E9AA7"],investimento:["trend","#0B9D4A"],persona:["users","#868E96"]};
function TI(t){var m=TM[t]||TM.corrente;return chip(m[0],m[1],1)}
function ai(a,sm){var t=atype(a);if(t==="persona")return av(a.name,sm);var b=BR(a.name);if(b)return lgo(b,sm);var m=TM[t]||TM.corrente;return chip(m[0],m[1],sm)}
function ti(t){if(t.type==="tr")return chip("swap","#1664B0");var b=BR(t.note)||(t.sub&&BR(t.sub));return b?lgo(b):ci(t.sub||t.cat,t.cat)}
function ri(r){var b=BR(r.name);return b?lgo(b):ci(r.cat)}
/* anteprime nei moduli */
function pvUpd(){var e=$("pvCat");if(!e)return;var c=$("mCat").value,s=$("mSub").value;e.innerHTML=c&&c!=="__new"?ci(c,"",1)+(s?ci(s,c,1):""):""}
document.addEventListener("input",function(e){var i=e.target.id;if(i==="rName"||i==="aName"){var b=BR(e.target.value);$(i==="rName"?"pvRec":"pvAcc").innerHTML=b?lgo(b,1):""}});
document.addEventListener("change",function(e){if(e.target.id==="mSub"||e.target.id==="mCat")pvUpd()});
/* loghi personalizzati (caricati dall'utente, salvati in S.logos) */
function lgPv(){var b=B.filter(function(x){return x[0]===$("lgK").value})[0];$("lgP").innerHTML=b?lgo(b):""}
$("lgK").innerHTML=B.map(function(b){return '<option value="'+b[0]+'">'+esc(b[5])+'</option>'}).join("");lgPv();
$("lgK").onchange=lgPv;
$("lgF").onchange=function(){var f=this.files[0],k=$("lgK").value,inp=this;if(!f||!k)return;var fr=new FileReader();
  fr.onload=function(){var im=new Image();im.onload=function(){var iw=im.naturalWidth||96,ih=im.naturalHeight||96,c=document.createElement("canvas");c.width=c.height=96;var s=Math.min(84/iw,84/ih),w=iw*s,h=ih*s;c.getContext("2d").drawImage(im,(96-w)/2,(96-h)/2,w,h);S.logos=S.logos||{};S.logos[k]=c.toDataURL("image/png");inp.value="";save();render();lgPv()};im.src=fr.result};fr.readAsDataURL(f)};
$("lgX").onclick=function(){var k=$("lgK").value;if(S.logos&&S.logos[k]){delete S.logos[k];save();render();lgPv()}};
var qT=null;

/* ===== Investimenti: acquisti, vendite, dividendi ===== */
IP.plus='<path d="M12 5v14M5 12h14"/>';IP.minus='<path d="M5 12h14"/>';
var opI=null,opK="buy";
function r2(x){return Math.round(x*100)/100}
function isInv(c){return c==="Investimenti"||c==="Spiccioli investiti"}
function invById(id){return S.inv.filter(function(i){return i.id===id})[0]}
function ops(i){if(!i.ops)i.ops=[{id:uid(),date:today,type:"buy",q:i.qty,p:i.cost,fee:0,init:1}];return i.ops}
function calc(i){var q=0,c=0,re=0,dv=0,dt=0;ops(i).map(function(o,k){return[o,k]}).sort(function(a,b){return a[0].date<b[0].date?-1:a[0].date>b[0].date?1:a[1]-b[1]}).forEach(function(x){var o=x[0];
  if(o.type==="buy"){var n=q+o.q;c=n>0?(q*c+o.q*o.p+(o.fee||0))/n:0;q=n}
  else if(o.type==="sell"){re+=o.q*(o.p-c)-(o.fee||0);q-=o.q}
  else{dv+=o.amt;dt+=o.tax||0}});
  i.qty=Math.round(q*1e6)/1e6;i.cost=c;i.real=re;i.div=dv;i.divTax=dt}
function opNet(o){return o.type==="buy"?o.q*o.p+(o.fee||0):o.type==="sell"?o.q*o.p-(o.fee||0):o.amt-(o.tax||0)}
var OPN={buy:"Acquisto",sell:"Vendita",div:"Dividendo"};
function opCash(i,o){if(!i.acc)return;S.tx.push({id:uid(),date:o.date,type:o.type==="buy"?"out":"in",amt:r2(opNet(o)),acc:i.acc,cat:o.type==="div"?"Dividendi":"Investimenti",note:OPN[o.type]+" "+i.name,auto:1,oid:o.id})}
function addOp(i,o){ops(i).push(o);calc(i);opCash(i,o)}
function canDel(i,oid){var c={ops:ops(i).filter(function(o){return o.id!==oid})};calc(c);return c.qty>=-1e-9}
function delOp(i,oid){i.ops=ops(i).filter(function(o){return o.id!==oid});S.tx=S.tx.filter(function(t){return t.oid!==oid});calc(i)}
function addPos(p,amt,d){if(!(p.px>0))return null;var id=uid();ops(p).push({id:id,date:d||today,type:"buy",q:amt/p.px,p:p.px,fee:0,auto:1});calc(p);return id}
function pct(x){return x.toFixed(1).replace(".",",")+"%"}
function sgn(v){return(v>=0?"+":"\u2212")+eur.format(Math.abs(v))}
function cell(l,v,c){return '<div><div class="lbl">'+l+'</div><b class="'+(c||"")+'">'+v+'</b></div>'}
function opRow(i,o){var ic=o.type==="buy"?chip("plus","#1664B0",1):o.type==="sell"?chip("minus","#E8590C",1):chip("coin","#0B9D4A",1),
  t=o.init?"Acquisto iniziale":OPN[o.type],d=o.type==="div"?"lordo "+eur.format(o.amt)+(o.tax?" \u00b7 ritenuta "+eur.format(o.tax):""):String(+o.q.toFixed(6)).replace(".",",")+" \u00d7 "+eur.format(o.p)+(o.fee?" \u00b7 comm. "+eur.format(o.fee):""),
  n=opNet(o);
  return '<div class="row"><span class="ent">'+ic+'<span>'+t+'<small>'+fmtD(o.date)+' \u00b7 '+d+(o.auto?' \u00b7 automatico':'')+'</small></span></span><span style="display:flex;gap:6px;align-items:center"><b class="amt '+(o.type==="buy"?"out":"inc")+'">'+(o.type==="buy"?"\u2212":"+")+eur.format(n)+'</b>'+(o.auto?'':'<button class="x" data-oe="'+i.id+'|'+o.id+'" aria-label="Modifica operazione">'+I("pencil",15)+'</button>')+'<button class="x" data-od="'+i.id+'|'+o.id+'" aria-label="Elimina operazione">\u2715</button></span></div>'}
function setOk(k,pre){var i=invById(opI);if(!i)return;var db=document.querySelector('[data-ok="div"]');if(db)db.hidden=!i.dv;opK=k;document.querySelectorAll("[data-ok]").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-ok")===k)});
  var d=k==="div";$("wOq").hidden=$("wOp").hidden=$("wOf").hidden=d;$("wOa").hidden=$("wOt").hidden=!d;$("opT").textContent=OPN[k]+" \u00b7 "+i.name;
  $("oDate").value=today;$("oP").value=i.px||"";$("oQ").value="";$("oF").value="0";$("oA").value="";$("oT").value="26";if(k==="div"){$("oT").value=i.dt==null?26:i.dt;var e=divEst(i);if(pre&&e){$("oA").value=r2(e.per);if(i.dn)$("oDate").value=i.dn}}updOp()}
function updOp(){var i=invById(opI),h="";if(!i)return;var c=i.acc?"sul conto \u00ab"+accName(i.acc)+"\u00bb":"";
  if(opK==="buy"){var q=parseFloat($("oQ").value)||0,p=parseFloat($("oP").value)||0,f=parseFloat($("oF").value)||0,t=q*p+f;h=t>0?(c?"Verranno scalati "+eur.format(t)+" "+c+".":"Nessun conto collegato: la liquidit\u00e0 non cambia."):""}
  else if(opK==="sell"){var q2=parseFloat($("oQ").value)||0,p2=parseFloat($("oP").value)||0,f2=parseFloat($("oF").value)||0,g=q2*(p2-i.cost)-f2,tx=g>0?g*ITYPES[i.type]/100:0;h=q2>0?"Incasso netto commissioni "+eur.format(q2*p2-f2)+(c?" "+c:"")+". Guadagno realizzato "+sgn(g)+(tx?", tasse stimate "+eur.format(tx):"")+". Disponibili: "+i.qty+".":"Disponibili: "+i.qty+"."}
  else{var a=parseFloat($("oA").value)||0,t2=parseFloat($("oT").value)||0;h=a>0?"Netto accreditato "+eur.format(a-a*t2/100)+(c?" "+c:"")+".":""}
  $("oH").textContent=h}
$("fOp").addEventListener("input",updOp);
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button");if(!b)return;var a=b.getAttribute("data-op"),k=b.getAttribute("data-ok"),d=b.getAttribute("data-od");
  if(a){var p=a.split("|");opI=p[0];posI=p[0];setOk(p[1],p[2]);openSheet("c-op")}
  else if(k)setOk(k);
  else if(d){var q=d.split("|"),i=invById(q[0]);if(i){if(!canDel(i,q[1])){$("st").textContent="Non puoi eliminare: le vendite superano le quote rimaste.";return}snap();delOp(i,q[1]);save();render()}}});
$("fOp").onsubmit=function(e){e.preventDefault();var i=invById(opI);if(!i)return;var d=$("oDate").value||today,o;
  if(opK==="div"){var a=parseFloat($("oA").value)||0;if(!(a>0))return;var t=Math.min(100,Math.max(0,parseFloat($("oT").value)||0));o={id:uid(),date:d,type:"div",amt:a,tax:r2(a*t/100)}}
  else{var q=parseFloat($("oQ").value),p=parseFloat($("oP").value),f=parseFloat($("oF").value)||0;if(!(q>0)||!(p>=0))return;
    if(opK==="sell"&&q>i.qty+1e-9){$("oH").textContent="Puoi vendere al massimo "+i.qty+".";subFlag=false;return}
    o={id:uid(),date:d,type:opK,q:q,p:p,fee:f}}
  addOp(i,o);if(o.type==="div"&&i.dn&&i.df){var g=0;while(i.dn<=o.date&&g++<500)i.dn=addF(i.dn,i.df)}save();render();showPos()};
document.addEventListener("toggle",function(e){},true);
$("iDate").value=today;
IP.chev='<path d="M9 6l6 6-6 6"/>';
var posI=null;
var FQ={w:["Settimanale",52],b:["Ogni 2 settimane",26],bm:["Bimensile (2 volte al mese)",24],m:["Mensile",12],b2:["Bimestrale",6],q:["Trimestrale",4],qd:["Quadrimestrale",3],s:["Semestrale",2],a:["Annuale",1]};
function addF(d,k){if(k==="w"||k==="b"||k==="bm"){var x=new Date(d+"T00:00");x.setDate(x.getDate()+({w:7,b:14,bm:15}[k]));return iso(x)}return addM(d,12/FQ[k][1])}
/* rendita annua stimata: cedole e dividendi delle posizioni a distribuzione + interessi dei conti remunerati, al netto delle ritenute */
function rendite(){var dG=0,dN=0,it=0;S.inv.forEach(function(i){var e=i.dv?divEst(i):null;if(e){dG+=e.an;dN+=e.an*(1-(i.dt==null?26:+i.dt)/100)}});
  S.acc.forEach(function(a){var f=a.fee||{},r=+f.rate||0,b=bal(a);if(a.closed||!(r>0)||!(b>0))return;it+=b*r/100*(1-(f.itax==null?26:+f.itax)/100)});
  return{divG:dG,divN:dN,div:dG,int:it,net:dN+it}}
function divEst(i){var dy=+i.dy||0,k=i.df&&FQ[i.df]?i.df:"q";if(!(dy>0)||!(i.qty>0))return null;var an=i.qty*i.px*dy/100,tx=i.dt==null?26:+i.dt,per=an/FQ[k][1];return{an:an,per:per,net:per*(1-tx/100),k:k}}
function invHtml(){if(!S.inv.length)return '<p class="empty">Nessun investimento. Aggiungi la prima posizione con il pulsante +.</p>';
  var tv=0,tu=0,tr=0,td=0;
  var L=S.inv.map(function(i){ops(i);var v=i.qty*i.px,inv=i.qty*i.cost,pl=v-inv,pc=inv?pl/inv*100:0;tv+=v;tu+=pl;tr+=i.real||0;td+=(i.div||0)-(i.divTax||0);
    var ic=posIcon(i);
    return '<button type="button" class="ivrow" data-pos="'+i.id+'"><span class="ent">'+ic+'<span><b class="nm">'+esc(i.name)+'</b><small class="sbt">'+esc(i.type)+' \u00b7 '+String(i.qty).replace(".",",")+' \u00d7 '+eur.format(i.px)+'</small></span></span><span class="ivr"><span style="text-align:right"><b class="bl">'+eur.format(v)+'</b><small class="sbt '+(pl<0?"out":"inc")+'">'+sgn(pl)+' ('+pct(pc)+')</small></span>'+I("chev",18)+'</span></button>'}).join("");
  var R=rendite(),nd=S.inv.filter(function(i){return i.dv&&!divEst(i)}).length;
  return '<div class="g2 ivt">'+cell("Valore",eur.format(tv))+cell("Non realizzato",sgn(tu),tu<0?"out":"inc")+cell("Realizzato",sgn(tr),tr<0?"out":"inc")+cell("Dividendi netti incassati",eur.format(td),"inc")+
    cell("Rendita annua stimata (netta)",eur.format(R.net)+(R.net?'<small class="sbt"> \u00b7 '+eur.format(R.net/12)+' al mese</small>':''),"inc")+cell("Rendimento da cedole e dividendi",tv&&R.div?pct(R.divG/tv*100)+' lordo':'\u2013')+'</div>'+
    '<p class="hint">'+(R.net?'Rendita: '+eur.format(R.divN)+' da cedole e dividendi'+(R.int?' + '+eur.format(R.int)+' di interessi dei conti':'')+', dopo le ritenute. ':'')+(nd?nd+(nd===1?' posizione distribuisce':' posizioni distribuiscono')+' ma senza aliquota: aprila e indica aliquota annua e frequenza per includerla.':(R.net?'':'Per vedere la rendita apri una posizione, attiva «Distribuisce dividendi» e indica aliquota annua e frequenza; per i conti deposito imposta il tasso nei Conti.'))+'</p>'+histHtml()+L+allocHtml()+'<p class="hint">Tocca una posizione per vederla nel dettaglio. Tasse stimate con le aliquote ordinarie sulla plusvalenza: indicative, verifica con un commercialista.</p>'}
var chartKey="";
function isinOk(x){return /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(x||"")}
function normTv(v){v=(v||"").trim();if(!v)return"";var m=v.match(/tradingview\.com\/symbols\/([^\/?#]+)/i);if(m){var t=decodeURIComponent(m[1]),k=t.indexOf("-");return(k>0?t.slice(0,k)+":"+t.slice(k+1):t).toUpperCase()}
  m=v.match(/[?&]symbol=([^&#]+)/i);if(m)return decodeURIComponent(m[1]).toUpperCase();return v.toUpperCase().replace(/\s+/g,"")}
function posIcon(i,sm){var u=(S.logos||{})["inv:"+i.id];if(u)return '<i class="lg'+(sm?' sm':'')+'" style="--b:#fff;--f:#000;--k:.4"><img alt="" src="'+esc(u)+'"></i>';var b=BR(i.name);return b?lgo(b,sm):av(i.name,sm)}
function chartSet(i){var k=i.id+"|"+(i.isin||"")+"|"+(i.tv||"")+"|"+i.name+"|"+(((S.logos||{})["inv:"+i.id])?1:0),c=$("posChart");if(k===chartKey&&c.firstChild)return;chartKey=k;
  var ic=posIcon(i);
  if(i.tv){c.innerHTML='<div class="ivs" style="margin:14px 0"><div class="ent" style="margin-bottom:12px">'+ic+'<span><b class="nm">Grafico su TradingView</b><small class="sbt">'+esc(i.tv)+'</small></span></div><a class="tvlink" href="https://www.tradingview.com/chart/?symbol='+encodeURIComponent(i.tv)+'" target="_blank" rel="noopener">Apri il grafico</a><p class="hint">Per cambiare titolo modifica il simbolo in Modifica posizione.</p></div>';return}
  c.innerHTML='<div class="ivs" style="margin:14px 0"><div class="ent" style="margin-bottom:10px">'+ic+'<span><b class="nm">Grafico su TradingView</b><small class="sbt">Collega il titolo una volta sola</small></span></div>'+
    (isinOk(i.isin)?'<a class="tvlink" data-copy="'+esc(i.isin)+'" href="https://www.tradingview.com/chart/" target="_blank" rel="noopener">1. Copia l\u2019ISIN e apri TradingView</a><p class="hint">Su TradingView incolla l\u2019ISIN nella ricerca in alto a sinistra e scegli il titolo giusto.</p>':'<label>Codice ISIN<input data-pf="'+i.id+'|isin" maxlength="12" style="text-transform:uppercase" placeholder="Es. US0378331005" value="'+esc(i.isin||"")+'"></label>')+
    '<label style="margin-top:10px">2. Incolla qui il link o il simbolo del grafico<input data-pf="'+i.id+'|tv" placeholder="Es. https://www.tradingview.com/symbols/NASDAQ-AAPL/"></label></div>'}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-copy]");if(a){try{navigator.clipboard.writeText(a.getAttribute("data-copy"))}catch(x){}}});
function readLogo(f,cb){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var iw=im.naturalWidth||96,ih=im.naturalHeight||96,c=document.createElement("canvas");c.width=c.height=96;var k=Math.min(84/iw,84/ih);c.getContext("2d").drawImage(im,(96-iw*k)/2,(96-ih*k)/2,iw*k,ih*k);cb(c.toDataURL("image/png"))};im.src=fr.result};fr.readAsDataURL(f)}
document.addEventListener("change",function(e){if(e.target.id!=="posLogo")return;var f=e.target.files[0],i=invById(posI);if(!f||!i)return;readLogo(f,function(u){S.logos=S.logos||{};S.logos["inv:"+i.id]=u;save();render()})});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button[data-lgx]");if(!b)return;var i=invById(b.getAttribute("data-lgx"));if(i&&S.logos){delete S.logos["inv:"+i.id];save();render()}});
function posHtml(){var i=invById(posI);if(!i)return;ops(i);var dv=!!i.dv,v=i.qty*i.px,inv=i.qty*i.cost,pl=v-inv,pc=inv?pl/inv*100:0,tx=invTax(i),dn=(i.div||0)-(i.divTax||0),re=i.real||0,ic=posIcon(i),
  L2=ops(i).map(function(o,k){return[o,k]}).sort(function(a,b){return a[0].date<b[0].date?1:a[0].date>b[0].date?-1:b[1]-a[1]}).map(function(x){return x[0]}),e=divEst(i),
  fo=Object.keys(FQ).map(function(k){return '<option value="'+k+'"'+((i.df||"q")===k?" selected":"")+'>'+FQ[k][0]+'</option>'}).join(""),
  to=Object.keys(ITYPES).map(function(k){return '<option'+(k===i.type?" selected":"")+'>'+esc(k)+'</option>'}).join(""),pf=function(f){return 'data-pf="'+i.id+'|'+f+'"'};
  $("posTop").innerHTML='<div class="ent" style="margin-bottom:14px">'+ic+'<span><h2 style="margin:0">'+esc(i.name)+'</h2><small class="sbt">'+esc(i.type)+(i.isin?' \u00b7 '+esc(i.isin):'')+(i.own?' \u00b7 '+esc(i.own):'')+'</small></span></div>'+
  '<p class="big" style="font-size:40px">'+eur.format(v)+'</p><p class="sbt '+(pl<0?"out":"inc")+'" style="margin:4px 0 14px;font-size:15px">'+sgn(pl)+' ('+pct(pc)+') \u00b7 '+String(i.qty).replace(".",",")+' \u00d7 '+eur.format(i.px)+'</p>'+
  '<div class="acts three"><button type="button" data-op="'+i.id+'|buy">Acquista</button><button type="button" data-op="'+i.id+'|sell">Vendi</button>'+(dv?'<button type="button" data-op="'+i.id+'|div">Dividendo</button>':'')+'</div>';
  chartSet(i);
  $("posBody").innerHTML='<label class="full" style="flex-direction:row;align-items:center;gap:10px;margin:4px 0 12px"><input type="checkbox" '+pf("dv")+(dv?' checked':'')+'><span style="color:var(--ink);font-size:15px">Distribuisce dividendi <small class="sbt">'+(dv?'Disattiva se \u00e8 ad accumulo':'Attiva se paga dividendi o cedole')+'</small></span></label>'+
  '<div class="g2 ivs">'+cell("Prezzo medio di carico",eur.format(i.cost))+cell("Investito",eur.format(inv))+cell("Non realizzato",sgn(pl),pl<0?"out":"inc")+cell("Realizzato (vendite)",sgn(re),re<0?"out":"inc")+(dv||dn>0?cell("Dividendi netti",eur.format(dn),"inc"):"")+cell("Netto dopo tasse",eur.format(v-tx))+'</div>'+
  (dv?'<h2>Dividendo</h2><div class="g2"><label>Aliquota annua (%)<input type="number" step="any" min="0" inputmode="decimal" '+pf("dy")+' value="'+(i.dy||"")+'" placeholder="Es. 3,5"></label><label>Frequenza<select '+pf("df")+'>'+fo+'</select></label><label>Prossimo pagamento<input type="date" '+pf("dn")+' value="'+(i.dn||"")+'"></label><label>Ritenuta (%)<input type="number" min="0" max="100" step="any" '+pf("dt")+' value="'+(i.dt==null?26:i.dt)+'"></label></div>'+
  (e?'<p class="hint">Stima per pagamento ('+FQ[e.k][0].toLowerCase()+'): lordo '+eur.format(e.per)+', netto '+eur.format(e.net)+'. Su base annua: lordo '+eur.format(e.an)+'.'+(i.dn?' Prossimo pagamento: '+fmtD(i.dn)+'.':'')+'</p><button type="button" data-op="'+i.id+'|div|1" style="margin-top:8px">Registra il dividendo previsto</button>':'<p class="hint">Inserisci l\u2019aliquota e la frequenza per vedere la stima dei dividendi.</p>'):"")+
  '<h2 style="margin-top:22px">Operazioni</h2>'+(L2.length?L2.map(function(o){return opRow(i,o)}).join(""):'<p class="empty">Nessuna operazione.</p>')+
  '<h2 style="margin-top:22px">Modifica posizione</h2><div class="g2"><label class="full">Nome<input '+pf("name")+' maxlength="40" value="'+esc(i.name)+'"></label><label>Tipo<select '+pf("type")+'>'+to+'</select></label><label>Codice ISIN<input '+pf("isin")+' maxlength="12" style="text-transform:uppercase" value="'+esc(i.isin||"")+'"></label><label class="full">Simbolo o link TradingView<input '+pf("tv")+' value="'+esc(i.tv||"")+'" placeholder="Es. NASDAQ:AAPL"></label><label class="full">Logo del titolo<input type="file" id="posLogo" accept="image/*"></label>'+((S.logos||{})["inv:"+i.id]?'<button type="button" data-lgx="'+i.id+'" class="full">Rimuovi il logo</button>':'')+'<label>Prezzo attuale (\u20ac)<input type="number" step="any" min="0" value="'+i.px+'" data-i="'+i.id+'"></label><label>Conto<select data-ia="'+i.id+'">'+invAccOpts(i.acc)+'</select></label>'+(i.acc?'<label class="full" style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" '+pf("inSaldo")+(i.inSaldo?' checked':'')+'><span>Già compresa nel saldo del conto <small class="sbt">Il valore è già nel saldo di «'+esc(accName(i.acc))+'»: conta tra gli investimenti e si toglie dalla sua liquidità, così non è contato due volte</small></span></label>':'')+'<label class="full">Intestatario<select '+pf("own")+'>'+ownOpts(i.own)+'</select></label></div>'+
  '<div class="acts"><button type="button" class="x" data-ri="'+i.id+'">Elimina posizione</button></div>'}
function showPos(){if(posI&&invById(posI)){posHtml();openSheet("c-pos")}}
function posRefresh(){if(!posI)return;if(!invById(posI)){posI=null;if($("c-pos").classList.contains("open"))closeSheet()}else if($("c-pos").classList.contains("open"))posHtml()}
document.addEventListener("change",function(e){var a=e.target.getAttribute&&e.target.getAttribute("data-pf");if(!a)return;var p=a.split("|"),i=invById(p[0]);if(!i)return;var f=p[1],v=e.target.type==="checkbox"?e.target.checked:e.target.value;
  if(f==="dy"||f==="dt"){v=parseFloat(v);if(isNaN(v))v=f==="dt"?26:0}else if(f==="name")v=v.trim()||i.name;else if(f==="isin")v=v.trim().toUpperCase();else if(f==="tv")v=normTv(v);
  i[f]=v;save();render()});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button");if(!b)return;var p=b.getAttribute("data-pos");
  if(p){posI=p;posHtml();openSheet("c-pos")}
  else if(b.id==="shClose"&&$("c-op").classList.contains("open"))setTimeout(showPos,0)});

/* ===== UX: inserimento rapido, ricorrenze, home, dettaglio conto, categorie, investimenti ===== */
IP.gear='<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>';
function seedSub(){if(S.seed1)return;S.sub=S.sub||{};
  function mg(c,L){var a=S.sub[c]||[];L.forEach(function(x){if(a.indexOf(x)<0)a.push(x)});S.sub[c]=a}
  mg("Abbonamenti",["Netflix","Spotify","Disney+","Prime Video","YouTube Premium","Apple (iCloud)","DAZN","Sky","NOW","ChatGPT","Audible","Paramount+","Google One","Microsoft 365"]);
  mg("Casa e utenze",["Luce","Gas","Acqua","Internet","Telefono","Affitto/Mutuo","Condominio","Rifiuti (TARI)","Manutenzione"]);S.seed1=1}
function applyRen(){var m=S.ren||{};Object.keys(KIND).forEach(function(k){var v=KIND[k][1],g=0;while(m[v]&&g++<10)v=m[v];KIND[k]=[KIND[k][0],v]})}
/* altri marchi (loghi simulati) e categoria suggerita */
B.push(["conad",/conad/,"#E2001A","#fff","C","Conad"],["esselunga",/esselunga/,"#D6001C","#fff","E","Esselunga"],["coop",/\bcoop\b/,"#E30613","#fff","coop","Coop"],["lidl",/lidl/,"#0050AA","#FFF000","Lidl","Lidl"],["carrefour",/carrefour/,"#004E9F","#fff","C","Carrefour"],["eurospin",/eurospin/,"#005BAC","#FFDD00","E","Eurospin"],["md",/\bmd\b/,"#E2001A","#fff","MD","MD"],["pam",/\bpam\b|panorama/,"#E30613","#fff","PAM","PAM"],["aldi",/\baldi\b/,"#00005F","#fff","A","Aldi"],["action",/\baction\b/,"#E4002B","#fff","A","Action"],
["ikea",/ikea/,"#0058A3","#FFDA1A","IKEA","IKEA"],["zara",/\bzara\b/,"#111","#fff","Z","Zara"],["hm",/h&m|\bhm\b/,"#E50010","#fff","H&M","H&M"],["decathlon",/decathlon/,"#0082C3","#fff","D","Decathlon"],["unieuro",/unieuro/,"#FFDC00","#111","U","Unieuro"],["mediaworld",/mediaworld/,"#DF0000","#fff","MW","MediaWorld"],["leroy",/leroy merlin/,"#78BE20","#fff","LM","Leroy Merlin"],["zalando",/zalando/,"#FF6900","#fff","Z","Zalando"],["shein",/shein/,"#111","#fff","S","Shein"],["temu",/\btemu\b/,"#FB7701","#fff","T","Temu"],["ebay",/\bebay\b/,"#E53238","#fff","e","eBay"],
["eni",/\beni\b|eni station/,"#FFD500","#111","eni","Eni"],["q8",/\bq8\b/,"#00539F","#FFD100","Q8","Q8"],["tamoil",/tamoil/,"#E30613","#fff","T","Tamoil"],["trenitalia",/trenitalia/,"#D50032","#fff","T","Trenitalia"],["italo",/\bitalo\b/,"#9B1B30","#fff","I","Italo"],["uber",/\buber\b/,"#111","#fff","U","Uber"],
["airbnb",/airbnb/,"#FF385C","#fff","A","Airbnb"],["booking",/booking/,"#003580","#fff","B","Booking"],["ryanair",/ryanair/,"#073590","#F1C933","R","Ryanair"],["mcdonald",/mcdonald|mc donald/,"#FFC72C","#DA291C","M","McDonald's"],["starbucks",/starbucks/,"#00704A","#fff","S","Starbucks"],["glovo",/glovo/,"#FFC244","#00A082","G","Glovo"],["justeat",/just ?eat/,"#FF8000","#fff","JE","Just Eat"],["deliveroo",/deliveroo/,"#00CCBC","#fff","D","Deliveroo"],
["enel",/\benel\b/,"#E4002B","#fff","enel","Enel"],["edison",/edison/,"#009FE3","#fff","E","Edison"],["a2a",/\ba2a\b/,"#E30613","#fff","A2A","A2A"],["hera",/\bhera\b/,"#E30613","#fff","H","Hera"],["iren",/\biren\b/,"#00A3E0","#fff","I","Iren"],["sorgenia",/sorgenia/,"#E30613","#fff","S","Sorgenia"]);
$("lgK").innerHTML=B.map(function(b){return '<option value="'+b[0]+'">'+esc(b[5])+'</option>'}).join("");lgPv();
var BCAT={conad:"Spesa alimentare",esselunga:"Spesa alimentare",coop:"Spesa alimentare",lidl:"Spesa alimentare",carrefour:"Spesa alimentare",eurospin:"Spesa alimentare",md:"Spesa alimentare",pam:"Spesa alimentare",aldi:"Spesa alimentare",eni:"Trasporti",q8:"Trasporti",tamoil:"Trasporti",trenitalia:"Trasporti",italo:"Trasporti",uber:"Trasporti",airbnb:"Svago",booking:"Svago",ryanair:"Svago",mcdonald:"Svago",starbucks:"Svago",glovo:"Svago",justeat:"Svago",deliveroo:"Svago",
 netflix:"Abbonamenti",spotify:"Abbonamenti",youtube:"Abbonamenti",disney:"Abbonamenti",prime:"Abbonamenti",apple:"Abbonamenti",dazn:"Abbonamenti",sky:"Abbonamenti",now:"Abbonamenti",paramount:"Abbonamenti",audible:"Abbonamenti",chatgpt:"Abbonamenti",claude:"Abbonamenti",google:"Abbonamenti",microsoft:"Abbonamenti",dropbox:"Abbonamenti",
 enel:"Casa e utenze",edison:"Casa e utenze",a2a:"Casa e utenze",hera:"Casa e utenze",iren:"Casa e utenze",sorgenia:"Casa e utenze",vodafone:"Casa e utenze",iliad:"Casa e utenze",windtre:"Casa e utenze",fastweb:"Casa e utenze",timvision:"Casa e utenze"};
/* --- inserimento rapido --- */
var catAll=false,catTouched=false,accPre=null;
function kd(){return kind==="in"?"in":"out"}
function topCats(k){var cn={};S.tx.forEach(function(t){if(!isInv(t.cat))cn[t.cat]=(cn[t.cat]||0)+1});return catsFor(k).slice().sort(function(a,b){return(cn[b]||0)-(cn[a]||0)})}
function buildCatGrid(){var g=$("catGrid");if(!g)return;var tr=kind==="tr";$("wCatG").hidden=tr;if(tr){$("subGrid").hidden=true;return}
  var L=topCats(kd()),cur=$("mCat").value,sh=catAll?L:L.slice(0,7);if(cur&&sh.indexOf(cur)<0&&L.indexOf(cur)>=0)sh=sh.slice(0,6).concat([cur]);
  g.innerHTML=sh.map(function(c){return '<button type="button" class="cg" data-cg="'+esc(c)+'" aria-pressed="'+(c===cur)+'">'+ci(c)+'<span>'+esc(c)+'</span></button>'}).join("")+(L.length>7?'<button type="button" class="cg" data-cgall="1">'+chip("plus","#868E96")+'<span>'+(catAll?"Meno":"Altre")+'</span></button>':'')+'<button type="button" class="cg" data-cgnew="1">'+chip("tag","#868E96")+'<span>Nuova</span></button>';buildSubGrid()}
function buildSubGrid(){var g=$("subGrid");if(!g)return;var c=$("mCat").value,L=(S.sub||{})[c]||[];if(!L.length||kind==="tr"){g.hidden=true;g.innerHTML="";return}g.hidden=false;var cur=$("mSub").value;
  g.innerHTML='<div class="lbl" style="margin-bottom:6px">Sottocategoria</div><div class="sgrid">'+L.map(function(x){var b=BR(x);return '<button type="button" class="sg" data-sg="'+esc(x)+'" aria-pressed="'+(x===cur)+'">'+(b?lgo(b,1):ci(x,c,1))+esc(x)+'</button>'}).join("")+'</div>'}
function sumUpd(){var e=$("mSum");if(!e)return;var d=$("mDate").value;e.textContent=(d===today?"Oggi":d?fmtD(d):"Data")+" · "+accName($("mAcc").value)+(kind==="tr"?" → "+accName($("mTo").value):"")}
function prepTx(){var fresh=!$("mAmt").value;$("mDate").value=today;if(fresh){catTouched=false;var id=accPre||S.lastAcc;if(id&&accById(id)&&!accById(id).closed)$("mAcc").value=id;$("mRep").value=""}accPre=null;$("mMore").open=kind==="tr";buildCatGrid();sumUpd();
  setTimeout(function(){var a=$("mAmt");if(a&&!a.value){try{a.focus()}catch(x){}}},80)}
var _os=openSheet;openSheet=function(id){_os(id);if(id==="c-tx")prepTx()};
$("fTx").addEventListener("submit",function(){var a=parseFloat($("mAmt").value);if(!(a>0))return;S.lastAcc=$("mAcc").value;var f=$("mRep").value;if(!f||kind==="tr"||$("mShare").checked||$("mSplit").checked)return;
  var cat=$("mCat").value,sub=$("mSub").value,r={id:uid(),name:$("mNote").value.trim()||sub||cat,kind:kind==="in"?"stipendio":"altro",dir:kind,amt:a,acc:$("mAcc").value,cat:cat,freq:f,start:$("mDate").value,tax:26,n:0};r.start=recDate(r,1);S.rec.push(r);
  setTimeout(function(){run();save();render()},0)},true);
$("mNote").addEventListener("input",function(){if(catTouched||kind==="tr")return;var v=this.value.trim();if(v.length<3)return;var cat="",sub="",b=BR(v),cl=catsFor(kd());
  if(b){Object.keys(S.sub||{}).forEach(function(c){var m=S.sub[c].filter(function(x){var bb=BR(x);return bb&&bb[0]===b[0]})[0];if(m&&cl.indexOf(c)>=0){cat=c;sub=m}});if(!cat&&BCAT[b[0]])cat=BCAT[b[0]]}
  if(!cat){var lv=nz(v),m2=S.tx.slice().reverse().filter(function(t){return t.type===kd()&&t.note&&!t.auto&&!isInv(t.cat)&&nz(t.note).indexOf(lv)===0})[0];if(m2){cat=m2.cat;sub=m2.sub||""}}
  if(cat&&cl.indexOf(cat)>=0){$("mCat").value=cat;buildSub();$("mSub").value=sub&&((S.sub||{})[cat]||[]).indexOf(sub)>=0?sub:"";buildCatGrid();pvUpd()}});
["mDate","mAcc","mTo"].forEach(function(i){$(i).addEventListener("change",sumUpd)});
/* --- ricorrenze: modelli --- */
var RT=[["Stipendio","stipendio"],["Pensione","pensione"],["Affitto","altro"],["Netflix","abbonamento"],["Spotify","abbonamento"],["Disney+","abbonamento"],["Prime Video","abbonamento"],["YouTube Premium","abbonamento"],["Luce","utenza"],["Gas","utenza"],["Acqua","utenza"],["Internet","utenza"],["Telefono","utenza"]];
function tplHtml(){return RT.map(function(t,i){var b=BR(t[0]);return '<button type="button" class="tp" data-tpl="'+i+'">'+(b?lgo(b,1):ci(t[0],"",1))+esc(t[0])+'</button>'}).join("")}
/* --- home --- */
function donut(L,tot,lab){var r=15.9155,off=0,sg=L.map(function(it){var p=it.v/tot*100,d=Math.max(p-.8,.01);var s='<circle r="'+r+'" cx="21" cy="21" fill="none" stroke="'+it.c+'" stroke-width="6" stroke-dasharray="'+d.toFixed(2)+' '+(100-d).toFixed(2)+'" stroke-dashoffset="'+(25-off).toFixed(2)+'"/>';off+=p;return s}).join("");
  return '<svg viewBox="0 0 42 42" role="img" aria-label="Spese per categoria"><circle r="'+r+'" cx="21" cy="21" fill="none" stroke="var(--chip)" stroke-width="6"/>'+sg+'<text x="21" y="21" text-anchor="middle" style="font:700 4.2px var(--ff);fill:var(--ink)">'+eur.format(tot)+'</text><text x="21" y="26" text-anchor="middle" style="font:600 2.6px var(--ff);fill:var(--mute)">'+(lab||"questo mese")+'</text></svg>'}
function homeX(){var liq=S.acc.reduce(function(s,a){return s+(liqOk(a)?liqBal(a):0)},0),ex=S.acc.reduce(function(s,a){return s+(liqOk(a)?0:liqBal(a))},0),iv=S.inv.reduce(function(s,i){return s+invVal(i)},0),L=Math.max(liq,0),X=Math.max(ex,0),V=Math.max(iv,0),T=L+X+V;
  $("nwBar").innerHTML=T>0?'<i style="width:'+(L/T*100).toFixed(1)+'%;background:#FAF8F5" title="Liquidità"></i>'+(X>0?'<i style="width:'+(X/T*100).toFixed(1)+'%;background:#C9BFB2" title="Conti esclusi dalla liquidità"></i>':'')+'<i style="width:'+(V/T*100).toFixed(1)+'%;background:#3DDC84" title="Investito"></i>':'';
  var m=today.slice(0,7),bc={},tot=0;S.tx.forEach(function(t){if(t.type==="out"&&!isInv(t.cat)&&t.date.slice(0,7)===m&&t.date<=today){bc[t.cat]=(bc[t.cat]||0)+t.amt;tot+=t.amt}});
  var ks=Object.keys(bc).sort(function(a,b){return bc[b]-bc[a]});if(!ks.length){$("hCat").innerHTML='<p class="empty">Nessuna spesa questo mese.</p>';return}
  var top=ks.slice(0,6),rest=ks.slice(6).reduce(function(s,k){return s+bc[k]},0),it=top.map(function(k){return{k:k,v:bc[k],c:ccol(k)}});if(rest>0)it.push({k:"Altre",v:rest,c:"#9AA3AE"});
  $("hCat").innerHTML='<div class="dn">'+donut(it,tot)+'<div class="dl">'+it.map(function(x){return '<div class="row tap"'+(x.k==="Altre"?' data-go="tx"':' data-gocat="'+esc(x.k)+'"')+'><span class="ent">'+(x.k==="Altre"?chip("tag","#9AA3AE",1):ci(x.k,"",1))+'<span>'+esc(x.k)+'<small>'+Math.round(x.v/tot*100)+'%</small></span></span><b class="out">'+eur.format(x.v)+'</b></div>'}).join("")+'</div></div>'}
/* --- dettaglio conto --- */
var accdI=null;
function mlab(d){return new Date(d+"T00:00").toLocaleDateString("it-IT",{month:"long",year:"numeric"})}
function accDetRow(t,aid){var tr=t.type==="tr",inn=tr?t.to===aid:t.type==="in",sub=fmtD(t.date)+' · '+(tr?(t.to===aid?"da "+esc(accName(t.acc)):"verso "+esc(accName(t.to))):esc(t.cat)+(t.sub?" › "+esc(t.sub):""))+(t.auto?' · automatico':'')+(t.date>today?' · in arrivo':'');
  return '<div class="row tap" data-row="'+t.id+'"><span class="ent">'+ti(t)+'<span>'+esc(t.note||t.sub||t.cat)+'<small>'+sub+'</small></span></span><b class="amt '+(inn?"inc":"out")+'">'+(inn?"+":"−")+eur.format(t.amt)+'</b></div>'}
function accDet(){var a=accById(accdI);if(!a){$("accdBody").innerHTML="";return}var b=bal(a),L=S.tx.filter(function(t){return t.acc===a.id||t.to===a.id}).sort(function(x,y){return y.date.localeCompare(x.date)}).slice(0,300),cur="",h="",mm=today.slice(0,7),mi=0,mo=0;
  S.tx.forEach(function(t){if(t.date.slice(0,7)!==mm||t.date>today)return;if(t.type==="in"&&t.acc===a.id)mi+=t.amt;else if(t.type==="out"&&t.acc===a.id)mo+=t.amt;else if(t.type==="tr"){if(t.to===a.id)mi+=t.amt;if(t.acc===a.id)mo+=t.amt}});
  L.forEach(function(t){var k=t.date.slice(0,7);if(k!==cur){cur=k;var s=0;L.forEach(function(x){if(x.date.slice(0,7)===k&&x.date<=today){s+=(x.type==="in"||(x.type==="tr"&&x.to===a.id))?x.amt:-x.amt}});h+='<div class="mh"><span>'+esc(mlab(t.date))+'</span><span>'+(s>=0?"+":"−")+eur.format(Math.abs(s))+'</span></div>'}h+=accDetRow(t,a.id)});
  $("accdBody").innerHTML='<div class="accd-h">'+ai(a)+'<span><h2 style="margin:0">'+esc(a.name)+'</h2><small class="sbt">'+esc(tname(atype(a)))+(accSub(a)?' · '+accSub(a):'')+'</small></span></div>'+
   '<p class="big" style="font-size:40px'+(b<0?";color:var(--out)":"")+'">'+eur.format(b)+'</p>'+
   '<div class="g2" style="margin:12px 0"><div><div class="lbl">Entrate del mese</div><b class="inc">'+eur.format(mi)+'</b></div><div><div class="lbl">Uscite del mese</div><b class="out">'+eur.format(mo)+'</b></div></div>'+
   '<div class="acts three"><button type="button" data-accadd="'+a.id+'">+ Movimento</button><button type="button" data-acset="'+a.id+'">Impostazioni</button></div>'+
   '<h2 style="margin-top:20px">Movimenti del conto</h2>'+(L.length?h:'<p class="empty">Nessun movimento su questo conto.</p>')}
function showAcc(id){accdI=id;accDet();openSheet("c-accd")}
/* --- categorie: rinomina --- */
var renK=null,SYSC=["Stipendio/Pensione","Interessi","Commissioni e costi","Quote condivise","Dividendi","Investimenti","Spiccioli investiti","Cashback"];
function catList(){function row(nm,par){var key=par?par+"|"+nm:nm,ic=par?(BR(nm)?lgo(BR(nm),1):ci(nm,par,1)):ci(nm),del=par?'data-cs="'+esc(par)+'|'+esc(nm)+'"':'data-c="'+esc(nm)+'"',st=par?' style="margin-left:18px;padding:5px 0"':'';
    if(renK===key)return '<div class="row"'+st+'><span class="ent" style="flex:1">'+ic+'<input data-rn="1" value="'+esc(nm)+'" maxlength="30" style="flex:1;min-width:0"></span><span style="display:flex;gap:6px"><button type="button" data-rnok="1">Salva</button><button type="button" class="x" data-rnx="1" aria-label="Annulla">✕</button></span></div>';
    return '<div class="row"'+st+'><span class="ent">'+ic+'<span>'+esc(nm)+'</span></span><span style="display:flex;gap:6px">'+((par||SYSC.indexOf(nm)<0)?'<button type="button" class="x" data-cren="'+esc(key)+'" aria-label="Rinomina">'+I("pencil",15)+'</button>':'')+'<button class="x" '+del+' aria-label="Elimina">✕</button></span></div>'}
  function blk(t,L){return '<div class="lbl" style="margin:10px 0 2px">'+t+'</div>'+L.map(function(c){return row(c)+((S.sub||{})[c]||[]).map(function(x){return row(x,c)}).join("")}).join("")}
  return blk("Spese",exCats())+blk("Entrate",inCats())}
function renameCat(key,nw){nw=(nw||"").trim();if(!nw)return"Scrivi un nome.";var i=key.indexOf("|"),old;S.sub=S.sub||{};
  if(i>=0){var par=key.slice(0,i),so=key.slice(i+1),L=S.sub[par]||[];if(nw===so)return"";if(L.indexOf(nw)>=0)return"Esiste già una sottocategoria con questo nome.";snap();L[L.indexOf(so)]=nw;S.tx.forEach(function(t){if(t.cat===par&&t.sub===so)t.sub=nw});return""}
  old=key;if(nw===old)return"";if(allCats().some(function(c){return c.toLowerCase()===nw.toLowerCase()&&c!==old}))return"Esiste già una categoria con questo nome.";
  snap();S.cico=S.cico||{};var r=cm(old);S.cico[nw]=r?[r[1],r[2]]:["tag",hue(old)];
  S.tx.forEach(function(t){if(t.cat===old)t.cat=nw});S.rec.forEach(function(x){if(x.cat===old)x.cat=nw});
  if(S.sub[old]){var ex=S.sub[nw]||[];S.sub[old].forEach(function(x){if(ex.indexOf(x)<0)ex.push(x)});S.sub[nw]=ex;delete S.sub[old]}
  var ix=(S.cats||[]).indexOf(old),ii=(S.icats||[]).indexOf(old);
  if(ix>=0)S.cats[ix]=nw;else if(ii>=0)S.icats[ii]=nw;else{if(INCATS.indexOf(old)>=0)S.icats=(S.icats||[]).concat([nw]);else S.cats=(S.cats||[]).concat([nw]);S.hidden=(S.hidden||[]).concat([old])}
  ["out","in"].forEach(function(q){if(S.cord&&S.cord[q])S.cord[q]=S.cord[q].map(function(x){return x===old?nw:x})});S.ren=S.ren||{};Object.keys(S.ren).forEach(function(k){if(S.ren[k]===old)S.ren[k]=nw});S.ren[old]=nw;delete S.ren[nw];Object.keys(S.ren).forEach(function(k){if(S.ren[k]===k)delete S.ren[k]});applyRen();return""}
/* --- investimenti: nuovo, semplificato --- */
var NOCODE=["Valute (FIAT)","Peer to peer lending","Crowdfunding","Private equity","Polizze e gestioni","Altro"],NODIV=["Forex","Valute (FIAT)","Criptovalute","Oro e materie prime"];
function invType(){var t=$("iType").value;if(!t)return;$("iDC").hidden=NOCODE.indexOf(t)>=0;$("iDD").hidden=NODIV.indexOf(t)>=0;var bd=t==="Obbligazioni"||t==="Titoli di Stato";$("iDDs").textContent=bd?"Cedola":"Dividendo";$("iDivL").textContent=bd?"Paga cedole":"Distribuisce dividendi (lascia spento se è ad accumulo)"}
$("iDf").innerHTML=Object.keys(FQ).map(function(k){return '<option value="'+k+'"'+(k==="q"?" selected":"")+'>'+FQ[k][0]+'</option>'}).join("");
$("iType").addEventListener("change",invType);
$("fInv").onsubmit=function(e){e.preventDefault();var cap=parseFloat($("iCap").value)||0,q=parseFloat($("iQty").value)||0,c=parseFloat($("iCost").value)||0,px=parseFloat($("iPx").value)||0;
  if(q>0&&c>0){}else if(cap>0&&c>0)q=Math.round(cap/c*1e6)/1e6;else if(q>0&&cap>0)c=cap/q;else if(cap>0){q=1;c=cap}else{$("iHint").textContent="Inserisci il capitale investito, oppure quantità e prezzo.";$("iDQ").open=true;return}
  if(!(px>0))px=c;var dy=parseFloat($("iDy").value)||0,o={id:uid(),date:$("iDate").value||today,type:"buy",q:q,p:c,fee:parseFloat($("iFee").value)||0},
  ni={id:uid(),name:$("iName").value.trim(),type:$("iType").value,px:px,acc:$("iAcc").value,isin:$("iIsin").value.trim().toUpperCase(),own:$("iOwn").value,qty:0,cost:0,ops:[o],dv:$("iDiv").checked||dy>0,tv:normTv($("iTv").value)};if($("iIn").checked&&ni.acc)ni.inSaldo=true;
  if(dy>0){ni.dy=dy;ni.df=$("iDf").value}
  calc(ni);S.inv.push(ni);if(ni.acc&&$("iDeduct").checked&&!ni.inSaldo)opCash(ni,o);
  ["iName","iQty","iCap","iCost","iPx","iDy","iIsin","iTv"].forEach(function(i){$(i).value=""});$("iFee").value="0";$("iDate").value=today;$("iDiv").checked=false;$("iDeduct").checked=true;$("iIn").checked=false;$("iHint").textContent="Bastano nome, tipo e capitale. Il resto si apre dalle tendine.";["iDQ","iDA","iDD","iDC"].forEach(function(i){$(i).open=false});save();render()};
/* --- render esteso --- */
var _r=render;render=function(a){_r(a);homeX();buildCatGrid();sumUpd();$("rTpl").innerHTML=tplHtml();invType();var ia=$("iAcc");if(ia&&!ia.value){var ic=S.acc.filter(function(x){return atype(x)==="investimento"&&!x.closed})[0];if(ic)ia.value=ic.id}};
/* --- eventi --- */
document.addEventListener("click",function(e){var t=e.target,b=t.closest&&t.closest("[data-cg],[data-cgall],[data-cgnew],[data-sg],[data-tpl],[data-go],[data-gocat],[data-acd],[data-acg],[data-acset],[data-accadd],[data-row],[data-cren],[data-rnok],[data-rnx],#c-tx .seg [data-k]");if(!b)return;
  function A(k){return b.getAttribute(k)}
  if(A("data-row")!==null){if(t.closest("button,a,input,select"))return;var x=document.createElement("button");x.setAttribute("data-et",A("data-row"));FINROOT.appendChild(x);x.click();x.remove();return}
  if(A("data-cg")!==null){$("mCat").value=A("data-cg");catTouched=true;buildSub();pvUpd();buildCatGrid();return}
  if(A("data-cgall")){catAll=!catAll;buildCatGrid();return}
  if(A("data-cgnew")){openSheet("c-cat");return}
  if(A("data-sg")!==null){var v=A("data-sg");$("mSub").value=$("mSub").value===v?"":v;catTouched=true;pvUpd();buildSubGrid();return}
  if(A("data-k")!==null){setTimeout(function(){buildCatGrid();sumUpd();if(kind==="tr")$("mMore").open=true},0);return}
  if(A("data-tpl")!==null){var tp=RT[+A("data-tpl")];$("rName").value=tp[0];$("rKind").value=tp[1];$("rKind").dispatchEvent(new Event("change",{bubbles:true}));$("rName").dispatchEvent(new Event("input",{bubbles:true}));setTimeout(function(){$("rAmt").focus()},30);return}
  if(A("data-go")){tab=A("data-go");render();finTop();return}
  if(A("data-gocat")!==null){var cg=A("data-gocat");tab="tx";render();$("fM").value=today.slice(0,7);$("fQ").value=cg;render();finTop();return}
  if(A("data-acd")!==null){if(t.closest("summary"))e.preventDefault();showAcc(A("data-acd"));return}
  if(A("data-acg")!==null){e.preventDefault();var d=b.closest("details");if(d)d.open=!d.open;return}
  if(A("data-acset")!==null){var id=A("data-acset");closeSheet();tab="acc";openAcc[id]=true;render();setTimeout(function(){var el=document.querySelector('[data-acc="'+id+'"]');if(el)el.scrollIntoView({block:"start"})},50);return}
  if(A("data-accadd")!==null){var id2=A("data-accadd");accPre=id2;closeSheet();if(kind!=="out")document.querySelector('#c-tx .seg [data-k="out"]').click();setTimeout(function(){openSheet("c-tx");$("mAcc").value=id2;sumUpd()},10);return}
  if(A("data-cren")!==null){renK=A("data-cren");$("lCat").innerHTML=catList();var inp=$("lCat").querySelector("[data-rn]");if(inp){inp.focus();inp.select()}return}
  if(A("data-rnx")){renK=null;$("lCat").innerHTML=catList();return}
  if(A("data-rnok")){var inp2=$("lCat").querySelector("[data-rn]"),msg=renameCat(renK,inp2?inp2.value:"");if(msg){$("st").textContent=msg;return}renK=null;save();render();return}});
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.getAttribute&&e.target.getAttribute("data-rn")){e.preventDefault();var k=document.querySelector("[data-rnok]");if(k)k.click()}});

/* viste */
var TABS=[["home","Panoramica"],["tx","Movimenti"],["acc","Conti"],["inv","Investimenti"]];
var TT={home:["","La situazione di oggi"],tx:["Movimenti","Registra, ripartisci e dividi le spese"],rec:["Ricorrenti","Stipendi, abbonamenti e utenze"],acc:["Conti","Saldi, fidi e costi di gestione"],inv:["Investimenti","Il tuo portafoglio"]},IC={home:I("home",22),tx:I("swap",22),rec:I("repeat",22),acc:I("card",22),inv:I("trend",22)};
function nav(){var tt=TT[tab],hr=new Date().getHours();$("ttl").innerHTML='<div class="pg">'+(tab==="home"?(hr<12?"Buongiorno":hr<18?"Buon pomeriggio":"Buonasera")+", famiglia":tt[0])+'</div><p class="sub">'+tt[1]+'</p>';
  $("fnav").innerHTML=TABS.map(function(t,i){return (i===2?'<button class="plus" data-plus="1" aria-label="Nuovo">+</button>':'')+'<button data-t="'+t[0]+'" aria-pressed="'+(tab===t[0])+'"><span class="ic">'+IC[t[0]]+'</span>'+(t[0]==="home"?"Home":t[1])+'</button>'}).join("");
  TABS.forEach(function(t){$("p-"+t[0]).hidden=tab!==t[0]});$("p-rec").hidden=tab!=="tx"}
function opts(list,sel){return list.map(function(x){return '<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>'}).join("")}
function fillSel(){var a=S.acc.filter(function(x){return(atype(x)!=="persona"||x.id===settleP)&&!x.closed}).map(function(x){return[x.id,x.name]}),c=CATS.map(function(x){return[x,x]});
  ["mAcc","mTo","rAcc"].forEach(function(id){var v=$(id).value;$(id).innerHTML=opts(a);if(v&&accById(v))$(id).value=v});
  [["mCat",kind==="in"?"in":"out"],["rCat",KIND[$("rKind").value][0]]].forEach(function(p){var v=$(p[0]).value;$(p[0]).innerHTML=catOpts(p[1]);if(v&&allCats().indexOf(v)>=0)$(p[0]).value=v});
  if(!$("iType").options.length){if(!$("rCat").value)$("rCat").value="Stipendio/Pensione";$("iType").innerHTML=opts(Object.keys(ITYPES).map(function(k){return[k,k]}))}
  $("mTo").selectedIndex=Math.min(1,S.acc.length-1);var iv=$("iAcc").value;$("iAcc").innerHTML=invAccOpts(iv);buildSub();fillCat();var wv=$("mWho").value;$("mWho").innerHTML=mem().map(function(x){return '<option>'+esc(x)+'</option>'}).join("");if(wv&&mem().indexOf(wv)>=0)$("mWho").value=wv;var ov=$("fOwn").value;$("fOwn").innerHTML='<option value="">Tutti</option><option value="__c">Comune</option>'+mem().map(function(x){return '<option>'+esc(x)+'</option>'}).join("");if(ov)$("fOwn").value=ov;$("aOwn").innerHTML=ownOpts("");$("iOwn").innerHTML=ownOpts("");updSpic()}
var TYPES=[["corrente","Conti correnti e carte di debito"],["contanti","Contanti"],["risparmi","Risparmi"],["credito","Carte di credito"],["deposito","Conti deposito"],["investimento","Conti investimento"],["persona","Persone (debiti e crediti)"]];
function atype(a){return a.type||"corrente"}
function tname(t){return TYPES.filter(function(x){return x[0]===t})[0][1]}
function invVal(i){return i.qty*i.px}
function invSum(a){return S.inv.filter(function(i){return i.acc===a.id}).reduce(function(s,i){return s+invVal(i)},0)}
function ownTxt(a){return [a.own].concat(a.co||[]).filter(Boolean).map(function(x){return esc(x)}).join(" + ")}
function accSub(a){var s=accSub0(a),o=ownTxt(a);if(!liqOk(a))s=(s?s+" · ":"")+"fuori dalla liquidità";return o?o+(s?" · "+s:""):s}
/* conti esclusi dalla liquidità (es. fondo emergenze, conto vincolato): restano nel patrimonio netto */
/* quote già comprese nel saldo del loro conto (polizza, conto deposito, gestione…): contano tra gli investimenti,
   quindi si tolgono dalla liquidità di quel conto per non contarle due volte */
function inSaldoVal(a){return S.inv.filter(function(i){return i.acc===a.id&&i.inSaldo}).reduce(function(s,i){return s+invVal(i)},0)}
function liqBal(a){var b=bal(a),v=inSaldoVal(a);return v?(b>0?Math.max(0,b-v):b):b}
function liqOk(a){if(a.fee&&a.fee.noliq)return false;if(a.gid){var g=G(a.gid);if(g&&g.noliq)return false}return true}
/* i conti del gruppo contanti (tipo "contanti" o gruppo "Contanti") non possono avere un fido */
function noFido(a){return atype(a)==="contanti"||nz(a.grp)==="contanti"}
function dropFido(a){if(noFido(a)&&a.fee&&a.fee.fido!=null)delete a.fee.fido}
function accSub0(a){var t=atype(a),f=a.fee||{},b=bal(a),fx=noFido(a)?0:+f.fido||0,lm=+f.limite||0;if(t==="persona")return b>0.004?"Ti deve "+eur.format(b):b<-0.004?"Devi "+eur.format(-b):"Siete pari";
  if(t==="corrente"&&fx>0)return "Fido "+eur.format(fx)+" · disponibile "+eur.format(b+fx)+(b+fx<0?" (oltre il fido)":"");
  if(t==="credito"&&lm>0)return "Limite "+eur.format(lm)+" · disponibile "+eur.format(lm+b)+(lm+b<0?" (oltre il limite)":"");
  var vin=inSaldoVal(a);if(vin&&t!=="investimento")return "di cui investito "+eur.format(vin)+" · liquidità "+eur.format(liqBal(a));
  if(t==="investimento"){var v=invSum(a),lb=liqBal(a);return "Liquidità "+eur.format(lb)+" · investito "+eur.format(v)+" · totale "+eur.format(lb+v)}
  return ""}
/* spiccioli (arrotondamento) e cashback hanno destinazioni separate: f.rdest e f.cbdest = "p:<posizione>" | "a:<conto>" | "" */
function perks(t){if(t.type!=="out")return;var a=accById(t.acc);if(!a)return;var f=a.fee||{};
  if(!perkOk(a)){if(f.rup||+f.cbp)pmsg("Spiccioli e cashback non valgono per i conti contanti, risparmi e deposito.");return}
  if(["Spiccioli investiti","Cashback","Investimenti","Commissioni e costi"].indexOf(t.cat)>=0)return;
  if(f.rup){var d1=pdest(a,"rdest");if(!d1)pmsg("Spiccioli non registrati: in ⚙︎ del conto «"+a.name+"» scegli «Dove vanno gli spiccioli».");
    else{var st=+f.rstep||1,r=Math.round((Math.ceil(t.amt/st-1e-9)*st-t.amt)*(+f.rmul||1)*100)/100;
      if(r<0.01)pmsg("Nessuno spicciolo: l'importo è già tondo.");else pmsg(sendTo(d1,a,r,t.date,"sp")?"Spiccioli "+eur.format(r)+" → "+d1.name:"Spiccioli non investiti: «"+d1.name+"» ha prezzo attuale 0 €. Aggiornalo nella posizione.")}}
  var cp=+f.cbp||0;if(cp>0){var got=S.tx.filter(function(x){return x.acc===a.id&&x.cat==="Cashback"&&inPer(x.date,t.date,f.cbper)}).reduce(function(s,x){return s+x.amt},0),rt=(+f.cbth>0&&got>=+f.cbth)?(+f.cbp2||0):cp;var c=Math.round(t.amt*rt)/100;if(+f.cblim>0)c=Math.min(c,Math.max(0,Math.round((+f.cblim-got)*100)/100));
    if(c>=0.01){S.tx.push({id:uid(),date:t.date,type:"in",amt:c,acc:a.id,cat:"Cashback",note:"Cashback "+cp+"%",auto:1});
      var d2=pdest(a,"cbdest"),ok2=d2?sendTo(d2,a,c,t.date,"cb"):true;pmsg("Cashback +"+eur.format(c)+(d2?(ok2?" → "+d2.name:" (non investito: «"+d2.name+"» ha prezzo 0 €)"):""))}
    else pmsg("Cashback: niente, importo troppo piccolo o limite del periodo raggiunto.")}}
function cands(){return S.acc.filter(function(x){return atype(x)!=="persona"&&!x.closed})}
function updSplit(){var el=$("splitRem");if(!el)return;var s=0;document.querySelectorAll("[data-s]").forEach(function(i){s+=parseFloat(i.value)||0});$("mAmt").value=s>0?(Math.round(s*100)/100).toFixed(2):"";el.textContent="Totale: "+eur.format(s)+" (calcolato in automatico)";updShare()}
function buildSplit(){var on=$("mSplit").checked&&kind!=="tr";$("mAmt").readOnly=on;$("splitBox").hidden=!on;if(!on)return;var cur=$("mAcc").value,tot=parseFloat($("mAmt").value)||0;
  $("splitBox").innerHTML=cands().map(function(x){return '<label style="flex-direction:row;align-items:center;gap:8px;margin-bottom:6px"><span style="flex:1;color:var(--ink)">'+esc(x.name)+'</span><input type="number" min="0" step="0.01" inputmode="decimal" data-s="'+x.id+'" value="'+(x.id===cur&&tot?tot:"")+'" style="width:110px"></label>'}).join("")+'<p class="hint" id="splitRem"></p>';updSplit()}
function accRow(a){var b=bal(a),pe=atype(a)==="persona";return '<div class="row'+(pe?'':' tap')+'"'+(pe?'':' data-acd="'+a.id+'"')+'><span class="ent">'+ai(a)+'<span>'+esc(a.name)+'<small>'+tname(atype(a))+(accSub(a)?' · '+accSub(a):'')+'</small></span></span><b class="'+(b<0?"out":"")+'">'+eur.format(b)+'</b></div>'}
var subFlag=false;
function openSheet(id){document.querySelectorAll(".fc.open").forEach(function(c){c.classList.remove("open")});document.body.classList.add("sheet");$(id).classList.add("open");$("shClose").hidden=false;finTop()}
function closeSheet(){document.querySelectorAll(".fc.open").forEach(function(c){c.classList.remove("open")});$("shClose").hidden=true;subFlag=false;document.body.classList.remove("sheet");if(settleP){settleP=null;fillSel()}}
function busy(b,ms){b.classList.add("busy");setTimeout(function(){b.classList.remove("busy")},ms||700)}
function hAccRows(){return tOrder().map(function(T){var L=S.acc.filter(function(a){return atype(a)===T[0]&&ownOk(a)&&!a.closed});if(!L.length)return"";var tot=L.reduce(function(s,a){return s+bal(a)},0);return '<details class="tg" data-h="'+T[0]+'"'+(openAcc["h"+T[0]]?" open":"")+'><summary><span class="ent">'+TI(T[0])+'<span>'+T[1]+'</span></span><b class="'+(tot<0?"out":"")+'">'+eur.format(tot)+'</b></summary>'+L.map(accRow).join("")+'</details>'}).join("")}
function people(){return S.acc.filter(function(a){return atype(a)==="persona"})}
function shareRow(id,name){return '<label style="flex-direction:row;align-items:center;gap:8px;margin-bottom:6px"><span style="flex:1;color:var(--ink)">'+esc(name)+'</span><input type="number" min="0" step="0.01" inputmode="decimal" data-q="'+id+'" value="'+esc(shVals[id]||"")+'" style="width:110px"></label>'}
function updShare(){var el=$("shRem");if(!el)return;var tot=parseFloat($("mAmt").value)||0,s=0;document.querySelectorAll("[data-q]").forEach(function(i){s+=parseFloat(i.value)||0});
  if(payer!=="me"){el.textContent=s>0?"Il tuo debito verso "+accName(payer)+" aumenta di "+eur.format(s)+".":"Inserisci la tua quota.";return}
  var r=Math.round((tot-s)*100)/100;el.textContent=r===0?"Importo ripartito per intero.":(r>0?"Ancora da ripartire: ":"Eccedenza: ")+eur.format(Math.abs(r))}
function buildShare(){document.querySelectorAll("[data-q]").forEach(function(i){shVals[i.getAttribute("data-q")]=i.value});
  var on=$("mShare").checked&&kind==="out";$("shareBox").hidden=!on;if(!on)return;
  var P=people();shareSel=shareSel.filter(function(id){return accById(id)});if(payer!=="me"&&!accById(payer))payer="me";
  var h='<label>Chi ha pagato<select id="shPayer"><option value="me">Ho pagato io (dal conto scelto)</option>'+P.map(function(p){return '<option value="'+p.id+'"'+(payer===p.id?" selected":"")+'>'+esc(p.name)+'</option>'}).join("")+'</select></label>';
  if(payer==="me"){
    h+='<div class="lbl" style="margin:8px 0 4px">Con chi dividi</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">'+P.map(function(p){return '<button type="button" data-p="'+p.id+'" aria-pressed="'+(shareSel.indexOf(p.id)>=0)+'">'+esc(p.name)+'</button>'}).join("")+'</div>'+
      '<div style="display:flex;gap:6px;margin-bottom:8px"><input id="shNew" maxlength="30" placeholder="Nuova persona (es. Marco)"><button type="button" id="shAdd">Aggiungi</button></div>'+
      shareRow("me","Io")+shareSel.map(function(id){return shareRow(id,accById(id).name)}).join("")+'<button type="button" id="shEq" style="margin:4px 0">Parti uguali</button>';
  }else h+=shareRow("me","La mia quota");
  h+='<p class="hint" id="shRem"></p>';$("shareBox").innerHTML=h;updShare()}
function shareEq(){var tot=parseFloat($("mAmt").value)||0,ids=["me"].concat(shareSel),each=Math.floor(tot/ids.length*100)/100,rest=Math.round((tot-each*ids.length)*100)/100;
  ids.forEach(function(id,k){shVals[id]=(each+(k===0?rest:0)).toFixed(2);var inp=document.querySelector('[data-q="'+id+'"]');if(inp)inp.value=shVals[id]});updShare()}
function addPerson(){var n=$("shNew").value.trim();if(!n)return;var ex=people().filter(function(p){return p.name.toLowerCase()===n.toLowerCase()})[0],id;
  if(ex)id=ex.id;else{id=uid();S.acc.push({id:id,name:n,type:"persona",bal:0,fee:{}});save()}
  if(shareSel.indexOf(id)<0)shareSel.push(id);render();buildShare()}
function personRow(a){var b=bal(a),used=S.tx.some(function(t){return t.acc===a.id||t.to===a.id});return '<div class="row"><span class="ent">'+av(a.name)+'<span>'+esc(a.name)+'<small>'+accSub(a)+'</small></span></span><span style="display:flex;gap:8px;align-items:center"><b class="'+(b<0?"out":"inc")+'">'+eur.format(b)+'</b>'+(Math.abs(b)>=0.01?'<button class="x" data-sd="'+a.id+'">Salda</button>':'')+(!used?'<button class="x" data-pdel="'+a.id+'" aria-label="Elimina">✕</button>':'')+'</span></div>'}
function invAccOpts(sel){var o=function(a){return '<option value="'+a.id+'"'+(sel===a.id?" selected":"")+'>'+esc(a.name)+'</option>'},oth=S.acc.filter(function(a){var t=atype(a);return t!=="investimento"&&t!=="persona"&&(!a.closed||a.id===sel)});
  return '<option value="">Nessun conto</option>'+S.acc.filter(function(a){return atype(a)==="investimento"}).map(o).join("")+(oth.length?'<optgroup label="Altri conti">'+oth.map(o).join("")+'</optgroup>':'')+'<option value="__new">＋ Nuovo conto investimenti…</option>'}
function invTax(i){var g=i.qty*(i.px-i.cost);return g>0?g*ITYPES[i.type]/100:0}
function render(skipAcc){balC=null;today=iso(new Date());if(subFlag)closeSheet();
  fillSel();nav();$("lCat").innerHTML=catList();$("lFam").innerHTML=mem().map(function(m,i){return '<div class="row"><span>'+esc(m)+'</span>'+(mem().length>1?'<button class="x" data-fd="'+i+'" aria-label="Elimina">✕</button>':'')+'</div>'}).join("");
  var liq=S.acc.reduce(function(s,a){return s+(liqOk(a)?liqBal(a):0)},0),exl=S.acc.reduce(function(s,a){return s+(liqOk(a)?0:liqBal(a))},0),iv=S.inv.reduce(function(s,i){return s+invVal(i)},0);
  $("nw").textContent=eur.format(liq+exl+iv);$("liq").textContent=eur.format(liq);$("invt").textContent=eur.format(iv);
  var m=today.slice(0,7),mi=0,mo=0;S.tx.forEach(function(t){if(t.date.slice(0,7)!==m||t.date>today||isInv(t.cat))return;if(t.type==="in")mi+=t.amt;else if(t.type==="out")mo+=t.amt});
  $("min").textContent=eur.format(mi);var bw={};S.tx.forEach(function(t){if(t.type==="out"&&!isInv(t.cat)&&t.date.slice(0,7)===m&&t.date<=today){var w=t.who||mem()[0];bw[w]=(bw[w]||0)+t.amt}});var bc={};S.tx.forEach(function(t){if(t.type==="out"&&!isInv(t.cat)&&t.date.slice(0,7)===m&&t.date<=today)bc[t.cat]=(bc[t.cat]||0)+t.amt});var kc=Object.keys(bc).sort(function(a,b){return bc[b]-bc[a]}).slice(0,8),mx=kc.length?bc[kc[0]]:1;
  $("hCat").innerHTML=kc.length?kc.map(function(k){return '<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><span class="ent">'+ci(k)+'<span>'+esc(k)+'</span></span><b class="out">'+eur.format(bc[k])+'</b></div><div style="height:8px;border-radius:6px;background:var(--chip)"><div style="height:8px;border-radius:6px;background:'+ccol(k)+';width:'+Math.round(bc[k]/mx*100)+'%"></div></div></div>'}).join(""):'<p class="empty">Nessuna spesa questo mese.</p>';
  $("cWho").hidden=mem().length<2;$("hWho").innerHTML=mem().map(function(n){return '<div class="row"><span>'+esc(n)+'</span><b class="out">'+eur.format(bw[n]||0)+'</b></div>'}).join("");$("mout").textContent=eur.format(mo);
  $("hAcc").innerHTML=hAccRows();
  var lim=addM(today,1),due=S.rec.map(function(r){return{d:recDate(r,r.n||0),ic:ri(r),nm:r.name,sb:esc(accName(r.acc)),dir:r.dir,amt:r.amt}});
  /* dividendi previsti: posizioni a distribuzione con prossimo pagamento e aliquota impostati */
  S.inv.forEach(function(i){var e=i.dv&&i.dn?divEst(i):null;if(e)due.push({d:i.dn,ic:posIcon(i),nm:(i.type==="Obbligazioni"||i.type==="Titoli di Stato"?"Cedola ":"Dividendo ")+i.name,sb:(i.dn<today?"in ritardo · ":"")+"previsto, netto"+(i.acc?" · "+esc(accName(i.acc)):""),dir:"in",amt:e.net,pos:i.id})});
  due=due.filter(function(x){return x.d<=lim}).sort(function(a,b){return a.d.localeCompare(b.d)}).slice(0,6);
  $("hDue").innerHTML=due.length?due.map(function(x){return '<div class="row'+(x.pos?' tap" data-dvpos="'+x.pos:'')+'"><span class="ent">'+x.ic+'<span>'+esc(x.nm)+'<small>'+fmtD(x.d)+' · '+x.sb+'</small></span></span><b class="'+(x.dir==="in"?"inc":"out")+'">'+(x.dir==="in"?"+":"−")+eur.format(x.amt)+'</b></div>'}).join(""):'<p class="empty">Nessuna scadenza nei prossimi 30 giorni.</p>';

  var fq=($("fQ").value||"").toLowerCase(),fm=$("fM").value,so=$("fS").value,ms={};S.tx.forEach(function(t){ms[t.date.slice(0,7)]=1});
  $("fM").innerHTML='<option value="">Tutti i mesi</option>'+Object.keys(ms).sort().reverse().map(function(k){return '<option value="'+k+'"'+(k===fm?" selected":"")+'>'+k+'</option>'}).join("");
  var tx=S.tx.filter(function(t){return(!fm||t.date.slice(0,7)===fm)&&(!fq||((t.note||"")+" "+txTags(t).map(function(x){return "#"+x}).join(" ")+" "+t.cat+" "+(t.sub||"")+" "+(t.who||"")+" "+accName(t.acc)).toLowerCase().indexOf(fq)>=0)}).sort(function(a,b){return so==="a"?b.amt-a.amt:so==="n"?(a.note||a.cat).localeCompare(b.note||b.cat,"it"):b.date.localeCompare(a.date)}).slice(0,150);
  $("lTx").innerHTML=tx.length?tx.map(function(t){var tr=t.type==="tr",sg=t.type==="in"?"+":tr?"":"−";
    var sub=fmtD(t.date)+' · '+(tr?esc(accName(t.acc))+" → "+esc(accName(t.to)):esc(accName(t.acc))+' · '+esc(t.cat)+(t.sub?" › "+esc(t.sub):"")+(t.who&&mem().length>1?" · "+esc(t.who):""))+(t.auto?' · automatico':'')+(t.fx?' · '+String(t.fx.a.toFixed(2)).replace('.',',')+' '+esc(t.fx.c):'')+((t.tags||[]).length?' · '+t.tags.map(function(x){return '#'+esc(x)}).join(' '):'')+(t.ph?' · 📷':'');
    return '<div class="row tap" data-row="'+t.id+'"><span class="ent">'+ti(t)+'<span>'+esc(t.note||t.sub||t.cat)+'<small>'+sub+'</small></span></span><span style="display:flex;gap:8px;align-items:center"><b class="amt '+(t.type==="in"?"inc":tr?"trf":"out")+'">'+sg+eur.format(t.amt)+'</b><button class="x" data-d="'+t.id+'" aria-label="Elimina">✕</button></span></div>'}).join(""):'<p class="empty">Ancora nessun movimento.</p>';

  $("lRec").innerHTML=S.rec.length?S.rec.map(function(r){return '<div class="row"><span class="ent">'+ri(r)+'<span>'+esc(r.name)+'<small>'+FREQ[r.freq]+' · prossima '+fmtD(recDate(r,r.n||0))+' · '+esc(accName(r.acc))+'</small></span></span><span style="display:flex;gap:8px;align-items:center"><b class="amt '+(r.dir==="in"?"inc":"out")+'">'+(r.dir==="in"?"+":"−")+eur.format(r.amt)+'</b><button class="x" data-e="'+r.id+'" aria-label="Modifica">'+I("pencil",16)+'</button><button class="x" data-r="'+r.id+'" aria-label="Elimina">✕</button></span></div>'}).join(""):'<p class="empty">Nessuna regola. Aggiungi stipendio, abbonamenti e utenze.</p>';

  if(!skipAcc)$("lAcc").innerHTML=tOrder().map(function(T){var L=S.acc.filter(function(a){return atype(a)===T[0]&&ownOk(a)&&!a.closed});if(!L.length)return"";var tot=L.reduce(function(s,a){return s+bal(a)+(T[0]==="investimento"?invSum(a):0)},0);return '<details class="tg" data-h="c'+T[0]+'"'+(openAcc["hc"+T[0]]===false?"":" open")+'><summary><span><span class="dh" data-dg="'+T[0]+'">⠿</span>'+TI(T[0])+' '+T[1]+'</span><b class="'+(tot<0?"out":"")+'">'+eur.format(tot)+'</b></summary>'+L.map(accCard).join("")+'</details>'}).join("")+closedBlock();

  $("lInv").innerHTML=invHtml();posRefresh();
  updFee();
}
function fmtD(s){return new Date(s+"T00:00").toLocaleDateString("it-IT",{day:"numeric",month:"short"})}
function updFee(){var t=kind==="tr",a=accById($("mAcc").value),f=a&&a.fee?+a.fee[$("mBon").value]||0:0;
  $("mFee").textContent=t?(f>0?"Commissione di "+eur.format(f)+" addebitata sul conto di partenza.":"Nessuna commissione impostata per questo bonifico."):""}

/* eventi */
document.addEventListener("click",function(e){var el=e.target.closest?(e.target.closest("button")||e.target):e.target,g=function(k){return el.getAttribute&&el.getAttribute(k)};if(g("data-d")||g("data-r")||g("data-ri")||g("data-c")||g("data-cs")||g("data-ac")||g("data-fd")||g("data-ad")||g("data-pdel"))snap();
  if(g("data-t")){tab=g("data-t");render();finTop();if(g("data-plus"))setTimeout(function(){$("mAmt").focus()},60);return}
  if(g("data-k")){kind=g("data-k");document.querySelectorAll("[data-k]").forEach(function(b){b.setAttribute("aria-pressed",b===el)});
    $("wTo").hidden=$("wBon").hidden=kind!=="tr";$("wCat").hidden=kind==="tr";$("wSplit").hidden=kind==="tr";$("wShare").hidden=kind!=="out";$("wWho").hidden=kind==="tr";updSpic();$("c-tx").setAttribute("data-k",kind);$("mCat").innerHTML=catOpts(kind==="in"?"in":"out");buildSub();$("mAccL").textContent=kind==="tr"?"Dal conto":"Conto";updFee();buildSplit();buildShare();return}
  if(g("data-e")){var er=S.rec.filter(function(x){return x.id===g("data-e")})[0];if(!er)return;editRec=er.id;
    $("rName").value=er.name;$("rKind").value=er.kind;$("rAmt").value=er.amt;$("rAcc").value=er.acc;$("rFreq").value=er.freq;$("rStart").value=recDate(er,er.n||0);$("rTax").value=er.tax==null?26:er.tax;$("rCat").innerHTML=catOpts(er.dir);$("rCat").value=er.cat;
    $("wTax").hidden=er.kind!=="interessi";$("rStartL").textContent="Prossima scadenza";$("rSub").textContent="Salva modifiche";$("rCancel").hidden=false;
    $("rHint").textContent="Stai modificando la regola: i movimenti già registrati non cambiano. Una data passata genera subito le scadenze arretrate.";$("c-rec").querySelector("h2").textContent="Modifica movimento ricorrente";openSheet("c-rec");setTimeout(function(){$("rName").focus()},60);return}
  if(g("data-mv")){var pr=g("data-mv").split("|"),i0=S.acc.findIndex(function(x){return x.id===pr[0]}),t0=atype(S.acc[i0]),dr=+pr[1],j=i0+dr;while(j>=0&&j<S.acc.length&&atype(S.acc[j])!==t0)j+=dr;if(j>=0&&j<S.acc.length){var tmp=S.acc[i0];S.acc[i0]=S.acc[j];S.acc[j]=tmp;save();render()}return}
  if(g("data-plus")){render();openSheet("c-tx");return}
  if(g("data-et")){var et=S.tx.filter(function(x){return x.id===g("data-et")})[0];if(!et)return;editTx=et.id;$("c-edit").setAttribute("data-k",et.type);
    var al=S.acc.map(function(x){return[x.id,x.name]});$("eAcc").innerHTML=opts(al);$("eTo").innerHTML=opts(al);
    $("eWho").innerHTML=mem().map(function(x){return '<option>'+esc(x)+'</option>'}).join("");$("eWho").value=et.who||mem()[0];$("eAmt").value=et.amt;$("eDate").value=et.date;$("eAcc").value=et.acc;$("eNote").value=et.note||"";
    var istr=et.type==="tr";$("wEWho").hidden=istr;$("wETo").hidden=!istr;$("wECat").hidden=istr;$("eAccL").textContent=istr?"Dal conto":"Conto";
    if(istr)$("eTo").value=et.to;else{var cl=catsFor(et.type);if(cl.indexOf(et.cat)<0)cl=cl.concat([et.cat]);$("eCat").innerHTML=opts(cl.map(function(x){return[x,x]}));$("eCat").value=et.cat}
    openSheet("c-edit");return}
  if(g("data-co")){var cs=g("data-co"),ck2=cs.indexOf("|"),ac2=accById(cs.slice(0,ck2)),cn2=cs.slice(ck2+1);if(ac2){ac2.co=ac2.co||[];var ix2=ac2.co.indexOf(cn2);if(ix2>=0)ac2.co.splice(ix2,1);else ac2.co.push(cn2);el.setAttribute("aria-pressed",ix2<0);save();render(true)}return}
  if(g("data-ac")){var ca=accById(g("data-ac"));if(ca){ca.closed=today;S.rec=S.rec.filter(function(r){return r.acc!==ca.id});ca.fee=ca.fee||{};ca.fee.rate=0;ca.fee.rup=0;ca.fee.cbp=0;ca.fee.canone=0;ca.fee.bollo=0;save();render()}return}
  if(g("data-ao")){var oa=accById(g("data-ao"));if(oa){oa.closed="";save();render()}return}
  if(g("data-ad")){var did=g("data-ad");if(S.acc.length<2)return;S.acc=S.acc.filter(function(x){return x.id!==did});S.tx=S.tx.filter(function(t){return t.acc!==did&&t.to!==did});S.rec=S.rec.filter(function(r){return r.acc!==did});S.inv.forEach(function(i){if(i.acc===did)i.acc=""});save();render();return}
  if(g("data-fd")){S.members=mem().filter(function(x,i){return String(i)!==g("data-fd")});save();render();return}
  if(g("data-open")){if(g("data-open")==="c-rec"&&editRec)resetRec();openSheet(g("data-open"));return}
  if(el.id==="undo"){if(undoS){S=JSON.parse(undoS);undoS=null;save();render()}$("ftoast").hidden=true;return}
  if(el.id==="bExp"){$("bTxt").value=JSON.stringify(S);$("bTxt").select();return}
  if(el.id==="bCsv"){$("bTxt").value=["data;tipo;importo;conto;categoria;sottocategoria;chi;nota"].concat(S.tx.slice().sort(function(a,b){return a.date.localeCompare(b.date)}).map(function(t){return [t.date,t.type,String(t.amt).replace(".",","),accName(t.acc)+(t.type==="tr"?" > "+accName(t.to):""),t.cat,t.sub||"",t.who||"",(t.note||"").replace(/;/g,",")].join(";")})).join("\n");$("bTxt").select();return}
  if(el.id==="bImp"){try{var ob=JSON.parse($("bTxt").value);if(ob&&ob.acc&&ob.tx){snap();S=ob;ensure();save();render();closeSheet()}}catch(x){$("bTxt").value="Testo non valido."}return}
  if(el.id==="shClose"){closeSheet();return}
  if(g("data-p")){var pid=g("data-p"),ix=shareSel.indexOf(pid);if(ix>=0)shareSel.splice(ix,1);else shareSel.push(pid);buildShare();return}
  if(el.id==="shAdd"){busy(el,700);setTimeout(addPerson,450);return}
  if(el.id==="shEq"){shareEq();return}
  if(g("data-pdel")){var pid2=g("data-pdel");if(S.tx.some(function(t){return t.acc===pid2||t.to===pid2}))return;S.acc=S.acc.filter(function(x){return x.id!==pid2});save();render();return}
  if(g("data-sd")){var sp1=accById(g("data-sd")),sb1=bal(sp1),ot=S.acc.filter(function(x){return atype(x)!=="persona"&&!x.closed})[0];if(!ot)return;settleP=sp1.id;tab="tx";render();document.querySelector('[data-k="tr"]').click();
    if(sb1>0){$("mAcc").value=sp1.id;$("mTo").value=ot.id}else{$("mAcc").value=ot.id;$("mTo").value=sp1.id}
    $("mAmt").value=Math.abs(sb1).toFixed(2);$("mNote").value="Saldato con "+sp1.name;updFee();openSheet("c-tx");return}
  if(g("data-cs")){var pr2=g("data-cs").split("|");S.sub[pr2[0]]=(S.sub[pr2[0]]||[]).filter(function(x){return x!==pr2[1]});save();render();return}
  if(g("data-c")){S.hidden=(S.hidden||[]).concat([g("data-c")]);if(S.sub)delete S.sub[g("data-c")];S.icats=(S.icats||[]).filter(function(c){return c!==g("data-c")});S.cats=(S.cats||[]).filter(function(c){return c!==g("data-c")});save();render();return}
  if(g("data-d")){S.tx=S.tx.filter(function(t){return t.id!==g("data-d")});save();render()}
  if(g("data-r")){S.rec=S.rec.filter(function(r){return r.id!==g("data-r")});save();render()}
  if(g("data-ri")){S.inv=S.inv.filter(function(i){return i.id!==g("data-ri")});save();render()}
});
document.addEventListener("change",function(e){var el=e.target,a=el.getAttribute("data-a"),f=el.getAttribute("data-f"),ii=el.getAttribute("data-i");
  if(a){var ac=accById(a);if(f==="type"||f==="grp"||f==="name"||f==="own"){ac[f]=f==="type"?el.value:(el.value.trim()||(f==="name"?ac.name:""));dropFido(ac);save();render();return}ac.fee=ac.fee||{};run();var isel=f==="cfreq"||f==="ifreq"||f==="rstep"||f==="ipos"||f==="cbper"||f==="rdest"||f==="cbdest"||f==="rmul";ac.fee[f]=f==="rup"||f==="noliq"?(el.checked?1:0):isel?el.value:(f==="itax"&&el.value===""?26:parseFloat(el.value)||0);
    if(f==="ifreq"||(f==="rate"&&!ac.istart)){ac.istart=today;ac.ni=0}
    syncFees(ac);save();render(true)}
  if(el.getAttribute("data-ia")!==null){var ida=el.getAttribute("data-ia");S.inv.forEach(function(i){if(i.id===ida)i.acc=el.value});save();render();return}
  if(ii){S.inv.forEach(function(i){if(i.id===ii)i.px=parseFloat(el.value)||0});save();render()}
  if(el.getAttribute("data-rs")!==null&&el.value!==""){var ra=accById(el.getAttribute("data-rs")),df=Math.round((parseFloat(el.value)-bal(ra))*100)/100;if(Math.abs(df)>=0.01){S.tx.push({id:uid(),date:today,type:df>0?"in":"out",amt:Math.abs(df),acc:ra.id,cat:"Rettifiche",note:"Rettifica saldo"});save();render();return}}
  if(el.id==="fM"||el.id==="fS"||el.id==="fOwn"){render();return}
  if(el.id==="sSplit"){buildSet();return}
  if(el.id==="cKind"){fillCat();return}
  if((el.id==="mCat"||el.id==="rCat")&&el.value==="__new"){el.selectedIndex=0;openSheet("c-cat");return}
  if(el.id==="mCat")buildSub();
  if(el.id==="mAcc"||el.id==="mBon")updFee();if(el.id==="mAcc"||el.id==="mSpic"||el.id==="spStep"||el.id==="spAcc")updSpic();
  if(el.id==="mAcc"){var ao=accById(el.value);if(ao&&ao.own&&mem().indexOf(ao.own)>=0)$("mWho").value=ao.own}if(el.id==="mSplit"||el.id==="mAcc")buildSplit();if(el.id==="mShare")buildShare();if(el.id==="shPayer"){payer=el.value;buildShare()}
  if(el.id==="rKind"){var k=KIND[el.value];$("rCat").innerHTML=catOpts(k[0]);$("rCat").value=k[1];$("wTax").hidden=el.value!=="interessi";$("rHint").textContent=el.value==="interessi"?"Inserisci l’interesse lordo: l’app accredita il netto dopo la ritenuta.":""}
});
$("fTx").onsubmit=function(e){e.preventDefault();var a=parseFloat($("mAmt").value);if(!(a>0))return;
  var d=$("mDate").value,acc=$("mAcc").value,note=$("mNote").value.trim();
  if(kind==="out"&&$("mShare").checked){var q={};document.querySelectorAll("[data-q]").forEach(function(i){q[i.getAttribute("data-q")]=parseFloat(i.value)||0});var mine=q.me||0;
    if(payer==="me"){var tsum=0;Object.keys(q).forEach(function(k){tsum+=q[k]});
      if(Math.abs(tsum-a)>0.005){$("mFee").textContent="La somma delle quote ("+eur.format(tsum)+") deve essere uguale all’importo ("+eur.format(a)+").";return}
      var sp=[];if($("mSplit").checked)document.querySelectorAll("[data-s]").forEach(function(i){var v=parseFloat(i.value)||0;if(v>0)sp.push([i.getAttribute("data-s"),v])});if(!sp.length)sp=[[acc,a]];
      var used={};sp.forEach(function(p,ix){var last=ix===sp.length-1,fr=p[1]/a;
        Object.keys(q).forEach(function(k){if(!(q[k]>0))return;var v=last?Math.round((q[k]-(used[k]||0))*100)/100:Math.round(q[k]*fr*100)/100;used[k]=(used[k]||0)+v;if(v<=0)return;
          if(k==="me"){var nt1={id:uid(),date:d,type:"out",amt:v,acc:p[0],cat:$("mCat").value,sub:$("mSub").value,who:$("mWho").value,note:note};S.tx.push(nt1);perks(nt1)}
          else S.tx.push({id:uid(),date:d,type:"tr",amt:v,acc:p[0],to:k,cat:"Quote condivise",note:(note||$("mCat").value)+" · quota di "+accName(k)})})})
      }
    else{if(!(mine>0)){$("mFee").textContent="Inserisci la tua quota.";return}S.tx.push({id:uid(),date:d,type:"out",amt:Math.round(mine*100)/100,acc:payer,cat:$("mCat").value,note:note})}
    $("mAmt").value="";$("mNote").value="";$("mShare").checked=false;shVals={};shareSel=[];payer="me";buildShare();save();render();return}
  if(kind!=="tr"&&$("mSplit").checked){var parts=[];document.querySelectorAll("[data-s]").forEach(function(i){var v=parseFloat(i.value)||0;if(v>0)parts.push([i.getAttribute("data-s"),v])});
    var sum=parts.reduce(function(s,p){return s+p[1]},0);
    if(Math.abs(sum-a)>0.005){$("mFee").textContent="La somma delle parti ("+eur.format(sum)+") deve essere uguale all’importo ("+eur.format(a)+").";return}
    parts.forEach(function(p){var nt={id:uid(),date:d,type:kind,amt:Math.round(p[1]*100)/100,acc:p[0],cat:$("mCat").value,who:$("mWho").value,note:note};S.tx.push(nt);perks(nt)});
    $("mAmt").value="";$("mNote").value="";$("mSplit").checked=false;buildSplit();save();render();return}
  if(kind==="tr"){var to=$("mTo").value;if(to===acc){$("mFee").textContent="Scegli due conti diversi.";return}
    S.tx.push({id:uid(),date:d,type:"tr",amt:a,acc:acc,to:to,cat:"Giroconto",note:note});
    var fee=+((accById(acc).fee||{})[$("mBon").value])||0;
    if(fee>0)S.tx.push({id:uid(),date:d,type:"out",amt:fee,acc:acc,cat:"Commissioni e costi",note:"Commissione bonifico"})}
  else{var nt={id:uid(),date:d,type:kind,amt:a,acc:acc,cat:$("mCat").value,sub:$("mSub").value,who:$("mWho").value,note:note};S.tx.push(nt);perks(nt);if(kind==="out"&&!$("wSpic").hidden&&$("mSpic").checked){var sA=$("spAcc").value,sS=+$("spStep").value,sR=Math.round((Math.ceil(a/sS-1e-9)*sS-a)*100)/100;if(sA&&sR>=0.01)S.tx.push({id:uid(),date:d,type:"tr",amt:sR,acc:acc,to:sA,cat:"Spiccioli accantonati",note:"Spicci di "+(note||$("mCat").value)})}}
  $("mAmt").value="";$("mNote").value="";save();render()};
$("fRec").onsubmit=function(e){e.preventDefault();var k=KIND[$("rKind").value];var nr={id:editRec||uid(),name:$("rName").value.trim(),kind:$("rKind").value,dir:k[0],amt:parseFloat($("rAmt").value),acc:$("rAcc").value,cat:$("rCat").value,freq:$("rFreq").value,start:$("rStart").value,tax:parseFloat($("rTax").value),n:0};
  if(editRec){var ix=S.rec.findIndex(function(x){return x.id===editRec});if(ix>=0)S.rec[ix]=nr}else S.rec.push(nr);
  var wasEdit=!!editRec;resetRec();run();save();render();if(wasEdit)closeSheet()};
$("aType").addEventListener("change",function(){$("wAFido").hidden=this.value==="contanti";if(this.value==="contanti")$("aFido").value=""});
$("fAcc").onsubmit=function(e){e.preventDefault();var at=$("aType").value,af=at==="contanti"?0:parseFloat($("aFido").value)||0,afee={};if(af){if(at==="corrente")afee.fido=af;if(at==="credito")afee.limite=af}S.acc.push({id:uid(),name:$("aName").value.trim(),own:$("aOwn").value,type:at,bal:parseFloat($("aBal").value)||0,fee:afee});$("aFido").value="";$("aName").value="";save();render()};
$("mDate").value=today;$("rStart").value=today;$("rCancel").onclick=function(){resetRec();closeSheet()};
/* tastierino calcolatrice per l'importo */
var calcExpr="";
function calcShow(s){return s.replace(/\./g,",").replace(/\//g,"÷").replace(/\*/g,"×").replace(/-/g,"−")}
function calcEval(s){s=String(s||"").replace(/[+\-*\/]$/,"");var t=(s.match(/[0-9.]+|[+\-*\/]/g)||[]);if(!t.length)return 0;
  var a=[];for(var i=0;i<t.length;i++){var x=t[i];if(x==="*"||x==="/"){var l=parseFloat(a.pop())||0,r=parseFloat(t[++i])||0;a.push(String(x==="*"?l*r:(r?l/r:0)))}else a.push(x)}
  var v=parseFloat(a[0])||0;for(var j=1;j<a.length;j+=2){var r2=parseFloat(a[j+1])||0;v=a[j]==="+"?v+r2:v-r2}return v}
function calcSync(){var m=parseFloat($("mAmt").value)||0;if(Math.round(calcEval(calcExpr)*100)/100!==m)calcExpr=$("mAmt").value?String(m):""}
function calcRender(){calcSync();var e=$("calcExpr");if(e)e.textContent=calcShow(calcExpr)}
function calcPush(){var v=Math.round(calcEval(calcExpr)*100)/100,m=$("mAmt");m.value=(calcExpr&&v)?String(v):"";m.dispatchEvent(new Event("input",{bubbles:true}));calcRender()}
function calcKey(k){if(k==="ok"){calcKey("=");calcOpen(false);$("mAmt").blur();return}calcSync();
  if(k==="C")calcExpr="";
  else if(k==="⌫")calcExpr=calcExpr.slice(0,-1);
  else if(k==="="){var v=Math.round(calcEval(calcExpr)*100)/100;calcExpr=v?String(v):""}
  else if(k==="+"||k==="-"||k==="*"||k==="/"){if(calcExpr)calcExpr=calcExpr.replace(/[+\-*\/]$/,"")+k}
  else if(k==="."){var sd=calcExpr.split(/[+\-*\/]/).pop();if(sd.indexOf(".")<0)calcExpr+=sd===""?"0.":"."}
  else if(/^[0-9]$/.test(k)){var sg=calcExpr.split(/[+\-*\/]/).pop(),dp=sg.indexOf(".");if(dp>=0?sg.length-dp>2:sg.length>=9)return;if(sg==="0")calcExpr=calcExpr.slice(0,-1);calcExpr+=k}
  calcPush()}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-calc]");if(b){e.preventDefault();calcKey(b.getAttribute("data-calc"))}});
document.addEventListener("keydown",function(e){var m=e.target;if(!m||m.id!=="mAmt"||m.readOnly||e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key,map={",":".","Backspace":"⌫","Delete":"C"};
  if(/^[0-9]$/.test(k)||k==="+"||k==="-"||k==="*"||k==="/"||k==="."||k===","||k==="Backspace"||k==="Delete"){e.preventDefault();calcKey(map[k]||k)}});
var _osC=openSheet;openSheet=function(id){_osC(id);if(id==="c-tx")calcRender()};
var _rC=render;render=function(a){_rC(a);calcRender()};
function calcOpen(on){var p=$("calcPad");if(!p)return;if(on&&$("mAmt").readOnly)on=false;p.classList.toggle("open",!!on)}
document.addEventListener("focusin",function(e){if(e.target.id==="mAmt")calcOpen(true)});
document.addEventListener("click",function(e){var t=e.target;if(t.closest&&t.closest("[data-calcdone]")){calcOpen(false);$("mAmt").blur();return}if(t.id==="mAmt"){calcOpen(true);return}if(t.closest&&(t.closest("#calcPad")||t.closest("#c-tx")===null))return;if(!(t.closest&&t.closest("#c-tx")))calcOpen(false)},true);
ensure();document.addEventListener("keydown",function(e){if(e.key==="Escape")closeSheet()});
document.addEventListener("visibilitychange",function(){if(!document.hidden&&(!ref||!first)){today=iso(new Date());if(run())save();render()}});
$("fFam").onsubmit=function(e){e.preventDefault();var n=$("fName").value.trim();if(!n)return;var m=mem().slice();if(m.indexOf(n)<0)m.push(n);S.members=m;$("fName").value="";save();render()};
$("fEdit").onsubmit=function(e){e.preventDefault();var t=S.tx.filter(function(x){return x.id===editTx})[0];if(!t)return;var a=parseFloat($("eAmt").value);if(!(a>0))return;
  t.amt=Math.round(a*100)/100;t.date=$("eDate").value;t.acc=$("eAcc").value;t.note=$("eNote").value.trim();if(t.type!=="tr")t.who=$("eWho").value;if(t.type==="tr")t.to=$("eTo").value;else t.cat=$("eCat").value;editTx=null;save();render()};
$("fSet").onsubmit=function(e){e.preventDefault();var pa=accById(settleId);if(!pa)return;var a=parseFloat($("sAmt").value);if(!(a>0))return;var pb=bal(pa),acc=$("sAcc").value,dt=$("sDate").value;busy($("sSub"),700);
  var pts=[];if($("sSplit").checked)document.querySelectorAll("[data-ss]").forEach(function(i){var v=parseFloat(i.value)||0;if(v>0)pts.push([i.getAttribute("data-ss"),v])});if(!pts.length)pts=[[acc,a]];
  setTimeout(function(){pts.forEach(function(p){S.tx.push({id:uid(),date:dt,type:"tr",amt:Math.round(p[1]*100)/100,acc:pb>0?pa.id:p[0],to:pb>0?p[0]:pa.id,cat:"Saldo debito/credito",note:"Saldato con "+pa.name})});save();closeSheet();render()},550)};
document.addEventListener("input",function(e){var t=e.target;if(t.id==="mAmt"){updSplit();updShare();updSpic()}if(t.hasAttribute&&t.hasAttribute("data-s"))updSplit();if(t.hasAttribute&&t.hasAttribute("data-ss"))updSet();if(t.id==="fQ"){clearTimeout(qT);qT=setTimeout(render,180)}if(t.hasAttribute&&t.hasAttribute("data-q")){shVals[t.getAttribute("data-q")]=t.value;updShare()}});
var undoS=null,toastT=null;
function snap(){undoS=JSON.stringify(S);clearTimeout(toastT);setTimeout(function(){$("ftoast").hidden=false},60);toastT=setTimeout(function(){$("ftoast").hidden=true;undoS=null},7000)}
function accUsed(a){return S.tx.some(function(t){return t.acc===a.id||t.to===a.id})||S.rec.some(function(r){return r.acc===a.id})||S.inv.some(function(i){return i.acc===a.id})}
function inPer(x,r,p){if(!p||p==="t")return true;if(p==="d")return x===r;if(p==="m")return x.slice(0,7)===r.slice(0,7);if(p==="y")return x.slice(0,4)===r.slice(0,4);function wk(d){var t=new Date(d+"T00:00");t.setDate(t.getDate()-((t.getDay()+6)%7));return iso(t)}return wk(x)===wk(r)}
function accCard(a){if(atype(a)==="persona")return personRow(a);var f=a.fee||{},t=atype(a),b=bal(a),sb=accSub(a);
  function inp(k,l){return '<label>'+l+'<input type="number" min="0" step="0.01" data-a="'+a.id+'" data-f="'+k+'" value="'+(f[k]||"")+'"></label>'}
  function sel(k,l,L,cur){return '<label>'+l+'<select data-a="'+a.id+'" data-f="'+k+'">'+L.map(function(o){return '<option value="'+o[0]+'"'+(cur===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")+'</select></label>'}
  function sec(n,h){return '<details class="sec"><summary>'+n+'</summary><div class="g2">'+h+'</div></details>'}
  var gen=sel("type","Tipo di conto",TYPES.filter(function(x){return x[0]!=="persona"}),t)+'<label>Intestatario<select data-a="'+a.id+'" data-f="own">'+ownOpts(a.own)+'</select></label><div class="full"><div class="lbl">Cointestato con</div><div class="chips">'+(mem().filter(function(x){return x!==a.own}).map(function(x){return '<button type="button" data-co="'+a.id+'|'+esc(x)+'" aria-pressed="'+((a.co||[]).indexOf(x)>=0)+'">'+esc(x)+'</button>'}).join("")||'<small class="lbl">Aggiungi altri componenti da Famiglia</small>')+'</div></div><label>Nome<input type="text" maxlength="30" data-a="'+a.id+'" data-f="name" value="'+esc(a.name)+'"></label><label>Gruppo<input type="text" maxlength="30" placeholder="Es. Contanti" data-a="'+a.id+'" data-f="grp" value="'+esc(a.grp||"")+'"></label>'+
    '<label class="full" style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" data-a="'+a.id+'" data-f="noliq"'+(liqOk(a)?'':' checked')+'><span>Escludi dalla liquidità <small class="sbt">Es. fondo emergenze o conto vincolato: resta nel patrimonio netto ma non nella liquidità, nel saldo previsto e in «posso permettermelo?»</small></span></label>';
  var cost=inp("ord","Bonifico ordinario (€)")+inp("ist","Bonifico istantaneo (€)")+inp("est","Bonifico estero (€)")+inp("canone","Canone (€)")+sel("cfreq","Frequenza canone",[["m","Mensile"],["q","Trimestrale"],["a","Annuale"]],f.cfreq||"m")+inp("bollo","Bollo annuo (€)")+(t==="corrente"&&!noFido(a)?inp("fido","Fido bancario (€)"):"")+(t==="credito"?inp("limite","Limite della carta (€)"):"");
  var it=inp("rate","Tasso annuo lordo (%)")+sel("ifreq","Calcolo interessi",[["d","Ogni giorno"],["w","Ogni settimana"],["m","Ogni mese"],["y","Ogni anno"]],f.ifreq||"m")+'<label>Ritenuta (%)<input type="number" min="0" max="100" data-a="'+a.id+'" data-f="itax" value="'+(f.itax==null?26:f.itax)+'"></label>';
  var pk=spicUI(a,f),cbk=cbUI(a,f);
  return '<details data-lp="acc" data-acc="'+a.id+'"'+(openAcc[a.id]?" open":"")+'><summary><span><span class="dh" data-da="'+a.id+'">⠿</span><span class="ent" data-acd="'+a.id+'">'+ai(a)+'<span><b class="nm">'+esc(a.name)+'</b>'+(sb?'<small class="sbt">'+sb+'</small>':'')+'</span></span></span><span style="display:flex;gap:8px;align-items:center"><b class="bl'+(b<0?" out":"")+'">'+eur.format(b)+'</b><button type="button" class="x" data-acg="'+a.id+'" aria-label="Impostazioni">'+I("gear",16)+'</button></span></summary>'+
    '<label class="rs">Rettifica saldo: scrivi il saldo reale (€)<input type="number" step="0.01" data-rs="'+a.id+'" placeholder="'+b.toFixed(2)+'"></label>'+sec("Generale",gen)+(t==="contanti"?"":sec("Costi e commissioni",cost)+sec("Interessi attivi",it))+(pk?sec("Arrotondamento spiccioli",pk):"")+(cbk?sec("Cashback sugli acquisti",cbk):"")+
    '<div class="acts"><button type="button" data-mv="'+a.id+'|-1">▲ Su</button><button type="button" data-mv="'+a.id+'|1">▼ Giù</button><button type="button" data-'+(a.closed?"ao":"ac")+'="'+a.id+'">'+(a.closed?"Riapri":"Chiudi conto")+'</button><button type="button" data-ad="'+a.id+'">'+(accUsed(a)?"Elimina con movimenti":"Elimina")+'</button></div></details>'}
function closedBlock(){var L=S.acc.filter(function(a){return a.closed&&ownOk(a)});if(!L.length)return"";return '<details class="tg" data-h="cclosed"'+(openAcc["hcclosed"]?" open":"")+'><summary><span>Conti chiusi</span><b>'+L.length+'</b></summary>'+L.map(function(a){return '<div class="row"><span>'+esc(a.name)+'<small>chiuso il '+fmtD(a.closed)+' · saldo '+eur.format(bal(a))+'</small></span><span style="display:flex;gap:8px"><button class="x" data-ao="'+a.id+'">Riapri</button><button class="x" data-ad="'+a.id+'">Elimina</button></span></div>'}).join("")+'</details>'}
function updSpic(){var a=accById($("mAcc").value),ok=kind==="out"&&a&&atype(a)==="contanti";$("wSpic").hidden=!ok;var on=ok&&$("mSpic").checked;$("spicBox").hidden=!on;if(!on)return;
  var cur=$("spAcc").value;$("spAcc").innerHTML=opts(S.acc.filter(function(x){return atype(x)!=="persona"&&!x.closed&&x.id!==a.id}).map(function(x){return[x.id,x.name]}));if(cur)$("spAcc").value=cur;
  var v=parseFloat($("mAmt").value)||0,st=+$("spStep").value,r=v>0?Math.round((Math.ceil(v/st-1e-9)*st-v)*100)/100:0;
  $("spHint").textContent=r>0?"Verranno accantonati "+eur.format(r)+" (spesa arrotondata a "+eur.format(v+r)+").":"Nessuno spicciolo da accantonare con questo importo."}
function ownOpts(sel){return '<option value="">Comune</option>'+mem().map(function(x){return '<option'+(x===sel?" selected":"")+'>'+esc(x)+'</option>'}).join("")}
function ownOk(a){var v=$("fOwn").value;return !v||atype(a)==="persona"||(v==="__c"?!a.own:(a.own===v||(a.co||[]).indexOf(v)>=0))}
function mem(){return S.members&&S.members.length?S.members:["Io"]}
function buildSet(){var on=$("sSplit").checked,al=S.acc.filter(function(x){return atype(x)!=="persona"});$("sBox").hidden=!on;$("wSAcc").hidden=on;$("sAmt").readOnly=on;if(!on)return;var cur=$("sAcc").value,tot=$("sAmt").value;
  $("sBox").innerHTML=al.map(function(x){return '<label style="flex-direction:row;align-items:center;gap:8px;margin-bottom:6px"><span style="flex:1;color:var(--ink)">'+esc(x.name)+'</span><input type="number" min="0" step="0.01" inputmode="decimal" data-ss="'+x.id+'" value="'+(x.id===cur?tot:"")+'" style="width:110px"></label>'}).join("")+'<p class="hint" id="sRem"></p>';updSet()}
function updSet(){var el=$("sRem");if(!el)return;var s=0;document.querySelectorAll("[data-ss]").forEach(function(i){s+=parseFloat(i.value)||0});$("sAmt").value=s>0?(Math.round(s*100)/100).toFixed(2):"";el.textContent="Totale: "+eur.format(s)+" (calcolato in automatico)"}
function tOrder(){var o=(S.torder||[]).filter(function(k){return TYPES.some(function(t){return t[0]===k})});TYPES.forEach(function(t){if(o.indexOf(t[0])<0)o.push(t[0])});return o.map(function(k){return TYPES.filter(function(t){return t[0]===k})[0]})}
var drag=null;
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".dh")){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener("pointerdown",function(e){var h=e.target.closest&&e.target.closest(".dh");if(!h)return;e.preventDefault();
  var g=h.getAttribute("data-dg")!==null,item=h.closest(g?"details[data-h]":"details[data-acc]");if(!item)return;
  drag={g:g,el:item};lpLift(item);if(h.setPointerCapture)h.setPointerCapture(e.pointerId)});
document.addEventListener("pointermove",function(e){if(!drag)return;e.preventDefault();var sel=drag.g?"details[data-h]":"details[data-acc]",y=e.clientY,p=drag.el.parentNode;
  var sibs=Array.prototype.filter.call(p.children,function(c){return c!==drag.el&&c.matches(sel)});
  for(var i=0;i<sibs.length;i++){var r=sibs[i].getBoundingClientRect();if(y>=r.top&&y<=r.bottom){flipIns(p,drag.el,y<r.top+r.height/2?sibs[i]:sibs[i].nextSibling);break}}},{passive:false});
function endDrag(){if(!drag)return;var d=drag;drag=null;lpDrop(d.el);
  if(d.g){S.torder=Array.prototype.map.call($("lAcc").querySelectorAll(":scope > details[data-h]"),function(x){return x.getAttribute("data-h").slice(1)})}
  else{var ids=Array.prototype.map.call(d.el.parentNode.querySelectorAll(":scope > details[data-acc]"),function(x){return x.getAttribute("data-acc")}),slots=[];
    S.acc.forEach(function(a,i){if(ids.indexOf(a.id)>=0)slots.push(i)});var objs=ids.map(accById);slots.forEach(function(si,k){S.acc[si]=objs[k]})}
  save();render()}
document.addEventListener("pointerup",endDrag);document.addEventListener("pointercancel",endDrag);
document.addEventListener("submit",function(e){if(e.target.id==="fCat"||e.target.id==="fFam")return;subFlag=true;setTimeout(function(){subFlag=false},0)},true);
document.addEventListener("toggle",function(e){var d=e.target;if(d.tagName==="DETAILS"){if(d.getAttribute("data-acc"))openAcc[d.getAttribute("data-acc")]=d.open;if(d.getAttribute("data-h"))openAcc["h"+d.getAttribute("data-h")]=d.open}},true);
$("fCat").onsubmit=function(e){e.preventDefault();var n=$("cName").value.trim();if(!n)return;var ck=$("cKind").value,par=$("cParent").value;S.hidden=(S.hidden||[]).filter(function(h){return h!==n});
  if(par){S.sub=S.sub||{};var SL=S.sub[par]=S.sub[par]||[];if(SL.indexOf(n)<0)SL.push(n)}
  else if(!allCats().some(function(c){return c.toLowerCase()===n.toLowerCase()})){if(ck==="in")S.icats=(S.icats||[]).concat([n]);else S.cats=(S.cats||[]).concat([n])}
  save();$("cName").value="";render()};
/* riordino con pressione prolungata: categorie, sottocategorie, conti */
var LPT=null,LPS=null,LPD=null,LPSup=false;
function ordIt(L,o){o=o||[];return L.slice().sort(function(a,b){var ia=o.indexOf(a),ib=o.indexOf(b);if(ia<0&&ib<0)return L.indexOf(a)-L.indexOf(b);if(ia<0)return 1;if(ib<0)return -1;return ia-ib})}
exCats=function(){return ordIt(CATS.filter(function(c){return INCATS.indexOf(c)<0}).concat(S.cats||[]).filter(hid),(S.cord||{}).out)};
inCats=function(){return ordIt(INCATS.concat(S.icats||[]).filter(hid),(S.cord||{}).in)};
catList=function(){
  function rowH(nm,par){var key=par?par+"|"+nm:nm,ic=par?(BR(nm)?lgo(BR(nm),1):ci(nm,par,1)):ci(nm);
    if(renK===key)return '<div class="row"><span class="ent" style="flex:1">'+ic+'<input data-rn="1" value="'+esc(nm)+'" maxlength="30" style="flex:1;min-width:0"></span><span style="display:flex;gap:6px"><button type="button" data-rnok="1">Salva</button><button type="button" class="x" data-rnx="1" aria-label="Annulla">✕</button></span></div>';
    var del=par?'data-cs="'+esc(par)+'|'+esc(nm)+'"':'data-c="'+esc(nm)+'"';
    return '<div class="row"><span class="ent"><span class="grip">⠿</span>'+ic+'<span>'+esc(nm)+'</span></span><span style="display:flex;gap:6px">'+((par||SYSC.indexOf(nm)<0)?'<button type="button" class="x" data-cren="'+esc(key)+'" aria-label="Rinomina">'+I("pencil",15)+'</button>':'')+'<button class="x" '+del+' aria-label="Elimina">✕</button></span></div>'}
  function blk(t,k,L){return '<div class="lbl" style="margin:10px 0 2px">'+t+'</div>'+L.map(function(c){var sb=(S.sub||{})[c]||[];return '<div class="cgrp" data-lp="cat" data-kind="'+k+'" data-rk="'+esc(c)+'">'+rowH(c,"")+sb.map(function(x){return '<div class="subrow" data-lp="sub" data-cat="'+esc(c)+'" data-sn="'+esc(x)+'">'+rowH(x,c)+'</div>'}).join("")+'</div>'}).join("")}
  return blk("Spese","out",exCats())+blk("Entrate","in",inCats())};
document.addEventListener("pointerdown",function(e){if(e.button>0||e.target.closest(".dh,button,input,select,textarea,a,label"))return;var it=e.target.closest("[data-lp]");if(!it)return;if(it.getAttribute("data-lp")==="acc"&&!e.target.closest("summary"))return;LPS={el:it,x:e.clientX,y:e.clientY};clearTimeout(LPT);LPT=setTimeout(lpBegin,350)},true);
function lpBegin(){var s=LPS;if(!s)return;var it=s.el,k=it.getAttribute("data-lp"),sib=Array.prototype.filter.call(it.parentNode.children,function(c){if(k==="acc")return c.matches("details[data-acc]");if(k==="cat")return c.matches("[data-lp=cat]")&&c.getAttribute("data-kind")===it.getAttribute("data-kind");return c.matches("[data-lp=sub]")});
  if(sib.length<2)return;LPD={el:it,kind:k,sib:sib};LPS=null;LPSup=true;if(navigator.vibrate)navigator.vibrate(12);lpLift(it)}
document.addEventListener("pointermove",function(e){if(!LPD){if(LPS&&Math.hypot(e.clientX-LPS.x,e.clientY-LPS.y)>10){clearTimeout(LPT);LPS=null}return}e.preventDefault();var y=e.clientY,p=LPD.el.parentNode;
  for(var i=0;i<LPD.sib.length;i++){var s=LPD.sib[i];if(s===LPD.el)continue;var r=s.getBoundingClientRect();if(y>=r.top&&y<=r.bottom){flipIns(p,LPD.el,y<r.top+r.height/2?s:s.nextSibling);break}}},{passive:false});
function lpEnd(){clearTimeout(LPT);LPS=null;var d=LPD;LPD=null;if(LPSup)setTimeout(function(){LPSup=false},300);if(!d)return;lpDrop(d.el);var p=d.el.parentNode,k=d.kind;
  if(k==="acc"){var ids=Array.prototype.filter.call(p.children,function(c){return c.matches("details[data-acc]")}).map(function(c){return c.getAttribute("data-acc")}),slots=[];S.acc.forEach(function(a,i){if(ids.indexOf(a.id)>=0)slots.push(i)});var objs=ids.map(accById);slots.forEach(function(si,j){S.acc[si]=objs[j]})}
  else if(k==="cat"){S.cord=S.cord||{};var kk=d.el.getAttribute("data-kind");S.cord[kk]=Array.prototype.filter.call(p.children,function(c){return c.matches("[data-lp=cat]")&&c.getAttribute("data-kind")===kk}).map(function(c){return c.getAttribute("data-rk")})}
  else{var cat=d.el.getAttribute("data-cat");S.sub=S.sub||{};S.sub[cat]=Array.prototype.filter.call(p.children,function(c){return c.matches("[data-lp=sub]")}).map(function(c){return c.getAttribute("data-sn")})}
  save();render()}
document.addEventListener("pointerup",lpEnd);document.addEventListener("pointercancel",lpEnd);
document.addEventListener("touchmove",function(e){if(!LPD){var t0=e.touches[0];if(LPS&&t0&&Math.hypot(t0.clientX-LPS.x,t0.clientY-LPS.y)>10){clearTimeout(LPT);LPS=null}return}e.preventDefault();var t=e.touches[0];if(!t)return;var y=t.clientY,p=LPD.el.parentNode;for(var i=0;i<LPD.sib.length;i++){var s=LPD.sib[i];if(s===LPD.el)continue;var r=s.getBoundingClientRect();if(y>=r.top&&y<=r.bottom){flipIns(p,LPD.el,y<r.top+r.height/2?s:s.nextSibling);break}}},{passive:false});
document.addEventListener("touchend",lpEnd);document.addEventListener("touchcancel",lpEnd);
document.addEventListener("contextmenu",function(e){if(LPD||LPS)e.preventDefault()});
document.addEventListener("click",function(e){if(LPSup){e.preventDefault();e.stopPropagation()}},true);
/* ===== Roadmap 2.0 (versione gratuita) ===== */
/* dividendi previsti nelle Prossime scadenze: un tocco apre la posizione */
document.addEventListener("click",function(e){var r=e.target.closest&&e.target.closest("[data-dvpos]");if(!r)return;posI=r.getAttribute("data-dvpos");if(invById(posI)){posHtml();openSheet("c-pos")}});
/* allocazione del portafoglio per tipo di strumento e per conto */
var PAL=["#1664B0","#0B9D4A","#E8590C","#AE3EC9","#0E9AA7","#E0A100","#D6409F","#4263EB","#868E96"];
function allocHtml(){var L=S.inv.filter(function(i){return invVal(i)>0});if(!L.length)return"";var tot=L.reduce(function(s,i){return s+invVal(i)},0);
  function grp(key,name){var m={};L.forEach(function(i){var k=key(i);m[k]=(m[k]||0)+invVal(i)});var it=Object.keys(m).sort(function(a,b){return m[b]-m[a]}).map(function(k,j){return{k:k,v:m[k],c:PAL[j%PAL.length]}});
    return '<h2 style="margin-top:20px">'+name+'</h2><div class="dn">'+donut(it,tot,"investito")+'<div class="dl">'+it.map(function(x){return '<div class="row"><span class="ent"><i class="ci sm" style="--c:'+x.c+'"><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="5" fill="currentColor"/></svg></i><span>'+esc(x.k)+'<small>'+Math.round(x.v/tot*100)+'%</small></span></span><b>'+eur.format(x.v)+'</b></div>'}).join("")+'</div></div>'}
  return grp(function(i){return i.type},"Allocazione per tipo")+grp(function(i){return i.acc?accName(i.acc):"Nessun conto"},"Allocazione per conto")}
/* modifica delle operazioni già registrate (acquisti, vendite, dividendi) */
var opEdit=null;
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-op]"))opEdit=null},true);
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-oe]");if(!b)return;var p=b.getAttribute("data-oe").split("|"),i=invById(p[0]),o=i&&ops(i).filter(function(x){return x.id===p[1]})[0];if(!o)return;
  opI=posI=i.id;setOk(o.type);opEdit=o.id;$("oDate").value=o.date;
  if(o.type==="div"){$("oA").value=o.amt;$("oT").value=o.amt?r2((o.tax||0)/o.amt*100):0}else{$("oQ").value=o.q;$("oP").value=o.p;$("oF").value=o.fee||0}
  $("opT").textContent="Modifica · "+i.name;updOp();openSheet("c-op")});
var _fOp=$("fOp").onsubmit;
$("fOp").onsubmit=function(e){if(!opEdit)return _fOp.call(this,e);e.preventDefault();var i=invById(opI),old=i&&ops(i).filter(function(x){return x.id===opEdit})[0];if(!old){opEdit=null;return}
  var keepOps=i.ops.slice(),keepTx=S.tx.slice(),dn0=i.dn,n0;
  i.ops=i.ops.filter(function(x){return x!==old});S.tx=S.tx.filter(function(t){return t.oid!==old.id});calc(i);n0=i.ops.length;
  _fOp.call(this,e);
  if(i.ops.length===n0){i.ops=keepOps;S.tx=keepTx;calc(i);return}
  var nw=i.ops[i.ops.length-1],tmp=nw.id;nw.id=old.id;if(old.init)nw.init=1;if(old.auto)nw.auto=1;S.tx.forEach(function(t){if(t.oid===tmp)t.oid=old.id});i.dn=dn0;calc(i);
  if(i.qty<-1e-9){i.ops=keepOps;S.tx=keepTx;calc(i);save();render();showPos();$("st").textContent="Modifica annullata: le vendite superano le quote possedute.";opEdit=null;return}
  opEdit=null;save();render();showPos()};
/* movimenti nati da un'operazione di investimento: restano coerenti con la posizione */
function invByOp(oid){return S.inv.filter(function(v){return ops(v).some(function(o){return o.id===oid})})[0]}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-d],[data-et]");if(!b)return;var id=b.getAttribute("data-d")||b.getAttribute("data-et"),t=S.tx.filter(function(x){return x.id===id})[0];if(!t||!t.oid||t.gx)return;var i=invByOp(t.oid);if(!i)return;
  if(b.hasAttribute("data-et")){e.stopPropagation();posI=i.id;posHtml();openSheet("c-pos");$("st").textContent="Questo movimento viene da un'operazione: modificala qui.";return}
  if(!canDel(i,t.oid)){e.stopPropagation();$("st").textContent="Non puoi eliminarlo: le vendite superano le quote che resterebbero.";return}
  setTimeout(function(){delOp(i,t.oid);save();render()},0)},true);
/* riordino stile iPhone: l'elemento sollevato oscilla, gli altri scivolano al nuovo posto (tecnica FLIP) */
var flipT=0;
function flipIns(p,el,ref){if(ref===el||ref===el.nextSibling)return;if(Date.now()-flipT<170)return;
  var kids=Array.prototype.slice.call(p.children),top=kids.map(function(k){return k.getBoundingClientRect().top});
  p.insertBefore(el,ref);flipT=Date.now();
  kids.forEach(function(k,j){if(k===el)return;var dy=top[j]-k.getBoundingClientRect().top;if(Math.abs(dy)<1)return;
    k.style.transition="none";k.style.transform="translateY("+dy+"px)";k.getBoundingClientRect();
    k.style.transition="transform .2s cubic-bezier(.2,.8,.2,1)";k.style.transform="";setTimeout(function(){k.style.transition=""},230)});
  try{if(navigator.vibrate)navigator.vibrate(5)}catch(x){}}
function lpLift(it){it.classList.add("lp-lift")}
function lpDrop(el){el.classList.remove("lp-lift");el.style.opacity="";el.style.boxShadow=""}
/* storico del portafoglio: un punto al giorno in S.hist[data] = [valore, investito] */
function histSnap(){if(!S.inv.length&&!S.hist)return false;var v=r2(S.inv.reduce(function(s,i){return s+invVal(i)},0)),c=r2(S.inv.reduce(function(s,i){return s+i.qty*i.cost},0));
  S.hist=S.hist||{};var h=S.hist[today];if(h&&h[0]===v&&h[1]===c)return false;S.hist[today]=[v,c];return true}
var histR="all";
function histHtml(){var H=S.hist||{},ks=Object.keys(H).sort();if(histR!=="all"){var from=addM(today,-{m1:1,m6:6,y1:12}[histR]);ks=ks.filter(function(k){return k>=from})}
  var head='<div class="ivs hist"><b class="nm">Andamento del portafoglio</b><div class="hseg">'+[["m1","1 mese"],["m6","6 mesi"],["y1","1 anno"],["all","Tutto"]].map(function(x){return '<button type="button" data-hr="'+x[0]+'" aria-pressed="'+(histR===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>';
  if(ks.length<2)return head+'<p class="hint">Lo storico si costruisce da oggi: WHOLE salva il valore del portafoglio ogni giorno in cui apri l’app. Torna nei prossimi giorni per vedere il grafico.</p></div>';
  var W=320,HH=140,P=6,t0=+new Date(ks[0]+"T00:00"),t1=+new Date(ks[ks.length-1]+"T00:00"),vals=[];ks.forEach(function(k){vals.push(H[k][0],H[k][1])});
  var mn=Math.min.apply(null,vals),mx=Math.max.apply(null,vals);if(mx-mn<1){mx+=1;mn-=1}
  function X(k){return P+(t1>t0?(new Date(k+"T00:00")-t0)/(t1-t0):0)*(W-2*P)}function Y(v){return P+(1-(v-mn)/(mx-mn))*(HH-2*P)}
  function line(ix){return ks.map(function(k,j){return(j?"L":"M")+X(k).toFixed(1)+" "+Y(H[k][ix]).toFixed(1)}).join("")}
  var first=H[ks[0]][0],last=H[ks[ks.length-1]][0],d=last-first;
  return head+'<p style="margin:0 0 6px"><b class="bl">'+eur.format(last)+'</b> <small class="sbt '+(d<0?"out":"inc")+'" style="display:inline">'+sgn(d)+' dal '+fmtD(ks[0])+'</small></p>'+
    '<svg viewBox="0 0 '+W+' '+HH+'" preserveAspectRatio="none" role="img" aria-label="Andamento del valore del portafoglio"><path d="'+line(1)+'" fill="none" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/><path d="'+line(0)+'" fill="none" stroke="var(--pos)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'+
    '<div class="lg2"><span><i style="background:var(--pos)"></i>Valore</span><span><i style="background:var(--mute)"></i>Investito</span></div></div>'}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-hr]");if(!b)return;histR=b.getAttribute("data-hr");$("lInv").innerHTML=invHtml()});
/* challenge: risparmio, tetto di spesa per categoria, investimento, giorni senza spese */
function monEnd(d){var x=new Date(d.slice(0,7)+"-01T00:00");x.setMonth(x.getMonth()+1);x.setDate(0);return iso(x)}
function chUpd(){var k=$("chK").value;$("wChCat").hidden=k!=="cat";$("wChEnd").hidden=k==="cat"||k==="nospend";
  $("chAmtL").firstChild.textContent=k==="nospend"?"Giorni senza spese":k==="cat"?"Tetto di spesa (€)":"Obiettivo (€)";$("chAmt").step=k==="nospend"?"1":"0.01";
  $("chHint").textContent={save:"Conta le entrate meno le spese da oggi alla data scelta. Investimenti e giroconti non contano come spese.",cat:"Vinci se a fine mese hai speso meno del tetto in questa categoria.",inv:"Conta gli acquisti di investimenti, meno le vendite, da oggi alla data scelta.",nospend:"Vale ogni giorno del mese in cui non registri spese (i movimenti automatici non contano)."}[k];
  if(k==="cat")$("chCat").innerHTML=exCats().map(function(c){return '<option>'+esc(c)+'</option>'}).join("")}
var _osCh=openSheet;openSheet=function(id){_osCh(id);if(id==="c-ch"){$("fCh").reset();$("chEnd").value=monEnd(today);chUpd()}};
document.addEventListener("change",function(e){if(e.target.id==="chK")chUpd()});
$("fCh").onsubmit=function(e){e.preventDefault();var k=$("chK").value,a=parseFloat($("chAmt").value)||0;if(!(a>0))return;
  var c={id:uid(),k:k,amt:a,start:today,end:$("chEnd").value||monEnd(today)};
  if(k==="cat"||k==="nospend"){c.start=today.slice(0,8)+"01";c.end=monEnd(today)}
  if(k==="cat")c.cat=$("chCat").value;if(k==="nospend")c.amt=Math.min(Math.round(a),+c.end.slice(8));
  if(c.end<today){$("chHint").textContent="Scegli una data da oggi in poi.";subFlag=false;return}
  S.ch=(S.ch||[]).concat([c]);save();render()};
function chProg(c){var to=today<c.end?today:c.end,v=0;
  if(c.k==="save")S.tx.forEach(function(t){if(t.date<c.start||t.date>to||isInv(t.cat))return;if(t.type==="in")v+=t.amt;else if(t.type==="out")v-=t.amt});
  else if(c.k==="cat")S.tx.forEach(function(t){if(t.type==="out"&&t.cat===c.cat&&t.date>=c.start&&t.date<=to)v+=t.amt});
  else if(c.k==="inv")S.inv.forEach(function(i){ops(i).forEach(function(o){if(o.date<c.start||o.date>to)return;if(o.type==="buy")v+=o.q*o.p+(o.fee||0);else if(o.type==="sell")v-=o.q*o.p-(o.fee||0)})});
  else{var sp={};S.tx.forEach(function(t){if(t.type==="out"&&!t.auto&&!isInv(t.cat))sp[t.date]=1});var d=new Date(c.start+"T00:00"),g=0;while(iso(d)<=to&&g++<400){if(!sp[iso(d)])v++;d.setDate(d.getDate()+1)}}
  return Math.round(v*100)/100}
function chHtml(){var L=S.ch||[];if(!L.length)return '<p class="empty">Mettiti alla prova: risparmia, investi o spendi meno. Tocca + Nuova.</p>';
  return L.map(function(c){var v=chProg(c),T=c.amt,cat=c.k==="cat",over=c.end<today,ok=cat?v<=T:v>=T,st,
      pct=Math.max(0,Math.min(100,v/T*100));
    st=cat?(v>T?["Superata","var(--out)"]:over?["Vinta 🏆","var(--pos)"]:["In corso","var(--acc)"]):(ok?["Vinta 🏆","var(--pos)"]:over?["Scaduta","var(--mute)"]:["In corso","var(--acc)"]);
    var nm={save:"Risparmia "+eur.format(T),cat:"Meno di "+eur.format(T)+" in "+c.cat,inv:"Investi "+eur.format(T),nospend:T+" giorni senza spese"}[c.k],
      ic={save:chip("piggy","#E8590C"),cat:ci(c.cat||""),inv:chip("trend","#0B9D4A"),nospend:chip("sparkle","#AE3EC9")}[c.k],
      val=c.k==="nospend"?v+" di "+T+" giorni":eur.format(Math.max(v,0))+(cat?" spesi su ":" di ")+eur.format(T),
      left=over?0:Math.round((new Date(c.end+"T00:00")-new Date(today+"T00:00"))/864e5),
      bar=cat?(v>T?"var(--out)":"var(--acc)"):(over&&!ok?"var(--mute)":"var(--pos)");
    return '<div class="chr"><div class="chh"><span class="ent">'+ic+'<span><b class="nm">'+esc(nm)+'</b><small class="sbt">'+val+(left>0&&(cat||!ok)?' · ancora '+left+(left===1?' giorno':' giorni'):'')+' · fino al '+fmtD(c.end)+'</small></span></span>'+
      '<span style="display:flex;gap:6px;align-items:center"><span class="chbadge" style="background:color-mix(in srgb,'+st[1]+' 16%,transparent);color:'+st[1]+'">'+st[0]+'</span><button type="button" class="x" data-chd="'+c.id+'" aria-label="Elimina challenge">✕</button></span></div>'+
      '<div class="chbar"><i style="width:'+pct.toFixed(1)+'%;background:'+bar+'"></i></div></div>'}).join("")}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-chd]");if(!b)return;snap();S.ch=(S.ch||[]).filter(function(c){return c.id!==b.getAttribute("data-chd")});save();render()});
/* nuovo conto investimenti direttamente dalla scelta del conto (nuovo investimento e schermata della posizione) */
document.addEventListener("change",function(e){var s=e.target;if(s.tagName!=="SELECT"||s.value!=="__new"||!(s.id==="iAcc"||s.hasAttribute("data-ia")))return;e.stopPropagation();
  var lb=s.closest("label"),box=lb.nextElementSibling;if(!box||!box.classList.contains("newacc")){lb.insertAdjacentHTML("afterend",'<div class="newacc full" style="display:flex;gap:6px;align-items:center"><input maxlength="30" placeholder="Nome del conto (es. Directa, Fineco)" style="flex:1"><button type="button" data-newacc="1">Crea</button><button type="button" class="x" data-newaccx="1" aria-label="Annulla">✕</button></div>');box=lb.nextElementSibling}
  box._sel=s;setTimeout(function(){box.querySelector("input").focus()},30)},true);
function newAccDone(box,id){var s=box._sel;box.remove();if(!s)return;var ia=s.getAttribute("data-ia");
  if(ia===null){render();if(id)$("iAcc").value=id}else{var i=invById(ia);if(i&&id){i.acc=id;save()}render()}}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-newacc],[data-newaccx]");if(!b)return;var box=b.closest(".newacc");if(!box)return;
  if(b.hasAttribute("data-newaccx")){newAccDone(box,"");return}
  var inp=box.querySelector("input"),n=inp.value.trim();if(!n){inp.focus();return}
  var ex=S.acc.filter(function(a){return atype(a)==="investimento"&&a.name.toLowerCase()===n.toLowerCase()})[0],id=ex?ex.id:uid();
  if(!ex){var own=$("iOwn")&&box._sel&&box._sel.id==="iAcc"?$("iOwn").value:"";S.acc.push({id:id,name:n,type:"investimento",own:own,bal:0,fee:{}});save()}
  newAccDone(box,id)});
document.addEventListener("submit",function(e){if(e.target.id==="fInv"&&$("iAcc").value==="__new")$("iAcc").value=""},true);
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.closest&&e.target.closest(".newacc")){e.preventDefault();e.target.closest(".newacc").querySelector("[data-newacc]").click()}});
/* rinomina del conto con la matita nella schermata del conto */
var accRenOn=false;
var _accDet=accDet;accDet=function(){_accDet();var h=$("accdBody").querySelector(".accd-h h2"),a=accById(accdI);if(!h||!a)return;
  if(accRenOn){h.outerHTML='<span style="display:flex;gap:6px;align-items:center"><input id="accRenIn" maxlength="30" value="'+esc(a.name)+'" style="flex:1;min-width:0"><button type="button" data-accrenok="1">Salva</button><button type="button" class="x" data-accrenx="1" aria-label="Annulla">✕</button></span>';
    setTimeout(function(){var i=$("accRenIn");if(i){i.focus();i.select()}},30)}
  else h.insertAdjacentHTML("beforeend",' <button type="button" class="x" data-accren="1" aria-label="Rinomina il conto" style="vertical-align:middle">'+I("pencil",15)+'</button>')};
var _showAcc=showAcc;showAcc=function(id){accRenOn=false;_showAcc(id)};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-accren],[data-accrenok],[data-accrenx]");if(!b)return;
  if(b.hasAttribute("data-accren")){accRenOn=true;accDet();return}
  if(b.hasAttribute("data-accrenx")){accRenOn=false;accDet();return}
  var a=accById(accdI),inp=$("accRenIn"),n=inp?inp.value.trim():"";if(!a)return;if(!n){inp.focus();return}
  accRenOn=false;if(n!==a.name){a.name=n;save();render()}accDet()});
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.id==="accRenIn"){e.preventDefault();var k=document.querySelector("[data-accrenok]");if(k)k.click()}if(e.key==="Escape"&&e.target.id==="accRenIn"){var x=document.querySelector("[data-accrenx]");if(x){e.stopPropagation();x.click()}}},true);
/* spiccioli e cashback separati: ognuno con la sua destinazione (posizione da investire o conto su cui accantonare) */
function perkOk(a){var t=atype(a);return !noFido(a)&&t!=="risparmi"&&t!=="deposito"&&t!=="persona"}
function curDest(f,k){return f[k]!==undefined?f[k]:(f.ipos?"p:"+f.ipos:"")}
function pdest(a,k){var v=curDest(a.fee||{},k);if(!v)return null;var id=v.slice(2);
  if(v[0]==="p"){var p=invById(id);return p?{p:p,name:p.name}:null}var x=accById(id);return x&&!x.closed&&x.id!==a.id?{a:x,name:x.name}:null}
function sendTo(d,a,amt,date,k){var sp=k==="sp";
  if(d.p){var oid=addPos(d.p,amt,date);if(oid)S.tx.push({id:uid(),date:date,type:"out",amt:amt,acc:a.id,cat:sp?"Spiccioli investiti":"Investimenti",note:(sp?"Arrotondamento":"Cashback investito")+" · "+d.name,auto:1,oid:oid});return !!oid}
  S.tx.push({id:uid(),date:date,type:"tr",amt:amt,acc:a.id,to:d.a.id,cat:sp?"Spiccioli accantonati":"Cashback accantonato",note:(sp?"Arrotondamento":"Cashback accantonato")+" · "+d.name,auto:1});return true}
function destOpts(a,cur,none){var o=function(v,n){return '<option value="'+v+'"'+(cur===v?" selected":"")+'>'+esc(n)+'</option>'},
    C=S.acc.filter(function(x){return x.id!==a.id&&!x.closed&&["persona","credito"].indexOf(atype(x))<0});
  return '<option value="">'+none+'</option>'+(S.inv.length?'<optgroup label="Investi in">'+S.inv.map(function(i){return o("p:"+i.id,i.name)}).join("")+'</optgroup>':'')+
    (C.length?'<optgroup label="Accantona sul conto">'+C.map(function(x){return o("a:"+x.id,x.name)}).join("")+'</optgroup>':'')}
function spicUI(a,f){if(!perkOk(a))return"";var st=[1,2,5,10].map(function(x){return '<option value="'+x+'"'+((+f.rstep||1)===x?" selected":"")+'>'+x+' €</option>'}).join("");
  return '<label class="full" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" data-a="'+a.id+'" data-f="rup"'+(f.rup?" checked":"")+'> Arrotonda le spese e metti da parte la differenza</label>'+
    '<label>Arrotonda a<select data-a="'+a.id+'" data-f="rstep">'+st+'</select></label><label>Moltiplicatore<select data-a="'+a.id+'" data-f="rmul">'+[1,2,3,5,10].map(function(x){return '<option value="'+x+'"'+((+f.rmul||1)===x?" selected":"")+'>×'+x+'</option>'}).join("")+'</select></label>'+
    '<label class="full">Dove vanno gli spiccioli<select data-a="'+a.id+'" data-f="rdest">'+destOpts(a,curDest(f,"rdest"),"Scegli…")+'</select></label>'+
    '<p class="hint full">Esempio: spesa di 3,40 € arrotondata a 1 € → 0,60 €; con moltiplicatore ×3 metti da parte 1,80 €. È denaro tuo che metti da parte, non un guadagno.</p>'+(f.rup&&!pdest(a,"rdest")?'<p class="hint full" style="color:var(--out)">⚠︎ Scegli dove vanno gli spiccioli: finché non lo fai non viene registrato nulla.</p>':'')}
function cbUI(a,f){if(!perkOk(a))return"";function inp(k,l,mx){return '<label>'+l+'<input type="number" min="0"'+(mx?' max="100"':'')+' step="0.01" data-a="'+a.id+'" data-f="'+k+'" value="'+(f[k]||"")+'"></label>'}
  return inp("cbp","Cashback (%)",1)+inp("cblim","Limite cashback (€)")+'<label>Periodo del limite<select data-a="'+a.id+'" data-f="cbper">'+[["t","Totale"],["d","Giornaliero"],["w","Settimanale"],["m","Mensile"],["y","Annuale"]].map(function(o){return '<option value="'+o[0]+'"'+((f.cbper||"t")===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")+'</select></label>'+
    inp("cbth","Soglia cashback (€)")+inp("cbp2","% dopo la soglia",1)+'<label class="full">Dove va il cashback<select data-a="'+a.id+'" data-f="cbdest">'+destOpts(a,curDest(f,"cbdest"),"Resta su questo conto")+'</select></label>'+
    '<p class="hint full">Il cashback è un rimborso della banca su ogni acquisto: entra sul conto come entrata. Se scegli una destinazione, viene poi investito o spostato.</p>'}
/* avviso dopo ogni spesa: cosa è stato registrato per spiccioli e cashback, oppure perché no */
var perkMsg=null,perkT=null;
function pmsg(s){if(perkMsg)perkMsg.push(s)}
function perkToast(L){var el=$("ptoast");if(!el){FINROOT.insertAdjacentHTML("beforeend",'<div id="ptoast" role="status" style="position:fixed;left:16px;right:16px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:61;background:var(--hero);color:var(--heroink);border-radius:16px;padding:12px 16px;font-size:14px;line-height:1.4;box-shadow:0 10px 26px -8px rgba(0,0,0,.4)"></div>');el=$("ptoast");el.onclick=function(){el.hidden=true}}
  el.innerHTML=L.map(function(s){return esc(s)}).join("<br>");el.hidden=false;el.setAttribute("data-at",Date.now());clearTimeout(perkT);perkT=setTimeout(function(){el.hidden=true},6000)}
document.addEventListener("submit",function(e){if(e.target.id!=="fTx")return;perkMsg=[];setTimeout(function(){var L=perkMsg;perkMsg=null;if(L&&L.length)perkToast(L)},0)},true);
/* ===== Gruppi di spesa (vacanze, cene, casa condivisa) =====
   S.grp[] = {id,name,mem:[{id,name,me}],exp:[{id,date,desc,amt,payer,acc,cat,mode:"eq"|"amt"|"sh",who:[],parts:{}}],set:[{id,date,from,to,amt,acc}],link,acc,arch}
   Con link attivo: conto "persona" con gid = posizione personale nel gruppo; movimenti generati con gx = id spesa o pagamento */
var gCur=null,gTab="sp",gxEdit=null,gxPays=[],gxPayVals={},gxWho=[],gxMode="eq",gxVals={},gnMem=[];
function grps(){return S.grp=S.grp||[]}
function G(id){return grps().filter(function(g){return g.id===id})[0]}
function gMe(g){return g.mem.filter(function(m){return m.me})[0]}
function gName(g,mid){var m=g.mem.filter(function(x){return x.id===mid})[0];return m?(m.me?"Io":m.name):"?"}
function c2(x){return Math.round((+x||0)*100)}
function gSplit(tot,ws){var W=ws.reduce(function(s,x){return s+x[1]},0),o={},used=0;if(!(W>0)||!(tot>0))return o;
  var fr=ws.map(function(x){var v=tot*x[1]/W,f=Math.floor(v+1e-9);o[x[0]]=f;used+=f;return[x[0],v-f]});
  fr.sort(function(a,b){return b[1]-a[1]});for(var i=0;used<tot&&fr.length;i++){o[fr[i%fr.length][0]]++;used++}return o}
function owed(e){var T=c2(e.amt),o={};
  if(e.mode==="amt")Object.keys(e.parts||{}).forEach(function(k){var v=c2(e.parts[k]);if(v>0)o[k]=v});
  else if(e.mode==="sh")o=gSplit(T,Object.keys(e.parts||{}).map(function(k){return[k,+e.parts[k]||0]}).filter(function(x){return x[1]>0}));
  else o=gSplit(T,(e.who||[]).map(function(k){return[k,1]}));
  return o}
/* chi ha pagato e quanto (in centesimi): una persona, oppure più persone con e.pays = {id: importo} */
function paid(e){var o={},k=Object.keys(e.pays||{});if(k.length>1){k.forEach(function(x){var v=c2(e.pays[x]);if(v>0)o[x]=v})}else o[e.payer]=c2(e.amt);return o}
function payNames(g,e){return Object.keys(paid(e)).map(function(k){return gName(g,k)}).join(" e ")}
function gNet(g){var n={};g.mem.forEach(function(m){n[m.id]=0});
  (g.exp||[]).forEach(function(e){var p=paid(e);Object.keys(p).forEach(function(k){n[k]=(n[k]||0)+p[k]});var o=owed(e);Object.keys(o).forEach(function(k){n[k]=(n[k]||0)-o[k]})});
  (g.set||[]).forEach(function(s){var v=c2(s.amt);n[s.from]=(n[s.from]||0)+v;n[s.to]=(n[s.to]||0)-v});return n}
function gPlan(g){var n=gNet(g),cr=[],db=[],out=[];Object.keys(n).forEach(function(k){if(n[k]>0)cr.push([k,n[k]]);else if(n[k]<0)db.push([k,-n[k]])});
  while(cr.length&&db.length){cr.sort(function(a,b){return b[1]-a[1]});db.sort(function(a,b){return b[1]-a[1]});var v=Math.min(cr[0][1],db[0][1]);
    out.push({from:db[0][0],to:cr[0][0],amt:v/100});cr[0][1]-=v;db[0][1]-=v;if(!cr[0][1])cr.shift();if(!db[0][1])db.shift()}return out}
function gUsed(g,mid){return(g.exp||[]).some(function(e){return e.payer===mid||paid(e)[mid]>0||(e.who||[]).indexOf(mid)>=0||(e.parts&&+e.parts[mid]>0)})||(g.set||[]).some(function(s){return s.from===mid||s.to===mid})}
function myAccs(){return S.acc.filter(function(a){return atype(a)!=="persona"&&!a.closed})}
function accOptsG(sel){return myAccs().map(function(a){return '<option value="'+a.id+'"'+(a.id===sel?" selected":"")+'>'+esc(a.name)+'</option>'}).join("")}
/* collegamento ai conti personali */
function gAccOf(g){return S.acc.filter(function(a){return a.gid===g.id})[0]}
function gAcc(g){if(!g.link)return null;var a=gAccOf(g);if(!a){a={id:uid(),name:"👥 "+g.name,type:"persona",gid:g.id,bal:0,fee:{}};S.acc.push(a)}return a}
function gUnlinkTx(key){S.tx.filter(function(t){return t.gx===key&&t.oid}).forEach(function(t){var i=invByOp(t.oid);if(i){i.ops=ops(i).filter(function(o){return o.id!==t.oid});calc(i)}});
  S.tx=S.tx.filter(function(t){return t.gx!==key})}
/* P = quanto ho pagato io, m = la mia quota: dal mio conto escono P; la spesa mia è m; la differenza P-m è credito (o debito) verso il gruppo */
function gSyncExp(g,e){gUnlinkTx(e.id);var me=gMe(g),ga=gAcc(g);if(!ga||!me)return;var m=(owed(e)[me.id]||0)/100,P=(paid(e)[me.id]||0)/100,note=e.desc+" · "+g.name,cat=e.cat||"Svago",
    acc=P>0?(accById(e.acc)?e.acc:(accById(g.acc)?g.acc:null)):null,others=payNames(g,e);
  if(P>0&&!acc)return;
  var fromMine=acc?Math.min(m,P):0,fromGrp=r2(m-fromMine),extra=r2(P-fromMine);
  if(fromMine>0)S.tx.push({id:uid(),date:e.date,type:"out",amt:r2(fromMine),acc:acc,cat:cat,note:note,gx:e.id,gid:g.id});
  if(fromGrp>0)S.tx.push({id:uid(),date:e.date,type:"out",amt:fromGrp,acc:ga.id,cat:cat,note:note+" · pagato da "+others,gx:e.id,gid:g.id});
  if(extra>0)S.tx.push({id:uid(),date:e.date,type:"tr",amt:extra,acc:acc,to:ga.id,cat:"Spese di gruppo",note:note+" · quota degli altri",gx:e.id,gid:g.id});
  if(P>0){var n1=S.tx.length;perks({type:"out",amt:P,acc:acc,date:e.date,cat:cat});S.tx.slice(n1).forEach(function(t){t.gx=e.id})}}
function gSyncSet(g,s){gUnlinkTx(s.id);var me=gMe(g),ga=gAcc(g);if(!ga||!me||(s.from!==me.id&&s.to!==me.id))return;var acc=accById(s.acc)?s.acc:(accById(g.acc)?g.acc:null);if(!acc)return;
  if(s.from===me.id)S.tx.push({id:uid(),date:s.date,type:"tr",amt:s.amt,acc:acc,to:ga.id,cat:"Saldo debito/credito",note:"Pagato a "+gName(g,s.to)+" · "+g.name,gx:s.id,gid:g.id});
  else S.tx.push({id:uid(),date:s.date,type:"tr",amt:s.amt,acc:ga.id,to:acc,cat:"Saldo debito/credito",note:"Ricevuto da "+gName(g,s.from)+" · "+g.name,gx:s.id,gid:g.id})}
function gUnlinkAll(g){(g.exp||[]).forEach(function(e){gUnlinkTx(e.id)});(g.set||[]).forEach(function(s){gUnlinkTx(s.id)});var a=gAccOf(g);
  if(a&&!S.tx.some(function(t){return t.acc===a.id||t.to===a.id}))S.acc=S.acc.filter(function(x){return x!==a})}
function gResync(g){if(!g.link){gUnlinkAll(g);return}(g.exp||[]).forEach(function(e){gSyncExp(g,e)});(g.set||[]).forEach(function(s){gSyncSet(g,s)});var a=gAccOf(g);if(a)a.name="👥 "+g.name}
/* elenco dei gruppi (in Movimenti) */
function gMyTxt(g){var me=gMe(g),v=me?gNet(g)[me.id]/100:0;return v>0.004?'<b class="inc">'+eur.format(v)+'</b><small class="sbt">ti devono</small>':v<-0.004?'<b class="out">'+eur.format(-v)+'</b><small class="sbt">devi</small>':'<b>'+eur.format(0)+'</b><small class="sbt">in pari</small>'}
function grpList(){var L=grps();if(!L.length)return '<p class="empty">Dividi le spese di una vacanza, di una cena o della casa con amici e parenti: WHOLE calcola chi deve quanto a chi. Tocca + Nuovo.</p>';
  return L.slice().sort(function(a,b){return(a.arch?1:0)-(b.arch?1:0)}).map(function(g){var tot=(g.exp||[]).reduce(function(s,e){return s+e.amt},0);
    return '<div class="row tap" data-gopen="'+g.id+'"'+(g.arch?' style="opacity:.55"':'')+'><span class="ent">'+av(g.name)+'<span><b class="nm">'+esc(g.name)+'</b><small class="sbt">'+g.mem.length+' persone · spese '+eur.format(tot)+(g.arch?' · archiviato':'')+'</small></span></span><span style="text-align:right">'+gMyTxt(g)+'</span></div>'}).join("")}
/* schermata del gruppo */
function gTabs(){return '<div class="seg" style="margin:16px 0 8px">'+[["sp","Spese"],["bal","Saldi"],["opt","Impostazioni"]].map(function(x){return '<button type="button" data-gtab="'+x[0]+'" aria-pressed="'+(gTab===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>'}
function grpHtml(){var g=G(gCur);if(!g)return"";var n=gNet(g),me=gMe(g),mn=me?n[me.id]/100:0,E=g.exp||[],tot=E.reduce(function(s,e){return s+e.amt},0),
    myShare=me?E.reduce(function(s,e){return s+(owed(e)[me.id]||0)},0)/100:0,myPaid=me?E.reduce(function(s,e){return s+(paid(e)[me.id]||0)},0)/100:0,h;
  h='<div class="accd-h">'+av(g.name)+'<span><h2 style="margin:0">'+esc(g.name)+'</h2><small class="sbt">'+g.mem.map(function(m){return esc(m.me?"Io":m.name)}).join(", ")+'</small></span></div>'+
    '<p class="big" style="font-size:38px'+(mn<-0.004?';color:var(--out)':mn>0.004?';color:var(--in)':'')+'">'+eur.format(Math.abs(mn))+'</p><p class="sub" style="margin:2px 0 12px">'+(mn>0.004?"ti devono in totale":mn<-0.004?"devi in totale":"sei in pari")+'</p>'+
    '<div class="g2 ivt">'+cell("Spese del gruppo",eur.format(tot))+cell("La tua parte",eur.format(myShare))+cell("Hai pagato",eur.format(myPaid))+cell("Spese registrate",String(E.length))+'</div>'+
    (g.arch?'<p class="hint">Gruppo archiviato: puoi consultarlo e riattivarlo dalle Impostazioni.</p>':'<div class="acts three"><button type="button" data-gxnew="1">+ Spesa</button><button type="button" data-gsnew="1">Pagamento</button><button type="button" data-gshare="1">Condividi</button></div>')+gTabs();
  if(gTab==="sp"){var cur="",L=E.slice().sort(function(a,b){return b.date.localeCompare(a.date)});
    h+=L.length?L.map(function(e){var mh="";if(e.date!==cur){cur=e.date;mh='<div class="mh"><span>'+fmtD(e.date)+'</span><span></span></div>'}var mq=me?(owed(e)[me.id]||0)/100:0;
      return mh+'<div class="row tap" data-gxe="'+e.id+'"><span class="ent">'+ci(e.cat||"Svago")+'<span>'+esc(e.desc)+'<small>Pagato da '+esc(payNames(g,e))+(mq>0?' · tua quota '+eur.format(mq):' · non ti riguarda')+'</small></span></span><b class="amt">'+eur.format(e.amt)+'</b></div>'}).join(""):'<p class="empty">Nessuna spesa. Aggiungi la prima con + Spesa.</p>'}
  else if(gTab==="bal"){var P=gPlan(g),S2=(g.set||[]).slice().sort(function(a,b){return b.date.localeCompare(a.date)});
    h+='<h2 style="margin-top:14px">Saldi</h2>'+g.mem.map(function(m){var v=(n[m.id]||0)/100;return '<div class="row"><span class="ent">'+av(m.me?"Io":m.name,1)+'<span>'+esc(m.me?"Io":m.name)+'</span></span><b class="'+(v>0.004?"inc":v<-0.004?"out":"")+'">'+(v>0.004?"riceve "+eur.format(v):v<-0.004?"deve "+eur.format(-v):"in pari")+'</b></div>'}).join("")+
      '<h2 style="margin-top:20px">Come pareggiare</h2>'+(P.length?P.map(function(p){return '<div class="row"><span>'+esc(gName(g,p.from))+' → '+esc(gName(g,p.to))+'<small>'+eur.format(p.amt)+'</small></span>'+(g.arch?'':'<button type="button" data-gsx="'+p.from+'|'+p.to+'|'+p.amt+'">Segna pagato</button>')+'</div>'}).join("")+'<p class="hint">Il numero minimo di pagamenti per chiudere i conti del gruppo.</p>':'<p class="empty">Siete tutti in pari 🎉</p>')+
      '<h2 style="margin-top:20px">Pagamenti registrati</h2>'+(S2.length?S2.map(function(s){return '<div class="row"><span>'+esc(gName(g,s.from))+' → '+esc(gName(g,s.to))+'<small>'+fmtD(s.date)+'</small></span><span style="display:flex;gap:8px;align-items:center"><b>'+eur.format(s.amt)+'</b><button type="button" class="x" data-gsd="'+s.id+'" aria-label="Elimina pagamento">✕</button></span></div>'}).join(""):'<p class="empty">Ancora nessun pagamento tra i partecipanti.</p>')}
  else{h+='<div class="g2" style="margin-top:8px"><label class="full">Nome del gruppo<input data-gren="1" maxlength="30" value="'+esc(g.name)+'"></label></div>'+
      '<h2 style="margin-top:18px">Partecipanti</h2>'+g.mem.map(function(m){return '<div class="row"><span class="ent" style="flex:1">'+av(m.me?"Io":m.name,1)+(m.me?'<span>Io</span>':'<input data-gmr="'+m.id+'" maxlength="20" value="'+esc(m.name)+'" style="flex:1;min-width:0">')+'</span>'+(m.me||gUsed(g,m.id)?'':'<button type="button" class="x" data-gmd="'+m.id+'" aria-label="Rimuovi">✕</button>')+'</div>'}).join("")+
      '<div style="display:flex;gap:6px;margin:8px 0 4px"><input id="gmAdd" maxlength="20" placeholder="Aggiungi una persona"><button type="button" data-gmadd="1">Aggiungi</button></div><p class="hint">Chi compare in una spesa o in un pagamento non si può rimuovere.</p>'+
      '<h2 style="margin-top:18px">Collegamento ai miei conti</h2><label style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" data-glink="1"'+(g.link?" checked":"")+'> <span style="color:var(--ink);font-size:15px">Registra le mie quote nei miei conti</span></label>'+
      (g.link?'<label style="margin-top:8px">Conto con cui pago di solito<select data-gacc="1">'+accOptsG(g.acc)+'</select></label><p class="hint">Le tue quote compaiono tra i movimenti nella loro categoria. Quello che ti devono, o che devi, è nel conto «👥 '+esc(g.name)+'» tra le Persone.</p>'+
        '<label style="flex-direction:row;align-items:center;gap:10px;margin-top:10px"><input type="checkbox" data-gnoliq="1"'+(g.noliq?" checked":"")+'> <span style="color:var(--ink);font-size:15px">Escludi dalla liquidità <small class="sbt">Quello che ti devono (o che devi) nel gruppo resta nel patrimonio netto ma non nella liquidità</small></span></label>':'<p class="hint">Il gruppo tiene i conti solo al suo interno: nessun movimento nei tuoi conti.</p>')+
      '<div class="acts" style="margin-top:18px"><button type="button" data-garch="1">'+(g.arch?"Riattiva il gruppo":"Archivia il gruppo")+'</button><button type="button" data-gdel="1" style="color:var(--out)">Elimina il gruppo</button></div>'}
  return h}
function openGrp(id,tab){if(id)gCur=id;if(tab)gTab=tab;if(!G(gCur))return;$("grpBody").innerHTML=grpHtml();openSheet("c-grp")}
function refreshGrp(){if($("c-grp").classList.contains("open"))$("grpBody").innerHTML=grpHtml()}
/* nuovo gruppo */
function gnRender(){$("gnMem").innerHTML=gnMem.length?gnMem.map(function(n,i){return '<button type="button" data-gnx="'+i+'" aria-pressed="true">'+esc(n)+' ✕</button>'}).join(""):'<small class="lbl">Nessuno ancora: aggiungi almeno una persona.</small>';$("wGnAcc").hidden=!$("gnLink").checked}
function gnAddName(){var v=$("gnAdd").value.trim();if(!v)return;if(v.toLowerCase()!=="io"&&gnMem.map(function(x){return x.toLowerCase()}).indexOf(v.toLowerCase())<0)gnMem.push(v);$("gnAdd").value="";gnRender();$("gnAdd").focus()}
/* spesa del gruppo */
function gxBuild(){var g=G(gCur);if(!g)return;var me=gMe(g);
  $("gxPay").innerHTML=g.mem.map(function(m){return '<button type="button" data-gpay="'+m.id+'" aria-pressed="'+(gxPays.indexOf(m.id)>=0)+'">'+esc(m.me?"Io":m.name)+'</button>'}).join("")+
    (gxPays.length>1?'<div style="flex-basis:100%;margin-top:6px">'+gxPays.map(function(k){return '<label style="flex-direction:row;align-items:center;gap:8px;margin-bottom:6px"><span style="flex:1;color:var(--ink)">Ha pagato '+esc(gName(g,k))+'</span><input type="number" min="0" step="0.01" inputmode="decimal" data-gpv="'+k+'" value="'+esc(gxPayVals[k]||"")+'" style="width:110px" placeholder="€"></label>'}).join("")+'</div>':'<small class="lbl" style="flex-basis:100%">Se il conto l’hanno pagato più persone, tocca più nomi.</small>');
  $("wGxAcc").hidden=!(g.link&&me&&gxPays.indexOf(me.id)>=0);
  var multi=gxPays.length>1,am=$("gxAmt");am.readOnly=multi;am.style.opacity=multi?".75":"";am.parentNode.firstChild.textContent=multi?"Totale (€) · somma di quanto ha pagato ciascuno":"Importo (€)";if(multi)gxAmtSync();
  document.querySelectorAll("[data-gm]").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-gm")===gxMode)});
  var h;if(gxMode==="eq")h='<div class="chips">'+g.mem.map(function(m){return '<button type="button" data-gwho="'+m.id+'" aria-pressed="'+(gxWho.indexOf(m.id)>=0)+'">'+esc(m.me?"Io":m.name)+'</button>'}).join("")+'</div>';
  else h=g.mem.map(function(m){var v=gxVals[m.id];if(v===undefined)v=gxMode==="sh"?"1":"";return '<label style="flex-direction:row;align-items:center;gap:8px;margin-bottom:6px"><span style="flex:1;color:var(--ink)">'+esc(m.me?"Io":m.name)+'</span><input type="number" min="0" step="'+(gxMode==="sh"?"1":"0.01")+'" inputmode="decimal" data-gv="'+m.id+'" value="'+esc(v)+'" style="width:110px" placeholder="'+(gxMode==="sh"?"quote":"€")+'"></label>'}).join("");
  $("gxSplit").innerHTML=h;gxRem()}
function gxAmtSync(){if(gxPays.length<2)return;var s=gxPays.reduce(function(x,k){return x+c2(gxPayVals[k])},0);$("gxAmt").value=s?(s/100).toFixed(2):""}
function gxCur(){var e={amt:parseFloat($("gxAmt").value)||0,mode:gxMode,who:gxWho.slice(),parts:{}},g=G(gCur);
  if(gxMode!=="eq")g.mem.forEach(function(m){var v=gxVals[m.id];if(v===undefined&&gxMode==="sh")v="1";v=parseFloat(v);if(v>0)e.parts[m.id]=v});return e}
function gxRem(){var g=G(gCur),e,A,t="";if(!g)return;e=gxCur();A=e.amt;
  if(gxMode==="amt"){var s=Object.keys(e.parts).reduce(function(x,k){return x+c2(e.parts[k])},0),d=c2(A)-s;t=!A?"Scrivi l'importo, poi quanto spetta a ciascuno.":d===0?"✓ Importo diviso per intero.":(d>0?"Mancano ":"Eccedenza di ")+eur.format(Math.abs(d)/100)+"."}
  else{var o=owed(e),ks=Object.keys(o);t=!A?"Scrivi l'importo per vedere le quote.":!ks.length?"Scegli almeno una persona.":ks.map(function(k){return gName(g,k)+" "+eur.format(o[k]/100)}).join(" · ")}
  if(gxPays.length>1&&A){var ps=gxPays.reduce(function(x,k){return x+c2(gxPayVals[k])},0),pd=c2(A)-ps;t+=" — Pagato: "+(pd===0?"✓ "+eur.format(A):pd>0?"mancano "+eur.format(pd/100):"eccedenza di "+eur.format(-pd/100))}
  $("gxRem").textContent=t}
function openGx(eid){var g=G(gCur);if(!g)return;var e=eid?(g.exp||[]).filter(function(x){return x.id===eid})[0]:null,me=gMe(g);gxEdit=e?e.id:null;
  $("gxT").textContent=e?"Modifica spesa":"Nuova spesa";$("gxSub").textContent=e?"Salva modifiche":"Aggiungi spesa";$("gxDel").hidden=!e;
  $("gxAmt").value=e?e.amt:"";$("gxDesc").value=e?e.desc:"";$("gxDate").value=e?e.date:today;
  $("gxCat").innerHTML=exCats().map(function(c){return '<option>'+esc(c)+'</option>'}).join("");$("gxCat").value=e&&e.cat&&exCats().indexOf(e.cat)>=0?e.cat:(exCats().indexOf("Svago")>=0?"Svago":exCats()[0]);
  $("gxAcc").innerHTML=accOptsG(e&&e.acc?e.acc:(g.acc||S.lastAcc));
  gxPays=e?Object.keys(paid(e)):[me?me.id:g.mem[0].id];gxPayVals={};if(e&&gxPays.length>1)gxPays.forEach(function(k){gxPayVals[k]=String(e.pays[k])});gxMode=e?e.mode:"eq";gxWho=e&&e.who&&e.who.length?e.who.slice():g.mem.map(function(m){return m.id});gxVals={};
  if(e&&e.mode!=="eq")Object.keys(e.parts||{}).forEach(function(k){gxVals[k]=String(e.parts[k])});
  if(e&&e.mode==="sh")g.mem.forEach(function(m){if(gxVals[m.id]===undefined)gxVals[m.id]="0"});
  openSheet("c-gx");gxBuild()}
/* pagamento tra partecipanti */
function openGs(pre){var g=G(gCur);if(!g)return;var o=g.mem.map(function(m){return '<option value="'+m.id+'">'+esc(m.me?"Io":m.name)+'</option>'}).join("");
  $("gsFrom").innerHTML=o;$("gsTo").innerHTML=o;var P=gPlan(g)[0];pre=pre||P||null;
  $("gsFrom").value=pre?pre.from:g.mem[0].id;$("gsTo").value=pre?pre.to:(g.mem[1]||g.mem[0]).id;$("gsAmt").value=pre?pre.amt:"";$("gsDate").value=today;$("gsAcc").innerHTML=accOptsG(g.acc||S.lastAcc);openSheet("c-gs");gsUpd()}
function gsUpd(){var g=G(gCur);if(!g)return;var me=gMe(g),f=$("gsFrom").value,t=$("gsTo").value;$("wGsAcc").hidden=!(g.link&&me&&(f===me.id||t===me.id));
  $("wGsAcc").firstChild.textContent=me&&f===me.id?"Pago dal conto":"Ricevo sul conto";$("gsHint").textContent=f===t?"⚠︎ Scegli due persone diverse.":"Per pareggiare i conti tra i partecipanti."}
/* riepilogo da condividere */
function gShareTxt(g){var n=gNet(g),P=gPlan(g),tot=(g.exp||[]).reduce(function(s,e){return s+e.amt},0);
  return ""+g.name+"\nSpese totali: "+eur.format(tot)+"\n\nSaldi:\n"+g.mem.map(function(m){var v=(n[m.id]||0)/100;return "• "+(m.me?"Io":m.name)+": "+(v>0.004?"riceve "+eur.format(v):v<-0.004?"deve "+eur.format(-v):"in pari")}).join("\n")+
    "\n\n"+(P.length?"Per pareggiare:\n"+P.map(function(p){return "• "+gName(g,p.from)+" → "+gName(g,p.to)+": "+eur.format(p.amt)}).join("\n"):"Siamo tutti in pari 🎉")}
function gShare(g){var t=gShareTxt(g);
  if(navigator.share){navigator.share({title:g.name,text:t}).catch(function(){});return}
  try{navigator.clipboard.writeText(t).then(function(){perkToast(["Riepilogo copiato: incollalo in WhatsApp o in un messaggio."])},function(){$("bTxt").value=t;openSheet("c-bak")})}catch(x){$("bTxt").value=t;openSheet("c-bak")}}
/* eventi */
var _osG=openSheet;openSheet=function(id){_osG(id);if(id==="c-gnew"){$("fGnew").reset();gnMem=[];$("gnAcc").innerHTML=accOptsG(S.lastAcc);$("gnHint").textContent="";gnRender()}};
document.addEventListener("click",function(e){var t=e.target,b=t.closest&&t.closest("[data-gopen],[data-gtab],[data-gxnew],[data-gsnew],[data-gshare],[data-gxe],[data-gsx],[data-gsd],[data-gmd],[data-gmadd],[data-garch],[data-gdel],[data-gnx],[data-gpay],[data-gwho],[data-gm],#gnAddB,#gxDel");if(!b)return;var g=G(gCur);function A(k){return b.getAttribute(k)}
  if(A("data-gopen")){openGrp(A("data-gopen"),"sp");return}
  if(b.id==="gnAddB"){gnAddName();return}
  if(A("data-gnx")!==null){gnMem.splice(+A("data-gnx"),1);gnRender();return}
  if(A("data-gpay")){var pk=A("data-gpay"),pi=gxPays.indexOf(pk);if(pi>=0)gxPays.splice(pi,1);else{
      /* passando da uno a più pagatori, l'importo già scritto resta al primo */
      if(gxPays.length===1&&!gxPayVals[gxPays[0]]&&parseFloat($("gxAmt").value)>0)gxPayVals[gxPays[0]]=$("gxAmt").value;gxPays.push(pk)}
    if(gxPays.length===1&&parseFloat(gxPayVals[gxPays[0]])>0)$("gxAmt").value=gxPayVals[gxPays[0]];gxBuild();return}
  if(A("data-gwho")){var w=A("data-gwho"),i=gxWho.indexOf(w);if(i>=0)gxWho.splice(i,1);else gxWho.push(w);gxBuild();return}
  if(A("data-gm")){var nm=A("data-gm");if(nm!==gxMode){gxMode=nm;gxVals={}}gxBuild();return}
  if(!g)return;
  if(A("data-gtab")){gTab=A("data-gtab");refreshGrp();return}
  if(A("data-gxnew")){openGx(null);return}
  if(A("data-gxe")){if(!g.arch)openGx(A("data-gxe"));return}
  if(A("data-gsnew")){openGs(null);return}
  if(A("data-gsx")){var p=A("data-gsx").split("|");openGs({from:p[0],to:p[1],amt:+p[2]});return}
  if(A("data-gshare")){gShare(g);return}
  if(A("data-gsd")){snap();var sid=A("data-gsd");g.set=(g.set||[]).filter(function(s){return s.id!==sid});gUnlinkTx(sid);save();render();openGrp(g.id,"bal");return}
  if(A("data-gmd")){var mid=A("data-gmd");if(gUsed(g,mid))return;g.mem=g.mem.filter(function(m){return m.id!==mid});save();refreshGrp();return}
  if(A("data-gmadd")){var nv=$("gmAdd").value.trim();if(!nv)return;if(!g.mem.some(function(m){return(m.me?"io":m.name.toLowerCase())===nv.toLowerCase()}))g.mem.push({id:uid(),name:nv});save();refreshGrp();return}
  if(A("data-garch")){g.arch=!g.arch;save();render();openGrp(g.id,"opt");return}
  if(A("data-gdel")){snap();gUnlinkAll(g);var ga=gAccOf(g);if(ga){S.tx=S.tx.filter(function(x){return x.acc!==ga.id&&x.to!==ga.id});S.acc=S.acc.filter(function(x){return x!==ga})}S.grp=grps().filter(function(x){return x!==g});gCur=null;closeSheet();save();render();return}
  if(b.id==="gxDel"&&gxEdit){snap();var xid=gxEdit;g.exp=(g.exp||[]).filter(function(x){return x.id!==xid});gUnlinkTx(xid);gxEdit=null;save();render();openGrp(g.id,"sp");return}});
document.addEventListener("keydown",function(e){if(e.key!=="Enter")return;if(e.target.id==="gnAdd"){e.preventDefault();gnAddName()}else if(e.target.id==="gmAdd"){e.preventDefault();var k=document.querySelector("[data-gmadd]");if(k)k.click()}});
document.addEventListener("input",function(e){var t=e.target;if(t.hasAttribute&&t.hasAttribute("data-gv")){gxVals[t.getAttribute("data-gv")]=t.value;gxRem()}else if(t.hasAttribute&&t.hasAttribute("data-gpv")){gxPayVals[t.getAttribute("data-gpv")]=t.value;gxAmtSync();gxRem()}else if(t.id==="gxAmt")gxRem()});
document.addEventListener("change",function(e){var t=e.target,g=G(gCur);if(t.id==="gnLink"){gnRender();return}if(t.id==="gsFrom"||t.id==="gsTo"){gsUpd();return}if(!g||!t.hasAttribute)return;
  if(t.hasAttribute("data-gren")){var v=t.value.trim();if(v){g.name=v;var a=gAccOf(g);if(a)a.name="👥 "+v;save();render();openGrp(g.id,"opt")}return}
  if(t.hasAttribute("data-gmr")){var m=g.mem.filter(function(x){return x.id===t.getAttribute("data-gmr")})[0],nv=t.value.trim();if(m&&nv){m.name=nv;gResync(g);save();render();openGrp(g.id,"opt")}return}
  if(t.hasAttribute("data-glink")){g.link=t.checked;if(g.link&&!accById(g.acc))g.acc=(myAccs()[0]||{}).id;gResync(g);save();render();openGrp(g.id,"opt");return}
  if(t.hasAttribute("data-gnoliq")){g.noliq=t.checked;save();render();openGrp(g.id,"opt");return}
  if(t.hasAttribute("data-gacc")){g.acc=t.value;save();return}});
$("fGnew").onsubmit=function(e){e.preventDefault();var n=$("gnName").value.trim();if($("gnAdd").value.trim())gnAddName();if(!n)return;
  if(!gnMem.length){$("gnHint").textContent="⚠︎ Aggiungi almeno una persona oltre a te.";subFlag=false;return}
  var g={id:uid(),name:n,mem:[{id:uid(),name:"Io",me:true}].concat(gnMem.map(function(x){return{id:uid(),name:x}})),exp:[],set:[],link:$("gnLink").checked,acc:$("gnAcc").value||null,created:today};
  grps().push(g);if(g.link)gAcc(g);save();render();openGrp(g.id,"sp")};
$("fGx").onsubmit=function(e){e.preventDefault();var g=G(gCur);if(!g)return;var A=Math.round((parseFloat($("gxAmt").value)||0)*100)/100,d=$("gxDesc").value.trim(),c=gxCur();
  function no(m){$("gxRem").textContent="⚠︎ "+m;subFlag=false}
  if(!(A>0))return no("Scrivi un importo.");if(!d)return no("Scrivi una descrizione.");if(!gxPays.length)return no("Scegli chi ha pagato.");
  var multi=gxPays.length>1,pays={};if(multi){gxPays.forEach(function(k){var v=Math.round((parseFloat(gxPayVals[k])||0)*100)/100;if(v>0)pays[k]=v});
    if(Object.keys(pays).reduce(function(x,k){return x+c2(pays[k])},0)!==c2(A))return no("Quanto ha pagato ciascuno deve fare in totale "+eur.format(A)+".")}
  if(gxMode==="eq"&&!gxWho.length)return no("Scegli almeno una persona con cui dividere.");
  if(gxMode==="amt"&&Object.keys(c.parts).reduce(function(x,k){return x+c2(c.parts[k])},0)!==c2(A))return no("La somma degli importi deve essere "+eur.format(A)+".");
  if(gxMode==="sh"&&!Object.keys(c.parts).length)return no("Assegna almeno una quota.");
  var me=gMe(g),ex={id:gxEdit||uid(),date:$("gxDate").value||today,desc:d,amt:A,payer:gxPays[0],pays:multi?pays:undefined,acc:me&&gxPays.indexOf(me.id)>=0?$("gxAcc").value:null,cat:$("gxCat").value,mode:gxMode,who:gxMode==="eq"?gxWho.slice():[],parts:gxMode==="eq"?{}:c.parts};
  if(ex.acc)S.lastAcc=ex.acc;g.exp=g.exp||[];var ix=g.exp.findIndex(function(x){return x.id===ex.id});if(ix>=0)g.exp[ix]=ex;else g.exp.push(ex);
  perkMsg=[];gSyncExp(g,ex);var L=perkMsg;perkMsg=null;gxEdit=null;save();render();openGrp(g.id,"sp");if(L&&L.length)perkToast(L)};
$("fGs").onsubmit=function(e){e.preventDefault();var g=G(gCur);if(!g)return;var f=$("gsFrom").value,t=$("gsTo").value,A=Math.round((parseFloat($("gsAmt").value)||0)*100)/100;
  if(f===t||!(A>0)){gsUpd();subFlag=false;return}var s={id:uid(),date:$("gsDate").value||today,from:f,to:t,amt:A,acc:$("wGsAcc").hidden?null:$("gsAcc").value};
  g.set=(g.set||[]).concat([s]);gSyncSet(g,s);save();render();openGrp(g.id,"bal")};
/* chiudendo spesa o pagamento si torna al gruppo */
document.addEventListener("click",function(e){if(e.target.id==="shClose"&&gCur&&($("c-gx").classList.contains("open")||$("c-gs").classList.contains("open")))setTimeout(function(){openGrp(gCur)},0)},true);
/* movimenti nati da un gruppo: il tocco apre la spesa, l'eliminazione la toglie anche dal gruppo */
function gByKey(key){var r=null;grps().forEach(function(g){(g.exp||[]).forEach(function(x){if(x.id===key)r={g:g,e:x}});(g.set||[]).forEach(function(x){if(x.id===key)r={g:g,s:x}})});return r}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-d],[data-et]");if(!b)return;var id=b.getAttribute("data-d")||b.getAttribute("data-et"),t=S.tx.filter(function(x){return x.id===id})[0];if(!t||!t.gx)return;var r=gByKey(t.gx);if(!r)return;e.stopPropagation();
  if(b.hasAttribute("data-et")){gCur=r.g.id;if(r.e&&!r.g.arch)openGx(r.e.id);else openGrp(r.g.id,r.e?"sp":"bal");return}
  snap();if(r.e)r.g.exp=r.g.exp.filter(function(x){return x!==r.e});else r.g.set=r.g.set.filter(function(x){return x!==r.s});gUnlinkTx(t.gx);save();render();$("st").textContent="Eliminato anche dal gruppo «"+r.g.name+"»."},true);
/* i conti dei gruppi stanno tra le Persone ma si gestiscono dal gruppo (niente «Salda») */
var _pplG=people;people=function(){return _pplG().filter(function(a){return !a.gid})};
var _prG=personRow;personRow=function(a){if(!a.gid)return _prG(a);var b=bal(a);
  return '<div class="row tap" data-gopen="'+a.gid+'"><span class="ent">'+av(a.name.replace("👥 ",""))+'<span>'+esc(a.name)+'<small>'+(b>0.004?"Ti devono "+eur.format(b):b<-0.004?"Devi "+eur.format(-b):"In pari")+' · gruppo di spesa</small></span></span><b class="'+(b<0?"out":"inc")+'">'+eur.format(b)+'</b></div>'};
/* ===== Importazione dell'estratto conto (CSV, testo incollato o tabella HTML esportata come .xls) ===== */
var impRows=[],impHead=-1,impCols={d:-1,a:-1,i:-1,o:-1,t:-1},impItems=[];
function impCSV(txt){var L=txt.replace(/^\ufeff/,"").split(/\r?\n/).filter(function(l){return l.trim()}),s=L.slice(0,8).join("\n"),best=";",bc=-1;
  [";",",","\t","|"].forEach(function(d){var c=s.split(d).length;if(c>bc){bc=c;best=d}});
  return L.map(function(l){var out=[],cur="",q=false;for(var i=0;i<l.length;i++){var ch=l[i];if(q){if(ch==='"'){if(l[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}else if(ch==='"')q=true;else if(ch===best){out.push(cur.trim());cur=""}else cur+=ch}out.push(cur.trim());return out})}
function impHTML(txt){try{var d=new DOMParser().parseFromString(txt,"text/html");return Array.prototype.map.call(d.querySelectorAll("tr"),function(tr){return Array.prototype.map.call(tr.querySelectorAll("td,th"),function(c){return c.textContent.replace(/\s+/g," ").trim()})}).filter(function(r){return r.some(function(c){return c})})}catch(e){return[]}}
function impDate(s){s=String(s||"").trim();var m=s.match(/^(\d{4})[\-\/.](\d{1,2})[\-\/.](\d{1,2})/);if(m)return m[1]+"-"+pad(+m[2])+"-"+pad(+m[3]);
  m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);if(!m)return null;var y=+m[3];if(y<100)y+=2000;if(+m[2]>12||+m[1]>31)return null;return y+"-"+pad(+m[2])+"-"+pad(+m[1])}
function impNum(s){s=String(s||"").replace(/\s|€|eur/gi,"");if(!s)return NaN;var neg=/^\(.*\)$/.test(s)||/-$/.test(s);s=s.replace(/[()]/g,"").replace(/-$/,"");
  var c=s.lastIndexOf(","),p=s.lastIndexOf(".");if(c>=0&&p>=0)s=c>p?s.replace(/\./g,"").replace(",","."):s.replace(/,/g,"");else if(c>=0)s=s.replace(/\./g,"").replace(",",".");else if(/^-?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,"");
  var v=parseFloat(s);return isNaN(v)?NaN:(neg?-Math.abs(v):v)}
var IMPK={d:/^data|date|valuta|giorno/i,a:/importo|amount|ammontare|valore|movimento/i,i:/entrat|avere|accredit|credit|in$/i,o:/uscit|dare|addebit|debit|out$/i,t:/descri|causale|dettagl|benefic|operazione|description|controparte|esercente|motivo/i};
function impGuess(){impHead=-1;for(var r=0;r<Math.min(impRows.length,20);r++){var row=impRows[r],hits=0;row.forEach(function(c){Object.keys(IMPK).forEach(function(k){if(IMPK[k].test(c))hits++})});if(hits>=2){impHead=r;break}}
  impCols={d:-1,a:-1,i:-1,o:-1,t:-1};var H=impHead>=0?impRows[impHead]:[];
  H.forEach(function(c,i){["d","i","o","a","t"].forEach(function(k){if(impCols[k]<0&&IMPK[k].test(c)&&!(k==="a"&&(IMPK.i.test(c)||IMPK.o.test(c)))&&!(k==="d"&&impCols.d>=0))impCols[k]=i})});
  var sample=impRows.slice(impHead+1,impHead+6),n=(impRows[impHead+1]||[]).length;
  if(impCols.d<0)for(var j=0;j<n;j++)if(sample.length&&sample.every(function(rw){return impDate(rw[j])})){impCols.d=j;break}
  if(impCols.a<0&&impCols.i<0&&impCols.o<0)for(var k=n-1;k>=0;k--)if(k!==impCols.d&&sample.length&&sample.every(function(rw){return !isNaN(impNum(rw[k]))})){impCols.a=k;break}
  if(impCols.t<0){var bl=-1,bi=-1;for(var t=0;t<n;t++){if(t===impCols.d||t===impCols.a)continue;var ln=sample.reduce(function(s,rw){return s+String(rw[t]||"").length},0);if(ln>bl){bl=ln;bi=t}}impCols.t=bi}}
function impSug(desc,type){var cl=catsFor(type),b=BR(desc),c="",sub="";
  if(b){Object.keys(S.sub||{}).forEach(function(k){var m=(S.sub[k]||[]).filter(function(x){var bb=BR(x);return bb&&bb[0]===b[0]})[0];if(m&&cl.indexOf(k)>=0){c=k;sub=m}});if(!c&&BCAT[b[0]]&&cl.indexOf(BCAT[b[0]])>=0)c=BCAT[b[0]]}
  if(!c){var lv=nz(desc).split(/\s+/).filter(function(w){return w.length>3}).slice(0,2).join(" ");if(lv){var m2=S.tx.slice().reverse().filter(function(t){return t.type===type&&t.note&&!t.auto&&nz(t.note).indexOf(lv)>=0})[0];if(m2&&cl.indexOf(m2.cat)>=0){c=m2.cat;sub=m2.sub||""}}}
  if(!c){var n=nz(desc);if(type==="in"&&/stipend|emolument|retribuz|pension/.test(n))c="Stipendio/Pensione";else if(type==="in"&&/rimbors|refund|storno|\breso\b/.test(n))c="Rimborsi";else if(type==="in"&&/cashback/.test(n))c="Cashback";else if(/interess/.test(n))c=type==="in"?"Interessi":"";else if(/commission|canone|bollo|imposta/.test(n))c="Commissioni e costi";else if(!b){var r=cm(desc);if(r){var hit=cl.filter(function(x){var rr=cm(x);return rr&&rr[1]===r[1]})[0];if(hit)c=hit}}}
  /* se non c'è un indizio: la categoria che usi più spesso, altrimenti Svago (spese) o la prima delle entrate */
  if(!c||cl.indexOf(c)<0){var cn={};S.tx.forEach(function(t){if(t.type===type&&!t.auto&&cl.indexOf(t.cat)>=0)cn[t.cat]=(cn[t.cat]||0)+1});var top=Object.keys(cn).sort(function(a,b2){return cn[b2]-cn[a]})[0];c=top||(type==="out"&&cl.indexOf("Svago")>=0?"Svago":cl[0])}return[c,sub]}
/* prelievo al bancomat: giroconto verso il primo conto contanti */
function impCash(desc,type,acc){if(type!=="out"||!/prelievo|prelev|bancomat|\batm\b|withdrawal/.test(nz(desc)))return null;var c=S.acc.filter(function(a){return atype(a)==="contanti"&&!a.closed&&a.id!==acc})[0];return c?c.id:null}
function impBuild(){var acc=$("impAcc").value;impItems=[];
  impRows.slice(impHead+1).forEach(function(rw){var d=impDate(rw[impCols.d]);if(!d)return;var v;
    if(impCols.a>=0)v=impNum(rw[impCols.a]);else{var a=impNum(rw[impCols.i]),b=impNum(rw[impCols.o]);v=(isNaN(a)?0:Math.abs(a))-(isNaN(b)?0:Math.abs(b))}
    if(isNaN(v)||Math.abs(v)<0.005)return;var type=v<0?"out":"in",amt=Math.round(Math.abs(v)*100)/100,desc=String(rw[impCols.t]||"").replace(/\s+/g," ").trim().slice(0,60)||"Movimento importato",
      dup=S.tx.some(function(t){return t.acc===acc&&t.date===d&&(t.type===type||t.type==="tr")&&Math.abs(t.amt-amt)<0.005}),sg=impSug(desc,type),cash=impCash(desc,type,acc);if(cash)sg=["__tr",""];
    impItems.push({date:d,amt:amt,type:type,desc:desc,cat:sg[0],sub:sg[1],cash:cash,dup:dup,on:!dup})});impRender()}
function impMapHtml(){var H=impHead>=0?impRows[impHead]:(impRows[0]||[]).map(function(c,i){return "Colonna "+(i+1)}),o=function(k,none){return '<select data-impcol="'+k+'"><option value="-1">'+none+'</option>'+H.map(function(h,i){return '<option value="'+i+'"'+(impCols[k]===i?" selected":"")+'>'+esc(h||("Colonna "+(i+1)))+'</option>'}).join("")+'</select>'};
  return '<details class="mo" style="margin:8px 0"><summary><span>Colonne riconosciute</span><span class="mo-t">Modifica</span></summary><div class="g2"><label>Data'+o("d","—")+'</label><label>Descrizione'+o("t","—")+'</label><label>Importo (con segno)'+o("a","Non c\'è")+'</label><label>Oppure entrate'+o("i","—")+'</label><label class="full">e uscite'+o("o","—")+'</label></div></details>'}
function impRender(){$("impMap").innerHTML=impRows.length?impMapHtml():"";var on=impItems.filter(function(x){return x.on}),dn=impItems.filter(function(x){return x.dup}).length,ti=0,to=0;on.forEach(function(x){if(x.type==="in")ti+=x.amt;else to+=x.amt});
  $("impMsg").textContent=impRows.length?(impItems.length?impItems.length+" movimenti letti"+(dn?", "+dn+" già presenti (esclusi)":"")+". Selezionati: "+on.length+" · entrate "+eur.format(ti)+" · uscite "+eur.format(to)+".":"Non trovo movimenti: controlla le colonne riconosciute qui sotto."):"";
  $("impList").innerHTML=impItems.slice(0,400).map(function(x,i){return '<div class="row" style="align-items:flex-start'+(x.on?'':';opacity:.5')+'"><input type="checkbox" data-impon="'+i+'"'+(x.on?" checked":"")+' aria-label="Includi" style="margin-top:4px"><span style="flex:1;min-width:0"><span style="display:flex;justify-content:space-between;gap:8px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(x.desc)+'</span><b class="'+(x.type==="in"?"inc":"out")+'" style="white-space:nowrap">'+(x.type==="in"?"+":"−")+eur.format(x.amt)+'</b></span><small>'+fmtD(x.date)+(x.dup?' · già presente':'')+'</small>'+
    '<select data-impcat="'+i+'" style="margin-top:6px;padding:8px">'+(x.cash?'<option value="__tr"'+(x.cat==="__tr"?" selected":"")+'>↔ Prelievo: giroconto su «'+esc(accName(x.cash))+'»</option>':'')+catsFor(x.type).map(function(c){return '<option'+(c===x.cat?" selected":"")+'>'+esc(c)+'</option>'}).join("")+'</select></span></div>'}).join("")+(impItems.length>400?'<p class="hint">Mostrati i primi 400: importa e ricarica il file per gli altri.</p>':'');
  $("impSave").hidden=!on.length;$("impSave").textContent="Importa "+on.length+(on.length===1?" movimento":" movimenti")}
function impLoad(txt){impRows=/<table|<tr/i.test(txt)?impHTML(txt):impCSV(txt);if(!impRows.length){impItems=[];impRender();$("impMsg").textContent="File vuoto o non leggibile. Se è un Excel (.xlsx), aprilo e salvalo come CSV.";return}impGuess();impBuild()}
var _osI=openSheet;openSheet=function(id){_osI(id);if(id==="c-imp"){$("impAcc").innerHTML=accOptsG(S.lastAcc);$("impF").value="";$("impTxt").value="";impRows=[];impItems=[];impRender()}};
document.addEventListener("change",function(e){var t=e.target;
  if(t.id==="impF"){var f=t.files&&t.files[0];if(!f)return;if(/\.xlsx$/i.test(f.name)){$("impMsg").textContent="I file .xlsx non si possono leggere direttamente: aprilo in Excel o Numbers ed esportalo come CSV.";return}var r=new FileReader();r.onload=function(){impLoad(String(r.result))};r.readAsText(f);return}
  if(t.id==="impAcc"&&impRows.length){impBuild();return}
  if(t.hasAttribute&&t.hasAttribute("data-impcol")){impCols[t.getAttribute("data-impcol")]=+t.value;if(t.getAttribute("data-impcol")==="a"&&+t.value>=0){impCols.i=-1;impCols.o=-1}impBuild();return}
  if(t.hasAttribute&&t.hasAttribute("data-impon")){var it=impItems[+t.getAttribute("data-impon")];if(it){it.on=t.checked;impRender()}return}
  if(t.hasAttribute&&t.hasAttribute("data-impcat")){var it2=impItems[+t.getAttribute("data-impcat")];if(it2){it2.cat=t.value;it2.sub=""}return}});
document.addEventListener("click",function(e){var t=e.target;if(t.id==="impGo"){impLoad($("impTxt").value);return}
  if(t.id==="impSave"){var acc=$("impAcc").value,on=impItems.filter(function(x){return x.on});if(!on.length||!accById(acc))return;snap();
    on.forEach(function(x){if(x.cat==="__tr"&&x.cash)S.tx.push({id:uid(),date:x.date,type:"tr",amt:x.amt,acc:acc,to:x.cash,cat:"Giroconto",note:x.desc,imp:1});else S.tx.push({id:uid(),date:x.date,type:x.type,amt:x.amt,acc:acc,cat:x.cat==="__tr"?catsFor(x.type)[0]:x.cat,sub:x.sub||"",who:mem()[0],note:x.desc,imp:1})});
    S.lastAcc=acc;save();closeSheet();render();$("st").textContent="Importati "+on.length+" movimenti su «"+accName(acc)+"»."}});
/* ===== Statistiche e report: confronto mesi, 12 mesi, categorie, riepilogo annuale ===== */
var stY=null;
function stOk(t){return(t.type==="in"||t.type==="out")&&!isInv(t.cat)&&t.date<=today}
function mflow(pref){var r={i:0,o:0,c:{}};S.tx.forEach(function(t){if(!stOk(t)||t.date.indexOf(pref)!==0)return;if(t.type==="in")r.i+=t.amt;else{r.o+=t.amt;r.c[t.cat]=(r.c[t.cat]||0)+t.amt}});return r}
function stD(a,b,inv){if(!(b>0))return "";var p=(a-b)/b*100,up=p>=0,good=inv?!up:up;return ' <small style="display:inline;color:'+(Math.abs(p)<0.5?"var(--mute)":good?"var(--in)":"var(--out)")+'">'+(up?"▲":"▼")+" "+Math.abs(p).toFixed(0)+'%</small>'}
function stMonths(n){var L=[],d=new Date(today.slice(0,7)+"-01T00:00");for(var i=n-1;i>=0;i--){var x=new Date(d);x.setMonth(x.getMonth()-i);L.push(iso(x).slice(0,7))}return L}
function stChart(ms){var F=ms.map(mflow),mx=Math.max.apply(null,F.map(function(f){return Math.max(f.i,f.o)}).concat([1])),W=320,H=150,bw=(W-10)/ms.length;
  return '<svg viewBox="0 0 '+W+' '+(H+18)+'" style="width:100%;height:auto;display:block" role="img" aria-label="Entrate e uscite per mese">'+F.map(function(f,i){var x=5+i*bw,hi=f.i/mx*(H-6),ho=f.o/mx*(H-6),w=Math.max(2,bw/2-2);
    return '<rect x="'+(x+1).toFixed(1)+'" y="'+(H-hi).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+hi.toFixed(1)+'" rx="2" fill="var(--in)"><title>Entrate '+eur.format(f.i)+'</title></rect><rect x="'+(x+1+w+1).toFixed(1)+'" y="'+(H-ho).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+ho.toFixed(1)+'" rx="2" fill="var(--out)"><title>Uscite '+eur.format(f.o)+'</title></rect>'+
      '<text x="'+(x+bw/2).toFixed(1)+'" y="'+(H+14)+'" text-anchor="middle" style="font:600 9px var(--ff);fill:var(--mute)">'+new Date(ms[i]+"-01T00:00").toLocaleDateString("it-IT",{month:"short"}).slice(0,3)+'</text>'}).join("")+'</svg>'+
    '<div class="hist"><div class="lg2"><span><i style="background:var(--in)"></i>Entrate</span><span><i style="background:var(--out)"></i>Uscite</span></div></div>'}
function stHtml(){var cur=today.slice(0,7),prev=addM(today.slice(0,7)+"-01",-1).slice(0,7),A=mflow(cur),B=mflow(prev),sa=A.i-A.o,sb=B.i-B.o,ms=stMonths(12),F=ms.map(mflow),act=F.filter(function(f){return f.i||f.o}),
    avg=act.length?act.reduce(function(s,f){return s+f.o},0)/act.length:0,ai=act.length?act.reduce(function(s,f){return s+f.i},0)/act.length:0,
    ks=Object.keys(A.c).concat(Object.keys(B.c)).filter(function(k,i,a){return a.indexOf(k)===i}).sort(function(x,y){return(A.c[y]||0)-(A.c[x]||0)}),
    years=S.tx.filter(stOk).map(function(t){return t.date.slice(0,4)}).filter(function(y,i,a){return a.indexOf(y)===i}).sort().reverse();
  if(!stY||years.indexOf(stY)<0)stY=years[0]||today.slice(0,4);var Y=mflow(stY),yk=Object.keys(Y.c).sort(function(x,y){return Y.c[y]-Y.c[x]}).slice(0,5);
  var mlab=function(p){return new Date(p+"-01T00:00").toLocaleDateString("it-IT",{month:"long"})};
  return '<h2>Statistiche e report</h2>'+
    '<div class="lbl" style="margin:4px 0 6px">'+esc(mlab(cur).charAt(0).toUpperCase()+mlab(cur).slice(1))+' rispetto a '+esc(mlab(prev))+'</div>'+
    '<div class="g2 ivt"><div><div class="lbl">Entrate</div><b class="inc">'+eur.format(A.i)+'</b>'+stD(A.i,B.i)+'</div><div><div class="lbl">Uscite</div><b class="out">'+eur.format(A.o)+'</b>'+stD(A.o,B.o,1)+'</div>'+
    '<div><div class="lbl">Risparmio</div><b class="'+(sa<0?"out":"inc")+'">'+sgn(sa)+'</b>'+(sb?' <small style="display:inline;color:var(--mute)">('+sgn(sb)+' il mese scorso)</small>':'')+'</div><div><div class="lbl">Tasso di risparmio</div><b>'+(A.i>0?pct(sa/A.i*100):"—")+'</b></div></div>'+
    '<h2 style="margin-top:18px">Ultimi 12 mesi</h2>'+stChart(ms)+
    '<div class="g2" style="margin-top:10px">'+cell("Entrate medie al mese",eur.format(ai),"inc")+cell("Uscite medie al mese",eur.format(avg),"out")+'</div>'+
    '<h2 style="margin-top:18px">Categorie: questo mese e il precedente</h2>'+(ks.length?ks.map(function(k){var a=A.c[k]||0,b=B.c[k]||0;
      return '<div class="row"><span class="ent">'+ci(k,"",1)+'<span>'+esc(k)+'<small>il mese scorso '+eur.format(b)+'</small></span></span><span style="text-align:right"><b class="out">'+eur.format(a)+'</b>'+(b>0?stD(a,b,1):a>0?' <small style="display:inline;color:var(--mute)">nuova</small>':'')+'</span></div>'}).join(""):'<p class="empty">Ancora nessuna spesa in questi due mesi.</p>')+
    '<h2 style="margin-top:18px;display:flex;justify-content:space-between;align-items:center">Riepilogo annuale <select data-sty="1" style="width:auto;padding:6px 10px">'+(years.length?years:[stY]).map(function(y){return '<option'+(y===stY?" selected":"")+'>'+y+'</option>'}).join("")+'</select></h2>'+
    '<div class="g2 ivt">'+cell("Entrate",eur.format(Y.i),"inc")+cell("Uscite",eur.format(Y.o),"out")+cell("Risparmio",sgn(Y.i-Y.o),Y.i-Y.o<0?"out":"inc")+cell("Tasso di risparmio",Y.i>0?pct((Y.i-Y.o)/Y.i*100):"—")+'</div>'+
    (yk.length?'<div class="lbl" style="margin:8px 0 2px">Dove sono andati i soldi</div>'+yk.map(function(k){return '<div class="row"><span class="ent">'+ci(k,"",1)+'<span>'+esc(k)+'<small>'+(Y.o?Math.round(Y.c[k]/Y.o*100):0)+'% delle uscite</small></span></span><b class="out">'+eur.format(Y.c[k])+'</b></div>'}).join(""):'')+
    '<button type="button" data-stshare="1" style="margin-top:12px;width:100%">Condividi il riepilogo '+stY+'</button><p class="hint">Investimenti e giroconti non contano come entrate o uscite; i movimenti futuri non sono inclusi.</p>'}
function stShareTxt(){var Y=mflow(stY),yk=Object.keys(Y.c).sort(function(x,y){return Y.c[y]-Y.c[x]}).slice(0,5);
  return "Finanza · Riepilogo "+stY+"\nEntrate: "+eur.format(Y.i)+"\nUscite: "+eur.format(Y.o)+"\nRisparmio: "+sgn(Y.i-Y.o)+(Y.i>0?" ("+pct((Y.i-Y.o)/Y.i*100)+")":"")+(yk.length?"\n\nCategorie principali:\n"+yk.map(function(k){return "• "+k+": "+eur.format(Y.c[k])}).join("\n"):"")}
var _osS=openSheet;openSheet=function(id){_osS(id);if(id==="c-stat")$("statBody").innerHTML=stHtml()};
document.addEventListener("change",function(e){if(e.target.hasAttribute&&e.target.hasAttribute("data-sty")){stY=e.target.value;$("statBody").innerHTML=stHtml()}});
document.addEventListener("click",function(e){if(!(e.target.closest&&e.target.closest("[data-stshare]")))return;var t=stShareTxt();
  if(navigator.share){navigator.share({title:"Riepilogo "+stY,text:t}).catch(function(){});return}
  try{navigator.clipboard.writeText(t).then(function(){perkToast(["Riepilogo copiato: incollalo dove vuoi."])},function(){$("bTxt").value=t;openSheet("c-bak")})}catch(x){$("bTxt").value=t;openSheet("c-bak")}});
/* ===== Budget mensili per categoria: S.bud = {categoria: limite mensile} ===== */
function budSpent(c,pref){pref=pref||today.slice(0,7);return S.tx.reduce(function(s,t){return t.type==="out"&&t.cat===c&&t.date.indexOf(pref)===0&&t.date<=today?s+t.amt:s},0)}
function budAvg(c){var s=0;for(var i=1;i<=3;i++)s+=budSpent(c,addM(today.slice(0,7)+"-01",-i).slice(0,7));return s/3}
function budCol(p){return p>1?"var(--out)":p>=.8?"var(--warn)":"var(--pos)"}
function budHome(){var B=S.bud||{},ks=exCats().filter(function(c){return +B[c]>0});
  if(!ks.length)return '<p class="empty">Dai un tetto mensile alle categorie (es. Spesa alimentare 400 €): vedrai qui quanto ti resta.</p>';
  var dim=+monEnd(today).slice(8),day=+today.slice(8),tl=0,ts=0;
  var rows=ks.map(function(c){var L=+B[c],s=budSpent(c),p=s/L;tl+=L;ts+=s;
    return '<div class="chr"><div class="chh"><span class="ent">'+ci(c,"",1)+'<span><b class="nm">'+esc(c)+'</b><small class="sbt">'+eur.format(s)+' di '+eur.format(L)+'</small></span></span><b style="color:'+budCol(p)+';white-space:nowrap">'+(p>1?"+"+eur.format(s-L)+" oltre":"restano "+eur.format(L-s))+'</b></div><div class="chbar"><i style="width:'+Math.min(100,p*100).toFixed(1)+'%;background:'+budCol(p)+'"></i></div></div>'}).join("");
  return rows+'<p class="hint">Totale: '+eur.format(ts)+' di '+eur.format(tl)+' · giorno '+day+' di '+dim+' del mese ('+Math.round(day/dim*100)+'%).</p>'}
function budSheet(){var B=S.bud||{};return '<h2>Budget mensili</h2><p class="hint">Scrivi un limite per le categorie che vuoi tenere d\'occhio. Lascia vuoto per non avere limiti. Il conteggio riparte ogni mese.</p>'+
  exCats().filter(function(c){return !isInv(c)&&c!=="Commissioni e costi"||+B[c]>0}).map(function(c){var a=budAvg(c);
    return '<div class="row"><span class="ent">'+ci(c,"",1)+'<span>'+esc(c)+'<small>'+(a>0?"media ultimi 3 mesi "+eur.format(a):"nessuna spesa negli ultimi 3 mesi")+'</small></span></span><input type="number" min="0" step="1" inputmode="decimal" data-bud="'+esc(c)+'" value="'+(+B[c]>0?B[c]:"")+'" placeholder="'+(a>0?Math.ceil(a/10)*10:"—")+'" style="width:96px"></div>'}).join("")}
var _osB=openSheet;openSheet=function(id){_osB(id);if(id==="c-bud")$("budBody").innerHTML=budSheet()};
document.addEventListener("change",function(e){var t=e.target;if(!t.hasAttribute||!t.hasAttribute("data-bud"))return;S.bud=S.bud||{};var c=t.getAttribute("data-bud"),v=parseFloat(t.value);if(v>0)S.bud[c]=Math.round(v*100)/100;else delete S.bud[c];save();$("hBud").innerHTML=budHome()});
/* avviso dopo una spesa che porta una categoria oltre l'80% o oltre il limite */
var budPend=null;
document.addEventListener("submit",function(e){if(e.target.id!=="fTx"||kind!=="out")return;var c=$("mCat").value,B=S.bud||{},t0=Date.now();if(!(+B[c]>0))return;var before=budSpent(c);budPend=c;
  setTimeout(function(){var cc=budPend;budPend=null;if(!cc)return;var L=+B[cc],s=budSpent(cc);if(s<=before)return;var p=s/L,msg=p>1?"Budget «"+cc+"» superato di "+eur.format(s-L)+" ("+Math.round(p*100)+"%).":p>=.8?"Budget «"+cc+"»: usato l'"+Math.round(p*100)+"%, restano "+eur.format(L-s)+".":"";
    if(!msg)return;var el=$("ptoast"),prev=el&&!el.hidden&&+el.getAttribute("data-at")>=t0?el.innerText.split("\n").filter(Boolean):[];perkToast(prev.concat([msg]))},10)},true);
var _rB=render;render=function(a){_rB(a);$("hBud").innerHTML=budHome()};
/* ===== Aggiornamento prezzi del mese (versione base: a mano, promemoria il primo del mese). i.pxd = data dell'ultimo prezzo ===== */
function pxLast(i){return i.pxd||ops(i).reduce(function(m,o){return o.type!=="div"&&o.date>m?o.date:m},"")}
function pxOld(i){var d=pxLast(i);return i.qty>0&&(!d||d<today.slice(0,8)+"01")}
function pxDue(){return S.inv.filter(pxOld).length}
function pxTot(){return S.inv.reduce(function(s,i){return s+invVal(i)},0)}
function pxSheet(){var L=S.inv.filter(function(i){return i.qty>0}).sort(function(a,b){return(pxOld(b)?1:0)-(pxOld(a)?1:0)});
  return '<h2>Aggiorna i prezzi</h2><p class="hint">Scrivi il prezzo attuale di ogni titolo: valore, guadagni e storico si aggiornano subito. Te lo ricordo il primo di ogni mese.</p>'+
    (L.length?L.map(function(i){return '<div class="row"><span class="ent">'+posIcon(i,1)+'<span>'+esc(i.name)+'<small>'+String(+i.qty.toFixed(6)).replace(".",",")+' quote · '+(pxLast(i)?'aggiornato il '+fmtD(pxLast(i)):'mai aggiornato')+(pxOld(i)?' · da aggiornare':'')+'</small></span></span><input type="number" min="0" step="any" inputmode="decimal" data-pxu="'+i.id+'" value="'+i.px+'" style="width:104px'+(pxOld(i)?';border-color:var(--warn)':'')+'"></div>'}).join("")+
      '<div class="g2 ivt" style="margin-top:12px">'+cell("Valore del portafoglio",'<span id="pxTotV">'+eur.format(pxTot())+'</span>')+cell("Da aggiornare",'<span id="pxDueV">'+pxDue()+'</span>')+'</div>':'<p class="empty">Nessuna posizione aperta.</p>')}
var _osP=openSheet;openSheet=function(id){_osP(id);if(id==="c-px")$("pxBody").innerHTML=pxSheet()};
document.addEventListener("change",function(e){var t=e.target;if(!t.hasAttribute)return;var id=t.getAttribute("data-pxu")||t.getAttribute("data-i");if(!id)return;var i=invById(id);if(!i)return;var v=parseFloat(t.value);if(!(v>0))return;
  i.px=v;i.pxd=today;if(t.hasAttribute("data-pxu")){save();render();var tv=$("pxTotV"),dv=$("pxDueV");if(tv)tv.textContent=eur.format(pxTot());if(dv)dv.textContent=pxDue();t.style.borderColor="";var sm=t.closest(".row").querySelector("small");if(sm)sm.textContent=String(+i.qty.toFixed(6)).replace(".",",")+" quote · aggiornato oggi"}},true);
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-pxopen]"))openSheet("c-px")});
var _rP=render;render=function(a){_rP(a);var n=pxDue();if(!n)return;var h=$("hDue"),em=h.querySelector(".empty");if(em)em.remove();
  h.insertAdjacentHTML("afterbegin",'<div class="row tap" data-pxopen="1"><span class="ent">'+chip("trend","#0B9D4A")+'<span>Aggiorna i prezzi del portafoglio<small>'+n+(n===1?' posizione da aggiornare':' posizioni da aggiornare')+' · '+fmtD(today.slice(0,8)+"01")+'</small></span></span><b style="color:var(--warn)">›</b></div>')};
/* ===== Scheda del titolo dall'ISIN (link verificati: justETF accetta l'ISIN per ETF e azioni) ===== */
function isinUrl(i){if(!isinOk(i.isin))return null;if(i.type==="ETF e fondi")return "https://www.justetf.com/it/etf-profile.html?isin="+i.isin;
  if(i.type==="Azioni"||i.type==="Immobiliare (REIT)")return "https://www.justetf.com/it/stock-profiles/"+i.isin;return null}
var _csI=chartSet;chartSet=function(i){_csI(i);var c=$("posChart"),u=isinUrl(i);if(!c||c.querySelector("[data-isinlink]"))return;var box=c.querySelector(".ivs");if(!box)return;
  if(u)box.insertAdjacentHTML("beforeend",'<a class="tvlink" data-isinlink="1" href="'+esc(u)+'" target="_blank" rel="noopener" style="margin-top:10px;background:var(--chip);color:var(--ink)">Apri la scheda del titolo da ISIN</a><p class="hint">Si apre su justETF con prezzo, grafico e dati del titolo '+esc(i.isin)+'.</p>');
  else if(i.isin&&!isinOk(i.isin))box.insertAdjacentHTML("beforeend",'<p class="hint" data-isinlink="1" style="color:var(--out)">Il codice ISIN «'+esc(i.isin)+'» non sembra valido: sono 12 caratteri, 2 lettere iniziali e una cifra finale.</p>')};
/* ===== Promemoria del backup: S.lastBak = data dell'ultimo backup, S.bakEvery = giorni (7, 30, 0 = mai) ===== */
function bakEvery(){return S.bakEvery===undefined?7:+S.bakEvery}
function bakDays(){return S.lastBak?Math.round((new Date(today+"T00:00")-new Date(S.lastBak+"T00:00"))/864e5):null}
function bakDue(){var n=bakEvery();if(!n||!(S.tx.length||S.inv.length))return false;var d=bakDays();return d===null||d>=n}
function bakInfo(){var d=bakDays();return '<div id="bakInfo" class="ivs" style="margin:10px 0"><b class="nm">'+(d===null?"Non hai ancora salvato un backup":"Ultimo backup: "+(d===0?"oggi":d===1?"ieri":fmtD(S.lastBak)+" ("+d+" giorni fa)"))+'</b>'+
  '<p class="hint" style="margin:4px 0 8px">I dati restano solo su questo telefono: con un backup su iCloud o su File non li perdi se cambi telefono o elimini l\'app.</p>'+
  '<label style="flex-direction:row;align-items:center;gap:8px">Ricordamelo<select data-bakev="1" style="width:auto;padding:6px 10px"><option value="7"'+(bakEvery()===7?" selected":"")+'>ogni settimana</option><option value="30"'+(bakEvery()===30?" selected":"")+'>ogni mese</option><option value="0"'+(bakEvery()===0?" selected":"")+'>mai</option></select></label></div>'}
var _osK=openSheet;openSheet=function(id){_osK(id);if(id!=="c-bak")return;var o=$("bakInfo");if(o)o.outerHTML=bakInfo();else $("c-bak").querySelector(".hint").insertAdjacentHTML("afterend",bakInfo())};
document.addEventListener("click",function(e){var t=e.target;if(t.id==="bFile"||t.id==="bExp"){S.lastBak=today;save();var o=$("bakInfo");if(o)o.outerHTML=bakInfo()}
  if(t.closest&&t.closest("[data-bakopen]"))openSheet("c-bak")});
document.addEventListener("change",function(e){if(e.target.hasAttribute&&e.target.hasAttribute("data-bakev")){S.bakEvery=+e.target.value;save();render();var o=$("bakInfo");if(o)o.outerHTML=bakInfo()}});
var _rK=render;render=function(a){_rK(a);if(!bakDue())return;var h=$("hDue"),em=h.querySelector(".empty");if(em)em.remove();var d=bakDays();
  h.insertAdjacentHTML("afterbegin",'<div class="row tap" data-bakopen="1"><span class="ent">'+chip("shield","#4263EB")+'<span>Salva un backup dei tuoi dati<small>'+(d===null?"non l\'hai mai fatto":"l\'ultimo è di "+d+" giorni fa")+' · tocca per salvarlo su iCloud o File</small></span></span><b style="color:var(--warn)">›</b></div>')};
/* ===== Swipe a sinistra per eliminare un movimento (lista Movimenti e schermata del conto) =====
   Oltre metà riga o scatto veloce: elimina. Oltre 70 px: resta aperto, tocco sul rosso per eliminare. L'eliminazione passa dal pulsante data-d (Annulla, gruppi, investimenti). */
(function(){var st=document.createElement("style");st.textContent="#fin .row[data-row]{touch-action:pan-y}#fin .swr{position:relative;overflow:hidden;background:var(--out)!important;border-radius:12px}#fin .swr::before{content:'Elimina';position:absolute;right:18px;top:50%;transform:translateY(-50%);color:#fff;font:800 14px var(--ff)}#fin .swr.swgo::before{content:'Rilascia per eliminare'}#fin .swc{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;background:var(--surf);position:relative;z-index:1;will-change:transform}";document.head.appendChild(st)})();
var SW=null,swOpen=null,swEat=false,swEatT=null;
function swEatOn(){swEat=true;clearTimeout(swEatT);swEatT=setTimeout(function(){swEat=false},400)}
function swWrap(r){var c=r.querySelector(":scope>.swc");if(c)return c;c=document.createElement("div");c.className="swc";while(r.firstChild)c.appendChild(r.firstChild);r.appendChild(c);r.classList.add("swr");return c}
function swSet(c,x,anim){c.style.transition=anim?"transform .22s cubic-bezier(.2,.8,.2,1)":"none";c.style.transform="translateX("+x+"px)"}
function swClose(r,anim){if(!r)return;var c=r.querySelector(":scope>.swc");if(c){swSet(c,0,anim!==false);setTimeout(function(){if(swOpen===r)return;r.classList.remove("swr","swgo")},230)}if(swOpen===r)swOpen=null}
function swDelete(r){var id=r.getAttribute("data-row"),c=r.querySelector(":scope>.swc"),W=r.offsetWidth;if(c)swSet(c,-W-20,true);swOpen=null;try{if(navigator.vibrate)navigator.vibrate(10)}catch(x){}
  setTimeout(function(){r.style.transition="height .16s ease,opacity .16s ease";r.style.height=r.offsetHeight+"px";r.getBoundingClientRect();r.style.height="0px";r.style.opacity="0";
    setTimeout(function(){var b=document.createElement("button");b.setAttribute("data-d",id);b.setAttribute("data-swdel","1");b.hidden=true;FINROOT.appendChild(b);b.click();b.remove();if($("c-accd").classList.contains("open")&&typeof accDet==="function")accDet()},170)},200)}
/* inizio, movimento: condivisi tra mouse (pointer) e dito (touch nativo, più affidabile su iPhone) */
function swDown(tg,X,Y){var r=tg.closest&&tg.closest(".row[data-row]");
  if(swOpen&&swOpen!==r){swClose(swOpen);}
  if(!r||tg.closest("button,a,input,select,textarea"))return;
  if(swOpen===r&&!tg.closest(".swc")){swEatOn();swDelete(r);return}
  SW={r:r,x0:X,y0:Y,t0:Date.now(),base:swOpen===r?-96:0,dx:0,on:false,c:null}}
function swMove(X,Y){if(!SW)return false;var dx=X-SW.x0,dy=Y-SW.y0;
  if(!SW.on){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){SW=null;return false}if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.2)return false;if(dx>0&&!SW.base){SW=null;return false}SW.on=true;SW.c=swWrap(SW.r)}
  var x=Math.min(0,SW.base+dx),W=SW.r.offsetWidth;if(x<-W*0.5)x=-W*0.5+(x+W*0.5)*0.6;SW.dx=x;swSet(SW.c,x,false);SW.r.classList.toggle("swgo",x<-W*0.45);return true}
document.addEventListener("pointerdown",function(e){if(e.pointerType==="touch"||(e.pointerType==="mouse"&&e.button!==0))return;swDown(e.target,e.clientX,e.clientY)});
document.addEventListener("pointermove",function(e){if(e.pointerType!=="touch")swMove(e.clientX,e.clientY)},{passive:true});
document.addEventListener("touchstart",function(e){if(e.touches.length!==1){SW=null;return}var t=e.touches[0];swDown(e.target,t.clientX,t.clientY)},{passive:true});
document.addEventListener("touchmove",function(e){if(!SW||e.touches.length!==1)return;var t=e.touches[0];if(swMove(t.clientX,t.clientY)&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener("touchend",function(){if(SW)swEnd()});document.addEventListener("touchcancel",function(){if(SW&&SW.on)swClose(SW.r);SW=null});
function swEnd(e){if(!SW)return;var s=SW;SW=null;if(!s.on)return;swEatOn();var W=s.r.offsetWidth,v=(s.dx-s.base)/Math.max(1,Date.now()-s.t0);
  if(s.dx<-W*0.45||(v<-0.9&&s.dx<-50))swDelete(s.r);else if(s.dx<-70){swSet(s.c,-96,true);s.r.classList.remove("swgo");swOpen=s.r}else swClose(s.r)}
document.addEventListener("pointerup",function(e){if(e.pointerType!=="touch")swEnd()});document.addEventListener("pointercancel",function(e){if(e.pointerType==="touch")return;if(SW&&SW.on)swClose(SW.r);SW=null});
/* dopo uno swipe il tocco non apre la modifica; con una riga aperta, un tocco sul contenuto la richiude */
document.addEventListener("click",function(e){if(e.target.hasAttribute&&e.target.hasAttribute("data-swdel"))return;if(swEat){swEat=false;e.preventDefault();e.stopPropagation();return}var r=e.target.closest&&e.target.closest(".row[data-row]");if(r&&swOpen===r){e.preventDefault();e.stopPropagation();swClose(r)}},true);
/* ===== Spese previste e accantonamenti: S.plan[] = {id,name,amt,due,cat,rep,to,from,vs}
   accantonato = vs (segnato senza movimenti) + giroconti con pid dalla data "from" del ciclo */
var plEdit=null,plPend=null;
function plans(){return S.plan=S.plan||[]}
function plById(id){return plans().filter(function(p){return p.id===id})[0]}
function plSaved(p){return r2((+p.vs||0)+S.tx.reduce(function(s,t){return t.pid===p.id&&!t.pdone?s+t.amt:s},0))}
function plMonths(p){var a=new Date(today+"T00:00"),b=new Date(p.due+"T00:00"),m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth()+(b.getDate()>=a.getDate()?1:0);return Math.max(1,m)}
function plNeed(p){var left=r2(p.amt-plSaved(p));return left>0?r2(left/plMonths(p)):0}
function plRow(p){var sv=plSaved(p),pc=p.amt?Math.min(1,sv/p.amt):0,left=r2(p.amt-sv),late=p.due<today,ok=left<=0;
  return '<div class="chr tap" data-plopen="'+p.id+'"><div class="chh"><span class="ent">'+ci(p.cat||"Svago","",1)+'<span><b class="nm">'+esc(p.name)+'</b><small class="sbt">'+(late?"scaduta il ":"entro il ")+fmtD(p.due)+(p.rep?" · ogni anno":"")+' · '+eur.format(sv)+' di '+eur.format(p.amt)+'</small></span></span>'+
    '<b style="white-space:nowrap;color:'+(ok?"var(--pos)":late?"var(--out)":"var(--ink)")+'">'+(ok?"pronta ✓":eur.format(plNeed(p))+"/mese")+'</b></div><div class="chbar"><i style="width:'+(pc*100).toFixed(1)+'%;background:'+(ok?"var(--pos)":"var(--brand)")+'"></i></div></div>'}
function plHome(){var L=plans().slice().sort(function(a,b){return a.due.localeCompare(b.due)});if(!L.length)return '<p class="empty">Prevedi una spesa futura (assicurazione, regali, vacanze): WHOLE ti dice quanto mettere da parte ogni mese.</p>';
  var tot=L.reduce(function(s,p){return s+plNeed(p)},0);return L.map(plRow).join("")+'<p class="hint">Da mettere da parte questo mese: <b>'+eur.format(tot)+'</b> in totale.</p>'}
function plToOpts(sel){return '<option value="">Solo promemoria (nessun movimento)</option>'+myAccs().map(function(a){return '<option value="'+a.id+'"'+(a.id===sel?" selected":"")+'>'+esc(a.name)+'</option>'}).join("")}
function plHint(){var a=parseFloat($("plA").value)||0,d=$("plD").value;if(!(a>0)||!d){$("plH").textContent="";return}var p={amt:a,due:d,vs:0,id:plEdit||"_"};if(plEdit){var o=plById(plEdit);p.vs=o.vs;p.from=o.from}
  $("plH").textContent=d<today?"⚠︎ La data è già passata.":"Ti servono "+eur.format(plNeed(p))+" al mese per "+plMonths(p)+(plMonths(p)===1?" mese":" mesi")+"."}
function openPlan(id){var p=id?plById(id):null;plEdit=p?p.id:null;$("plT").textContent=p?p.name:"Nuova spesa prevista";$("plSub").textContent=p?"Salva modifiche":"Aggiungi";
  $("plN").value=p?p.name:"";$("plA").value=p?p.amt:"";$("plD").value=p?p.due:addM(today,6);$("plR").checked=p?!!p.rep:false;
  $("plC").innerHTML=exCats().map(function(c){return '<option>'+esc(c)+'</option>'}).join("");$("plC").value=p&&p.cat?p.cat:(exCats()[0]||"");
  var sv=S.acc.filter(function(a){return atype(a)==="risparmi"&&!a.closed})[0];$("plTo").innerHTML=plToOpts(p?p.to:(sv?sv.id:""));
  $("plMore").hidden=!p;if(p){$("plSA").value=plNeed(p)||"";$("plSF").innerHTML=accOptsG(S.lastAcc&&S.lastAcc!==p.to?S.lastAcc:(myAccs().filter(function(a){return a.id!==p.to})[0]||{}).id);$("wPlSF").hidden=!p.to;
    var H=S.tx.filter(function(t){return t.pid===p.id&&!t.pdone}).sort(function(a,b){return b.date.localeCompare(a.date)});
    $("plHist").innerHTML='<div class="lbl" style="margin-bottom:4px">Accantonato finora: <b>'+eur.format(plSaved(p))+'</b> di '+eur.format(p.amt)+'</div>'+H.map(function(t){return '<div class="row"><span>'+fmtD(t.date)+'<small>'+esc(accName(t.acc))+' → '+esc(accName(t.to))+'</small></span><b>'+eur.format(t.amt)+'</b></div>'}).join("")+(+p.vs>0?'<div class="row"><span>Segnato senza movimenti</span><b>'+eur.format(p.vs)+'</b></div>':'')}
  openSheet("c-plan");plHint()}
document.addEventListener("click",function(e){var t=e.target,r=t.closest&&t.closest("[data-plopen]");if(r){openPlan(r.getAttribute("data-plopen"));return}
  var p=plEdit&&plById(plEdit);if(!p)return;
  if(t.id==="plAccB"){var a=Math.round((parseFloat($("plSA").value)||0)*100)/100;if(!(a>0)){$("plSA").focus();return}
    if(p.to&&accById(p.to)){var f=$("plSF").value;if(!accById(f)||f===p.to)return;S.tx.push({id:uid(),date:today,type:"tr",amt:a,acc:f,to:p.to,cat:"Accantonamento",note:"Accantonamento · "+p.name,pid:p.id});S.lastAcc=f}else p.vs=r2((+p.vs||0)+a);
    save();render();openPlan(p.id);perkToast(["Accantonati "+eur.format(a)+" per «"+p.name+"»."+(plSaved(p)>=p.amt?" Obiettivo raggiunto ✓":"")]);return}
  if(t.id==="plPay"){plPend=p.id;closeSheet();if(kind!=="out")document.querySelector('#c-tx .seg [data-k="out"]').click();openSheet("c-tx");
    $("mAmt").value=p.amt;$("mNote").value=p.name;if(exCats().indexOf(p.cat)>=0)$("mCat").value=p.cat;if(p.to&&accById(p.to)){$("mAcc").value=p.to;$("mMore").open=true}buildCatGrid();sumUpd();calcRender();
    $("mFee").textContent="Spesa prevista «"+p.name+"»: dopo averla registrata "+(p.rep?"ripartirà per il prossimo anno.":"verrà tolta dalle spese previste.");return}
  if(t.id==="plDel"){snap();S.plan=plans().filter(function(x){return x!==p});plEdit=null;closeSheet();save();render()}});
document.addEventListener("input",function(e){if(e.target.id==="plA")plHint()});document.addEventListener("change",function(e){if(e.target.id==="plD")plHint()});
$("fPlan").onsubmit=function(e){e.preventDefault();var n=$("plN").value.trim(),a=Math.round((parseFloat($("plA").value)||0)*100)/100,d=$("plD").value;if(!n||!(a>0)||!d){subFlag=false;return}
  var p=plEdit?plById(plEdit):null;if(!p){p={id:uid(),from:today,vs:0};plans().push(p)}p.name=n;p.amt=a;p.due=d;p.cat=$("plC").value;p.rep=$("plR").checked;p.to=$("plTo").value||"";save();render();openPlan(p.id)};
/* dopo aver registrato la spesa: si ripete l'anno dopo oppure esce dalle spese previste */
document.addEventListener("submit",function(e){if(e.target.id!=="fTx"||!plPend)return;var id=plPend;plPend=null;var n0=S.tx.length;
  setTimeout(function(){var p=plById(id);if(!p||S.tx.length===n0)return;if(p.rep){S.tx.forEach(function(t){if(t.pid===p.id)t.pdone=1});p.due=addM(p.due,12);p.from=today;p.vs=0}else S.plan=plans().filter(function(x){return x!==p});save();render();
    perkToast([p.rep?"«"+p.name+"» registrata: la prossima è entro il "+fmtD(p.due)+".":"«"+p.name+"» registrata e tolta dalle spese previste."])},20)},true);
document.addEventListener("click",function(e){if(e.target.id==="shClose")plPend=null},true);
var _rPl=render;render=function(a){_rPl(a);$("hPlan").innerHTML=plHome();var lim=addM(today,1),L=plans().filter(function(p){return p.due<=lim});if(!L.length)return;var h=$("hDue"),em=h.querySelector(".empty");if(em)em.remove();
  h.insertAdjacentHTML("beforeend",L.map(function(p){var sv=plSaved(p);return '<div class="row tap" data-plopen="'+p.id+'"><span class="ent">'+ci(p.cat||"Svago")+'<span>Spesa prevista: '+esc(p.name)+'<small>'+fmtD(p.due)+' · accantonati '+eur.format(sv)+' di '+eur.format(p.amt)+'</small></span></span><b class="out">−'+eur.format(p.amt)+'</b></div>'}).join(""))};
var _rG=render;render=function(a){_rG(a);$("lGrp").innerHTML=grpList();refreshGrp()};
/* render: salva il punto di oggi nello storico (non prima della prima sincronizzazione) e aggiorna le challenge */
/* ===== Occhio: nasconde tutti gli importi (preferenza del dispositivo, non sincronizzata) ===== */
var PRIV=false;try{PRIV=localStorage.getItem("kibby-priv")==="1"}catch(x){}
var _eurF=eur.format.bind(eur);eur={format:function(v){return PRIV?"•••• €":_eurF(v)}};
function privIco(){return PRIV?'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-3 3.4M6.6 6.6C4.2 8.2 3 12 3 12s4 6 9 6a9 9 0 0 0 4.4-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="3"/></svg>'}
(function(){var b=document.querySelector('[data-open="c-bak"]');if(!b)return;b.insertAdjacentHTML("beforebegin",'<button type="button" id="privB" style="padding:8px 10px;margin-right:6px" aria-pressed="'+PRIV+'" aria-label="Nascondi gli importi">'+privIco()+'</button>')})();
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#privB");if(!b)return;PRIV=!PRIV;try{localStorage.setItem("kibby-priv",PRIV?"1":"0")}catch(x){}b.innerHTML=privIco();b.setAttribute("aria-pressed",PRIV);b.setAttribute("aria-label",PRIV?"Mostra gli importi":"Nascondi gli importi");render();
  ["c-grp","c-stat","c-px","c-bud"].forEach(function(id){if($(id).classList.contains("open"))openSheet(id)})});
/* ===== Coriandoli: challenge vinta o accantonamento completato ===== */
function confetti(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var c=document.createElement("canvas"),W=innerWidth,H=innerHeight,d=window.devicePixelRatio||1;c.width=W*d;c.height=H*d;
  c.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:90";FINROOT.appendChild(c);var x=c.getContext("2d");x.scale(d,d);
  var col=["#D98A10","#E3971A","#0B9D4A","#E8590C","#1C7ED6","#D6409F"],P=[];for(var i=0;i<140;i++)P.push({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*11,vy:-Math.random()*12-4,r:Math.random()*Math.PI,vr:(Math.random()-.5)*.3,w:6+Math.random()*6,h:8+Math.random()*8,c:col[i%col.length]});
  var t0=performance.now();(function f(t){var k=(t-t0)/1800;x.clearRect(0,0,W,H);P.forEach(function(p){p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.globalAlpha=Math.max(0,1-k*k);x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*2)));x.restore()});
    if(k<1)requestAnimationFrame(f);else c.remove()})(t0);try{if(navigator.vibrate)navigator.vibrate([20,40,20])}catch(e){}}
function chWonNow(){var any=null;(S.ch||[]).forEach(function(c){if(c.won)return;var v=chProg(c),cat=c.k==="cat",ok=cat?(c.end<today&&v<=c.amt):v>=c.amt;if(ok){c.won=today;any=c}});return any}
var _rCf=render;render=function(a){_rCf(a);if(!S.cfInit){if(S.ch&&S.ch.length){chWonNow()}S.cfInit=1;return}var w=chWonNow();if(w){save();setTimeout(function(){confetti();perkToast(["🏆 Challenge vinta: complimenti!"])},150)}};
document.addEventListener("click",function(e){if(e.target.id!=="plAccB")return;var p=plEdit&&plById(plEdit);if(!p)return;var before=plSaved(p)>=p.amt;setTimeout(function(){var q=plById(p.id);if(q&&!before&&plSaved(q)>=q.amt)confetti()},60)},true);
/* ===== Saldo previsto: liquidità di oggi + ricorrenze, movimenti futuri e spese previste nei prossimi 30/60/90 giorni ===== */
var fcDays=30;
function own(id){var a=accById(id);return a&&atype(a)!=="persona"&&!a.closed}
function fcEvents(days){var end=new Date(today+"T00:00");end.setDate(end.getDate()+days);end=iso(end);var E=[];
  S.rec.forEach(function(r){if(!own(r.acc))return;var n=r.n||0,d,g=0;while((d=recDate(r,n))<=end&&g++<500){if(d>today){var v=r.kind==="interessi"?r.amt*(1-(r.tax==null?26:r.tax)/100):r.amt;E.push({d:d,v:r.dir==="in"?v:-v,l:r.name})}n++}});
  S.tx.forEach(function(t){if(t.date<=today||t.date>end)return;if(t.type==="in"&&own(t.acc))E.push({d:t.date,v:t.amt,l:t.note||t.cat});else if(t.type==="out"&&own(t.acc))E.push({d:t.date,v:-t.amt,l:t.note||t.cat});
    else if(t.type==="tr"){var a=own(t.acc),b=own(t.to);if(a&&!b)E.push({d:t.date,v:-t.amt,l:t.note||"Giroconto"});else if(b&&!a)E.push({d:t.date,v:t.amt,l:t.note||"Giroconto"})}});
  (S.plan||[]).forEach(function(p){if(p.due>today&&p.due<=end)E.push({d:p.due,v:-p.amt,l:"Spesa prevista: "+p.name})});
  return E.sort(function(a,b){return a.d.localeCompare(b.d)})}
function fcHtml(){var start=S.acc.filter(function(a){return own(a.id)&&liqOk(a)}).reduce(function(s,a){return s+liqBal(a)},0),E=fcEvents(fcDays),pts=[[today,start]],cur=start,mn=start,mnd=today;
  E.forEach(function(e){cur+=e.v;pts.push([e.d,cur]);if(cur<mn){mn=cur;mnd=e.d}});var endv=cur,W=320,H=110,P=6,t0=+new Date(today+"T00:00"),t1=t0+fcDays*864e5,vs=pts.map(function(p){return p[1]}).concat([0]),lo=Math.min.apply(null,vs),hi=Math.max.apply(null,vs);if(hi-lo<1){hi+=1;lo-=1}
  function X(d){return P+(new Date(d+"T00:00")-t0)/(t1-t0)*(W-2*P)}function Y(v){return P+(1-(v-lo)/(hi-lo))*(H-2*P)}
  var path="M"+X(today).toFixed(1)+" "+Y(start).toFixed(1);pts.slice(1).forEach(function(p,i){path+="H"+X(p[0]).toFixed(1)+"V"+Y(p[1]).toFixed(1)});path+="H"+(W-P);
  var neg=mn<0,seg='<div class="hseg">'+[30,60,90].map(function(n){return '<button type="button" data-fcd="'+n+'" aria-pressed="'+(fcDays===n)+'">'+n+' giorni</button>'}).join("")+'</div>';
  return seg+'<p style="margin:2px 0 4px"><b class="bl'+(endv<0?' out':'')+'">'+eur.format(endv)+'</b> <small class="sbt" style="display:inline">tra '+fcDays+' giorni · oggi '+eur.format(start)+'</small></p>'+
    '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" style="width:100%;height:110px;display:block" role="img" aria-label="Andamento previsto della liquidità">'+(lo<0?'<line x1="0" x2="'+W+'" y1="'+Y(0).toFixed(1)+'" y2="'+Y(0).toFixed(1)+'" stroke="var(--out)" stroke-dasharray="3 3" stroke-width="1" vector-effect="non-scaling-stroke"/>':'')+'<path d="'+path+'" fill="none" stroke="'+(neg?"var(--out)":"var(--brand)")+'" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>'+
    (neg?'<p class="hint" style="color:var(--out)">⚠︎ Il '+fmtD(mnd)+' potresti andare in rosso di '+eur.format(-mn)+'.</p>':'<p class="hint">Punto più basso: '+eur.format(mn)+(mnd!==today?' il '+fmtD(mnd):' oggi')+'.</p>')+
    (E.length?E.slice(0,5).map(function(e){return '<div class="row" style="padding:6px 0"><span>'+esc(e.l)+'<small>'+fmtD(e.d)+'</small></span><b class="'+(e.v<0?"out":"inc")+'">'+(e.v<0?"−":"+")+eur.format(Math.abs(e.v))+'</b></div>'}).join("")+(E.length>5?'<p class="hint">e altri '+(E.length-5)+' movimenti previsti.</p>':''):'<p class="empty">Nessuna entrata o uscita prevista: aggiungi stipendio, abbonamenti e spese previste per vedere il futuro.</p>')}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-fcd]");if(!b)return;fcDays=+b.getAttribute("data-fcd");$("hFc").innerHTML=fcHtml()});
/* ===== Riepilogo abbonamenti: regole ricorrenti + abbonamenti rilevati dai movimenti senza regola ===== */
var PERY={w:52,m:12,q:4,a:1};
function subsData(){var L=S.rec.filter(function(r){return r.dir==="out"&&(r.kind==="abbonamento"||r.cat==="Abbonamenti")}).map(function(r){var y=r.amt*(PERY[r.freq]||12);return{n:r.name,ic:ri(r),y:y,m:y/12,f:FREQ[r.freq],next:recDate(r,r.n||0),rule:1}}),seen={};
  L.forEach(function(x){seen[nz(x.n)]=1});var from=addM(today,-12),G={};
  S.tx.forEach(function(t){if(t.type!=="out"||t.cat!=="Abbonamenti"||t.rid||t.date<from||t.date>today)return;var k=nz(t.sub||t.note||"Abbonamento");if(seen[k])return;var g=G[k]=G[k]||{n:t.sub||t.note||"Abbonamento",t:0,c:0,last:"",tx:t,ds:[]};g.t+=t.amt;g.c++;g.ds.push(t.date);if(t.date>g.last)g.last=t.date});
  Object.keys(G).forEach(function(k){var g=G[k],ds=g.ds.sort(),avg=g.t/g.c,y=g.c>1?avg*365/Math.max(7,(new Date(ds[ds.length-1]+"T00:00")-new Date(ds[0]+"T00:00"))/864e5/(g.c-1)):avg;L.push({n:g.n,ic:ti(g.tx),y:y,m:y/12,f:g.c+(g.c===1?" pagamento":" pagamenti")+" in 12 mesi",next:"",rule:0,last:g.last})});return L.sort(function(a,b){return b.y-a.y})}
function subsHtml(){var L=subsData(),ty=L.reduce(function(s,x){return s+x.y},0);
  return '<h2>Abbonamenti</h2>'+(L.length?'<div class="g2 ivt">'+cell("Al mese",eur.format(ty/12),"out")+cell("All'anno",eur.format(ty),"out")+cell("In 5 anni",eur.format(ty*5))+cell("Abbonamenti",String(L.length))+'</div>'+
    L.map(function(x){return '<div class="row"><span class="ent">'+x.ic+'<span>'+esc(x.n)+'<small>'+esc(x.f)+(x.next?' · prossimo '+fmtD(x.next):x.last?' · ultimo '+fmtD(x.last):'')+(x.rule?'':' · senza regola')+'</small></span></span><span style="text-align:right"><b class="out">'+eur.format(x.m)+'</b><small class="sbt">al mese · '+eur.format(x.y)+'/anno</small></span></div>'}).join("")+
    '<p class="hint">Contano le regole ricorrenti di tipo abbonamento e i movimenti in categoria Abbonamenti degli ultimi 12 mesi. Trasforma quelli «senza regola» in ricorrenze per vederne i rinnovi.</p>':'<p class="empty">Nessun abbonamento: aggiungili come ricorrenze (Netflix, Spotify…) o registra le spese nella categoria Abbonamenti.</p>')}
var _osSb=openSheet;openSheet=function(id){_osSb(id);if(id==="c-subs")$("subsBody").innerHTML=subsHtml()};
var _rFc=render;render=function(a){_rFc(a);$("hFc").innerHTML=fcHtml()};
/* ===== Etichette: t.tags[] e #parole nella nota; report per etichetta ===== */
function tagsParse(s){return String(s||"").split(/[,#\s]+/).map(function(x){return x.trim().toLowerCase().replace(/[^\p{L}\p{N}_-]/gu,"")}).filter(Boolean).filter(function(x,i,a){return a.indexOf(x)===i}).slice(0,6)}
function txTags(t){var L=(t.tags||[]).slice(),m=String(t.note||"").match(/#[\p{L}\p{N}_-]+/gu)||[];m.forEach(function(x){x=x.slice(1).toLowerCase();if(L.indexOf(x)<0)L.push(x)});return L}
function tagStats(){var M={};S.tx.forEach(function(t){txTags(t).forEach(function(k){var g=M[k]=M[k]||{k:k,o:0,i:0,n:0,last:""};g.n++;if(t.type==="out")g.o+=t.amt;else if(t.type==="in")g.i+=t.amt;if(t.date>g.last)g.last=t.date})});return Object.keys(M).map(function(k){return M[k]}).sort(function(a,b){return b.last.localeCompare(a.last)})}
function tagsHtml(){var L=tagStats();return '<h2>Etichette</h2><p class="hint">Raggruppa movimenti di categorie diverse, per esempio tutte le spese di una vacanza. Le aggiungi in «Più opzioni» del movimento, oppure scrivendo #parola nella nota.</p>'+
  (L.length?L.map(function(g){return '<div class="row tap" data-tagf="'+esc(g.k)+'"><span class="ent">'+chip("tag",hue(g.k),1)+'<span>#'+esc(g.k)+'<small>'+g.n+(g.n===1?" movimento":" movimenti")+' · ultimo '+fmtD(g.last)+(g.i?' · entrate '+eur.format(g.i):'')+'</small></span></span><b class="out">'+eur.format(g.o)+'</b></div>'}).join(""):'<p class="empty">Ancora nessuna etichetta.</p>')}
var _osT=openSheet;openSheet=function(id){_osT(id);if(id==="c-tags")$("tagsBody").innerHTML=tagsHtml();if(id==="c-tx"&&!$("mAmt").value)fxReset()};
document.addEventListener("click",function(e){var r=e.target.closest&&e.target.closest("[data-tagf]");if(r){var k=r.getAttribute("data-tagf");closeSheet();tab="tx";$("fM").value="";$("fQ").value="#"+k;render();finTop();return}
  if(e.target.closest&&e.target.closest("[data-et]"))setTimeout(function(){var t=S.tx.filter(function(x){return x.id===editTx})[0];if(t&&$("eTags"))$("eTags").value=(t.tags||[]).join(", ")},0)});
/* ===== Spese in valuta estera: importo in valuta e cambio, WHOLE registra l'equivalente in euro (t.fx) ===== */
var FXD={USD:1.08,GBP:0.85,CHF:0.95,JPY:160,CNY:7.8,AUD:1.65,CAD:1.48,SEK:11.4,NOK:11.6,DKK:7.46,PLN:4.3,CZK:25,HUF:395,TRY:35,AED:3.97,THB:38,MXN:19,BRL:5.9};
$("fxCur").innerHTML=Object.keys(FXD).map(function(c){return '<option>'+c+'</option>'}).join("");
function fxRate(c){return (S.fx&&+S.fx[c])||FXD[c]||1}
function fxReset(){$("mFx").checked=false;$("fxBox").hidden=true;$("mAmt").readOnly=false;$("fxAmt").value="";$("mTags").value=""}
function fxUpd(){var on=$("mFx").checked;$("fxBox").hidden=!on;$("mAmt").readOnly=on;if(!on){$("fxHint").textContent="";return}var c=$("fxCur").value,a=parseFloat($("fxAmt").value)||0,r=parseFloat($("fxRate").value)||0;
  $("fxRateL").textContent="Cambio: quanti "+c+" per 1 €";if(a>0&&r>0){$("mAmt").value=(Math.round(a/r*100)/100).toFixed(2);$("mAmt").dispatchEvent(new Event("input",{bubbles:true}))}
  $("fxHint").textContent=a>0&&r>0?a.toFixed(2).replace(".",",")+" "+c+" = "+eur.format(a/r)+". Cambio "+(S.fx&&S.fx[c]?"che hai usato l'ultima volta":"indicativo")+": controlla quello applicato dalla tua banca.":"Scrivi l'importo in "+c+" e il cambio."}
document.addEventListener("change",function(e){var id=e.target.id;if(id==="mFx"){if(e.target.checked){$("fxRate").value=fxRate($("fxCur").value);if(!$("fxAmt").value&&parseFloat($("mAmt").value)>0)$("fxAmt").value=""}fxUpd()}else if(id==="fxCur"){$("fxRate").value=fxRate(e.target.value);fxUpd()}});
document.addEventListener("input",function(e){if(e.target.id==="fxAmt"||e.target.id==="fxRate")fxUpd()});
/* al salvataggio: etichette su tutti i movimenti nuovi, valuta sul movimento principale */
document.addEventListener("submit",function(e){if(e.target.id==="fTx"){var tg=tagsParse($("mTags").value),on=$("mFx").checked,fx=on?{c:$("fxCur").value,a:Math.round((parseFloat($("fxAmt").value)||0)*100)/100,r:parseFloat($("fxRate").value)||0}:null,n0=S.tx.length;
    if(fx&&!(fx.a>0&&fx.r>0))fx=null;setTimeout(function(){var nw=S.tx.slice(n0).filter(function(t){return !t.auto&&!t.gx});if(!nw.length)return;if(tg.length)nw.forEach(function(t){t.tags=tg});
      if(fx){var m=nw.filter(function(t){return t.type!=="tr"})[0]||nw[0];m.fx=fx;S.fx=S.fx||{};S.fx[fx.c]=fx.r}fxReset();save();render()},0)}
  if(e.target.id==="fEdit"){var id=editTx,tg2=tagsParse($("eTags").value);setTimeout(function(){var t=S.tx.filter(function(x){return x.id===id})[0];if(!t)return;if(tg2.length)t.tags=tg2;else delete t.tags;save();render()},0)}},true);
var _rTg=render;render=function(a){_rTg(a);$("tagList").innerHTML=tagStats().map(function(g){return '<option value="'+esc(g.k)+'">'}).join("")};
/* ===== Foto dello scontrino: compressa e salvata in IndexedDB sul dispositivo (chiave = id movimento); t.ph = 1 ===== */
var phDbP=null,phPend=null;
function phDB(){if(!phDbP)phDbP=new Promise(function(res,rej){try{var q=indexedDB.open("kibby-foto",1);q.onupgradeneeded=function(){q.result.createObjectStore("p")};q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}}catch(e){rej(e)}});return phDbP}
function phOp(mode,fn){return phDB().then(function(db){return new Promise(function(res,rej){var tx=db.transaction("p",mode),st=tx.objectStore("p"),r=fn(st);tx.oncomplete=function(){res(r&&r.result)};tx.onerror=function(){rej(tx.error)}})})}
function phPut(id,d){return phOp("readwrite",function(s){return s.put(d,id)})}
function phGet(id){return phOp("readonly",function(s){return s.get(id)})}
function phDel(id){return phOp("readwrite",function(s){return s.delete(id)})}
function phShrink(f,cb){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,1200/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);cb(c.toDataURL("image/jpeg",0.7))};im.onerror=function(){cb(null)};im.src=fr.result};fr.readAsDataURL(f)}
function phThumb(d,del){return d?'<div style="display:flex;gap:10px;align-items:center;margin-top:6px"><img src="'+d+'" alt="Scontrino" data-phview="1" style="width:64px;height:64px;object-fit:cover;border-radius:12px;border:1px solid var(--line);cursor:pointer"><span class="hint" style="margin:0;flex:1">Tocca per vedere la foto</span><button type="button" class="x" '+del+' aria-label="Rimuovi la foto">✕</button></div>':''}
function phView(src){var o=document.createElement("div");o.style.cssText="position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center;padding:20px";o.innerHTML='<img src="'+src+'" alt="Scontrino" style="max-width:100%;max-height:100%;border-radius:8px">';o.onclick=function(){o.remove()};FINROOT.appendChild(o)}
document.addEventListener("click",function(e){var t=e.target;if(t.hasAttribute&&t.hasAttribute("data-phview")){phView(t.src);return}
  if(t.closest&&t.closest("[data-phx]")){phPend=null;$("mPh").value="";$("mPhPv").innerHTML="";return}
  if(t.closest&&t.closest("[data-phex]")){var id=editTx,tx=S.tx.filter(function(x){return x.id===id})[0];if(!tx)return;phDel(id).catch(function(){});delete tx.ph;save();render();$("ePhV").innerHTML="";return}
  if(t.closest&&t.closest("[data-et]"))setTimeout(function(){var tx=S.tx.filter(function(x){return x.id===editTx})[0];$("ePhV").innerHTML="";$("ePhF").value="";if(tx&&tx.ph)phGet(tx.id).then(function(d){if(d&&editTx===tx.id)$("ePhV").innerHTML=phThumb(d,"data-phex=\"1\"")}).catch(function(){})},0)});
document.addEventListener("change",function(e){var t=e.target;if(t.id==="mPh"){var f=t.files&&t.files[0];if(!f)return;$("mPhPv").innerHTML='<p class="hint">Preparo la foto…</p>';phShrink(f,function(d){phPend=d;$("mPhPv").innerHTML=d?phThumb(d,"data-phx=\"1\""):'<p class="hint" style="color:var(--out)">Foto non leggibile.</p>'});return}
  if(t.id==="ePhF"){var g=t.files&&t.files[0],id=editTx;if(!g||!id)return;phShrink(g,function(d){if(!d)return;phPut(id,d).then(function(){var tx=S.tx.filter(function(x){return x.id===id})[0];if(tx){tx.ph=1;save();render()}$("ePhV").innerHTML=phThumb(d,"data-phex=\"1\"")}).catch(function(){$("ePhV").innerHTML='<p class="hint" style="color:var(--out)">Non riesco a salvare la foto su questo dispositivo.</p>'})})}});
document.addEventListener("submit",function(e){if(e.target.id!=="fTx"||!phPend)return;var d=phPend,n0=S.tx.length;setTimeout(function(){var t=S.tx.slice(n0).filter(function(x){return !x.auto&&!x.gx})[0];if(!t)return;phPend=null;$("mPh").value="";$("mPhPv").innerHTML="";
  phPut(t.id,d).then(function(){t.ph=1;save();render()}).catch(function(){perkToast(["Non riesco a salvare la foto su questo dispositivo."])})},0)},true);
/* pulizia: elimina le foto dei movimenti che non esistono più */
setTimeout(function(){phOp("readonly",function(s){return s.getAllKeys()}).then(function(keys){var ids={};S.tx.forEach(function(t){ids[t.id]=1});(keys||[]).forEach(function(k){if(!ids[k])phDel(k)})}).catch(function(){})},4000);
/* ===== Visibilità dei conti (a.vis: "fam" = tutta la famiglia, predefinito; "own" = solo intestatario e cointestatari)
   Oggi è un'impostazione salvata; con la sincronizzazione tra account il server mostrerà il conto solo a chi può vederlo. ===== */
function visOf(a){return a.vis==="own"?"own":"fam"}
function visWho(a){var L=[a.own].concat(a.co||[]).filter(Boolean);return L.length?L.join(" e "):"nessun intestatario"}
var _asV=accSub;accSub=function(a){var s=_asV(a);return visOf(a)==="own"?"🔒 "+s:s};
var _acV=accCard;accCard=function(a){var h=_acV(a);if(atype(a)==="persona")return h;var v=visOf(a),M=mem().length>1;
  var sec='<details class="sec"><summary>Visibilità in famiglia</summary><div class="g2"><label class="full">Chi può vedere questo conto<select data-vis="'+a.id+'"><option value="fam"'+(v==="fam"?" selected":"")+'>Tutta la famiglia</option><option value="own"'+(v==="own"?" selected":"")+'>Solo '+esc(visWho(a))+'</option></select></label>'+
    '<p class="hint full">'+(M?'':'Aggiungi i familiari da Movimenti → Famiglia e scegli l\'intestatario in «Generale». ')+'Quando attiveremo gli account di famiglia, ognuno vedrà solo i conti permessi. Già ora i conti privati sono segnati con 🔒.</p></div></details>';
  return h.replace('<div class="acts">',sec+'<div class="acts">')};
document.addEventListener("change",function(e){var t=e.target;if(!t.hasAttribute||!t.hasAttribute("data-vis"))return;var a=accById(t.getAttribute("data-vis"));if(!a)return;if(t.value==="own")a.vis="own";else delete a.vis;save();render()});
/* ===== Bonifici tra familiari: nel giroconto i conti sono raggruppati per intestatario; se cambia la persona è un bonifico in famiglia ===== */
function accOwner(a){return a.own||"Comune"}
function grpOpts(list,sel){var G={},order=[];list.forEach(function(a){var k=accOwner(a);if(!G[k]){G[k]=[];order.push(k)}G[k].push(a)});
  if(order.length<2)return list.map(function(a){return '<option value="'+a.id+'"'+(a.id===sel?" selected":"")+'>'+esc(a.name)+'</option>'}).join("");
  return order.map(function(k){return '<optgroup label="'+esc(k==="Comune"?"Conti comuni":"Conti di "+k)+'">'+G[k].map(function(a){return '<option value="'+a.id+'"'+(a.id===sel?" selected":"")+'>'+esc(a.name)+'</option>'}).join("")+'</optgroup>'}).join("")}
function famTr(){var a=accById($("mAcc").value),b=accById($("mTo").value);if(kind!=="tr"||!a||!b||a.id===b.id||atype(a)==="persona"||atype(b)==="persona")return null;var x=accOwner(a),y=accOwner(b);return x!==y?{from:x,to:y}:null}
function trHintUpd(){var h=$("trHint");if(!h){$("wTo").insertAdjacentHTML("afterend",'<p class="hint full" id="trHint"></p>');h=$("trHint")}var f=famTr();h.hidden=!f;
  h.textContent=f?"Bonifico in famiglia: da "+(f.from==="Comune"?"conto comune":f.from)+" a "+(f.to==="Comune"?"conto comune":f.to)+". Non conta tra entrate e uscite della famiglia.":""}
function trSelUpd(){if(mem().length<2)return;["mAcc","mTo"].forEach(function(id){var s=$(id),v=s.value,L=S.acc.filter(function(a){return(atype(a)!=="persona"||a.id===settleP)&&!a.closed});s.innerHTML=grpOpts(L,v);if(v&&accById(v))s.value=v})}
document.addEventListener("change",function(e){if(e.target.id==="mAcc"||e.target.id==="mTo")trHintUpd()});
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#c-tx .seg [data-k]"))setTimeout(trHintUpd,0)});
var _osF=openSheet;openSheet=function(id){_osF(id);if(id==="c-tx"){trSelUpd();trHintUpd()}};
document.addEventListener("submit",function(e){if(e.target.id!=="fTx")return;var f=famTr();if(!f)return;var n0=S.tx.length,note=$("mNote").value.trim();
  setTimeout(function(){var t=S.tx.slice(n0).filter(function(x){return x.type==="tr"&&!x.auto})[0];if(!t)return;t.cat="Bonifico in famiglia";t.who=f.from==="Comune"?mem()[0]:f.from;if(!note)t.note="Bonifico "+(f.from==="Comune"?"conto comune":f.from)+" → "+(f.to==="Comune"?"conto comune":f.to);save();render()},0)},true);
var _rFm=render;render=function(a){_rFm(a);trSelUpd()};
/* ===== Sicurezza: backup cifrato (PBKDF2-SHA256 + AES-GCM 256, Web Crypto) e blocco con PIN ===== */
var CRY=!!(window.crypto&&crypto.subtle);
function b64e(u){var s="";u=new Uint8Array(u);for(var i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
function b64d(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function kDerive(pw,salt,iter){return crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]).then(function(k){return crypto.subtle.deriveKey({name:"PBKDF2",salt:salt,iterations:iter,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])})}
function encBackup(pw){var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),it=600000;
  return kDerive(pw,salt,it).then(function(k){return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},k,new TextEncoder().encode(JSON.stringify(S)))}).then(function(ct){return JSON.stringify({kibby:"backup-cifrato",v:1,iter:it,salt:b64e(salt),iv:b64e(iv),data:b64e(ct)})})}
function isEnc(txt){try{var o=JSON.parse(txt);return o&&o.kibby==="backup-cifrato"?o:null}catch(e){return null}}
function decBackup(o,pw){return kDerive(pw,b64d(o.salt),o.iter).then(function(k){return crypto.subtle.decrypt({name:"AES-GCM",iv:b64d(o.iv)},k,b64d(o.data))}).then(function(pt){return new TextDecoder().decode(pt)})}
var ebPend=null;
function ebMsg(t,bad){var m=$("ebMsg");m.textContent=t;m.style.color=bad?"var(--out)":""}
(function(){var c=$("c-bak");if(!c)return;c.insertAdjacentHTML("beforeend",'<h2 style="margin-top:24px">Backup cifrato</h2><p class="hint">Il file si apre solo con la password: se qualcuno lo trova, su iCloud o altrove, non può leggerlo. Se dimentichi la password il backup non si recupera, quindi conservala con cura.</p>'+
  '<div class="g2" style="margin-top:8px"><label>Password<input type="password" id="ebPw" autocomplete="new-password"></label><label>Ripeti la password<input type="password" id="ebPw2" autocomplete="new-password"></label></div>'+
  '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" id="ebSave">Salva backup cifrato</button><button type="button" id="ebOpen">Apri backup cifrato</button><input type="file" id="ebIn" hidden accept=".json,application/json,text/plain"></div><p class="hint" id="ebMsg"></p>'+
  '<h2 style="margin-top:24px">Blocco con PIN</h2><p class="hint" id="pinState"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" id="pinSet"></button><button type="button" id="pinOff" style="color:var(--out)">Togli il PIN</button></div>')})();
function ebShare(txt){var name="finanza-backup-cifrato-"+today+".json",blob=new Blob([txt],{type:"application/json"});
  try{if(window.WHOLE)return window.WHOLE.dl(name,txt,"application/json").then(function(ok){if(ok===false){$("bTxt").value=txt;return null}return true})}catch(x){}
  try{var f=new File([blob],name,{type:"application/json"});if(navigator.canShare&&navigator.canShare({files:[f]})){return navigator.share({files:[f],title:"Backup cifrato della Finanza"}).then(function(){return true},function(){return false})}}catch(x){}
  if(/\.github\.io$/.test(location.hostname)||location.protocol==="file:"){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;FINROOT.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000);return Promise.resolve(true)}
  $("bTxt").value=txt;return Promise.resolve(null)}
document.addEventListener("click",function(e){var id=e.target.id;
  if(id==="ebSave"){if(!CRY)return ebMsg("Il backup cifrato richiede l'app aperta da Safari o dalla schermata Home.",1);var p=$("ebPw").value,q=$("ebPw2").value;
    if(p.length<12)return ebMsg("Usa una password di almeno 12 caratteri: meglio una frase di più parole.",1);if(p!==q)return ebMsg("Le due password non coincidono.",1);ebMsg("Cifro i dati…");
    encBackup(p).then(function(txt){$("ebPw").value="";$("ebPw2").value="";return ebShare(txt)}).then(function(ok){S.lastBak=today;save();var o=$("bakInfo");if(o)o.outerHTML=bakInfo();ebMsg(ok===null?"Backup cifrato pronto nel riquadro di testo in alto: copialo e conservalo.":"Backup cifrato pronto: salvalo su File o iCloud Drive.")}).catch(function(){ebMsg("Non sono riuscito a cifrare il backup.",1)});return}
  if(id==="ebOpen"){$("ebIn").click();return}});
function ebTry(o){var p=$("ebPw").value;if(!p){ebPend=o;ebMsg("Questo backup è cifrato: scrivi la password nel primo campo e tocca di nuovo «Apri backup cifrato».",1);$("ebPw").focus();return}
  ebMsg("Decifro…");decBackup(o,p).then(function(txt){ebPend=null;$("ebPw").value="";$("bTxt").value=txt;$("bImp").click();ebMsg("Backup ripristinato.")}).catch(function(){ebMsg("Password errata oppure file danneggiato.",1)})}
document.addEventListener("change",function(e){if(e.target.id!=="ebIn")return;var f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;var r=new FileReader();r.onload=function(){var o=isEnc(String(r.result));if(!o)return ebMsg("Questo file non è un backup cifrato valido.",1);if(!CRY)return ebMsg("Per aprirlo usa l'app da Safari o dalla schermata Home.",1);ebTry(o)};r.readAsText(f)});
/* un backup cifrato incollato nel testo o aperto con «Apri backup da file» chiede la password invece di fallire in silenzio */
document.addEventListener("click",function(e){if(e.target.id!=="bImp")return;var o=isEnc($("bTxt").value);if(!o)return;e.stopImmediatePropagation();e.preventDefault();if(ebPend===o)return;ebTry(o)},true);
document.addEventListener("click",function(e){if(e.target.id==="ebOpen"&&ebPend){e.stopImmediatePropagation();ebTry(ebPend)}},true);
/* ===== Blocco con PIN (di questo dispositivo): l'hash del PIN è in localStorage "kibby-pin"; si blocca all'apertura e dopo 1 minuto in background =====
   È un blocco schermo: i dati sul telefono restano protetti dal codice di sblocco dell'iPhone, non sono cifrati dal PIN. */
var PINK="kibby-pin",pinBuf="",pinMode=null,pinFirst="",pinFails=0,pinWait=0,hidAt=0;
function pinRec(){try{return JSON.parse(localStorage.getItem(PINK)||"null")}catch(e){return null}}
function pinHash(pin,salt){return crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveBits"]).then(function(k){return crypto.subtle.deriveBits({name:"PBKDF2",salt:salt,iterations:150000,hash:"SHA-256"},k,256)}).then(b64e)}
function pinUI(){var r=pinRec(),s=$("pinState"),b=$("pinSet"),o=$("pinOff");if(!s)return;s.textContent=r?"Attivo: WHOLE chiede il PIN all'apertura e quando torni dopo più di un minuto. Il PIN vale solo su questo telefono.":"Disattivo. Con il PIN nessuno apre WHOLE anche se ha in mano il tuo telefono sbloccato.";b.textContent=r?"Cambia PIN":"Imposta un PIN";o.hidden=!r}
function pinShow(mode){pinMode=mode;pinBuf="";pinFirst="";var L=$("pinLock");if(!L){FINROOT.insertAdjacentHTML("beforeend",'<div id="pinLock" style="position:fixed;inset:0;z-index:200;background:var(--bg);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;gap:14px;touch-action:manipulation">'+
    '<svg width="56" height="56" viewBox="0 0 72 72" aria-hidden="true"><rect width="72" height="72" rx="18" fill="#D98A10"/><path d="M14 36L36 17l22 19" stroke="#FAF8F5" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="36" cy="45" r="12.5" fill="#E3971A"/></svg>'+
    '<b id="pinT" style="font:800 20px var(--ff)"></b><div id="pinDots" style="display:flex;gap:12px;height:18px"></div><p id="pinM" class="hint" style="min-height:18px;margin:0;text-align:center"></p>'+
    '<div class="calc" style="width:100%;max-width:300px;grid-template-columns:repeat(3,1fr)">'+[1,2,3,4,5,6,7,8,9].map(function(n){return '<button type="button" data-pin="'+n+'">'+n+'</button>'}).join("")+'<button type="button" class="fn" data-pin="x" id="pinX">Annulla</button><button type="button" data-pin="0">0</button><button type="button" class="fn" data-pin="b">⌫</button></div>'+
    '<button type="button" id="pinForgot" style="border:0;background:transparent;color:var(--mute);font-size:13px">Ho dimenticato il PIN</button></div>');L=$("pinLock")}
  L.style.display="flex";$("pinX").style.visibility=mode==="unlock"?"hidden":"visible";$("pinForgot").hidden=mode!=="unlock";pinDraw(mode==="unlock"?"Inserisci il PIN":mode==="off"?"PIN attuale per disattivarlo":"Scegli un PIN di 4-6 cifre","")}
function pinDraw(t,m){if(t!==null)$("pinT").textContent=t;if(m!==null)$("pinM").textContent=m;var r=pinRec(),n=pinMode==="unlock"||pinMode==="off"?(r?r.n:4):Math.max(4,pinBuf.length);$("pinDots").innerHTML=Array.from({length:n}).map(function(_,i){return '<i style="width:14px;height:14px;border-radius:50%;border:2px solid var(--brand);background:'+(i<pinBuf.length?"var(--brand)":"transparent")+'"></i>'}).join("")}
function pinHide(){var L=$("pinLock");if(L)L.style.display="none";pinMode=null;pinBuf=""}
function pinCheck(){var r=pinRec();if(!r)return pinHide();if(Date.now()<pinWait)return pinDraw(null,"Troppi tentativi: riprova tra "+Math.ceil((pinWait-Date.now())/1000)+" secondi.");
  pinHash(pinBuf,b64d(r.s)).then(function(h){if(h===r.h){pinFails=0;if(pinMode==="off"){localStorage.removeItem(PINK);pinUI();perkToast(["PIN disattivato."])}pinHide()}
    else{pinFails++;pinBuf="";if(pinFails>=5){pinWait=Date.now()+30000;pinFails=0}pinDraw(null,pinWait>Date.now()?"Troppi tentativi: riprova tra 30 secondi.":"PIN errato.");try{if(navigator.vibrate)navigator.vibrate(80)}catch(x){}}})}
function pinKey(k){if(!pinMode)return;if(k==="x"){pinHide();return}if(k==="b"){pinBuf=pinBuf.slice(0,-1);return pinDraw(null,"")}if(pinBuf.length>=6)return;pinBuf+=k;
  var r=pinRec();if(pinMode==="unlock"||pinMode==="off"){pinDraw(null,"");if(r&&pinBuf.length===r.n)pinCheck();return}
  pinDraw(null,pinBuf.length>=4?"Tocca Conferma, oppure aggiungi altre cifre (fino a 6).":"");
  if(pinBuf.length>=4&&!$("pinOk")){$("pinM").insertAdjacentHTML("afterend",'<button type="button" id="pinOk" class="primary" style="max-width:300px">Conferma</button>')}}
function pinConfirm(){if(pinBuf.length<4)return;if(!pinFirst){pinFirst=pinBuf;pinBuf="";var ok=$("pinOk");if(ok)ok.remove();return pinDraw("Ripeti il PIN","")}
  if(pinBuf!==pinFirst){pinFirst="";pinBuf="";var ok2=$("pinOk");if(ok2)ok2.remove();return pinDraw("Scegli un PIN di 4-6 cifre","I due PIN non coincidono: riprova.")}
  var salt=crypto.getRandomValues(new Uint8Array(16)),pin=pinBuf;pinHash(pin,salt).then(function(h){localStorage.setItem(PINK,JSON.stringify({s:b64e(salt),h:h,n:pin.length}));var ok3=$("pinOk");if(ok3)ok3.remove();pinHide();pinUI();perkToast(["PIN attivato su questo telefono."])})}
document.addEventListener("click",function(e){var t=e.target,b=t.closest&&t.closest("[data-pin]");if(b){pinKey(b.getAttribute("data-pin"));return}
  if(t.id==="pinOk"){pinConfirm();return}
  if(t.id==="pinSet"){if(!CRY)return perkToast(["Il PIN richiede l'app aperta da Safari o dalla schermata Home."]);pinShow("set");return}
  if(t.id==="pinOff"){pinShow("off");return}
  if(t.id==="pinForgot"){var A=fAsk;A("Senza PIN non posso aprire i dati. Puoi cancellare i dati di WHOLE su questo dispositivo e poi ripristinarli da un backup. Vuoi cancellarli?",{ok:"Cancella i dati",danger:true}).then(function(y){if(!y)return;
    return A("Confermi? I dati di questo dispositivo verranno cancellati definitivamente.",{ok:"Cancella definitivamente",danger:true}).then(function(y2){if(!y2)return;
    try{localStorage.removeItem(KEY);localStorage.removeItem(PINK)}catch(x){}location.reload()})})}});
document.addEventListener("keydown",function(e){if(!pinMode)return;if(/^[0-9]$/.test(e.key)){e.preventDefault();pinKey(e.key)}else if(e.key==="Backspace"){e.preventDefault();pinKey("b")}else if(e.key==="Enter"&&$("pinOk")){e.preventDefault();pinConfirm()}},true);
document.addEventListener("visibilitychange",function(){if(document.hidden){hidAt=Date.now();return}if(pinRec()&&!pinMode&&hidAt&&Date.now()-hidAt>60000)pinShow("unlock")});
var _osPin=openSheet;openSheet=function(id){_osPin(id);if(id==="c-bak"){pinUI();ebMsg("")}};
if(pinRec()&&CRY)pinShow("unlock");
/* ===== Backup: quello cifrato è il principale; quello in chiaro chiede conferma ===== */
(function(){var c=$("c-bak"),t=$("bTxt");if(!c||!t)return;var h=Array.prototype.filter.call(c.querySelectorAll("h2"),function(x){return x.textContent==="Backup cifrato"})[0];if(!h)return;
  var box=document.createElement("div");box.id="ebBox";box.className="ivs";box.style.margin="12px 0";var n=h,L=[];while(n){L.push(n);if(n.id==="ebMsg")break;n=n.nextElementSibling}L.forEach(function(x){box.appendChild(x)});
  h.style.marginTop="0";h.insertAdjacentHTML("beforeend",' <span class="chbadge" style="background:color-mix(in srgb,var(--pos) 16%,transparent);color:var(--pos)">consigliato</span>');
  t.parentNode.insertBefore(box,t);t.insertAdjacentHTML("beforebegin",'<div class="lbl" style="margin:14px 0 6px">Backup in chiaro (non cifrato): testo o CSV leggibili da chiunque abbia il file</div>')})();
document.addEventListener("click",function(e){var id=e.target.id;if(id!=="bExp"&&id!=="bFile"&&id!=="bCsv")return;
  /* avviso scritto al posto di confirm(), che nel visualizzatore di Claude è bloccato */
  ebMsg("Attenzione: questo backup NON è cifrato, chiunque abbia il testo può leggere i tuoi dati. Per proteggerlo usa «Salva backup cifrato».",1)},true);
/* conferma: usa il dialogo di WHOLE quando la Finanza è aperta dentro l'app */
function fAsk(msg,o){try{if(window.WHOLE&&window.WHOLE.ask)return window.WHOLE.ask(msg,o)}catch(x){}
  return new Promise(function(res){var d=document.createElement("dialog");d.innerHTML='<form method="dialog" style="display:grid;gap:14px;padding:20px"><p style="margin:0"></p><div style="display:flex;gap:10px;flex-wrap:wrap"><button value="1"></button><button value="">Annulla</button></div></form>';
    d.querySelector("p").textContent=msg;d.querySelector("button").textContent=(o&&o.ok)||"Conferma";FINROOT.appendChild(d);
    d.addEventListener("close",function(){res(d.returnValue==="1");d.remove()});d.showModal()})}
function pwScore(p){var s=0;if(p.length>=12)s++;if(p.length>=16)s++;if(p.length>=20)s++;var k=[/[a-z]/,/[A-Z]/,/[0-9]/,/[^A-Za-z0-9]/].filter(function(r){return r.test(p)}).length;if(k>=3)s++;if(/^(.)\1+$/.test(p)||/^(1234|password|qwerty|kibby)/i.test(p))s=0;return p.length<12?0:Math.min(4,s)}
document.addEventListener("input",function(e){if(e.target.id!=="ebPw")return;var p=e.target.value;if(!p){ebMsg("");return}var sc=pwScore(p),L=["troppo corta (almeno 12 caratteri)","discreta","buona","ottima","ottima"];
  ebMsg("Robustezza: "+L[sc]+(sc<2&&p.length>=12?". Allunga la password o usa una frase di più parole.":""),sc===0)});
/* ===== Liste: spesa, desideri, acquisti futuri =====
   S.lists[] = {id,name,k:"spesa"|"desideri"|"futuri",cat,items:[{id,n,q,p,st,done,tg,url,pr,add,w30,w30ok,due,seen:[{d,p,st}]}]}
   S.pmem[nome] = [{d,p,st}] prezzi pagati; S.lhist[nome] = quante volte comprato. Avvisi di prezzo solo manuali: nessun dato esce dal telefono. */
var lsCur=null,ltCur=null,ltBuy=null;
var LK={spesa:["Spesa","cart","#2F9E44"],desideri:["Desideri","gift","#D6409F"],futuri:["Acquisti futuri","bag","#4263EB"]};
function lists(){if(!S.lists){var sc=exCats().indexOf("Spesa alimentare")>=0?"Spesa alimentare":(exCats()[0]||"");S.lists=[{id:uid(),name:"Spesa",k:"spesa",cat:sc,items:[]},{id:uid(),name:"Desideri",k:"desideri",items:[]}]}return S.lists}
function LS(id){return lists().filter(function(l){return l.id===id})[0]}
function LT(l,id){return l?l.items.filter(function(i){return i.id===id})[0]:null}
function lkey(n){return nz(n).replace(/\s+/g," ").trim()}
function pmemAll(n){return(S.pmem||{})[lkey(n)]||[]}
function pmemAdd(n,p,st,d){if(!(p>0))return;S.pmem=S.pmem||{};var k=lkey(n),L=S.pmem[k]=S.pmem[k]||[];L.push({d:d||today,p:r2(p),st:st||""});if(L.length>20)L.shift()}
function pmemTxt(n){var L=pmemAll(n);if(!L.length)return"";var last=L[L.length-1],best=L.slice().sort(function(a,b){return a.p-b.p})[0];
  return "ultimo "+eur.format(last.p)+(last.st?" da "+last.st:"")+(best!==last&&best.p<last.p?" · più conveniente "+eur.format(best.p)+(best.st?" da "+best.st:""):"")}
function lIcon(l){var k=LK[l.k]||LK.spesa;return chip(k[1],k[2])}
function lTot(l,f){return r2(l.items.filter(f||function(){return true}).reduce(function(s,i){return s+(+i.q||1)*(+i.p||0)},0))}
function seenMin(i){var L=i.seen||[];return L.length?L.reduce(function(m,x){return x.p<m.p?x:m},L[0]):null}
function lBadge(i){var s=seenMin(i);if(i.tg&&s&&s.p<=i.tg)return '<span class="chbadge" style="background:color-mix(in srgb,var(--pos) 16%,transparent);color:var(--pos)">sotto l\'obiettivo</span>';
  if(i.w30&&!i.w30ok){var left=30-Math.round((new Date(today+"T00:00")-new Date(i.add+"T00:00"))/864e5);if(left>0)return '<span class="chbadge" style="background:var(--chip);color:var(--mute)">attesa: '+left+' gg</span>'}return ""}
/* Home */
function lHome(){return lists().map(function(l){var todo=l.items.filter(function(i){return !i.done}),k=LK[l.k]||LK.spesa,tot=lTot(l,function(i){return !i.done}),ok=l.k!=="spesa"?l.items.filter(function(i){var s=seenMin(i);return i.tg&&s&&s.p<=i.tg}).length:0;
  return '<div class="row tap" data-lsopen="'+l.id+'"><span class="ent">'+lIcon(l)+'<span><b class="nm">'+esc(l.name)+'</b><small class="sbt">'+(todo.length?todo.length+(l.k==="spesa"?(todo.length===1?" articolo da comprare":" articoli da comprare"):(todo.length===1?" voce":" voci")):"lista vuota")+(ok?' · '+ok+' sotto l\'obiettivo':'')+'</small></span></span><b>'+(tot?eur.format(tot):'')+'</b></div>'}).join("")}
/* Lista */
function lsHtml(){var l=LS(lsCur);if(!l)return"";var sp=l.k==="spesa",todo=l.items.filter(function(i){return !i.done}),done=l.items.filter(function(i){return i.done});
  var h='<div class="accd-h">'+lIcon(l)+'<span><h2 style="margin:0">'+esc(l.name)+'</h2><small class="sbt">'+(LK[l.k]||LK.spesa)[0]+'</small></span></div>';
  h+='<div class="g2" style="margin:8px 0"><label class="full">'+(sp?"Aggiungi un articolo":l.k==="futuri"?"Aggiungi un acquisto futuro":"Aggiungi un desiderio")+'<input id="lsN" maxlength="50" autocomplete="off" list="lsSug" placeholder="'+(sp?"Latte, pane, detersivo…":"Bici elettrica, cuffie, divano…")+'"></label>'+
    (sp?'<label>Quantità<input id="lsQ" type="number" min="1" step="1" value="1" inputmode="numeric"></label>':'')+'<label'+(sp?'':' class="full"')+'>'+(sp?"Prezzo stimato (€)":"Prezzo (€)")+'<input id="lsP" type="number" min="0" step="0.01" inputmode="decimal" placeholder="facoltativo"></label>'+
    '<button type="button" id="lsAdd" class="primary full" style="padding:12px">Aggiungi</button></div><datalist id="lsSug">'+Object.keys(S.lhist||{}).map(function(k){return '<option value="'+esc(S.lhist[k].n||k)+'">'}).join("")+'</datalist>';
  if(sp){var Q=Object.keys(S.lhist||{}).filter(function(k){return !l.items.some(function(i){return lkey(i.n)===k})}).sort(function(a,b){return S.lhist[b].c-S.lhist[a].c}).slice(0,10);
    if(Q.length)h+='<div class="lbl" style="margin:6px 0">Compri spesso</div><div class="chips">'+Q.map(function(k){return '<button type="button" data-lsquick="'+esc(k)+'">+ '+esc(S.lhist[k].n||k)+'</button>'}).join("")+'</div>'}
  function row(i){var mem=pmemTxt(i.n),q=+i.q||1,sub=sp?(q>1?q+" × ":"")+(i.p?eur.format(i.p):"prezzo non indicato")+(mem?" · "+mem:""):(i.p?"prezzo "+eur.format(i.p):"")+(i.tg?" · obiettivo "+eur.format(i.tg):"")+(i.due?" · entro il "+fmtD(i.due):"")+(i.st?" · "+i.st:"");
    return '<div class="row"'+(i.done?' style="opacity:.55"':'')+'>'+(sp?'<input type="checkbox" data-lschk="'+i.id+'"'+(i.done?" checked":"")+' aria-label="Preso" style="margin-right:10px">':'')+'<span class="tap" data-ltopen="'+i.id+'" style="flex:1;min-width:0">'+(i.done?'<s>'+esc(i.n)+'</s>':esc(i.n))+' '+(sp?'':lBadge(i))+'<small>'+esc(sub)+'</small></span><b class="amt">'+(i.p?eur.format(q*i.p):'')+'</b></div>'}
  if(!l.items.length)h+='<p class="empty">'+(sp?"La lista è vuota: aggiungi quello che serve comprare.":"Nessuna voce: aggiungi qualcosa che vorresti comprare.")+'</p>';
  h+=todo.sort(function(a,b){return(+b.pr||0)-(+a.pr||0)}).map(row).join("");
  if(sp&&done.length)h+='<div class="mh"><span>Nel carrello</span><span>'+eur.format(lTot(l,function(i){return i.done}))+'</span></div>'+done.map(row).join("");
  if(sp)h+='<div class="g2 ivt" style="margin-top:12px">'+cell("Da comprare",eur.format(lTot(l,function(i){return !i.done})))+cell("Nel carrello",eur.format(lTot(l,function(i){return i.done})))+'</div>'+(done.length?'<button type="button" class="primary" data-lspay="1">Spesa fatta: registra '+done.length+(done.length===1?' articolo':' articoli')+'</button>':'<p class="hint">Spunta gli articoli mentre li metti nel carrello, poi tocca «Spesa fatta».</p>');
  h+='<div class="acts" style="margin-top:14px"><button type="button" data-lsshare="1">Condividi la lista</button></div>'+
    '<details class="sec" style="margin-top:10px"><summary>Impostazioni della lista</summary><div class="g2"><label class="full">Nome<input data-lsren="1" maxlength="30" value="'+esc(l.name)+'"></label>'+(sp?'<label class="full">Categoria della spesa<select data-lscat="1">'+exCats().map(function(c){return '<option'+(c===l.cat?" selected":"")+'>'+esc(c)+'</option>'}).join("")+'</select></label>':'')+
    '<button type="button" class="full" data-lsdel="1" style="color:var(--out)">Elimina la lista</button></div></details>';
  return h}
function lsOpen(id){if(id)lsCur=id;if(!LS(lsCur))return;$("lsBody").innerHTML=lsHtml();openSheet("c-list")}
function lsRefresh(){if($("c-list").classList.contains("open"))$("lsBody").innerHTML=lsHtml()}
function lsAddItem(n,q,p){var l=LS(lsCur);if(!l||!n)return;var ex=l.items.filter(function(i){return lkey(i.n)===lkey(n)&&!i.done})[0];
  if(ex&&l.k==="spesa"){ex.q=(+ex.q||1)+(q||1);if(p>0)ex.p=p}else{var mem=pmemAll(n),last=mem[mem.length-1];l.items.push({id:uid(),n:n,q:q||1,p:p>0?p:(last?last.p:0),add:today,pr:0,w30:l.k!=="spesa"&&false})}save();lsRefresh()}
/* Voce */
function affordTxt(price){if(!(price>0))return"";var liq=S.acc.filter(function(a){return own(a.id)&&liqOk(a)}).reduce(function(s,a){return s+liqBal(a)},0),sv=0;for(var k=1;k<=3;k++){var f=mflow(addM(today.slice(0,7)+"-01",-k).slice(0,7));sv+=f.i-f.o}sv/=3;
  var fc=fcEvents(30).reduce(function(s,e){return s+e.v},liq);
  if(fc-price>=0)return "Puoi già permettertelo: tra 30 giorni, dopo l'acquisto, ti resterebbero circa "+eur.format(fc-price)+" di liquidità.";
  if(sv<=0)return "Negli ultimi 3 mesi le uscite hanno superato le entrate: per arrivarci serve prima un margine di risparmio. Puoi trasformarlo in spesa prevista e accantonare un po' ogni mese.";
  var m=Math.ceil((price-Math.max(0,fc))/sv);return "Con il tuo risparmio medio ("+eur.format(sv)+" al mese negli ultimi 3 mesi) ci arrivi in circa "+m+(m===1?" mese.":" mesi.")}
function ltHtml(){var l=LS(lsCur),i=LT(l,ltCur);if(!i)return"";var sp=l.k==="spesa",mem=pmemAll(i.n),s=seenMin(i),h='<h2>'+esc(i.n)+'</h2>';
  if(!sp&&i.w30&&!i.w30ok&&Math.round((new Date(today+"T00:00")-new Date(i.add+"T00:00"))/864e5)>=30)h+='<div class="ivs" style="margin:8px 0"><b class="nm">Sono passati 30 giorni: lo vuoi ancora?</b><div class="acts"><button type="button" id="ltKeep">Sì, lo voglio ancora</button><button type="button" id="ltDel2" style="color:var(--out)">No, toglilo</button></div></div>';
  h+='<div class="g2"><label class="full">Nome<input id="ltN" maxlength="50" value="'+esc(i.n)+'"></label>'+(sp?'<label>Quantità<input id="ltQ" type="number" min="1" step="1" value="'+(+i.q||1)+'"></label>':'')+
    '<label>'+(sp?"Prezzo stimato (€)":"Prezzo attuale (€)")+'<input id="ltP" type="number" min="0" step="0.01" inputmode="decimal" value="'+(i.p||"")+'"></label><label'+(sp?'':'')+'>Negozio<input id="ltS" maxlength="30" value="'+esc(i.st||"")+'" placeholder="Es. Conad, Amazon"></label>'+
    (sp?'':'<label>Prezzo obiettivo (€)<input id="ltT" type="number" min="0" step="0.01" inputmode="decimal" value="'+(i.tg||"")+'"></label><label>Priorità<select id="ltPr"><option value="0"'+(!i.pr?" selected":"")+'>Normale</option><option value="1"'+(i.pr==1?" selected":"")+'>Alta</option><option value="2"'+(i.pr==2?" selected":"")+'>Altissima</option></select></label>'+
      (l.k==="futuri"?'<label>Entro il<input id="ltD" type="date" value="'+(i.due||"")+'"></label>':'')+'<label class="full">Link al prodotto<input id="ltU" type="url" maxlength="300" value="'+esc(i.url||"")+'" placeholder="https://…"></label>'+
      '<label class="full" style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" id="ltW"'+(i.w30?" checked":"")+'> <span style="color:var(--ink);font-size:15px">Regola dei 30 giorni<small class="sbt">Prima di comprare aspetta 30 giorni: WHOLE ti chiederà se lo vuoi ancora</small></span></label>')+
    '<button type="button" id="ltSave" class="primary full" style="padding:12px">Salva</button></div>';
  if(mem.length)h+='<div class="lbl" style="margin:14px 0 4px">Prezzi che hai pagato</div>'+mem.slice().reverse().slice(0,6).map(function(x){return '<div class="row" style="padding:6px 0"><span>'+fmtD(x.d)+'<small>'+esc(x.st||"negozio non indicato")+'</small></span><b>'+eur.format(x.p)+'</b></div>'}).join("");
  if(!sp){h+='<h2 style="margin-top:18px">Ho visto il prezzo</h2><p class="hint" style="margin-top:0">Annota il prezzo quando lo vedi in un negozio o online: WHOLE tiene lo storico e ti avvisa se scende sotto l\'obiettivo. Nessun dato esce dal telefono.</p><div class="g2"><label>Prezzo (€)<input id="ltSP" type="number" min="0" step="0.01" inputmode="decimal"></label><label>Dove<input id="ltSS" maxlength="30" placeholder="Es. MediaWorld"></label><button type="button" id="ltSeen" class="full">Annota il prezzo</button></div>'+
      ((i.seen||[]).length?(i.seen||[]).slice().reverse().slice(0,8).map(function(x){return '<div class="row" style="padding:6px 0"><span>'+fmtD(x.d)+'<small>'+esc(x.st||"")+'</small></span><b class="'+(i.tg&&x.p<=i.tg?"inc":"")+'">'+eur.format(x.p)+'</b></div>'}).join(""):'')+
      (i.url?'<a class="tvlink" href="'+esc(i.url)+'" target="_blank" rel="noopener" style="margin-top:10px">Apri la pagina del prodotto</a>':'');
    var pr=s&&s.p<(i.p||Infinity)?s.p:i.p;h+='<h2 style="margin-top:18px">Quando posso permettermelo?</h2><p class="hint" style="margin-top:0">'+(pr?esc(affordTxt(pr)):"Indica un prezzo per saperlo.")+'</p>'+
      '<div class="acts"><button type="button" id="ltPlan">Trasforma in spesa prevista</button><button type="button" id="ltBuy">L\'ho comprato</button></div>'}
  h+='<button type="button" id="ltDel" style="width:100%;margin-top:14px;color:var(--out)">Elimina</button>';return h}
function ltOpen(id){ltCur=id;$("ltBody").innerHTML=ltHtml();openSheet("c-litem")}
/* Spesa fatta */
function lpHtml(){var l=LS(lsCur),done=l.items.filter(function(i){return i.done}),est=lTot(l,function(i){return i.done}),st=done.map(function(i){return i.st}).filter(Boolean)[0]||"";
  return '<h2>Spesa fatta</h2><p class="hint">'+done.length+(done.length===1?" articolo":" articoli")+' nel carrello · stimato '+eur.format(est)+'. Scrivi quanto hai pagato davvero: WHOLE registra il movimento e ricorda i prezzi.</p><div class="g2" style="margin-top:8px">'+
    '<label class="full">Totale pagato (€)<input id="lpA" class="amtin" type="number" min="0" step="0.01" inputmode="decimal" value="'+(est||"")+'"></label><label>Conto<select id="lpAcc">'+accOptsG(S.lastAcc)+'</select></label><label>Data<input id="lpD" type="date" value="'+today+'"></label>'+
    '<label>Negozio<input id="lpS" maxlength="30" value="'+esc(st)+'" placeholder="Es. Esselunga"></label><label>Categoria<select id="lpC">'+exCats().map(function(c){return '<option'+(c===l.cat?" selected":"")+'>'+esc(c)+'</option>'}).join("")+'</select></label>'+
    '<button type="button" id="lpGo" class="primary full">Registra la spesa</button></div>'}
/* eventi */
document.addEventListener("click",function(e){var t=e.target,b=t.closest&&t.closest("[data-lsopen],[data-ltopen],[data-lsquick],[data-lspay],[data-lsshare],[data-lsdel],[data-lsnew],[data-lremind]"),id=t.id;
  if(b){if(b.hasAttribute("data-lsopen")){lsOpen(b.getAttribute("data-lsopen"));return}
    if(b.hasAttribute("data-lremind")){var p=b.getAttribute("data-lremind").split("|");lsCur=p[0];ltOpen(p[1]);return}
    if(b.hasAttribute("data-lsnew")){var k=b.getAttribute("data-lsnew"),nl={id:uid(),name:k==="spesa"?"Spesa":k==="futuri"?"Acquisti futuri":"Desideri",k:k,items:[]};if(k==="spesa")nl.cat=(LS(lsCur)||{}).cat||"Spesa alimentare";lists().push(nl);save();render();lsOpen(nl.id);return}
    var l=LS(lsCur);if(!l)return;
    if(b.hasAttribute("data-ltopen")){ltOpen(b.getAttribute("data-ltopen"));return}
    if(b.hasAttribute("data-lsquick")){var hk=(S.lhist||{})[b.getAttribute("data-lsquick")];lsAddItem(hk?hk.n:b.getAttribute("data-lsquick"),1,0);return}
    if(b.hasAttribute("data-lspay")){$("lpBody").innerHTML=lpHtml();openSheet("c-lpay");return}
    if(b.hasAttribute("data-lsshare")){var tx=l.name+"\n"+l.items.filter(function(i){return !i.done}).map(function(i){return "• "+((+i.q||1)>1?i.q+" × ":"")+i.n+(i.p&&l.k!=="spesa"?" ("+_eurF(i.p)+")":"")}).join("\n");
      if(navigator.share){navigator.share({title:l.name,text:tx}).catch(function(){})}else{try{navigator.clipboard.writeText(tx).then(function(){perkToast(["Lista copiata: incollala dove vuoi."])})}catch(x){}}return}
    if(b.hasAttribute("data-lsdel")){snap();S.lists=lists().filter(function(x){return x!==l});lsCur=null;closeSheet();save();render();return}}
  var L=LS(lsCur),I=LT(L,ltCur);
  if(id==="lsAdd"){var n=$("lsN").value.trim();if(!n){$("lsN").focus();return}lsAddItem(n,parseInt(($("lsQ")||{}).value)||1,parseFloat($("lsP").value)||0);setTimeout(function(){var x=$("lsN");if(x)x.focus()},30);return}
  if(id==="lpGo"&&L){var A=Math.round((parseFloat($("lpA").value)||0)*100)/100,acc=$("lpAcc").value,st=$("lpS").value.trim(),d=$("lpD").value||today,done=L.items.filter(function(i){return i.done}),est=lTot(L,function(i){return i.done});if(!(A>0)||!accById(acc)){$("lpA").focus();return}
    var nt={id:uid(),date:d,type:"out",amt:A,acc:acc,cat:$("lpC").value,who:mem()[0],note:"Spesa"+(st?" "+st:"")+" · "+done.length+(done.length===1?" articolo":" articoli"),lst:L.id};S.tx.push(nt);perkMsg=[];perks(nt);var PM=perkMsg;perkMsg=null;
    var k=est>0?A/est:1;done.forEach(function(i){if(i.p>0)pmemAdd(i.n,i.p*k,st||i.st,d);S.lhist=S.lhist||{};var hk=lkey(i.n);S.lhist[hk]={n:i.n,c:((S.lhist[hk]||{}).c||0)+1}});
    L.items=L.items.filter(function(i){return !i.done});S.lastAcc=acc;save();closeSheet();render();lsOpen(L.id);var df=r2(A-est);perkToast(["Spesa registrata: "+_eurF(A)+(est?" (stimata "+_eurF(est)+(Math.abs(df)>=0.01?", "+(df>0?"+":"−")+_eurF(Math.abs(df)):"")+")":"")].concat(PM||[]));return}
  if(!I)return;
  if(id==="ltSave"){var nn=$("ltN").value.trim();if(nn)I.n=nn;if($("ltQ"))I.q=Math.max(1,parseInt($("ltQ").value)||1);I.p=parseFloat($("ltP").value)||0;I.st=$("ltS").value.trim();
    if($("ltT")){I.tg=parseFloat($("ltT").value)||0;I.pr=+$("ltPr").value||0;I.url=/^https?:\/\//i.test($("ltU").value.trim())?$("ltU").value.trim():"";var w=$("ltW").checked;if(w&&!I.w30){I.add=today;I.w30ok=false}I.w30=w;if($("ltD"))I.due=$("ltD").value||""}
    save();render();closeSheet();lsOpen(L.id);return}
  if(id==="ltSeen"){var sp=parseFloat($("ltSP").value)||0;if(!(sp>0)){$("ltSP").focus();return}I.seen=(I.seen||[]).concat([{d:today,p:r2(sp),st:$("ltSS").value.trim()}]);if(!I.p||sp<I.p)I.p=r2(sp);save();render();ltOpen(I.id);
    if(I.tg&&sp<=I.tg){confetti();perkToast(["🎯 «"+I.n+"» a "+_eurF(sp)+": è sotto il tuo obiettivo di "+_eurF(I.tg)+"!"])}else if(I.tg)perkToast(["Annotato: mancano "+_eurF(sp-I.tg)+" all'obiettivo."]);return}
  if(id==="ltKeep"){I.w30ok=true;save();render();ltOpen(I.id);return}
  if(id==="ltPlan"){var amt=I.tg&&seenMin(I)&&seenMin(I).p<=I.tg?seenMin(I).p:(I.p||I.tg||0);if(!(amt>0)){perkToast(["Indica prima un prezzo."]);return}var pl={id:uid(),from:today,vs:0,name:I.n,amt:r2(amt),due:I.due||addM(today,3),cat:exCats()[0],rep:false,to:(S.acc.filter(function(a){return atype(a)==="risparmi"&&!a.closed})[0]||{}).id||""};
    plans().push(pl);L.items=L.items.filter(function(x){return x!==I});save();closeSheet();render();openPlan(pl.id);return}
  if(id==="ltBuy"){ltBuy={l:L.id,i:I.id};closeSheet();if(kind!=="out")document.querySelector('#c-tx .seg [data-k="out"]').click();openSheet("c-tx");var bp=seenMin(I);$("mAmt").value=(bp&&bp.p<(I.p||Infinity)?bp.p:I.p)||"";$("mNote").value=I.n;calcRender();sumUpd();$("mFee").textContent="Dopo il salvataggio «"+I.n+"» esce dalla lista.";return}
  if(id==="ltDel"||id==="ltDel2"){snap();L.items=L.items.filter(function(x){return x!==I});ltCur=null;closeSheet();save();render();lsOpen(L.id);return}});
document.addEventListener("submit",function(e){if(e.target.id!=="fTx"||!ltBuy)return;var b=ltBuy;ltBuy=null;var n0=S.tx.length;setTimeout(function(){if(S.tx.length===n0)return;var l=LS(b.l),i=LT(l,b.i);if(i){var t=S.tx[n0];if(t&&t.amt)pmemAdd(i.n,t.amt,i.st||"",t.date);l.items=l.items.filter(function(x){return x!==i});save();render();perkToast(["«"+i.n+"» comprato e tolto dalla lista."])}},20)},true);
document.addEventListener("click",function(e){if(e.target.id==="shClose"){ltBuy=null;if(lsCur&&($("c-litem").classList.contains("open")||$("c-lpay").classList.contains("open")))setTimeout(function(){lsOpen(lsCur)},0)}},true);
document.addEventListener("change",function(e){var t=e.target,l=LS(lsCur);if(!l||!t.hasAttribute)return;
  if(t.hasAttribute("data-lschk")){var i=LT(l,t.getAttribute("data-lschk"));if(i){i.done=t.checked;save();lsRefresh();$("hLists").innerHTML=lHome()}return}
  if(t.hasAttribute("data-lsren")){var v=t.value.trim();if(v){l.name=v;save();render()}return}
  if(t.hasAttribute("data-lscat")){l.cat=t.value;save();return}});
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&(e.target.id==="lsN"||e.target.id==="lsP"||e.target.id==="lsQ")){e.preventDefault();$("lsAdd").click()}});
/* promemoria: regola dei 30 giorni e acquisti futuri vicini, nelle Prossime scadenze */
var _rLs=render;render=function(a){_rLs(a);$("hLists").innerHTML=lHome();lsRefresh();var R=[],lim=addM(today,1);
  lists().forEach(function(l){if(l.k==="spesa")return;l.items.forEach(function(i){var age=Math.round((new Date(today+"T00:00")-new Date((i.add||today)+"T00:00"))/864e5);
    if(i.w30&&!i.w30ok&&age>=30)R.push('<div class="row tap" data-lremind="'+l.id+'|'+i.id+'"><span class="ent">'+chip("gift","#D6409F")+'<span>«'+esc(i.n)+'»: lo vuoi ancora?<small>Sono passati 30 giorni dalla regola dei 30 giorni</small></span></span><b style="color:var(--warn)">›</b></div>');
    else if(i.due&&i.due<=lim)R.push('<div class="row tap" data-lremind="'+l.id+'|'+i.id+'"><span class="ent">'+chip("bag","#4263EB")+'<span>Acquisto futuro: '+esc(i.n)+'<small>'+fmtD(i.due)+'</small></span></span><b class="out">'+(i.p?"−"+eur.format(i.p):"")+'</b></div>')})});
  if(R.length){var h=$("hDue"),em=h.querySelector(".empty");if(em)em.remove();h.insertAdjacentHTML("beforeend",R.join(""))}};
/* ===== Super app: navigazione a moduli (Home · Movimenti · + · Calendario · Altro) =====
   Per aggiungere una funzione futura: una voce in MODS (go = scheda, open = foglio, to = [scheda, id da mostrare]). */
IP.cal='<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>';
IP.grid='<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>';
IP.bars='<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>';IP.clock='<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
TABS.splice(0,TABS.length,["home","Panoramica"],["tx","Movimenti"],["cal","Calendario"],["app","Altro"]);
TT.cal=["Calendario","Eventi, scadenze e movimenti"];TT.app=["Altro","Tutte le funzioni della Finanza"];IC.cal=I("cal",22);IC.app=I("grid",22);
var _navM=nav;nav=function(){_navM();["acc","inv","cal","app"].forEach(function(k){var s=$("p-"+k);if(s)s.hidden=tab!==k});
  if(tab==="acc"||tab==="inv"){var b=document.querySelector('nav [data-t="app"]');if(b)b.setAttribute("aria-pressed","true")}};
var MODS=[
  {n:"Conti",ic:"card",c:"#1664B0",go:"acc"},{n:"Investimenti",ic:"trend",c:"#0B9D4A",go:"inv"},{n:"Calendario",ic:"cal",c:"#D98A10",go:"cal"},
  {n:"Liste",ic:"cart",c:"#2F9E44",to:["home","cLists"]},{n:"Gruppi di spesa",ic:"users",c:"#4263EB",to:["tx","cGrp"]},{n:"Ricorrenze",ic:"repeat",c:"#0E9AA7",to:["tx","p-rec"]},
  {n:"Statistiche",ic:"bars",c:"#E8590C",open:"c-stat"},{n:"Budget",ic:"wallet",c:"#E0A100",to:["home","cBud"]},{n:"Spese previste",ic:"piggy",c:"#D6409F",to:["home","cPlan"]},
  {n:"Saldo previsto",ic:"clock",c:"#D98A10",to:["home","cFc"]},{n:"Abbonamenti",ic:"play",c:"#E03131",open:"c-subs"},{n:"Etichette",ic:"tag",c:"#AE3EC9",open:"c-tags"},
  {n:"Challenge",ic:"sparkle",c:"#F59F00",to:["home","cCh"]},{n:"Prezzi del mese",ic:"coin",c:"#0B9D4A",open:"c-px"},{n:"Importa estratto conto",ic:"receipt",c:"#868E96",open:"c-imp"},
  {n:"Famiglia",ic:"smile",c:"#E8590C",open:"c-fam"},{n:"Categorie",ic:"tag",c:"#1C7ED6",open:"c-cat"},{n:"Backup e sicurezza",ic:"shield",c:"#4263EB",open:"c-bak"}];
function appHtml(){return '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">'+MODS.map(function(m,i){return '<button type="button" data-mod="'+i+'" style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 6px;border-radius:18px;background:var(--surf);border:1.5px solid var(--line);font:700 13px/1.2 var(--ff);color:var(--ink);text-align:center">'+chip(m.ic,m.c)+'<span>'+esc(m.n)+'</span></button>'}).join("")+
  '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:14px 6px;border-radius:18px;border:1.5px dashed var(--line);color:var(--mute);font:700 12px/1.2 var(--ff);text-align:center">'+chip("sparkle","#9AA3AE")+'<span>Nuove funzioni in arrivo</span></div></div>'}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-mod]");if(!b)return;var m=MODS[+b.getAttribute("data-mod")];if(!m)return;
  if(m.go){tab=m.go;render();finTop();return}if(m.open){openSheet(m.open);return}
  if(m.to){tab=m.to[0];render();setTimeout(function(){var el=$(m.to[1]);if(el)el.scrollIntoView({behavior:"smooth",block:"start"})},50)}});
/* ===== Calendario: eventi (S.ev = [{id,t,d,tm,rep:""|"w"|"m"|"a",amt,dir,note}]) + scadenze finanziarie + movimenti. Solo sul telefono. ===== */
var calM=today.slice(0,7),calSel=today,evEdit=null;
function evs(){return S.ev=S.ev||[]}
function evOn(e,d){if(d<e.d)return false;if(!e.rep)return d===e.d;var a=new Date(e.d+"T00:00"),b=new Date(d+"T00:00");
  if(e.rep==="w")return Math.round((b-a)/864e5)%7===0;
  if(e.rep==="m"){var last=new Date(b.getFullYear(),b.getMonth()+1,0).getDate();return +d.slice(8)===Math.min(+e.d.slice(8),last)}
  if(e.rep==="a"){if(d.slice(5)===e.d.slice(5))return true;var y=b.getFullYear(),leap=(y%4===0&&y%100!==0)||y%400===0;return e.d.slice(5)==="02-29"&&!leap&&d.slice(5)==="02-28"}return false}
function calRange(from,to){var M={};function add(d,it){(M[d]=M[d]||[]).push(it)}
  var d=new Date(from+"T00:00"),g=0;while(iso(d)<=to&&g++<500){var ds=iso(d);evs().forEach(function(e){if(evOn(e,ds))add(ds,{k:"ev",t:e.t,tm:e.tm||"",amt:+e.amt||0,dir:e.dir||"out",id:e.id})});d.setDate(d.getDate()+1)}
  S.rec.forEach(function(r){var n=r.n||0,x,h=0;while((x=recDate(r,n))<=to&&h++<600){if(x>=from&&x>today)add(x,{k:"rec",t:r.name,amt:r.amt,dir:r.dir});n++}});
  (S.plan||[]).forEach(function(p){if(p.due>=from&&p.due<=to)add(p.due,{k:"plan",t:"Spesa prevista: "+p.name,amt:p.amt,dir:"out",id:p.id})});
  (S.lists||[]).forEach(function(l){l.items.forEach(function(i){if(i.due&&i.due>=from&&i.due<=to)add(i.due,{k:"fut",t:"Acquisto futuro: "+i.n,amt:+i.p||0,dir:"out",l:l.id,id:i.id})})});
  S.inv.forEach(function(i){var e=i.dv&&i.dn?divEst(i):null;if(e&&i.dn>=from&&i.dn<=to)add(i.dn,{k:"div",t:"Dividendo "+i.name,amt:e.net,dir:"in",id:i.id})});
  S.tx.forEach(function(t){if(t.date<from||t.date>to||(t.type!=="in"&&t.type!=="out")||isInv(t.cat))return;var o=M[t.date]=M[t.date]||[],s=o.filter(function(x){return x.k==="tx"})[0];if(!s){s={k:"tx",o:0,i:0,n:0};o.push(s)}s.n++;if(t.type==="out")s.o+=t.amt;else s.i+=t.amt});
  return M}
var CALC={ev:"var(--brand)",rec:"var(--acc)",plan:"#D6409F",fut:"#4263EB",div:"var(--pos)"};
function calHtml(){var y=+calM.slice(0,4),mo=+calM.slice(5,7)-1,first=new Date(y,mo,1),start=new Date(first);start.setDate(1-((first.getDay()+6)%7));var last=new Date(y,mo+1,0),end=new Date(last);end.setDate(last.getDate()+(7-((last.getDay()+6)%7)-1));
  var M=calRange(iso(start),iso(end)),lab=first.toLocaleDateString("it-IT",{month:"long",year:"numeric"}),cells="",d=new Date(start);
  while(d<=end){var ds=iso(d),its=M[ds]||[],tx=its.filter(function(x){return x.k==="tx"})[0],dots=its.filter(function(x){return x.k!=="tx"}).slice(0,3).map(function(x){return '<i style="width:6px;height:6px;border-radius:50%;background:'+(x.k==="rec"?(x.dir==="in"?"var(--pos)":"var(--out)"):CALC[x.k])+'"></i>'}).join(""),out=d.getMonth()!==mo,sel=ds===calSel,td=ds===today;
    cells+='<button type="button" data-cday="'+ds+'" style="display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 0 5px;border-radius:12px;border:'+(td?"2px solid var(--brand)":"1px solid transparent")+';background:'+(sel?"color-mix(in srgb,var(--brand) 16%,var(--surf))":"transparent")+';opacity:'+(out?".4":"1")+';min-height:52px"><b style="font:'+(sel?"800":"600")+' 15px var(--ff)">'+d.getDate()+'</b><span style="display:flex;gap:2px;height:6px">'+dots+'</span>'+(tx&&tx.o?'<small style="font-size:10px;color:var(--out);line-height:1">'+(PRIV?"•":Math.round(tx.o))+'</small>':'')+'</button>';d.setDate(d.getDate()+1)}
  var h='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px"><button type="button" data-cmon="-1" aria-label="Mese precedente">‹</button><b style="font:800 19px var(--ff);text-transform:capitalize">'+esc(lab)+'</b><button type="button" data-cmon="1" aria-label="Mese successivo">›</button></div>'+
    '<div class="acts" style="margin:0 0 10px"><button type="button" data-cmon="0">Oggi</button><button type="button" data-evnew="1">+ Evento</button></div>'+
    '<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;text-align:center">'+["L","M","M","G","V","S","D"].map(function(x){return '<small class="lbl" style="padding:2px 0">'+x+'</small>'}).join("")+cells+'</div>'+
    '<p class="hint" style="display:flex;gap:12px;flex-wrap:wrap"><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--brand)"></i> eventi</span><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--out)"></i> uscite previste</span><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--pos)"></i> entrate previste</span><span style="color:var(--out)">123 = speso nel giorno</span></p>';
  var DI=calRange(calSel,calSel)[calSel]||[],dl=new Date(calSel+"T00:00").toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long"});
  h+='<h2 style="margin-top:18px;text-transform:capitalize">'+esc(dl)+'</h2>';
  var rows=DI.filter(function(x){return x.k!=="tx"}).sort(function(a,b){return(a.tm||"99").localeCompare(b.tm||"99")}).map(function(x){var ic=x.k==="ev"?chip("cal","#D98A10"):x.k==="div"?chip("coin","#0B9D4A"):x.k==="plan"?chip("piggy","#D6409F"):x.k==="fut"?chip("bag","#4263EB"):chip("repeat",x.dir==="in"?"#0B9D4A":"#E03131");
    var attr=x.k==="ev"?' data-evopen="'+x.id+'"':x.k==="plan"?' data-plopen="'+x.id+'"':x.k==="fut"?' data-lremind="'+x.l+'|'+x.id+'"':x.k==="div"?' data-dvpos="'+x.id+'"':'';
    return '<div class="row'+(attr?' tap':'')+'"'+attr+'><span class="ent">'+ic+'<span>'+esc(x.t)+'<small>'+(x.tm?esc(x.tm)+' · ':'')+(x.k==="ev"?"evento":x.k==="rec"?"ricorrenza":x.k==="div"?"dividendo previsto":"in programma")+'</small></span></span>'+(x.amt?'<b class="'+(x.dir==="in"?"inc":"out")+'">'+(x.dir==="in"?"+":"−")+eur.format(x.amt)+'</b>':'')+'</div>'}).join("");
  var TX=S.tx.filter(function(t){return t.date===calSel&&(t.type==="in"||t.type==="out"||t.type==="tr")}).slice(0,12);
  h+=(rows||(!TX.length?'<p class="empty">Niente in programma. Tocca «+ Evento» per aggiungere qualcosa.</p>':''))+
    (TX.length?'<div class="lbl" style="margin:12px 0 2px">Movimenti del giorno</div>'+TX.map(function(t){var tr=t.type==="tr";return '<div class="row tap" data-row="'+t.id+'"><span class="ent">'+ti(t)+'<span>'+esc(t.note||t.sub||t.cat)+'<small>'+esc(tr?accName(t.acc)+" → "+accName(t.to):accName(t.acc)+" · "+t.cat)+'</small></span></span><b class="amt '+(t.type==="in"?"inc":tr?"trf":"out")+'">'+(t.type==="in"?"+":tr?"":"−")+eur.format(t.amt)+'</b></div>'}).join(""):'');
  var to=new Date(today+"T00:00");to.setDate(to.getDate()+14);var A=calRange(today,iso(to)),ag=Object.keys(A).sort().map(function(k){return A[k].filter(function(x){return x.k!=="tx"}).map(function(x){return '<div class="row" style="padding:6px 0"><span>'+esc(x.t)+'<small>'+fmtD(k)+(x.tm?' · '+esc(x.tm):'')+'</small></span>'+(x.amt?'<b class="'+(x.dir==="in"?"inc":"out")+'">'+(x.dir==="in"?"+":"−")+eur.format(x.amt)+'</b>':'')+'</div>'}).join("")}).join("");
  return h+'<h2 style="margin-top:20px">Prossimi 14 giorni</h2>'+(ag||'<p class="empty">Nessun evento o scadenza nelle prossime due settimane.</p>')}
function evHtml(){var e=evEdit?evs().filter(function(x){return x.id===evEdit})[0]:null;
  return '<h2>'+(e?"Modifica evento":"Nuovo evento")+'</h2><div class="g2"><label class="full">Che cosa<input id="evT" maxlength="60" value="'+esc(e?e.t:"")+'" placeholder="Es. Dentista, Compleanno di Giulia, Revisione auto"></label>'+
    '<label>Giorno<input id="evD" type="date" value="'+(e?e.d:calSel)+'"></label><label>Ora (facoltativa)<input id="evTm" type="time" value="'+(e&&e.tm||"")+'"></label>'+
    '<label class="full">Si ripete<select id="evR"><option value="">No</option><option value="w"'+(e&&e.rep==="w"?" selected":"")+'>Ogni settimana</option><option value="m"'+(e&&e.rep==="m"?" selected":"")+'>Ogni mese</option><option value="a"'+(e&&e.rep==="a"?" selected":"")+'>Ogni anno</option></select></label>'+
    '<label>Importo (facoltativo, €)<input id="evA" type="number" min="0" step="0.01" inputmode="decimal" value="'+(e&&e.amt||"")+'"></label><label>Tipo<select id="evK"><option value="out">Uscita</option><option value="in"'+(e&&e.dir==="in"?" selected":"")+'>Entrata</option></select></label>'+
    '<label class="full">Nota<input id="evN" maxlength="120" value="'+esc(e&&e.note||"")+'"></label><p class="hint full">Gli eventi con importo entrano nel saldo previsto. Tutto resta su questo telefono.</p>'+
    '<button type="button" id="evSave" class="primary full">'+(e?"Salva":"Aggiungi al calendario")+'</button>'+(e&&e.amt?'<button type="button" id="evPay" class="full">Registra come '+(e.dir==="in"?"entrata":"spesa")+'</button>':'')+(e?'<button type="button" id="evDel" class="full" style="color:var(--out)">Elimina evento</button>':'')+'</div>'}
function evOpen(id){evEdit=id||null;$("evBody").innerHTML=evHtml();openSheet("c-ev")}
document.addEventListener("click",function(e){var t=e.target,b=t.closest&&t.closest("[data-cday],[data-cmon],[data-evnew],[data-evopen]"),id=t.id;
  if(b){if(b.hasAttribute("data-cday")){calSel=b.getAttribute("data-cday");if(calSel.slice(0,7)!==calM)calM=calSel.slice(0,7);$("calBody").innerHTML=calHtml();return}
    if(b.hasAttribute("data-cmon")){var v=+b.getAttribute("data-cmon");if(!v){calM=today.slice(0,7);calSel=today}else calM=addM(calM+"-01",v).slice(0,7);$("calBody").innerHTML=calHtml();return}
    if(b.hasAttribute("data-evnew")){evOpen(null);return}if(b.hasAttribute("data-evopen")){evOpen(b.getAttribute("data-evopen"));return}}
  if(id==="evSave"){var tt=$("evT").value.trim(),d=$("evD").value;if(!tt){$("evT").focus();return}if(!d){$("evD").focus();return}
    var ev=evEdit?evs().filter(function(x){return x.id===evEdit})[0]:null;if(!ev){ev={id:uid()};evs().push(ev)}ev.t=tt;ev.d=d;ev.tm=$("evTm").value||"";ev.rep=$("evR").value;ev.amt=Math.round((parseFloat($("evA").value)||0)*100)/100;ev.dir=$("evK").value;ev.note=$("evN").value.trim();
    calSel=d;calM=d.slice(0,7);closeSheet();save();render();return}
  if(id==="evDel"&&evEdit){snap();S.ev=evs().filter(function(x){return x.id!==evEdit});evEdit=null;closeSheet();save();render();return}
  if(id==="evPay"&&evEdit){var E=evs().filter(function(x){return x.id===evEdit})[0];if(!E)return;closeSheet();var k=E.dir==="in"?"in":"out";if(kind!==k)document.querySelector('#c-tx .seg [data-k="'+k+'"]').click();openSheet("c-tx");$("mAmt").value=E.amt;$("mNote").value=E.t;calcRender();sumUpd()}});
/* eventi con importo nel saldo previsto; eventi dei prossimi 7 giorni nelle Prossime scadenze */
var _fcEv=fcEvents;fcEvents=function(days){var E=_fcEv(days),end=new Date(today+"T00:00");end.setDate(end.getDate()+days);var tom=new Date(today+"T00:00");tom.setDate(tom.getDate()+1);
  var M=calRange(iso(tom),iso(end));Object.keys(M).forEach(function(k){M[k].forEach(function(x){if(x.k==="ev"&&x.amt)E.push({d:k,v:x.dir==="in"?x.amt:-x.amt,l:x.t})})});return E.sort(function(a,b){return a.d.localeCompare(b.d)})};
var _rCal=render;render=function(a){_rCal(a);if(tab==="cal")$("calBody").innerHTML=calHtml();if(tab==="app")$("appBody").innerHTML=appHtml();
  var w=new Date(today+"T00:00");w.setDate(w.getDate()+7);var M=calRange(today,iso(w)),R=[];Object.keys(M).sort().forEach(function(k){M[k].forEach(function(x){if(x.k==="ev")R.push('<div class="row tap" data-evopen="'+x.id+'"><span class="ent">'+chip("cal","#D98A10")+'<span>'+esc(x.t)+'<small>'+(k===today?"oggi":fmtD(k))+(x.tm?' · '+esc(x.tm):'')+' · evento</small></span></span>'+(x.amt?'<b class="'+(x.dir==="in"?"inc":"out")+'">'+(x.dir==="in"?"+":"−")+eur.format(x.amt)+'</b>':'')+'</div>')})});
  if(R.length){var h=$("hDue"),em=h.querySelector(".empty");if(em)em.remove();h.insertAdjacentHTML("afterbegin",R.join(""))}};
var _rHs=render;render=function(a){if(histSnap()&&(!ref||!first))save();_rHs(a);$("hCh").innerHTML=chHtml()};
$("wTax").hidden=true;
if(run())save();
render();


/* ===== Versione app (PWA): backup su file e funzionamento offline ===== */
(function(){
  var box=document.getElementById("bImp"),app=/\.github\.io$/.test(location.hostname)||location.protocol==="file:"||(function(){try{return !!window.WHOLE}catch(x){return false}})();
  if(box&&app){box=box.parentNode;
  box.insertAdjacentHTML("beforeend",'<button type="button" id="bFile">Salva backup su file</button><button type="button" id="bOpen">Apri backup da file</button><input type="file" id="bIn" accept=".json,application/json,text/plain" hidden>');
  document.getElementById("bFile").addEventListener("click",function(){
    var name="finanza-backup-"+today+".json",data=JSON.stringify(S),blob=new Blob([data],{type:"application/json"});
    try{if(window.WHOLE){window.WHOLE.dl(name,data,"application/json");return}}catch(x){}
    try{var file=new File([blob],name,{type:"application/json"});
      if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:"Backup della Finanza"}).catch(function(){});return}}catch(e){}
    var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;FINROOT.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000)});
  document.getElementById("bOpen").addEventListener("click",function(){document.getElementById("bIn").click()});
  document.getElementById("bIn").addEventListener("change",function(e){var f=e.target.files&&e.target.files[0];if(!f)return;
    var r=new FileReader();r.onload=function(){$("bTxt").value=String(r.result);$("bImp").click()};r.readAsText(f);e.target.value=""});}
  if(window.navigator.standalone||matchMedia("(display-mode: standalone)").matches){try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}}
  /* il service worker serve solo all'app installata (GitHub Pages), non dentro claude.ai */
  try{if("serviceWorker" in navigator&&/\.github\.io$/.test(location.hostname)){navigator.serviceWorker.register("sw.js").then(function(r){
    document.addEventListener("visibilitychange",function(){if(!document.hidden)try{r.update()}catch(e){}})}).catch(function(){})}}catch(e){}
})();

var _nav=nav;nav=function(){_nav.apply(this,arguments);if(onNav)try{onNav(tab)}catch(e){}};
var _save=save;save=function(){var r=_save.apply(this,arguments);if(onSave)try{onSave()}catch(e){}return r};
return{get S(){return S},set S(v){S=v},get tab(){return tab},set tab(v){tab=v},save:function(){return save()},render:function(){return render.apply(null,arguments)},ensure:ensure,
 openSheet:function(id){return openSheet(id)},onNav:function(f){onNav=f},onSave:function(f){onSave=f}};
}
