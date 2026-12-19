import {expect,it} from 'vitest';
import {defaultSettings} from '../src/config';
import {newReport} from '../src/database';
import {generateLocal} from '../src/engines/local-writer';
import {composeItalian} from '../src/engines/italian';
import {italianCorpus} from './fixtures/italian-corpus';

it('verifica 648 appunti sintetici in due varianti con fonti, accordi e limiti di significato',()=>{
 const seen=new Set<string>();
 const report=newReport(defaultSettings);
 for(const {section,input,facts,forbidden} of italianCorpus()){
  seen.add(input);
  report.notes[section]=input;
  for(const variant of [0,1]){
   report.variant=variant;
   const result=generateLocal(report,defaultSettings);
   const text=result.text[section].toLowerCase();
   expect(result.passages[section][0].sources[0].value).toBe(input);
   for(const fact of facts)expect(text,input).toContain(fact.toLowerCase());
   for(const term of forbidden)expect(text,input).not.toContain(term);
   expect(result.warnings,input).toEqual([]);
  }
  report.notes[section]='';
 }
 expect(seen.size).toBe(648);
},20000);

it('conserva orari, incertezza e dettagli sconosciuti al termine del dettato',()=>{
 const report=newReport(defaultSettings);
 report.notes.attivita='Verso le 23:40 poca gente poi alle 00:30 locale pieno. Forse per il concerto, il team ha iniziato a parlare con i gruppi, le ultime due persone hanno chiesto un dettaglio sul tablet.';
 const {text}=generateLocal(report,defaultSettings);
 expect(text.attivita).toMatch(/23:40.*contenuta.*00:30.*pieno.*Forse per il concerto.*ultime due persone.*tablet/);
});
it('lascia intatte le proposizioni ambigue, le domande e le citazioni',()=>{
 for(const source of ['Alle 22 forse poca gente','Alle 22 poca gente poi un episodio da verificare','«A due persone è piaciuta la presa»','A due persone è piaciuta la presa?','Due persone hanno chiesto il prezzo perché era cambiato']){
  expect(composeItalian(source,0)).toBeUndefined();
 }
});
it('accosta due pareri opposti sullo stesso oggetto e mantiene entrambe le fonti',()=>{
 const r=newReport(defaultSettings);
 r.notes.prodotto='A due persone è piaciuta la presa. A tre persone non è piaciuta la presa.';
 const result=generateLocal(r,defaultSettings);
 expect(result.text.prodotto).toBe('La presa è piaciuta a due persone, mentre a tre persone non è piaciuta.');
 expect(result.passages.prodotto[0].sources.map(s=>s.value).join(' ')).toBe(r.notes.prodotto);
 r.notes.prodotto='A una persona non è piaciuto il design. Ad alcune persone è piaciuto il design.';
 expect(generateLocal(r,defaultSettings).text.prodotto).toBe('Il design non è piaciuto a una persona, mentre ad alcune persone è piaciuto.');
});
it('mantiene distinti gli oggetti e i giudizi attenuati',()=>{
 const r=newReport(defaultSettings);
 r.notes.prodotto='A due persone è piaciuta la presa. A tre persone non è piaciuto il design. A una persona è piaciuto molto il design.';
 expect(generateLocal(r,defaultSettings).passages.prodotto).toHaveLength(3);
});
it('spezza il dettato lungo soltanto in presenza di un nuovo soggetto indipendente',()=>{
 const r=newReport(defaultSettings);
 r.notes.attivita='Il primo contatto con le persone sedute è avvenuto nella sala laterale, il team ha iniziato le prove verso le 22:15, il locale si è riempito dopo le 23.';
 const text=generateLocal(r,defaultSettings).text.attivita;
 expect(text).toContain('sala laterale. Il team ha iniziato le prove verso le 22:15. Il locale si è riempito dopo le 23.');
 r.notes.attivita='Secondo il personale, il locale si è riempito dopo le 23, il volume è aumentato verso mezzanotte.';
 expect(generateLocal(r,defaultSettings).text.attivita).toContain('dopo le 23, il volume');
});
