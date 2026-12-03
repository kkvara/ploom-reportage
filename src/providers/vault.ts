import Dexie, {type Table} from 'dexie';
import type {ProviderId} from '../types';

export type SavedProvider={id:ProviderId;key:string;model:string;models:string[];origin:string};
type Entry=Omit<SavedProvider,'key'> & {iv:Uint8Array<ArrayBuffer>;cipher:ArrayBuffer};
const vault=new Dexie('ploom-local-providers') as Dexie & {
 entries:Table<Entry,ProviderId>;
 keys:Table<CryptoKey,string>;
};
vault.version(1).stores({entries:'id',keys:''});

async function deviceKey(){
 const existing=await vault.keys.get('device');
 if(existing)return existing;
 const created=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 return vault.transaction('rw',vault.keys,async()=>{
  const current=await vault.keys.get('device');
  if(current)return current;
  await vault.keys.add(created,'device');
  return created;
 });
}
export async function saveProvider({key,...record}:SavedProvider){
 const secret=await deviceKey();
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},secret,new TextEncoder().encode(key));
 await vault.entries.put({...record,iv,cipher});
}
export async function readProviders():Promise<SavedProvider[]>{
 const entries=await vault.entries.toArray();
 if(!entries.length)return [];
 const secret=await vault.keys.get('device');
 if(!secret)throw new Error('Chiave locale di cifratura non disponibile.');
 return Promise.all(entries.map(async({cipher,iv,...entry})=>{
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},secret,cipher);
  return {...entry,key:new TextDecoder().decode(plain)};
 }));
}
export const forgetProvider=(id:ProviderId)=>vault.entries.delete(id);
export const saveModel=(id:ProviderId,model:string)=>vault.entries.update(id,{model});
