# WHOLE 2.0

App personale "life OS": ruota della vita, agenda, carriera e studio, finanza, salute e allenamento, abitudini.
Web app installabile: funziona su telefono, tablet e computer, anche offline dopo la prima apertura.

## Aggiungerla alla schermata Home

Apri l'indirizzo di GitHub Pages del repository, poi:
- **iPhone / iPad (Safari)**: Condividi → *Aggiungi alla schermata Home*
- **Android (Chrome)**: menu ⋮ → *Installa app* (o *Aggiungi a schermata Home*)
- **Mac / Windows (Chrome o Edge)**: icona *Installa* nella barra degli indirizzi; su Mac con Safari: File → *Aggiungi al Dock*

## Dove stanno i dati

Aperta da GitHub Pages l'app salva i dati **solo su quel dispositivo** (nel browser). Non c'è sincronizzazione tra dispositivi:
per spostare i dati usa *Backup dei dati* nell'Hub (Scarica file / Importa backup). Dentro Claude, invece, i dati si sincronizzano con il tuo account.

## Sviluppo

```bash
npm install
npm run verify   # lint + test + controllo visivo/accessibilità
npm run sw       # rigenera sw.js: da fare dopo ogni modifica, prima del push
```

Diagnosi e piano: `AUDIT.md` · Resoconto dell'intervento: `docs/REPORT.md`.
