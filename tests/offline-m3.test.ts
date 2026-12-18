import 'fake-indexeddb/auto';
import {describe,it,expect} from 'vitest';
import {applyStyle,styleChange,styleMemorySchema} from '../src/engines/style-memory';
import {newReport,db,storeCorrection,backup,restoreBackup,getSettings} from '../src/database';
import {defaultSettings} from '../src/config';
import {generateLocal} from '../src/engines/local-writer';
import type {Correction} from '../src/types';
import legacy from './fixtures/backup-091.json';

describe('Memoria locale',()=>{
 it('riconosce una sostituzione isolata ed esclude rettifiche di fatti, cause e citazioni',()=>{
  expect(styleChange('Successivamente il locale era pieno.','In seguito il locale era pieno.')).toEqual({id:'sequence',choice:1});
  expect(styleChange('Successivamente 2 trial.','In seguito 3 trial.')).toBeUndefined();
  const memory={sequence:{choice:0,enabled:true}} as const;
  expect(applyStyle('In seguito alla pioggia. «In seguito il team è uscito».',memory)).toContain('In seguito alla pioggia');
  expect(applyStyle('In seguito alla pioggia.',memory)).toBe('In seguito alla pioggia.');
  expect(applyStyle('Ha detto: «In seguito sono uscito».',memory)).toBe('Ha detto: «In seguito sono uscito».');
  expect(styleMemorySchema.safeParse({unseen:{choice:0,enabled:true}}).success).toBe(false);
 });
 it('applica la scelta solo ai nuovi passaggi, conserva fonte e ripristina la resa quando disattivata',()=>{
  const r=newReport(defaultSettings);r.notes.attivita='poca gente fino alle 22 poi pieno';
  const base=generateLocal(r,defaultSettings);
  const preferred=generateLocal(r,{...defaultSettings,styleMemory:{sequence:{choice:1,enabled:true}}});
  expect(preferred.text.attivita).toContain('In seguito il locale');
  expect(preferred.passages.attivita[1].sources).toEqual(base.passages.attivita[1].sources);
  expect(generateLocal(r,{...defaultSettings,styleMemory:{sequence:{choice:1,enabled:false}}}).text).toEqual(base.text);
 });
 it('salva atomicamente correzione e preferenza, importa solo su scelta e legge backup precedenti',async()=>{
  const r=newReport(defaultSettings);
  const c:Correction={id:'test-memory',date:r.date,reportId:r.id,section:'attivita',before:'Prima',after:'Dopo',engineVersion:r.engineVersion,reason:'',notes:r.notes,answers:{}};
  await storeCorrection(r,c,{id:'sequence',choice:1});
  const saved=await backup();
  await expect(storeCorrection({...r,venue:'Da annullare'},c,{id:'sequence',choice:0})).rejects.toThrow();
  expect((await db.reports.get(r.id))?.venue).toBe('');
  await db.config.clear();
  await restoreBackup(JSON.stringify(saved));
  expect((await getSettings()).styleMemory).toEqual({});
  await restoreBackup(JSON.stringify(saved),true);
  expect((await getSettings()).styleMemory.sequence).toEqual({enabled:true,choice:1});
  const oldSettings={...saved.settings};delete oldSettings.styleMemory;
  await restoreBackup(JSON.stringify({...legacy,settings:oldSettings}),true);
  expect((await getSettings()).styleMemory).toEqual({});
 });
});
