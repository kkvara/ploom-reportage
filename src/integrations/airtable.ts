import type {SectionText} from '../types';
export const AIRTABLE_FORM_URL='https://airtable.com/appYnCWJgjcLsE5hL/pag5TuB2Ds641zgwZ/form';
// Labels observed and prefill verified against the actual form on 2026-12-02.
export const AIRTABLE_FIELDS={attivita:"Altre note sull'attività",prodotto:'Altre note sul prodotto',format:'Altre note sui format'} as const;
export function airtablePrefill(output:SectionText){
 const url=new URL(AIRTABLE_FORM_URL);
 for(const [section,field] of Object.entries(AIRTABLE_FIELDS)){
  const text=output[section as keyof SectionText].trim();if(text)url.searchParams.set('prefill_'+field,text);
 }
 return {url:url.toString(),tooLong:url.toString().length>15000};
}
