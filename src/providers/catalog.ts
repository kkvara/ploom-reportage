import type {ProviderId} from '../types';
export const providers:Record<ProviderId,{name:string;letter:string;description:string;keys:string;docs:string;privacy:string;billing:string}>={
 gemini:{name:'Google Gemini',letter:'G',description:'Modelli Google, con eventuali quote gratuite secondo progetto e modello.',keys:'https://aistudio.google.com/apikey',docs:'https://ai.google.dev/gemini-api/docs',privacy:'https://ai.google.dev/gemini-api/terms',billing:'https://ai.google.dev/gemini-api/docs/billing'},
 groq:{name:'Groq',letter:'g',description:'Modelli disponibili tramite l’infrastruttura Groq.',keys:'https://console.groq.com/keys',docs:'https://console.groq.com/docs',privacy:'https://groq.com/privacy-policy/',billing:'https://console.groq.com/settings/billing'},
 openai:{name:'OpenAI',letter:'O',description:'API personali. L’abbonamento ChatGPT non include automaticamente le API.',keys:'https://platform.openai.com/api-keys',docs:'https://developers.openai.com/api/docs',privacy:'https://openai.com/policies/privacy-policy/',billing:'https://platform.openai.com/settings/organization/billing/overview'},
 anthropic:{name:'Claude',letter:'C',description:'Modelli Anthropic con credenziali API personali.',keys:'https://platform.claude.com/',docs:'https://platform.claude.com/docs',privacy:'https://www.anthropic.com/legal/privacy',billing:'https://platform.claude.com/'}
};
export function reportModels(provider:ProviderId, ids:string[]){
 const specialized=/(?:^|[-/:])(embedding|embeddings|audio|tts|realtime|transcribe|whisper|moderation|image|imagen|veo|live|instruct|search-preview|deep-research|computer-use)(?:[-/:]|$)/i;
 return [...new Set(ids)].filter(id=>{
  if(!id||specialized.test(id))return false;
  if(provider==='openai')return /^(?:ft:)?(?:gpt-|chatgpt-|o[0-9])/.test(id);
  return true;
 }).sort((a,b)=>b.localeCompare(a,'en',{numeric:true}));
}
export const tutorialSteps=[
 {title:'La tua chiave personale',body:'Una chiave API permette a questa app di inviare richieste al tuo provider. È come una password: non condividerla. La modalità locale funziona anche senza.'},
 {title:'Accedi al provider',body:'Apri la pagina ufficiale e accedi o crea un account. L’account del chatbot e l’accesso API possono avere condizioni diverse.'},
 {title:'Controlla piano e costi',body:'Controlla fatturazione, modelli, limiti e trattamento dei dati nella console. Un modello disponibile non è necessariamente gratuito. Imposta limiti anche sul provider, se supportati.'},
 {title:'Crea e copia la chiave',body:'Nella sezione delle chiavi API crea una nuova chiave per Ploom Reportage. Copiala e torna qui. Non occorre fornire all’app la password del tuo account.'},
 {title:'Collega e verifica',body:'Incolla la chiave nel campo protetto e verifica la connessione. La verifica legge i modelli disponibili, senza generare un report. La chiave verificata resta salvata sul dispositivo anche dopo la chiusura.'},
 {title:'Seleziona un modello',body:'Scegli un modello dall’elenco restituito. I consumi qui mostrati riguardano soltanto questa app. Per revocare una chiave, eliminala dalla console del provider; Disconnetti la rimuove da questo dispositivo.'}
];
export function providerTutorial(id:ProviderId){
 const instructions:Record<ProviderId,{account:string;key:string;model:string}>={
  gemini:{account:'Apri Google AI Studio con il tuo account Google. Se richiesto, scegli o crea il progetto che userai per le API.',key:'Nella pagina API keys di AI Studio scegli Create API key, seleziona il progetto e copia la chiave appena creata.',model:'Seleziona un modello Gemini che supporti generateContent. Controlla nella console il piano e i limiti del progetto: non tutti i modelli sono gratuiti.'},
  groq:{account:'Apri Groq Console e accedi al tuo account. La console API è il punto di gestione delle chiavi e dei consumi.',key:'Apri API Keys, scegli Create API Key, assegna un nome riconoscibile e copia il valore della chiave.',model:'Scegli un modello testuale disponibile nel tuo account. Verifica nella console le quote del piano e gli eventuali limiti di velocità.'},
  openai:{account:'Accedi alla piattaforma API di OpenAI. Il tuo eventuale abbonamento ChatGPT non include automaticamente il credito API.',key:'Apri API keys nel progetto corretto, crea una nuova chiave e copiala quando viene mostrata. Controlla anche la fatturazione del progetto.',model:'Scegli un modello testuale del tuo progetto API. Puoi aggiornare il catalogo verificando di nuovo la connessione.'},
  anthropic:{account:'Accedi a Claude Platform. L’accesso API e l’abbonamento al chatbot Claude sono gestiti separatamente.',key:'Nella piattaforma apri la sezione delle chiavi API, crea una chiave per il workspace desiderato e copiala.',model:'Scegli un modello Claude disponibile nell’account. Per revocare la chiave, usa la console Anthropic; Disconnetti la rimuove soltanto da questa app.'}
 };
 const p=instructions[id];return tutorialSteps.map((step,i)=>i===1?{...step,body:p.account}:i===3?{...step,body:p.key}:i===5?{...step,body:p.model}:step);
}
