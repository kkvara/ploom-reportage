# Ploom Reportage · Dagli appunti al report

18 dicembre 2026 · Documento di progetto · [Piano di sviluppo](piano-reportage.md) · [README](../README.md)

**Decisione di perimetro.** Tutto il lavoro rimane in Ploom Reportage. Nessun nuovo repository, pacchetto indipendente o piattaforma per altri settori. Se un giorno servirà un progetto autonomo, questi esperimenti potranno orientarlo. Le funzionalità descritte sotto sono proposte da verificare.

## Il problema a fine turno

Sul telefono è naturale dettare una sola frase, saltare la punteggiatura e passare dall'affluenza al prodotto in poche parole. L'obiettivo è ottenere una prima bozza professionale nelle sezioni Attività, Prodotto e Format, riducendo il tempo di correzione senza perdere sfumature. Il riferimento editoriale è la [guida Ploom](../skills/ploom/SKILL.md). Il report deve preservare anche le criticità. Una sezione vuota è preferibile a un giudizio inventato.

### Esempio sintetico da usare come prova

> poca gente fino alle 22 poi pieno, in due hanno detto che costa troppo, polaroid molto apprezzata, pochette meno

| Sezione | Bozza attesa | Limite da rispettare |
| --- | --- | --- |
| Attività | Fino alle 22 l’affluenza è stata contenuta. Successivamente il locale si è riempito. | Nessuna causa o durata dedotta. |
| Prodotto | Due persone hanno giudicato il prezzo troppo elevato. | Chiedere a cosa si riferisce il prezzo se manca il contesto. Non attribuirlo a una referenza. |
| Format | La Polaroid è stata molto apprezzata. La pochette ha suscitato meno interesse rispetto alla Polaroid. | “Meno” è un confronto, non un giudizio negativo assoluto. |

Su appunto unico, mostrare la suddivisione proposta prima di applicarla. Se l'utente ha scelto esplicitamente una sezione, suggerire eventuali spostamenti.

## Due scelte distinte nell'interfaccia

1. **Come raccolgo le informazioni?** Appunti liberi, questionario guidato o, in futuro, entrambi. Nel percorso misto le risposte integrano i dettagli mancanti. In caso di conflitto chiedere quale valore mantenere.
2. **Come preparo la bozza?** La stessa raccolta deve poter alimentare ciascun motore senza riscrivere nulla.

| Modalità proposta | Elaborazione | Vincoli |
| --- | --- | --- |
| Offline | Regole e lessico sul dispositivo, anche senza rete dopo l'installazione | Nessun account, chiave o invio. Mantenere come scelta iniziale. |
| Smart | Servizio online con regole, lessico esteso, composizione e revisione grammaticale | Nessun modello AI o chiave di provider richiesta all'utente. Servono rete e infrastruttura. |
| AI | Provider già configurabili, con istruzioni Ploom e credenziali personali | Conservare scelta del modello, verifica, annullamento, errori, prompt esterno e importazione. Mostrare quote solo se attendibili. |

Si era ipotizzato Smart come impostazione iniziale. Proposta prudente per la prima prova: renderla preferita solo dopo scelta esplicita, mostrando cosa esce dal dispositivo. Se manca la rete offrire subito la bozza locale, indicare il motore effettivo e impedire che una risposta tardiva sovrascriva modifiche. Mai inviare automaticamente a un provider AI.

## Come trasformare il testo

1. **Conservare l'originale.** Pulire spazi, abbreviazioni e refusi su una copia. Usare il dizionario modificabile per alias e nomi di referenze. Proteggere orari, quantità, nomi e contatori. Proporre la correzione se due nomi sono simili.
2. **Separare i fatti.** Riconoscere pause, “poi”, “ma”, “invece”, cambi di soggetto e fasi della serata. Preservare elenchi e decimali. Gestire “alle 23”, “verso mezzanotte” e serate a cavallo di due giorni senza inventare minuti.
3. **Capire a cosa si riferisce il giudizio.** Associare entità, attributo, polarità, intensità, negazione, confronto, quantità e incertezza al singolo passaggio. “Non è dispiaciuto” non equivale a entusiasmo. “Andato a ruba” descrive domanda, non vendite misurate. “Tanti già con Aura” non indica una percentuale.
4. **Organizzare la narrazione.** Ordinare per sezione e cronologia, unire duplicati e distinguere osservazioni, commenti riferiti e interventi del team. Due eventi contemporanei non provano un rapporto di causa. Usare connettivi soltanto se giustificati.
5. **Comporre le frasi.** Costruire famiglie di formulazioni con concordanze, tempi verbali, sinonimi e lunghezze differenti. Variare gli attacchi tra report, evitando ripetizioni e riempitivi. A parità di dati e variante il risultato deve essere riproducibile.
6. **Revisionare.** Controllare punteggiatura, grammatica, ripetizioni, termini da evitare, numeri, omissioni e contraddizioni. Confrontare i contatori con gli appunti senza modificarli. Per le frasi non riconosciute conservare il frammento originale e proporre una domanda mirata, sempre ignorabile.

