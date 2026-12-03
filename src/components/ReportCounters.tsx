import {Download,Minus,Plus} from 'lucide-react';
import {countersSchema,type Counters,type Report} from '../types';

const gifts:Record<Counters['format'],Counters['gadget'][]>={
 Sensation:['Body Mist','RollOn'],Custom:['Pochette'],Scan:['Ventilatore','Art tag']
};
type Quantity='trial'|'vendite'|'ice'|'gadgetCount';
function exportImage(r:Report,c:Counters,rows:[string,Quantity][]){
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
  ctx.fillStyle=ink;ctx.textAlign='left';ctx.font='32px sans-serif';ctx.fillText(label,68,y+57);
  ctx.textAlign='right';ctx.fillStyle=dark?'#99edcf':'#266358';ctx.font='bold 40px sans-serif';ctx.fillText(String(c[key]),930,y+58);
 });
 const link=document.createElement('a');link.download='Contatori-'+(r.venue||'Ploom').replace(/[^\p{L}\p{N}-]+/gu,'-')+'-'+r.date+'.png';
 link.href=canvas.toDataURL('image/png');document.body.append(link);link.click();link.remove();
}
export function ReportCounters({report,change,notify}:{report:Report;change:(c:Counters)=>void;notify:(m:string,error?:boolean)=>void}){
 const c=report.counters??countersSchema.parse({});
 const rows:[string,Quantity][]=[['Trial','trial'],['Vendite','vendite'],[c.format,'trial'],['Ice breaking','ice'],[c.gadget,'gadgetCount']];
 const set=(key:Quantity,value:number)=>change({...c,[key]:Math.min(999999,Math.max(0,Math.trunc(value)||0))});
 return <section className="counter-panel" aria-label="Contatori attività"><h3>Contatori attività</h3>
 <div className="counter-settings"><label>Format<select value={c.format} onChange={e=>{const format=e.target.value as Counters['format'];change({...c,format,gadget:gifts[format][0]});}}>{Object.keys(gifts).map(f=><option key={f}>{f}</option>)}</select></label>
 <label>Gadget<select value={c.gadget} disabled={gifts[c.format].length===1} onChange={e=>change({...c,gadget:e.target.value as Counters['gadget']})}>{gifts[c.format].map(g=><option key={g}>{g}</option>)}</select></label></div>
 <div className={'counter-list '+(c.style==='Chiaro'?'light':'')}>{rows.map(([label,key],i)=><div className="counter-row" key={i}>
 <strong>{label}</strong>{i===2?<><small>Come i trial</small><output aria-label="Totale format">{c.trial}</output></>:<div className="counter-step">
 <button aria-label={'Diminuisci '+label} disabled={!c[key]} onClick={()=>set(key,c[key]-1)}><Minus size={16}/></button>
 <input aria-label={'Numero '+label} type="number" inputMode="numeric" min="0" max="999999" value={c[key]} onFocus={e=>e.target.select()} onChange={e=>set(key,Number(e.target.value))}/>
 <button aria-label={'Aumenta '+label} disabled={c[key]>=999999} onClick={()=>set(key,c[key]+1)}><Plus size={16}/></button></div>}</div>)}</div>
 <label>Stile immagine<select value={c.style} onChange={e=>change({...c,style:e.target.value as Counters['style']})}><option>Boreale</option><option>Chiaro</option></select></label>
 <button className="button secondary" onClick={()=>{try{exportImage(report,c,rows);}catch{notify('Download non riuscito. Riprova dal browser.',true);}}}><Download size={17}/>Scarica contatori PNG</button>
 <p className="small muted">Nel modulo Airtable, aggiungi il PNG scaricato al campo degli allegati.</p></section>;
}
