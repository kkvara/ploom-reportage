# Usare Ploom Reportage

Apri [Ploom Reportage](https://kkvara.github.io/ploom-reportage/) sul telefono. Per la prima serata puoi usare le domande guidate anche senza account AI.

## Il primo report

1. Premi **Nuovo report** nella Home.
2. Scegli **Manuale** e **Appunti liberi** o **Domande guidate**.
3. Inserisci il locale e controlla la data. Puoi usare un locale già presente nell'archivio.
4. Scrivi in Attività, Prodotto e Format. Sono sufficienti i dati disponibili: nessuna categoria deve essere riempita artificialmente.
5. Scegli **Report con il motore locale** e premi **Genera**.
6. Rileggi il risultato. Correggi direttamente il testo e premi **Completa report** quando sei soddisfatto.

Le modifiche vengono salvate automaticamente. Attendi **Modifiche salvate** prima di chiudere. Cambiare metodo o modalità non cancella ciò che hai scritto. La generazione usa il metodo selezionato: gli appunti liberi e le risposte guidate non vengono mescolati automaticamente.

## Come ottenere un testo migliore

Riporta che cosa è successo, quando, che cosa ha fatto il team e quali conseguenze hai effettivamente osservato. Mantieni espressioni come «forse» quando la causa non è certa. Un giudizio generico come «molto apprezzato» è più utile se accompagnato dal commento raccolto.

Nel questionario alcune scelte aprono un approfondimento, ad esempio un commento specifico sull’impugnatura. Con gli appunti liberi, se la bozza è breve, il riquadro **Report un po' corto, ti aiuto!** propone fino a tre domande. Premi **Integra nel report** per usare le risposte selezionate, oppure **Mantieni questa versione**. Sugli appunti dettati riconosce alcuni schemi e conserva i passaggi non interpretati: verifica i refusi prima di usare il report. Per una rielaborazione linguistica più ampia puoi usare il prompt con un chatbot o collegare un provider.

## Usare un chatbot senza API

Seleziona **Prompt per un chatbot**, premi **Genera**, poi **Copia prompt**. Premi **Scarica skill**, apri il chatbot che preferisci e allega il file SKILL.md insieme al prompt. Torna nell'app e scegli **Importa report dall'AI**. Se i titoli non vengono riconosciuti, assegna manualmente i passaggi alle tre sezioni. La risposta originale viene conservata nella bozza.

I pulsanti Allunga, Accorcia e Riformula aprono un prompt di revisione della singola sezione. Non inviano richieste automaticamente.

## Provider personali

La sezione Providers offre tutorial per ciascun servizio. Nell’app pubblicata il server è già configurato. Collega la tua chiave personale. La chiave verificata resta cifrata sul dispositivo e viene esclusa dai backup. Disconnetti la rimuove. Il collegamento può essere verificato senza generare testo. Usa Verifica connessione per aggiornare il catalogo e scegli il modello del progetto API e controlla sempre il tuo piano nella console ufficiale.

La modalità Solo servizi gratuiti blocca le generazioni API se il piano gratuito non può essere verificato. Per autorizzare chiamate potenzialmente a pagamento occorre disattivarla nelle impostazioni. Il limite giornaliero dell'app riduce le chiamate accidentali ma non è una garanzia di spesa complessiva sul provider.

## Archivio e copie

Nell'Archivio puoi cercare, filtrare, aprire, duplicare o eliminare report. La duplicazione conserva il contenuto e crea un nuovo identificativo: non usarla come fonte di fatti per una nuova data senza controllare ogni dato. Seleziona più report per esportarli in un JSON importabile.

Nell'editor, Versioni conserva i testi prima di generazioni, importazioni, correzioni e ripristini. L'esportazione PDF/TXT/Markdown serve alla consegna del report; il JSON conserva anche appunti e configurazione del questionario.

## Ampliare le formulazioni offline

Nella versione in sviluppo, apri **Impostazioni → Motore → Scarica pacchetto** mentre hai rete. Dopo la verifica puoi generare dagli appunti anche in modalità aereo. Il download richiede soltanto il file di regole. Gli appunti restano sul dispositivo.

Per esempio, in Attività scrivi «Verso le 00:30, ci siamo alternati al desk». La bozza con il pacchetto riporta «Verso le 00:30, i componenti del team si sono alternati al desk». In **Fonti** puoi verificare l’orario e il testo originale. Il pacchetto copre un insieme limitato di espressioni nelle rispettive sezioni. Il motore di base gestisce gli altri passaggi.

**Verifica e aggiorna** controlla il file previsto dalla versione dell’app installata. Se la verifica fallisce, il pacchetto già disponibile rimane utilizzabile. **Rimuovi pacchetto** riporta le generazioni successive alle regole di base. Il backup v1 include il pacchetto nelle impostazioni.

## Ricordare una preferenza di stile

Nel branch 1.0, apri **Revisiona sezione → Segnala una correzione**. Se il passaggio contiene una formulazione riconosciuta, **Prova** mostra la variante nel testo. Puoi anche scrivere la sostituzione a mano. Per usarla nelle generazioni locali successive, seleziona **Ricorda** e poi **Salva correzione**. Lascia la casella vuota quando la modifica riguarda soltanto quella serata.

Le prime coppie disponibili sono «Successivamente» e «In seguito», «Durante la serata» e «Nel corso della serata», «L’affluenza è stata» e «L’affluenza è risultata». Il riconoscimento riguarda gli inizi di frase. Le correzioni di numeri, persone o altri dettagli del turno rimangono nel report. Se vuoi applicare sia una preferenza sia una rettifica fattuale, puoi salvarle separatamente.

In **Impostazioni → Motore → Memoria di stile** puoi cambiare formulazione, sospendere una preferenza o eliminarla. Per trasferire solo queste scelte usa **Esporta preferenze**. Sul secondo dispositivo scegli **Importa preferenze**, controlla l’anteprima e premi **Applica preferenze importate**. Anche il backup completo include la memoria quando ripristini le impostazioni.

## Backup e dispositivi

In Impostazioni → Backup e privacy esporta periodicamente l'archivio. Trasferisci il file al nuovo dispositivo e importalo. I duplicati con lo stesso identificativo vengono saltati, senza sovrascrivere la versione presente. Le impostazioni del backup si applicano solo scegliendo l'opzione specifica.

Il browser può eliminare i dati locali. La richiesta di archiviazione persistente può aiutare, ma non sostituisce un backup. Installare l'app non abilita automaticamente la sincronizzazione tra dispositivi.

## Consegna su Airtable

Dopo la generazione premi **Apri Airtable precompilato**: si apre una nuova scheda con Attività, Prodotto e Format nei tre campi delle note. Seleziona l’attività corretta, completa gli altri campi richiesti, verifica il testo e invia dal modulo. Per testi lunghi o problemi di precompilazione usa **Copia le sezioni manualmente**. La Home contiene anche un collegamento al modulo vuoto.

## Installazione

Apri l’indirizzo HTTPS dell’app. Su iPhone, in Safari, scegli Condividi → Aggiungi alla schermata Home. Su Android usa Installa app o Aggiungi alla schermata Home nel menu del browser. Dopo il primo caricamento online, attendi Pronta offline. I report non si sincronizzano automaticamente tra PC e telefono: usa il backup per trasferirli.

## Rivedere una dettatura nella versione di sviluppo M6

Puoi dettare «Due persone hanno provato LYO Golden Pear. L’hanno trovata un po’ troppo dolce». Nella bozza il motore può collegare le due frasi. Da **Fonti di Prodotto** verifica chi ha espresso il giudizio e a quale referenza si riferiva. Se hai nominato più prodotti, ripeti il nome nella valutazione. Mantieni parole come «forse» quando stai proponendo una spiegazione incerta.

Nelle build abilitate, scegli **Manuale → Appunti liberi → Smart sperimentale**. Leggi la destinazione prima di confermare l’invio dei frammenti. Il messaggio dopo la generazione indica se il testo è identico alla bozza locale o quali sezioni sono diverse. La prova non richiede una chiave AI personale. Per lasciare tutti gli appunti sul telefono scegli il motore locale.
