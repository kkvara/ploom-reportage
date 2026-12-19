import {adjacentFeedback} from './discourse';
import {pairOpinions} from './italian';
import {renderRule} from './language-pack';
import {applyStyle} from './style-memory';
import {answerSources,mergePassages,type Passage,type PassageSource} from './passage';
import {extractNoteEvidence,type NoteEvidence} from './note-evidence';
import {editDictation} from './note-plan';
import {describeSelection} from './observations';
import {sections,titles,emptyText,type Report,type Settings,type Question,type Answer,type SectionText,type Section} from '../types';
import {effectiveAnswers,visibleQuestions,isAnswered,isUnknown,checkAnswers} from './questionnaire';
import {extractEvidence} from './evidence';
import {developEvidence,developGuided,guidedOpening,guidedRelations,composeParagraphs} from './narrative';
import stockQuestions from '../../skills/ploom/questionnaire.json';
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
 t=t.replace(/\bnon il team ha\b/gi,'il team non ha').replace(/\bnon il team si è\b/gi,'il team non si è');
 return t.split(/\n+/).map(p=>p.trim()).filter(Boolean).map(p=>p.charAt(0).toLocaleUpperCase('it')+p.slice(1)+( /[.!?…]$/.test(p)?'':'.')).join('\n\n');
}
const readable=(v:Answer)=>Array.isArray(v)?v.join(', '):String(v);
function composeAnswer(q:Question,v:Answer,a:Record<string,Answer>,s:Settings,variant:number):string{
 if(isUnknown(v))return '';
 const template=q.templates[readable(v)]??q.templates['*'];
 const stock=stockQuestions.find(x=>x.id===q.id) as Question|undefined;
 const selected=Array.isArray(v)?v.filter(x=>x!=='Altro'&&!isUnknown(x)).map(x=>x.charAt(0).toLocaleLowerCase('it')+x.slice(1)):[];
 if(Array.isArray(v)&&v.includes('Altro')&&a[q.id+'__other'])selected.push(readable(a[q.id+'__other']));
 const detail=Array.isArray(v)?new Intl.ListFormat('it').format(selected):v==='Altro'?String(a[q.id+'__other']??''):readable(v);
 if(template?.length&&!detail)return '';
 if(template?.length){const opening=guidedOpening(q,v,stock,s.length,variant);const development=developGuided(q,v,stock,s.length);return (opening||template[variant%template.length].replaceAll('{value}',detail))+(development?' '+development:'');}
 if(q.id.startsWith('extra_')||['commenti','team','eventi','criticita_dettaglio','tecniche','polaroid','body_mist','pochette','problemi_format','fasi_format','motivo'].includes(q.id)){
  const result=extractEvidence(cleanText(readable(v)),q.section).map(e=>formalize(developEvidence(e,variant,s.length).text,s)).join(' ');
  const context:Record<string,string>={polaroid:'Per la foto Polaroid',body_mist:'Per il Body Mist',pochette:'Per la pochette',criticita_dettaglio:'Tra le criticità del prodotto',motivo:'La motivazione riportata per lo spostamento'};
  return context[q.id]&&!new RegExp(q.id.replaceAll('_',' '),'i').test(result)?`${context[q.id]}: ${result}`:result;
 }
 if(q.id==='referenze')return (Array.isArray(v)?v:[]).filter(x=>!isUnknown(x)).map(ref=>{
   const feedback=a['ref_'+ref];const name=ref==='Altro'?a.referenze__other:ref;
   if(Array.isArray(feedback)){
    const words=feedback.filter(x=>x!=='Altro'&&!isUnknown(x)).map(x=>x.toLocaleLowerCase('it'));
    const other=a['ref_'+ref+'__other'];if(feedback.includes('Altro')&&other)words.push(readable(other));
    if(words.length&&name)return 'Per '+name+' i commenti raccolti sono stati: '+new Intl.ListFormat('it').format(words)+'.';
    return name?'È stata citata la referenza '+name+'.':'';
   }
   return name?(feedback&&readable(feedback).trim()&&!isUnknown(feedback)?`Per ${name}, il riscontro riportato è il seguente: ${extractEvidence(readable(feedback),'prodotto').map(e=>formalize(developEvidence(e,variant,s.length).text,s)).join(' ')}`:`È stata citata la referenza ${name}.`):'';
 }).filter(Boolean).join(' ');
 const display=Array.isArray(v)?v.filter(x=>!isUnknown(x)&&x!=='Altro').join(', '):readable(v);
 const other=a[q.id+'__other'];const value=[display==='Altro'?'':display,other?readable(other):''].filter(Boolean).join(', ');
 if(!value)return '';
 const selection=describeSelection(q.id,v,s.length,variant);if(selection)return selection;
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
export function generateLocal(r:Report,s:Settings):{text:SectionText;warnings:string[];evidence:NoteEvidence[];passages:Record<Section,Passage[]>}{
 const skill=s.skills.find(x=>x.id===r.skillId);
 if(!skill?.localCompatible)throw new Error('Questa skill non ha regole locali dedicate. Puoi generare un prompt per AI.');
 const text=emptyText();const warnings:string[]=[];
 const passages:Record<Section,Passage[]>={attivita:[],prodotto:[],format:[]};
 const facts=r.method==='notes'?extractNoteEvidence(r.notes,r.questionnaire):[];
 if(r.method==='notes'){
  for(const section of sections){
   const evidence=facts.filter(item=>item.section===section);const items=passages[section];let uncertain=0;
   for(const [index,e] of evidence.entries()){
    const sources:PassageSource[]=[{kind:'note',section:e.originalSection,start:e.start,end:e.end,value:e.source}];
    // An elliptical comparison refers back to the preceding named object.
    if(e.observation?.comparison){
     const prior=items.at(-1);
     if(prior)sources.unshift(...prior.sources);
    }
    const topic=e.observation?.attribute??(e.kind==='osservazione'?undefined:e.kind);
    if(e.review)warnings.push(e.review);
    const count=e.source.match(/^(\d+) (vendite|trial)[.!;]?$/i);
    if(count&&r.counters){
     const key=count[2].toLowerCase() as 'vendite'|'trial';
     if(Number(count[1])!==r.counters[key])warnings.push(`Verifica ${key}: ${count[1]} negli appunti, ${r.counters[key]} nel contatore. Quale valore confermi?`);
    }
    if(e.rendering){items.push({text:formalize(e.rendering,s),topic,sources});continue;}
    const fact=e.question;
    if(fact){items.push({text:composeAnswer(fact.question,fact.value,{},s,r.variant),topic,sources});continue;}
    const rule=renderRule(s.languagePack,section,e.source);
    if(rule){items.push({text:formalize(rule,s),topic,sources});continue;}
    const prior=items.at(-1);
    if(/^l[’'](?:ha|hanno) trovat[oa]\b/i.test(e.source)){
     const combined=adjacentFeedback(e,prior,r.notes);
     if(combined&&prior&&!evidence[index-1]?.question&&!renderRule(s.languagePack,section,evidence[index-1].source)){
      prior.text=formalize(combined,s);
      prior.sources.push(...sources);
      continue;
     }
     warnings.push('«'+e.source+'» A quale elemento si riferisce il giudizio e chi lo ha espresso?');
    }
    const source=editDictation(cleanText(e.source));
    const result=developEvidence({...e,source},r.variant,s.length);
    items.push({text:formalize(result.text,s),topic,sources});if(!result.recognized||e.uncertain)uncertain++;
   }
   for(const q of r.questionnaire.filter(q=>q.section===section&&q.enabled)){
    const value=r.noteDetails?.[q.id];
    if(isAnswered(value)&&value!==undefined)items.push({text:composeAnswer(q,value,r.noteDetails??{},s,r.variant),sources:answerSources(q,r.noteDetails??{})});
   }

   if(uncertain)warnings.push(`${titles[section]}: ${uncertain} passaggi conservati con rielaborazione prudente. Verifica ambiguità, refusi e riferimenti prima di completare il report.`);
  }
 }else{
  const a=effectiveAnswers(r.questionnaire,r.answers);warnings.push(...checkAnswers(r.questionnaire,r.answers));
  const relations=guidedRelations(a,s.length,r.variant);
  for(const q of visibleQuestions(r.questionnaire,r.answers)){
   if(isAnswered(a[q.id]))passages[q.section].push({text:composeAnswer(q,a[q.id],a,s,r.variant),sources:answerSources(q,a)});
  }
  for(const section of sections){
   for(const relation of relations[section]){
    const sources=r.questionnaire.filter(q=>relation.ids.includes(q.id)).flatMap(q=>answerSources(q,a));
    passages[section].push({text:relation.text,sources});
   }
  }
 }
 for(const section of sections){
  if(r.method==='notes')passages[section]=pairOpinions(passages[section],value=>formalize(value,s));
  for(const passage of passages[section])passage.text=applyStyle(passage.text,s.styleMemory);
  passages[section]=mergePassages(passages[section]);
  text[section]=composeParagraphs(passages[section],s.length);
 }
 for(const section of sections){for(const word of s.avoid)if(word&&text[section].toLocaleLowerCase().includes(word.toLocaleLowerCase()))warnings.push(`${titles[section]}: verifica l’espressione da evitare «${word}».`);}
 if(!Object.values(text).some(Boolean))throw new Error('Aggiungi almeno un appunto o una risposta con informazioni utilizzabili.');
 return {text,warnings,evidence:facts,passages};
}
