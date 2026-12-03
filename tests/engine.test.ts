import previousQuestions from '../skills/ploom/questionnaire-v1.json';
import {describe,it,expect} from 'vitest';
import {defaultSettings} from '../src/config';
import {newReport} from '../src/database';
import {generateLocal} from '../src/engines/local-writer';
import {effectiveAnswers,visibleQuestions} from '../src/engines/questionnaire';
import {buildPrompt} from '../src/engines/prompt-builder';
import {parseReport} from '../src/engines/import-export';
import {questionnaireSchema} from '../src/types';
const settings=()=>structuredClone(defaultSettings);
describe('Fedeltà del motore',()=>{
 it('conserva negazioni, incertezza, orari e quantità senza aggiungere risultati',()=>{const s=settings(),r=newReport(s);r.notes.attivita='Forse la pioggia ha inciso. Dalle 21:30 meno gente. Nessuna vendita. Non abbiamo spostato il desk.';const result=generateLocal(r,s);expect(result.text.attivita).toContain('Forse');expect(result.text.attivita).toContain('21:30');expect(result.text.attivita).toContain('Non sono state registrate vendite');expect(result.text.attivita).toContain('Non');expect(result.text.attivita).not.toContain('successo');expect(result.text.prodotto).toBe('');});
 it('non sposta un ricambio lento nel tempo del calo se il legame non è dato',()=>{const s=settings(),r=newReport(s);r.method='guided';r.answers={affluenza:'Alta nella prima metà',variazione:'È diminuita',orario_calo:'21:30',ricambio:'Lento'};const text=generateLocal(r,s).text.attivita;expect(text).toContain('21:30');expect(text).toContain('Il ricambio della clientela ai tavoli è stato lento.');expect(text).not.toContain('rallentamento');});
 it('non interpreta le risposte assenti come negative e conserva zero',()=>{const s=settings(),r=newReport(s);r.method='guided';r.questionnaire=questionnaireSchema.parse(previousQuestions);r.answers={vendite:0};const text=generateLocal(r,s).text;expect(text.attivita).toBe('Sono state registrate 0 vendite.');expect(text.prodotto).toBe('');expect(text.format).toBe('');});
 it('esclude risposte nascoste dopo un cambio del genitore',()=>{const s=settings(),r=newReport(s);r.method='guided';r.answers={spostata:false,motivo:'freddo',variazione:'No',orario_calo:'21:30'};const a=effectiveAnswers(r.questionnaire,r.answers);expect(a.motivo).toBeUndefined();expect(a.orario_calo).toBeUndefined();const text=generateLocal(r,s).text;expect(text.format).not.toContain('freddo');expect(text.attivita).not.toContain('21:30');expect(text.format).toContain('non è stata spostata');});
 it('esclude condizioni annidate quando il genitore è nascosto',()=>{const qs=questionnaireSchema.parse([{id:'a',section:'attivita',label:'A',type:'boolean'},{id:'b',section:'attivita',label:'B',type:'boolean',condition:{questionId:'a',value:'true'}},{id:'c',section:'attivita',label:'C',type:'short',condition:{questionId:'b',value:'true'}}]);expect(visibleQuestions(qs,{a:false,b:true,c:'test'}).map(q=>q.id)).toEqual(['a']);});
 it('conserva il feedback negativo della singola referenza e non lo generalizza',()=>{const s=settings(),r=newReport(s);r.method='guided';r.answers={feedback:'Sì',referenze:['LYO Golden Pear'],'ref_LYO Golden Pear':'Un partecipante non ha apprezzato il gusto.'};const text=generateLocal(r,s).text.prodotto;expect(text).toContain('Un partecipante non ha apprezzato');expect(text).not.toContain('tutti');expect(text).not.toContain('morbido');});
 it('non trascina feedback di referenze deselezionate nel prompt',()=>{const s=settings(),r=newReport(s);r.method='guided';r.answers={feedback:'Sì',referenze:['EVO Gold'],'ref_LYO Golden Pear':'dato da escludere','ref_EVO Gold':'Gradito'};expect(effectiveAnswers(r.questionnaire,r.answers)['ref_LYO Golden Pear']).toBeUndefined();expect(buildPrompt(r,s)).not.toContain('dato da escludere');});
 it('varia le formule preservando fatti e segnala contraddizioni',()=>{const s=settings(),r=newReport(s);r.method='guided';r.answers={affluenza:'Sempre alta',variazione:'È diminuita'};const a=generateLocal(r,s);r.variant=1;const b=generateLocal(r,s);expect(a.text.attivita).not.toBe(b.text.attivita);expect(a.warnings.length).toBeGreaterThan(0);expect(a.text.attivita).toContain('elevata');expect(b.text.attivita).toContain('elevata');});
 it('rifiuta un report privo di fatti utilizzabili',()=>{const s=settings(),r=newReport(s);r.method='guided';r.answers={affluenza:'Non rilevato'};expect(()=>generateLocal(r,s)).toThrow('Aggiungi');});
 it('non elimina fatti distinti e non confonde quantità e conversioni',()=>{const s=settings(),r=newReport(s);r.method='guided';r.questionnaire=questionnaireSchema.parse(previousQuestions);r.answers={contatti:20,trial:3,vendite:1};const text=generateLocal(r,s).text.attivita;expect(text).toContain('20 contatti');expect(text).toContain('3 trial');expect(text).toContain('1 vendita');expect(text).not.toContain('%');});
 it('non usa le istruzioni arbitrarie della skill come regole locali',()=>{const s=settings();s.skills=[{...s.skills[0],localCompatible:false}];expect(()=>generateLocal(newReport(s),s)).toThrow('regole locali');});
 it('recupera titoli duplicati e mantiene sezioni parziali',()=>{const result=parseReport('### Attività\nTesto.\n### Format e Experience\n### Format e Experience\nFoto.');expect(result.text.format).toBe('Foto.');expect(result.text.attivita).toBe('Testo.');expect(result.text.prodotto).toBe('');expect(parseReport('Testo senza titoli').recognized).toBe(false);});
 it('non tratta un frammento di parola come voce del dizionario',()=>{const s=settings(),r=newReport(s);s.dictionary=[{from:'alta',to:'elevata'}];r.notes.attivita='La scelta è stata esaltante, ma non per tutti.';expect(generateLocal(r,s).text.attivita).toContain('esaltante');});
 it('rifiuta configurazioni con cicli o identificativi duplicati',()=>{const q=settings().questionnaire[0];expect(()=>questionnaireSchema.parse([q,q])).toThrow();expect(()=>questionnaireSchema.parse([{...q,condition:{questionId:q.id,value:'Sì'}}])).toThrow();});
});

