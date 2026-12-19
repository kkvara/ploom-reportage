# Ploom Reportage

Ho creato Ploom Reportage per facilitare il mio lavoro di Activator Guide di Ploom. A fine serata voglio poter trasformare rapidamente ciò che ho osservato in un report, ricordando anche i dettagli che rischierei di tralasciare: come si è mossa la clientela, che cosa ha detto del prodotto e come si è svolta l’esperienza. Le domande guidate mi aiutano a ripercorrere questi momenti prima di consegnare il report.

Applicazione PWA in italiano per trasformare appunti e risposte guidate in report operativi. Il primo profilo è Ploom; la skill originale fornita è conservata in `skills/ploom/SKILL.md` e inviata direttamente nella modalità Automatica e scaricabile per i prompt esterni. Il lavoro rimane sul dispositivo per impostazione predefinita.

**Per chi compila i report:** [apri l’app](https://kkvara.github.io/ploom-reportage/) o consulta la [guida al primo report](docs/guida-utente.md).

## Sviluppo della versione 1.0

Sul branch `feature/1.0-offline` è disponibile il motore offline 1.9.0. [M6](docs/motore-e-benchmark.md#dettatura-e-confronto-m6) collega prove e giudizi, distingue le ipotesi dalle cause dichiarate e segnala le differenze fra Smart e Offline. Consulta i [sei esempi affiancati](docs/confronto-m6.md). La [grammatica italiana di M5](docs/motore-e-benchmark.md#grammatica-e-corpus-m5) gestisce alcuni dettati con più proposizioni, accordi e giudizi contrapposti. In **Impostazioni → Motore** puoi installare il pacchetto linguistico italiano da usare senza rete. Smart è disponibile nelle [build sperimentali](docs/motore-e-benchmark.md#confronto-m4). Puoi confermare una preferenza di stile da **Segnala una correzione** e gestirla in **Impostazioni → Motore**. Nell’editor, **Fonti di Attività**, **Fonti di Prodotto** e **Fonti di Format e Experience** permettono di verificare i passaggi della bozza locale. I [risultati delle milestone](docs/stato-progetto.md) indicano copertura, limiti e prove ancora da svolgere.

L’obiettivo è ridurre il tempo di revisione degli appunti liberi, mantenendo verificabile ogni frase del report. Il [brainstorming](docs/brainstorming-reportage.md) descrive le modalità proposte Offline, Smart online senza AI e AI con provider. Il [piano di sviluppo](docs/piano-reportage.md) raccoglie le prime modifiche al motore locale, i casi di prova e i criteri di valutazione.

## Avvio rapido

Richiede Node.js 22.12+ (verificato con Node 24.20.0) e npm. Dal terminale nella cartella del progetto:

```powershell
npm ci
npm run dev
```

Aprire l'indirizzo mostrato, normalmente `http://127.0.0.1:5173`. Per verificare la versione installabile e offline:

```powershell
npm run build
npm run preview
```

Aprire `http://127.0.0.1:4173`, attendere **Pronta offline**. Il service worker è attivo nella build di produzione, non nel server di sviluppo. Non aprire `dist/index.html` direttamente dal disco.

## Funzioni disponibili

- Home con bozze, report recenti e accesso alla creazione.
- Appunti separati in Attività, Prodotto e Format; dettatura tramite tastiera del dispositivo.
- Questionario tipizzato con nove tipi di campo, condizioni, opzioni facoltative e feedback per referenza.
- Generazione locale senza API, conservativa sul testo libero e basata su formulazioni nelle risposte guidate.
- Suggerimenti di approfondimento; report parziali senza riempitivi.
- Prompt breve modificabile con skill allegabile per ChatGPT, Gemini, Claude e Perplexity; importazione delle risposte, anche senza intestazioni riconoscibili.
- Editor, cronologia, ripristino, copia, raccolta delle correzioni.
- Archivio IndexedDB con ricerca, filtri, duplicazione, eliminazione con conferma ed esportazione multipla JSON.
- Cinque contatori per report con immagine PNG scaricabile per gli allegati Airtable. Il totale del format segue i trial e il gadget dipende dal format scelto., TXT, Markdown e JSON; backup versionato, validato e senza credenziali.
- Tema chiaro/scuro/sistema, layout mobile e desktop, manifest, icone, cache offline e aggiornamenti su richiesta.
- Editor visuale delle domande, condizioni e formulazioni; import/export JSON.
- Import/export/duplicazione delle skill, dizionario e referenze modificabili.
- Adapter per Gemini, Groq, OpenAI e Anthropic; verifica tramite elenco dei modelli, generazione, tutorial, annullamento e gestione degli errori.

Le azioni **Allunga**, **Accorcia** e **Riformula** creano esplicitamente un prompt di revisione. Non simulano capacità linguistiche locali non implementate.

## Architettura

| Area | File principali |
| --- | --- |
| Interfaccia React e stato della bozza | `src/App.tsx`, `src/pages/`, `src/components/` |
| Schema e validazione Zod | `src/types.ts` |
| Persistenza Dexie e backup | `src/database.ts` |
| Motore locale ed evidenze | `src/engines/local-writer.ts`, `src/engines/evidence.ts` |
| Condizioni e risposte effettive | `src/engines/questionnaire.ts` |
| Prompt e import/export | `src/engines/prompt-builder.ts`, `src/engines/import-export.ts` |
| Skill e configurazione Ploom | `skills/ploom/` |
| Provider e archivio locale delle chiavi | `src/providers/` |
| Gateway Cloudflare Worker | `worker/` |
| Test unitari e browser | `tests/` |

React, TypeScript, Vite, Tailwind, Lucide, Dexie, Zod, jsPDF, Vitest e Playwright. Le versioni verificate sono fissate in `package.json` e `package-lock.json`; usare `npm ci` per riprodurle. Il frontend non dipende dal Worker per nessuna funzione locale.

## Backend e provider

La modalità locale non richiede account, backend o credenziali. Le API richiedono un Worker configurato e chiavi personali. Nessuna chiave dello sviluppatore è inclusa.

Nell’app pubblicata il Worker è già configurato. Aprire **Providers**, collegare la propria chiave e verificare il modello preselezionato. La chiave verificata viene salvata cifrata sul dispositivo. Disconnetti la rimuove. Il Worker applica limiti per indirizzo IP e inoltra solo agli endpoint dei provider supportati.

Per un’istanza personale configurare le origini in `worker/wrangler.jsonc`, eseguire `npx wrangler login` e `npm run worker:deploy`, quindi indicare il nuovo URL in **Collegamento al backend**. Per richiedere un codice condiviso impostare `PUBLIC_BYOK` su `"false"` e configurare il segreto `APP_ACCESS_TOKEN` con Wrangler. Per sviluppo locale usare `npm run worker:dev`.

**Solo servizi gratuiti** è disattivato nelle nuove installazioni. Le preferenze già salvate vengono mantenute. Gli endpoint implementati non attestano la gratuità del progetto/modello: attivando questa opzione la generazione API viene quindi bloccata. La verifica della chiave legge i modelli, senza generare testo. Per autorizzare richieste potenzialmente fatturabili, disattivare esplicitamente la preferenza dopo avere controllato la console del provider. Non ci sono retry o fallback automatici.

I contatori sono tentativi effettuati da questa app nella data locale e token restituiti dal provider. Le quote residue, il piano, il reset del provider e i report residui non verificabili non vengono inventati. Un annullamento o un timeout può comunque corrispondere a una richiesta elaborata dal provider.

## GitHub Pages e installazione sul telefono

Repository: https://github.com/kkvara/ploom-reportage. Il workflow `.github/workflows/pages.yml` esegue test, build e pubblicazione su GitHub Pages a ogni modifica di main. In Settings → Pages scegliere GitHub Actions. Il percorso di build è `/ploom-reportage/`.

App pubblicata: https://kkvara.github.io/ploom-reportage/. Aprirlo nel browser del telefono: su iPhone usare Safari → Condividi → Aggiungi alla schermata Home; su Android il comando Installa app/Aggiungi alla schermata Home del browser. I dati restano nel browser di ciascun dispositivo.

## Consegna su Airtable

La Home apre il modulo aziendale. Dopo la generazione, **Apri Airtable precompilato** trasferisce le sezioni ai tre campi delle note, compresi gli aggiornamenti manuali. Non seleziona l’attività, non inventa valutazioni e non invia il modulo. Per testi molto lunghi è disponibile la copia separata delle sezioni. Il collegamento contiene i testi da trasferire: non condividerlo come collegamento generico dell’app.

## Pubblicazione alternativa su Cloudflare Pages

```powershell
npm run build
npx wrangler pages deploy dist --project-name report-assistant
```

Creare/selezionare prima il progetto Pages nel proprio account. In alternativa collegare un repository GitHub privato: comando build `npm run build`, cartella output `dist`, Node 24. Il sito servito via HTTPS può essere installato sui dispositivi compatibili. Il codice non forza un account per le funzioni locali.

Prima del deploy del Worker aggiungere l'origine HTTPS Pages a `ALLOWED_ORIGINS`. La CSP in `public/_headers` consente gli endpoint `*.workers.dev`. Se il Worker usa un dominio personalizzato, aggiungerne **l'origine esatta** a `connect-src` e ricompilare. Le richieste ai provider non vengono mai memorizzate nella cache PWA.

Il Worker Cloudflare non è ancora pubblicato. Gli appunti storici e la specifica originale rimangono esclusi dal repository e dalla build; la skill incorporata è parte del frontend ed è leggibile da chi riceve l’app.

## Guida e manutenzione

- [Guida utente](docs/guida-utente.md)
- [Motore e benchmark](docs/motore-e-benchmark.md)
- [Estendere skill, questionari e provider](docs/estensioni.md)
- [Stato dei requisiti e verifiche](docs/stato-progetto.md)
- [Fonti tecniche](docs/fonti-tecniche.md)
- [Changelog](CHANGELOG.md)

## Test

```powershell
npm test
npm run build
npm run test:e2e
```

I test E2E usano Chrome installato, con viewport desktop e mobile; il nome del dispositivo emulato non indica un test sul relativo dispositivo fisico o sul browser Safari. Per un ambiente senza Chrome installare Chromium con Playwright e rimuovere `channel: 'chrome'` dalla configurazione. Il server E2E viene avviato direttamente con Node. `--bypass-lock` evita falsi blocchi derivanti da processi terminati in ambienti Windows isolati; la porta rimane fissa e non viene sottratta a un altro server.

I test provider usano risposte simulate, senza consumi API. L'assenza di credenziali reali impedisce di attestare un collegamento end-to-end con gli account dell'utente. Il motore conserva fatti riconoscibili e fallback, ma non offre una garanzia matematica di correttezza semantica: ogni report va revisionato.

## Privacy e limiti

Salvataggio con debounce di 250 ms e flush alla navigazione/visibilità. Errori IndexedDB vengono esposti; non viene sostituito automaticamente l'archivio. Una terminazione forzata immediata del processo può precedere la scrittura: nessuna web app può garantire il salvataggio dopo l'arresto del browser. Un solo dispositivo/browser contiene i propri dati; il trasferimento avviene mediante backup. Evitare modifiche simultanee dello stesso report in più schede.

La skill importata influenza i prompt AI, ma non viene interpretata come codice dal motore locale. Le skill nuove richiedono regole dedicate per la generazione locale. Le tre categorie iniziali sono esplicite nello schema: aggiungerne altre richiede una migrazione e l'estensione delle viste.

Streaming e autenticazioni OAuth dei provider non sono implementati; la UI utilizza risposte complete e chiavi API. Ollama/LM Studio e altri endpoint sono punti di estensione futuri, non collegamenti disponibili. Le quote ufficiali non esposte dalle API restano non verificabili. Il PDF usa un carattere standard per l'italiano; per alfabeti non latini è necessario integrare un font Unicode.
