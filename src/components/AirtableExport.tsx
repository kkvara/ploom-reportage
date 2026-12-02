import {useState} from 'react';
import {Copy} from 'lucide-react';
import {airtablePrefill,AIRTABLE_FORM_URL} from '../integrations/airtable';
import {sections,titles,type SectionText} from '../types';
import {copyText,Modal} from './ui';
export function AirtableExport({output,notify}:{output:SectionText;notify:(m:string,error?:boolean)=>void}){
 const [manual,setManual]=useState(false);const link=airtablePrefill(output);
 return <div className="airtable-export"><div className="airtable-brand"><img src={`${import.meta.env.BASE_URL}providers/airtable.svg`} alt=""/><strong>Consegna su Airtable</strong></div><p>Le tre sezioni sono pronte. Seleziona l’attività e completa gli altri campi nel modulo, poi verifica e invia.</p>{link.tooLong?<button className="button primary" onClick={()=>setManual(true)}>Apri trasferimento su Airtable</button>:<a className="button primary" href={link.url} target="_blank" rel="noreferrer">Apri Airtable precompilato</a>}<button className="text-btn small" onClick={()=>setManual(true)}>Copia le sezioni manualmente</button>
 {manual&&<Modal title="Trasferisci il report su Airtable" onClose={()=>setManual(false)}><p>{link.tooLong?'Questo report è troppo lungo per un collegamento affidabile. Copia le sezioni nei tre campi delle note.':'Se un campo non viene precompilato, copia il testo della sezione corrispondente.'}</p><a className="button primary" href={AIRTABLE_FORM_URL} target="_blank" rel="noreferrer">Apri modulo Airtable</a><div className="airtable-copy-list">{sections.map(section=><button className="button secondary" key={section} disabled={!output[section].trim()} onClick={async()=>{try{await copyText(output[section]);notify(titles[section]+' copiata.');}catch(e){notify((e as Error).message,true);}}}><Copy size={16}/>Copia {titles[section]}</button>)}</div></Modal>}</div>;
}
