# WHOLE 2.0 — Audit (Fase 1)

Data: 17 dicembre 2026 · Oggetto: artifact **WHOLE 2.0**, copia di WHOLE. L'originale **non viene toccato**.

## 1. Cosa c'è oggi

| | |
|---|---|
| Tipo | Web app a pagina singola, ospitata come artifact Claude (iframe sandbox) |
| File | `index.html` (2.472 righe, 427 KB, 139 KB gzip) · `finanza.html` (2.097 righe, 311 KB, 95 KB gzip) |
| Stack | HTML + CSS + JavaScript vanilla, tutto inline. Nessun build, nessun TypeScript, nessun test, nessun lint |
| Dipendenze esterne | Solo Google Fonts (Unbounded + Plus Jakarta Sans) |
| Persistenza | `index.html`: database dell'artifact (`claude.use('db')`, sincronizzato tra dispositivi) con ripiego su `localStorage`. `finanza.html`: `localStorage`, copiato dal ponte di `index.html` nel database come blob unico (`kibby-state`) |
| Funzioni runtime | `db`, `user`, `downloads`, `ui` |
| Entry point | `index.html` → router su `location.hash` (`#carriera`, `#finanza`, `#salute`, `#persona`, `#abitudini`, …). `finanza.html` è caricata in un `<iframe>` dentro l'area Finanza → Cash flow, con uno script che ne sincronizza l'altezza |

### Mappa dei moduli (index.html)
utilità → store (db/localStorage) → definizione sezioni (14 ambiti, schema campi dichiarativo) → calcoli di dominio → agenda → navigazione → hub/ruota → aree e liste → moduli specifici (Allenamento in stile tracker, piano di studi, import estratto conto, Cultura, Relazioni, Viaggi) → ponte con `finanza.html` → abitudini → render → eventi → avvio.

### Flussi principali
1. Hub: voti 0–10 sulla ruota, storico e confronto delle valutazioni.
2. Aree: per ogni ambito, modulo di inserimento + lista con ricerca, filtri, CSV.
3. Inserimento rapido (FAB / tasto N).
4. Finanza: conti, movimenti, ricorrenze, investimenti (motore separato in iframe).
5. Abitudini: griglia giornaliera, serie, modalità vacanza.
6. Backup: JSON, testo, cifrato AES-GCM, PIN di blocco.

## 2. Verifica sui dispositivi (eseguita)

Chromium headless, 5 viewport (320×640, 375×812, 768×1024, 1024×768, 1440×900), tema chiaro e scuro, 5 schermate (Hub, Salute, Finanza, Abitudini, Carriera). Screenshot nella scratchpad di sessione.

| Controllo | Esito |
|---|---|
| Overflow orizzontale | **Nessuno** su tutte le 25 combinazioni |
| Errori JavaScript | **Nessuno** |
| Layout adattivo | Phone: tab bar in basso + pulsante Abitudini in alto. Da 1024 px: sidebar persistente. Tablet verticale: tab bar |
| Target < 44 px | 2–14 per schermata: slider dei voti alti 40 px, schede/filtri alti 42 px |
| Testo < 13 px | 7 regole CSS a 9–11 px (etichette ruota, badge, didascalie) |
| Dark mode | Presente e leggibile; segue il sistema. L'attributo `data-theme` del visualizzatore è gestito solo in parte in `index.html` (2 occorrenze contro 8 in `finanza.html`) |
| Pulsanti senza etichetta | Nessuno |

## 3. Problemi trovati, per impatto

