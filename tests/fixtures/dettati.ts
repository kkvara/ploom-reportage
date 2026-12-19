// Synthetic editorial references drafted by the assistant, without a provider call.
export const dettati=[
 {section:'attivita',input:'Allora, all’inizio c’era poca gente, forse per la pioggia, poi verso le 22:30 il locale si è riempito ma pochi si fermavano.',
 reference:'All’inizio l’affluenza è stata contenuta, forse per la pioggia. Verso le 22:30 il locale si è riempito, ma pochi si fermavano.',
 facts:[/inizio.*(contenuta|poca gente)/i,/forse.*pioggia/i,/verso le 22:30.*riempito.*pochi.*ferma/i]},
 {section:'attivita',input:'La musica era troppo alta, quindi abbiamo dovuto ripetere le spiegazioni, poi ci siamo spostati all’esterno.',
 reference:'Il volume troppo alto della musica ha costretto il team a ripetere le spiegazioni. In seguito il team si è spostato all’esterno.',
 facts:[/troppo alt/i,/ripetere le spiegazioni/i,/spostat.*esterno/i]},
 {section:'prodotto',input:'Due persone hanno provato LYO Golden Pear. L’hanno trovata un po’ troppo dolce.',
 reference:'Le due persone che hanno provato LYO Golden Pear l’hanno giudicata un po’ troppo dolce.',
 facts:[/due persone.*provato LYO Golden Pear/i,/un po’ troppo dolce/i]},
 {section:'attivita',input:'Verso le 23 circa, in tre ci hanno chiesto il prezzo ma non hanno voluto provare il dispositivo.',
 reference:'Verso le 23 circa, tre persone hanno chiesto informazioni sul prezzo, ma hanno rifiutato la prova del dispositivo.',
 facts:[/verso le 23 circa.*tre.*prezzo/i,/rifiutato la prova|non hanno voluto provare/i]},
 {section:'prodotto',input:'In due ci hanno detto che il dispositivo costava troppo e che preferivano pensarci.',
 reference:'Due persone hanno riferito di trovare eccessivo il prezzo del dispositivo e di preferire prendersi del tempo per decidere.',
 facts:[/due.*(costava troppo|eccessivo|troppo alto).*prefer/i,/pensarci|tempo per decidere/i]},
 {section:'format',input:'In quattro ci hanno chiesto una foto di gruppo ma non hanno voluto la pochette.',
 reference:'Quattro persone hanno richiesto una foto di gruppo e hanno declinato l’offerta della pochette.',
 facts:[/quattro.*foto di gruppo/i,/declinato.*pochette|non hanno voluto la pochette/i]}
] as const;

// Vary pauses, interruptions, approximate times, agreement and hypothesis scope.
export function* mixedNotes(){
 for(const start of ['Allora, ','Ecco, ',''])
 for(const time of ['verso le 22:30','alle 23 circa','dopo le 00:15'])
 for(const weather of ['forse per la pioggia','probabilmente per il freddo'])
 for(const pause of [', poi ',' e poi '])
 for(const response of ['pochi si fermavano','molti si sono fermati al desk','alcuni si fermavano a parlare']){
  yield {input:start+'all’inizio poca gente, '+weather+pause+time+' il locale si è riempito ma '+response+'.',time,weather,response};
 }
}
