import type {Answer,Question} from '../types';
export const isAnswered=(v:Answer|undefined)=>v!==undefined&&v!==''&&(!Array.isArray(v)||v.length>0);
export const isUnknown=(v:Answer|undefined)=>typeof v==='string'&&['Non rilevato','Non applicabile','Non osservato'].includes(v);
export function visibleQuestions(questions:Question[],answers:Record<string,Answer>){
 const visible=new Set<string>();return questions.filter(q=>{
  if(!q.enabled)return false;
  if(q.condition){const a=answers[q.condition.questionId];if(!visible.has(q.condition.questionId)||!(Array.isArray(a)?a.includes(q.condition.value):String(a)===q.condition.value))return false;}
  visible.add(q.id);return true;
 });
}
export function effectiveAnswers(qs:Question[],answers:Record<string,Answer>){
 const result:Record<string,Answer>={};
 for(const q of visibleQuestions(qs,answers)){
  const v=answers[q.id];if(!isAnswered(v))continue;result[q.id]=q.type==='time'&&typeof v==='string'&&/^\d{2}:\d{2}/.test(v)?v.slice(0,5):v;
  if(v==='Altro'||Array.isArray(v)&&v.includes('Altro'))if(answers[q.id+'__other'])result[q.id+'__other']=answers[q.id+'__other'];
  if(q.id==='referenze'&&Array.isArray(v))for(const ref of v){const key='ref_'+ref;const item=answers[key];if(item)result[key]=item; if(Array.isArray(item)&&item.includes('Altro')&&answers[key+'__other'])result[key+'__other']=answers[key+'__other'];}
 }return result;
}
export function checkAnswers(qs:Question[],answers:Record<string,Answer>){
 const a=effectiveAnswers(qs,answers);const warnings:string[]=[];
 if(a.affluenza==='Sempre alta'&&a.variazione==='È diminuita')warnings.push('Verifica l’affluenza: hai indicato sia «Sempre alta» sia una diminuzione. I due dati possono coesistere, ma serve un dettaglio.');
 if(typeof a.trial==='number'&&typeof a.contatti==='number'&&a.trial>a.contatti)warnings.push('I trial superano i contatti: verifica che i conteggi usino la stessa unità.');
 if(a.feedback==='Nessun feedback raccolto'&&a.criticita==='Sì')warnings.push('Hai indicato assenza di feedback e presenza di criticità: chiarisci la provenienza delle segnalazioni.');
 return warnings;
}
