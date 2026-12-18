import {expect,it} from 'vitest';
import {newReport} from '../src/database';
import {defaultSettings} from '../src/config';
import {generateLocal} from '../src/engines/local-writer';

it('riunisce i duplicati conservando gli intervalli di entrambe le occorrenze',()=>{
 const r=newReport(defaultSettings);
 r.notes.format='Prima al desk poi ai tavoli. Prima al desk poi ai tavoli.';
 const result=generateLocal(r,defaultSettings);
 expect(result.text.format).toBe('L’attività si è svolta prima al desk e poi ai tavoli.');
 expect(result.passages.format).toHaveLength(1);
 expect(result.passages.format[0].sources.map(s=>s.kind==='note'&&s.start)).toEqual([0,29]);
});
it('mantiene quantità, attribuzione, grado e accordo con il soggetto',()=>{
 const r=newReport(defaultSettings);
 r.notes.format='Due persone hanno trovato la pochette poco pratico.';
 expect(generateLocal(r,defaultSettings).text.format).toBe('Secondo due persone, la pochette è risultata poco pratica.');
});
it('collega i confronti ellittici e le relazioni guidate a entrambe le fonti',()=>{
 const r=newReport(defaultSettings);
 r.notes.format='Polaroid piaciuta, pochette meno';
 expect(generateLocal(r,defaultSettings).passages.format[1].sources.map(s=>s.value)).toEqual(['Polaroid piaciuta','pochette meno']);
 r.method='guided';r.answers={affluenza:'Sempre alta',ricambio:'Lento'};
 expect(generateLocal(r,defaultSettings).passages.attivita.at(-1)?.sources.map(s=>s.value)).toEqual(['Sempre alta','Lento']);
});
it('richiede il referente mancante conservando la negazione nella bozza',()=>{
 const r=newReport(defaultSettings);
 r.notes.prodotto='Non è piaciuto molto.';
 const result=generateLocal(r,defaultSettings);
 expect(result.text.prodotto).toBe('Non è piaciuto molto.');
 expect(result.warnings.join(' ')).toContain('chi lo ha espresso');
});

it('separa temi distinti in un passaggio lungo e conserva la successione',async()=>{
 const {composeParagraphs}=await import('../src/engines/narrative');
 const context=Array(40).fill('contesto').join(' ');
 const passages=[{text:context,topic:'affluenza',sources:[]},{text:'Il team si è spostato.',topic:'azione',sources:[]}];
 expect(composeParagraphs(passages,'standard')).toBe(context+'\n\nIl team si è spostato.');
 expect(composeParagraphs(passages,'breve')).toBe(context+' Il team si è spostato.');
});

it('mostra solo i riscontri per referenze selezionate e risposte visibili',()=>{
 const r=newReport(defaultSettings);
 r.method='guided';
 r.answers={feedback:'Sì',referenze:['EVO Gold'],'ref_EVO Gold':['Altro'],'ref_EVO Gold__other':'Giudizio dichiarato','ref_EVO Silver':'Commento deselezionato'};
 const sources=()=>generateLocal(r,defaultSettings).passages.prodotto.flatMap(p=>p.sources.map(s=>s.value));
 expect(sources()).toContain('Giudizio dichiarato');
 expect(sources()).not.toContain('Commento deselezionato');
 r.answers.feedback='No';
 r.answers.contatti=2;
 expect(sources()).not.toContain('Giudizio dichiarato');
});