it('il prompt da copiare rimanda alla skill allegata e quello API include il testo attivo',()=>{
 const s=structuredClone(defaultSettings),r=newReport(s);
 s.skills[0].markdown='Istruzioni personali di prova';
 r.notes.attivita='Alcuni partecipanti conoscevano già Ploom.';
 expect(buildPrompt(r,s)).toContain(s.skills[0].markdown);
 const prompt=buildPrompt(r,s,[],undefined,'attachment');
 expect(prompt).not.toContain(s.skills[0].markdown);
 expect(prompt).toContain('skill allegata');
 expect(prompt).toContain(r.notes.attivita);
});

it('cita una referenza selezionata senza riempire il commento mancante',()=>{
 const r=newReport(defaultSettings);
 r.method='guided';r.answers={feedback:'Sì',referenze:['EVO Gold'],'ref_EVO Gold':'   '};
 const result=generateLocal(r,defaultSettings).text.prodotto;
 expect(result).toContain('EVO Gold.');expect(result).not.toContain('specificato');
});

it('usa solo i rami scelti, gli orari al minuto e il feedback della singola referenza',()=>{
 const s=structuredClone(defaultSettings),r=newReport(s);r.method='guided';
 expect(r.questionnaire.some(q=>['contatti','trial','vendite'].includes(q.id))).toBe(false);
 r.answers={eventi:false,tipo_evento:['Festa di laurea'],variazione:'È diminuita',orario_calo:'21:45:00',feedback:'Sì',caratteristiche:['Impugnatura'],parere_presa:['Presa salda'],referenze:['EVO Gold'],'ref_EVO Gold':['Altro'],'ref_EVO Gold__other':'Colore insolito'};
 const t=generateLocal(r,s).text;
 expect(t.attivita).toContain('21:45');expect(t.attivita).not.toMatch(/laurea|21:45:00/i);
 expect(t.prodotto).toMatch(/presa salda/i);expect(t.prodotto).toContain('Colore insolito');
 r.answers.caratteristiche=[];r.answers.referenze=[];
 expect(generateLocal(r,s).text.prodotto).not.toMatch(/salda|Colore insolito/i);
});
