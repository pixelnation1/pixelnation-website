import {iphones,galaxies} from "./phone-prices";
import {consoles,options} from "./repair-options";
export const devices = [
  ...consoles.map((model) => ({ model, brand: "", phone: undefined })),
  ...iphones.map((phone) => ({ model: "iPhone " + phone.model, brand: "Apple iPhone", phone })),
  ...galaxies.map((phone) => ({ model: "Galaxy " + phone.model, brand: "Samsung Galaxy", phone })),
];
export const repairs = devices.flatMap(({ model, brand, phone }) => {
  const category = brand ? "phone-repair" : "console-repair";
  return options(category, model, phone).map((item) => {
    const params = new URLSearchParams({ category, model, issue: item.id });
    if (brand) params.set("brand", brand);
    return { model, item, href: "/start-repair?" + params.toString() };
  });
});
const normalize=(s:string)=>s.toLowerCase().replaceAll("+"," plus ").replace(/[^a-z0-9]+/g," ").trim();
const names=devices.map(({model})=>({model,name:normalize(model)})).sort((a,b)=>b.name.length-a.name.length);
export function matchPrice(message:string){
 const s=normalize(message.slice(0,800)).replace(/\bi phone\b/g,"iphone").replace(/\biphone(?=\d)/g,"iphone ").replace(/(\d)(pro|plus|mini|ultra)\b/g,"$1 $2").replace(/\bpromax\b/g,"pro max").replace(/\bps ?([45])\b/g,"playstation $1").replace(/\bsamsung (?:galaxy )?/g,"galaxy ").replace(/\b(?:nintendo )?switch\b/g,"nintendo switch").replace(/^(s\d{2})\b/,"galaxy $1");
 if(!/\b(price|cost|quote|how much|fix|repair|screen|display|cracked|hdmi|battery|port|glass|oled|lcd|charging|broken|replace|replacement)\b/.test(s))return;
 const text=" "+s+" ";
 const match=names.find(x=>text.includes(" "+x.name+" "));
 if(!match)return;
 const rest=text.replace(" "+match.name+" "," ");
 if(names.some(x=>rest.includes(" "+x.name+" "))||/\b(ultra|mini|lite|pro|max|plus|fe|slim|edge|fold|flip|se|or|versus|vs)\b/.test(rest))return;
 const ids=/back glass|rear glass/.test(s)?["glass"]:/hdmi/.test(s)?["hdmi"]:/charging|charge port|usb|lightning port/.test(s)?["port"]:/battery/.test(s)?["battery","apple"]:/screen|display|crack|oled|lcd/.test(s)?["lcd","oled","screen"]:[];
 const rows=repairs.filter(r=>r.model===match.model&&ids.includes(r.item.id));
 if(!rows.length)return;
 return rows;
}
