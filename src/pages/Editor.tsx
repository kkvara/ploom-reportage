import {fetchSmart} from '../engines/smart-client';
import {extractNoteEvidence} from '../engines/note-evidence';
import {openings,styleAlternatives,styleChange,type StyleChoice} from '../engines/style-memory';
import {PassageSources} from '../components/PassageSources';
import {ReportCounters} from '../components/ReportCounters';
import {useEffect,useRef,useState} from 'react';
import {WandSparkles,Copy,Download,FileUp,History,Check,ChevronDown,MessageSquare,SlidersHorizontal,NotebookPen,ShieldCheck} from 'lucide-react';
import {ENGINE_VERSION,sections,titles,emptyText,type Report,type Settings,type Section,type Correction,type SectionText} from '../types';
import {withRevision} from '../database';
import {generateLocal,suggestions} from '../engines/local-writer';
import {buildPrompt} from '../engines/prompt-builder';
import {parseReport,reportText,download,exportPDF,filename} from '../engines/import-export';
import {generateAI,session} from '../providers/client';
import {providers} from '../providers/catalog';
import {ShortReportHelp} from '../components/ShortReportHelp';
import {helpQuestions} from '../engines/note-plan';
import type {Question} from '../types';
import {Questionnaire} from '../components/Questionnaire';
import {AirtableExport} from '../components/AirtableExport';
import {Segmented,Modal,Busy,copyText} from '../components/ui';
const smartEndpoint:string|undefined=import.meta.env.VITE_SMART_ENDPOINT;
type Engine=NonNullable<Report['outputEngines']>[Section];
function allEngines(engine:Engine){return {attivita:engine,prodotto:engine,format:engine};}
type Props={saveRevision:(report:Report,entry:Correction,remember?:StyleChoice)=>Promise<void>;report:Report;settings:Settings;reports:Report[];update:(r:Report)=>void;notify:(m:string,error?:boolean)=>void;goProviders:()=>void;saving:string};
export function Editor({report:r,settings:s,reports,update,notify,goProviders,saving,saveRevision}:Props){
 const [section,setSection]=useState<Section>('attivita'),[action,setAction]=useState<Settings['defaultAction']|'smart'>(s.defaultAction),[prompt,setPrompt]=useState<string|null>(null),[importOpen,setImportOpen]=useState(false),[raw,setRaw]=useState(''),[manualImport,setManualImport]=useState<SectionText|null>(null),[history,setHistory]=useState(false),[busy,setBusy]=useState(false),[examples,setExamples]=useState<string[]>([]),[examplesOpen,setExamplesOpen]=useState(false);
 const [sourceSection,setSourceSection]=useState<Section|null>(null);
 const [help,setHelp]=useState<Question[]>([]);
 const [correction,setCorrection]=useState<Section|null>(null),[reason,setReason]=useState(''),[corrected,setCorrected]=useState('');
 const abort=useRef<AbortController|null>(null);const activeRequest=useRef(false);const currentReport=useRef(r);currentReport.current=r;
 useEffect(()=>()=>{abort.current?.abort();},[]);
 const patch=(p:Partial<Report>)=>update({...r,...p});const hasOutput=Object.values(r.output).some(Boolean);const hints=suggestions(r);
 const copied=async(text:string)=>{try{await copyText(text);notify('Testo copiato.');}catch(e){notify((e as Error).message,true);}};
 const openPrompt=(revision?:{section:Section;action:string})=>setPrompt(buildPrompt(r,s,reports.filter(x=>examples.includes(x.id)),revision,'attachment'));
 const generate=async()=>{
  if(activeRequest.current)return;
  if(r.mode==='manual'&&action==='prompt'){openPrompt();return;}
  if(hasOutput&&!confirm('Generare una nuova versione? Il testo attuale resterà nella cronologia.'))return;
  if(r.mode==='manual'){
   const smart=action==='smart'&&r.method==='notes'&&!!smartEndpoint;
   let timer:ReturnType<typeof setTimeout>|undefined;
   let timedOut=false;
   try{
    let pack=s.languagePack;
    if(smart&&smartEndpoint){
     if(!navigator.onLine)throw new Error('Connessione assente. Seleziona il motore locale per continuare.');
     const fragments=extractNoteEvidence(r.notes,r.questionnaire).filter(e=>e.source.length<=241&&!e.question&&!e.rendering).map(({section,source})=>({section,source}));
     if(!fragments.length)throw new Error('Nessun frammento da inviare a Smart. Usa il motore locale.');
     if(fragments.length>500)throw new Error('Troppi frammenti per questa prova Smart. Puoi usare il motore locale.');
     if(!confirm(`Inviare ${fragments.length} frammenti degli appunti a ${new URL(smartEndpoint).origin} per applicare le regole Smart?`))return;
     const controller=new AbortController();abort.current=controller;activeRequest.current=true;setBusy(true);
     timer=setTimeout(()=>{timedOut=true;controller.abort();},8000);
     pack=await fetchSmart(smartEndpoint,{fragments},controller.signal);
     if(controller.signal.aborted)return;
     if(currentReport.current!==r){notify('La bozza è cambiata durante la richiesta Smart. Le modifiche sono state conservate.');return;}
    }
    const source={...r,variant:r.variant+1};
    const result=generateLocal(source,{...s,languagePack:pack});
    setHelp(source.method==='notes'?helpQuestions(source,result.text,s.length):[]);
    update({...withRevision(source,'Prima della generazione '+(smart?'Smart':'locale')),output:result.text,smartPack:smart?pack:undefined,model:undefined,outputEngines:allEngines(smart?'Smart':pack&&r.method==='notes'?'pacchetto':'locale'),warnings:result.warnings,status:'Da revisionare',engineVersion:ENGINE_VERSION,skillVersion:s.skills.find(x=>x.id===r.skillId)?.version??r.skillVersion});
    if(smart){
     // Compare against the same variant and the user's installed pack.
     const local=generateLocal(source,s).text;
     const changed=sections.filter(key=>result.text[key]!==local[key]).map(key=>titles[key]);
     notify(changed.length?'Smart ha modificato la formulazione in '+changed.join(', ')+'. Verifica le fonti.':'Smart ha prodotto lo stesso testo del motore locale.');
    }else notify('Report generato. Rileggilo prima di completarlo.');
   }catch(e){if(!abort.current?.signal.aborted||timedOut)notify(timedOut?'Smart non ha risposto in tempo. Puoi usare il motore locale.':(e as Error).message,true);}
   finally{clearTimeout(timer);if(smart){activeRequest.current=false;setBusy(false);abort.current=null;}}
   return;
  }
  const provider=r.provider??s.defaultProvider;if(!session(provider)){goProviders();return;}
  if(!confirm(`Inviare questi appunti e gli eventuali riferimenti selezionati a ${providers[provider].name}? Si applicano le condizioni e gli eventuali costi del provider.`))return;
  activeRequest.current=true;setBusy(true);abort.current=new AbortController();
  try{
   const result=await generateAI(provider,s,buildPrompt(r,s,reports.filter(x=>examples.includes(x.id))),r.id,abort.current.signal);
   if(abort.current.signal.aborted)return;
   if(currentReport.current!==r){notify('La bozza è cambiata durante la richiesta AI. Le modifiche sono state conservate.');return;}
   const parsed=parseReport(result.text);const latest=currentReport.current;
   if(parsed.recognized){update({...withRevision(latest,'Prima della generazione AI'),output:parsed.text,outputEngines:allEngines('AI'),smartPack:undefined,rawImport:result.text,status:'Da revisionare',model:session(provider)?.model,provider,warnings:['Risposta AI: verifica fedeltà, attribuzioni e completezza prima di completare il report.']});notify('Risposta ricevuta e salvata.');}
   else{update({...latest,rawImport:result.text});setRaw(result.text);setManualImport(null);setImportOpen(true);notify('La risposta contiene domande o un formato diverso. Il testo originale è conservato.');}
  }catch(e){notify((e as Error).message,true);}finally{activeRequest.current=false;setBusy(false);abort.current=null;}
 };
 const applyImport=()=>{const parsed=manualImport?{text:manualImport,recognized:true}:parseReport(raw);if(!parsed.recognized){setManualImport(emptyText());notify('Assegna il testo alle sezioni: l’originale resta disponibile.');return;}if(!Object.values(parsed.text).some(x=>x.trim())){notify('Inserisci del testo in almeno una sezione.',true);return;}update({...withRevision(r,'Prima dell’importazione'),output:parsed.text,model:undefined,outputEngines:allEngines('importato'),smartPack:undefined,rawImport:raw,status:'Da revisionare',warnings:['Report importato: verifica il contenuto rispetto agli appunti.']});setImportOpen(false);notify('Report importato.');};
 const [remember,setRemember]=useState(false),[savingCorrection,setSavingCorrection]=useState(false);
 const alternatives=correction&&corrected===r.output[correction]?styleAlternatives(corrected):[];
 const suggestion=correction?styleChange(r.output[correction],corrected):undefined;
 const saveCorrection=async()=>{
  if(!correction||!corrected.trim()||savingCorrection)return;
  setSavingCorrection(true);
  try{
   const next={...withRevision(r,'Prima della correzione'),output:{...r.output,[correction]:corrected},status:'Da revisionare' as const};
   await saveRevision(next,{id:crypto.randomUUID(),date:new Date().toISOString(),reportId:r.id,section:correction,before:r.output[correction],after:corrected,reason,notes:r.notes,answers:r.answers,engineVersion:r.engineVersion},remember?suggestion:undefined);
   setCorrection(null);notify(remember&&suggestion?'Correzione e preferenza salvate.':'Correzione salvata.');
  }catch{notify('Impossibile salvare la correzione.',true);}
  finally{setSavingCorrection(false);}
 };
 return <><div className="editor-controls"><div><label className="control-label">Modalità di generazione</label><Segmented label="Modalità di generazione" value={r.mode} onChange={v=>patch({mode:v})} options={[{value:'manual',label:'Manuale'},{value:'auto',label:'Automatica'}]}/></div><div><label className="control-label">Metodo di compilazione</label><Segmented label="Metodo di compilazione" value={r.method} onChange={v=>{if(action==='smart')setAction('local');patch({method:v});}} options={[{value:'notes',label:'Appunti liberi'},{value:'guided',label:'Domande guidate'}]}/></div></div>
 {r.mode==='auto'&&<div className="provider-strip"><label>Provider<select value={r.provider??s.defaultProvider} onChange={e=>patch({provider:e.target.value as Report['provider']})}>{Object.entries(providers).map(([id,p])=><option key={id} value={id}>{p.name}</option>)}</select></label><span>{session(r.provider??s.defaultProvider)?.model||'Nessun modello selezionato'}</span><button className="button secondary" onClick={goProviders}>Collega la tua AI</button></div>}
 <div className="editor-heading"><div><div className="eyebrow">PLOOM · REPORTING</div><h1>{hasOutput?'Il tuo report':'Nuovo report'}</h1></div><span className={'save-indicator '+(saving.includes('Errore')?'danger':'')}><Check size={15}/>{saving}</span></div>
 <div className="editor-grid"><section className="input-panel"><div className="two-fields general-fields"><label>Nome del locale<input list="venues" placeholder="Es. Cantine Sociali" value={r.venue} onChange={e=>patch({venue:e.target.value})} maxLength={300}/><datalist id="venues">{[...new Set(reports.map(x=>x.venue).filter(Boolean))].map(v=><option key={v}>{v}</option>)}</datalist></label><label>Data dell’attività<input type="date" value={r.date} onChange={e=>{if(e.target.value)patch({date:e.target.value});}}/></label></div>
 <div className="input-intro"><NotebookPen size={19}/><span>{r.method==='notes'?'Scrivi come ti viene. Puoi usare la dettatura della tastiera.':'Rispondi a ciò che ricordi. Ogni domanda è facoltativa.'}</span></div>
 {r.method==='notes'?<div className="notes-fields">{sections.map((key,i)=><label className="note-field" key={key}><span><b>0{i+1}</b>{key==='format'?'Format':titles[key]}</span><textarea rows={key==='attivita'?6:5} value={r.notes[key]} maxLength={80000} onChange={e=>{setHelp([]);patch({notes:{...r.notes,[key]:e.target.value},status:hasOutput?'Da revisionare':'In compilazione'});}} placeholder={key==='attivita'?'Affluenza, andamento della serata, organizzazione e difficoltà…':key==='prodotto'?'Commenti realmente raccolti sul dispositivo e sulle referenze…':'Svolgimento, desk o tavoli, materiali, gadget e reazioni…'}/></label>)}</div>:<Questionnaire report={r} onChange={answers=>patch({answers,status:hasOutput?'Da revisionare':'In compilazione'})} section={section} setSection={setSection}/>}
 <div className="generation-footer">{r.mode==='manual'&&<label className="generate-select">Cosa vuoi ottenere?<select value={action} onChange={e=>{abort.current?.abort();setAction(e.target.value as typeof action);}}><option value="local">Report con il motore locale</option>{smartEndpoint&&r.method==='notes'&&<option value="smart">Smart sperimentale · regole online</option>}<option value="prompt">Prompt per un chatbot</option></select></label>}<button className="button primary generate" onClick={generate} disabled={busy}>{busy?<Busy/>:<WandSparkles size={19}/>}Genera</button>{busy&&<button className="text-btn" onClick={()=>abort.current?.abort()}>Annulla richiesta</button>}<span className="small muted">{r.mode==='manual'?(action==='smart'?'Smart · invio dei frammenti su conferma':'Elaborazione sul dispositivo · Nessun costo API'):'Richiesta al provider selezionato · Quote e costi del tuo account'}</span></div>
 <button className="text-btn" onClick={()=>setExamplesOpen(!examplesOpen)}><SlidersHorizontal size={15}/>Riferimenti di stile per AI ({examples.length})</button>{examplesOpen&&<div className="reference-selector"><p>Seleziona solo i report da includere nel prompt o nella richiesta AI. I fatti non verranno trattati come dati della nuova serata.</p>{reports.filter(x=>x.id!==r.id&&Object.values(x.output).some(Boolean)).map(x=><label key={x.id}><input type="checkbox" checked={examples.includes(x.id)} onChange={e=>setExamples(e.target.checked?[...examples,x.id]:examples.filter(id=>id!==x.id))}/>{x.venue||'Senza nome'} · {x.date}</label>)}{reports.filter(x=>x.id!==r.id&&Object.values(x.output).some(Boolean)).length===0&&<p>Nessun report disponibile.</p>}</div>}
 </section><section className="output-panel"><div className="section-heading"><h2>Il risultato</h2><span className="badge">{hasOutput?r.status:'Anteprima'}</span></div>
 {!hasOutput?<div className="output-empty"><div className="output-empty-icon"><FileUp size={30} strokeWidth={1.4}/></div><h3>Qui prendono forma<br/>i tuoi appunti.</h3><p>Compila anche una sola sezione e premi Genera. Potrai rivedere ogni parola.</p><div className="subtle-divider"/><button className="text-btn" onClick={()=>{setRaw(r.rawImport);setManualImport(null);setImportOpen(true);}}>Importa report dall’AI</button></div>:<>

 <p className="small muted">Skill {r.skillVersion} · {r.model?((r.provider?providers[r.provider].name+' · ':'')+r.model):'Motore '+r.engineVersion}</p>
 {sections.map(key=><div className="output-section" key={key}><div className="section-heading"><h3>{titles[key]}</h3>{r.output[key]&&r.outputEngines?.[key]&&<span className="small muted">{r.outputEngines[key]}</span>}<button className="icon-btn" aria-label={'Copia '+titles[key]} disabled={!r.output[key]} onClick={()=>copied(r.output[key])}><Copy size={17}/></button></div><textarea aria-label={'Report '+titles[key]} value={r.output[key]} rows={Math.min(18,Math.max(4,Math.ceil(r.output[key].length/75)))} placeholder="Nessun contenuto per questa sezione." maxLength={80000} onFocus={()=>{if(!r.revisions.length||r.revisions.at(-1)?.reason!=='Prima della modifica manuale')update(withRevision(r,'Prima della modifica manuale'));}} onChange={e=>patch({output:{...r.output,[key]:e.target.value},status:'Da revisionare'})}/>{r.output[key]&&<button className="text-btn" onClick={()=>setSourceSection(key)}>Fonti di {titles[key]}</button>}<details className="section-actions"><summary>Revisiona sezione <ChevronDown size={14}/></summary><div><button onClick={()=>{try{const next={...r,variant:r.variant+1};const result=generateLocal(next,s);if(confirm('Rigenerare questa sezione dagli appunti? La versione attuale sarà conservata.'))update({...withRevision(next,'Prima della rigenerazione di '+titles[key]),engineVersion:ENGINE_VERSION,output:{...r.output,[key]:result.text[key]},outputEngines:{...r.outputEngines,[key]:s.languagePack&&r.method==='notes'?'pacchetto':'locale'},warnings:result.warnings,status:'Da revisionare'});}catch(e){notify((e as Error).message,true);}}}>Rigenera localmente</button>{['Allunga','Accorcia','Riformula'].map(a=><button key={a} onClick={()=>openPrompt({section:key,action:a+' usando solo i fatti documentati. Se mancano dettagli, chiedi chiarimenti.'})}>{a} · prompt AI</button>)}<button onClick={()=>{setRemember(false);setCorrection(key);setCorrected(r.output[key]);setReason('');}}>Segnala una correzione</button></div></details></div>)}
 <div className="output-actions"><button className="button primary" onClick={()=>{patch({status:'Completato'});notify('Report contrassegnato come completato.');}}><Check size={17}/>Completa report</button><button className="button secondary" onClick={()=>copied(reportText(r))}><Copy size={17}/>Copia tutto</button><button className="button secondary" onClick={()=>setHistory(true)}><History size={17}/>Versioni ({r.revisions.length})</button></div><details className="exports"><summary><Download size={17}/> Esporta e importa</summary><div className="button-row">{['PDF','TXT','Markdown','JSON'].map(type=><button key={type} className="button secondary" onClick={async()=>{try{if(type==='PDF')await exportPDF(r);else download(filename(r)+(type==='Markdown'?'.md':'.'+type.toLowerCase()),type==='JSON'?JSON.stringify({format:'report-assistant',version:1,exportedAt:new Date().toISOString(),reports:[r]},null,2):reportText(r,type==='Markdown'),type==='JSON'?'application/json':'text/plain;charset=utf-8');}catch{notify('Esportazione non riuscita. Prova il formato TXT.',true);}}}>{type}</button>)}<button className="text-btn" onClick={()=>{setRaw(r.rawImport);setManualImport(null);setImportOpen(true);}}>Importa report dall’AI</button></div></details>
 {r.warnings.length>0&&<details className="review-notes"><summary>Note di revisione ({r.warnings.length})</summary>{r.warnings.map((w,i)=><p key={i}>{w}</p>)}</details>}</>}
 {r.mode==='manual'&&r.method==='notes'&&help.length>0&&<ShortReportHelp questions={help} initial={r.noteDetails??{}} close={()=>setHelp([])} apply={details=>{const source={...r,noteDetails:details};const result=generateLocal(source,s);update({...withRevision(source,'Prima dei dettagli aggiuntivi'),output:result.text,model:undefined,engineVersion:ENGINE_VERSION,outputEngines:allEngines(s.languagePack?'pacchetto':'locale'),smartPack:undefined,warnings:result.warnings,status:'Da revisionare'});setHelp([]);notify('Dettagli integrati nel report.');}}/>}
 {r.method==='guided'&&hints.length>0&&<div className="follow-up"><MessageSquare size={18}/><div><strong>Vuoi aggiungere un dettaglio?</strong>{hints.map(h=><p key={h.section}>{h.question}</p>)}<span className="small muted">Puoi procedere anche con le informazioni disponibili.</span></div></div>}
 <ReportCounters report={r} change={counters=>patch({counters})} notify={notify}/>
 {hasOutput&&<AirtableExport output={r.output} notify={notify}/>}
 <div className="privacy-note"><ShieldCheck size={15}/>Bozza e revisioni salvate sul dispositivo.</div></section></div>
 {sourceSection&&<PassageSources section={sourceSection} report={r} settings={s} close={()=>setSourceSection(null)}/>}
 {prompt!==null&&<Modal title="Prompt pronto per la tua AI" wide onClose={()=>setPrompt(null)}><p>Copia il testo, apri il chatbot e incollalo. Poi torna qui e importa la risposta.</p><strong>NON DIMENTICARE DI MANDARGLI LA SKILL!</strong><textarea className="prompt-area" aria-label="Prompt per AI" value={prompt} onChange={e=>setPrompt(e.target.value)}/><div className="button-row"><button className="button primary" onClick={()=>copied(prompt)}><Copy size={17}/>Copia prompt</button><button className="button secondary" onClick={()=>download('SKILL.md',(s.skills.find(skill=>skill.id===r.skillId)??s.skills[0]).markdown,'text/markdown;charset=utf-8')}><Download size={17}/>Scarica skill</button>{[['ChatGPT','https://chatgpt.com/','openai'],['Gemini','https://gemini.google.com/','gemini'],['Claude','https://claude.ai/','anthropic'],['Perplexity','https://www.perplexity.ai/','perplexity']].map(([label,url,icon])=><a className="button secondary" key={label} href={url} target="_blank" rel="noreferrer"><img className="chatbot-icon" src={`${import.meta.env.BASE_URL}providers/${icon}.svg`} alt=""/>{label}</a>)}</div><button className="text-btn" onClick={()=>{setPrompt(null);setImportOpen(true);setRaw('');setManualImport(null);}}>Ho la risposta · Importa report</button></Modal>}
 {importOpen&&<Modal title="Importa report dall’AI" wide onClose={()=>setImportOpen(false)}><p>Incolla la risposta completa. I titoli saranno riconosciuti automaticamente; il testo originale verrà conservato.</p><textarea className="prompt-area" aria-label="Risposta originale AI" value={raw} maxLength={80000} onChange={e=>setRaw(e.target.value)}/>{manualImport&&<><p>I titoli non sono stati riconosciuti. Copia i passaggi nelle sezioni appropriate.</p>{sections.map(k=><label key={k}>{titles[k]}<textarea rows={4} value={manualImport[k]} onChange={e=>setManualImport({...manualImport,[k]:e.target.value})}/></label>)}</>}<div className="button-row"><button className="button primary" onClick={applyImport}>Importa e salva</button><button className="button secondary" onClick={()=>{patch({rawImport:raw});setImportOpen(false);notify('Risposta originale conservata nella bozza.');}}>Conserva risposta senza importare</button></div></Modal>}
 {history&&<Modal title="Cronologia delle versioni" onClose={()=>setHistory(false)}>{r.revisions.length===0?<p>Le versioni precedenti compariranno qui.</p>:[...r.revisions].reverse().map(v=><details key={v.id} className="revision"><summary>{new Date(v.date).toLocaleString('it-IT')} · {v.reason}</summary><pre>{reportText({output:v.text})||'Versione senza testo'}</pre><button className="button secondary" onClick={()=>{update({...withRevision(r,'Prima del ripristino'),output:v.text,outputEngines:undefined,smartPack:undefined,status:'Da revisionare'});setHistory(false);}}>Ripristina questa versione</button></details>)}</Modal>}
 {correction&&<Modal title={'Correggi · '+titles[correction]} wide onClose={()=>{if(!savingCorrection)setCorrection(null);}}><p>La correzione sarà conservata con gli appunti di origine. Non modifica automaticamente le regole del motore.</p><textarea className="prompt-area" disabled={savingCorrection} value={corrected} onChange={e=>{setRemember(false);setCorrected(e.target.value);}} aria-label="Testo corretto"/>{alternatives.map(({rule,text})=><button type="button" className="text-btn" key={rule.id+rule.choice} onClick={()=>{setRemember(false);setCorrected(text);}}>Prova «{openings[rule.id][rule.choice]}»</button>)}{suggestion&&<label className="checkbox-row"><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/>Ricorda «{openings[suggestion.id][suggestion.choice]}» per le prossime bozze locali</label>}<label>Motivazione facoltativa<textarea value={reason} onChange={e=>setReason(e.target.value)} rows={2}/></label><button className="button primary" disabled={savingCorrection} onClick={saveCorrection}>Salva correzione</button></Modal>}
 </>;
}
