import {readFile} from 'node:fs/promises';
import {test,expect} from '@playwright/test';
test('crea, genera, modifica e recupera un report dopo reload',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
 await page.getByLabel('Nome del locale').fill('Locale di verifica');await page.getByPlaceholder('Affluenza, andamento').fill('Dalle 21:30 meno gente. Nessuna vendita.');
 await page.getByRole('button',{name:'Genera',exact:true}).click();await expect(page.getByLabel('Report Attività')).toHaveValue(/21:30/);
 await page.getByLabel('Report Attività').fill('Testo rivisto, nessuna vendita.');await expect(page.getByText('Modifiche salvate',{exact:true})).toBeVisible();
 await page.reload();await page.getByRole('button',{name:/Locale di verifica/}).click();await expect(page.getByLabel('Report Attività')).toHaveValue('Testo rivisto, nessuna vendita.');
 await page.getByRole('button',{name:'Completa report'}).click();await expect(page.locator('.output-panel .badge')).toHaveText('Completato');
});
test('questionario condizionale e dati conservati cambiando modalità',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();await page.getByRole('button',{name:'Domande guidate',exact:true}).click();
 await page.getByLabel("Come è stata l'affluenza?",{exact:true}).selectOption('Alta nella prima metà');
 await page.getByLabel("L'affluenza è cambiata in modo significativo?",{exact:true}).selectOption('È diminuita');await page.getByLabel('A che ora è iniziato il calo?',{exact:true}).fill('21:30');
 await page.getByLabel("L'affluenza è cambiata in modo significativo?",{exact:true}).selectOption('No');await expect(page.getByLabel('A che ora è iniziato il calo?',{exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Automatica',exact:true}).click();await page.getByRole('button',{name:'Manuale',exact:true}).click();await page.getByRole('button',{name:'Genera',exact:true}).click();await expect(page.getByLabel('Report Attività')).not.toHaveValue(/21:30/);await expect(page.getByLabel('Report Attività')).toHaveValue(/prima metà/);
});
test('offline dopo precache e riapertura archivio',async({page,context})=>{
 await page.goto('/');await page.evaluate(async()=>{await navigator.serviceWorker.ready;});await page.reload();await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();await page.getByLabel('Nome del locale').fill('Offline test');await page.getByPlaceholder('Affluenza, andamento').fill('Nessuna vendita.');await expect(page.getByText('Modifiche salvate',{exact:true})).toBeVisible();
 await context.setOffline(true);await page.reload();await page.getByRole('button',{name:/Offline test/}).click();await page.getByRole('button',{name:'Genera',exact:true}).click();await expect(page.getByLabel('Report Attività')).toHaveValue(/Non sono state registrate vendite/);await context.setOffline(false);
});
test('importa una risposta senza titoli conservando l’originale',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();await page.getByRole('button',{name:'Importa report dall’AI'}).click();await page.getByLabel('Risposta originale AI').fill('Testo senza intestazioni');await page.getByRole('button',{name:'Importa e salva'}).click();await expect(page.getByText('I titoli non sono stati riconosciuti.',{exact:false})).toBeVisible();await page.getByRole('dialog').getByLabel('Attività',{exact:true}).fill('Testo assegnato.');await page.getByRole('button',{name:'Importa e salva'}).click();await expect(page.getByLabel('Report Attività')).toHaveValue('Testo assegnato.');
});
test('nessun overflow su home, editor e impostazioni',async({page},info)=>{
 await page.goto('/');await expect(page.getByRole('heading',{name:/Ploom Reportage/})).toBeVisible();await page.screenshot({path:`tmp/qa/home-${info.project.name}.png`,fullPage:true});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();await page.screenshot({path:`tmp/qa/editor-${info.project.name}.png`,fullPage:true});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.locator('nav:visible').getByRole('button',{name:'Impostazioni',exact:true}).click();await page.getByRole('button',{name:'Scuro',exact:true}).click();await page.screenshot({path:`tmp/qa/settings-${info.project.name}.png`,fullPage:true});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('eliminare il report aperto non lo fa riapparire entrando in Nuovo',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();await page.getByLabel('Nome del locale').fill('Da eliminare');await page.locator('nav:visible').getByRole('button',{name:'Archivio',exact:true}).click();
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Elimina Da eliminare',exact:true}).click();await expect(page.getByRole('button',{name:'Elimina Da eliminare',exact:true})).toHaveCount(0);
 await page.locator('nav:visible').getByRole('button',{name:/^Nuovo(?: report)?$/}).click();await expect(page.getByLabel('Nome del locale')).toHaveValue('');
});
test('verifica provider e blocco gratuito senza trasmettere il prompt',async({page})=>{
 await page.goto('/');await page.locator('nav:visible').getByRole('button',{name:'Impostazioni',exact:true}).click();
 const freeOnly=page.getByRole('checkbox',{name:'Solo servizi gratuiti'});await expect(freeOnly).not.toBeChecked();await freeOnly.check();await page.locator('nav:visible').getByRole('button',{name:'Providers',exact:true}).click();
 let generations=0;await page.route('http://127.0.0.1:8787/api/provider',async route=>{const data=route.request().postDataJSON();if(data.action==='generate')generations++;await route.fulfill({json:data.action==='models'?{models:['gemini-3.5-flash-lite']}:{text:'### Attività\nRisposta simulata.',tokens:10}});});
 await page.getByText('Collegamento al backend',{exact:true}).click();await page.getByLabel('Indirizzo del backend').fill('http://127.0.0.1:8787');await page.getByLabel('Codice di accesso del backend').fill('fake-test-access');
 const card=page.locator('.provider-card').filter({has:page.getByRole('heading',{name:'Google Gemini',exact:true})});await card.getByLabel('Chiave API personale').fill('fake-api-test-key');await card.getByRole('button',{name:'Collega',exact:true}).click();await expect(card.getByText('Collegato',{exact:true})).toBeVisible();await card.getByRole('combobox',{name:'Modello',exact:true}).selectOption('gemini-3.5-flash-lite');
 await page.locator('nav:visible').getByRole('button',{name:/^Nuovo(?: report)?$/}).click();await page.getByPlaceholder('Affluenza, andamento').fill('Nessuna vendita.');await page.getByRole('button',{name:'Automatica',exact:true}).click();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Genera',exact:true}).click();await expect(page.getByRole('alert')).toContainText('gratuità');expect(generations).toBe(0);await expect(page.getByPlaceholder('Affluenza, andamento')).toHaveValue('Nessuna vendita.');
});
test('esporta PDF e backup senza credenziali',async({page},info)=>{
 test.skip(info.project.name!=='desktop','Un solo PDF di verifica');
 await page.goto('/');await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();await page.getByLabel('Nome del locale').fill('Esempio dimostrativo · Verifica PDF');await page.getByRole('button',{name:'Importa report dall’AI'}).click();
 const paragraph='Questo è un testo dimostrativo per verificare l’esportazione. L’attività è descritta con accenti, apostrofi e una quantità esplicita: 21:30. Non rappresenta una serata reale. ';
 await page.getByLabel('Risposta originale AI').fill(['Attività','Prodotto','Format e Experience'].map(title=>'### '+title+'\n'+paragraph.repeat(8)).join('\n\n'));await page.getByRole('button',{name:'Importa e salva'}).click();await page.getByText('Esporta e importa',{exact:true}).click();
 const pdfPromise=page.waitForEvent('download');await page.getByRole('button',{name:'PDF',exact:true}).click();await (await pdfPromise).saveAs('tmp/qa/report-verifica.pdf');
 await page.locator('nav:visible').getByRole('button',{name:'Impostazioni',exact:true}).click();await page.getByRole('button',{name:'Backup e privacy',exact:true}).click();const backupPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Esporta backup',exact:true}).click();const dl=await backupPromise;await dl.saveAs('tmp/qa/backup-verifica.json');
});

test('tutorial riprendibile e Airtable con il testo aggiornato',async({page},info)=>{
 await page.goto('/');await expect(page.getByRole('link',{name:'Apri modulo Airtable'})).toHaveAttribute('href',/airtable.com/);
 await page.locator('nav:visible').getByRole('button',{name:'Providers',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Le tue AI'})).toBeVisible();await page.screenshot({path:'tmp/qa/providers-'+info.project.name+'.png',fullPage:true});
 await page.getByRole('button',{name:'Tutorial guidato · Claude'}).click();await page.getByRole('button',{name:'Avanti',exact:true}).click();await expect(page.getByRole('dialog')).toContainText('Claude Platform');
 await page.getByRole('button',{name:'Chiudi',exact:true}).click();await page.reload();await page.locator('nav:visible').getByRole('button',{name:'Providers',exact:true}).click();await page.getByRole('button',{name:'Riprendi tutorial · Claude'}).click();await expect(page.getByRole('dialog')).toContainText('Passaggio 2 di 6');await page.getByRole('button',{name:'Chiudi',exact:true}).click();
 await page.locator('nav:visible').getByRole('button',{name:/^Nuovo(?: report)?$/}).click();await page.getByPlaceholder('Affluenza, andamento').fill('Nessuna vendita.');await page.getByRole('button',{name:'Genera',exact:true}).click();await page.getByLabel('Report Attività').fill('Nota aggiornata: A&B.');
 const href=await page.getByRole('link',{name:'Apri Airtable precompilato'}).getAttribute('href');expect(new URL(href!).searchParams.get("prefill_Altre note sull'attività")).toBe('Nota aggiornata: A&B.');
 await expect(page.getByRole('link',{name:'Apri Airtable precompilato'})).toHaveAttribute('target','_blank');
});

test('prompt esterno breve e skill scaricabile',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
 await page.getByPlaceholder('Affluenza, andamento').fill('Postazione ben visibile.');
 await page.getByLabel('Cosa vuoi ottenere?').selectOption('prompt');await page.getByRole('button',{name:'Genera',exact:true}).click();
 await expect(page.getByText('NON DIMENTICARE DI MANDARGLI LA SKILL!')).toBeVisible();
 await expect(page.getByLabel('Prompt per AI')).toHaveValue(/skill allegata/);
 const downloading=page.waitForEvent('download');await page.getByRole('button',{name:'Scarica skill'}).click();expect((await downloading).suggestedFilename()).toBe('SKILL.md');
});

test('evento e feedback per caratteristica si aprono solo dopo la scelta',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
 await page.getByRole('button',{name:'Domande guidate',exact:true}).click();
 await page.getByLabel('Erano presenti eventi o ricorrenze?').selectOption('true');
 await page.getByRole('checkbox',{name:'Festa di compleanno'}).check();
 await page.getByLabel('Erano presenti eventi o ricorrenze?').selectOption('false');
 await expect(page.getByRole('checkbox',{name:'Festa di compleanno'})).toHaveCount(0);
 await page.getByRole('button',{name:'Prodotto',exact:true}).first().click();
 await page.getByLabel('Sono stati raccolti feedback sul prodotto?').selectOption('Sì');
 await page.getByRole('checkbox',{name:'Impugnatura',exact:true}).check();
 await page.getByRole('checkbox',{name:'Presa comoda'}).check();
 await page.getByRole('checkbox',{name:'EVO Gold',exact:true}).check();
 await page.getByRole('checkbox',{name:'Molto apprezzata',exact:true}).check();
 await page.getByRole('button',{name:'Genera',exact:true}).click();
 await expect(page.getByLabel('Report Prodotto')).toHaveValue(/presa comoda.*EVO Gold.*molto apprezzata/i);
});

test('il report breve si arricchisce solo con la risposta confermata',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
 await page.getByPlaceholder('Affluenza, andamento').fill('Musica alta.');
 await page.getByRole('button',{name:'Genera',exact:true}).click();
 const panel=page.getByRole('region',{name:'Aiuto per completare il report'});
 await expect(panel.getByRole('heading')).toHaveText("Report un po' corto, ti aiuto!");
 await panel.getByLabel('Ripetizione delle spiegazioni').check();
 await panel.getByRole('button',{name:'Integra nel report'}).click();
 await expect(page.getByLabel('Report Attività')).toHaveValue(/ripetizione delle spiegazioni/i);
 await expect(panel).toHaveCount(0);
});

test('il modello e la chiave collegata tornano alla riapertura e Disconnetti li rimuove',async({page,context})=>{
 await context.route('https://report-assistant-api.ploom-reportage.workers.dev/api/provider',r=>r.fulfill({json:{models:['gemini-3.5-flash-lite','gemini-test-future','gemini-test-other']}}));
 const providers=async(p:typeof page)=>{await p.goto('/');await p.locator('nav:visible').getByRole('button',{name:'Providers',exact:true}).click();return p.locator('.provider-card').filter({has:p.getByRole('heading',{name:'Google Gemini',exact:true})});};
 const card=await providers(page);await card.getByLabel('Chiave API personale').fill('fake-test-local-key');await card.getByRole('button',{name:'Collega',exact:true}).click();await expect(card.getByText('Collegato',{exact:true})).toBeVisible();
 await card.getByRole('combobox',{name:'Modello',exact:true}).selectOption('gemini-test-future');
 const next=await context.newPage();await page.close();const restored=await providers(next);
 await expect(restored.getByRole('combobox',{name:'Modello',exact:true})).toHaveValue('gemini-test-future');
 await restored.getByRole('button',{name:'Verifica connessione'}).click();await expect(restored.getByText('Collegato',{exact:true})).toBeVisible();
 await restored.getByRole('button',{name:'Disconnetti'}).click();await expect(restored.getByText('Non collegato',{exact:true})).toBeVisible();
 const cleared=await providers(next);await expect(cleared.getByRole('button',{name:'Collega',exact:true})).toBeDisabled();
});
test('contatori per report, gadget condizionali e download PNG',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
 await page.getByLabel('Nome del locale').fill('Contatori QA');
 const panel=page.getByRole('region',{name:'Contatori attività'});
 await panel.getByLabel('Numero Trial',{exact:true}).fill('30');
 await expect(panel.getByLabel('Totale format')).toHaveText('30');
 await panel.getByRole('button',{name:'Salva foto del contatore'}).click();
 const preview=page.getByRole('dialog',{name:'Foto del contatore'});
 await expect(preview.getByRole('img')).toHaveJSProperty('naturalWidth',1000);
 await preview.getByRole('button',{name:'Chiudi'}).click();
 await panel.getByRole('combobox',{name:'Format',exact:true}).selectOption('Scan');await panel.getByRole('combobox',{name:'Gadget',exact:true}).selectOption('Art tag');
 await panel.getByRole('button',{name:'Aumenta Art tag'}).click();await panel.getByLabel('Numero Ice breaking').fill('37');
 await expect(page.getByText('Modifiche salvate',{exact:true})).toBeVisible();
 await page.reload();await page.getByRole('button',{name:/Contatori QA/}).click();await expect(panel.getByLabel('Numero Art tag')).toHaveValue('1');await expect(panel.getByLabel('Numero Ice breaking')).toHaveValue('37');
 await panel.getByRole('combobox',{name:'Format',exact:true}).selectOption('Custom');await expect(panel.getByRole('combobox',{name:'Gadget',exact:true})).toHaveValue('Pochette');
 await panel.getByRole('combobox',{name:'Format',exact:true}).selectOption('Personalizzato');
 await panel.getByLabel('Nome del format').fill('Evento');await panel.getByLabel('Nome del gadget').fill('Borsa');
 await expect(panel.getByText('Evento',{exact:true})).toBeVisible();await expect(panel.getByLabel('Numero Borsa')).toHaveValue('1');
 await expect(panel.getByLabel('Totale format')).toHaveText('30');
 const downloaded=page.waitForEvent('download');await panel.getByRole('button',{name:'Scarica contatori PNG'}).click();
 const file=await downloaded;expect(file.suggestedFilename()).toMatch(/Contatori-QA.*\.png$/);await file.saveAs('tmp/qa/contatori.png');
});