### Idee aggiuntive per ridurre le correzioni

- **Tocca una frase per vedere la fonte.** Evidenziare il passaggio o la risposta da cui deriva. Segnalare le note rimaste fuori dalla bozza.
- **Riformula solo questa frase.** Bloccare i paragrafi approvati. Conservare cronologia e ripristino. Allungare solo quando esistono dettagli ancora inutilizzati.
- **Memoria sotto controllo.** Distinguere “correzione di oggi” da “ricorda questa preferenza”. Salvare in IndexedDB solo regole confermate, ad esempio “consumatori” al posto di “clienti”. Permettere modifica, esportazione, importazione, disattivazione e cancellazione. Recuperare dagli esempi lo stile, mai fatti di altre serate.
- **Confronto privato tra bozze.** Affiancare le versioni su richiesta e misurare quali frasi richiedono modifiche. La modalità di confronto non autorizza invii in rete.

## Risorse da valutare

| Risorsa | Uso da sperimentare |
| --- | --- |
| [Morph-it!](https://www.aclweb.org/aclwiki/Resources_for_Italian) | Lemmi, forme flesse, genere e numero. |
| [Italian Sentiment Lexicon del CNR](https://www.cnr.it/it/banche-dati-istituti/banca-dati/1029/italian-sentiment-lexicon) | Indizi di polarità da contestualizzare per ogni prodotto o aspetto. |
| [Universal Dependencies ISDT](https://universaldependencies.org/treebanks/it_isdt/index.html) | Studio della sintassi. Licenza CC BY-NC-SA 3.0, escludere dalla distribuzione finché non è chiarita la compatibilità. |
| [SimpleNLG-IT](https://github.com/alexmazzei/SimpleNLG-IT) | Prova di costruzione grammaticale in Java, confrontata con le regole TypeScript. |
| [LanguageTool](https://dev.languagetool.org/http-server) | Revisione con istanza propria e sole regole in Smart. L'[endpoint pubblico](https://dev.languagetool.org/public-http-api) vieta richieste automatizzate. |

Prima di incorporare dati, modelli o codice annotare versione, provenienza, licenza, attribuzione, condizioni di redistribuzione e uso lavorativo. Una risorsa reperibile online non è automaticamente riutilizzabile.

### Serve davvero un server?

Prima provare pacchetti di regole e vocabolari versionati scaricabili quando torna la rete. Validare il pacchetto, mantenere la versione precedente in caso di errore e applicare le regole sul telefono. In questo modo è possibile migliorare Offline senza caricare appunti.

Per Smart confrontare una soluzione TypeScript nel Worker esistente con un servizio dedicato solo se necessario. Candidati alternativi: FastAPI, RapidFuzz per somiglianze, Jinja2 per composizione e PostgreSQL solo se serve persistenza condivisa. Java e Python richiedono una verifica di compatibilità e hosting prima della scelta. Valutare latenza, costi, manutenzione e qualità aggiuntiva. Nessun costo in token non significa hosting gratuito.

Inviare solo i dati necessari tramite connessione protetta, escludere chiavi, archivio e identificativi superflui. Prevedere limiti d'uso, timeout, log senza contenuti e cancellazione a fine elaborazione. Trattare la sincronizzazione tra dispositivi come funzione separata e facoltativa.

## Ricerca facoltativa con modelli

Dopo aver misurato le regole, sperimentare TF-IDF con regressione logistica o SVM multietichetta per riconoscere categorie. Valutare embedding per recuperare esempi simili e, separatamente, Transformers.js, ONNX Runtime Web o WebLLM per una prova locale. Sono opzioni AI anche quando funzionano senza chiavi. Mantenerle distinte dal percorso Smart senza AI. Misurare download, memoria, batteria, avvio e stabilità su Safari e PWA dell'iPhone 12 Pro Max. Il percorso a regole deve restare sempre disponibile.

Per dimensionamento del dataset, test e ordine dei lavori consultare il [piano operativo](piano-reportage.md).
