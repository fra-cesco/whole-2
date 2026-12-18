# WHOLE 2.0 · istruzioni per chi ci lavora

## Regola principale: le sezioni comunicano
Ogni dato inserito in una sezione deve arrivare ovunque serva, senza doverlo scrivere due volte.
- Una spesa o un pagamento registrato in una sezione (debiti, casa, auto, salute, viaggi, gruppi…) diventa un movimento
  `leaf:'movimenti'` con `src:<id della voce>` e id stabile (`mv-<id>` o `mv-<id>-<AAAA-MM>`): così finisce in Finanza → Movimenti
  (`kbMirror` in js/features/finanza-bridge.js) e sparisce se si elimina la voce di origine (`linkedOf`).
- Mai registrare due volte la stessa cosa: usa id deterministici e controlla anche i movimenti già presenti in Finanza.
- Scadenze → `due` della sezione (agenda); totali → funzioni in js/domain/calc.js usate da hub, patrimonio e riepiloghi.
- Prima di chiudere un lavoro chiediti: questo dato compare in Finanza, nell'agenda, nei totali e nell'hub dove ci si aspetta?

## Lavoro
- Non toccare mai l'artifact originale «WHOLE»: si lavora solo su «WHOLE 2.0» e su github.com/fra-cesco/whole-2.
- Dopo ogni modifica: `npm test`, `npx eslint .`, `node tools/check.js`, poi `node tools/build-sw.js`, commit e push su main,
  e aggiornamento dei file cambiati nell'artifact WHOLE 2.0.
- Campi numerici: input di testo con `inputmode="decimal"` (la virgola decimale deve funzionare su Android), lettura con `calcV`.
