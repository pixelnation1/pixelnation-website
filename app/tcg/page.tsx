import { probe } from "@/lib/commerce/probe";
import { after } from "next/server";
import { refreshRequested } from "@/lib/commerce/inventory";
import { catalog } from "@/lib/commerce/store";
import Shop from "./Shop";
import "./shop.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "PixelNationTCG | Trading cards in Emporia",
  description:
    "Browse Magic, Pokémon, Lorcana, One Piece and Riftbound. Request singles, sealed products and accessories for local pickup.",
  alternates: { canonical: "/tcg" },
};
export default async function Page() {
  after(async () => {
    await refreshRequested();
    await probe();
  });
  const items = await catalog().catch(() => null);
  if (!items)
    return (
      <section className="mx-auto max-w-4xl p-10">
        <h1>PixelNationTCG</h1>Our catalog is temporarily offline.{" "}
        <a className="underline" href="mailto:support@pixelnation.co">
          Ask about a card or preorder
        </a>
      </section>
    );
  return <Shop items={items} />;
}
