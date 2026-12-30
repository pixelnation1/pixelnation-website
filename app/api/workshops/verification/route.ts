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
    if(req.headers.get("x-test-mode")==="mail"){
const m=await fetch("https://systemarc-assistant.vercel.app/api/pixelnation-contact",{method:"POST",redirect:"error",headers:{Authorization:"Bearer "+process.env.PIXELNATION_CONTACT_KEY,"Content-Type":"application/json"},body:JSON.stringify({academy:{stage:"confirmed",workshop:"confirmed",course:"Workshop | INTERNAL TEST ONLY - no registration or payment - Introduction to Soldering",dates:"TEST ONLY - Jan 14, 2027, 1 PM to 3 PM Central",reference:"PN-"+id.toUpperCase(),address:"support@pixelnation.co",due:"2027-01-14",balance:0}})})
return Response.json({mail:m.status,accepted:m.headers.get("x-pn-academy")})}
const {locations}=await square("locations")
result.configured=locations.some((x:{id:string,status:string})=>x.id===process.env.SQUARE_LOCATION_ID&&x.status==="ACTIVE")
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
        order.location_id === process.env.SQUARE_LOCATION_ID &&
        order.total_money.amount === s.cents &&
        order.total_money.currency === "USD";
      result.noPayment = !order.tenders?.length;
    } finally {
      const d = await square(links + "/" + l.id, "DELETE");
      result.retired =
        (d.cancelled_order_id || d.canceled_order_id) === l.order_id;
    }
    result.invoiceAccess = !!(await square(
      "invoices?limit=1&location_id=" + process.env.SQUARE_LOCATION_ID,
    ));
  } catch (e) {
    result.error = (e as Error).message;
  }
  return Response.json(result);
}
