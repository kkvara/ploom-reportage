import type {NoteEvidence} from './note-evidence';
import type {Passage} from './passage';
import type {SectionText} from '../types';

const references=['il dispositivo','la pochette','il Body Mist','la Polaroid',
 ...['Bronze','Burgundy','Tan','Amber','Gold','Silver','Azure','Teal Green','Teal','Velvet'].map(x=>'EVO '+x),
 ...['Arctic Mint','Wild Berry','Winter Apple','Golden Pear'].map(x=>'LYO '+x)];
const normalize=(s:string)=>s.toLocaleLowerCase('it').replace(/’/g,"'").replace(/\s+/g,' ').replace(/[.!;]$/,'');
const cap=(s:string)=>s[0].toUpperCase()+s.slice(1);

// One named object, same group, explicit agreement. A question, additional
// object, qualifier outside the grammar or number mismatch blocks the join.
function identify(trial:string){
 const event=trial.match(/^(una persona|1 persona|due persone|tre persone|quattro persone|alcune persone|diverse persone|[1-9]\d* persone) (ha|hanno) provato (.+)$/);
 if(!event)return;
 const subject=references.find(name=>name.toLowerCase()===event[3]);
 if(!subject)return;
 const verb=event[1].endsWith(' persona')?'ha':'hanno';
 if(event[2]!==verb||event[1]==='1 persone')return;
 return {subject,verb,people:event[1]};
}
function evaluation(trial:string,judgment:string){
 const known=identify(trial);
 const result=judgment.match(/^l'(ha|hanno) trovat([ao]) ((?:un po' )?(?:troppo |poco |molto |abbastanza )?(?:dolce|forte|pesante|intens[oa]|legger[oa]|comod[oa]|pratic[oa]|delicat[oa]))$/);
 if(!known||!result||result[1]!==known.verb)return;
 const {subject,verb,people}=known;
 const ending=subject.startsWith('il ')?'o':'a';
 if(result[2]!==ending||(/[oa]$/.test(result[3])&&!result[3].endsWith(ending)))return;
 return cap(people)+' '+verb+' provato '+subject+' e l’'+verb+' giudicat'+ending+' '+result[3].replace("po'","po’")+'.';
}

