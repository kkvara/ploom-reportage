import {useMemo} from 'react';
import {generateLocal} from '../engines/local-writer';
import {titles,type Report,type Settings,type Section} from '../types';
import {Modal} from './ui';

type Props={report:Report;settings:Settings;section:Section;close:()=>void};
export function PassageSources({report,settings,section,close}:Props){
 const result=useMemo(()=>{
  try{return generateLocal(report,report.outputEngines?.[section]==='Smart'?{...settings,languagePack:report.smartPack}:settings);}
  catch{return null;}
 },[report,settings,section]);
 const matches=result?.text[section]===report.output[section];
 return <Modal title={'Fonti · '+titles[section]} onClose={close}>
  {matches&&result?<><p>Apri un passaggio per confrontarlo con gli appunti o le risposte attuali.</p>
   {result.passages[section].map((passage,i)=><details className="revision" key={i}>
    <summary>{passage.text}</summary>
    {passage.sources.map((source,j)=><div key={j}><p>
     <strong>{source.kind==='note'?titles[source.section]:source.label}</strong><br/>{source.value}
    </p>{source.kind==='note'&&<details><summary>Vedi nel contesto</summary>
      <p className="source-context">{report.notes[source.section].slice(Math.max(0,source.start-100),source.start)}<mark>{source.value}</mark>{report.notes[source.section].slice(source.end,source.end+100)}</p>
     </details>}</div>)}
   </details>)}</>:<p>Il testo salvato differisce dalla generazione locale attuale. Per verificarlo, consulta i dati di questa bozza.</p>}
  {!matches&&(report.method==='notes'?Object.entries(report.notes).filter(([,v])=>v).map(([k,v])=><p key={k}><strong>{titles[k as Section]}</strong><br/>{v}</p>):
   <p>Le risposte sono consultabili nel questionario della bozza.</p>)}
 </Modal>;
}
