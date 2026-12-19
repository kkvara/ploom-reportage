import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';
import assert from 'node:assert/strict';

const server=await createServer({configFile:false,appType:'custom',optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false,watch:null,ws:false}});
const load=file=>server.ssrLoadModule('/src/'+file+'.ts');
const median=values=>{
 const sorted=values.toSorted((a,b)=>a-b);
 return Number(((sorted[Math.floor((values.length-1)/2)]+sorted[Math.floor(values.length/2)])/2).toFixed(2));
};
try{
 const {backupSchema}=await load('types');
 const {defaultSettings}=await load('config');
 const {newReport}=await load('database');
 const {generateLocal}=await load('engines/local-writer');
 const {extractNoteEvidence}=await load('engines/note-evidence');
 const {packSchema}=await load('engines/language-pack');
 const bytes=await readFile('public/lingua/it-reportage-1.json');
 const pack=packSchema.parse(JSON.parse(bytes));
 const compare=(report,settings)=>{
  const base=generateLocal(report,{...settings,languagePack:undefined});
  const extended=generateLocal(report,{...settings,languagePack:pack});
  assert.equal(JSON.stringify(base.evidence)===JSON.stringify(extended.evidence),true);
  return JSON.stringify(base.text)!==JSON.stringify(extended.text);
 };
 if(process.argv[2]){
  const data=backupSchema.parse(JSON.parse(await readFile(process.argv[2],'utf8')));
  const settings=data.settings??defaultSettings;
  const reports=data.reports.filter(r=>r.method==='notes'&&r.status==='Completato'&&settings.skills.some(skill=>skill.id===r.skillId&&skill.localCompatible));
  console.log({completed:reports.length,changed:reports.filter(r=>compare(r,settings)).length});
 }else{
  const local=[],smart=[];
  let changed=0;
  for(const rule of pack.rules){
   const report=newReport(defaultSettings);
   report.notes[rule.section]=rule.note+'.';
   if(compare(report,defaultSettings))changed++;
   const start=performance.now();
   const extended=generateLocal(report,{...defaultSettings,languagePack:pack});
   local.push(performance.now()-start);
   const requestStart=performance.now();
   const fragments=extractNoteEvidence(report.notes,report.questionnaire).map(({section,source})=>({section,source}));
   const response=await fetch('http://127.0.0.1:8787/api/smart',{method:'POST',headers:{Origin:'http://127.0.0.1:4173','Content-Type':'application/json'},body:JSON.stringify({fragments}),signal:AbortSignal.timeout(8000)});
   assert.equal(response.status,200);
   const languagePack=packSchema.parse(await response.json());
   const result=generateLocal(report,{...defaultSettings,languagePack});
   smart.push(performance.now()-requestStart);
   assert.deepEqual(result.text,extended.text);
  }
  console.log({examples:local.length,changed,bytes:bytes.length,medianLocalMs:median(local),medianWorkerMs:median(smart)});
 }
}finally{await server.close();}
