import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const pack=JSON.parse(readFileSync('public/lingua/it-reportage-1.json','utf8'));

test('installa il pacchetto, mantiene la versione valida e genera senza rete',async({page,context})=>{
 await page.goto('/');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.reload();
 await page.getByRole('button',{name:'Apri preferenze'}).click();
 await page.getByRole('button',{name:'Motore',exact:true}).click();
 await page.getByRole('button',{name:'Scarica pacchetto'}).click();
 await expect(page.getByText('Pacchetto verificato.')).toBeVisible();
 await context.route('**/lingua/*.json',route=>route.fulfill({json:{rules:[]}}));
 await page.getByRole('button',{name:'Verifica e aggiorna'}).click();
 await expect(page.getByText(/Download non riuscito/)).toBeVisible();
 await context.setOffline(true);
 await page.reload();
 await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
 await page.getByPlaceholder('Affluenza, andamento').fill('Ci siamo alternati al desk.');
 await page.getByRole('button',{name:'Genera',exact:true}).click();
 await expect(page.getByLabel('Report Attività')).toHaveValue(pack.rules[2].text);
 await page.getByRole('button',{name:'Fonti di Attività'}).click();
 const dialog=page.getByRole('dialog',{name:'Fonti · Attività'});
 await dialog.getByText(pack.rules[2].text,{exact:true}).click();
 await dialog.getByText('Vedi nel contesto').click();
 await expect(dialog.locator('mark')).toHaveText('Ci siamo alternati al desk.');
});
test.describe('Smart sperimentale',()=>{
 test.skip(!process.env.VITE_SMART_ENDPOINT,'Richiede la build di prova Smart');
 test('chiede conferma, preserva modifiche tardive e offre la modalità locale',async({page,context})=>{
  const endpoint=process.env.VITE_SMART_ENDPOINT!;
  let release!:()=>void;
  const waiting=new Promise<void>(resolve=>{release=resolve;});
  let calls=0;
  await context.route(endpoint,async route=>{
   calls++;
   expect(route.request().postDataJSON()).toEqual({fragments:[{section:'attivita',source:'Ci siamo alternati al desk.'}]});
   if(calls===2)await waiting;
   await route.fulfill({json:pack});
  });
  await page.goto('/');
  await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
  await page.getByLabel('Nome del locale').fill('Dato da escludere');
  await page.getByPlaceholder('Affluenza, andamento').fill('Ci siamo alternati al desk.');
  const action=page.getByLabel('Cosa vuoi ottenere?');
  await action.selectOption('smart');
  const generate=page.getByRole('button',{name:'Genera',exact:true});
  page.once('dialog',d=>d.dismiss());
  await generate.click();
  expect(calls).toBe(0);
  page.on('dialog',d=>d.accept());
  await generate.click();
  const output=page.getByLabel('Report Attività');
  await expect(output).toHaveValue(pack.rules[2].text);
  await generate.click();
  await expect.poll(()=>calls).toBe(2);
  await output.fill('Testo verificato dal team.');
  release();
  await expect(page.getByText(/La bozza è cambiata/)).toBeVisible();
  await expect(output).toHaveValue('Testo verificato dal team.');
  await context.setOffline(true);
  await generate.click();
  await expect(page.getByText(/Connessione assente/)).toBeVisible();
  await action.selectOption('local');
  await generate.click();
  await expect(output).not.toHaveValue('Testo verificato dal team.');
  expect(calls).toBe(2);
 });
 test('interrompe una richiesta oltre il timeout e conserva gli appunti',async({page,context})=>{
  await context.route(process.env.VITE_SMART_ENDPOINT!,async route=>{
   await new Promise(resolve=>setTimeout(resolve,9000));
   await route.fulfill({json:pack}).catch(()=>{});
  });
  await page.goto('/');
  await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
  const notes=page.getByPlaceholder('Affluenza, andamento');
  await notes.fill('Ci siamo alternati al desk.');
  await page.getByLabel('Cosa vuoi ottenere?').selectOption('smart');
  page.on('dialog',d=>d.accept());
  await page.getByRole('button',{name:'Genera',exact:true}).click();
  await expect(page.getByText(/Smart non ha risposto/)).toBeVisible({timeout:12000});
  await expect(notes).toHaveValue('Ci siamo alternati al desk.');
  await expect(page.getByLabel('Report Attività')).toHaveCount(0);
 });
});

