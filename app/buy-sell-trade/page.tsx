import { CardGuide } from "@/components/CardGuide";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Buy, Sell & Trade Cards in Emporia, KS",
  description: "Sell a Magic or Pokémon collection, trade with local players or buy singles at PixelNation in Emporia. Learn what to bring and how to arrange a review.",
  path: "/buy-sell-trade",
});

export default function Page() {
  return (
    <CardGuide
      heading="Buy, sell &amp; trade cards"
      intro="Shopping, selling to the store and swapping with other players are three different ways to visit. Choose the one that fits your collection."
      action={["Shop trading cards","/tcg"]}
      sections={[
        ["Sell to PixelNation","Call before bringing in a large collection. Tell us the game, approximate size and a few notable cards. Ask what we’re buying and whether cash or store credit is available. Offers depend on condition and current demand.","Prepare Pokémon cards","/sell-pokemon-cards"],
        ["Trade with other players","Keep the cards you want to keep separate from your trade binder. Bring a short list of cards you need and agree on condition and value together before exchanging cards.","Find a trade night","/gaming#events"],
      ]}
    />
  );
}
