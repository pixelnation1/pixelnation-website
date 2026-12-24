import { PrintCart } from "@/components/printing/PrintCart";
export const metadata = {
  title: "Your print cart",
  robots: { index: false, follow: false },
};
export default function CartPage() {
  return <PrintCart preview={process.env.VERCEL_ENV !== "production"} />;
}
