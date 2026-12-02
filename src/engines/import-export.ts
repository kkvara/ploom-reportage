import {emptyText,sections,titles,type Report,type SectionText} from '../types';
export function reportText(r:Pick<Report,'output'>,markdown=true){return sections.filter(s=>r.output[s].trim()).map(s=>`${markdown?'### ':''}${titles[s]}\n\n${r.output[s].trim()}`).join('\n\n');}
export function parseReport(raw:string):{text:SectionText;recognized:boolean}{
 const text=emptyText();let current:keyof SectionText|undefined;let headings=0;
 const content=raw.replace(/^```(?:json|markdown)?\s*\n?|\n?```$/g,'').trim();
 try{const json=JSON.parse(content);if(json&&typeof json==='object'&&sections.some(k=>typeof json[k]==='string'&&json[k].trim())){for(const k of sections)if(typeof json[k]==='string')text[k]=json[k];return {text,recognized:true};}}catch{/* Markdown o testo libero */}
 for(const line of content.split('\n')){const h=line.replace(/^\s*#{1,6}\s*/,'').replace(/\*\*/g,'').replace(/:\s*$/,'').trim().toLocaleLowerCase('it');
  const section=h==='attività'||h==='attivita'?'attivita':h==='prodotto'?'prodotto':h==='format'||h==='format e experience'?'format':undefined;
  if(section){current=section;headings++;continue;}if(current)text[current]+=(text[current]?'\n':'')+line;
 }
 for(const k of sections)text[k]=text[k].trim();return {text,recognized:headings>0&&Object.values(text).some(Boolean)};
}
export function download(name:string,data:string,type='text/plain;charset=utf-8'){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
export const filename=(r:Report)=>`${r.date}-${r.venue||'report'}`.replace(/[^\p{L}\p{N}._-]/gu,'-');
export async function exportPDF(r:Report){
 const {jsPDF}=await import('jspdf');const pdf=new jsPDF();let y=23;
 const normalize=(s:string)=>s.replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/…/g,'...');
 const line=(t:string,size=11,bold=false)=>{pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(size);for(const l of pdf.splitTextToSize(normalize(t),170)){if(y>277){pdf.addPage();y=23;}pdf.text(l,20,y);y+=size*.45+1.6;}};
 line(r.venue||'Report attività',20,true);line(r.date,10);y+=8;
 for(const section of sections){if(!r.output[section].trim())continue;if(y>255){pdf.addPage();y=23;}line(titles[section],14,true);y+=3;line(r.output[section]);y+=8;}
 const count=pdf.getNumberOfPages();for(let i=1;i<=count;i++){pdf.setPage(i);pdf.setFontSize(9);pdf.setTextColor(110);pdf.text(`${i} / ${count}`,190,289,{align:'right'});}
 pdf.save(filename(r)+'.pdf');
}
