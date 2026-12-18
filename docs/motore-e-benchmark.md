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
