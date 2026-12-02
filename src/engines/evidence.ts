import type {Section} from '../types';
export type Evidence={source:string;section:Section;times:string[];uncertain:boolean;negative:boolean;kind:'affluenza'|'ricambio'|'ambiente'|'feedback'|'azione'|'osservazione';phase:'inizio'|'fine'|'non_specificata'};
export function extractEvidence(raw:string,section:Section):Evidence[]{
 return raw.split(/(?<=[.!?;])\s+|\n+/).map(s=>s.trim()).filter(Boolean).map(source=>({source,section,
  times:source.match(/\b\d{1,2}[:.]\d{2}\b/g)??[],uncertain:/\b(forse|probabilmente|sembrava|ipotizzo|magari)\b/i.test(source),negative:/\b(non|nessun[oa]?|mai|senza|difficile|poco|pochi)\b/i.test(source),
  kind:/affluenza|gente|locale.{0,15}pieno/i.test(source)?'affluenza':/ricambio|rotazione|ciclo.{0,10}tavoli/i.test(source)?'ricambio':/pioggia|freddo|musica/i.test(source)?'ambiente':/apprezz|feedback|piace|piaci|comment/i.test(source)?'feedback':/spostat|divis|ripart|gestit/i.test(source)?'azione':'osservazione',
  phase:/all.inizio|prima (metà|parte)|inizial/i.test(source)?'inizio':/fine serata|seconda (metà|parte)|conclus/i.test(source)?'fine':'non_specificata'
 }));
}
// Only rewrite entire, recognized clauses. Unmatched evidence stays available verbatim.
export function narrateEvidence(e:Evidence,variant:number):{text:string;recognized:boolean}{
 const input=e.source.replace(/[.;!]$/,'').trim();let m:RegExpMatchArray|null;
 if((m=input.match(/^(forse |probabilmente )?(?:c'era(?:no)? |c’era(?:no)? )?(poca gente|tanta gente|pochissima gente|affluenza (?:alta|bassa|bassissima|elevata|ridotta))(?: (all'inizio|all’inizio|nella prima (?:parte|metà)(?: della serata)?|nella seconda (?:parte|metà)(?: della serata)?|a fine serata))?$/i))){
  const degree=/pochissima|bassissima/i.test(m[2])?'molto ridotta':/poca|bassa|ridotta/i.test(m[2])?'ridotta':'elevata';
  const phase=m[3]?m[3].charAt(0).toUpperCase()+m[3].slice(1)+', ':'';const uncertain=m[1]?'secondo una valutazione incerta riportata negli appunti, ':'';
  return {text:`${phase}${uncertain}${variant%2?'l’affluenza è risultata':'si è registrata un’affluenza'} ${degree}.`,recognized:true};
 }
 if((m=input.match(/^(?:dalle|verso le|intorno alle) (\d{1,2}(?::\d{2})?)( circa)? (?:c'era |c’era |c'erano |c’erano )?(meno gente|più gente|poca gente|tanta gente)$/i))){
  const approx=/^(verso|intorno)/i.test(input)||m[2];return {text:`${approx?'Intorno alle':'Dalle'} ${m[1]}, ${/meno/.test(m[3])?'l’affluenza si è ridotta':/più/.test(m[3])?'l’affluenza è aumentata':/poca/.test(m[3])?'l’affluenza è risultata ridotta':'l’affluenza è risultata elevata'}.`,recognized:true};
 }
 if((m=input.match(/^(?:ricambio|rotazione)(?: dei)? tavoli (lento|lenta|rapido|rapida|regolare|quasi assente)$/i)))return {text:`Il ricambio dei tavoli è risultato ${m[1].replace(/a$/,'o')}.`,recognized:true};
 if((m=input.match(/^(?:musica (?:molto |troppo )?alta|volume (?:molto |troppo )?alto),? (?:dovevamo|abbiamo dovuto) ripetere le spiegazioni$/i)))return {text:'Il volume elevato della musica ha reso necessario ripetere le spiegazioni durante il dialogo.',recognized:true};
 if((m=input.match(/^(?:ci siamo divisi|abbiamo diviso i compiti):? (uno|una persona) al desk e (uno|una persona) ai tavoli$/i)))return {text:'Il team ha ripartito i compiti, mantenendo una persona al desk e una ai tavoli.',recognized:true};
 if((m=input.match(/^(nessuna|zero) vendit[ae]$/i)))return {text:m[1].toLowerCase()==='zero'?'Sono state registrate zero vendite.':'Non sono state registrate vendite.',recognized:true};
 return {text:e.source,recognized:false};
}
