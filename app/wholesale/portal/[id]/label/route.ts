import { readJob } from "../read";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { notFound } from "next/navigation";
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const job = await readJob((await params).id);
  if (job.stage !== "Submitted") notFound();
  const { data } = await createSupabaseAdminClient()
    .from("wholesale_labels")
    .select("pdf")
    .eq("job_id", job.id)
    .maybeSingle();
  if (!data) notFound();
  return new Response(new Uint8Array(Buffer.from(data.pdf, "base64")), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="PixelNation-label.pdf"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
    },
  });
}
