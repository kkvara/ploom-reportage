import {expect,it} from 'vitest';
import {defaultSettings} from '../src/config';
import {newReport} from '../src/database';
import {generateLocal} from '../src/engines/local-writer';
import {packSchema,renderRule} from '../src/engines/language-pack';
import {reviewItalian} from '../worker/italian-review';
import rules from '../public/lingua/it-reportage-1.json';
import {dettati,mixedNotes} from './fixtures/dettati';

const pack=packSchema.parse(rules);
const smart=(source:string)=>reviewItalian({fragments:[{section:'attivita',source}]},pack);
it.each(dettati)('verifica i fatti nelle tre bozze per $input',({section,input,reference,facts})=>{
 const r=newReport(defaultSettings);
 r.notes[section]=input;
 const offline=generateLocal(r,defaultSettings);
 const fragments=offline.evidence.map(({source,section})=>({source,section}));
 const languagePack=packSchema.parse(reviewItalian({fragments},pack));
 const online=generateLocal(r,{...defaultSettings,languagePack});
 for(const text of [offline.text[section],online.text[section],reference]){
  for(const fact of facts)expect(text).toMatch(fact);
  expect(text).not.toMatch(/vendit|acquist|hanno scattato|ha causato/i);
 }
 expect(online.text[section]!==offline.text[section]).toBe(/\bin (tre|due|quattro) ci/i.test(input));
 expect(online.passages[section].flatMap(p=>p.sources.map(s=>s.value)).join(' ')).toBe(input);
});
it('mantiene ipotesi e sequenza, esplicita solo le cause dettate',()=>{
 const r=newReport(defaultSettings);
 r.notes.attivita=dettati[0].input;
 expect(generateLocal(r,defaultSettings).text.attivita).toBe('All’inizio, l’affluenza è stata contenuta, forse per la pioggia. Verso le 22:30, il locale si è riempito, ma pochi presenti si fermavano.');
 r.notes.attivita='Abbiamo dovuto ripetere più volte la spiegazione perché la musica era molto alta.';
 expect(generateLocal(r,defaultSettings).text.attivita).toBe('Il team ha dovuto ripetere più volte la spiegazione perché il volume della musica era molto alto.');
 r.notes.attivita=dettati[1].input;
 expect(generateLocal(r,defaultSettings).text.attivita).toContain('quindi il team ha dovuto ripetere le spiegazioni. Successivamente, il team si è spostato');
});
it('accosta prova e giudizio solo con soggetto e concordanze compatibili',()=>{
 const r=newReport(defaultSettings);
 for(const [who,verb] of [['Una persona','ha'],['Due persone','hanno'],['7 persone','hanno']]){
  for(const [what,ending] of [['il dispositivo','o'],['LYO Arctic Mint','a'],['la pochette','a'],['EVO Gold','a']]){
   for(const join of ['. L’'," e l'"]){
    r.notes.prodotto=who+' '+verb+' provato '+what+join+verb+' trovat'+ending+' molto legger'+ending+'.';
    const result=generateLocal(r,defaultSettings);
    expect(result.text.prodotto).toBe(who+' '+verb+' provato '+what+' e l’'+verb+' giudicat'+ending+' molto legger'+ending+'.');
    expect(result.warnings).toEqual([]);
    expect(result.passages.prodotto[0].sources).toHaveLength(join.startsWith('.')?2:1);
   }
  }
 }
});
it('chiede conferma quando ci sono più oggetti, un’interruzione o un cambio di numero',()=>{
 const r=newReport(defaultSettings);
 for(const trial of ['Due persone hanno provato LYO Golden Pear e EVO Gold.','Una persona ha provato EVO Gold.','Due persone hanno provato il dispositivo.','Due persone hanno provato EVO Gold.\nFammi delle domande\n','Due persone hanno provato EVO Gold?']){
  r.notes.prodotto=trial+' L’hanno trovata forte.';
  const result=generateLocal(r,defaultSettings);
  expect(result.text.prodotto).toContain('L’hanno trovata forte.');
  expect(result.warnings.join(' ')).toContain('A quale elemento');
 }
});
it('separa la nuova fase, esclude un inciso editoriale senza completare i fatti',()=>{
 const r=newReport(defaultSettings);
 r.notes.format='Il team si è fermato al desk per i motivi già indicati (riscrivili tu), senza cambiare la posizione del tablet. A fine serata poche persone si fermavano.';
 const result=generateLocal(r,{...defaultSettings,length:'esteso'});
 expect(result.text.format).toContain('indicati, senza cambiare la posizione del tablet.\n\nA fine serata');
 expect(result.warnings.join(' ')).toContain('Indicazione di revisione');
 expect(result.passages.format[0].sources[0].value).toContain('(riscrivili tu)');
 expect(generateLocal(r,{...defaultSettings,length:'breve'}).text.format).not.toContain('\n');
});
it('Smart limita e deduplica il pacchetto, mantenendo gli orari locali',()=>{
 const fragments=Array.from({length:500},(_,i)=>({section:'attivita' as const,source:'In '+(i%90+2)+' hanno chiesto '+(i<180?'il prezzo':'una foto')}));
 expect(packSchema.parse(reviewItalian({fragments},pack)).rules).toHaveLength(150);
 const note='in due hanno chiesto di provare il dispositivo ma non lo hanno provato';
 const result=reviewItalian({fragments:['Alle 22 ','Alle 23 '].map(time=>({section:'prodotto',source:time+note}))},pack);
 expect(result.rules).toHaveLength(1);
 expect(renderRule(result,'prodotto','Alle 23 '+note)).toBe('Alle 23, due persone hanno chiesto di provare il dispositivo, ma non lo hanno provato.');
 for(const source of ['In due non hanno chiesto una foto','In tre hanno chiesto una foto?','In due hanno chiesto il prezzo ma solo per curiosità','In tre hanno detto che il dispositivo costava troppo forse','In tre hanno chiesto il prezzo ma non lo hanno provato','«In due hanno chiesto una foto»'])expect(smart(source).rules).toEqual([]);
});

