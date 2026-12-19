# Piano di sviluppo · Prossima versione di Ploom Reportage

Proposta del 18 dicembre 2026 · [Brainstorming e scelte di prodotto](brainstorming-reportage.md) · [Avvio e architettura](../README.md)

**Primo traguardo:** migliorare la scrittura da appunti liberi sul telefono, in modalità aereo. Misurare il vantaggio rispetto alla versione 0.9.1 prima di aggiungere infrastruttura. Le caselle indicano il lavoro verificato sul branch di sviluppo.

## Prima modifica da sviluppare

Oggi [extractEvidence](../src/engines/evidence.ts) segmenta su alcuni segni di punteggiatura e a capo. Assegna categoria, fase, negazione e incertezza all'intero frammento. Una frase dettata può contenere più osservazioni con giudizi opposti. Partire da questo limite.

- [x] Registrare con Vitest il risultato corrente su esempi sintetici in tests/. Aggiungere prove sui singoli fatti oltre alle verifiche del testo finale.
- [x] Estendere Evidence mantenendo testo originale, posizione iniziale e finale, sezione, entità, attributo, quantità, tempo, confronto e dubbi locali. Non richiedere nuovi dati per aprire bozze esistenti.
- [x] Segmentare per proposizione e riconoscere orari colloquiali. Non dividere indiscriminatamente sulle virgole.
- [x] Collegare i fatti a narrateEvidence e [generateLocal](../src/engines/local-writer.ts). Se una regola riconosce solo metà di un appunto, mostrare anche la parte residua.
- [x] Conservare le condizioni del [questionario](../src/engines/questionnaire.ts), le varianti, le preferenze di lunghezza e gli avvisi. Verificare che le risposte nascoste restino escluse.
- [x] Provare con Playwright la build installabile offline, la modifica della bozza, il ripristino e l'esportazione. Eseguire npm test, npm run build e npm run test:e2e.
- [ ] Confermare su iPhone e Android reali.

### Passaggio da M1 a M2

Il motore 1.4.0 restituisce `evidence` insieme a testo e avvisi. Gli intervalli sono indici JavaScript UTF-16, inizio incluso e fine esclusa, relativi al campo `notes[originalSection]`. Alcune osservazioni contengono una sezione suggerita. La bozza mantiene il comportamento precedente per i fatti riconosciuti tramite questionario. Il nuovo suggerimento sui gadget e sul prezzo lascia la scelta all’utente.

