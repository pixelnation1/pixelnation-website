import { requireAcademyAdmin } from "@/lib/academy/auth";
import { findManual } from "@/lib/academy/manuals/catalog";
import { book } from "@/lib/academy/manuals/books";

const headers = {"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
export async function GET(request:Request) {
  const item = findManual(new URL(request.url).searchParams.get("sku") ?? "");
  if (!item || !await requireAcademyAdmin().catch(() => null)) return new Response("Not found",{status:404,headers});
  return new Response(book(item),{headers:{...headers,"Content-Type":"text/html; charset=utf-8",
    "Content-Security-Policy":"sandbox; default-src 'none'; style-src 'unsafe-inline'",
    "Content-Disposition":'attachment; filename="PixelNation-'+item.sku+'.html"'}});
}
