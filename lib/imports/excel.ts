import {unzipSync,zipSync,strToU8,strFromU8} from "fflate";
import {readCsv} from "./tcgplayer";
const ns="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
export function excel(bytes:Uint8Array){
 let remaining=16000000;
 const files=unzipSync(bytes,{filter:f=>{
 if(!["xl/worksheets/sheet1.xml","xl/sharedStrings.xml"].includes(f.name))return false;
 remaining-=f.originalSize;
 if(remaining<0)throw Error("Workbook too large.");
 return true;
 }});
 function xml(path:string){
 const s=strFromU8(files[path]);
 if(/<!DOCTYPE/i.test(s))throw Error("Unsupported XML");
 const doc=new DOMParser().parseFromString(s,"application/xml");
 if(doc.querySelector("parsererror"))throw Error("Invalid spreadsheet.");
 return doc;
 }
 const strings=files["xl/sharedStrings.xml"]?Array.from(xml("xl/sharedStrings.xml").querySelectorAll("si"),n=>n.textContent||""):[];
 if(!files["xl/worksheets/sheet1.xml"])throw Error("Use sheet1 or save as CSV.");
 const rows=Array.from(xml("xl/worksheets/sheet1.xml").querySelectorAll("sheetData row"),r=>{
 const row:string[]=[];
 for(const cell of r.querySelectorAll("c")){
 if(cell.querySelector("f"))throw Error("Paste formulas as values before importing.");
 const col=(cell.getAttribute("r")?.match(/^[A-Z]+/)?.[0]||"").split("").reduce((n,x)=>n*26+x.charCodeAt(0)-64,0);
 if(!col||col>64)throw Error("Use up to 64 columns.");
 const v=cell.querySelector("v")?.textContent||"";
 const t=cell.getAttribute("t");
 row[col-1]=t==="s"?strings[Number(v)]||"":t==="inlineStr"?cell.querySelector("is")?.textContent||"":v;
 }
 return row;
 }).filter(r=>r.some(Boolean));
 const width=rows[0]?.length||0;
 return rows.map(r=>Array.from({length:Math.max(width,r.length)},(_,i)=>'"'+(r[i]||"").replace(/"/g,'""')+'"').join(",")).join("\n");
}
export function workbook(csv:string){
 const {headers,rows}=readCsv(csv);
 const body=[headers,...rows].map((r,i)=>'<row r="'+(i+1)+'">'+r.map((v,j)=>'<c r="'+String.fromCharCode(65+j)+(i+1)+'" t="inlineStr"><is><t>'+v.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")+'</t></is></c>').join("")+'</row>').join("");
 const rel=(type:string,target:string)=>strToU8('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/'+type+'" Target="'+target+'"/></Relationships>');
 return zipSync({
 "[Content_Types].xml":strToU8('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'),
 "_rels/.rels":rel("officeDocument","xl/workbook.xml"),
 "xl/workbook.xml":strToU8('<workbook xmlns="'+ns+'" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Binder" sheetId="1" r:id="rId1"/></sheets></workbook>'),
 "xl/_rels/workbook.xml.rels":rel("worksheet","worksheets/sheet1.xml"),
 "xl/worksheets/sheet1.xml":strToU8('<worksheet xmlns="'+ns+'"><sheetData>'+body+'</sheetData></worksheet>')
 });
}
