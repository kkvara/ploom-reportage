import {contextClause,trialFeedback} from './discourse';
import type {Passage} from './passage';

const capitalize=(s:string)=>s[0].toLocaleUpperCase('it')+s.slice(1);
const time=/^((?:fino alle|verso le|dalle|alle|dopo le) (?:[01]?\d|2[0-3])(?:[:.]\d{2})?(?: circa)?|a fine serata|all[’']inizio|nella (?:prima|seconda) (?:metà|parte)(?: della serata)?),? (.+)$/i;

// Rephrase only complete propositions. Each handler must consume every qualifier.
function attendance(input:string){
 const match=input.match(/^(?:c[’']era )?(pochissima gente|poca gente|molta gente|tanta gente|locale pieno|locale quasi vuoto|affluenza bassissima|affluenza alta|affluenza bassa)$/i);
 if(!match)return;
 const state=match[1].toLowerCase();
 if(state.startsWith('locale'))return 'il locale era '+state.slice(7);
 const degree=/pochissima|bassissima/.test(state)?'molto ridotta':/poca|bassa/.test(state)?'contenuta':'elevata';
 return 'l’affluenza è stata '+degree;
}

function opinion(input:string){
 const match=input.match(/^(?:a |ad )(una persona|due persone|tre persone|alcune persone|diverse persone|molte persone|un partecipante|due partecipanti|alcuni partecipanti|1 persona|\d+ persone) (non )?(?:è piaciut[oa]|sono piaciut[ei]|piaceva|piacevano) (molto |particolarmente |poco )?(il design|la presa|il dispositivo|la pochette|il colore|la polaroid|le colorazioni|i gadget|le fragranze|il body mist)$/i);
 if(!match)return;
 const [,audience,negative='',degree='',object]=match;
 const plural=/^(le|i) /i.test(object);
 const feminine=/^l[ae] /i.test(object);
 const ending=plural?(feminine?'e':'i'):(feminine?'a':'o');
 const verb=plural?'sono':'è';
 const subject=object.toLowerCase().replace('polaroid','Polaroid').replace('body mist','Body Mist');
 const who=audience.toLowerCase().replace(/^1 persone$/,'1 persona');
 const predicate=negative.toLowerCase()+verb+' piaciut'+ending+' '+degree.toLowerCase();
 return {subject,predicate,recipient:(who.startsWith('a')?'ad ':'a ')+who,negative:!!negative,degree:degree.trim()};
}

function feedback(input:string,variant:number){
 const item=opinion(input);
 if(!item)return;
 const {subject,predicate,recipient}=item;
 return variant%2?subject+' '+predicate+recipient:recipient+' '+predicate+subject;
}

function approach(input:string){
 const match=input.match(/^(una persona|due persone|tre persone|alcune persone|diverse persone|molte persone|1 persona|\d+ persone) (non )?(?:ha|hanno) (chiesto informazioni|chiesto il prezzo|accettato la foto|rifiutato la foto|provato il dispositivo|chiesto di provare il dispositivo)$/i);
 if(!match)return;
 const [,audience,negative='',action]=match;
 const singular=/^(una persona|1 person[ae])$/i.test(audience);
 const verb=singular?'ha':'hanno';
 const phrase=action.toLowerCase().replace('chiesto il prezzo','chiesto informazioni sul prezzo').replace('accettato la foto','accettato la proposta di una foto').replace('rifiutato la foto','rifiutato la proposta di una foto');
 return audience.toLowerCase().replace(/^1 persone$/,'1 persona')+' '+negative.toLowerCase()+verb+' '+phrase;
}

function clause(input:string,variant:number){
 const normalized=input.trim().replace(/\s+/g,' ');
 const phase=normalized.match(time);
 const body=phase?.[2]??normalized;
 const cause=body.match(/^(.+?),? ((?:forse|probabilmente) (?:per la pioggia|per il maltempo|per la partita|per il caldo|per il freddo|per il volume della musica))$/i);
 const rest=cause?.[1]??body;
 const text=attendance(rest)??feedback(rest,variant)??approach(rest)??contextClause(rest);
 if(!text)return;
 return (phase?phase[1].toLowerCase()+', ':'')+text+(cause?', '+cause[2].toLowerCase():'');
}

export function composeItalian(raw:string,variant:number){
 const trial=trialFeedback(raw.trim());
 if(trial)return trial;
 const input=raw.trim().replace(/^(?:allora|ecco),\s+/i,'').replace(/[.!;]$/,'');
 if(/["«»“”]/.test(input))return;
 // The fronted reason stays attached only to its own main clause.
 const reason=input.match(/^(?:siccome|dato che|visto che) (.+?), (.+)$/i);
 if(reason){
  const premise=clause(reason[1],variant);
  const event=clause(reason[2],variant);
  if(premise&&event)return 'Poiché '+premise+', '+event+'.';
  return;
 }
 // The short contrast has its own length-aware rendering in narrative.
 if(/^(?:tanta|molta) gente,? (?:ma |però )?pochi (?:si fermavano|si sono fermati)$/i.test(input))return;
 const parts=input.split(/(,?\s+(?:poi|e poi|ma|però|mentre|invece|quindi|perché),?\s+|,\s+(?=(?:alle|verso le|dalle|dopo le|nella seconda|a fine serata)\b))/i);
 if(parts.length===1){
  const text=time.test(input)||/ (forse|probabilmente) per /i.test(input)?clause(input,variant):feedback(input,variant)??approach(input);
  return text?capitalize(text)+'.':undefined;
 }
 const first=clause(parts[0],variant);
 if(!first)return;
 let output=capitalize(first);
 for(let i=1;i<parts.length;i+=2){
  const next=clause(parts[i+1],variant);
  if(!next)return;
  const link=parts[i].replaceAll(',','').trim().toLowerCase();
  if(link==='poi'||link==='e poi')output+=time.test(parts[i+1])?'. '+capitalize(next):'. Successivamente, '+next;
  else if(link==='perché')output+=' perché '+next;
  else if(!link)output+='. '+capitalize(next);
  else if(link==='invece')output+='. Invece, '+next;
  else output+=', '+link+' '+next;
 }
 return output+'.';
}

// Split dictation at a new independent subject. Preserve causal and uncertain
// passages as a unit and leave quoted wording available for direct review.
export function refineDictation(raw:string){
 if(/["«»“”]/.test(raw))return raw;
 const text=raw.replace(/\b(?:polariod|polaroid)\b/gi,'Polaroid')
  .replace(/\bbody mist\b/gi,'Body Mist')
  .replace(/\b(golden pear|winter apple|wild berry|arctic mint)\b/gi,name=>name.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()))
  .replace(/\bpoichè(?=\s|$)/gi,'poiché')
  .replace(/\battivitá(?=\s|$)/gi,'attività')
  .replace(/\bper vis del\b/gi,'per via del')
  .replace(/\binoltre anche\b/gi,'inoltre')
  .replace(/\bsoprattutto pure perché(?=\s|$)/gi,'soprattutto perché')
  .replace(/\bil format è stato fatto\b/gi,'il format si è svolto')
  .replace(/\bsi sono iniziati a riempire\b/gi,'hanno iniziato a riempirsi')
  .replace(/^l[’']attività si è svolta soprattutto nella (prima|seconda) (metà|parte) della serata, nella (prima|seconda) non è stata sufficiente l[’']affluenza(?=,|[.!]|$)/i,
   (original,phase:string,unit:string,other:string)=>phase.toLowerCase()===other.toLowerCase()?original:
    'L’attività si è concentrata soprattutto nella '+phase+' '+unit+' della serata. Nella '+other+' '+unit+' l’affluenza è stata insufficiente')
  .replace(/\bnei trial si sono riscontrati\b/gi,'durante i trial sono emersi')
  .replace(/\bla varia gamma di colori che c[’']erano disponibili\b/gi,'la varietà dei colori disponibili');
 if(text.length<80)return text;
 if(/\b(forse|sembrava|probabilmente|ipotizzo|magari|perché|poiché|secondo|detto|riferito|sembra|non solo)(?=\s|[,.]|$)/i.test(text))return text;
 return text.replace(/,\s+(i primi tavoli hanno iniziato|il team ha iniziato|la postazione è stata|il volume è aumentato|il locale si è riempito|le persone hanno iniziato)\b/gi,(_,subject:string)=>'. '+capitalize(subject));
}

// A contrast needs two explicit judgements about the same object. Avoid
// inferring distinct groups, totals or an overall majority.
export function pairOpinions(passages:Passage[],format:(text:string)=>string):Passage[]{
 const output:Passage[]=[];
 for(const current of passages){
  const previous=output.at(-1);
  const a=previous?.sources[0];
  const b=current.sources[0];
  if(previous?.sources.length===1&&current.sources.length===1&&a?.kind==='note'&&b?.kind==='note'&&a.section===b.section){
   const left=opinion(a.value.replace(/[.!;]$/,''));
   const right=opinion(b.value.replace(/[.!;]$/,''));
   if(left&&right&&left.subject===right.subject&&left.negative!==right.negative&&!left.degree&&!right.degree){
    const opening=left.subject+' '+left.predicate+left.recipient;
    previous.text=format(capitalize(opening)+', mentre '+right.recipient+' '+right.predicate.trim()+'.');
    previous.sources.push(b);
    continue;
   }
  }
  output.push(current);
 }
 return output;
}
