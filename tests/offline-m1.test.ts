import 'fake-indexeddb/auto';
import {it,expect} from 'vitest';
import baseline from './fixtures/offline-091.json';
import legacy from './fixtures/backup-091.json';
import {newReport,db,restoreBackup} from '../src/database';
import {defaultSettings} from '../src/config';
import {generateLocal} from '../src/engines/local-writer';
import type {Counters} from '../src/types';

function run(input:string,counters?:Counters){
 const r=newReport(defaultSettings);
 r.notes.attivita=input;
 r.counters=counters;
 const result=generateLocal(r,defaultSettings);
 for(const fact of result.evidence){
  expect(r.notes[fact.originalSection].slice(fact.start,fact.end)).toBe(fact.source);
 }
 return result;
}
it('verifica i nove scenari del piano sulla stessa raccolta della 0.9.1',()=>{
 const results=baseline.map(row=>run(row.input,row.counters as Counters|undefined));
 expect(results[0].evidence.map(e=>e.times)).toEqual([['22'],[]]);
 expect(results[0].text.attivita).toMatch(/22.*contenuta.*Successivamente.*riempito/);
 expect(results[1].evidence.map(e=>[e.observation?.entity,e.negative])).toEqual([['Polaroid',false],['pochette',true]]);
 expect(results[2].text.attivita).toBe(baseline[2].text.attivita);
 expect(results[3].evidence).toHaveLength(1);
 expect(results[3].text.attivita).toMatch(/^Forse per la pioggia/);
 expect(results[4].text.attivita).toMatch(/23:40.*Verso le 00:30/);
 expect(results[5].text.attivita).toMatch(/4,50.*due commenti negativi/);
 expect(results[6].warnings.join(' ')).toMatch(/16 negli appunti, 15 nel contatore/);
 expect(results[7].evidence[0].negative).toBe(true);
 expect(results[8].evidence[0].negative).toBe(false);
 expect(results[9].warnings.join(' ')).toContain('Quale dettaglio');
});
it('mantiene confronto, residuo e posizioni su righe dettate',()=>{
 const r=run('• Format: Polaroid molto apprezzata, pochette meno, il desk traballava.\nPolaroid molto apprezzata, pochette meno');
 expect(r.text.format).toMatch(/molto apprezzata.*meno apprezzata rispetto alla Polaroid.*desk traballava/i);
 expect(r.evidence.filter(e=>e.observation?.comparison==='Polaroid')).toHaveLength(2);
 expect(r.evidence.map(e=>e.start)).toEqual([...r.evidence.map(e=>e.start)].sort((a,b)=>a-b));
});
it('ripristina una bozza sintetica esportata con il codice 0.9.1',async()=>{
 expect(await restoreBackup(JSON.stringify(legacy))).toEqual({added:1,skipped:0});
 const saved=await db.reports.get(legacy.reports[0].id);
 expect(saved?.output).toEqual(legacy.reports[0].output);
 expect(saved?.notes).toEqual(legacy.reports[0].notes);
});
it('conserva i fatti del dettato misto anche cambiando variante e lunghezza',()=>{
 const r=newReport(defaultSettings);
 r.notes.attivita='poca gente fino alle 22 poi pieno, in due hanno detto che costa troppo, polaroid molto apprezzata, pochette meno';
 const result=generateLocal(r,defaultSettings);
 expect(result.evidence).toHaveLength(5);
 expect(result.text.attivita).toMatch(/22.*riempito.*Due persone.*prezzo.*Polaroid.*meno apprezzata/);
 expect(result.warnings.join(' ')).toContain('quale prodotto');
 r.variant++;
 expect(generateLocal(r,{...defaultSettings,length:'breve'}).evidence).toEqual(result.evidence);
});
it('suggerisce la sezione e distingue un prezzo decimale da un orario',()=>{
 const {evidence,warnings,text}=run('prezzo 4.50, due commenti negativi');
 expect(evidence[0].times).toEqual([]);
 expect(text.attivita).toContain('4.50');
 expect(warnings.join(' ')).toContain('valuta la sezione Prodotto');
});
