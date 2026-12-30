import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireMediaAdmin } from "./auth";
import { validateMediaItem, scheduleConflict, type Workspace } from "./model";
const fields="revision,items,buffer_snapshot,repair_snapshot,updated_at";
function fromRow(row: {revision:number;items:Workspace["items"];buffer_snapshot:Workspace["buffer"];repair_snapshot:Workspace["repair"];updated_at:string}):Workspace {
 return {revision:row.revision,items:row.items,buffer:row.buffer_snapshot,repair:row.repair_snapshot,updatedAt:row.updated_at};
}
export async function getMediaWorkspace(){
 await requireMediaAdmin();
 const {data,error}=await createSupabaseAdminClient().from("pn_media_workspace").select(fields).eq("id",1).single();
 if(error||!data)throw Error("Media workspace unavailable.");
 return fromRow(data);
}
export class MediaConflict extends Error{}
export async function saveMediaItem(input:unknown,revision:number) {
 const workspace=await getMediaWorkspace();
 if(workspace.revision!==revision)throw new MediaConflict("Workspace changed. Reload before saving.");
 const id=(input as {id?:unknown}|null)?.id;
 const old=workspace.items.find(x=>x.id===id);
 const item=validateMediaItem(input,old);
 if(scheduleConflict(item,workspace.items,workspace.buffer.posts??[])&&item.stage!=="blocked")throw new MediaConflict("Channel and time already occupied. Choose another slot or block this item.");
 const items=old?workspace.items.map(x=>x.id===item.id?item:x):[...workspace.items,item];
 if(items.length>1000)throw Error("Workspace limit reached. Archive completed months before adding more.");
 const {data,error}=await createSupabaseAdminClient().from("pn_media_workspace").update({items,revision:revision+1,updated_at:new Date().toISOString()}).eq("id",1).eq("revision",revision).select(fields).maybeSingle();
 if(error)throw Error("Unable to save media item.");
 if(!data)throw new MediaConflict("Workspace changed. Reload before saving.");
 return fromRow(data);
}
