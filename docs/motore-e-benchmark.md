# Motore locale e controllo della qualità

## Pipeline

1. Conservazione dell'input originale nella bozza.
2. Normalizzazione di spazi, marcatori di elenco e artefatti HTML semplici.
3. Suddivisione in evidenze con fonte testuale, categoria, orari espliciti, negazione, incertezza, tema e fase.
4. Riscrittura di clausole interamente riconosciute con formulazioni controllate; fallback conservativo per le altre.
5. Applicazione del dizionario con confini di parola e sostituzioni letterali.
6. Nelle risposte guidate: risoluzione delle condizioni e selezione delle formulazioni configurate.
7. Composizione in paragrafi nella sequenza di origine, senza inventare cronologia.
8. Rimozione delle sole duplicazioni testuali esatte, segnalazione di incoerenze ed espressioni da evitare.
9. Output e note di revisione separati.

Il riconoscimento di un tema non autorizza inferenze: pioggia e bassa affluenza non implicano un legame causale; affluenza e interesse non sono vendite. Un orario di calo non viene assegnato automaticamente a un ricambio lento riferito separatamente. Le risposte non rilevate e non applicabili non producono affermazioni negative.

Il sistema non è un LLM, non apprende automaticamente dalle correzioni e non comprende Markdown arbitrario come nuove regole. La lunghezza locale modifica la distribuzione dei paragrafi, senza tagliare fatti o gonfiare il contenuto. Le formulazioni guidate possono essere variate nell'editor. I passaggi liberi complessi possono restare molto simili all'input e richiedere revisione umana o AI.

## Materiale fornito

Gli originali sono conservati soltanto nella copia di lavoro locale, esclusi dal repository e dalla build. Non sono caricati nell'archivio dell'utente e non costituiscono fatti di nuove attivazioni. Sono stati usati per individuare temi ricorrenti: affluenza e fasi, ricambio, condizioni ambientali, posizione del desk, disponibilità all'interazione, app e design, referenze, Polaroid, Body Mist e pochette.

Incongruenze escluse dalle regole:

- Appunti duplicati.
- Report parziali, senza sezione Format: non colmata con fatti presunti.
- Titolo Format e Experience duplicato.
- Incongruenze tra date dell’intestazione e del corpo: nessuna correzione arbitraria della data.
- Espressioni dettate come «5 minuti di ritardo limitati» non convertite automaticamente in una specifica tecnica.
- Profili aromatici della scheda non trasferiti nei feedback e compatibilità non dedotte.
- Causalità o successi operativi non esplicitamente documentati negli appunti non promossi a modelli da ripetere.

## Benchmark riproducibile

Per ogni caso conservare quattro risultati distinti: motore locale da testo libero, motore locale da risposte strutturate, provider AI (se autorizzato), report revisionato dall'utente. Non trattare gli esempi storici come verità approvate in ogni dettaglio.

Valutare su scala 0–2: fatti preservati, informazioni mancanti o inventate, negazioni/incertezza, cronologia, grammatica, registro, ripetizioni e leggibilità. Un solo fatto inventato sostanziale impedisce l'approvazione, anche se il testo è scorrevole. La lunghezza non è un punteggio da massimizzare.

I test automatici verificano casi circoscritti: negazioni, zero, singolare/plurale, orari, incoerenze, condizioni annidate, referenze deselezionate, isolamento dei prompt e dati mancanti. Non dimostrano l'assenza universale di errori semantici. Le correzioni raccolte devono essere revisionate prima di cambiare regole o formulazioni.

## Confronto privato tra la 0.9.1 e il branch 1.0

Dalla radice del branch di sviluppo installare le dipendenze con `npm ci`. Preparare un secondo checkout del commit di riferimento, anch’esso con le dipendenze installate. Eseguire:

```sh
git worktree add --detach ../ploom-baseline-091 7446d52
npm ci --prefix ../ploom-baseline-091
node scripts/benchmark-offline.mjs /percorso/backup.json ../ploom-baseline-091
```

Lo script convalida il backup e seleziona i report completati da appunti con skill locale. Ricostruisce le due bozze con le stesse impostazioni e la stessa variante. Scrive nel percorso ignorato `output/confronto-*/` una scheda privata in Markdown e una chiave separata. Il backup e il testo salvato restano intatti. La scheda contiene appunti di lavoro e va conservata privatamente.

