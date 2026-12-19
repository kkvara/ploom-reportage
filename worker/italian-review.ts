import {matchSmart,separateTime,type LanguagePack,type SmartInput} from '../src/engines/language-pack';

// Closed Italian lexicon. Each key denotes an action or a reported
// judgement, never a downstream outcome inferred from that action.
const requests=new Map([
 ['il prezzo','informazioni sul prezzo'],
 ['quanto costava il dispositivo','informazioni sul prezzo del dispositivo'],
 ['quanto durava la batteria','informazioni sulla durata della batteria'],
 ['come funzionava il dispositivo','informazioni sul funzionamento del dispositivo'],
 ['come funzionava l’app','informazioni sul funzionamento dell’app'],
 ['di provare il dispositivo','di provare il dispositivo'],
 ['una foto di gruppo','una foto di gruppo'],
 ['una foto','una foto'],
 ['la pochette','la pochette'],
]);
const reactions=new Map([
 ['non hanno voluto provare il dispositivo','non hanno voluto provare il dispositivo'],
 ['non hanno voluto acquistarlo','non hanno voluto acquistarlo'],
 ['non hanno voluto acquistare il dispositivo','non hanno voluto acquistare il dispositivo'],
 ['non hanno voluto la pochette','hanno declinato la proposta della pochette'],
 ['non hanno voluto la foto','hanno declinato la proposta della foto'],
 ['hanno preferito pensarci','hanno preferito pensarci'],
 ['non hanno deciso','non hanno preso una decisione'],
 ['non lo hanno provato','non lo hanno provato'],
]);
function review(note:string){
 const group=note.replace(/'/g,'’').match(/^(?:in (due|tre|quattro|cinque|sei|sette|otto|nove|dieci|[2-9]|[1-9]\d)|((?:due|tre|quattro|cinque|alcune|diverse|molte|[2-9]|[1-9]\d) persone)) (?:ci )?hanno (.+)$/);
 if(!group)return;
 const people=group[2]??group[1]+' persone';
 const subject=people[0].toUpperCase()+people.slice(1);
 const comment=group[3].match(/^(?:detto|spiegato|riferito) che (il dispositivo|la pochette) (costava troppo|era troppo car[oa])(?: e che (preferivano pensarci|non volevano acquistarlo|non volevano acquistarla))?$/);
 if(comment){
  const [,object,,decision]=comment;
  if(decision?.includes('acquistar')&&!decision.endsWith(object==='il dispositivo'?'lo':'la'))return;
  const ending=!decision?'':decision==='preferivano pensarci'?' e hanno detto che preferivano pensarci':' e hanno detto di '+decision.replace('volevano','voler');
  return subject+' hanno giudicato troppo alto il prezzo '+(object==='il dispositivo'?'del dispositivo':'della pochette')+ending+'.';
 }
 const request=group[3].match(/^chiesto (.+?)(?:,? (ma|però|e poi|e) (.+))?$/);
 if(!request)return;
 const item=requests.get(request[1]);
 if(!item)return;
 let text=subject+' hanno chiesto '+item;
 if(request[2]){
  const followup=reactions.get(request[3]);
  if(!followup)return;
  // Do not guess whether a pronoun refers to the price, a product or a gift.
  if(/acquistarlo| lo /.test(followup)&&!item.endsWith('il dispositivo'))return;
  const link=request[2];
  text+=(link.startsWith('e')?' ':', ')+link+' '+followup;
 }
 return text+'.';
}

export function reviewItalian(input:SmartInput,pack:LanguagePack):LanguagePack{
 const result=matchSmart(input,pack);
 const seen=new Set(result.rules.map(rule=>rule.section+':'+rule.note));
 for(const {section,source} of input.fragments){
  if(result.rules.length>=150)break;
  const {note}=separateTime(source);
  const key=section+':'+note;
  if(seen.has(key)||note.length>240)continue;
  const text=review(note);
  if(!text)continue;
  result.rules.push({section,note,text});
  seen.add(key);
 }
 return result;
}
