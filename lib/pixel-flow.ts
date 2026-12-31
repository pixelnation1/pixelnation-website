export const categories=["repair","mail","appliance","print","academy","workshop","callback","wanted","status","question"] as const;
export type Category=typeof categories[number];
export function parseFlow(raw:string|null){
 const [category,flow,...extra]=(raw||"").split(":");
 if(!extra.length && categories.includes(category as Category)&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(flow))return {category:category as Category,flow};
}
export function routeCategory(path:string,via:string|null):Category|undefined{
 if(/^\/chat\/(callback|wanted|status|question)$/.test(path))return path.slice(6) as Category;
 if(via!=="pixel")return;
 const map:Record<string,Category>={"/start-repair":"repair","/contact":"repair","/mobile-software-repair/request":"repair","/3d-printing":"print","/appliance-repair/request":"appliance","/mail-in-repair":"mail","/training/workshops":"workshop","/training-courses":"academy","/3d-printing/track":"status"};
 return Object.hasOwn(map,path)?map[path]:undefined;
}
