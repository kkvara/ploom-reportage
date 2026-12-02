import {expect,it} from 'vitest';
import {generateLocal} from '../src/engines/local-writer';
import {newReport} from '../src/database';
import {defaultSettings} from '../src/config';

it('sviluppa il contrasto tra presenze e soste senza dedurre vendite',()=>{
 const r=newReport(defaultSettings);
 r.notes.attivita='Tanta gente, ma pochi si fermavano. Dalle 21:30 meno gente.';
 const t=generateLocal(r,defaultSettings).text.attivita;
 expect(t).toContain('disponibilità limitata');expect(t).toContain('21:30');expect(t).not.toMatch(/vendit/);
});
it('mantiene una valutazione negativa e incerta sulla singola referenza',()=>{
 const r=newReport(defaultSettings);r.notes.prodotto='EVO Gold non apprezzato. Forse per il gusto.';
 const t=generateLocal(r,defaultSettings).text.prodotto;
 expect(t).toContain('non apprezzato');expect(t).toContain('Forse');expect(t).not.toContain('positivo');
});
it('sviluppa le relazioni tra risposte esplicite nel formato esteso',()=>{
 const r=newReport(defaultSettings);r.method='guided';r.answers={feedback:'Sì',caratteristiche:['Design','Autonomia'],luogo:['Ai tavoli','Presso il desk']};
 const extended=generateLocal(r,{...defaultSettings,length:'esteso'}).text;
 const short=generateLocal(r,{...defaultSettings,length:'breve'}).text;
 expect(extended.prodotto).toContain('estetico');expect(extended.format.length).toBeGreaterThan(short.format.length);
 expect(extended.attivita).toBe('');
});

it('riunisce i conteggi dettati e conserva il giudizio negativo',()=>{
 const r=newReport(defaultSettings);
 r.notes.attivita='12 contatti, 1 trial e zero vendite.';
 r.notes.prodotto='Il colore non è piaciuto molto a due persone.';
 const t=generateLocal(r,defaultSettings).text;
 expect(t.attivita).toBe('Il bilancio registrato è di 12 contatti, 1 trial e 0 vendite.');
 expect(t.prodotto).toContain('non è piaciuto molto a due persone');
});

it('varia le osservazioni e conserva la successione indicata nel testo',()=>{
 const r=newReport(defaultSettings);
 r.notes.format='A fine serata alcuni si sono avvicinati spontaneamente al desk.';
 const first=generateLocal(r,defaultSettings).text.format;
 r.variant++;const second=generateLocal(r,defaultSettings).text.format;
 expect(first).toContain('A fine serata');expect(second).toContain('A fine serata');
 expect(first).not.toBe(second);
});
