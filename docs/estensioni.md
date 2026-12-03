# Estendere l'applicazione

## Skill e questionari

La skill preinstallata è `skills/ploom/SKILL.md`. La UI permette importazione Markdown, modifica, esportazione e duplicazione. Una skill importata è inizialmente compatibile soltanto con prompt/API; non viene marcata automaticamente come compatibile con il motore locale.

Il questionario predefinito è `skills/ploom/questionnaire.json`, validato da Zod. Ogni domanda ha un identificativo stabile, categoria, etichetta, tipo, opzioni, stato, condizioni facoltative e formulazioni. Una condizione può riferirsi soltanto a una domanda precedente, evitando cicli. Le condizioni su scelte multiple controllano la presenza della voce; su booleani usano `true`/`false`.

L'editor visuale consente aggiunta, eliminazione, disattivazione, riordino, modifica di risposte, tipi e condizioni, import/export e ripristino. Le formulazioni sono testo semplice con il segnaposto `{value}`; non eseguono JavaScript. Le bozze contengono una copia del questionario per evitare che modifiche future cambino il significato delle risposte già raccolte. Le risposte nascoste sono conservate, ma escluse dalla generazione e dal prompt.

Per aggiungere categorie estendere `sections`, `titles`, gli schemi, le viste e le migrazioni Dexie/backup. Il formato attuale prevede esplicitamente le tre categorie Ploom. Non modificare la versione di backup senza un importatore/migratore testato.

## Provider

1. Aggiungere un ID allo schema in `src/types.ts`.
2. Aggiungere scheda, link ufficiali, privacy e tutorial in `src/providers/catalog.ts`.
3. Implementare nel Worker una destinazione HTTPS fissa e la traduzione di credenziali, elenco modelli, generazione e consumo.
4. Normalizzare risposte e errori; non passare mai al frontend errori grezzi contenenti richieste o credenziali.
5. Aggiungere test con mock per successo, autenticazione, quota, timeout e risposta non valida.
6. Verificare con documentazione ufficiale le capacità del modello. Non assumere che un abbonamento chatbot copra le API.

Contratto backend: `POST /api/provider` con provider, azione `models`/`generate`, apiKey, modello e prompt; header Authorization solo per istanze configurate con codice privato. Risposta: `{models, moreAvailable}` oppure `{text,tokens}`. Destinazioni e percorsi non provengono mai liberamente dall'utente. Le chiavi sono mantenute nel modulo client e inoltrate per la singola richiesta; nessuna persistenza server.

Non estendere il gateway a URL arbitrari. Per Ollama o LM Studio progettare un adapter locale distinto con origini e permessi appropriati; la presenza di un computer non può diventare requisito della modalità locale su smartphone.

Per OAuth, multiutenza e sincronizzazione delle credenziali tra dispositivi serve un progetto di autenticazione/cifratura dedicato. Le istanze private possono richiedere un codice condiviso.
