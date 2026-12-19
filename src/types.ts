import {packSchema} from './engines/language-pack';
import {styleMemorySchema} from './engines/style-memory';
import { z } from 'zod';
export const sections = ['attivita', 'prodotto', 'format'] as const;
export type Section = typeof sections[number];
export const titles: Record<Section, string> = { attivita: 'Attività', prodotto: 'Prodotto', format: 'Format e Experience' };
const text = z.string().max(80000);
export const sectionSchema = z.object({attivita:text, prodotto:text, format:text});
export type SectionText = z.infer<typeof sectionSchema>;
export const emptyText = (): SectionText => ({attivita:'',prodotto:'',format:''});
export const answerSchema = z.union([z.string().max(10000),z.array(z.string().max(1000)).max(100),z.number().finite(),z.boolean()]);
export type Answer = z.infer<typeof answerSchema>;
export const questionSchema = z.object({
  id:z.string().regex(/^[a-zA-Z][\w-]{0,79}$/), section:z.enum(sections), label:z.string().min(1).max(400),
  type:z.enum(['single','multi','boolean','time','range','number','scale','short','long']), options:z.array(z.string().max(200)).max(100).default([]),
  enabled:z.boolean().default(true), condition:z.object({questionId:z.string(),value:z.string().max(200)}).optional(),
  templates:z.record(z.string(),z.array(z.string().max(1000)).max(10)).default({})
});
export type Question = z.infer<typeof questionSchema>;
export const questionnaireSchema = z.array(questionSchema).min(1).max(150).superRefine((qs,ctx)=>{
  const ids=new Set<string>();
  for(const q of qs){
    if(ids.has(q.id))ctx.addIssue({code:'custom',message:'Identificativi duplicati: '+q.id});
    if(q.condition && !ids.has(q.condition.questionId))ctx.addIssue({code:'custom',message:'La condizione deve riferirsi a una domanda precedente: '+q.id});
    ids.add(q.id);
  }
});
export const providerIds=['gemini','groq','openai','anthropic'] as const;
export type ProviderId = typeof providerIds[number];
export const revisionSchema=z.object({id:z.string(),date:z.string(),text:sectionSchema,reason:z.string().max(200)});
const count=z.number().int().min(0).max(999999);
export const countersSchema=z.object({
 trial:count.default(0),vendite:count.default(0),ice:count.default(0),gadgetCount:count.default(0),
 format:z.enum(['Sensation','Custom','Scan','Personalizzato']).default('Sensation'),
 customFormat:z.string().max(80).optional(),customGadget:z.string().max(80).optional(),
 gadget:z.enum(['Body Mist','RollOn','Ventilatore','Art tag','Pochette']).default('Body Mist'),
 style:z.enum(['Boreale','Chiaro']).default('Boreale')
});
export type Counters=z.infer<typeof countersSchema>;
export const reportSchema=z.object({
  id:z.string().min(1).max(100),venue:z.string().max(300),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),createdAt:z.string(),updatedAt:z.string(),
  smartPack:packSchema.optional(),outputEngines:z.partialRecord(z.enum(sections),z.enum(['locale','pacchetto','Smart','AI','importato'])).optional(),
  counters:countersSchema.optional(),noteDetails:z.record(z.string(),answerSchema).optional(),notes:sectionSchema,answers:z.record(z.string(),answerSchema),output:sectionSchema,mode:z.enum(['manual','auto']),method:z.enum(['notes','guided']),
  status:z.enum(['Bozza','In compilazione','Generato','Da revisionare','Completato']),
  provider:z.enum(providerIds).optional(),model:z.string().max(200).optional(),skillId:z.string(),skillVersion:z.string(),questionnaireVersion:z.string(),engineVersion:z.string(),
  questionnaire:questionnaireSchema, revisions:z.array(revisionSchema).max(100),rawImport:text.default(''),variant:z.number().int().min(0).default(0),
  warnings:z.array(z.string().max(1000)).max(500).default([])
});
export type Report=z.infer<typeof reportSchema>;
export const skillSchema=z.object({id:z.string().min(1).max(100),name:z.string().min(1).max(200),version:z.string().max(100),markdown:z.string().min(1).max(150000),localCompatible:z.boolean()});
export type Skill=z.infer<typeof skillSchema>;
export const settingsSchema=z.object({
 languagePack:packSchema.optional(),
 styleMemory:styleMemorySchema.default({}),
  theme:z.enum(['system','light','dark']),length:z.enum(['breve','standard','esteso']),defaultMode:z.enum(['manual','auto']),defaultAction:z.enum(['local','prompt']),
  freeOnly:z.boolean(),dailyLimit:z.number().int().min(1).max(1000),defaultProvider:z.enum(providerIds),backend:z.string().max(300),
  references:z.array(z.string().max(100)).max(100),skills:z.array(skillSchema).min(1).max(20),activeSkill:z.string(),questionnaire:questionnaireSchema,
  dictionary:z.array(z.object({from:z.string().min(2).max(100),to:z.string().max(300)})).max(200),avoid:z.array(z.string().max(100)).max(100),
  tutorialProgress:z.record(z.string(),z.number().int().min(0).max(5)).default({})
});
export type Settings=z.infer<typeof settingsSchema>;
export const usageSchema=z.object({id:z.string(),date:z.string(),provider:z.enum(providerIds),model:z.string(),reportId:z.string(),tokens:z.number().nonnegative(),success:z.boolean()});
export type Usage=z.infer<typeof usageSchema>;
export const correctionSchema=z.object({id:z.string(),date:z.string(),reportId:z.string(),section:z.enum(sections),before:text,after:text,reason:z.string().max(3000),notes:sectionSchema,answers:z.record(z.string(),answerSchema),engineVersion:z.string()});
export type Correction=z.infer<typeof correctionSchema>;
export const backupSchema=z.object({format:z.literal('report-assistant'),version:z.literal(1),exportedAt:z.string(),reports:z.array(reportSchema).max(5000),settings:settingsSchema.optional(),corrections:z.array(correctionSchema).max(5000).default([]),usage:z.array(usageSchema).max(10000).default([])});
export const localDate=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
export const ENGINE_VERSION='1.9.0';
