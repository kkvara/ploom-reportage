import {sections,titles,type Report,type Question,type Answer,type Section} from '../types';
import {visibleQuestions,isAnswered,isUnknown} from '../engines/questionnaire';
import {Segmented} from './ui';
export function Questionnaire({report,onChange,section,setSection}:{report:Report;onChange:(answers:Record<string,Answer>)=>void;section:Section;setSection:(s:Section)=>void}){
 const visible=visibleQuestions(report.questionnaire,report.answers);const completed=visible.filter(q=>isAnswered(report.answers[q.id])).length;
 const set=(id:string,v:Answer)=>{const a={...report.answers};if(v===''||Array.isArray(v)&&!v.length)delete a[id];else a[id]=v;onChange(a);};
 const render=(q:Question)=>{
  const v=report.answers[q.id];const unknown=isUnknown(v);
  const common={id:'q-'+q.id,'aria-label':q.label};
  if(q.type==='single')return <select {...common} value={typeof v==='string'?v:''} onChange={e=>set(q.id,e.target.value)}><option value="">Seleziona, se rilevato</option>{q.options.map(o=><option key={o}>{o}</option>)}</select>;
  if(q.type==='boolean')return <select {...common} value={v===undefined?'':String(v)} onChange={e=>set(q.id,e.target.value===''?'':e.target.value==='true'?true:e.target.value==='false'?false:e.target.value)}><option value="">Seleziona</option><option value="true">Sì</option><option value="false">No</option><option>Non rilevato</option><option>Non applicabile</option></select>;
  if(q.type==='multi')return <div className="choices">{q.options.map(o=><label key={o} className={'choice '+(Array.isArray(v)&&v.includes(o)?'checked':'')}><input type="checkbox" checked={Array.isArray(v)&&v.includes(o)} onChange={e=>{const current=Array.isArray(v)?v:[];set(q.id,e.target.checked?(isUnknown(o)?[o]:[...current.filter(x=>!isUnknown(x)),o]):current.filter(x=>x!==o));}}/>{o}</label>)}</div>;
  if(q.type==='range'){const values=typeof v==='string'&&!unknown?v.split(' – '):['',''];return <div className="two-fields"><label>Dalle<input type="time" aria-label={q.label+' dalle'} value={values[0]??''} onChange={e=>set(q.id,e.target.value+' – '+(values[1]??''))}/></label><label>Alle<input type="time" aria-label={q.label+' alle'} value={values[1]??''} onChange={e=>set(q.id,(values[0]??'')+' – '+e.target.value)}/></label></div>;}
  if(q.type==='long')return <textarea {...common} rows={3} value={typeof v==='string'&&!unknown?v:''} placeholder="Scrivi solo quello che hai osservato…" onChange={e=>set(q.id,e.target.value)} maxLength={10000}/>;
  return <input {...common} type={q.type==='time'?'time':q.type==='number'||q.type==='scale'?'number':'text'} min={q.type==='scale'?1:0} max={q.type==='scale'?5:undefined} step={q.type==='time'?60:1} value={!unknown&&typeof v!=='boolean'&&!Array.isArray(v)?(q.type==='time'?String(v??'').slice(0,5):v??''):''} maxLength={10000} onChange={e=>set(q.id,e.target.value===''?'':q.type==='number'||q.type==='scale'?Math.max(q.type==='scale'?1:0,Math.min(q.type==='scale'?5:Number.MAX_SAFE_INTEGER,Number(e.target.value))):e.target.value)}/>;
 };
 return <><Segmented label="Categoria del questionario" value={section} onChange={setSection} options={sections.map(s=>({value:s,label:s==='format'?'Format':titles[s]}))}/><div className="progress-label"><span>{completed} di {visible.length} risposte</span><span>Tutte facoltative</span></div><progress value={completed} max={visible.length}/>
 {visible.filter(q=>q.section===section).map(q=><div className="question" key={q.id}><label htmlFor={'q-'+q.id}>{q.label}</label>{render(q)}
 {!['single','multi','boolean'].includes(q.type)&&<div className="field-options"><button type="button" className={report.answers[q.id]==='Non rilevato'?'active-link':'text-btn'} onClick={()=>set(q.id,report.answers[q.id]==='Non rilevato'?'':'Non rilevato')}>Non rilevato</button><button type="button" className={report.answers[q.id]==='Non applicabile'?'active-link':'text-btn'} onClick={()=>set(q.id,report.answers[q.id]==='Non applicabile'?'':'Non applicabile')}>Non applicabile</button></div>}
 {(report.answers[q.id]==='Altro'||Array.isArray(report.answers[q.id])&&(report.answers[q.id] as string[]).includes('Altro'))&&<input aria-label={q.label+' altro'} placeholder="Risposta libera" value={String(report.answers[q.id+'__other']??'')} onChange={e=>set(q.id+'__other',e.target.value)}/>}
 {q.id==='referenze'&&report.questionnaireVersion!=='2.0.0'&&Array.isArray(report.answers[q.id])&&(report.answers[q.id] as string[]).filter(x=>!isUnknown(x)).map(ref=><label className="reference-feedback" key={ref}>Feedback su {ref}<textarea rows={2} placeholder="Riporta il commento, positivo o negativo, senza dedurre preferenze." value={String(report.answers['ref_'+ref]??'')} onChange={e=>set('ref_'+ref,e.target.value)} maxLength={10000}/></label>)}
 {q.id==='referenze'&&report.questionnaireVersion==='2.0.0'&&Array.isArray(report.answers[q.id])&&(report.answers[q.id] as string[]).filter(ref=>!isUnknown(ref)).map(ref=>{
   const id='ref_'+ref;
   const name=ref==='Altro'?String(report.answers.referenze__other||'altra referenza'):ref;
   const label='Feedback su '+name;
   return <fieldset key={id}><legend>{label}</legend>{render({...q,id,label,type:'multi',options:['Molto apprezzata','Abbastanza apprezzata','Poco apprezzata','Non apprezzata','Pareri contrastanti','Gusto delicato','Gusto intenso','Gusto troppo dolce','Confezione apprezzata','Confezione poco pratica','Altro']})}
   {Array.isArray(report.answers[id])&&(report.answers[id] as string[]).includes('Altro')&&<input aria-label={label+' altro'} placeholder="Risposta libera" maxLength={10000} value={String(report.answers[id+'__other']??'')} onChange={e=>set(id+'__other',e.target.value)}/>}</fieldset>;
 })}
 </div>)}</>;
}
