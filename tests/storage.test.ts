import 'fake-indexeddb/auto';
import {beforeEach,describe,it,expect} from 'vitest';
import {db,newReport,backup,restoreBackup,saveSettings} from '../src/database';
import {defaultSettings} from '../src/config';
beforeEach(async()=>{await Promise.all([db.reports.clear(),db.config.clear(),db.usage.clear(),db.corrections.clear()]);});
describe('Archivio e backup',()=>{
 it('salva e ripristina una bozza con questionario e versioni',async()=>{const r=newReport(defaultSettings);r.venue='Locale';r.notes.attivita='Non è piovuto.';await db.reports.add(r);const exported=await backup();await db.reports.clear();expect(await restoreBackup(JSON.stringify(exported))).toEqual({added:1,skipped:0});expect((await db.reports.get(r.id))?.notes.attivita).toBe('Non è piovuto.');});
 it('non sovrascrive duplicati né cancella dati esistenti',async()=>{const r=newReport(defaultSettings);await db.reports.add(r);const b=await backup();r.venue='Modificato';await db.reports.put(r);expect(await restoreBackup(JSON.stringify(b))).toEqual({added:0,skipped:1});expect((await db.reports.get(r.id))?.venue).toBe('Modificato');});
 it('rifiuta atomicamente backup incompatibili',async()=>{await db.reports.add(newReport(defaultSettings));const b=await backup();await expect(restoreBackup(JSON.stringify({...b,version:99}))).rejects.toThrow();expect(await db.reports.count()).toBe(1);});
 it('rimuove campi inattesi incluse credenziali dalle impostazioni',async()=>{await saveSettings({...defaultSettings,apiKey:'NON-SALVARE'} as any);const b=await backup();expect(JSON.stringify(b)).not.toContain('NON-SALVARE');});
 it('non importa impostazioni senza scelta esplicita',async()=>{await saveSettings(defaultSettings);const b=await backup();b.settings!.theme='dark';await restoreBackup(JSON.stringify(b));expect((await db.config.get('settings'))?.value.theme).toBe('system');});
});
