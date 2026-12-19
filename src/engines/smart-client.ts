import {packSchema,packVersion,smartInput,type SmartInput} from './language-pack';

// Immutable asset compiled against this client. Update the digest when releasing a new pack.
const digest='1909826e799f9e1e35fba50a3d40dd79cc4033ff153bf40d470a3d8d281456f7';
export async function fetchPack(signal:AbortSignal){
 const response=await fetch(import.meta.env.BASE_URL+'lingua/'+packVersion+'.json',{signal,cache:'no-store',credentials:'omit',redirect:'error'});
 if(!response.ok)throw new Error('Pacchetto non disponibile.');
 const bytes=await response.arrayBuffer();
 const sum=await crypto.subtle.digest('SHA-256',bytes);
 const hex=Array.from(new Uint8Array(sum),n=>n.toString(16).padStart(2,'0')).join('');
 if(hex!==digest)throw new Error('Il pacchetto scaricato non corrisponde alla versione prevista.');
 return packSchema.parse(JSON.parse(new TextDecoder().decode(bytes)));
}

export async function fetchSmart(url:string,input:SmartInput,signal:AbortSignal){
 const payload=smartInput.parse(input);
 const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal});
 if(!response.ok)throw new Error('Smart non disponibile. Puoi generare la bozza con il motore locale.');
 return packSchema.parse(await response.json());
}
