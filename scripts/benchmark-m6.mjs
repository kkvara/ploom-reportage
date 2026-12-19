// Both paths run in-process. Never print private inputs or drafts.
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';
import assert from 'node:assert/strict';

const server=await createServer({configFile:false,appType:'custom',optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false,watch:null,ws:false}});
const load=file=>server.ssrLoadModule('/'+file+'.ts');
try{
 const {backupSchema}=await load('src/types');
 const {defaultSettings}=await load('src/config');
 const {newReport}=await load('src/database');
 const {generateLocal}=await load('src/engines/local-writer');
 const {reviewItalian}=await load('worker/italian-review');
 const {packSchema}=await load('src/engines/language-pack');
 const pack=packSchema.parse(JSON.parse(await readFile('public/lingua/it-reportage-1.json','utf8')));
 function compare(r,settings){
  const local=generateLocal(r,{...settings,languagePack:pack});
  const fragments=local.evidence.filter(e=>e.source.length<=241&&!e.question&&!e.rendering).map(({section,source})=>({section,source}));
  if(!fragments.length||fragments.length>500)return;
  const languagePack=packSchema.parse(reviewItalian({fragments},pack));
  const smart=generateLocal(r,{...settings,languagePack});
  return {local:local.text,smart:smart.text};
 }
 if(process.argv[2]){
  const data=backupSchema.parse(JSON.parse(await readFile(process.argv[2],'utf8')));
  const settings=data.settings??defaultSettings;
  const reports=data.reports.filter(r=>r.method==='notes'&&r.status==='Completato'&&settings.skills.some(skill=>skill.id===r.skillId&&skill.localCompatible));
  const results=reports.map(r=>compare(r,settings)).filter(Boolean);
  console.log({completed:reports.length,compared:results.length,changed:results.filter(x=>JSON.stringify(x.local)!==JSON.stringify(x.smart)).length});
 }else{
  const {dettati}=await load('tests/fixtures/dettati');
  for(const [i,{input,section,reference,facts}] of dettati.entries()){
   const r=newReport(defaultSettings);
   r.notes[section]=input;
   const {local,smart}=compare(r,defaultSettings);
   console.log('## Caso '+(i+1)+'\n\n**Dettato** '+input+'\n');
   for(const [label,text] of [['Offline con pacchetto',local[section]],['Smart',smart[section]],['Riferimento AI',reference]]){
    for(const fact of facts)assert.match(text,fact);
    console.log('**'+label+'** '+text+'\n');
   }
  }
 }
}finally{await server.close();}
