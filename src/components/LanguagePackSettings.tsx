import {useEffect,useRef,useState} from 'react';
import {fetchPack} from '../engines/smart-client';
import {packVersion,type LanguagePack} from '../engines/language-pack';

type Props={pack?:LanguagePack;save:(pack?:LanguagePack)=>void};
export function LanguagePackSettings({pack,save}:Props){
 const active=useRef<AbortController|null>(null);
 const latest=useRef(save);latest.current=save;
 const [loading,setLoading]=useState(false),[message,status]=useState('');
 useEffect(()=>()=>{active.current?.abort();active.current=null;},[]);
 async function install(){
  if(active.current)return;
  const controller=new AbortController();active.current=controller;
  const timer=setTimeout(()=>controller.abort(),8000);
  setLoading(true);status('');
  try{
   const next=await fetchPack(controller.signal);
   if(active.current===controller&&!controller.signal.aborted){latest.current(next);status('Pacchetto verificato.');}
  }catch{if(active.current===controller)status('Download non riuscito. Puoi continuare con le regole già disponibili.');}
  finally{clearTimeout(timer);if(active.current===controller){active.current=null;setLoading(false);}}
 }
 return <section className="settings-block"><h2>Pacchetto linguistico italiano</h2>
  <p>{pack?`${pack.version} · ${pack.rules.length} formulazioni disponibili offline.`:`Scarica ${packVersion} per ampliare le formulazioni degli appunti liberi. Gli appunti restano sul dispositivo.`}</p>
  <button className="button secondary" disabled={loading} onClick={install}>{loading?'Download…':pack?'Verifica e aggiorna':'Scarica pacchetto'}</button>
  {pack&&<button className="text-btn" disabled={loading} onClick={()=>{save(undefined);status('');}}>Rimuovi pacchetto</button>}
  {message&&<p role="status">{message}</p>}
 </section>;
}