test('integra il Worker locale con il pannello delle fonti Smart',async({page})=>{
 test.skip(process.env.M4_LOCAL_WORKER!=='true'||process.env.VITE_SMART_ENDPOINT!=='http://127.0.0.1:8787/api/smart','Richiede Wrangler locale');
 await page.goto('/');
 await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
 await page.getByPlaceholder('Affluenza, andamento').fill('Verso le 00:30, ci siamo alternati al desk.');
 await page.getByLabel('Cosa vuoi ottenere?').selectOption('smart');
 page.once('dialog',dialog=>dialog.accept());
 await page.getByRole('button',{name:'Genera',exact:true}).click();
 await expect(page.getByLabel('Report Attività')).toHaveValue('Verso le 00:30, i componenti del team si sono alternati al desk.');
 await page.getByRole('button',{name:'Fonti di Attività'}).click();
 const dialog=page.getByRole('dialog',{name:'Fonti · Attività'});
 await dialog.getByText(/i componenti del team/).click();
 await dialog.getByText('Vedi nel contesto').click();
 await expect(dialog.locator('mark')).toHaveText('Verso le 00:30, ci siamo alternati al desk.');
});

test('Smart distingue una richiesta da una prova e ricostruisce le fonti offline',async({page,context})=>{
 test.skip(process.env.M4_LOCAL_WORKER!=='true'||process.env.VITE_SMART_ENDPOINT!=='http://127.0.0.1:8787/api/smart','Richiede Wrangler locale');
 await page.goto('/');
 await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
 const input='Verso le 23 circa, in tre ci hanno chiesto il prezzo ma non hanno voluto provare il dispositivo.';
 await page.getByPlaceholder('Affluenza, andamento').fill(input);
 await page.getByLabel('Cosa vuoi ottenere?').selectOption('smart');
 page.once('dialog',dialog=>dialog.accept());
 await page.getByRole('button',{name:'Genera',exact:true}).click();
 await expect(page.getByLabel('Report Attività')).toHaveValue('Verso le 23 circa, tre persone hanno chiesto informazioni sul prezzo, ma non hanno voluto provare il dispositivo.');
 await expect(page.getByText(/Smart ha modificato la formulazione in Attività/)).toBeVisible();
 await context.setOffline(true);
 await page.getByRole('button',{name:'Fonti di Attività'}).click();
 const dialog=page.getByRole('dialog',{name:'Fonti · Attività'});
 await dialog.getByText(/tre persone hanno chiesto/).click();
 await dialog.getByText('Vedi nel contesto').click();
 await expect(dialog.locator('mark')).toHaveText(input);
});

test('segnala la parità con la stessa variante locale',async({page,context})=>{
 test.skip(!process.env.VITE_SMART_ENDPOINT,'Richiede la build di prova Smart');
 await context.route(process.env.VITE_SMART_ENDPOINT!,route=>route.fulfill({json:{version:pack.version,rules:[]}}));
 await page.goto('/');
 await page.getByRole('button',{name:'Nuovo report',exact:true}).last().click();
 await page.getByPlaceholder('Affluenza, andamento').fill('All’inizio poca gente poi alle 23 locale pieno.');
 await page.getByLabel('Cosa vuoi ottenere?').selectOption('smart');
 page.once('dialog',dialog=>dialog.accept());
 await page.getByRole('button',{name:'Genera',exact:true}).click();
 await expect(page.getByText('Smart ha prodotto lo stesso testo del motore locale.')).toBeVisible();
});
