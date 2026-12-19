import {readFileSync} from 'node:fs';
import {afterEach,expect,it,vi} from 'vitest';
import {defaultSettings} from '../src/config';
import {newReport} from '../src/database';
import {generateLocal} from '../src/engines/local-writer';
import {fetchPack} from '../src/engines/smart-client';
import {lookupRule,packSchema} from '../src/engines/language-pack';
import asset from '../public/lingua/it-reportage-1.json';
import worker from '../worker';
const pack=packSchema.parse(asset);
const env={ALLOWED_ORIGINS:'http://localhost',APP_ACCESS_TOKEN:'',PUBLIC_BYOK:'true',SMART_PREVIEW:'true',RATE_LIMITER:{limit:async()=>({success:true})}};
const request=(body:unknown)=>new Request('http://localhost/api/smart',{method:'POST',headers:{Origin:env.ALLOWED_ORIGINS,'Content-Type':'application/json'},body:JSON.stringify(body)});
afterEach(()=>vi.unstubAllGlobals());
it('verifica il download con impronta esatta e rifiuta un file alterato',async()=>{
 const bytes=readFileSync('public/lingua/it-reportage-1.json','utf8');
 vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce(new Response(bytes)).mockResolvedValueOnce(new Response(bytes+' ')));
 const signal=new AbortController().signal;
 expect(await fetchPack(signal)).toEqual(pack);
 await expect(fetchPack(signal)).rejects.toThrow('versione prevista');
});
it('mantiene identiche le rese del Worker e del pacchetto sui dodici casi',async()=>{
 const network=vi.fn();vi.stubGlobal('fetch',network);
 for(const rule of pack.rules){
  const r=newReport(defaultSettings);r.notes[rule.section]=rule.note+'.';
  const base=generateLocal(r,defaultSettings);
  const extended=generateLocal(r,{...defaultSettings,languagePack:pack});
  const response=await worker.fetch(request({fragments:[{section:rule.section,source:r.notes[rule.section]}]}),env);
  expect(response.status).toBe(200);
  const remote=packSchema.parse(await response.json());
  expect(remote.rules).toEqual([rule]);
  expect(generateLocal(r,{...defaultSettings,languagePack:remote}).text).toEqual(extended.text);
  expect(extended.evidence).toEqual(base.evidence);
  expect(extended.text[rule.section]).toBe(rule.text);
 }
 expect(network).not.toHaveBeenCalled();
});
it('conserva negazioni, dettagli aggiuntivi, domande e sezioni diverse',()=>{
 for(const source of ['Non ci siamo alternati al desk','Forse ci siamo alternati al desk','Ci siamo alternati al desk fino alle 23','Ci siamo alternati al desk?','«Ci siamo alternati al desk»']){
  expect(lookupRule(pack,'attivita',source)).toBeUndefined();
 }
 expect(lookupRule(pack,'format','ci siamo alternati al desk')).toBeUndefined();
});
it('mantiene Smart disattivato per impostazione iniziale e limita il payload ai frammenti',async()=>{
 expect((await worker.fetch(request({fragments:[]}),{...env,SMART_PREVIEW:undefined})).status).toBe(404);
 expect((await worker.fetch(request({fragments:[],venue:'superfluo'}),env)).status).toBe(400);
 expect((await worker.fetch(request({fragments:[]}),{...env,RATE_LIMITER:{limit:async()=>({success:false})}})).status).toBe(429);
});
it('conserva orari approssimativi e riferimenti temporali anche con Smart',async()=>{
 const r=newReport(defaultSettings);
 const source='Verso le 00:30, ci siamo alternati al desk.';
 r.notes.attivita=source;
 const response=await worker.fetch(request({fragments:[{section:'attivita',source}]}),env);
 const remote=packSchema.parse(await response.json());
 const result=generateLocal(r,{...defaultSettings,languagePack:remote});
 expect(result.text.attivita).toBe('Verso le 00:30, i componenti del team si sono alternati al desk.');
 expect(result.passages.attivita[0].sources[0].value).toBe(source);
 expect(result.text).toEqual(generateLocal(r,{...defaultSettings,languagePack:pack}).text);
});
it('conserva il pacchetto e il motore della sezione in un backup v1',async()=>{
 const {backupSchema}=await import('../src/types');
 const report=newReport(defaultSettings);
 report.notes.format='Il tablet si bloccava spesso.';
 report.output=generateLocal(report,{...defaultSettings,languagePack:pack}).text;
 report.outputEngines={format:'Smart'};
 report.smartPack=pack;
 const saved=backupSchema.parse({format:'report-assistant',version:1,exportedAt:report.createdAt,settings:{...defaultSettings,languagePack:pack},reports:[report]});
 expect(saved.settings?.languagePack).toEqual(pack);
 expect(saved.reports[0].outputEngines).toEqual(report.outputEngines);
 expect(saved.reports[0].smartPack).toEqual(pack);
 expect(saved.reports[0].output).toEqual(report.output);
});
