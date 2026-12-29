import { mailDocument } from "@/lib/repairforge";
import { readBoundedJson, crossSite } from "@/lib/contact-guard";

export async function POST(request: Request) {
  const headers = {
    "Cache-Control": "private, no-store",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
  };
  const deny = () => new Response(null, { status: 404, headers });
  try {
    if (
      crossSite(request) ||
      !request.headers.get("content-type")?.startsWith("application/json")
    )
      return deny();
    const { token, inline } = (await readBoundedJson(request, 512)) as {
      token: string;
      inline?: boolean;
    };
    if (typeof token !== "string" || !/^[a-f0-9]{48}$/.test(token))
      return deny();
    const bytes = await mailDocument(token).catch(() => undefined);
    if (bytes === undefined) return new Response(null, {status:503,headers});
    if (!bytes) return deny();
    return new Response(new Uint8Array(bytes), {
      headers: {
        ...headers,
        "Content-Type": "application/pdf",
        "Content-Disposition":
          (inline === true ? "inline" : "attachment") +
          '; filename="PixelNation-repair-form.pdf"',
      },
    });
  } catch {
    return deny();
  }
}