### Alto
1. **`confirm()` usato 11 volte** (7 in index, 4 in finanza), anche su azioni distruttive (scartare un allenamento, cancellare tutti i dati finanziari). Nel visualizzatore Claude `confirm` è bloccato: la conferma restituisce subito `false` (azione impossibile) oppure non compare. Va sostituito con un dialogo interno.
2. **Sincronizzazione di Finanza fragile** *(corretto dopo l'audit iniziale)*. `finanza.html` salva solo nel `localStorage`, ma il ponte in `index.html` copia l'intero stato come un unico blob JSON nella voce `kibby-state` del database e lo ripristina sugli altri dispositivi: vince l'ultimo salvataggio (per timestamp), con un controllo ogni 5 s. Due dispositivi che modificano Finanza nello stesso periodo possono sovrascriversi a vicenda senza avviso.
3. **Due motori in due documenti**: stile, token, icone e utilità duplicati, in più un iframe con sincronizzazione manuale dell'altezza e un ponte `postMessage`/accesso diretto alla finestra. C'è anche una sezione "finanza (vecchia versione)" ancora referenziata accanto al motore nuovo. Fonte di bug e di peso (+95 KB gzip).
4. **Codice non manutenibile**: righe fino a 2.000 caratteri, nomi di 1–3 lettere, stato globale mutabile, 160 assegnazioni `innerHTML` (escape fatto a mano con `esc()`, 270 usi: va verificato che ogni dato importato da backup o CSV passi da lì).

### Medio
5. **Nessun test, lint o tipizzazione**: ogni modifica è a rischio di regressioni.
6. **Render totale a ogni modifica**: ogni snapshot del db ridisegna l'intera vista; con anni di dati (movimenti, allenamenti) le liste crescono senza virtualizzazione né paginazione.
7. **Target touch** sotto i 44 px (slider 40 px, schede 42 px) e **testo a 9–11 px**: sotto il minimo WCAG / HIG.
8. **FAB sopra il contenuto** su telefono: copre campi e pulsanti a fondo schermata (visto sull'Hub a 375 px).
9. **Desktop**: la colonna degli slider dell'Hub è molto lunga (14 ambiti, uno sotto l'altro) mentre la ruota resta a metà altezza; le schermate di area non usano la larghezza in più per un vero master-detail.
10. **Tastiera**: c'è solo `N` (nuovo). Mancano Cmd/Ctrl+F (cerca), Cmd/Ctrl+K (vai a), Esc coerente, frecce nelle tab (`role="toolbar"` senza gestione roving focus).
11. ~~**Tema**: `data-theme` non applicato in modo completo~~ *(corretto dopo l'audit)*: `index.html` usa `light-dark()` con `color-scheme` impostato da `data-theme`, quindi il cambio manuale funziona già.

### Basso
12. Font da Google Fonts con 8 pesi: si possono ridurre a 4–5.
13. `meta claude:search` da aggiornare al nome WHOLE 2.0.
14. `apple-mobile-web-app-capable` è deprecato (usare `mobile-web-app-capable` + manifest), ma nel contesto artifact non ha effetto.

## 4. Vincoli dell'ambiente (importanti per il piano)

- L'app vive come **artifact**: niente service worker, niente `alert/confirm/prompt`, niente finestre native, niente menu di sistema. Le scorciatoie Cmd/Ctrl funzionano solo dentro la pagina, e alcune (Cmd+Q, Cmd+,) sono del browser, non intercettabili.
- Le richieste del brief su **pacchetti per store, menu nativi macOS/Windows, notarizzazione, Windows Narrator su app nativa** presuppongono un'app nativa o un wrapper (Tauri / Capacitor / Electron). Oggi non esiste: sarebbe un progetto a parte.
- I dati: WHOLE 2.0 ha un **database proprio, vuoto**. Per portare i dati dall'originale basta usare «Scarica file» in WHOLE e «Importa backup» in WHOLE 2.0. I dati di Finanza dell'originale stanno nel `localStorage` del browser e potrebbero non essere visibili nella copia.

## 5. Piano di intervento proposto

Passi piccoli, un commit ciascuno, verifica automatica (Playwright a 5 larghezze, chiaro/scuro) dopo ogni passo.

| # | Passo | Area | Rischio |
|---|---|---|---|
| 1 | Dialogo di conferma interno al posto di `confirm()` | Bug / a11y | Basso |
| 2 | Token di design unici (colori semantici, scala tipografica a 5 stili, spaziature 8 pt, raggi, durate) e breakpoint in un solo punto: compact < 600, regular 600–1024, expanded > 1024 | Design system | Medio |
| 3 | Target ≥ 44 px, testo ≥ 13 px, focus visibile ovunque, contrasto verificato ≥ 4.5:1 in chiaro e scuro, `data-theme` completo | A11y | Basso |
| 4 | FAB che non copre il contenuto (padding di fondo + spostamento sopra la tab bar), safe area iOS | Responsive | Basso |
| 5 | Desktop/tablet orizzontale: Hub a due colonne bilanciate (ruota sticky), aree in master-detail (lista + dettaglio), larghezza di lettura limitata | Responsive | Medio |
| 6 | Tastiera: Cmd/Ctrl+K vai a, Cmd/Ctrl+F cerca nella sezione, `/` cerca, Esc chiude, frecce nelle tab, pannello «Scorciatoie» (`?`) | Input | Basso |
| 7 | **Unificare Finanza** nel documento principale: un solo motore, stessi token, dati nel database sincronizzato, migrazione automatica dal `localStorage` | Architettura | **Alto** |
| 8 | Ristrutturare il codice in moduli ES separati (`js/store.js`, `js/domain/*.js`, `js/ui/*.js`, `css/*.css`) pubblicati come file dell'artifact, con JSDoc + `// @ts-check` per la tipizzazione senza build | Architettura | Alto |
| 9 | Render mirato per vista + liste lunghe paginate o virtualizzate | Performance | Medio |
| 10 | Test: unitari sulla logica di dominio (calcoli finanza, serie abitudini, CSV) con `node:test`; visivi Playwright a 3 larghezze × 2 temi; controllo a11y con axe-core; ESLint + Prettier | Qualità | Basso |
| 11 | Metriche prima/dopo: peso trasferito, tempo al primo render, tempo di render con 5.000 voci | Performance | — |

Non inclusi finché non lo decidi: wrapper nativo (Tauri/Capacitor), pubblicazione sugli store, cambio di framework.

## 6. Matrice di verifica (stato attuale)

Legenda: ✅ ok · ⚠️ da migliorare · ❌ problema

| Schermata | Telefono | Tablet | Desktop macOS* | Desktop Windows* |
|---|---|---|---|---|
| Hub | ⚠️ FAB copre, target 40 px | ✅ | ⚠️ colonne sbilanciate | ⚠️ idem |
| Area (es. Carriera, Salute) | ⚠️ target 42 px | ✅ | ⚠️ niente master-detail | ⚠️ idem |
| Finanza | ⚠️ iframe, sync a blob unico | ⚠️ idem | ⚠️ idem | ⚠️ idem |
| Abitudini | ✅ | ✅ | ✅ | ✅ |
| Conferme distruttive | ❌ `confirm()` | ❌ | ❌ | ❌ |
| Tastiera | n/a | ⚠️ | ⚠️ solo N | ⚠️ solo N |

\* Verificato in Chromium. Safari (WebKit) e Firefox non sono ancora stati provati.


> Stato dopo l'intervento: vedi `docs/REPORT.md`.