M2 restituisce anche `passages`, raggruppati per sezione, con il testo e le fonti. Nell’editor i passaggi sono consultabili offline. Sono coperti duplicati, relazioni fra risposte e modifica manuale. Un testo modificato richiede un confronto con gli input. La verifica su serate completate è ripetibile tramite la [scheda in cieco](motore-e-benchmark.md#confronto-privato-tra-la-091-e-il-branch-10). Per decidere quali famiglie ampliare in seguito, raccogliere su nuovi casi omissioni, errori di attribuzione, voto di naturalezza e tempo di revisione. M3 implementa le preferenze confermate, con gestione locale e ripristino da backup v1. La guida descrive le tre coppie iniziali e la distinzione tra correzione del turno e stile riutilizzabile. Restano aperti la verifica su dispositivi fisici e il confronto dei tempi di revisione. Il [confronto M4](motore-e-benchmark.md#confronto-m4) ha dato testi identici fra pacchetto e Worker. Si mantiene il pacchetto opzionale sul dispositivo e Smart in prova.

### Casi di accettazione iniziali

| Appunto sintetico | Cosa verificare |
| --- | --- |
| poca gente fino alle 22 poi pieno | Due fasi in ordine. Il secondo giudizio non eredita “poca”. |
| Polaroid piaciuta, pochette no | Due entità, polarità opposte. |
| non tutti avevano Aura | Nessuna stima di maggioranza o minoranza. |
| forse per la pioggia, pochi fino alle 23 | La causa resta un'ipotesi. |
| 23:40 tranquillo, verso le 00:30 pieno | Ordine corretto dopo mezzanotte e approssimazione mantenuta. |
| prezzo 4,50, due commenti negativi | Decimale integro e due commenti, senza dedurre il numero di persone. |
| 16 vendite negli appunti, 15 nel contatore | Mostrare entrambi i valori e chiedere conferma. |
| non è piaciuto molto / è piaciuto molto | Il cambio di negazione deve cambiare la resa. |
| stesso discorso dell'altra volta | Chiedere il dettaglio, senza importare fatti dall'archivio. |

## Dati per sviluppo e verifica

Iniziare da un piccolo gruppo di esempi scritti a mano. Se disponibili, raccogliere in privato 20–30 report rivisti, le coppie appunto/report e le istruzioni redazionali autorizzate. Separare per serata prima di derivare varianti. Tenere intere serate per la verifica finale, fuori da regole, memoria, addestramento ed esempi dei prompt. Un report senza appunti può servire per studiare lo stile, non per verificare la fedeltà.

Nel repository conservare solo esempi sintetici verificati. Niente nominativi, locali identificabili, credenziali, esportazioni o appunti di lavoro reali. Eventuale AI per produrre varianti sintetiche solo in sviluppo, senza inviarle report riservati. Eliminare duplicati e controllare manualmente le etichette.

Esempio di record proposto per i test, indipendente dallo schema dei backup:

```json
{
  "id": "sintetico-001",
  "input": "golden pear piaciuto un sacco",
  "sezione": "Prodotto",
  "fatti": [{"entita": "Golden Pear", "giudizio": "positivo", "intensita": "alta"}],
  "reseAccettabili": ["Golden Pear ha riscosso molto apprezzamento."],
  "inferenzeVietate": ["numero di vendite", "percentuale di gradimento"],
  "origine": "sintetica"
}
```

Ipotesi di espansione fino a 10.000 esempi, da rivedere in base agli errori osservati. Attribuire una categoria primaria per il conteggio e più etichette per le frasi miste.

| Categoria | Esempi ipotizzati |
| --- | ---: |
| Affluenza | 1.000 |
| Andamento della serata | 800 |
| Meteo | 300 |
| Interazioni | 1.000 |
| Prodotti | 2.000 |
| Gadget | 1.000 |
| Format | 1.000 |
| Problemi operativi | 500 |
| Obiezioni e prezzi | 700 |
| Espressioni colloquiali | 1.000 |
| Refusi e abbreviazioni | 700 |
| **Totale** | **10.000** |

## Esito M4 e priorità successive

- [x] Confrontare motore di base, pacchetto scaricabile e Worker locale sullo stesso insieme sintetico. Verificare rete assente, timeout e risposta tardiva.
- [x] Verificare il pacchetto sul campione privato in locale e documentare la copertura.
- [ ] Estendere il corpus con dettature miste indipendenti dalle regole. Misurare per sezione le omissioni, la precisione delle attribuzioni e i secondi di revisione su serate tenute da parte.
- [ ] Verificare su Safari/iPhone e Chrome/Android fisici installazione, riapertura, aggiornamento interrotto e generazione in modalità aereo.
- [ ] Rivalutare Smart se l’elaborazione sul server riduce il lavoro di revisione rispetto alla versione locale aggiornata.

## M5 · Qualità linguistica

- [x] Costruire un corpus sintetico riproducibile di 648 casi con fatti attesi e inferenze da evitare.
- [x] Comporre frasi per sequenze temporali, attribuzioni, contrasti, numero e genere. Verificare anche la provenienza delle frasi con due fonti.
- [x] Confrontare con M4 sul campione precedente, distinguendo gli esempi di sviluppo e quelli tenuti da parte per la verifica di M5.
- [ ] Valutare su nuove dettature spontanee i giudizi con riferimenti impliciti, le lunghe subordinate e le relazioni fra interventi del team ed esiti. Conservare intere serate per la verifica successiva.
- [ ] Registrare tempi e giudizi umani di naturalezza alla cieca. Confrontare l’eventuale variante AI sugli stessi input autorizzati.

La parità di M4 fra pacchetto e Worker dipende dall’uso delle stesse formulazioni. Per giustificare Smart occorre identificare un’elaborazione aggiuntiva con vantaggio editoriale misurabile.

## M6 · Dettatura, contesto e revisione Smart

- [x] Trattare cause esplicite, ipotesi, spostamenti e cambi di fase su costrutti riconosciuti.
- [x] Collegare prova e giudizio con riferimenti verificabili. Chiedere di chiarire il pronome quando il riferimento rimane ambiguo.
- [x] Provare la grammatica del Worker con lessico italiano originale e mostrare le differenze rispetto alla stessa variante locale.
- [x] Confrontare [sei dettati sintetici](confronto-m6.md) con bozze di riferimento redatte dall’assistente e ripetere il confronto privato con M5.
- [ ] Misurare tempi e qualità su nuove serate riservate alla valutazione e su telefoni reali. Confrontare un provider esterno su input sintetici con configurazione autorizzata.

## Prossimo obiettivo · M7

Ampliare la copertura dei dettati lunghi con più argomenti e delle frasi con persone e prodotti diversi. Misurare quanti frammenti superano il limite Smart prima di decidere se dividerli sul dispositivo. Evitare di separare giudizi, negazioni e spiegazioni. Se le nuove regole si dimostrano utili e leggere, valutarne il trasferimento nel pacchetto offline. Mantenere Smart sperimentale finché la revisione in cieco non dimostra un vantaggio.

## Fasi successive e criteri di passaggio

1. **Scrittura locale.** Ampliare le famiglie di frasi dove si concentrano le correzioni. Aggiungere revisore, collegamento frase-fonte e domande mirate. Verificare che cambiare variante non cambi i fatti.
2. **Personalizzazione.** Riutilizzare la raccolta correzioni e [Dexie](../src/database.ts). Prima di cambiare lo [schema](../src/types.ts), provare migrazione, ripristino di vecchi backup ed eliminazione delle preferenze. La memoria non deve trasferire fatti tra serate.
3. **Connessione facoltativa.** Confrontare pacchetti scaricabili e prototipo Smart sugli stessi esempi. Simulare assenza di rete, timeout e risposta tardiva. Procedere col server solo se riduce il lavoro di revisione rispetto alla versione locale aggiornata.
4. **Esperimenti facoltativi.** Confrontare classificatore locale, regole e provider già supportati, ad esempio Gemini. Usare dati sintetici o autorizzati. Nessun passaggio automatico da un motore all'altro che invii dati fuori dal dispositivo.

### Come decidere se la nuova versione è migliore

Per ogni prova registrare versione, scenario, motore, fatti presenti, omessi, inventati o alterati, tempo di generazione e secondi di revisione fino alla consegna. Valutare naturalezza e chiarezza da 1 a 5 senza mostrare il nome del motore. Confrontare le mediane sulle stesse prove e pubblicare anche il numero di casi.

**Condizioni proposte per il rilascio:** nessun numero alterato, negazione invertita o fatto inventato nella suite di riferimento. Ogni fatto rilevante deve comparire nel testo o essere visibile tra gli elementi da verificare. Offline deve funzionare senza chiamate esterne. Verificare una riduzione del tempo di revisione senza peggiorare la fedeltà.

L'idea iniziale di avvicinarsi all'85–90% della qualità AI resta un'aspirazione. Un confronto utile misura separatamente errori e tempo risparmiato. La fonte di verità rimane l'appunto verificato dall'utente.
