import { redirect } from "next/navigation";
import { AuthError } from "@/lib/communities/auth";
import { requirePrintAdmin } from "@/lib/print-lab/auth";
import { growth } from "@/lib/print-lab/growth-data";
import { Growth } from "@/components/printing/Growth";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Print Lab growth",
  robots: { index: false, follow: false },
};
export default async function Page() {
  let actor: string;
  try {
    actor = await requirePrintAdmin();
  } catch (e) {
    if (e instanceof AuthError && e.reason === "unauthenticated")
      redirect("/login?next=%2Fadmin%2Fprint-lab%2Fgrowth");
    return <h1>Print Lab administrator access required</h1>;
  }
  const preview = process.env.VERCEL_ENV !== "production";
  try {
    return (
      <Growth
        data={await growth(preview)}
        preview={preview}
        storageKey={"print-growth-v1-" + actor + "-" + preview}
      />
    );
  } catch {
    return (
      <p className="p-10">
        Growth data unavailable. Check the production tables and reload.
      </p>
    );
  }
}