test('in modalità aereo sviluppa le due fasi e conserva la revisione',async({page,context})=>{
 await page.goto('/');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.reload();
 await context.setOffline(true);
 await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
 await page.getByLabel('Nome del locale').fill('Verifica offline M1');
 await page.getByPlaceholder('Affluenza, andamento').fill('poca gente fino alle 22 poi pieno');
 await page.getByRole('button',{name:'Genera',exact:true}).click();
 const output=page.getByLabel('Report Attività');
 await expect(output).toHaveValue(/22.*contenuta.*Successivamente.*riempito/);
 await output.fill('Testo verificato offline.');
 await expect(page.getByText('Modifiche salvate',{exact:true})).toBeVisible();
 await page.reload();
 await page.getByRole('button',{name:/Verifica offline M1/}).click();
 await expect(output).toHaveValue('Testo verificato offline.');
});

test('consulta la fonte nel contesto offline e rileva modifiche manuali',async({page,context})=>{
 await page.goto('/');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.reload();
 await context.setOffline(true);
 await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
 await page.getByPlaceholder('Affluenza, andamento').fill('Prima al desk poi ai tavoli.');
 await page.getByRole('button',{name:'Genera',exact:true}).click();
 const sources=page.getByRole('button',{name:'Fonti di Attività'});
 await sources.click();
 const dialog=page.getByRole('dialog',{name:'Fonti · Attività'});
 await dialog.getByText('L’attività si è svolta prima al desk e poi ai tavoli.',{exact:true}).click();
 await dialog.getByText('Vedi nel contesto').click();
 await expect(dialog.locator('mark')).toHaveText('Prima al desk poi ai tavoli.');
 await dialog.getByRole('button',{name:'Chiudi'}).click();
 await page.getByLabel('Report Attività').fill('Revisione del team.');
 await sources.click();
 await expect(dialog.getByText(/Il testo salvato differisce/)).toBeVisible();
 await expect(dialog.locator('mark')).toHaveCount(0);
});

