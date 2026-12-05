import {afterEach,describe,it,expect,vi} from 'vitest';
import worker,{type Env} from '../worker';
const env:Env={ALLOWED_ORIGINS:'https://report.example',APP_ACCESS_TOKEN:'backend-test',RATE_LIMITER:{limit:async()=>({success:true})}};
const request=(changes={},origin='https://report.example',token='backend-test')=>new Request('https://api.example/api/provider',{method:'POST',headers:{Origin:origin,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({provider:'groq',action:'generate',apiKey:'fake-test-key',model:'test-model',prompt:'Appunti',...changes})});
afterEach(()=>vi.unstubAllGlobals());
describe('Gateway senza credenziali reali',()=>{
 it('rifiuta origini e codici non autorizzati senza chiamare provider',async()=>{const fetch=vi.fn();vi.stubGlobal('fetch',fetch);expect((await worker.fetch(request({},'https://evil.example'),env)).status).toBe(403);expect((await worker.fetch(request({},undefined,'wrong'),env)).status).toBe(401);expect(fetch).not.toHaveBeenCalled();});
 it('nega il servizio senza limite configurato',async()=>{expect((await worker.fetch(request(),{...env,RATE_LIMITER:undefined})).status).toBe(503);});
 it('non accetta provider arbitrari o percorsi nel modello',async()=>{expect((await worker.fetch(request({provider:'http://evil'}),env)).status).toBe(400);expect((await worker.fetch(request({model:'../secret'}),env)).status).toBe(400);});
 it('gestisce quota, autenticazione e modello senza restituire dettagli sensibili',async()=>{for(const [status,error] of [[429,'quota'],[401,'unauthorized'],[404,'model'],[504,'timeout'],[302,'temporary']] as const){vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('fake-test-key',{status})));const response=await worker.fetch(request(),env);expect(await response.json()).toEqual({error});}});
 it('non inoltra richieste oltre il limite',async()=>{const fetch=vi.fn();vi.stubGlobal('fetch',fetch);expect((await worker.fetch(request(),{...env,RATE_LIMITER:{limit:async()=>({success:false})}})).status).toBe(429);expect(fetch).not.toHaveBeenCalled();});
 it('normalizza risposta e consumo senza includere la chiave',async()=>{const fetch=vi.fn().mockResolvedValue(Response.json({choices:[{message:{content:'### Attività\nTesto'}}],usage:{total_tokens:12}}));vi.stubGlobal('fetch',fetch);const response=await worker.fetch(request(),env);expect(await response.json()).toEqual({text:'### Attività\nTesto',tokens:12});expect(fetch.mock.calls[0][0]).toBe('https://api.groq.com/openai/v1/chat/completions');expect(response.headers.get('Cache-Control')).toBe('no-store');});
 it('distingue gli errori di rete dai timeout senza ripetere la richiesta',async()=>{const fetch=vi.fn().mockRejectedValue(new Error('secret'));vi.stubGlobal('fetch',fetch);expect(await (await worker.fetch(request(),env)).json()).toEqual({error:'temporary'});expect(fetch).toHaveBeenCalledTimes(1);});
 it('elenca i modelli Gemini capaci di generare testo',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(Response.json({models:[{name:'models/a',supportedGenerationMethods:['generateContent']},{name:'models/b',supportedGenerationMethods:['embedContent']}]})));expect(await (await worker.fetch(request({provider:'gemini',action:'models'}),env)).json()).toEqual({models:['a'],moreAvailable:false});});
});

it('la versione pubblica verifica le chiavi personali senza codice e mantiene il limite',async()=>{
 const fetch=vi.fn().mockResolvedValue(Response.json({data:[{id:'openai/gpt-oss-20b'}]}));
 vi.stubGlobal('fetch',fetch);
 const r=await worker.fetch(request({action:'models'},undefined,''),{...env,PUBLIC_BYOK:'true',APP_ACCESS_TOKEN:''});
 expect(await r.json()).toMatchObject({models:['openai/gpt-oss-20b']});
 expect((await worker.fetch(request(),{...env,PUBLIC_BYOK:'true',RATE_LIMITER:undefined})).status).toBe(503);
});
it.each([
 ['anthropic','claude-haiku-5-5','https://api.anthropic.com/v1/messages',{content:[{type:'text',text:'Attività'}]}],
 ['openai','gpt-5.4-mini','https://api.openai.com/v1/responses',{output:[{type:'message',content:[{type:'output_text',text:'Attività'}]}]}],
 ['groq','openai/gpt-oss-20b','https://api.groq.com/openai/v1/chat/completions',{choices:[{message:{content:'Attività'}}]}],
] as const)('inoltra il modello %s e legge il testo restituito',async(provider,model,url,result)=>{
 const fetch=vi.fn().mockResolvedValue(Response.json(result));vi.stubGlobal('fetch',fetch);
 expect(await (await worker.fetch(request({provider,model}),env)).json()).toMatchObject({text:'Attività'});
 expect(fetch.mock.calls[0][0]).toBe(url);
 expect(JSON.parse(fetch.mock.calls[0][1].body).model).toBe(model);
});

it('inoltra a Gemini skill completa, istruzioni di stesura e risposte guidate',async()=>{
 const {defaultSettings}=await import('../src/config');
 const {newReport}=await import('../src/database');
 const {buildPrompt}=await import('../src/engines/prompt-builder');
 const report=newReport(defaultSettings);
 report.method='guided';report.answers={affluenza:'Discontinua'};
 const prompt=buildPrompt(report,defaultSettings);
 const fetch=vi.fn().mockResolvedValue(Response.json({candidates:[{content:{parts:[{text:'Report di prova'}]}}]}));
 vi.stubGlobal('fetch',fetch);
 await worker.fetch(request({provider:'gemini',model:'gemini-3.5-flash-lite',prompt}),env);
 const sent=JSON.parse(fetch.mock.calls[0][1].body).contents[0].parts[0].text;
 expect(sent).toContain(defaultSettings.skills[0].markdown);
 expect(sent).toContain('Usa la domanda per interpretare ogni risposta');
 expect(sent).toContain('Discontinua');
});
