# WHOLE · server di sincronizzazione

Tiene aggiornati i dispositivi di una persona, i gruppi di spesa e i conti condivisi di WHOLE 3.0. Gira su Cloudflare Workers, con un piccolo archivio separato (Durable Object) per ogni «stanza».

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/fra-cesco/whole-2/tree/main/server)

## Che cosa vede e che cosa no
| Dato | Sul server |
|---|---|
| Voci, importi, nomi di persone, gruppi, conti, sezioni e dispositivi, foto | Solo cifrati (AES-GCM 256). La chiave nasce sul dispositivo e non arriva mai qui |
| Identificativo della stanza e delle voci | Codici casuali o impronte, senza significato |
| Ora dell'ultima modifica di ogni voce e codice del dispositivo che l'ha fatta | In chiaro |
| Numero e dimensione delle voci | In chiaro |
| Accessi di una stanza: ruolo (proprietario, modifica, sola lettura), data di ingresso, ultimo uso (aggiornato al massimo ogni 12 ore) | In chiaro |
| Chiave d'accesso di ogni dispositivo | Solo la sua impronta SHA-256 |
| Indirizzo IP | Usato al momento per limitare le richieste, mai salvato da questo codice. Cloudflare lo tratta come fornitore di rete |

Una stanza non contiene il nome dell'account né dice quali altre stanze usa la stessa persona. Chi gestisce la rete potrebbe però intuirlo dagli indirizzi IP. Non ci sono notifiche push, statistiche né registri delle richieste (`observability` spento).

Anche ogni persona della rubrica è una stanza: contiene, cifrati, i due nomi, un identificativo casuale per persona e gli inviti. Un codice mai usato lascia una stanza vuota, che l'app elimina dopo 7 giorni.

## Dove e per quanto
- I Durable Object sono creati con giurisdizione `eu`: archivio ed esecuzione restano nell'Unione europea. Il primo punto di ingresso della rete può essere altrove.
- Codici di invito: 30 minuti per un dispositivo, 7 giorni per gruppi e conti, una volta sola.
- Una stanza che nessuno apre da circa un anno si cancella da sola (controllo ogni 30 giorni).
- «Spegni e cancella» ed «Elimina l'account» svuotano subito l'archivio della stanza. Se manca la rete, l'app riprova alla prossima apertura su quel dispositivo. Cloudflare può conservare per un periodo limitato le copie tecniche per il ripristino (30 giorni, secondo la sua documentazione).
- Le voci eliminate restano come segnaposto cifrati, senza contenuto, finché esiste la stanza.

## Revoche
- Chi viene tolto non può più leggere né scrivere. Quello che ha già ricevuto resta sul suo dispositivo.
- La chiave di cifratura della stanza non cambia dopo una revoca: chi è stato tolto la conosce ancora, ma non può più scaricare i dati cifrati. Quando si scollega un dispositivo cambiano le chiavi d'accesso ai gruppi e ai conti.
- La sola lettura è imposta qui, non dall'app.
- Nessuno può recuperare le chiavi: chi perde tutti i dispositivi riparte da un backup.

## L'app
`public/` contiene una copia di prova di WHOLE 3.0, servita allo stesso indirizzo del server (`/`). È generata: non si modifica qui. Si prende dai sorgenti di WHOLE 3.0 dopo `node tools/set-sync.js <indirizzo>`, `npm run legal` e `npm run sw`. I percorsi `/v1/…` restano del server.

## Provarlo in locale
`npm ci`, poi `npx wrangler dev --var JURISDICTION:` (la giurisdizione non esiste in locale).
