import Shop from "../Shop";
import { catalog } from "@/lib/commerce/store";
import "../shop.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Request cart | PixelNationTCG",
  robots: { index: false, follow: false },
};
export default async function CartPage() {
  return <Shop items={await catalog()} basketPage />;
}
