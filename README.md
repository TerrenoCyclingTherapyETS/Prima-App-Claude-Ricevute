# Terreno – Ricevute

App per registrare i pagamenti (contanti o bonifico) ed emettere ricevute PDF da inviare via email.
Terreno Cycling Therapy ETS.

**App online:** https://terrenocyclingtherapyets.github.io/Prima-App-Claude-Ricevute/

## Installare su Android
1. Apri il link qui sopra con **Chrome**.
2. Tocca **"Installa l'app sul telefono"** (oppure menu ⋮ → *Installa app*).
3. Apri l'app dall'icona TERRENO.

## Funzioni
- **Riepilogo**: totale incassato, contanti/bonifico, incassi per mese, confronto con l'anno precedente, ricevute da inviare.
- **Nuovo**: numero progressivo continuo, data pagamento, importo, contanti/bonifico, nominativo, email, causale (Quota associativa, Erogazione liberale, Merchandising).
- **Calendario**: pagamenti giorno per giorno.
- **Archivio**: ricerca, filtri, invio PDF, esportazione Excel (ricevute + nominativi).
- **Impostazioni**: intestazione, testi email (generale e per causale), backup e ripristino.

## Dati
Le ricevute sono salvate **solo sul telefono** di chi usa l'app, non in questo repository.
Fare periodicamente **Impostazioni → Scarica backup**.

## Struttura
Tutti i file dell'app sono nella cartella principale: `index.html` (l'app), `sw.js` (funzionamento offline),
`manifest.webmanifest` (installazione), librerie `jspdf.umd.min.js` e `xlsx.full.min.js`, carattere `bebas.woff2`, logo e icone.
Per aggiornare l'app di solito basta sostituire `index.html`.
