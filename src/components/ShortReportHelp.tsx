import {useState} from 'react';
import {type Answer,type Question} from '../types';

export function ShortReportHelp({questions,initial,apply,close}:{questions:Question[];initial:Record<string,Answer>;apply:(details:Record<string,Answer>)=>void;close:()=>void}){
 const [details,setDetails]=useState({...initial});
 return <section className="settings-block" aria-label="Aiuto per completare il report">
  <h3>Report un po' corto, ti aiuto!</h3><p>Quali dettagli ricordi? Seleziona solo ciò che hai osservato.</p>
  {questions.map(q=>{
   const selected=Array.isArray(details[q.id])?details[q.id] as string[]:[];
   return <fieldset key={q.id}><legend>{q.label}</legend><div className="choices">{q.options.filter(x=>!['Non rilevato','Non applicabile'].includes(x)).map(option=><label key={option} className={'choice '+(selected.includes(option)?'checked':'')}>
    <input type="checkbox" checked={selected.includes(option)} onChange={e=>{
     const next={...details,[q.id]:e.target.checked?[...selected,option]:selected.filter(s=>s!==option)};
     if(option==='Altro'&&!e.target.checked)delete next[q.id+'__other'];
     setDetails(next);
    }}/>{option}</label>)}</div>
    {selected.includes('Altro')&&<input aria-label={q.label+' altro'} placeholder="Risposta libera" maxLength={10000} value={String(details[q.id+'__other']??'')} onChange={e=>setDetails({...details,[q.id+'__other']:e.target.value})}/>}
   </fieldset>;
  })}
  <div className="button-row"><button className="button primary" disabled={!questions.some(q=>Array.isArray(details[q.id])&&(details[q.id] as string[]).some(x=>x!=='Altro'||String(details[q.id+'__other']??'').trim()))} onClick={()=>apply(details)}>Integra nel report</button><button className="text-btn" onClick={close}>Mantieni questa versione</button></div>
 </section>;
}
