import {z} from 'zod';

export const packVersion='it-reportage-1';
const section=z.enum(['attivita','prodotto','format']);
const rule=z.object({section,note:z.string().min(1).max(240),text:z.string().min(1).max(500)}).strict();
export const packSchema=z.object({version:z.literal(packVersion),rules:z.array(rule).max(150)}).strict();
export type LanguagePack=z.infer<typeof packSchema>;
export const smartInput=z.object({fragments:z.array(z.object({section,source:z.string().max(241)}).strict()).max(500)}).strict();
export type SmartInput=z.infer<typeof smartInput>;
function keyForNote(source:string){
 return source.trim().replace(/[.!;]$/,'').replace(/\s+/gu,' ').toLocaleLowerCase('it');
}
// Keep an explicit time or phase attached to its own observation.
export function separateTime(source:string){
 const key=keyForNote(source);
 const prefix=key.match(/^((?:verso le|alle|dalle|dopo le) (?:[01]?\d|2[0-3])(?:[:.][0-5]\d)?(?: circa)?|a fine serata|all[’']inizio|nella (?:prima|seconda) metà),? (.+)$/u);
 return prefix?{time:prefix[1],note:prefix[2]}:{time:'',note:key};
}
export function lookupRule(pack:LanguagePack|undefined,section:string,source:string){
 if(!pack||source.length>241)return;
 const {note}=separateTime(source);
 return pack.rules.find(rule=>rule.section===section&&rule.note===note);
}
export function renderRule(pack:LanguagePack|undefined,section:string,source:string){
 const rule=lookupRule(pack,section,source);
 if(!rule)return;
 const {time}=separateTime(source);
 if(!time)return rule.text;
 return time[0].toUpperCase()+time.slice(1)+', '+rule.text[0].toLowerCase()+rule.text.slice(1);
}
export function matchSmart(input:SmartInput,pack:LanguagePack):LanguagePack{
 const matches=new Set<LanguagePack['rules'][number]>();
 for(const fragment of input.fragments){
  const found=lookupRule(pack,fragment.section,fragment.source);
  if(found)matches.add(found);
 }
 return {version:pack.version,rules:[...matches]};
}