export function trialFeedback(raw:string){
 const parts=normalize(raw).split(/,? e (?=l'(?:ha|hanno) )/);
 if(parts.length===2)return evaluation(parts[0],parts[1]);
 const known=identify(parts[0]);
 if(parts.length===1&&known)return cap(known.people)+' '+known.verb+' provato '+known.subject+'.';
}

// An intervening line, including an instruction skipped by organizeNotes,
// breaks continuity. Never join across original fields or routed topics.
export function adjacentFeedback(current:NoteEvidence,previous:Passage|undefined,notes:SectionText){
 const prior=previous?.sources[0];
 if(previous?.sources.length!==1||prior?.kind!=='note'||prior.section!==current.originalSection)return;
 if(prior.end>=current.start||!/^\s+$/.test(notes[prior.section].slice(prior.end,current.start)))return;
 return evaluation(normalize(prior.value),normalize(current.source));
}

export function contextClause(rest:string){
 const state=rest.toLowerCase().replace(/'/g,'’');
 const pause=state.match(/^(pochi|molti|alcuni|pochissimi) (si fermavano|si sono fermati)( al desk| a parlare| ai tavoli)?$/);
 if(pause)return pause[1]+' presenti '+pause[2]+(pause[3]??'');
 if(/^(?:il )?locale si è riempito$/.test(state))return 'il locale si è riempito';
 const shift=state.match(/^ci siamo spostati (all’esterno|all’interno|ai tavoli|al desk|vicino all’ingresso|in una zona più tranquilla)$/);
 if(shift)return 'il team si è spostato '+shift[1];
 const noise=state.match(/^(?:la )?musica (?:era )?(molto |troppo )?alta$/);
 if(noise)return 'il volume della musica era '+(noise[1]??'')+'alto';
 const action=state.match(/^abbiamo (dovuto )?ripetere (più volte )?(le spiegazioni|la spiegazione|la domanda)$/);
 if(action)return 'il team ha '+(action[1]?'dovuto ripetere ':'ripetuto ')+(action[2]??'')+action[3];
}

// Editorial asides are instructions, not observations. Retain them in the
// source and surface a review prompt. Never expand a missing explanation.
export const editorialAside=/\(\s*(?:riscrivili tu|riscrivilo tu|riformula tu|da riscrivere|da riformulare)\s*\)/i;

export function polishLongNote(raw:string){
 if(/["«»“”]/.test(raw))return raw;
 const text=raw.replace(new RegExp('\\s*'+editorialAside.source,'gi'),'').trim();
 if(text.length<80)return text||raw;
 const edited=text
  .replace(/,(?=[a-zà-ù])/gi,', ')
  .replace(/ +([,.!])/g,'$1')
  .replace(/\bsoprattutto pure perché(?=,| )/gi,'soprattutto perché')
  .replace(/\bprovare a far provare il dispositivo\b/gi,'proporre la prova del dispositivo')
  .replace(/\bentrare dentro la folla\b/gi,'muoversi tra la folla')
  .replace(/\bera praticamente impraticabile\b/gi,'era quasi impossibile')
  .replace(/\bapprocciare e ingaggiare\b/gi,'avviare un dialogo')
  .replace(/\bl[’']ingaggio veniva fatto\b/gi,'il primo contatto avveniva')
  .replace(/\bnon è stato possibile ingaggiare\b/gi,'non è stato possibile avviare conversazioni')
  .replace(/\bla nostra postazioni\b/gi,'la nostra postazione')
  .replace(/\bdalla nostra postazioni\b/gi,'dalla nostra postazione')
  .replace(/\ble caratteristiche del dispositivo che lo caratterizzano rispetto ai competitor\b/gi,'le caratteristiche che distinguono il dispositivo dalla concorrenza')
  .replace(/\bconnettere all[’']app il dispositivo\b/gi,'collegare il dispositivo all’app')
  .replace(/\b(sul design(?: del dispositivo)?|sulla presa) e soprattutto le colorazioni\b/gi,'$1 e soprattutto sulle colorazioni')
  .replace(/\bsulle colorazioni, soprattutto (?:la colorazione|quella)\b/gi,'sulle colorazioni, in particolare su quella')
  .replace(/\b(la varietà dei colori disponibili), soprattutto quella anche\b/gi,'$1, in particolare per la tonalità')
  .replace(/(?<!\p{L})è stato visto in maniera super positiva\b/giu,'ha ricevuto riscontri molto positivi')
  .replace(/(?<!\p{L})(?:è stata vista|è stato visto) ancora più positivamente\b/giu,'ha ricevuto riscontri ancora più positivi')
  .replace(/\bscandatabacco\b/gi,'scaldatabacco')
  .replace(/\bLYO artic mint\b/gi,'LYO Arctic Mint')
  .replace(/\bEVO azure\b/gi,'EVO Azure');
 // Avoid moving a sentence boundary out of reported speech or a hypothesis.
 if(/\b(?:secondo|ha detto|hanno detto|riferito|sembrava|forse|ipotizzo|probabilmente|magari|non solo|se)\b/i.test(edited))return edited;
 return edited
  .replace(/, inoltre (molto )?apprezzat([ei]) (le |i )/gi,(_,degree='',ending,article)=>'. Sono stat'+ending+' inoltre '+degree+'apprezzat'+ending+' '+article)
  .replace(/, (tutte le fragranze sono|nella seconda parte il format|il ricambio ai tavoli|il team si è spostato)\b/gi,(_,subject:string)=>'. '+cap(subject));
}
