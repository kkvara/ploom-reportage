import {sections,titles,emptyText,type Report,type Settings,type Question,type Answer,type SectionText,type Section} from '../types';
import {effectiveAnswers,visibleQuestions,isAnswered,isUnknown,checkAnswers} from './questionnaire';
import {extractEvidence,narrateEvidence} from './evidence';
const escape=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function cleanText(raw:string){return raw.replace(/&#x09;|&#x20;|&nbsp;/gi,' ').replace(/&amp;/g,'&').replace(/\r/g,'').replace(/^[\t ]*[-•]\s*/gm,'').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();}
export function formalize(raw:string,settings:Pick<Settings,'dictionary'>){
 let t=cleanText(raw);
 for(const pair of settings.dictionary){if(!pair.from.trim())continue;t=t.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escape(pair.from)}(?![\\p{L}\\p{N}])`,'giu'),()=>pair.to);}
 t=t.replace(/\b(c'era|c’erano|c'erano) un'affluenza/gi,"si è registrata un'affluenza")
  .replace(/\babbiamo riscontrato\b/gi,'il team ha riscontrato').replace(/\babbiamo osservato\b/gi,'il team ha osservato')
  .replace(/\babbiamo spostato\b/gi,'il team ha spostato').replace(/\bci siamo spostati\b/gi,'il team si è spostato')
  .replace(/\babbiamo fatto\b/gi,'il team ha effettuato').replace(/\babbiamo gestito\b/gi,'il team ha gestito')
  .replace(/\bmolto,? molto\b/gi,'molto').replace(/\bmagari,? magari\b/gi,'magari');
 return t.split(/\n+/).map(p=>p.trim()).filter(Boolean).map(p=>p.charAt(0).toLocaleUpperCase('it')+p.slice(1)+( /[.!?…]$/.test(p)?'':'.')).join('\n\n');
}
function unique(items:string[]){const seen=new Set<string>();return items.filter(item=>{const key=item.toLocaleLowerCase().replace(/\s+/g,' ').trim();if(seen.has(key))return false;seen.add(key);return true;});}
const readable=(v:Answer)=>Array.isArray(v)?v.join(', '):String(v);
function composeAnswer(q:Question,v:Answer,a:Record<string,Answer>,s:Settings,variant:number):string{
 if(isUnknown(v))return '';
 const template=q.templates[readable(v)]??q.templates['*'];
 if(template?.length)return template[variant%template.length].replaceAll('{value}',readable(v));
 if(q.id.startsWith('extra_')||['commenti','team','eventi','criticita_dettaglio','tecniche','polaroid','body_mist','pochette','problemi_format','fasi_format'].includes(q.id))return formalize(readable(v),s);
 if(q.id==='referenze')return (Array.isArray(v)?v:[]).filter(x=>!isUnknown(x)).map(ref=>{
   const feedback=a['ref_'+ref];const name=ref==='Altro'?a.referenze__other:ref;
   return name?(feedback?`Per ${name}, il riscontro riportato è il seguente: ${formalize(readable(feedback),s)}`:`È stata citata la referenza ${name}; il contenuto del feedback non è stato specificato.`):'';
 }).filter(Boolean).join(' ');
 const display=Array.isArray(v)?v.filter(x=>!isUnknown(x)&&x!=='Altro').join(', '):readable(v);
 const other=a[q.id+'__other'];const value=[display==='Altro'?'':display,other?readable(other):''].filter(Boolean).join(', ');
 if(!value)return '';
 const known:Record<string,string>={
  orario_calo:`Il calo dell'affluenza è iniziato alle ore ${value}.`,orario_aumento:`L'aumento dell'affluenza è iniziato alle ore ${value}.`,
  meteo:`Tra le condizioni ambientali osservate sono stati segnalati: ${value.toLocaleLowerCase('it')}.`,
  pubblico:`Tra il pubblico sono state rilevate le seguenti abitudini o condizioni di consumo: ${value.toLocaleLowerCase('it')}.`,
  contatti:Number(v)===1?'È stato registrato 1 contatto.':`Sono stati registrati ${value} contatti.`,trial:Number(v)===1?'È stato effettuato 1 trial.':`Sono stati effettuati ${value} trial.`,vendite:Number(v)===1?'È stata registrata 1 vendita.':`Sono state registrate ${value} vendite.`,
  caratteristiche:`I commenti sul dispositivo hanno riguardato ${value.toLocaleLowerCase('it')}.`,
  luogo:`Il format si è svolto nelle seguenti aree: ${value.toLocaleLowerCase('it')}.`,
  postazione:`La collocazione della postazione è stata descritta come segue: ${value}.`,
  spostata:v===true?'La postazione è stata spostata durante l’attività.':'La postazione non è stata spostata durante l’attività.',
  motivo:`La motivazione riportata per lo spostamento è la seguente: ${formalize(value,s)}`,
  materiali:`Gli elementi presenti nel format comprendevano ${value}.`,
  feedback:'Sono stati raccolti feedback sul prodotto.',criticita:'Sono state segnalate criticità sul prodotto.'
 };
 if(known[q.id])return known[q.id];
 return `In merito a «${q.label.replace(/[?]$/,'')}», è stato riportato: ${value}${/[.!?]$/.test(value)?'':'.'}`;
}
export function suggestions(r:Report){
 const result:{section:Section;question:string}[]=[];
 const prompts:Record<Section,string>={attivita:'Come è cambiata l’affluenza e quali difficoltà avete osservato?',prodotto:'Quali commenti concreti sono stati raccolti sul dispositivo o sulle referenze?',format:'Dove si è svolta l’esperienza e quali reazioni o difficoltà avete osservato?'};
 const a=effectiveAnswers(r.questionnaire,r.answers);
 for(const section of sections){const length=r.method==='notes'?r.notes[section].trim().length:r.questionnaire.filter(q=>q.section===section&&isAnswered(a[q.id])&&!isUnknown(a[q.id])).length*55;if(length<100)result.push({section,question:prompts[section]});}
 return result;
}
export function generateLocal(r:Report,s:Settings):{text:SectionText;warnings:string[]}{
 const skill=s.skills.find(x=>x.id===r.skillId);
 if(!skill?.localCompatible)throw new Error('Questa skill non ha regole locali dedicate. Puoi generare un prompt per AI.');
 const text=emptyText();const warnings:string[]=[];
 if(r.method==='notes'){
  for(const section of sections){
   const evidence=extractEvidence(cleanText(r.notes[section]),section);const sentences:string[]=[];let uncertain=0;
   for(const e of evidence){const result=narrateEvidence(e,r.variant);sentences.push(formalize(result.text,s));if(!result.recognized||e.uncertain)uncertain++;}
   const distinct=unique(sentences);const paragraphs:string[]=[];const group=s.length==='breve'?distinct.length||1:s.length==='esteso'?2:3;
   for(let i=0;i<distinct.length;i+=group)paragraphs.push(distinct.slice(i,i+group).join(' '));text[section]=paragraphs.join('\n\n');
   if(uncertain)warnings.push(`${titles[section]}: ${uncertain} passaggi conservati con rielaborazione prudente. Verifica ambiguità, refusi e riferimenti prima di completare il report.`);
  }
 }else{
  const a=effectiveAnswers(r.questionnaire,r.answers);warnings.push(...checkAnswers(r.questionnaire,r.answers));
  for(const section of sections){const sentences=unique(visibleQuestions(r.questionnaire,r.answers).filter(q=>q.section===section&&isAnswered(a[q.id])).map(q=>composeAnswer(q,a[q.id],a,s,r.variant)).filter(Boolean));
   const size=s.length==='breve'?sentences.length||1:s.length==='esteso'?2:3;
   const paragraphs:string[]=[];for(let i=0;i<sentences.length;i+=size)paragraphs.push(sentences.slice(i,i+size).join(' '));text[section]=paragraphs.join('\n\n');
  }
 }
 for(const section of sections){for(const word of s.avoid)if(word&&text[section].toLocaleLowerCase().includes(word.toLocaleLowerCase()))warnings.push(`${titles[section]}: verifica l’espressione da evitare «${word}».`);}
 if(!Object.values(text).some(Boolean))throw new Error('Aggiungi almeno un appunto o una risposta con informazioni utilizzabili.');
 return {text,warnings};
}
