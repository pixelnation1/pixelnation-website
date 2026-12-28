import {createSupabaseBrowserClient} from "@/lib/supabase/client";
import {fold,gameKey,type Card} from "@/lib/imports/hub";
export type Face=Pick<Card,"game"|"name"|"set"|"number"|"language"|"condition"|"finish">;
export type Offer={id:string;card:Face;handle:string;kind:"offer"|"want";listed:boolean;price:number|null};
export type Stock=Face&{qty:number;price:string;variation?:string};
type Deal={id:string;sender:string;recipient:string;leftcard:Face;rightcard:Face;phase:string;messages:{by:string;note:string}[];meeting:string|null;proposed:boolean;respond:boolean;updated:string};
export type Board={restricted:{handle:string;name:string}[];demand:{game:string;name:string;wanted:number}[];me:string;visible:boolean;admin:boolean;blocked:boolean;people:{handle:string;name:string;cards:Face[];completed:number}[];posts:Offer[];deals:Deal[];reports:{id:string;handle:string;reason:string;blocked:boolean}[];stock:Stock[];stockDate:string;totals:{members:number;wants:number;open:number}};
export function face(c:Face){
 const {game,name,set,number,language,condition,finish}=c;
 return {game,name,set,number,language,condition,finish};
}
export const describe=(c:Face)=>[c.name,c.set,c.number,c.language,c.finish,c.condition,c.game].filter(Boolean).join(" · ");
const num=(v:string)=>fold(v.split("/")[0]).replace(/^0+(?=\d)/,"");
const lang=(s:string)=>({en:"english",eng:"english",jp:"japanese",ja:"japanese",jpn:"japanese",fr:"french",de:"german",es:"spanish",it:"italian",pt:"portuguese","zh-tw":"traditional chinese"} as Record<string,string>)[fold(s)]||fold(s);
export function matches(w:Face,c:Face){
 return gameKey(w.game)===gameKey(c.game)&&fold(w.name)===fold(c.name)&&(!w.number||num(w.number)===num(c.number))&&(!w.language||lang(w.language)===lang(c.language))&&(["set","finish","condition"] as const).every(k=>!w[k]||fold(w[k])===fold(c[k]));
}
export async function rpc<T=Board>(action:string,payload:object={}){
 const {data,error}=await createSupabaseBrowserClient().rpc("pn_collector",{action,payload});
 if(error||!data)throw Error(error?.message==="Stale collection"?"Newer changes found. Reload before saving.":"Could not complete this action. Check your entry and refresh for changes.");
 return data as T;
}
