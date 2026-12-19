# Stato del progetto

## Sviluppo 1.0 · M6

Il motore 1.9.0 riconosce alcuni nessi di causa, sequenze temporali e riferimenti impliciti fra prova e giudizio. Il Worker sperimentale compone richieste, obiezioni e decisioni esplicite. L’editor segnala se il risultato Smart coincide con quello locale o quali sezioni differiscono. [Esempi di confronto](confronto-m6.md) e [metodo](motore-e-benchmark.md#dettatura-e-confronto-m6).

| Confronto | Risultato |
| --- | --- |
| M5 e M6 sui due report di sviluppo | Distanza complessiva dal testo confermato da 786 a 784 parole |
| M5 e M6 sugli altri due report già usati nelle verifiche | Da 588 a 587 parole |
| Smart e Offline con pacchetto, sei casi sintetici | Tre testi diversi e tre identici |
| Smart e Offline con pacchetto, quattro report privati | Tre confrontabili, tutti identici. Un report senza frammenti idonei |

Il confronto privato è stato eseguito sul computer, senza invio al Worker remoto o a provider. Tre bozze locali su quattro cambiano, con sequenze numeriche invariate. La distanza totale dal testo salvato passa da 1.374 a 1.371 operazioni sulle parole. È una differenza piccola e il campione è già noto. La misura non dimostra un risparmio di tempo. I riferimenti sintetici dell’assistente servono a ispezionare le formulazioni. Il confronto con un provider dell’app e la revisione umana indipendente restano aperti.

**Verifiche M6.** Superati 84 test Vitest e 47 prove Playwright su Chromium desktop e mobile emulato, inclusi i percorsi Smart con Wrangler locale. Esclusa la replica mobile della prova PDF. Build standard e sperimentale verificate. Restano da provare iPhone e Android fisici.

**Decisione per M7.** Tenere Smart facoltativo e sperimentale. Dare priorità ai dettati lunghi fuori copertura e alle attribuzioni ambigue. La [roadmap](piano-reportage.md) indica le misure da raccogliere prima di estendere il servizio.

## Risultati precedenti · M5

Il motore 1.8.0 compone frasi a partire da osservazioni riconosciute sull’affluenza, sulle interazioni e sul gradimento. Può accostare due pareri opposti sullo stesso oggetto mostrando entrambi gli appunti in **Fonti**. I nuovi passaggi usano la memoria di stile e il dizionario esistenti. La stessa grammatica è disponibile nel percorso locale e nella fase sul dispositivo del prototipo Smart.

Il [corpus sintetico](../tests/fixtures/italian-corpus.ts) produce 648 esempi da tre famiglie di costrutti. I test verificano due varianti per appunto. Le combinazioni servono a rilevare regressioni su negazioni, intensità, orari e concordanze. A parità di input e con la variante 0, 324 testi sui 648 differiscono da M4. I casi con avvisi scendono da 552 a zero su questo corpus costruito per le regole. La capacità di interpretare un dettato spontaneo richiede anche dati indipendenti.

**Verifiche M5.** Superati 70 test Vitest e 41 prove Playwright su Chromium desktop e mobile emulato con Smart simulato. La suite ha saltato la replica mobile PDF e le due integrazioni dirette con Wrangler. Build PWA standard e sperimentale riuscite. Verificata anche in modalità aereo la consultazione delle fonti di un giudizio con negazione e contrasto.

### Riscontri sul campione privato

Il confronto usa gli stessi quattro report completati in M4 e M5. I primi due hanno orientato lo sviluppo. Gli altri due sono stati esclusi dalla definizione iniziale delle regole M5. Tutti e quattro erano già stati usati nei confronti delle milestone precedenti.

| Gruppo | Distanza in parole dal testo salvato con M4 | Con M5 | Differenze osservate |
| --- | ---: | ---: | --- |
| Due casi di sviluppo | 794 | 786 | Sintassi, separazione di proposizioni, ortografia |
| Due casi di verifica | 589 | 588 | Maiuscole e un refuso |
| Totale | 1.383 | 1.374 | Nove operazioni in meno |

Le sequenze numeriche dei quattro testi generati coincidono tra M4 e M5. La distanza rappresenta inserimenti, eliminazioni e sostituzioni di parole. Il [metodo di confronto](motore-e-benchmark.md#grammatica-e-corpus-m5) chiarisce come interpretare il risultato. L’effetto osservato sui casi di verifica è circoscritto all’ortografia. Restano aperti il confronto con un provider AI, la valutazione umana in cieco e il tempo di revisione su dispositivi fisici.

## Risultati precedenti · M4

Il motore 1.7.0 offre il [pacchetto linguistico italiano](guida-utente.md#ampliare-le-formulazioni-offline) come download facoltativo. Smart è un prototipo per gli appunti liberi, attivabile solo in una build configurata e con il relativo percorso abilitato nel Worker. I provider AI continuano a usare il collegamento esistente. Il cambio di motore richiede una scelta esplicita.

| Prova | Risultato |
| --- | --- |
| 12 appunti sintetici coperti dal pacchetto | 12 testi diversi dalla base, 12 identici tra pacchetto e Worker |
| 4 report completati da appunti privati | 0 differenze tra motore di base e pacchetto, confronto sul dispositivo |
| Mediana di generazione su 12 casi sintetici | 0,46 ms con pacchetto caricato e 12,51 ms passando da Wrangler locale |
| Dimensione del pacchetto | 1.560 byte prima della compressione |

**Verifiche M4.** Superati 64 test Vitest e 39 prove Playwright nella suite con Smart simulato. La replica PDF mobile è esclusa come nelle milestone precedenti. Due ulteriori prove hanno collegato il browser al Worker locale su desktop e mobile emulato. Verificate build standard, percorso GitHub Pages e build sperimentale, conservazione del pacchetto dopo un download alterato, generazione offline, annullamento della conferma, timeout e modifica manuale in attesa di risposta.

**Decisione.** Smart resta sperimentale. Il server offre le stesse formulazioni del pacchetto e aggiunge il trasferimento dei frammenti. Il [benchmark](motore-e-benchmark.md#confronto-m4) misura generazione e trasporto. Il beneficio sui tempi di revisione rimane da dimostrare. Il prossimo confronto richiede dettature miste indipendenti dalle regole e prove su telefoni fisici.

## Risultati precedenti · M3

Il motore 1.6.0 applica ai passaggi le preferenze approvate prima della deduplicazione e della composizione in paragrafi. Il catalogo iniziale comprende successione temporale, riferimento alla serata e formulazione dell’affluenza. La finestra di correzione propone soltanto sostituzioni riproducibili sul testo corrente. La conferma è facoltativa e viene azzerata quando il testo cambia.

Le tre coppie di formulazioni sono descritte nella [guida utente](guida-utente.md#ricordare-una-preferenza-di-stile). Ogni coppia può essere configurata indipendentemente. Il file dedicato alle preferenze contiene soltanto le scelte linguistiche. L’importazione dedicata aggiorna le voci presenti nel file; il ripristino completo delle impostazioni ne sostituisce l’insieme. Nessuna migrazione strutturale di IndexedDB è necessaria.

In un archivio di prova isolato è stato ripristinato anche un backup reale precedente: tutti e sette i report mantengono appunti e testo salvato. I test sintetici coprono applicazione e disattivazione, conservazione delle fonti, esclusione delle rettifiche numeriche dalla memoria e rollback su errore di scrittura.

**Verifiche M3.** Superati 58 test Vitest, build PWA e 33 prove Playwright su Chromium desktop e mobile emulato. La suite salta la replica mobile della prova PDF. Verificati in modalità offline conferma, riapertura, rigenerazione, gestione della preferenza, contenuto del file esportato e applicazione esplicita di una preferenza importata.

**Passaggio a M4.** Prima di adottare un servizio Smart, confrontare su casi identici il motore installato e un pacchetto linguistico più ampio. Misurare qualità editoriale, tempi su telefono e dimensione del download. Restano aperti i test fisici iPhone/Android e la misura umana del tempo di revisione. La configurazione dei provider esistenti rimane indipendente.

## Risultati precedenti · M2

Il branch `feature/1.0-offline` introduce il motore 1.5.0. Il pulsante **Fonti** di ogni sezione apre il confronto con la generazione locale corrente. Ciascun passaggio espone gli appunti evidenziati nel contesto o le risposte utilizzate. Le formulazioni deduplicate mantengono le fonti di entrambe le occorrenze. I confronti impliciti e le relazioni guidate possono mostrare più fonti.

I collegamenti vengono ricostruiti alla consultazione. Se il testo della sezione, la variante o i dati correnti producono una bozza differente, il pannello consente di consultare gli input. Questa scelta protegge i testi corretti manualmente e permette di riaprire i backup v1 senza migrazione. L’unità verificabile è il passaggio generato, che può contenere più frasi sorrette dallo stesso insieme di fonti.

La composizione riconosce sequenze esplicite tra postazioni e giudizi riferiti a persone, conserva grado e attribuzione e tiene conto di un cambio di tema per separare paragrafi lunghi. Gli avvisi includono domande mirate per giudizi senza referente. Sui quattro report completati dell’archivio privato la resa complessiva resta identica alla 0.9.1. I benefici linguistici osservati riguardano per ora i casi sintetici. Naturalezza percepita e tempo di revisione richiedono rilevazioni umane.

**Verifiche M2.** Superati 55 test Vitest, compilazione TypeScript e build PWA. Playwright su Chromium ha superato 31 prove desktop e mobile emulato, inclusa la consultazione delle fonti senza rete e il controllo dopo una modifica manuale. Come nella baseline, il test PDF è configurato per il solo desktop. Safari su iPhone e Chrome su Android fisici restano da verificare.

Il lavoro successivo sulla personalizzazione è documentato nella sezione M3.

## Risultati precedenti · M0 e M1

Base `7446d52` (0.9.1), branch `feature/1.0-offline`, motore locale 1.4.0. Il risultato riguarda i casi di accettazione del [piano](piano-reportage.md). La naturalità sui turni di lavoro e il tempo risparmiato restano da misurare.

| Verifica | 0.9.1 | M1 |
| --- | --- | --- |
| Vitest | 44 superati | 49 superati |
| TypeScript e build PWA | riusciti | riusciti |
| Playwright desktop e mobile emulato | 27 superati, 1 saltato | 29 superati, 1 saltato |

Playwright ha usato il binario Chromium di sistema su build isolate. La suite esegue il download PDF su desktop e salta esplicitamente la replica mobile. Il nuovo scenario verifica in modalità aereo entrambe le fasi di affluenza, modifica della bozza e riapertura.

La [baseline sintetica](../tests/fixtures/offline-091.json) registra input, testo delle tre sezioni e avvisi effettivi della 0.9.1 a impostazioni predefinite, variante 0, input in Attività. I [test M1](../tests/offline-m1.test.ts) usano gli stessi input e verificano i fatti consentiti. Per esempio, nella baseline il contatore a 15 e l’appunto «16 vendite» davano zero avvisi. M1 segnala entrambi i valori e conserva i dati originali.

Il ripristino è stato verificato in un IndexedDB simulato isolato, confrontando appunti e testo salvato anche su un archivio preesistente. Nel repository è presente soltanto il backup sintetico ripetibile. Su quattro report completati da appunti, a parità di impostazioni, i due motori hanno prodotto lo stesso testo in quattro casi su quattro. M1 ha indicizzato 33 passaggi originali. Nessuno ha attivato le nuove formulazioni. Il campione conferma la tracciabilità dei passaggi e lascia ancora da dimostrare un vantaggio editoriale sul campo.

Il percorso guidato continua a usare le condizioni e le formulazioni configurate.

**Limiti rilevati in M1.** Il riconoscimento di proposizioni copre famiglie circoscritte. Il testo ambiguo può ancora richiedere revisione. Un orario dopo mezzanotte mantiene l’ordine di dettatura. Le evidenze contengono gli intervalli degli appunti; selezione della frase in interfaccia e allineamento dopo modifiche manuali sono lavoro M2. La memoria delle correzioni rimane M3. Prima del rilascio restano la prova su Safari/iPhone e Chrome/Android fisici e il confronto editoriale su serate tenute fuori dallo sviluppo.

## Stato della versione pubblicata · 3 dicembre 2026

La versione pubblicata comprende il questionario a più livelli, il motore locale 1.3.0 e gli approfondimenti per i report brevi. Il Worker pubblico è attivo. Gemini ha generato un report nella prova dell’utente. Per Claude, Groq e OpenAI sono stati verificati gli adattatori con risposte simulate.

L’ultimo aggiornamento funzionale è [8b3c4db](https://github.com/kkvara/ploom-reportage/commit/8b3c4db). Le prove su telefono svolte in Chromium simulano la visualizzazione mobile. La prova sul dispositivo di ciascun collega copre anche installazione, tastiera e passaggio ad Airtable.

## Verifiche iniziali del 2 dicembre

| Verifica | Esito |
| --- | --- |
| TypeScript e build di produzione | Superati |
| Test unitari/integrativi | 29 superati |
| Playwright desktop e viewport mobile Chromium | 17 superati; 1 duplicato del test PDF intenzionalmente saltato su mobile |
| Creazione, modifica, salvataggio e riapertura | Verificati nel browser |
| Risposte condizionali e cambio modalità | Verificati nel browser |
| Avvio e generazione senza rete dopo il precache | Verificati nel browser |
| Importazione senza intestazioni | Verificata con assegnazione manuale e originale conservato |
| Eliminazione della bozza aperta | Verificato che non ricompaia entrando in Nuovo |
| Connessione provider e blocco gratuito | Verificati con endpoint simulato, nessuna generazione esterna |
| Screenshot desktop/mobile, tema scuro, overflow | Controllati |
| PDF di prova su due pagine | Esportato, estratto e ispezionato visivamente; titoli e accenti corretti |
| Worker Cloudflare | Build `wrangler deploy --dry-run` riuscita |
| Audit npm dipendenze di produzione | 0 vulnerabilità segnalate al controllo |

I test mobile sono emulazione Chromium, non Safari/iOS fisico. Nessuna chiamata a pagamento è stata eseguita.

## Copertura funzionale

| Area | Stato |
| --- | --- |
| Home, Nuovo, Archivio, Providers, Impostazioni | Implementate |
| Appunti, report parziali, salvataggio automatico | Implementati |
| Questionario configurabile, condizioni e nove tipi di campo | Implementati |
| Skill Ploom originale, dizionario, referenze e varianti | Integrati |
| Motore locale | Funzionante; conservativo sugli appunti complessi, più strutturato sul questionario |
| Prompt e importazione chatbot | Implementati |
| Modifica, cronologia, correzioni, copia e quattro esportazioni | Implementate |
| Archivio, filtri, duplicazione e backup | Implementati |
| PWA, offline, icone, guida installazione e aggiornamenti | Implementati |
| Adapter Gemini/Groq/OpenAI/Claude | Implementati; testati con mock, non con chiavi reali |
| JSON strutturato Gemini | Implementato; altre risposte normalizzate da Markdown o JSON |
| Annullamento, timeout, credenziali e quote esaurite | Gestiti, senza retry automatici |
| Tutorial | Sei passaggi specifici per provider, accesso visibile e avanzamento salvato |
| Costi e quote | Contatori locali e limite impostabile; quota/piano ufficiale non verificabili indicati come tali |
| Sicurezza backend | Origini esplicite, autenticazione gateway, rate limiting, destinazioni fisse, limiti input, errori ridotti |
| Credenziali | Chiavi provider cifrate in un IndexedDB separato sul dispositivo, escluse dai backup |
| Cloudflare Pages/Workers | Build e configurazioni pronte; account non autenticato, nessun deploy eseguito |
| GitHub | Repository pubblico kkvara/ploom-reportage, sorgenti verificati e workflow Pages attivo |
| GitHub Pages | Pubblicazione riuscita, test CI 29/29, home e tutorial verificati sull’indirizzo HTTPS |
| Airtable | Precompilazione verificata sui tre campi reali delle note, senza inviare il modulo |

## Limiti espliciti

- Non viene promessa qualità equivalente a un LLM per qualsiasi trascrizione libera. Il fallback conserva i passaggi non compresi e segnala la revisione.
- Allungamento/accorciamento/riformulazione sono prompt di revisione. La rigenerazione locale usa gli appunti o le risposte; non inventa approfondimenti.
- Modificare/importare la skill Markdown non crea automaticamente nuove regole locali. Le categorie aggiuntive richiedono estensione dello schema e migrazione.
- Streaming, OAuth, endpoint personalizzati, Ollama/LM Studio e sincronizzazione cloud non sono implementati.
- Il tutorial conserva il passaggio raggiunto; le chiavi dei provider collegati si conservano sul dispositivo fino alla disconnessione o alla cancellazione dei dati del sito.
- Non si può verificare la gratuità attraverso il semplice elenco dei modelli: Solo servizi gratuiti blocca le generazioni API. Le quote ufficiali e i reset non vengono stimati senza una fonte affidabile.
- I test non certificano la correttezza semantica di qualunque testo, né l'assenza di ogni vulnerabilità.
- I font PDF standard coprono l'italiano; alfabeti non latini richiedono un font Unicode.
- L’indirizzo HTTPS pubblico permette l’installazione. Il collaudo su telefoni fisici resta da effettuare.

## Passi di rilascio rimasti

1. Per la sola generazione API: accesso dell’utente all’account Cloudflare e scelta del Worker.
2. Configurazione dell'origine autorizzata e del segreto del gateway.
3. Configurazione dell’indirizzo Worker nell’app pubblicata.
4. Prova con un provider personale e un modello effettivamente disponibile, dopo verifica del piano.
5. Collaudo su iPhone/iPad Safari e Android reali, inclusi installazione, tastiera e storage.

Questi passaggi richiedono accesso ad account o dispositivi non disponibili durante lo sviluppo; nessun esito è stato simulato.
