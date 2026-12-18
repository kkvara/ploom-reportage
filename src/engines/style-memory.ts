import {z} from 'zod';

export const openings={
 sequence:['Successivamente','In seguito'],
 evening:['Nel corso della serata','Durante la serata'],
 attendance:['L’affluenza è stata','L’affluenza è risultata'],
} as const;
export type Opening=keyof typeof openings;
export const openingIds=['sequence','evening','attendance'] as const satisfies readonly Opening[];
export const styleMemorySchema=z.partialRecord(z.enum(openingIds),z.object({
 choice:z.union([z.literal(0),z.literal(1)]),enabled:z.boolean(),
}));
export type StyleMemory=z.infer<typeof styleMemorySchema>;
export type StyleChoice={id:Opening;choice:0|1};

function replaceOpening(text:string,{id,choice}:StyleChoice){
 // A quoted statement belongs to its speaker. Keep the whole passage verbatim.
 if(/["«»“”]/u.test(text))return text;
 const from=openings[id][choice===0?1:0];
 const to=openings[id][choice];
 const pattern=new RegExp('(^|[.!?]\\s+)'+from.replaceAll('’',"[’']")+'(?=[ ,])','gu');
 return text.replace(pattern,(match:string,prefix:string,offset:number)=>{
  // “In seguito a” introduces a cause. Skip this construction in both directions.
  if(id==='sequence'&&/^\s+(?:a|ad|al|ai|agli|alla|alle|allo)\b|^\s+all[’']/i.test(text.slice(offset+match.length)))return match;
  return prefix+to;
 });
}

export function applyStyle(text:string,memory:StyleMemory){
 for(const id of openingIds){
  const rule=memory[id];
  if(rule?.enabled)text=replaceOpening(text,{id,choice:rule.choice});
 }
 return text;
}

export function styleAlternatives(before:string){
 const result:{rule:StyleChoice;text:string}[]=[];
 for(const id of openingIds){
  for(const choice of [0,1] as const){
   const rule={id,choice};
   const text=replaceOpening(before,rule);
   if(text!==before)result.push({rule,text});
  }
 }
 return result;
}

// Suggest only an isolated, reproducible change. Facts never enter the memory.
export function styleChange(before:string,after:string):StyleChoice|undefined {
 if(before===after)return;
 return styleAlternatives(before).find(item=>item.text===after)?.rule;
}
