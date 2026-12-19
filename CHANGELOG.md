# Changelog

## 1.0 in sviluppo — M6

- Motore 1.9.0. Gestione delle cause dichiarate prima o dopo l’azione, delle ipotesi relative all’affluenza e delle sequenze di attività con orari indicativi. Nuovi capoversi ai cambi di fase nei report standard ed estesi.
- Collegamento fra prova e giudizio su un solo oggetto noto. Conservazione dei due riferimenti originali in Fonti e richiesta di chiarimento sui pronomi ambigui.
- Revisione di ripetizioni, grafie, punteggiatura e alcuni incisi redazionali nelle dettature. Il testo originale resta negli appunti.
- Smart sperimentale. Composizione nel Worker di richieste e reazioni esplicite tramite un lessico italiano del progetto. Avviso nell’editor con le sezioni che differiscono dalla generazione locale a parità di variante e preferenze.
- Prove di regressione per 108 dettati in due varianti, 24 combinazioni di prova e giudizio, filtri del Worker e consultazione offline delle fonti. Aggiunto il confronto M6 ripetibile e il riferimento M5 per la scheda privata.
- Formato dei backup, archivio, provider, pacchetto scaricabile e configurazione di produzione invariati.

## 1.0 in sviluppo — M5

- Motore 1.8.0. Accordi delle forme di gradimento con genere e numero, gestione del gruppo che ha espresso il giudizio, della negazione e dell’intensità.
- Composizione di proposizioni con fasi e orari espliciti, revisione di alcuni dettati lunghi e normalizzazione della grafia di nomi e referenze. Collegamento di due pareri opposti sullo stesso oggetto alle due fonti.
- Corpus sintetico eseguibile di 648 casi in due varianti. Test di regressione per forme incerte, dettagli residui, confronti e consultazione offline da browser.
- Confronto privato in cieco con M4 o 0.9.1 e calcolo della distanza in parole dal testo salvato.

## 1.0 in sviluppo — M4

- Motore 1.7.0 e pacchetto facoltativo `it-reportage-1` con 12 formulazioni italiane originali per appunti, applicabili anche con orari e fasi esplicite. Scaricamento con controllo di versione, impronta e schema. Gestione e rimozione nelle impostazioni.
- Prototipo Smart nel Worker esistente, attivabile per prove. L’editor chiede conferma prima di inviare frammenti. Il Worker seleziona le regole e il dispositivo compone la bozza. Aggiunti timeout di otto secondi e controllo delle modifiche intervenute durante richieste Smart e AI.
- Indicazione del motore per sezione e ricostruzione delle fonti Smart con le regole restituite. Campi facoltativi per i backup v1. Le sezioni dei report precedenti prive di metadati continuano ad aprirsi.
- Benchmark ripetibile del Worker locale e del pacchetto, verifica degli aggiornamenti falliti e dei percorsi offline, test dell’integrazione col browser.

## 1.0 in sviluppo — M3

- Motore offline 1.6.0. Tre coppie di formulazioni in apertura di frase permettono di ricordare scelte di stile tramite conferma esplicita nella finestra di correzione. La memoria conserva identificatore della coppia, variante e stato di attivazione.
- Anteprima della sostituzione e applicazione ai passaggi prima della composizione del report. Le fonti originali rimangono consultabili. Disattivare una scelta ripristina la resa di base alla generazione successiva.
- Gestione delle preferenze in Impostazioni, con modifica, sospensione, eliminazione, esportazione JSON e importazione con anteprima.
- Salvataggio in una transazione IndexedDB per testo corretto, revisione, esempio di correzione ed eventuale scelta di stile. Il backup v1 include le preferenze nelle impostazioni. Gli archivi precedenti si aprono con memoria vuota.

## 1.0 in sviluppo — M2

- Motore locale 1.5.0. Ogni passaggio collega testo e fonti correnti anche in presenza di deduplicazione, referenze e relazioni tra risposte guidate.
- Consultazione delle fonti direttamente dall’editor, con estratto evidenziato degli appunti e verifica della corrispondenza della sezione dopo modifica, rigenerazione o ripristino.
- Nuove rese per successioni esplicite tra postazioni, giudizi con quantità e accordi grammaticali. Composizione dei paragrafi sensibile ai cambi di tema. Domande facoltative sui giudizi privi di referente.
- Scheda privata A/B riproducibile con baseline 0.9.1, input identici e ordine casuale. Il formato del backup resta v1.

## 1.0 in sviluppo — M0 e M1

- Registrata la risposta 0.9.1 sui nove scenari del piano, con due input per la coppia sulla negazione. Aggiunto un backup sintetico prodotto dal vecchio codice.
- Il motore 1.4.0 restituisce le fonti per gli appunti liberi con sezione originale e intervalli. Riconosce alcuni cambi di fase, riscontri opposti sui gadget, confronti relativi, obiezioni sul prezzo e conteggi di commenti. Conserva nel testo i passaggi residui.
- Aggiunti avvisi per riferimenti a serate precedenti, destinazioni di sezione suggerite, oggetto del prezzo mancante e divergenze tra contatori e conteggi numerici isolati di vendite o trial.
- Le evidenze sono calcolate alla generazione. Formato backup v1 e schema IndexedDB restano compatibili. Il nuovo test browser verifica generazione, modifica manuale e recupero dopo la riapertura in modalità offline.

## 0.9.1 — 2026-12-02

- Nome Ploom Reportage, icona fornita dall’utente e palette boreale chiara/scura.
- Loghi provider e mini tutorial con avanzamento salvato.
- Collegamento Airtable e precompilazione dei tre campi delle note, con copia alternativa.
- Build GitHub Pages con percorsi PWA relativi; originali personali esclusi dal repository.

## 0.9.0 — 2026-12-02

- Prima implementazione della PWA React/TypeScript con archivio locale e tema adattivo.
- Appunti, questionario condizionale configurabile, motore locale, prompt e importazione AI.
- Revisioni, correzioni, ricerca, filtri, duplicazione, backup ed esportazioni.
- Skill Ploom originale e glossario iniziale integrati; esempi storici conservati separatamente.
- Adapter e gateway per Gemini, Groq, OpenAI e Anthropic, credenziali di sessione e tutorial.
- Test unitari, integrazione IndexedDB, mock provider e flussi browser desktop/mobile/offline.
- Distribuzione predisposta per Cloudflare Pages e Workers; pubblicazione e collaudo con API reali ancora da eseguire.
