import {useEffect,useState} from 'react';
import {Download,Image as ImageIcon,Minus,Plus} from 'lucide-react';
import {Modal} from './ui';
import {countersSchema,type Counters,type Report} from '../types';

const gifts:Record<Exclude<Counters['format'],'Personalizzato'>,Counters['gadget'][]>={
 Sensation:['Body Mist','RollOn'],Custom:['Pochette'],Scan:['Ventilatore','Art tag']
};
type Quantity='trial'|'vendite'|'ice'|'gadgetCount';
function renderImage(r:Report,c:Counters,rows:[string,Quantity][]){
 const canvas=document.createElement('canvas');
 canvas.width=1000;canvas.height=720;
 const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas non disponibile');
 const dark=c.style==='Boreale';
 const bg=ctx.createLinearGradient(0,0,1000,720);
 bg.addColorStop(0,dark?'#211e36':'#f6f2ff');bg.addColorStop(1,dark?'#213f4a':'#d7f0eb');
 ctx.fillStyle=bg;ctx.fillRect(0,0,1000,720);
 const ink=dark?'#faf7ff':'#25263b';
 ctx.fillStyle=ink;ctx.font='bold 42px sans-serif';ctx.fillText('Ploom Reportage',48,71);
 ctx.font='25px sans-serif';ctx.fillText([r.venue,r.date].filter(Boolean).join(' · '),48,119,900);
 rows.forEach(([label,key],i)=>{
  const y=151+i*105;ctx.fillStyle=dark?'#323348':'#ffffff';ctx.fillRect(40,y,920,91);
  ctx.fillStyle=ink;ctx.textAlign='left';ctx.font='32px sans-serif';ctx.fillText(label,68,y+57,680);
  ctx.textAlign='right';ctx.fillStyle=dark?'#99edcf':'#266358';ctx.font='bold 40px sans-serif';ctx.fillText(String(c[key]),930,y+58);
 });
 const name='Contatori-'+(r.venue||'Ploom').replace(/[^\p{L}\p{N}-]+/gu,'-')+'-'+r.date+'.png';
 return {canvas,name};
}
export function ReportCounters({report,change,notify}:{report:Report;change:(c:Counters)=>void;notify:(m:string,error?:boolean)=>void}){
 const c=report.counters??countersSchema.parse({});
 const [photo,setPhoto]=useState<{url:string;file:File;shareable:boolean}|null>(null);
 useEffect(()=>()=>{if(photo)URL.revokeObjectURL(photo.url);},[photo]);
 const personal=c.format==='Personalizzato';
 const formatName=personal?(c.customFormat?.trim()||'Format'):c.format;
 const gadgetName=personal?(c.customGadget?.trim()||'Gadget'):c.gadget;
 const rows:[string,Quantity][]=[['Trial','trial'],['Vendite','vendite'],[formatName,'trial'],['Ice breaking','ice'],[gadgetName,'gadgetCount']];
 const set=(key:Quantity,value:number)=>change({...c,[key]:Math.min(999999,Math.max(0,Math.trunc(value)||0))});
 function openPhoto(){
  try{
   const {canvas,name}=renderImage(report,c,rows);
   canvas.toBlob(blob=>{
    if(!blob){notify('Impossibile creare la foto del contatore.',true);return;}
    const file=new File([blob],name,{type:'image/png'});
    setPhoto({file,url:URL.createObjectURL(file),shareable:!!navigator.share&&!!navigator.canShare?.({files:[file]})});
   },'image/png');
  }catch{notify('Impossibile creare la foto del contatore.',true);}
 }
 return <section className="counter-panel" aria-label="Contatori attività"><h3>Contatori attività</h3>
 <div className="counter-settings"><label>Format<select value={c.format} onChange={e=>{const format=e.target.value as Counters['format'];change({...c,format,gadget:format==='Personalizzato'?c.gadget:gifts[format][0]});}}>{[...Object.keys(gifts),'Personalizzato'].map(f=><option key={f}>{f}</option>)}</select></label>
 {c.format==='Personalizzato'?<><label>Nome del format<input maxLength={80} value={c.customFormat??''} onChange={e=>change({...c,customFormat:e.target.value})}/></label><label>Nome del gadget<input maxLength={80} value={c.customGadget??''} onChange={e=>change({...c,customGadget:e.target.value})}/></label></>:<label>Gadget<select value={c.gadget} disabled={gifts[c.format].length===1} onChange={e=>change({...c,gadget:e.target.value as Counters['gadget']})}>{gifts[c.format].map(g=><option key={g}>{g}</option>)}</select></label>}</div>
 <div className={'counter-list '+(c.style==='Chiaro'?'light':'')}>{rows.map(([label,key],i)=><div className="counter-row" key={i}>
 <strong>{label}</strong>{i===2?<output aria-label="Totale format">{c.trial}</output>:<div className="counter-step">
 <button aria-label={'Diminuisci '+label} disabled={!c[key]} onClick={()=>set(key,c[key]-1)}><Minus size={16}/></button>
 <input aria-label={'Numero '+label} type="number" inputMode="numeric" min="0" max="999999" value={c[key]} onFocus={e=>e.target.select()} onChange={e=>set(key,Number(e.target.value))}/>
 <button aria-label={'Aumenta '+label} disabled={c[key]>=999999} onClick={()=>set(key,c[key]+1)}><Plus size={16}/></button></div>}</div>)}</div>
 <label>Stile immagine<select value={c.style} onChange={e=>change({...c,style:e.target.value as Counters['style']})}><option>Boreale</option><option>Chiaro</option></select></label>
 <div className="button-row"><button className="button primary" onClick={openPhoto}><ImageIcon size={17}/>Salva foto del contatore</button>
 <button className="button secondary" onClick={()=>{try{const {canvas,name}=renderImage(report,c,rows);const link=document.createElement('a');link.download=name;link.href=canvas.toDataURL('image/png');document.body.append(link);link.click();link.remove();}catch{notify('Download non riuscito. Apri la foto del contatore.',true);}}}><Download size={17}/>Scarica contatori PNG</button></div>
 {photo&&<Modal title="Foto del contatore" onClose={()=>setPhoto(null)}>
 <img src={photo.url} alt="Riepilogo dei contatori attività" style={{width:'100%',height:'auto'}}/>
 <p>Per salvare la foto dal telefono, tieni premuta l’immagine e scegli l’opzione di salvataggio del browser.</p>
 {photo.shareable&&<button className="button primary" onClick={async()=>{try{await navigator.share({files:[photo.file]});}catch(error){if((error as Error).name!=='AbortError')notify('Condivisione non disponibile. Tieni premuta la foto per salvarla.',true);}}}>Condividi o salva foto</button>}
 </Modal>}
 <p className="small muted">Nel modulo Airtable, aggiungi il PNG scaricato al campo degli allegati.</p></section>;
}
