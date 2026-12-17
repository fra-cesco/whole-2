# WHOLE 2.0 — Resoconto dell'intervento

L'originale **WHOLE** non è stato toccato. Tutto il lavoro è su **WHOLE 2.0**: https://claude.ai/artifact/FCwBQK1eSEDLQoHfbzHHca

Scelte concordate: resta una web app (niente wrapper nativo né store), Finanza unita all'app **mantenendo la sincronizzazione esistente**, refactor in moduli, consegna sull'artifact.

## 1. Cambiamenti principali

### Architettura
- `index.html` (2.472 righe in un solo blocco) diviso in `css/app.css` e 18 file JS per area: `js/core` (utilità, store, breakpoint), `js/domain` (schema delle sezioni, calcoli), `js/ui` (navigazione, hub, aree, dialoghi, tastiera), `js/features` (Allenamento, Studio, Salute, Abitudini, Finanza…). La divisione è meccanica: gli screenshot sono identici al pixel rispetto all'originale su tutte le 60 combinazioni provate.
- **Finanza unita**: l'`iframe` con `finanza.html` è sparito. Il motore vive in `js/features/finanza/engine.js` dentro una funzione con scope privato (nessuna variabile globale condivisa); i suoi stili valgono solo dentro `#fin`, e quelli dell'app la escludono. Sono stati eliminati il ridimensionamento dell'iframe, il rilevamento degli overlay, la copia del tema e il controllo ogni 5 secondi: ora i salvataggi passano da un hook diretto.
- Sincronizzazione di Finanza **invariata**: blob `kibby-state` nel database, vince l'ultimo salvataggio.
- Rimosso il codice morto: due blocchi `if(0){…}` nell'agenda e il file `finanza.html`.

### Bug corretti
- **`confirm()` bloccato dal visualizzatore**: 11 conferme (sostituire, scartare o eliminare un allenamento, rigenerare le schede del Trainer, cancellare i dati di Finanza dopo un PIN dimenticato) oggi non funzionavano. Le sostituisce un dialogo interno (`js/ui/ask.js`).
- **Importi con il separatore delle migliaia**: `1.234,50` veniva salvato come 1,23 €, sia nel Movimento veloce sia in tutti i campi in euro dei moduli.

### Responsive e input
- Breakpoint in un unico punto (`js/core/bp.js`): compact < 600, regular 600–1023, expanded ≥ 1024; attributo `data-size` su `<html>`.
- Desktop: il pannello dei voti dell'Hub resta visibile mentre scorri, con uno scorrimento suo.
- Spazio in fondo alle pagine, così l'ultimo contenuto non resta sotto il pulsante + o sotto la tab bar.
- **Tastiera**:
  - ⌘K / Ctrl+K apre «Vai a…», per saltare a una qualunque delle ~90 sezioni;
  - `/` oppure ⌘F / Ctrl+F cerca nella sezione aperta;
  - `?` mostra la guida alle scorciatoie;
  - le frecce e Home/Fine spostano tra le schede;
  - `N` (già presente) aggiunge velocemente.
- Su telefono una lente nella barra in alto apre «Vai a…».

### Design system e accessibilità
- Token: scala tipografica, spaziature su griglia da 8, raggi, durate e curve delle animazioni, target da 44 px.
- I colori delle aree hanno varianti con contrasto ≥ 4.5:1 per il testo e per i pulsanti pieni, in chiaro e in scuro.
- Tutti i target interattivi sono ≥ 44 px (caselle e radio ≥ 24 px); nessun testo è sotto i 12 px; il focus è visibile e uniforme.
- In Finanza: colori entrate/uscite leggibili, select con etichetta, target da 44 px.

### Performance
- `of()` (le voci di una sezione) leggeva tutte le voci a ogni chiamata: ora usa un indice per sezione.
- Il motore, il markup e il CSS di Finanza si scaricano solo alla prima apertura di Finanza.