it('mantiene ordine e portata delle ipotesi su 108 dettati in due varianti',()=>{
 const r=newReport(defaultSettings);
 const inputs=new Set<string>();
 for(const {input,time,weather,response} of mixedNotes()){
  inputs.add(input);
  r.notes.attivita=input;
  for(const variant of [0,1]){
   r.variant=variant;
   const result=generateLocal(r,defaultSettings);
   const text=result.text.attivita.toLowerCase();
   expect(text).toContain('contenuta, '+weather+'. '+time+', il locale si è riempito, ma '+response.replace(' si ',' presenti si '));
   expect(result.passages.attivita[0].sources[0].value).toBe(input);
   expect(result.warnings.length).toBeGreaterThan(0);
  }
 }
 expect(inputs.size).toBe(108);
});
it('mantiene il motivo dichiarato anche quando precede la principale',()=>{
 const r=newReport(defaultSettings);
 r.notes.attivita='Siccome la musica era troppo alta, ci siamo spostati in una zona più tranquilla.';
 expect(generateLocal(r,defaultSettings).text.attivita).toBe('Poiché il volume della musica era troppo alto, il team si è spostato in una zona più tranquilla.');
 r.notes.attivita='Siccome la musica era troppo alta, forse ci siamo spostati per questo, ma devo verificare.';
 expect(generateLocal(r,defaultSettings).text.attivita).toMatch(/forse.*per questo.*devo verificare/);
});
it('Smart mantiene attribuzione, rinvio e intenzione negativa senza dedurre il risultato',()=>{
 for(const [object,pronoun] of [['il dispositivo','lo'],['la pochette','la']]){
  const note='Tre persone ci hanno spiegato che '+object+' costava troppo e che non volevano acquistar'+pronoun;
  const text=renderRule(smart(note),'attivita',note);
  expect(text).toContain('Tre persone hanno giudicato troppo alto il prezzo');
  expect(text).toContain('hanno detto di non voler acquistar'+pronoun);
  expect(text).not.toMatch(/vendit|non hanno acquistato/i);
 }
 const note='In cinque hanno chiesto quanto durava la batteria e poi hanno preferito pensarci.';
 expect(renderRule(smart(note),'attivita',note)).toBe('Cinque persone hanno chiesto informazioni sulla durata della batteria e poi hanno preferito pensarci.');
});
