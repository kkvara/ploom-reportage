import {readProviders,saveProvider,forgetProvider,saveModel} from './vault';
import {recommended} from './catalog';
export const hostedBackend='https://report-assistant-api.ploom-reportage.workers.dev';
import {db} from '../database';
import {localDate,type ProviderId,type Settings} from '../types';
type Session={origin:string;key:string;model:string;models:string[];status:string};
const sessions=new Map<ProviderId,Session>();
let accessToken='';
export function setAccessToken(value:string){accessToken=value.trim();}
export async function restoreProviders(){
 for(const record of await readProviders())sessions.set(record.id,{...record,status:'Salvato sul dispositivo'});
}
export function connect(id:ProviderId,key:string,settings:Settings){sessions.set(id,{origin:new URL(endpoint(settings)).origin,key:key.trim(),model:'',models:[],status:'Stato non verificabile'});}
export async function disconnect(id:ProviderId){await forgetProvider(id);sessions.delete(id);}
export function session(id:ProviderId){return sessions.get(id);}
export async function selectModel(id:ProviderId,model:string){const s=sessions.get(id);if(s){await saveModel(id,model);s.model=model;}}
export function endpoint(settings:Settings){
 const value=settings.backend.trim()||hostedBackend;
 let url:URL;try{url=new URL(value);}catch{throw new Error('Inserisci l’indirizzo HTTPS completo del Worker in Providers → Collegamento al backend.');}if(url.protocol!=='https:'&&!(url.protocol==='http:'&&['127.0.0.1','localhost'].includes(url.hostname)))throw new Error('Il backend deve utilizzare HTTPS.');
 if(url.username||url.password||url.search||url.hash)throw new Error('Indirizzo del backend non valido.');
 return url.origin+'/api/provider';
}
const errorMessages:Record<string,string>={unauthorized:'La chiave API non è valida o non è autorizzata.',quota:'Quota o limite di richieste raggiunto. Controlla la console del provider.',model:'Modello non disponibile. Aggiorna l’elenco e seleziona un altro modello.',timeout:'Il provider non ha risposto in tempo. La bozza è conservata.',gateway:'Verifica il codice di accesso del backend.',configuration:'Il backend non è configurato. Consulta la guida di installazione.',temporary:'Errore temporaneo del provider. La bozza è conservata.'};
async function request(id:ProviderId,settings:Settings,action:'models'|'generate',prompt?:string,signal?:AbortSignal){
 if(!navigator.onLine)throw new Error('Connessione assente. Puoi utilizzare il motore locale.');
 const s=sessions.get(id);if(!s?.key)throw new Error('Collega prima il provider.');
 const target=endpoint(settings);
 if(s.origin!==new URL(target).origin)throw new Error('Il server è cambiato. Ricollega la chiave al nuovo indirizzo.');
 const headers:Record<string,string>={'Content-Type':'application/json'};
 if(accessToken&&new URL(target).origin!==hostedBackend)headers.Authorization='Bearer '+accessToken;
 let response:Response;try{response=await fetch(target,{method:'POST',headers,body:JSON.stringify({provider:id,action,apiKey:s.key,model:s.model,prompt}),signal});}catch(e){if(signal?.aborted)throw new Error('Richiesta annullata. Il provider potrebbe aver già elaborato e addebitato la richiesta.');throw new Error('Impossibile raggiungere il backend. Controlla connessione e configurazione.');}
 const data=await response.json().catch(()=>({error:'temporary'}));if(!response.ok){s.status=data.error==='unauthorized'?'Credenziali non valide':data.error==='quota'?'Quota esaurita':'Errore temporaneo';throw new Error(errorMessages[data.error]??'Richiesta non riuscita. La bozza è conservata.');}
 return data;
}
export async function verify(id:ProviderId,settings:Settings){const data=await request(id,settings,'models');if(!Array.isArray(data.models)||!data.models.every((x:unknown)=>typeof x==='string'))throw new Error('Risposta del backend non valida.');const s=sessions.get(id)!;s.models=recommended[id].filter(m=>data.models.includes(m));if(!s.models.length){s.model='';s.status='Nessun modello consigliato disponibile';throw new Error('La chiave è valida, ma questo account non offre i modelli consigliati. Controlla l’accesso nella console del provider.');}s.status='Collegato';if(!s.models.includes(s.model))s.model=s.models[0];await saveProvider({id,key:s.key,model:s.model,models:s.models,origin:s.origin});return s;}
export async function generateAI(id:ProviderId,settings:Settings,prompt:string,reportId:string,signal:AbortSignal){
 const execute=async()=>{
 if(prompt.length>180000)throw new Error('Il prompt è troppo lungo. Riduci gli appunti o i riferimenti di stile prima dell’invio.');
 if(settings.freeOnly)throw new Error('La gratuità di questa richiesta non è verificabile. “Solo servizi gratuiti” blocca l’invio: usa il motore locale o il prompt, oppure modifica consapevolmente questa preferenza.');
 const s=session(id);if(!s?.model)throw new Error('Seleziona un modello nella sezione Providers.');
 const count=await db.usage.where('date').equals(localDate()).count();if(count>=settings.dailyLimit)throw new Error('Hai raggiunto il limite giornaliero impostato per questa app.');
 const usage={id:crypto.randomUUID(),date:localDate(),provider:id,model:s.model,reportId,tokens:0,success:false};await db.usage.add(usage);
 const data=await request(id,settings,'generate',prompt,signal);if(typeof data.text!=='string')throw new Error('Risposta del provider non valida.');
 await db.usage.update(usage.id,{success:true,tokens:typeof data.tokens==='number'?Math.max(0,data.tokens):0});return data as {text:string;tokens:number};
 };
 return navigator.locks?navigator.locks.request('report-assistant-ai',{signal},execute):execute();
}