### Test e qualità
- `npm run verify` = lint + test + controllo visivo e di accessibilità.
- 12 test: logica di dominio (date, importi, escape, indice, media del libretto, CSV, liquidità di Finanza) ed end-to-end (dialoghi di conferma, tastiera, Finanza: inserimento e ripristino da sync).
- ESLint 9: 0 errori. Restano 25 avvisi di stile (escape superflui, `==`).
- `tools/check.js`: 5 larghezze × 2 temi × 8 schermate, con axe-core (WCAG 2.2 AA).

## 2. Matrice di verifica

Chromium headless (controllo automatico) più il visualizzatore reale di Claude (Hub e Finanza su desktop).

| Schermata | Telefono 320/390 | Tablet 768 / 1024 | Desktop 1440 (Windows) | Desktop 1440 (macOS) |
|---|---|---|---|---|
| Hub | ✅ | ✅ | ✅ | ⚠️ |
| Carriera / Salute / Persona | ✅ | ✅ | ✅ | ⚠️ |
| Finanza (Panoramica, Movimenti) | ✅ | ✅ | ✅ (anche nel visualizzatore reale) | ⚠️ |
| Abitudini | ✅ | ✅ | ✅ | ⚠️ |
| Conferme distruttive | ✅ | ✅ | ✅ | ⚠️ |
| Tastiera | n/a | ✅ | ✅ (Ctrl) | ⚠️ (⌘ previsto, non provato) |

✅ = nessun overflow, nessun errore JS, 0 target < 44 px, 0 violazioni axe, in chiaro e in scuro.
⚠️ = non provato su Safari/WebKit: in questo ambiente c'è solo Chromium. Le funzioni CSS usate (`light-dark()`, `color-mix()`, `:where()`, `dvh`) sono supportate da Safari 17.5+ e da Firefox 120+.

## 3. Metriche prima / dopo

CPU rallentata ×4, per simulare un telefono di fascia media.

| Scenario | Prima | Dopo |
|---|---|---|
| Avvio con 5.000 voci (phone) | 1.322 ms | ~750–910 ms |
| Ritorno all'Hub con 5.000 voci | 683–720 ms | **150–190 ms** |
| Apertura di un'area con 5.000 voci | 357–364 ms | 210–260 ms |
| Avvio a vuoto | 556–939 ms | 640–720 ms (nel rumore della misura) |
| Peso all'avvio | 427 KB | 451 KB (+ 315 KB di Finanza solo quando la apri, come prima con l’iframe: 311 KB) |
| Violazioni di contrasto (axe) | 25 combinazioni | 0 |
| Target < 44 px (somma) | 536 | 0 |
| Testi < 12 px | presenti (9–11 px) | 0 |

I tempi variano del ±15% tra un'esecuzione e l'altra.

## 4. Come eseguire

```bash
cd whole2
npm install            # solo strumenti di sviluppo: ESLint, axe-core
npm run verify         # lint + test + controllo visivo/a11y
npm run perf           # metriche con 5.000 voci di prova
node tools/check.js    # screenshot in out/check/ e report.json
```

Per provare l'app in locale serve un server statico qualunque sulla cartella (es. `npx serve .`). Senza il visualizzatore di Claude l'app usa `localStorage` al posto del database. Su telefono, tablet e computer si apre dall'artifact nell'app o nel browser.

## 5. Suggeriti ma non implementati

| Priorità | Intervento | Perché |
|---|---|---|
| Alta | Sync di Finanza per voce invece che a blob unico | Oggi due dispositivi che modificano Finanza nello stesso periodo si sovrascrivono senza avviso |
| Alta | Prova su Safari (iPhone, iPad, Mac) e Firefox | Qui c'era solo Chromium |
| Media | Render mirato per vista e liste lunghe paginate | Le aree con migliaia di voci ridisegnano ancora tutta la lista |
| Media | Portare il resto del CSS sui token | Molte regole hanno ancora valori scritti a mano; i token oggi coprono tipografia, target, contrasto e focus |
| Media | Tipizzazione con JSDoc + `// @ts-check` | Gli script condividono lo scope globale: il passo successivo è passare a moduli ES con import espliciti |
| Bassa | Tastierino di Finanza che non copre il pulsante «Aggiungi» | Comportamento già presente nell'originale |
| Bassa | Wrapper nativo (Tauri / Capacitor) per store e menu di sistema | Escluso per scelta in questa fase |