Per la lettura in cieco aprire solo `scheda.md`. Ogni caso contiene gli appunti e le bozze A e B in ordine casuale. Su bozze differenti misurare i secondi di revisione e segnare i fatti omessi, alterati o aggiunti. Valutare naturalezza e chiarezza da 1 a 5. Annotare se la seconda lettura è stata facilitata dal ricordo della prima. Consultare `chiave.json` dopo la valutazione. Calcolare separatamente le mediane sui casi differenti e indicare quanti casi erano identici. Con tutte le bozze identiche, il campione non misura un vantaggio di scrittura.

## Confronto M4

Il file [it-reportage-1.json](../public/lingua/it-reportage-1.json) contiene 12 formulazioni sintetiche originali del progetto e pesa 1.560 byte prima della compressione. Ogni regola richiede la sezione corretta e il riconoscimento del passaggio intero. Sono ammessi spazi, maiuscole, punteggiatura finale e alcuni prefissi temporali. Negazioni, quantità aggiuntive e citazioni impediscono l’applicazione di una regola positiva per semplice somiglianza. La versione e l’impronta del file scaricato sono fissate nel client. Il file usa terminatori LF anche su Windows.

Il prototipo Smart seleziona nel Worker le regole pertinenti dello stesso pacchetto. Il browser gestisce resa, dizionario, memoria di stile e fonti. Per gli appunti liberi, selezionando Smart e confermando, vengono inviati fino a 500 frammenti di massimo 241 caratteri ciascuno, insieme alla sezione. Il testo può contenere dettagli personali scritti nelle note. Sono esclusi i passaggi già formulati da M1, quelli associati a una domanda, l’archivio, i contatori separati, le impostazioni e le credenziali. Il Worker applica limiti di origine, dimensione e frequenza e risponde con cache disabilitata. Il timeout è di 8 secondi. Dopo un errore puoi scegliere il motore locale. Una risposta arrivata a bozza modificata viene scartata.

### Riproduzione

Dalla radice del progetto, dopo `npm ci`, avviare l’emulatore in un terminale.

```sh
npm run worker:dev -- --local --ip 127.0.0.1 --port 8787 --var SMART_PREVIEW:true
```

In un secondo terminale, con shell POSIX, eseguire il benchmark. Attendere il rinnovo della finestra di 15 richieste al minuto prima di ripetere la misura.

```sh
node scripts/benchmark-m4.mjs
export VITE_SMART_ENDPOINT=http://127.0.0.1:8787/api/smart
npm run build
M4_LOCAL_WORKER=true npm run test:e2e
```

La prova del browser con Wrangler usa la porta 4173. I casi di timeout e risposta tardiva utilizzano risposte simulate. Per una build standard rimuovere la variabile `VITE_SMART_ENDPOINT` prima di compilare. Il Worker standard tiene disabilitato il percorso Smart.

Eseguendo `node scripts/benchmark-m4.mjs /percorso/backup.json` si confrontano esclusivamente in memoria le bozze locali con e senza pacchetto sugli appunti completati. Il comando restituisce solo conteggi aggregati.

### Risultati

Nelle 12 prove sintetiche ricavate dalle regole, tutte le bozze con pacchetto differiscono dalla base e coincidono con Smart. Mediana osservata nella macchina di sviluppo, con un passaggio per caso e pacchetto già caricato, 0,46 ms in locale e 12,51 ms con richiesta HTTP a Wrangler sulla stessa macchina. Sono misure di generazione e trasporto. La revisione editoriale e la latenza su telefono richiedono prove separate.

Sui quattro report completati da appunti del campione privato, zero testi cambiati fra base e pacchetto. La misura sintetica verifica l’esecuzione delle regole. La copertura delle dettature reali rimane da ampliare. La scelta attuale è offrire il download facoltativo e mantenere il Worker in prova.

## Grammatica e corpus M5

Il modulo [italian.ts](../src/engines/italian.ts) riconosce proposizioni complete. Mantiene il legame tra oggetto, gruppo e giudizio. Ad esempio, «a due persone è piaciuta la presa» e «a tre persone non è piaciuta la presa» possono diventare «La presa è piaciuta a due persone, mentre a tre persone non è piaciuta». L’editor conserva le due fonti. Un giudizio attenuato come «non è piaciuta molto» resta separato. Per le frasi fuori copertura prosegue il percorso di revisione prudente del motore.

