import type {Answer,Settings} from '../types';

// Each alternative describes the same observation. Match complete clauses so
// that qualifications, quantities and comparisons cannot silently disappear.
const observations:[RegExp,string[],string?][]=[
 [/^(?:locale|sala) (?:pien[oa]|affollat[oa])$/i,['Il locale ha registrato una presenza numerosa di persone.','L’affluenza è risultata elevata nel periodo osservato.','L’attività si è svolta in un locale molto frequentato.']],
 [/^(?:pochi) tavoli (?:da ingaggiare|liberi per parlare)$/i,['Le occasioni di avviare un dialogo ai tavoli sono risultate limitate.','Il team ha trovato pochi tavoli a cui proporre un primo contatto.']],
 [/^(?:stesse persone ai tavoli|nessun ricambio (?:ai|dei) tavoli)$/i,['Ai tavoli sono rimaste le stesse persone.','Durante il periodo osservato la composizione dei tavoli è rimasta invariata.']],
 [/^(?:alcuni|alcune persone) (?:conoscevano già|già conoscevano) ploom$/i,['Una parte delle persone incontrate conosceva già Ploom.','Tra gli interlocutori vi erano persone con una conoscenza precedente del marchio.']],
 [/^(?:alcuni|alcune persone) (?:usavano|utilizzavano) già ploom$/i,['Alcuni interlocutori utilizzavano già Ploom al momento dell’incontro.','Tra le persone incontrate erano presenti anche utilizzatori del dispositivo Ploom.']],
 [/^(?:molti|in tanti) (?:non conoscevano|non avevano mai sentito parlare di) ploom$/i,['Per molte persone il marchio Ploom era ancora sconosciuto.','Molti degli interlocutori non avevano una conoscenza precedente di Ploom.']],
 [/^(?:alcuni|alcune persone) si (?:sono avvicinati|sono avvicinate|avvicinavano) (?:da soli|spontaneamente) al desk$/i,['Alcune persone si sono avvicinate di propria iniziativa alla postazione.','Il desk ha ricevuto anche visite spontanee da parte di alcuni presenti.'],'In questi casi il primo passo verso il contatto è partito dalle persone presenti.'],
 [/^(?:difficile parlare|si faceva fatica a parlare) (?:per (?:la )?musica alta|per il volume della musica)$/i,['Il volume della musica ha reso difficile sostenere la conversazione.','Durante gli scambi, la musica alta ha ostacolato il dialogo.']],
 [/^(?:poco spazio) per appoggiare (?:i materiali|il materiale)$/i,['La disponibilità di superfici su cui sistemare il materiale era limitata.','La sistemazione dei materiali ha risentito dello spazio d’appoggio ridotto.']],
 [/^(?:postazione|desk) (?:ben visibile|molto in vista)$/i,['La posizione del desk lo rendeva ben visibile.','La postazione risultava facilmente individuabile nel locale.']],
 [/^(?:la )?polaroid (?:rompeva il ghiaccio|ha rotto il ghiaccio)$/i,['La foto Polaroid ha facilitato l’avvio della conversazione.','Lo scatto Polaroid ha offerto un’occasione per iniziare il dialogo.'],'La fotografia è intervenuta nella fase di primo contatto con le persone coinvolte.'],
 [/^(?:la )?pochette (?:più apprezzata|è piaciuta di più) (?:del|rispetto al) body mist$/i,['Nel confronto tra gli omaggi, le preferenze espresse si sono orientate maggiormente verso la pochette. Il Body Mist ha ricevuto un apprezzamento inferiore.','La pochette è risultata più apprezzata del Body Mist nei riscontri raccolti.']],
 [/^(?:domande|chieste informazioni) (?:sulla durata della batteria|sull.autonomia)$/i,['Le domande sul dispositivo hanno riguardato la durata della batteria.','L’autonomia è stata oggetto di richieste di chiarimento.']],
 [/^(?:domande|curiosità) (?:sulla app|sull.app)$/i,['L’applicazione associata al dispositivo è stata oggetto di domande.','Tra gli aspetti sui quali il pubblico ha chiesto informazioni è emersa l’applicazione.']],
 [/^(?:pioggia incessante|ha piovuto senza sosta)$/i,['La pioggia è proseguita senza interruzioni nel periodo descritto.','Le condizioni meteorologiche sono state caratterizzate da precipitazioni continue.']],
 [/^(?:foto rifiutata da alcuni|alcuni non (?:volevano|hanno voluto) (?:la foto|farsi fotografare))$/i,['Alcune persone hanno preferito rinunciare alla fotografia.','La proposta di scattare una foto è stata declinata da una parte degli interlocutori.']],
];
export function reportObservation(input:string,variant:number){
 for(const [pattern,alternatives,development] of observations){
  if(pattern.test(input))return {recognized:true,text:alternatives[variant%alternatives.length],development};
 }
}

export function describeSelection(id:string,value:Answer,length:Settings['length'],variant:number){
 if(length==='breve'||!Array.isArray(value)||!value.length||value.includes('Altro')||value.some(v=>v.startsWith('Non ')&&v!=='Non fumatori'))return '';
 const list=new Intl.ListFormat('it',{style:'long',type:'conjunction'}).format(value.map(x=>x.toLocaleLowerCase('it')));
 const phrases:Record<string,string[]>={
  caratteristiche:[`Nel parlare del dispositivo, gli interlocutori si sono soffermati su ${list}.`,`I riscontri raccolti sul dispositivo hanno toccato questi aspetti: ${list}.`],
  meteo:[`L’attività si è svolta in un contesto caratterizzato da ${list}.`,`Tra gli elementi che descrivono le condizioni sul posto figurano ${list}.`],
  pubblico:[`Le osservazioni sul pubblico hanno riguardato queste categorie: ${list}.`,`Per descrivere il pubblico incontrato, il team ha distinto le seguenti abitudini o condizioni di consumo: ${list}.`],
  materiali:[`Per lo svolgimento del format erano disponibili ${list}.`,`L’allestimento dell’esperienza comprendeva ${list}.`],
  luogo:[`Il team ha svolto il format ${list}.`,`L’esperienza si è svolta ${list}.`],
 };
 const choices=phrases[id];
 return choices?choices[variant%choices.length]:'';
}
