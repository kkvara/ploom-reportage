# Stato del progetto — 2 dicembre 2026

Versione 0.9.1. Applicazione locale implementata e collaudata; distribuzione Cloudflare e verifica degli account AI richiedono credenziali dell'utente. Non viene dichiarata completata la pubblicazione V1.0.

## Verifiche eseguite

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
| Credenziali | Solo memoria; escluse da IndexedDB, backup, bundle e cache |
| Cloudflare Pages/Workers | Build e configurazioni pronte; account non autenticato, nessun deploy eseguito |
| GitHub | Repository kkvara/ploom-reportage; workflow Pages predisposto |

## Limiti espliciti

- Non viene promessa qualità equivalente a un LLM per qualsiasi trascrizione libera. Il fallback conserva i passaggi non compresi e segnala la revisione.
- Allungamento/accorciamento/riformulazione sono prompt di revisione. La rigenerazione locale usa gli appunti o le risposte; non inventa approfondimenti.
- Modificare/importare la skill Markdown non crea automaticamente nuove regole locali. Le categorie aggiuntive richiedono estensione dello schema e migrazione.
- Streaming, OAuth, endpoint personalizzati, Ollama/LM Studio e sincronizzazione cloud non sono implementati.
- Il tutorial conserva il passaggio raggiunto; le credenziali vengono intenzionalmente dimenticate.
- Non si può verificare la gratuità attraverso il semplice elenco dei modelli: Solo servizi gratuiti blocca le generazioni API. Le quote ufficiali e i reset non vengono stimati senza una fonte affidabile.
- I test non certificano la correttezza semantica di qualunque testo, né l'assenza di ogni vulnerabilità.
- I font PDF standard coprono l'italiano; alfabeti non latini richiedono un font Unicode.
- Per l'installazione sui telefoni serve pubblicare su HTTPS. Il solo indirizzo localhost del computer non è raggiungibile da un altro dispositivo.

## Passi di rilascio rimasti

1. Accesso dell'utente all'account Cloudflare e scelta del progetto Pages/Worker.
2. Configurazione dell'origine autorizzata e del segreto del gateway.
3. Verifica della pubblicazione GitHub Pages.
4. Prova con un provider personale e un modello effettivamente disponibile, dopo verifica del piano.
5. Collaudo su iPhone/iPad Safari e Android reali, inclusi installazione, tastiera e storage.

Questi passaggi richiedono accesso ad account o dispositivi non disponibili durante lo sviluppo; nessun esito è stato simulato.
