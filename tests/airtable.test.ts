import {describe,it,expect} from 'vitest';
import {airtablePrefill,AIRTABLE_FIELDS,AIRTABLE_FORM_URL} from '../src/integrations/airtable';
describe('consegna Airtable',()=>{
 it('trasferisce soltanto le tre sezioni conservando accenti, simboli e capoversi',()=>{
  const output={attivita:'Affluenza all’aperto: 21:30.\nNote: A&B + 10% #1',prodotto:'Ploom AURA: «feedback»',format:'È andata così.'};
  const result=airtablePrefill(output),url=new URL(result.url);
  expect(result.tooLong).toBe(false);expect(url.origin+url.pathname).toBe(AIRTABLE_FORM_URL);
  expect([...url.searchParams]).toHaveLength(3);
  for(const [key,field] of Object.entries(AIRTABLE_FIELDS))expect(url.searchParams.get('prefill_'+field)).toBe(output[key as keyof typeof output]);
  expect(url.searchParams.has('prefill_Attività')).toBe(false);
 });
 it('non inventa testo per sezioni vuote e segnala collegamenti troppo lunghi',()=>{
  expect(new URL(airtablePrefill({attivita:' Una nota. ',prodotto:'',format:'  '}).url).searchParams.size).toBe(1);
  expect(airtablePrefill({attivita:'à'.repeat(3000),prodotto:'',format:''}).tooLong).toBe(true);
 });
});
