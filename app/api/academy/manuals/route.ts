import { buyerId, purchase } from "@/lib/academy/manuals/orders";
import { settings, validCheckout } from "@/lib/academy/manuals/square";
import { findManual } from "@/lib/academy/manuals/catalog";
import { book } from "@/lib/academy/manuals/books";

const headers = {"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
const error = (message:string,status:number) => new Response(message,{status,headers});

async function handle(request:Request,start:boolean) {
  const config = settings();
  if (!config) return error("Checkout unavailable.",503);
  if (start && request.headers.get("origin") !== config.origin) return error("Use the store to start checkout.",403);
  const item = findManual(new URL(request.url).searchParams.get("sku") ?? "");
  if (!item) return error("Manual unavailable.",404);
  try {
    const user = await buyerId();
    if (!user) return error("Sign in again from the manual store.",401);
    const order = await purchase(user,item,start);
    if (start) {
      const location = order.status === "open" && order.url && validCheckout(order.url)
        ? order.url : config.origin + "/training/manuals?returning=" + item.sku;
      return new Response(null,{status:303,headers:{...headers,Location:location}});
    }
    if (order.status !== "paid") return error("Payment not verified. Return to the store to check your purchase.",403);
    return new Response(book(item),{headers:{...headers,"Content-Type":"text/html; charset=utf-8",
      "Content-Security-Policy":"sandbox; default-src 'none'; style-src 'unsafe-inline'",
      "Content-Disposition":'attachment; filename="PixelNation-'+item.sku+'.html"'}});
  } catch {
    return error("Unable to check your order. Return to the store before retrying or contact support@pixelnation.co.",503);
  }
}
export const POST = (request:Request) => handle(request,true);
export const GET = (request:Request) => handle(request,false);
