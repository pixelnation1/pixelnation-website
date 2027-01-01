import { CardGuide } from "@/components/CardGuide";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Trading Cards in Emporia, KS | Magic & Pokémon",
  description: "Shop trading card singles, sealed decks and accessories in Emporia. Find a specific printing, plan a deck or bring your collection to PixelNation.",
  path: "/trading-cards",
});

export default function Page() {
  return (
    <CardGuide
      heading="Trading cards in Emporia"
      intro="Building a deck? Start with singles. Looking for a first game with a friend? Ask about ready-to-play decks. Browse our listings for local pickup. For Yu-Gi-Oh! or another game you don’t see online, call to check availability."
      action={["Browse the card shop","/tcg"]}
      sections={[
        ["Find a missing single","Check the set symbol and the number printed along the bottom edge. Those details help distinguish reprints with similar artwork.","Browse singles","/tcg/singles"],
        ["Pick a sealed product","Check the language, edition and contents before choosing. A preconstructed deck is ready to play, while a booster contains an assortment of cards.","Browse sealed products","/tcg/sealed"],
      ]}
    />
  );
}
