import { requireAcademyAdmin } from "@/lib/academy/auth";
import { redirect } from "next/navigation";
import Workshops from "@/app/training/workshops/Workshops";
export const metadata = {
  title: "Workshop operations",
  robots: { index: false, follow: false },
};
export default async function Page() {
  if (!(await requireAcademyAdmin().catch(() => null)))
    redirect("/admin/academy");
  return <Workshops admin />;
}
