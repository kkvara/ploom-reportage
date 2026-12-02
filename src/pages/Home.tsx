import {Plus,FileText,Clock3,FolderOpen,ShieldCheck} from 'lucide-react';
import {prettyDate} from '../components/ui';
import {AIRTABLE_FORM_URL} from '../integrations/airtable';
import type {Report,Settings} from '../types';
export function Home({reports,settings,onNew,onOpen,onArchive}:{reports:Report[];settings:Settings;onNew:()=>void;onOpen:(r:Report)=>void;onArchive:()=>void}){
 const drafts=reports.filter(r=>r.status==='Bozza'||r.status==='In compilazione');
 return <div className="home"><div className="home-title"><img src={`${import.meta.env.BASE_URL}ploom-logo.png`} alt="Ploom"/><h1>Ploom Reportage</h1></div>
 <section className="home-start"><div><h2>Nuovo report</h2><p>Appunti liberi o domande guidate.</p></div><div className="button-row"><button className="button primary" onClick={onNew}><Plus size={19}/> Nuovo report</button>{drafts[0]&&<button className="button secondary" onClick={()=>onOpen(drafts[0])}>Riprendi ultima bozza</button>}</div></section>
 <div className="home-metrics"><div><Clock3 size={20}/><span><strong>{drafts.length}</strong> bozze da riprendere</span></div><div><FolderOpen size={20}/><span><strong>{reports.filter(r=>r.status==='Completato').length}</strong> report completati</span></div><div><ShieldCheck size={20}/><span>Salvati <strong>sul tuo dispositivo</strong></span></div></div>
 <section><div className="section-heading"><h2>{drafts.length?'Bozze e report recenti':'Report recenti'}</h2><button className="text-btn" onClick={onArchive}>Apri archivio</button></div>
 {reports.length?<div className="recent-list">{[...drafts,...reports.filter(r=>!drafts.includes(r))].slice(0,4).map(r=><button className="report-row" key={r.id} onClick={()=>onOpen(r)}><div className="document-icon"><FileText size={22}/></div><div className="row-title"><strong>{r.venue||'Report senza nome'}</strong><span>{prettyDate(r.date)} · {r.method==='guided'?'Domande guidate':'Appunti liberi'}</span></div><span className={'badge '+(r.status==='Completato'?'success':'')}>{r.status}</span></button>)}</div>:<div className="empty-inline"><div className="document-icon"><FolderOpen size={25}/></div><p>Nessun report salvato.</p></div>}</section>
 <section className="airtable-home"><div><div className="airtable-brand"><img src={`${import.meta.env.BASE_URL}providers/airtable.svg`} alt=""/><h2>Airtable</h2></div><p>Apri il modulo per consegnare i report di fine attività.</p></div><a className="button secondary" href={AIRTABLE_FORM_URL} target="_blank" rel="noreferrer">Apri modulo Airtable</a></section>
 <div className="home-footer"><span className="pill"><span className="status-dot"/>{settings.defaultMode==='manual'?'Modalità manuale predefinita':'Modalità automatica predefinita'}</span><p>Funzioni locali disponibili anche offline.</p></div></div>;
}
