import {sections,type Answer,type Question,type Report,type Section,type SectionText,type Settings} from '../types';

// Full-clause matches can reuse the same answer and narration as the guided form.
// Partial matches below only identify topics for a follow-up, never an opinion.
const facts:[RegExp,string,Answer][]=[
 [/^(?:locale pienissimo|locale pieno|affluenza alta) (?:all.inizio|nella prima metà)$/i,'affluenza','Alta nella prima metà'],
 [/^(?:ricambio (?:dei )?tavoli lento|poco ricambio ai tavoli)$/i,'ricambio','Lento'],
 [/^(?:musica (?:molto )?alta|volume alto)$/i,'meteo',['Musica alta']],
 [/^(?:c.era (?:un |una festa di )?compleanno|festa di compleanno)$/i,'tipo_evento',['Festa di compleanno']],
 [/^(?:c.era (?:la |una )?partita|partita trasmessa (?:nel locale|in sala))$/i,'tipo_evento',['Partita trasmessa nel locale']],
 [/^(?:team diviso tra desk e tavoli|uno al desk e uno ai tavoli)$/i,'team',['Divisione tra desk e tavoli']],
 [/^(?:presa comoda|impugnatura comoda)$/i,'parere_presa',['Presa comoda']],
 [/^(?:impugnatura (?:un po. )?stretta)$/i,'parere_presa',['Impugnatura un po’ stretta']],
 [/^(?:desk|postazione) all.esterno$/i,'postazione','All’esterno'],
 [/^(?:foto (?:di gruppo richieste|richieste spontaneamente))$/i,'polaroid',[]],
];
export function questionFact(source:string,qs:Question[]){
 const clause=source.trim().replace(/[.;!]$/,'');
 // Match unambiguous questionnaire options even for a customized questionnaire.
 // Parent context is required for short labels such as "design" or "autonomia".
 const norm=(value:string)=>value.toLocaleLowerCase('it').replace(/[’']/g,"'").trim();
 const matches=qs.filter(q=>q.enabled&&q.type==='multi').flatMap(question=>question.options
  .filter(option=>option.split(/\s+/).length>=2&&norm(option)===norm(clause)&&!['Non rilevato','Non applicabile'].includes(option))
  .map(option=>({question,value:[option]})));
 if(matches.length===1)return matches[0];
 for(const [pattern,id,raw] of facts){
  if(!pattern.test(clause))continue;
  const q=qs.find(x=>x.enabled&&x.id===id);
  const value=id==='polaroid'?[clause.includes('gruppo')?'Richieste di foto di gruppo':'Foto richiesta spontaneamente']:raw;
  const values=Array.isArray(value)?value:[String(value)];
  if(q&&values.every(x=>q.options.includes(x)))return {question:q,value};
 }
}

// Preserve qualifiers, estimates and relative clauses while editing dictation.
const edits:[RegExp,string][]=[
 [/^subito iniziata con un.influenza bassissima[.!]?$/i,'La serata si è aperta con un’affluenza molto ridotta.'],
 [/^pochi tavoli, forse neanche la metà dei tavoli, erano al completo/i,'I tavoli al completo erano pochi, forse meno della metà'],
 [/^molti tavoli sono rimasti per tanto tempo, fino a praticamente metà della serata/i,'Molti gruppi hanno occupato gli stessi tavoli fino a circa metà serata'],
 [/questo caldo di affluenza iniziale è dovuto al fatto che era una giornata particolarmente piovosa e non di buon stato del meteo/i,'il team ha ricondotto la scarsa affluenza iniziale alle condizioni meteorologiche, in particolare alla pioggia'],
 [/la poca affluenza della prima metà era probabilmente legata al problema della pioggia, che è stata incessante nei minuti antecedenti all.inizio della nostra attività alle (\d+(?::\d+)?)/i,'Nei minuti precedenti l’avvio dell’attività, alle $1, ha piovuto senza interruzione. Secondo il team, questo potrebbe aver contribuito alla scarsa affluenza della prima metà'],
 [/pochissimi tavoli da ingaggiare, molti non fumatori, e quindi era difficile, per la prima metà, trovare ingaggianti giusti/i,'con pochissimi tavoli da avvicinare. Tra i presenti vi erano molti non fumatori: nella prima parte della serata è stato quindi difficile trovare interlocutori disponibili per l’attività'],
 [/però ci sono stati degli agganci subito dopo, nella seconda partita della serata, in cui si sono trovati dei tavoli vogliosi di parlare, simpatici/i,'Successivamente il team ha incontrato ai tavoli persone cordiali e disponibili al dialogo'],
 [/oltre alla chiacchierata, che è stata molto apprezzata, è stato apprezzato anche il trial, il modo in cui è stata effettuata l.attività/i,'I riscontri favorevoli hanno riguardato sia la conversazione iniziale sia la prova e il modo in cui il team l’ha condotta'],
 [/la nostra postazione Ploom era in un posto abbastanza strategico, perché stavamo davanti al locale e fuori, che comunque ci proteggeva dalla pioggia grazie ad alcuni balconi che stavano sopra/i,'Il team ha potuto lavorare all’esterno, davanti al locale: i balconi sovrastanti riparavano dalla pioggia la postazione Ploom'],
 [/quindi potevamo comunque rimanere lì ed era molto in vista agli occhi di tutti/i,'Questo ha permesso al team di mantenere il desk nello stesso punto, ben visibile ai presenti'],
 [/quindi magari capitava anche, alcune volte, che alcuni gaggianti sono arrivati avvicinati, se solo per interessare, sapere che cosa stavano proponendo/i,'In alcune occasioni sembra che siano stati gli stessi presenti ad avvicinarsi per chiedere che cosa proponesse il team'],
 [/la cosa che è stata molto più apprezzata su tutto è stata il gadget che davamo in omaggio, che era il Body Mist/i,'tra gli elementi del format si è distinto per apprezzamento il Body Mist proposto in omaggio'],
 [/è stata molto, molto apprezzata, vista come veramente un valore in più alla vendita e vista anche come un oggetto molto carino e utile per la vita di tutti i giorni/i,'Ha ricevuto un giudizio particolarmente favorevole ed è stata considerata un valore aggiunto all’acquisto, sia per l’aspetto sia per l’utilità nell’uso quotidiano'],
 [/si è avuto un maggior numero di ingaggi/i,'il team ha potuto avviare più conversazioni'],
 [/per mancanza di posto all.interno del locale, si è messa fuori, cioè all.ingresso del locale, però fuori/i,'è stata collocata all’esterno, nei pressi dell’ingresso, per la mancanza di spazio nella sala'],
 [/ci sono stati molti meno ingaggi/i,'le occasioni di dialogo sono diminuite sensibilmente'],
 [/la maggior parte delle persone non erano neanche fumatori/i,'la maggior parte dei presenti non fumava'],
 [/soprattutto per tutte le varie funzioni legate alla ploom/i,'soprattutto per le funzionalità del dispositivo'],

 [/^(?:le note sull.attività sono che,?\s*|iniziamo subito col primo punto dell.attività,? in cui\s*|l.attività:\s*)/i,''],
 [/\buna una alta affluenza iniziale\b/gi,'un’affluenza iniziale elevata'],
 [/\bcon cui si sono fatti la maggior parte degli ingaggi della serata\b/gi,'durante la quale si è concentrata la maggior parte dei contatti della serata'],
 [/\bvi scontro subito con un.immensa affluenza\b/gi,'all’avvio si è osservata un’affluenza molto elevata'],
 [/\bper via del match trasmesso\b/gi,'in occasione della partita trasmessa'],
 [/\bappena finito il match, in realtà, è iniziata l.attività\b/gi,'Il team ha iniziato l’attività appena terminata la partita'],
 [/\bci ha permesso di farci fare ingaggiare molti tavoli\b/gi,'ha permesso al team di avvicinare numerosi tavoli'],
 [/\bun grande ciclo di cambi di tavoli\b/gi,'un ricambio marcato della clientela ai tavoli'],
 [/\bil ciclo dei tavoli si è decisamente reso più lento\b/gi,'il ricambio ai tavoli ha subito un netto rallentamento'],
 [/\bgià conoscevano il Ploom, già conoscevano il dispositivo\b/gi,'conoscevano già il dispositivo Ploom'],
 [/\bpersone che piacevano il vintage\b/gi,'persone che apprezzavano lo stile vintage'],
 [/\bsi è notevolmente aumentata, quasi drasticamente\b/gi,'è aumentata in modo marcato'],
 [/\bsi è decisamente abbassata\b/gi,'ha registrato un netto calo'],
 [/\bintufolarsi all.interno e provare a ingaggiare\b/gi,'avvicinarsi ai gruppi per avviare un dialogo'],
 [/\bl.ingaggio veniva fatto al di fuori del locale, cioè nella parte fuori\b/gi,'il primo contatto avveniva all’esterno del locale'],
 [/\bper la possibilità di non perderlo grazie all.applicazione, grazie alla geocualizzazione dell.applicazione\b/gi,'per la possibilità di localizzare il dispositivo tramite l’applicazione'],
 [/\bnel fatto estetico\b/gi,'nell’aspetto estetico'],
 [/\bsuper apprezzat([ioae])\b/gi,'particolarmente apprezzat$1'],
 [/\bla foto del ricordo della serata\b/gi,'una fotografia ricordo della serata'],
 [/\bsi scattava l.immagine, cioè la foto\b/gi,'si scattava la foto'],
 [/\bsi sono trovati dei tavoli vogliosi di parlare\b/gi,'il team ha incontrato persone disponibili al dialogo ai tavoli'],
 [/\bmolti tavoli sono rimasti lì per tanto tempo\b/gi,'molti gruppi hanno occupato gli stessi tavoli a lungo'],
 [/\bsi sono fatti nel secondo ciclo\b/gi,'si sono concentrati nel secondo giro dei tavoli'],
 [/\bera una cosa nuova\b/gi,'rappresentava una novità'],
 [/\bè stata vista benissimo\b/gi,'ha ricevuto riscontri molto positivi'],
 [/\buna cosa nuova e simpatica da fumare\b/gi,'un’esperienza di consumo nuova e piacevole'],
 [/\bè stato visto in maniera super positiva\b/gi,'ha ricevuto un giudizio particolarmente positivo'],
 [/\babbastanza difficile in alcuni casi\b/gi,'difficile in alcune occasioni'],
 [/\bper chi non lo conosceva, è stato molto apprezzato\b/gi,'ha ricevuto riscontri molto positivi da chi non lo conosceva'],
 [/\bdi segalette tradizionali\b/gi,'di sigarette tradizionali'],
 [/\brosa gold\b/gi,'Rose Gold'],
 [/\b(e|una) \1\b/gi,'$1'],
];
export function editDictation(text:string){
 if(/[«»“”"]/.test(text))return text;
 return edits.reduce((value,[pattern,replacement])=>value.replace(pattern,replacement),text)
  .replace(/,?\s*cioè,?\s+/gi,', ossia ').replace(/,\s*eccetera,?/gi,',').replace(/,\s*,/g,',').trim();
}

export function organizeNotes(notes:SectionText){
 const result:{section:Section;initial:Section;source:string;start:number}[]=[];
 for(const initial of sections){
  let section:Section=initial;
  for(const match of notes[initial].matchAll(/[^\n]+/g)){
   const raw=match[0];
   const line=raw.replace(/^(?:\\?-|•|&#x09;|&#x20;|\s)+/gi,'').trim();
   if(!line||/^\(?(?:dimmi|fammi|suggeriscimi) (?:altre |delle )?domande\b/i.test(line))continue;
   if(/^(?:invece,?\s*)?(?:riguardo al prodotto|sul fronte del prodotto|sul prodotto|prodotto\s*:|è stato molto apprezzato il prodotto)/i.test(line))section='prodotto';
   if(/^(?:invece,?\s*|poi,?\s*)?(?:partendo dal format|format,? invece|sul format|il format\s*:|format(?:o)? (?:sempre|:)|format\s*:)/i.test(line))section='format';
   const source=line.replace(/^(?:sul prodotto|prodotto|format|attività)\s*:\s*/i,'');
   if(source)result.push({section,initial,source,start:match.index!+raw.lastIndexOf(source)});
  }
 }
 return result;
}

// Keep independent, recognizable observations separate without splitting dates,
 // lists of products or subordinate explanations.
export function noteClauses(source:string,qs:Question[]){
 const parts=source.split(/,\s+(?!ma\b|però\b|forse\b|probabilmente\b)|\s+e\s+(?=[a-zà-ù])/i);
 if(parts.length>1&&parts.every(part=>questionFact(part,qs)))return parts;
 return [source];
}

const topics:[RegExp,string,RegExp][]=[
 [/partita|compleanno|matrimonio|evento/i,'evento_effetto',/tavoli riservati|attenzione rivolta|uscite concentrate|concentrat[io] sulla partita/i],
 [/pioggia|piov/i,'azione_pioggia',/copert|tettoia|balconi|ripar|non ha inciso/i],
 [/musica|volume/i,'azione_volume',/ripet|spostat|zona tranquilla|nessun adattamento/i],
 [/ricambio.{0,20}lent|poco ricambio/i,'azione_ricambio',/ritorn|attes[ao] di nuovi|altre aree/i],
 [/impugnatura|\bpresa\b/i,'parere_presa',/comod|strett|scivolos|larga|salda/i],
 [/polaroid|fotografia/i,'polaroid',/declinat|rifiutat|di gruppo|spontane|ice.break|rompere il ghiaccio/i],
 [/pochette/i,'pochette',/utile|dimensioni|preferita|colore apprezzato/i],
 [/body mist/i,'body_mist',/profumazione|fragranza/i],
];
export function helpQuestions(r:Report,output:SectionText,length:Settings['length']){
 const source=Object.values(r.notes).join(' ');
 if(Object.values(output).join(' ').trim().split(/\s+/).length>=(length==='breve'?55:length==='esteso'?240:155))return [];
 const ids=topics.filter(([topic,,answered])=>topic.test(source)&&!answered.test(source)).map(([,id])=>id);
 if(!/team|in coppia|divis[oi]|uno al desk/i.test(source))ids.push('team');
 if(!/tavoli|desk|esterno|bancone|ingresso/i.test(source))ids.push('luogo');
 if(!/materiali|polaroid|pochette|body mist/i.test(source))ids.push('materiali');
 return [...new Set(ids)].map(id=>r.questionnaire.find(q=>q.id===id&&q.enabled&&q.type==='multi')).filter((q):q is Question=>!!q&&!r.noteDetails?.[q.id]).slice(0,3);
}
