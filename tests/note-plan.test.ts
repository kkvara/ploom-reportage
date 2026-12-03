import {it,expect} from 'vitest';
import {defaultSettings} from '../src/config';
import {newReport,upgradeDraft} from '../src/database';
import {generateLocal} from '../src/engines/local-writer';
import {helpQuestions} from '../src/engines/note-plan';
import legacy from '../skills/ploom/questionnaire-v1.json';
import {questionnaireSchema} from '../src/types';
it('riconosce due risposte distinte e le assegna alla sezione corretta',()=>{
 const r=newReport(defaultSettings);r.notes.attivita='Musica alta e presa comoda.';
 const {text}=generateLocal(r,defaultSettings);
 expect(text.attivita.toLowerCase()).toContain('musica alta');
 expect(text.prodotto.toLowerCase()).toContain('presa comoda');
 expect(helpQuestions(r,text,'esteso').map(q=>q.id)).toContain('azione_volume');
 r.noteDetails={azione_volume:['Ripetizione delle spiegazioni']};
 expect(generateLocal(r,defaultSettings).text.attivita.toLowerCase()).toContain('ripetizione delle spiegazioni');
 expect(r.answers).toEqual({});
});
it('mantiene separati i dettagli della vecchia bozza e rende eventi una scelta chiusa',()=>{
 const r=newReport(defaultSettings);r.questionnaire=questionnaireSchema.parse(legacy);
 r.answers.eventi='Forse un compleanno';const updated=upgradeDraft(r);
 expect(updated.questionnaire.find(q=>q.id==='eventi')?.type).toBe('boolean');
 expect(updated.answers.extra_evento_precedente).toBe('Forse un compleanno');
 expect(updated.answers.eventi).toBeUndefined();expect(upgradeDraft(updated)).toEqual(updated);
});
