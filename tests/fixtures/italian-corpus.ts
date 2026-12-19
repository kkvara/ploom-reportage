import type {Section} from '../../src/types';

// Synthetic only. Labels describe invariants, not a single required sentence.
type Case={section:Section;input:string;facts:string[];forbidden:string[]};
const groups=['una persona','due persone','tre persone','alcune persone','diverse persone','molte persone'];
const subjects=[
 ['il design','è piaciuto'],['il dispositivo','è piaciuto'],['la pochette','è piaciuta'],
 ['la presa','è piaciuta'],['la Polaroid','è piaciuta'],['le colorazioni','sono piaciute'],
 ['i gadget','sono piaciuti'],['le fragranze','sono piaciute'],['il Body Mist','è piaciuto'],
];
const actions=[
 ['chiesto il prezzo','chiesto informazioni sul prezzo'],['chiesto informazioni','chiesto informazioni'],
 ['accettato la foto','accettato la proposta di una foto'],['rifiutato la foto','rifiutato la proposta di una foto'],
 ['provato il dispositivo','provato il dispositivo'],['chiesto di provare il dispositivo','chiesto di provare il dispositivo'],
];
export function* italianCorpus():Generator<Case>{
 for(const group of groups){
  for(const negation of ['','non ']){
   for(const [object,verb] of subjects){
    for(const degree of ['','molto ','poco ','particolarmente ']){
     const section=/design|dispositivo|presa|colorazioni/.test(object)?'prodotto':'format';
     yield {section,input:`a ${group} ${negation}${verb} ${degree}${object}`,
      facts:[group,object,negation+verb,degree.trim()].filter(Boolean),forbidden:negation?[]:['non ']};
    }
   }
   for(const [source,expected] of actions){
    const verb=group==='una persona'?'ha':'hanno';
    yield {section:source.includes('foto')?'format':'prodotto',input:`${group} ${negation}${verb} ${source}`,
     facts:[group,`${negation}${verb} ${expected}`],forbidden:negation?[]:['non ']};
   }
  }
 }
 const times=['alle 21','verso le 22:30','dopo le 23','alle 23:45','verso le 00:15','dalle 00:30','all’inizio','nella prima metà'];
 const levels=[['poca gente','contenuta'],['pochissima gente','molto ridotta'],['tanta gente','elevata'],['locale pieno','pieno'],['locale quasi vuoto','quasi vuoto'],['affluenza alta','elevata']];
 for(const time of times)for(const [note,level] of levels){
  for(const [link,expected] of [['poi','successivamente'],['ma','ma '],['mentre','mentre ']]){
   yield {section:'attivita',input:`${time} ${note} ${link} due persone hanno chiesto il prezzo`,
    facts:[time,level,expected,'due persone','prezzo'],forbidden:['vendit','perché','quindi','acquisto']};
  }
 }
}