Il [generatore di test](../tests/fixtures/italian-corpus.ts) combina 432 giudizi, 72 azioni e 144 sequenze con orari o fasi, per 648 input sintetici distinti. I vincoli di ogni record includono elementi da preservare e termini esclusi. Le due varianti danno 1.296 generazioni locali. Il corpus è originale e viene eseguito da Vitest. Le combinazioni derivano da schemi comuni, quindi il conteggio misura la copertura dei costrutti programmati.

Per confrontare la versione 1.7.0 con la versione corrente, preparare la baseline nella cartella ignorata dal controllo di versione, dalla radice del progetto con dipendenze installate e shell POSIX.

```sh
mkdir -p tmp/m4-reference
git archive 38db057 src skills | tar -x -C tmp/m4-reference
node scripts/benchmark-offline.mjs /percorso/backup.json tmp/m4-reference
```

Per ciascun report il comando calcola la distanza di Levenshtein sulle parole tra ogni sezione generata e la corrispondente sezione salvata. Somma le distanze delle tre sezioni, ignorando punteggiatura e maiuscole. Se una coppia di sezioni richiede più di 25 milioni di confronti, restituisce `null` per quella misura. Le differenze di stile e gli errori fattuali hanno lo stesso peso in questa metrica. La valutazione della fedeltà richiede un controllo separato sugli appunti. I tempi di revisione vanno misurati durante l’uso.

## Dettatura e confronto M6

Nel motore 1.9.0 [discourse.ts](../src/engines/discourse.ts) riconosce le azioni del team, gli spostamenti, le soste e le prove con valutazione. [italian.ts](../src/engines/italian.ts) conserva il connettivo causale dichiarato e le ipotesi circoscritte alla proposizione. Quando manca una corrispondenza completa, rimane disponibile il percorso prudente con alcune correzioni di dettatura. La struttura del report e del backup resta invariata.

Il collegamento fra una prova e un giudizio richiede un solo oggetto noto, accordo di genere e numero e nessun testo interposto. Anche con queste precauzioni il soggetto sottinteso può essere diverso. In **Fonti** controllare entrambe le frasi. Per i testi standard ed estesi una fase esplicita, per esempio «A fine serata», può aprire un paragrafo dopo almeno 18 parole.

### Cosa aggiunge Smart

Il [Worker](../worker/italian-review.ts) parte dalle 12 regole M4. Un lessico italiano redatto per il progetto combina il gruppo, la richiesta, l’eventuale reazione e le obiezioni sul prezzo. Mantiene separati intenzione, prova e acquisto. Il client reinserisce l’orario e può ricostruire la formulazione dalle regole salvate con il report. Restano i limiti M4 di 500 frammenti, 241 caratteri per frammento e 150 regole restituite. Le regole di base hanno priorità. Un frammento troppo lungo resta sul dispositivo. Nessun dataset esterno o servizio aggiuntivo.

L’editor confronta il testo con quello ottenuto a parità di variante e preferenze locali, incluso il pacchetto se installato. Una differenza può dipendere anche da una regola M4 quando il pacchetto manca. L’avviso indica quali sezioni differiscono, senza stimare la qualità.

### Ripetere le prove

- `npm test` controlla anche 108 combinazioni di pause, ipotesi, orari e partecipazione in due varianti, 24 combinazioni di prova e giudizio, casi ambigui e limiti del Worker.
- `node scripts/benchmark-m6.mjs` stampa il [confronto sintetico](confronto-m6.md) con il pacchetto installato. Per verificare l’integrazione HTTP eseguire le prove Playwright con Wrangler come in M4.
- `node scripts/benchmark-m6.mjs /percorso/backup.json` esegue le stesse funzioni in memoria sul computer, senza invio HTTP. Stampa soltanto il numero di report completati, confrontabili e diversi. Non misura la latenza del servizio.
- Per confrontare M5 e M6 creare una cartella vuota con `mkdir -p tmp/m5-reference`, estrarre `git archive 288faaa src skills | tar -x -C tmp/m5-reference` ed eseguire `node scripts/benchmark-offline.mjs /percorso/backup.json tmp/m5-reference`. Conservare localmente schede e chiavi private.
