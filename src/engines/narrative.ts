import {polishLongNote} from './discourse';
import {composeItalian,refineDictation} from './italian';
import type {Passage} from './passage';
import {reportObservation} from './observations';
import type {Settings,Answer,Question} from '../types';
import {narrateEvidence,type Evidence} from './evidence';
type Point={text:string;recognized:boolean;development?:string};
const cap=(s:string)=>s.charAt(0).toLocaleUpperCase('it')+s.slice(1);
const point=(text:string,development?:string):Point=>({text,recognized:true,development});
// Whole-clause recognition: unknown qualifiers and quantities prevent a match.
function recognize(e:Evidence,variant:number):Point{
 const input=e.source.replace(/[.;!]$/,'').replace(/’/g,"'").trim();let m:RegExpMatchArray|null;
 // Keep the speaker, strength and scope of each reported opinion.
 const comment=input.match(/^(un partecipante|una partecipante|una persona|due persone|alcuni partecipanti|alcune persone|diversi partecipanti|molti partecipanti) (ha|hanno) (?:detto|riferito|spiegato) che (.+)$/i);
 if(comment){
  const attributed=variant%2?'riferito':'osservato';
  return point(cap(comment[1])+' '+comment[2]+' '+attributed+' che '+comment[3]+'.');
 }
 const timing=input.match(/^(?:abbiamo iniziato|abbiamo cominciato|inizio attività) (alle|verso le|intorno alle) (\d{1,2}(?:[:.]\d{2})?)(.*)$/i);
 if(timing)return point((variant%2?'L’attività ha preso avvio ':'Il team ha iniziato l’attività ')+timing[1]+' '+timing[2]+timing[3]+'.');
 const topic=input.match(/^(?:ci (?:hanno chiesto|chiedevano)|alcuni (?:ci )?hanno chiesto) (?:come|se|quanto|dove|perché)\s+.+$/i);
 if(topic){
  const question=input.replace(/^(?:ci (?:hanno chiesto|chiedevano)|alcuni (?:ci )?hanno chiesto) /i,'');
  const lead=/^alcuni/i.test(input)?'Alcuni interlocutori hanno chiesto ':variant%2?'Al team è stato chiesto ':'Tra le domande raccolte è emerso questo punto: ';
  return point(lead+question+'.');
 }
 const preference=input.match(/^(a (?:una persona|due persone|un partecipante|una partecipante|molti|pochi|diversi partecipanti|qualcuno)) (non )?(è piaciut[oa]|piaceva) (molto |particolarmente )?(.+)$/i);
 if(preference){
  const [,audience,negative,verb,degree,subject]=preference;
  const feedback=(negative??'')+verb.toLowerCase();
  if(!/^(?:il|lo|la|l['’])\s*[\p{L} -]+$/u.test(subject)||/\b(?:ma|però|perché|che|mentre|e)\b/i.test(subject))return point(cap(input)+'.');
  return point(cap(subject)+' '+feedback+(degree?' '+degree.trim():'')+' '+audience+'.');
 }
 // The sequence comes from the explicit "prima ... poi" in the note.
 const stations=input.match(/^(?:abbiamo lavorato |team )?prima (al desk|ai tavoli|all'esterno|all'interno),? poi (al desk|ai tavoli|all'esterno|all'interno)$/i);
 if(stations)return point(`L’attività si è svolta prima ${stations[1]} e poi ${stations[2]}.`);
 // Keep the quantity and reported judgement attached to the same group.
 const opinion=input.match(/^((?:una|due|tre|quattro|alcune|diverse|molte) person[ae]) (?:ha|hanno) trovato (il dispositivo|la pochette|il desk|la postazione|il profumo) (non |poco |troppo |molto |abbastanza )?(comod[oa]|scomod[oa]|pratic[oa]|intens[oa]|pesante|legger[oa])$/i);
 if(opinion){
  const [,people,subject,degree='',adjective]=opinion;
  const agreement=subject.toLowerCase().startsWith('la ')?'a':'o';
  const descriptor=adjective.replace(/[oa]$/i,agreement);
  return point(`Secondo ${people.toLowerCase()}, ${subject.toLowerCase()} è risultat${agreement} ${degree}${descriptor}.`);
 }
 const observed=reportObservation(input,variant);if(observed)return observed;
 const phase=input.match(/^(all'inizio|inizialmente|nella prima metà|nella seconda metà|a fine serata|dopo la partita|prima della partita)[,:]? (.+)$/i);
 if(phase){
  const inner=recognize({...e,source:phase[2]},variant);
  if(inner.recognized)return point(cap(phase[1])+', '+inner.text.charAt(0).toLowerCase()+inner.text.slice(1));
 }
 if(/^(?:tanta|molta) gente,? (?:ma |però )?pochi (?:si fermavano|si sono fermati)$/i.test(input))return point('A un’affluenza elevata si è accompagnata una disponibilità limitata a fermarsi per interagire.','La presenza numerosa di persone e la partecipazione al dialogo hanno mostrato due andamenti distinti: l’affluenza non si è tradotta in un coinvolgimento altrettanto ampio.');
 const base=narrateEvidence({...e,source:input},variant);
 if(base.recognized){
  if(/musica|volume/i.test(input)&&/ripetere/i.test(input))return {...base,development:'La comunicazione ha quindi richiesto di tornare sui contenuti già illustrati, per superare la difficoltà acustica segnalata.'};
  if(/divisi|diviso/i.test(input))return {...base,development:'L’organizzazione ha previsto due modalità operative parallele: la presenza presso la postazione e il contatto diretto con le persone sedute ai tavoli.'};
  if(/ricambio|rotazione/i.test(input)&&/lento|lenta|quasi assente/i.test(input))return {...base,development:'La composizione dei tavoli ha mostrato una continuità, con un avvicendamento limitato della clientela nel periodo osservato.'};
  return base;
 }
 if((m=input.match(/^(?:dopo le|verso le|dalle) (\d{1,2}(?::\d{2})?)( circa)?[,:]? (?:calo(?: dell'affluenza)?|affluenza in calo)$/i)))return point(`${/^dopo/i.test(input)?'Dopo le':/^verso/i.test(input)||m[2]?'Intorno alle':'Dalle'} ${m[1]}, l’affluenza si è ridotta.`);
 if(/^(?:poco ricambio(?: (?:dei )?tavoli)?|tavoli con poco ricambio)$/i.test(input))return point('Il ricambio della clientela ai tavoli è stato limitato.','La composizione dei tavoli è cambiata poco nel periodo osservato.');
 if((m=input.match(/^(?:tavoli occupati dalle stesse persone|le stesse persone ai tavoli)(?: (per (?:quasi )?tutta la serata|a lungo))?$/i)))return point(`I tavoli sono rimasti occupati dalle stesse persone${m[1]?' '+m[1]:''}.`);
 if((m=input.match(/^(pochi|molti|alcuni) (?:si fermavano|si sono fermati)(?: (?:a parlare|per parlare))?$/i)))return point(`${cap(m[1])} presenti si sono fermati a dialogare con il team.`);
 if((m=input.match(/^(pochi|molti|alcuni) tavoli (?:disponibili|propensi) (?:a parlare|all'interazione)$/i)))return point(`${cap(m[1])} tavoli si sono mostrati disponibili al dialogo con il team.`);
 if((m=input.match(/^(molti|alcuni|pochi) (non fumatori|fumatori di sigarette tradizionali|fumatori di tabacco trinciato|utilizzatori di tabacco riscaldato)$/i)))return point(`Tra le persone presenti sono stati osservati ${m[1]} ${m[2]}.`);
 const parts=input.split(/\s*(?:,\s*(?:e\s+)?|\s+e\s+)\s*/i);
 const counts=parts.map(part=>part.match(/^(\d+|zero|nessun[ao]?)\s+(contatt[oi]|trial|vendit[ae])$/i));
 if(counts.every(match=>match!==null)){
  const items=counts.map(match=>{
   const amount=/^\d+$/.test(match[1])?match[1]:'0';
   const unit=match[2].toLowerCase();
   const singular=Number(amount)===1;
   const noun=unit==='trial'?'trial':unit.startsWith('contatt')?(singular?'contatto':'contatti'):(singular?'vendita':'vendite');
   return amount+' '+noun;
  });
  const last=items.pop();
  return point('Il bilancio registrato è di '+(items.length?items.join(', ')+' e ':'')+last+'.');
 }
 if(/^(?:musica (?:molto |troppo )?alta|volume (?:molto |troppo )?alto)$/i.test(input))return point('Il contesto è stato caratterizzato da un volume elevato della musica.');
 if((m=input.match(/^(?:abbiamo lavorato|attività svolta|format svolto) (al desk|presso il desk|ai tavoli|all'esterno)(?: e (al desk|presso il desk|ai tavoli|all'esterno))?$/i)))return point(`L’attività si è svolta ${m[1]}${m[2]?' e '+m[2]:''}.`);
 if(/^(?:desk|postazione) (?:davanti (?:al locale|all'ingresso)|vicino (?:al bar|all'ingresso)|all'esterno|all'interno)$/i.test(input))return point(`La postazione era collocata ${input.replace(/^(desk|postazione) /i,'')}.`);
 if(/^(?:poco spazio (?:ai|tra i) tavoli|tavoli troppo vicini)$/i.test(input))return point('Gli spazi tra i tavoli sono risultati ridotti.');
 if(/^(?:poco spazio (?:ai|tra i) tavoli|tavoli troppo vicini),? (?:era difficile|difficile) (?:muoversi|spostarsi)$/i.test(input))return point('La disposizione ravvicinata dei tavoli ha reso difficoltosi gli spostamenti.','La criticità ha riguardato la possibilità di muoversi tra le sedute durante lo svolgimento dell’attività.');
 if(/^(?:mancavano|non c'erano) (?:superfici|spazi) (?:di |d')appoggio$/i.test(input))return point('Non erano disponibili superfici d’appoggio.');
 if((m=input.match(/^(?:è piaciut[oa]|piaceva|apprezzat[oa]) (?:il |la |l')?(design|colore rosa|Rose Gold|app|applicazione|Polaroid|foto Polaroid|pochette|Body Mist)$/i)))return point(`È stato espresso un riscontro positivo su ${m[1]}.`);
 if((m=input.match(/^(design|colore rosa|Rose Gold|app|applicazione|Polaroid|foto Polaroid|pochette|Body Mist) (molto )?(?:apprezzat[oa]|gradit[oa])$/i)))return point(`È stato espresso un riscontro ${m[2]?'molto ':''}positivo su ${m[1]}.`);
 if((m=input.match(/^(EVO (?:Bronze|Burgundy|Tan|Amber|Gold|Silver|Azure|Teal Green|Teal|Velvet)|LYO (?:Arctic Mint|Wild Berry|Winter Apple|Golden Pear)) (?:è (?:stata |stato )?)?(apprezzat[oa]|gradit[oa]|troppo dolce|troppo forte|troppo intensa|poco intensa|delicat[oa])$/iu)))return point(/apprezz|gradit/.test(m[2])?`La referenza ${m[1].trim()} ha ricevuto un riscontro positivo.`:`La referenza ${m[1].trim()} è stata descritta come ${m[2]}.`);
 if(/^(?:la )?(?:foto )?polaroid (?:ha aiutato|aiutava|utile) (?:a rompere il ghiaccio|come ice ?break(?:ing|er))$/i.test(input))return point('La foto Polaroid è stata utile come primo elemento di contatto.','La fotografia ha offerto un punto di partenza per il dialogo, contribuendo ad avviare l’interazione con le persone coinvolte.');
 return {text:e.source,recognized:false};
}
export function polishDictation(raw:string){
 return raw.replace(/^(?:sull'attività|sull’attività) c'è da dire che,?\s*/i,'')
  .replace(/^ma comunque,?\s+/i,'').replace(/^quindi comunque,?\s+/i,'Di conseguenza, ')
  .replace(/\bpochissimi tavoli da ingaggiare\b/gi,'pochissimi tavoli disponibili al primo contatto')
  .replace(/\bstavamo davanti al locale\b/gi,'il team si trovava davanti al locale')
  .replace(/\babbiamo notato che\b/gi,'il team ha osservato che')
  .replace(/\bci hanno chiesto\b/gi,'hanno chiesto al team')
  .replace(/\bci hanno detto che\b/gi,'hanno riferito al team che')
  .replace(/\bnon avevano mai provato il dispositivo\b/gi,'non avevano avuto precedenti esperienze di prova con il dispositivo')
  .replace(/^sul fronte del prodotto,? invece,?\s*/i,'')
  .replace(/all'inizio,\s*nella prima parte,\s*nella prima metà dell'attività,?/gi,'nella prima metà dell’attività,')
  .replace(/\b(?:c'era|c’era) (?:tanta|molta) gente\b/gi,'si è registrata un’affluenza elevata')
  .replace(/\b(?:c'era|c’era) poca gente\b/gi,'si è registrata un’affluenza ridotta')
  .replace(/\b(?:c'era|c’era) pochissima affluenza\b/gi,'l’affluenza è risultata molto ridotta')
  .replace(/\btavoli vogliosi di parlare\b/gi,'tavoli disponibili al dialogo')
  .replace(/\babbiamo dovuto\b/gi,'il team ha dovuto').replace(/\bdovevamo ripetere\b/gi,'era necessario ripetere')
  .replace(/\babbiamo iniziato\b/gi,'il team ha iniziato').replace(/\babbiamo continuato\b/gi,'il team ha continuato')
  .replace(/\babbiamo proposto\b/gi,'il team ha proposto').replace(/\babbiamo spiegato\b/gi,'il team ha illustrato')
  .replace(/\babbiamo lavorato\b/gi,'il team ha operato').replace(/\beravamo posizionati\b/gi,'il team era posizionato')

  .replace(/\bmolto,? molto\b/gi,'molto').replace(/\s+,/g,',');
}
export function developEvidence(e:Evidence,variant:number,length:Settings['length']):Point{
 const italian=composeItalian(e.source,variant);
 if(italian)return point(italian);
 const direct=recognize(e,variant);
 if(direct.recognized)return {...direct,text:direct.text+(length!=='breve'&&direct.development&&!e.uncertain?' '+direct.development:'')};
 // Do not separate uncertain or causal statements: the scope must survive.
 if(!e.uncertain&&!/\b(perché|quindi|perciò|siccome|dato che)/i.test(e.source)){
  const contrast=e.source.split(/,?\s+(?:ma|però)\s+/i);
  if(contrast.length===2){
   const [first,second]=contrast.map(source=>recognize({...e,source},variant));
   if(first.recognized&&second.recognized)return point(cap(first.text.replace(/[.!;]$/,''))+', ma '+second.text.charAt(0).toLowerCase()+second.text.slice(1));
  }
  const clauses=e.source.split(/,\s+(?!ma\b|però\b|mentre\b)|\s+e\s+/i);
  if(clauses.length>1){
   const points=clauses.map(source=>recognize({...e,source},variant));
   if(points.every(item=>item.recognized))return point(points.map(item=>cap(item.text)+(length==='esteso'&&item.development?' '+item.development:'')).join(' '));
  }
 }
 return {text:refineDictation(polishLongNote(polishDictation(e.source))),recognized:false};
}

const developments:Record<string,Record<string,string>>={
 ricambio:{Lento:'La composizione dei tavoli ha mostrato una continuità, con un avvicendamento limitato della clientela nel periodo osservato.',Rapido:'L’avvicendamento delle persone sedute ai tavoli è avvenuto in tempi brevi.',Regolare:'Il ritmo di avvicendamento della clientela ai tavoli si è mantenuto uniforme.', 'Quasi assente':'Le persone presenti ai tavoli sono rimaste sostanzialmente le stesse, con variazioni minime della composizione della clientela.'},
 affluenza:{Discontinua:'La presenza di pubblico non ha mantenuto un livello uniforme: l’andamento osservato ha alternato momenti con una maggiore concentrazione di persone e momenti meno frequentati.'}
};
export const guidedNarratives:Record<string,Record<string,string>>={
 affluenza:{
  'Sempre alta':'L’attività si è svolta in un contesto di affluenza costantemente elevata, con una presenza numerosa di persone che ha caratterizzato l’intero periodo osservato.',
  'Alta nella prima metà':'Nella prima metà dell’attività il locale ha registrato un’affluenza elevata. Questa fase è stata quindi caratterizzata da una presenza numerosa di persone negli spazi del locale.',
  'Alta nella seconda metà':'La seconda metà dell’attività si è svolta in un contesto di affluenza elevata, con una presenza numerosa di persone nel locale durante questa fase della serata.',
  'Generalmente bassa':'L’affluenza è risultata generalmente ridotta durante l’attività. Il contesto osservato è stato caratterizzato prevalentemente da una presenza contenuta di persone nel locale.',
  'Quasi assente':'L’attività si è svolta con una presenza di pubblico quasi assente: il numero di persone presenti nel locale è rimasto particolarmente contenuto nel periodo osservato.'
 },
};
export function guidedOpening(q:Question,v:Answer,stock:Question|undefined,length:Settings['length'],variant:number){
 if(length==='breve'||variant%2===1||!stock||JSON.stringify(q.templates)!==JSON.stringify(stock.templates))return '';
 return guidedNarratives[q.id]?.[String(v)]??'';
}
export function guidedRelations(a:Record<string,Answer>,length:Settings['length'],variant=0){
 const result:Record<string,{text:string;ids:string[]}[]>={attivita:[],prodotto:[],format:[]};
 if(length==='breve')return result;
 const aspects=Array.isArray(a.caratteristiche)?a.caratteristiche:[];
 if(aspects.some(x=>['Design','Colorazioni'].includes(x))&&aspects.some(x=>['Applicazione','Autonomia','Durata della sessione'].includes(x)))result.prodotto.push({ids:['caratteristiche'],text:'I commenti hanno riguardato sia l’aspetto estetico del dispositivo sia le sue funzioni d’uso, offrendo riscontri su dimensioni diverse del prodotto.'});
 const places=Array.isArray(a.luogo)?a.luogo:[];
 if(places.includes('Ai tavoli')&&places.includes('Presso il desk'))result.format.push({ids:['luogo'],text:'Lo svolgimento ha coinvolto due spazi distinti: i tavoli e la postazione dedicata. L’esperienza è stata quindi distribuita tra il contatto presso le sedute e l’attività al desk.'});
 if(a.affluenza==='Sempre alta'&&(a.ricambio==='Lento'||a.ricambio==='Quasi assente'))result.attivita.push({ids:['affluenza', 'ricambio'],text:variant%2?'Pur con una presenza numerosa nel locale, le persone sedute ai tavoli sono cambiate poco durante l’attività.':'L’elevata affluenza si è accompagnata a un avvicendamento limitato: la sala era frequentata, mentre la composizione dei tavoli variava poco.'});
 if(a.affluenza==='Alta nella prima metà'&&a.variazione==='È diminuita')result.attivita.push({ids:['affluenza', 'variazione'],text:variant%2?'Il quadro della serata comprende quindi una prima fase molto frequentata e una successiva riduzione delle presenze.':'La concentrazione di persone della prima metà va letta insieme al calo osservato nel corso dell’attività.'});
 if(aspects.includes('Impugnatura')&&aspects.includes('Design'))result.prodotto.push({ids:['caratteristiche'],text:'Sul piano più concreto, gli interlocutori hanno preso in considerazione sia la forma del dispositivo sia il modo in cui si tiene in mano.'});
 if(aspects.includes('Autonomia')&&aspects.includes('Durata della sessione'))result.prodotto.push({ids:['caratteristiche'],text:'Le osservazioni sulla durata hanno riguardato due aspetti distinti: l’autonomia complessiva del dispositivo e il tempo a disposizione per la singola sessione.'});
 const materials=Array.isArray(a.materiali)?a.materiali:[];
 if(materials.includes('Foto Polaroid')&&materials.includes('Pochette')&&materials.includes('Body Mist'))result.format.push({ids:['materiali'],text:variant%2?'Il format ha riunito la componente fotografica della Polaroid e i materiali dedicati all’experience, con Body Mist e pochette presenti nello stesso allestimento.':'Accanto alla parte fotografica, l’allestimento prevedeva una componente dedicata ai due articoli del format, il Body Mist e la pochette.'});
 return result;
}
// Add supported explanations, not invented outcomes. Respect user-customized
// templates: expansions are permitted only for an unchanged stock question.
export function developGuided(q:Question,v:Answer,stock:Question|undefined,length:Settings['length']){
 if(length==='breve'||!stock||JSON.stringify(q.templates)!==JSON.stringify(stock.templates))return '';
 return developments[q.id]?.[String(v)]??'';
}

export function composeParagraphs(passages:Passage[],length:Settings['length']){
 const target=length==='breve'?1000:length==='esteso'?110:85;
 const paragraphs:string[]=[];
 let current:string[]=[];
 let words=0;
 let lastTopic:string|undefined;
 for(const {text,topic} of passages){
  const count=text.split(/\s+/).length;
  const topicChanged=topic&&lastTopic&&topic!==lastTopic;
  const newPhase=length!=='breve'&&words>=18&&/^(?:a fine serata|nella seconda (?:parte|metà)|dopo la partita|in chiusura)(?:,| |\.)/i.test(text);
  if(current.length&&(newPhase||words+count>target||(length!=='breve'&&words>=40&&topicChanged))){
   paragraphs.push(current.join(' '));
   current=[];
   words=0;
  }
  current.push(text);
  words+=count;
  lastTopic=topic;
 }
 if(current.length)paragraphs.push(current.join(' '));
 return paragraphs.join('\n\n');
}
