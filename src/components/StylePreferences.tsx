import {useState} from 'react';
import {download} from '../engines/import-export';
import {openingIds,openings,styleMemorySchema,type StyleMemory,type Opening} from '../engines/style-memory';

type Props={memory:StyleMemory;save:(value:StyleMemory)=>void;notify:(message:string,error?:boolean)=>void};
export function StylePreferences({memory,save,notify}:Props){
 const [imported,setImported]=useState<StyleMemory|null>(null);
 const saved=openingIds.filter(id=>memory[id]);
 function remove(id:Opening){
  const next={...memory};delete next[id];save(next);
 }
 return <section className="settings-block"><h2>Memoria di stile</h2>
  <p>Quando correggi una formulazione riconosciuta, puoi ricordarla per le prossime bozze locali. Per esempio, puoi sostituire «Successivamente» con «In seguito» all’inizio di una frase.</p>
  {!saved.length&&<p>Nessuna preferenza memorizzata.</p>}
  {saved.map(id=>{
   const rule=memory[id]!;
   return <div key={id} className="button-row">
    <label>Formulazione preferita<select value={rule.choice} onChange={e=>save({...memory,[id]:{...rule,choice:e.target.value==='0'?0:1}})}>
     {openings[id].map((phrase,i)=><option key={phrase} value={i}>{phrase}</option>)}
    </select></label>
    <label className="checkbox-row"><input type="checkbox" checked={rule.enabled} onChange={e=>save({...memory,[id]:{...rule,enabled:e.target.checked}})}/>Attiva «{openings[id][rule.choice]}»</label>
    <button className="text-btn" onClick={()=>remove(id)}>Elimina «{openings[id][rule.choice]}»</button>
   </div>;
  })}
  <div className="button-row"><button className="button secondary" onClick={()=>download('preferenze-stile.json',JSON.stringify({format:'ploom-style-v1',memory},null,2),'application/json')}>Esporta preferenze</button>
  <label className="button secondary file-button">Importa preferenze<input type="file" accept=".json,application/json" onChange={async e=>{
   const file=e.target.files?.[0];e.target.value='';setImported(null);
   if(!file)return;
   try{
    if(file.size>10000)throw new Error();
    const data=JSON.parse(await file.text());
    if(data?.format!=='ploom-style-v1')throw new Error();
    setImported(styleMemorySchema.parse(data.memory));
   }catch{notify('File di preferenze non valido.',true);}
  }}/></label></div>
  {imported&&<div><p>Preferenze da integrare: {openingIds.filter(id=>imported[id]).map(id=>openings[id][imported[id]!.choice]).join(', ')||'nessuna'}. Le voci importate aggiornano le scelte corrispondenti.</p>
   <button className="button secondary" onClick={()=>{save({...memory,...imported});setImported(null);}}>Applica preferenze importate</button>
   <button className="text-btn" onClick={()=>setImported(null)}>Annulla</button></div>}
 </section>;
}
