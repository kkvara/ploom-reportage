import {editorialAside} from './discourse';
import {titles, type Question, type Section, type SectionText} from '../types';
import {extractEvidence, type Evidence} from './evidence';
import {noteClauses, organizeNotes, questionFact} from './note-plan';

type Observation = {
 suggestedSection?:Section;
 entity:string;
 attribute:string;
 value:string;
 quantity?:string;
 comparison?:string;
};
export type NoteEvidence = Evidence & {
 originalSection:Section;
 start:number;
 end:number;
 observation?:Observation;
 rendering?:string;
 question?:ReturnType<typeof questionFact>;
 review?:string;
};

// Only expand ellipses when both sides establish the event or the comparison.
function interpretClause(source:string):{source:string;observation?:Observation;rendering?:string}[] {
 const clause=source.trim().replace(/[.!;]$/,'');
 const attendance=clause.match(/^(poca gente fino alle (\d{1,2}(?::\d{2})?))[, ]+(poi (?:locale )?pieno)$/i);
 if(attendance)return [
  {source:attendance[1],observation:{suggestedSection:'attivita',entity:'locale',attribute:'affluenza',value:'ridotta'},rendering:`Fino alle ${attendance[2]} l’affluenza è stata contenuta.`},
  {source:attendance[3],observation:{suggestedSection:'attivita',entity:'locale',attribute:'affluenza',value:'pieno'},rendering:'Successivamente il locale si è riempito.'}
 ];
 const objection=clause.match(/^in (due|tre|quattro) hanno detto che costa troppo$/i);
 if(objection)return [{
  source,observation:{suggestedSection:'prodotto',entity:'prezzo',attribute:'giudizio',value:'elevato',quantity:objection[1]},
  rendering:`${objection[1][0].toUpperCase()+objection[1].slice(1)} persone hanno giudicato il prezzo troppo elevato.`,
 }];
 const gadgets=clause.match(/^(Polaroid (?:molto )?(?:piaciuta|apprezzata)),\s*(pochette (no|meno))$/i);
 if(gadgets){
  const less=gadgets[3].toLowerCase()==='meno';
  return [
   {source:gadgets[1],observation:{suggestedSection:'format',entity:'Polaroid',attribute:'gradimento',value:'positivo'},rendering:`La Polaroid è stata ${/molto/i.test(gadgets[1])?'molto ':''}apprezzata.`},
   {source:gadgets[2],observation:{suggestedSection:'format',entity:'pochette',attribute:'gradimento',value:less?'inferiore':'negativo',comparison:less?'Polaroid':undefined},rendering:less?'La pochette è stata meno apprezzata rispetto alla Polaroid.':'La pochette non è piaciuta.'}
  ];
 }
 const phases=clause.match(/^(\d{1,2}:\d{2} tranquillo),\s*(verso le (\d{1,2}:\d{2}) pieno)$/i);
 if(phases)return [
  {source:phases[1],rendering:`Alle ${phases[1].split(' ')[0]} la situazione era tranquilla.`},
  {source:phases[2],rendering:`Verso le ${phases[3]} il locale era pieno.`}
 ];
 const price=clause.match(/^(prezzo (\d+[,.]\d+)),\s*((?:due|\d+) commenti negativi)$/i);
 if(price)return [
  {source:price[1],observation:{suggestedSection:'prodotto',entity:'prezzo',attribute:'importo',value:price[2]},rendering:`Il prezzo indicato è ${price[2]}.`},
  {source:price[3],observation:{entity:'commenti',attribute:'giudizio',value:'negativo',quantity:price[3].split(' ')[0]},rendering:`Sono stati riportati ${price[3]}.`}
 ];
 return [{source}];
}

// A comma can also introduce a qualification ("ma solo...", "forse...").
// Split a mixed dictation only at an explicit new topic, after a known fact.
function interpreted(source:string, questions:Question[]):ReturnType<typeof interpretClause> {
 const whole=interpretClause(source);
 if(whole.length>1||/["«»“”]/.test(source))return whole;
 const parts=source.split(/,\s+(?=(?:il desk|la postazione|in due hanno detto|Polaroid|la pochette|il team)\b)/i);
 const output:ReturnType<typeof interpretClause>=[];
 let pending=parts[0];
 for(const next of parts.slice(1)){
  const previous=interpretClause(pending);
  if(previous.length>1||previous[0].observation||questionFact(pending,questions)){
   output.push(...previous);
   pending=next;
  }else{
   // Keep exact spacing so offsets still refer to the unmodified note.
   return whole;
  }
 }
 return [...output,...interpretClause(pending)];
}

export function extractNoteEvidence(notes:SectionText, questionnaire:Question[]):NoteEvidence[] {
 const result:NoteEvidence[]=[];
 for(const line of organizeNotes(notes)){
  let cursor=0;
  for(const sentence of extractEvidence(line.source,line.section)){
   for(const clause of noteClauses(sentence.source,questionnaire)){
    for(const part of interpreted(clause,questionnaire)){
     const index=line.source.indexOf(part.source,cursor);
     cursor=index+part.source.length;
     const question=questionFact(part.source,questionnaire);
     const section=question?.question.section??line.section;
     const evidence=extractEvidence(part.source,section)[0];
     const suggested=part.observation?.suggestedSection;
     const review:string[]=[];
     if(editorialAside.test(part.source)&&!/["«»“”]/.test(part.source))review.push("Indicazione di revisione negli appunti. Verifica il passaggio e specifica gli eventuali motivi mancanti.");
     if(suggested&&suggested!==section)review.push(`«${part.source}»: valuta la sezione ${titles[suggested]}.`);
     if(part.observation?.attribute==='giudizio'&&part.observation.entity==='prezzo'){
      review.push('A quale prodotto si riferiva il commento sul prezzo?');
     }
     if(/^(?:non )?(?:è piaciut[oa]|piaceva)(?: (?:molto|poco))?[.!]?$/i.test(part.source)){
      review.push('A quale elemento si riferiva il giudizio e chi lo ha espresso?');
     }
     if(/^(?:poco|molto) interesse[.!]?$/i.test(part.source)){
      review.push('Verso quale proposta è stato osservato questo interesse?');
     }
     if(/^stesso discorso dell.altra volta[.!]?$/i.test(part.source)){
      review.push('Quale dettaglio si è ripetuto in questa attivazione?');
     }
     result.push({...evidence,...part,section,originalSection:line.initial,start:line.start+index,end:line.start+cursor,
      times:part.observation?.attribute==='importo'?[]:part.source.match(/\b\d{1,2}[:.]\d{2}\b|(?<=alle )\d{1,2}\b/gi)??[],
      negative:evidence.negative||part.observation?.value==='negativo',question,
      review:review.join(' ')||undefined});
    }
   }
  }
 }
 return result;
}
