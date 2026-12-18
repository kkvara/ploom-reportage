import type {StyleChoice} from './engines/style-memory';
import {restoreProviders} from './providers/client';
import {useEffect,useRef,useState,Component,lazy,Suspense,type ReactNode} from 'react';
import {useLiveQuery} from 'dexie-react-hooks';
import {FileText,House,Plus,FolderOpen,Waypoints,Settings2,WifiOff,Check,X,Download} from 'lucide-react';
import {registerSW} from 'virtual:pwa-register';
import {db,getSettings,saveSettings,storeCorrection,newReport,upgradeDraft} from './database';
import {type Report,type Correction,type Settings as SettingsType} from './types';
import {Home} from './pages/Home';
const Editor=lazy(()=>import('./pages/Editor').then(m=>({default:m.Editor})));
const Archive=lazy(()=>import('./pages/Archive').then(m=>({default:m.Archive})));
const Providers=lazy(()=>import('./pages/Providers').then(m=>({default:m.Providers})));
const Settings=lazy(()=>import('./pages/Settings').then(m=>({default:m.Settings})));
type Page='home'|'new'|'archive'|'providers'|'settings';
const navigation=[{id:'home',label:'Home',icon:House},{id:'new',label:'Nuovo',icon:Plus},{id:'archive',label:'Archivio',icon:FolderOpen},{id:'providers',label:'Providers',icon:Waypoints},{id:'settings',label:'Impostazioni',icon:Settings2}] as const;
export class ErrorBoundary extends Component<{children:ReactNode},{error:boolean}>{state={error:false};static getDerivedStateFromError(){return {error:true};}render(){return this.state.error?<main className="fatal"><h1>Qualcosa non ha funzionato</h1><p>Ricarica l’app. I dati già salvati restano nel browser.</p><button className="button primary" onClick={()=>location.reload()}>Ricarica</button></main>:this.props.children;}}
export default function App(){
 const [settings,setSettings]=useState<SettingsType|null>(null),[page,setPage]=useState<Page>('home'),[current,setCurrent]=useState<Report|null>(null),[saving,setSaving]=useState('Modifiche salvate'),[toast,setToast]=useState<{message:string;error:boolean}|null>(null),[fatal,setFatal]=useState(''),[online,setOnline]=useState(navigator.onLine),[offlineReady,setOfflineReady]=useState(false),[updateReady,setUpdateReady]=useState(false);
 const latest=useRef<Report|null>(null),pending=useRef<Report|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),queue=useRef(Promise.resolve()),refreshApp=useRef<((reloadPage?:boolean)=>Promise<void>)|null>(null),savingSettings=useRef(Promise.resolve());
 const inFlight=useRef(0);
 const reports=useLiveQuery(()=>db.reports.orderBy('updatedAt').reverse().toArray(),[])??[];
 const notify=(message:string,error=false)=>setToast({message,error});
 const flush=()=>{if(timer.current){clearTimeout(timer.current);timer.current=null;}const value=pending.current;if(!value)return queue.current;pending.current=null;inFlight.current++;queue.current=queue.current.catch(()=>{}).then(async()=>{try{await db.reports.put(value);if(latest.current?.updatedAt===value.updatedAt)setSaving('Modifiche salvate');}catch{pending.current=latest.current;setSaving('Errore di salvataggio');notify('Salvataggio non riuscito. Mantieni aperta l’app ed esporta una copia del testo.',true);throw new Error('Salvataggio non riuscito');}finally{inFlight.current--;}});return queue.current;};
 const update=(r:Report)=>{const next={...r,updatedAt:new Date().toISOString()};latest.current=next;pending.current=next;setCurrent(next);setSaving('Salvataggio…');if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>{void flush().catch(()=>{});},250);};
 useEffect(()=>{Promise.all([getSettings(),restoreProviders().catch(()=>notify('Chiavi locali non disponibili. Verifica il provider in Providers.',true))]).then(([settings])=>setSettings(settings)).catch(()=>setFatal('Impossibile aprire l’archivio locale. Verifica che il browser consenta l’archiviazione dei dati. Non cancellare i dati se contengono report da recuperare.'));const onOnline=()=>setOnline(navigator.onLine);const onHide=()=>{if(document.visibilityState==='hidden')void flush().catch(()=>{});};const onUnload=(e:BeforeUnloadEvent)=>{if(pending.current||inFlight.current>0){void flush().catch(()=>{});e.preventDefault();}};
 window.addEventListener('online',onOnline);window.addEventListener('offline',onOnline);document.addEventListener('visibilitychange',onHide);window.addEventListener('beforeunload',onUnload);
 refreshApp.current=registerSW({immediate:true,onOfflineReady:()=>setOfflineReady(true),onNeedRefresh:()=>setUpdateReady(true),onRegisteredSW:()=>{if(navigator.serviceWorker.controller)setOfflineReady(true);},onRegisterError:()=>notify('Installazione offline non riuscita. Riprova con connessione attiva.',true)});
 return()=>{window.removeEventListener('online',onOnline);window.removeEventListener('offline',onOnline);document.removeEventListener('visibilitychange',onHide);window.removeEventListener('beforeunload',onUnload);};},[]);
 useEffect(()=>{if(!settings)return;const media=matchMedia('(prefers-color-scheme: dark)');const apply=()=>document.documentElement.dataset.theme=settings.theme==='system'?(media.matches?'dark':'light'):settings.theme;apply();media.addEventListener('change',apply);return()=>media.removeEventListener('change',apply);},[settings?.theme]);
 useEffect(()=>{if(!toast||toast.error)return;const t=setTimeout(()=>setToast(null),5500);return()=>clearTimeout(t);},[toast]);
 const persistSettings=(s:SettingsType)=>{setSettings(s);savingSettings.current=savingSettings.current.catch(()=>{}).then(()=>saveSettings(s)).catch(()=>notify('Impostazioni non salvate: controlla i valori inseriti.',true));};
 const saveCorrection=async(report:Report,correction:Correction,remember?:StyleChoice)=>{
  await flush();await savingSettings.current;
  const next={...report,updatedAt:new Date().toISOString()};
  const savedSettings=await storeCorrection(next,correction,remember);
  if(savedSettings)setSettings(savedSettings);
  if(latest.current?.id===next.id){latest.current=next;setCurrent(next);setSaving('Modifiche salvate');}
 };
 const navigate=async(p:Page)=>{try{await flush();if(p==='new'&&settings&&(!current||!await db.reports.get(current.id))){const draft=reports.find(r=>r.status==='Bozza'||r.status==='In compilazione');if(draft){const next=upgradeDraft(draft);latest.current=next;setCurrent(next);}else{const r=newReport(settings);await db.reports.add(r);latest.current=r;setCurrent(r);}}setPage(p);window.scrollTo({top:0});}catch{/* Error already visible */}};
 const create=async()=>{if(!settings)return;try{await flush();const r=newReport(settings);await db.reports.add(r);latest.current=r;setCurrent(r);setPage('new');window.scrollTo({top:0});}catch{notify('Impossibile creare una bozza. Verifica lo spazio disponibile.',true);}};
 const open=async(r:Report)=>{try{await flush();const next=upgradeDraft(r);latest.current=next;setCurrent(next);setPage('new');window.scrollTo({top:0});}catch{/* Preserve unsaved draft */}};
 if(fatal)return <main className="fatal"><h1>Archivio non disponibile</h1><p>{fatal}</p><button className="button primary" onClick={()=>location.reload()}>Riprova</button></main>;
 if(!settings)return <main className="loading"><FileText size={32}/><p>Apertura del tuo spazio…</p></main>;
 return <div className="app-shell"><aside className="sidebar"><a href="#home" className="brand" onClick={e=>{e.preventDefault();void navigate('home');}}><img className="brand-logo" src={`${import.meta.env.BASE_URL}ploom-logo.png`} alt="Ploom"/><span>Ploom<span className="brand-secondary">Reportage</span></span></a><span className="sidebar-caption">SPAZIO PERSONALE</span><nav aria-label="Navigazione principale">{navigation.map(n=><button key={n.id} aria-current={page===n.id?'page':undefined} className={page===n.id?'active':''} onClick={()=>void navigate(n.id)}><n.icon size={21}/><span>{n.id==='new'?'Nuovo report':n.label}</span></button>)}</nav><div className="sidebar-bottom"><div className="workspace-avatar">P</div><div><strong>Ploom Reportage</strong><span>Archivio personale</span></div></div></aside>
 <div className="main-shell"><header className="topbar"><div className="breadcrumb">Il mio spazio <span>/</span><strong>{navigation.find(x=>x.id===page)?.label}</strong></div><div className="topbar-right"><span className="connection">{online?<><span className="status-dot"/>{offlineReady?'Pronta offline':'Sul tuo dispositivo'}</>:<><WifiOff size={15}/>Offline</>}</span><button className="avatar" onClick={()=>void navigate('settings')} aria-label="Apri preferenze">P</button></div></header>
 {updateReady&&<div className="update-banner"><span>È disponibile una nuova versione.</span><button className="text-btn" onClick={async()=>{try{await flush();await savingSettings.current;await refreshApp.current?.(true);}catch{notify('Salva le modifiche prima di aggiornare.',true);}}}><Download size={15}/>Salva e aggiorna</button></div>}
 <main id="main" className={'main-content '+(page==='new'?'editor-content':'')}><Suspense fallback={<p className="muted">Apertura sezione…</p>}>
 {page==='home'&&<Home reports={reports} settings={settings} onNew={()=>void create()} onOpen={r=>void open(r)} onArchive={()=>void navigate('archive')}/>}
 {page==='new'&&current&&<Editor saveRevision={saveCorrection} key={current.id} report={current} settings={settings} reports={reports} update={update} saving={saving} notify={notify} goProviders={()=>void navigate('providers')}/>}
 {page==='archive'&&<Archive reports={reports} onOpen={r=>void open(r)} notify={notify}/>}
 {page==='providers'&&<Providers settings={settings} updateSettings={persistSettings} notify={notify}/>}
 {page==='settings'&&<Settings settings={settings} onSave={persistSettings} notify={notify}/>}
 </Suspense></main></div><nav className="bottom-nav" aria-label="Navigazione mobile">{navigation.map(n=><button key={n.id} aria-current={page===n.id?'page':undefined} className={page===n.id?'active':''} onClick={()=>void navigate(n.id)}><n.icon size={21}/><span>{n.label}</span></button>)}</nav>
 {toast&&<div className={'toast '+(toast.error?'error':'')} role={toast.error?'alert':'status'}>{toast.error?<X size={19}/>:<Check size={19}/>}<span>{toast.message}</span><button className="icon-btn" aria-label="Chiudi notifica" onClick={()=>setToast(null)}><X size={16}/></button></div>}
 </div>;
}
