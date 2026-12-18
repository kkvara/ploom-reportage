import type {Answer, Question, Section} from '../types';

export type PassageSource =
 | {kind:'note';section:Section;start:number;end:number;value:string}
 | {kind:'answer';label:string;value:string};
export type Passage = {text:string;topic?:string;sources:PassageSource[]};

export function answerSources(q:Question,answers:Record<string,Answer>):PassageSource[] {
 const selected=answers[q.id];
 const keys=[q.id];
 if(selected==='Altro'||Array.isArray(selected)&&selected.includes('Altro'))keys.push(q.id+'__other');
 if(q.id==='referenze'&&Array.isArray(selected)){
  for(const name of selected){
   const key='ref_'+name;
   keys.push(key);
   const feedback=answers[key];
   if(Array.isArray(feedback)&&feedback.includes('Altro'))keys.push(key+'__other');
  }
 }
 return keys.filter(key=>answers[key]!==undefined).map(key=>{
  const value=answers[key];
  const label=key.startsWith('ref_')?key.slice(4).replace(/__other$/,' · altro'):q.label;
  return {kind:'answer',label,value:Array.isArray(value)?value.join(', '):String(value)};
 });
}

export function mergePassages(items:Passage[]):Passage[]{
 const distinct=new Map<string,Passage>();
 for(const item of items){
  const text=item.text.trim();
  if(!text)continue;
  const key=text.toLocaleLowerCase('it').replace(/\s+/g,' ');
  const prior=distinct.get(key);
  if(prior)prior.sources.push(...item.sources);
  else distinct.set(key,{...item,text,sources:[...item.sources]});
 }
 return [...distinct.values()];
}
