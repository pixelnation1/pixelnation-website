import { getOffers } from "@/lib/print-lab/public-offers";
export const dynamic = "force-dynamic";
import { PrintCart } from "@/components/printing/PrintCart";
export const metadata = {
  title: "Your print cart",
  robots: { index: false, follow: false },
};
export default async function CartPage() {
  return (
    <PrintCart
      offers={await getOffers()}
      preview={process.env.VERCEL_ENV !== "production"}
    />
  );
}
