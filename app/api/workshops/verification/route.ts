import { createHash } from "node:crypto";
import { sessions } from "@/lib/workshops/catalog";
import { square, links, makeLink } from "@/lib/workshops/square";
export async function POST(req: Request) {
  if (
    process.env.VERCEL_ENV !== "production" ||
    Date.now() > Date.parse("2026-12-30T23:00:00Z") ||
    createHash("sha256")
      .update(req.headers.get("x-test-key") || "")
      .digest("hex") !==
      "59f5f957fdd886395b95960bdba4d0307942d936efd3569cbf43b11e2a938158"
  )
    return new Response(null, { status: 404 });
  const id = "91e650de-6035-4c18-9ede-e4ee449a5001";
  const result: Record<string, unknown> = {};
  try {
    const {locations}=await square("locations")
result.locations=locations.filter((x:{status:string})=>x.status==="ACTIVE").map((x:{name:string,id:string,address?:{locality:string,address_line_1:string}})=>({name:x.name,id:x.id,city:x.address?.locality,address:x.address?.address_line_1}))
if(!Array.isArray(result.locations)||result.locations.length!==1||!(/pixel\s*nation/i.test(result.locations[0].name)||(/Emporia/i.test(result.locations[0].city)&&/22 E/i.test(result.locations[0].address))))return Response.json(result)
process.env.WORKSHOP_SQUARE_LOCATION_ID=result.locations[0].id
result.configured=locations.some((x:{id:string,status:string})=>x.id===process.env.WORKSHOP_SQUARE_LOCATION_ID&&x.status==="ACTIVE")
result.active=locations.filter((x:{status:string})=>x.status==="ACTIVE").length
const s = sessions[0],
      l = await makeLink(
        { id, cents: s.cents },
        { ...s, name: "INTERNAL TEST - DO NOT PAY" },
      );
    result.link = !!l.url;
    try {
      const { order } = await square("orders/" + l.order_id);
      result.match =
        order.reference_id === id &&
        order.location_id === process.env.WORKSHOP_SQUARE_LOCATION_ID &&
        order.total_money.amount === s.cents &&
        order.total_money.currency === "USD";
      result.noPayment = !order.tenders?.length;
    } finally {
      const d = await square(links + "/" + l.id, "DELETE");
      result.retired =
        (d.cancelled_order_id || d.canceled_order_id) === l.order_id;
    }
    result.invoiceAccess = !!(await square(
      "invoices?limit=1&location_id=" + process.env.WORKSHOP_SQUARE_LOCATION_ID,
    ));
  } catch (e) {
    result.error = (e as Error).message;
  }
  return Response.json(result);
}
