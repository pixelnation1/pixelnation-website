import { type Session, when, slug } from "@/lib/workshops/catalog";
import { materials } from "@/lib/workshops/student";

function save(file: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
export function worksheet(s: Session) {
  const m = materials[s.id.slice(0, 4)];
  save(
    new Blob(
      [
        [
          "PixelNation Repair Academy",
          s.name,
          when(s),
          "",
          "Class goal",
          s.lesson,
          "",
          "Provided in class",
          s.kit,
          "",
          ...m.prompts.map(
            (p, i) =>
              i +
              1 +
              ". " +
              p +
              "\n\n____________________________________________________\n",
          ),
          "Practice after class",
          m.practice,
          "",
          "Questions for the instructor",
          "____________________________________________________",
          "PixelNation · 22 E. 5th Ave., Emporia, KS · (620) 779-7158",
        ].join("\r\n"),
      ],
      { type: "text/plain;charset=utf-8" },
    ),
    slug(s) + "-worksheet.txt",
  );
}
// Embed one browser-rendered JPEG on a landscape letter page. Names never enter PDF commands.
function pdf(jpeg: ArrayBuffer) {
  const bits: BlobPart[] = [];
  const positions = [0];
  let offset = 0;
  function put(x: string | ArrayBuffer) {
    bits.push(x);
    offset += typeof x === "string" ? x.length : x.byteLength;
  }
  function object(data: string) {
    positions.push(offset);
    put(positions.length - 1 + " 0 obj\n" + data + "\nendobj\n");
  }
  put("%PDF-1.4\n");
  object("<< /Type /Catalog /Pages 2 0 R >>");
  object("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 792 612] /Resources << /XObject << /Im 5 0 R >> >> /Contents 4 0 R >>",
  );
  const draw = "q 792 0 0 612 0 0 cm /Im Do Q";
  object("<< /Length " + draw.length + " >>\nstream\n" + draw + "\nendstream");
  positions.push(offset);
  put(
    "5 0 obj\n<< /Type /XObject /Subtype /Image /Width 2376 /Height 1836 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " +
      jpeg.byteLength +
      " >>\nstream\n",
  );
  put(jpeg);
  put("\nendstream\nendobj\n");
  const start = offset;
  put("xref\n0 6\n0000000000 65535 f \n");
  for (const n of positions.slice(1))
    put(String(n).padStart(10, "0") + " 00000 n \n");
  put("trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + start + "\n%%EOF\n");
  return new Blob(bits, { type: "application/pdf" });
}
export function certificate(s: Session, recipient: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 2376;
  canvas.height = 1836;
  const context = canvas.getContext("2d");
  if (!context) throw Error("Certificate rendering unavailable");
  const ctx = context;
  ctx.scale(3, 3);
  const navy = "#081e38",
    blue = "#007588",
    gold = "#f6bd38";
  const rect = (
    color: string,
    x: number,
    y: number,
    width: number,
    height: number,
  ) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  };
  function line(
    text: string,
    y: number,
    size: number,
    color = navy,
    font = "bold Arial",
    max = 650,
  ) {
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.font = font.replace(" ", " " + size + "px ");
    ctx.fillText(text, 396, y, max);
  }
  rect(navy, 0, 0, 792, 612);
  rect(gold, 22, 22, 748, 568);
  rect("#fffef9", 24, 24, 744, 564);
  for (const x of [44, 718])
    for (const y of [44, 538]) {
      rect(navy, x, y, 30, 30);
      rect(gold, x + 8, y + 8, 14, 14);
    }
  line("PIXELNATION    /    REPAIR ACADEMY", 85, 14, blue);
  line("Certificate of Completion", 158, 43, navy, "bold Georgia");
  rect(gold, 340, 181, 112, 4);
  line("PRESENTED TO", 232, 12, blue);
  const split = recipient.length > 46;
  const index = recipient.includes(" & ")
    ? recipient.indexOf(" & ") + 2
    : Math.ceil(recipient.length / 2);
  if (split) {
    line(recipient.slice(0, index), 269, 26);
    line(recipient.slice(index), 301, 26);
  } else line(recipient, 288, 35);
  line("for completing the community workshop", 345, 16, navy, "normal Arial");
  line(s.name, 390, 28);
  line(when(s), 434, 16, navy, "normal Arial");
  line(
    s.hours + " instructional hours  •  Emporia, Kansas",
    464,
    15,
    navy,
    "normal Arial",
  );
  rect(blue, 228, 499, 336, 1);
  line(
    "PIXELNATION LLC     /     WORKSHOP SERIES " + s.date.slice(0, 4),
    539,
    12,
    blue,
  );
  const raw = atob(canvas.toDataURL("image/jpeg", 0.96).split(",")[1]);
  save(
    pdf(Uint8Array.from(raw, (c) => c.charCodeAt(0)).buffer),
    slug(s) + "-certificate.pdf",
  );
}
