// Run both engines with the same validated inputs. Private worksheets stay outside Git.
import {readFile,mkdir,mkdtemp,writeFile} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomInt} from 'node:crypto';
import {createServer} from 'vite';

const [backupPath,baselinePath]=process.argv.slice(2);
if(!backupPath||!baselinePath)throw new Error('Uso: node scripts/benchmark-offline.mjs BACKUP CARTELLA_VERSIONE_0.9.1');
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const servers=[];
async function load(root){
 const server=await createServer({root,configFile:false,appType:'custom',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false,watch:null,ws:false}});
 servers.push(server);
 return file=>server.ssrLoadModule('/src/'+file+'.ts');
}
try{
 const old=await load(resolve(baselinePath));
 const current=await load(root);
 const oldWriter=await old('engines/local-writer');
 const writer=await current('engines/local-writer');
 const oldTypes=await old('types');
 const types=await current('types');
 if(oldTypes.ENGINE_VERSION!=='1.3.0')throw new Error('Per la baseline usare il checkout 7446d52.');
 const backup=types.backupSchema.parse(JSON.parse(await readFile(backupPath,'utf8')));
 const settings=backup.settings??(await current('config')).defaultSettings;
 const reports=backup.reports.filter(r=>r.method==='notes'&&r.status==='Completato'&&settings.skills.some(skill=>skill.id===r.skillId&&skill.localCompatible));
 if(!reports.length)throw new Error('Servono report completati da appunti con una skill locale.');
 const output=join(root,'output');
 await mkdir(output,{recursive:true});
 const folder=await mkdtemp(join(output,'confronto-'));
 const worksheet=['# Confronto in cieco','Per ogni bozza misura i secondi di revisione. Segna fatti omessi, inventati o alterati e valuta naturalezza e chiarezza (1–5). Per bozze identiche basta una lettura.'];
 const key=[];
 for(const [index,report] of reports.entries()){
  const baseline=oldWriter.generateLocal(report,settings).text;
  const candidate=writer.generateLocal(report,settings).text;
  const identical=types.sections.every(section=>candidate[section]===baseline[section]);
  const flip=randomInt(2)===1;
  key.push({caso:index+1,A:flip?types.ENGINE_VERSION:oldTypes.ENGINE_VERSION,B:flip?oldTypes.ENGINE_VERSION:types.ENGINE_VERSION,identiche:identical});
  worksheet.push('## Caso '+(index+1));
  for(const [label,body] of [['Appunti',report.notes],['A',flip?candidate:baseline],['B',flip?baseline:candidate]]){
   worksheet.push('### '+label);
   for(const section of types.sections)if(body[section])worksheet.push('#### '+types.titles[section],body[section]);
   if(label==='Appunti'&&report.noteDetails&&Object.keys(report.noteDetails).length){
    worksheet.push('#### Dettagli integrativi');
    for(const [id,value] of Object.entries(report.noteDetails)){
     const question=report.questionnaire.find(q=>q.id===id);
     worksheet.push((question?.label??id)+' — '+(Array.isArray(value)?value.join(', '):value));
    }
   }
  }
  worksheet.push(['| Bozza | Secondi | Naturalezza 1–5 | Chiarezza 1–5 | Errori e omissioni |','|---|---|---|---|---|','| A | | | | |','| B | | | | |'].join('\n'));
 }
 await writeFile(join(folder,'scheda.md'),worksheet.join('\n\n')+'\n',{mode:0o600});
 await writeFile(join(folder,'chiave.json'),JSON.stringify(key,null,2)+'\n',{mode:0o600});
 console.log(`Scheda privata: ${folder}/scheda.md\nBozze identiche: ${key.filter(item=>item.identiche).length} su ${key.length}.`);
}finally{
 await Promise.all(servers.map(server=>server.close()));
}
