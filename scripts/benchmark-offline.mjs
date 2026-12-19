// Run both engines with the same validated inputs. Private worksheets stay outside Git.
import {readFile,mkdir,mkdtemp,writeFile} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomInt} from 'node:crypto';
import {createServer} from 'vite';

const [backupPath,baselinePath]=process.argv.slice(2);
if(!backupPath||!baselinePath)throw new Error('Uso: node scripts/benchmark-offline.mjs BACKUP CARTELLA_VERSIONE_0.9.1');
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
// Word-level edit distance is only a proxy for revision effort. Ignore
// punctuation and case so typography alone cannot improve the score.
function distance(left,right){
 const tokens=text=>text.toLocaleLowerCase('it').match(/[\p{L}\p{N}]+/gu)??[];
 const a=tokens(left),b=tokens(right);
 if(a.length*b.length>25_000_000)return null;
 const row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  let previous=row[0];
  row[0]=i;
  for(let j=1;j<=b.length;j++){
   const current=row[j];
   row[j]=Math.min(current+1,row[j-1]+1,previous+Number(a[i-1]!==b[j-1]));
   previous=current;
  }
 }
 return row[b.length];
}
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
 if(!['1.3.0','1.7.0','1.8.0'].includes(oldTypes.ENGINE_VERSION))throw new Error('Usare il checkout 7446d52, 38db057 o 288faaa come riferimento.');
 const backup=types.backupSchema.parse(JSON.parse(await readFile(backupPath,'utf8')));
 const settings=backup.settings??(await current('config')).defaultSettings;
 const reports=backup.reports.filter(r=>r.method==='notes'&&r.status==='Completato'&&settings.skills.some(skill=>skill.id===r.skillId&&skill.localCompatible));
 if(!reports.length)throw new Error('Servono report completati da appunti con una skill locale.');
 const output=join(root,'output');
 await mkdir(output,{recursive:true});
 const folder=await mkdtemp(join(output,'confronto-'));
 const worksheet=['# Confronto in cieco','Per ogni bozza misura i secondi di revisione. Segna fatti omessi, inventati o alterati e valuta naturalezza e chiarezza (1–5). Per bozze identiche basta una lettura.'];
 const key=[];
 const comparison=[];
 for(const [index,report] of reports.entries()){
  const baseline=oldWriter.generateLocal(report,settings).text;
  const candidate=writer.generateLocal(report,settings).text;
  const identical=types.sections.every(section=>candidate[section]===baseline[section]);
  if(Object.values(report.output).some(Boolean)){
   const edits=body=>{
    const counts=types.sections.map(section=>distance(body[section],report.output[section]));
    return counts.includes(null)?null:counts.reduce((sum,n)=>sum+n,0);
   };
   comparison.push({caso:index+1,prima:edits(baseline),dopo:edits(candidate)});
  }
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
 console.log('Distanza in parole dal testo salvato',comparison);
 console.log(`Scheda privata: ${folder}/scheda.md\nBozze identiche: ${key.filter(item=>item.identiche).length} su ${key.length}.`);
}finally{
 await Promise.all(servers.map(server=>server.close()));
}
