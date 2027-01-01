import { CardGuide } from "@/components/CardGuide";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Sell Pokémon Cards in Emporia, KS",
  description: "Bring a Pokémon binder or collection to PixelNation for review. Learn which card details to share and call ahead to check buying availability in Emporia.",
  path: "/sell-pokemon-cards",
});

export default function Page() {
  return (
    <CardGuide
      heading="Sell your Pokémon cards"
      intro="Have a childhood binder or a stack of recent pulls? Start with a few examples and a rough card count. Call before traveling to confirm buying availability."
      action={["How selling works","/buy-sell-trade"]}
      sections={[
        ["Identify your cards","Look for the collector number and set symbol or set code. Mention any stamps, foil patterns or grading labels. A clear photo of the front and back helps us identify the printing.","Check your collection","/collector-hub"],
        ["Prepare for a review","Leave cards in their sleeves. Separate graded cards, standout singles and bulk if they’re already sorted. We’ll consider condition and demand before discussing an offer.","Get store details","/trading-card-store-emporia-ks"],
      ]}
    />
  );
}