test('ricorda lo stile su conferma e permette di gestirlo offline',async({page,context})=>{
 await page.goto('/');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.reload();
 await context.setOffline(true);
 await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
 await page.getByLabel('Nome del locale').fill('Memoria QA');
 await page.getByPlaceholder('Affluenza, andamento').fill('poca gente fino alle 22 poi pieno');
 await page.getByRole('button',{name:'Genera',exact:true}).click();
 const output=page.getByLabel('Report Attività');
 const before=await output.inputValue();
 const section=page.locator('.output-section').filter({has:output});
 await section.getByText('Revisiona sezione').click();
 await section.getByRole('button',{name:'Segnala una correzione'}).click();
 const dialog=page.getByRole('dialog',{name:'Correggi · Attività'});
 await dialog.getByRole('button',{name:'Prova «In seguito»'}).click();
 await expect(dialog.getByLabel('Testo corretto')).toHaveValue(before.replace('Successivamente','In seguito'));
 const remember=dialog.getByRole('checkbox',{name:/Ricorda «In seguito»/});
 await expect(remember).not.toBeChecked();
 await remember.check();
 await dialog.getByRole('button',{name:'Salva correzione'}).click();
 await expect(dialog).toHaveCount(0);
 await page.reload();
 await page.getByRole('button',{name:/Memoria QA/}).click();
 page.on('dialog',d=>d.accept());
 await page.getByRole('button',{name:'Genera',exact:true}).click();
 await expect(output).toHaveValue(/In seguito il locale/);
 await page.getByRole('button',{name:'Apri preferenze'}).click();
 await page.getByRole('button',{name:'Motore',exact:true}).click();
 const active=page.getByRole('checkbox',{name:'Attiva «In seguito»'});
 await expect(active).toBeChecked();
 await active.uncheck();
 await page.getByLabel('Formulazione preferita').selectOption('0');
 await page.getByRole('button',{name:'Elimina «Successivamente»'}).click();
 await expect(page.getByText('Nessuna preferenza memorizzata.')).toBeVisible();
 await page.getByLabel('Importa preferenze').setInputFiles({name:'stile.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'ploom-style-v1',memory:{sequence:{choice:1,enabled:false}}}))});
 await expect(active).toHaveCount(0);
 await page.getByRole('button',{name:'Applica preferenze importate'}).click();
 await expect(active).not.toBeChecked();
 const downloading=page.waitForEvent('download');
 await page.getByRole('button',{name:'Esporta preferenze'}).click();
 const saved=await downloading;
 expect(JSON.parse(await readFile((await saved.path())!,'utf8'))).toEqual({format:'ploom-style-v1',memory:{sequence:{choice:1,enabled:false}}});
});

test('compone offline il giudizio negativo e conserva il confronto nel pannello fonti',async({page,context})=>{
 await page.goto('/');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.reload();
 await context.setOffline(true);
 await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
 const note='A due persone non è piaciuta molto la presa ma a tre persone sono piaciute le colorazioni';
 await page.getByPlaceholder('Commenti realmente raccolti').fill(note);
 await page.getByRole('button',{name:'Genera',exact:true}).click();
 await expect(page.getByLabel('Report Prodotto')).toHaveValue('La presa non è piaciuta molto a due persone, ma le colorazioni sono piaciute a tre persone.');
 await page.getByRole('button',{name:'Fonti di Prodotto'}).click();
 const dialog=page.getByRole('dialog',{name:'Fonti · Prodotto'});
 await dialog.getByText(/^La presa non è piaciuta/).click();
 await dialog.getByText('Vedi nel contesto').click();
 await expect(dialog.locator('mark')).toHaveText(note);
});
