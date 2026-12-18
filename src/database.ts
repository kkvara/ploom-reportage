import type {StyleChoice} from './engines/style-memory';
import Dexie, {type EntityTable} from 'dexie';
import previousQuestions from '../skills/ploom/questionnaire-v1.json';
import {questionnaireSchema} from './types';
import {defaultSettings} from './config';
import {backupSchema, settingsSchema, emptyText, localDate, ENGINE_VERSION, type Report,type Settings,type Usage,type Correction} from './types';
export const db=new Dexie('report-assistant') as Dexie & {reports:EntityTable<Report,'id'>;config:EntityTable<{id:string;value:Settings},'id'>;usage:EntityTable<Usage,'id'>;corrections:EntityTable<Correction,'id'>};
db.version(1).stores({reports:'id,venue,date,updatedAt,status',config:'id',usage:'id,date,provider,reportId',corrections:'id,reportId,date'});
function upgradeEvents(qs:Settings['questionnaire']){
 const index=qs.findIndex(q=>q.id==='eventi'&&q.type==='long'&&q.label==='Erano presenti eventi o ricorrenze?');
 if(index<0)return qs;
 const replacements=defaultSettings.questionnaire.filter(q=>q.id==='eventi'||q.condition?.questionId==='eventi'&&!qs.some(old=>old.id===q.id)).map(q=>({...q,enabled:q.enabled&&qs[index].enabled}));
 return [...qs.slice(0,index),...replacements,...qs.slice(index+1)];
}
export function upgradeDraft(r:Report):Report{
 if(r.status==='Completato')return r;
 const questionnaire=upgradeEvents(r.questionnaire);
 if(questionnaire===r.questionnaire)return r;
 const answers={...r.answers};
 const old=answers.eventi;
 if(typeof old==='string'&&old.trim()&&!['Non rilevato','Non applicabile'].includes(old)){
  questionnaire.push({id:'extra_evento_precedente',section:'attivita',label:'Osservazione salvata sull’evento',type:'long',options:[],templates:{},enabled:true});
  answers.extra_evento_precedente=old;
  delete answers.eventi;
 }
 return {...r,questionnaire,answers};
}
export async function getSettings(){const settings=settingsSchema.parse((await db.config.get('settings'))?.value??structuredClone(defaultSettings));
 if(JSON.stringify(settings.questionnaire)===JSON.stringify(questionnaireSchema.parse(previousQuestions)))settings.questionnaire=structuredClone(defaultSettings.questionnaire);
 else settings.questionnaire=upgradeEvents(settings.questionnaire);
 return settings;}
export async function saveSettings(value:Settings){await db.config.put({id:'settings',value:settingsSchema.parse(value)});}
export function newReport(s:Settings):Report{
 const now=new Date().toISOString();const skill=s.skills.find(x=>x.id===s.activeSkill)??s.skills[0];
 const qs=structuredClone(upgradeEvents(s.questionnaire)).map(q=>q.id==='referenze'?{...q,options:[...s.references,'Altro','Non rilevato']}:q);
 return {id:crypto.randomUUID(),venue:'',date:localDate(),createdAt:now,updatedAt:now,notes:emptyText(),answers:{},output:emptyText(),mode:s.defaultMode,method:'notes',status:'Bozza',provider:s.defaultProvider,skillId:skill.id,skillVersion:skill.version,questionnaireVersion:'2.0.0',engineVersion:ENGINE_VERSION,questionnaire:qs,revisions:[],rawImport:'',variant:0,warnings:[]};
}
export function withRevision(r:Report,reason:string):Report{return {...r,revisions:[...r.revisions,{id:crypto.randomUUID(),date:new Date().toISOString(),text:{...r.output},reason}].slice(-100)};}
export async function backup(){return backupSchema.parse({format:'report-assistant',version:1,exportedAt:new Date().toISOString(),reports:await db.reports.toArray(),settings:await getSettings(),corrections:await db.corrections.toArray(),usage:await db.usage.toArray()});}
export async function restoreBackup(raw:string,includeSettings=false){
 if(raw.length>30000000)throw new Error('Il backup supera il limite di 30 MB.');
 const data=backupSchema.parse(JSON.parse(raw));let added=0,skipped=0;
 await db.transaction('rw',db.reports,db.config,db.corrections,db.usage,async()=>{
  for(const r of data.reports){const current=await db.reports.get(r.id);if(current){skipped++;continue;}await db.reports.add(r);added++;}
  for(const c of data.corrections)if(!await db.corrections.get(c.id))await db.corrections.add(c);
  for(const u of data.usage)if(!await db.usage.get(u.id))await db.usage.add(u);
  if(includeSettings&&data.settings)await saveSettings(data.settings);
 });return {added,skipped};
}

export async function storeCorrection(report:Report,correction:Correction,remember?:StyleChoice){
 return db.transaction('rw',db.reports,db.corrections,db.config,async()=>{
  await db.reports.put(report);
  await db.corrections.add(correction);
  if(!remember)return;
  const settings=await getSettings();
  settings.styleMemory[remember.id]={choice:remember.choice,enabled:true};
  await saveSettings(settings);
  return settings;
 });
}
