@echo off
setlocal
cd /d "%~dp0"
echo Accedi a Cloudflare nella pagina aperta da Wrangler.
call npx.cmd --no-install wrangler login
if errorlevel 1 goto failed
echo Pubblicazione del Worker personale.
call npx.cmd --no-install wrangler deploy --config worker/wrangler.jsonc
if errorlevel 1 goto failed
echo Crea e conserva un codice casuale nel tuo gestore password.
echo Incolla quel codice al prossimo prompt. La chiave Gemini va inserita solo nell'app.
call npx.cmd --no-install wrangler secret put APP_ACCESS_TOKEN --config worker/wrangler.jsonc
if errorlevel 1 goto failed
echo In Providers - Collegamento al backend inserisci URL workers.dev e codice scelto.
echo In Google Gemini inserisci la chiave e premi Collega, poi scegli il modello.
pause
exit /b 0
:failed
echo Configurazione interrotta. Controlla il messaggio di Wrangler qui sopra.
pause
exit /b 1
