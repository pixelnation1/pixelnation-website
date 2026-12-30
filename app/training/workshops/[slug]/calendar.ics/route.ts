import { publicSlot } from "@/lib/workshops/server";
import { schedule, urlFor } from "@/lib/workshops/catalog";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params,
    s = await publicSlot(slug);
  if (!s) return new Response(null, { status: 404 });
  const { start, end } = schedule(s);
  return new Response(
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//PixelNation//Community Workshops//EN",
      "BEGIN:VEVENT",
      "UID:" + s.date + "-workshop@pixelnation.co",
      "DTSTAMP:20261230T000000Z",
      "DTSTART:" + start,
      "DTEND:" + end,
      "SUMMARY:PixelNation - " + s.name,
      "LOCATION:22 E 5th Ave\\, Emporia\\, KS 66801",
      ("URL:" + urlFor(s)).replace(/(.{70})/g, "$1\r\n "),
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n"),
    {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'attachment; filename="' + slug + '.ics"',
      },
    },
  );
}
