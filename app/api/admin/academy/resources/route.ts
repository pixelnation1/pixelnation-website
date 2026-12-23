import { requireAcademyAdmin } from "@/lib/academy/auth";
import files from "./files.json";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const headers = {"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
  const key = new URL(request.url).searchParams.get("file") ?? "";
  if (!Object.hasOwn(files,key) || !await requireAcademyAdmin().catch(() => null)) {
    return new Response("Not found",{status:404,headers});
  }
  return new Response(files[key as keyof typeof files],{headers:{
    ...headers, "Content-Type":"application/octet-stream",
    "Content-Disposition":'attachment; filename="' + key + '"',
  }});
}
