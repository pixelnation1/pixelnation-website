import { CardGuide } from "@/components/CardGuide";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Sell Magic Cards in Emporia, KS",
  description: "Arrange a Magic: The Gathering collection review in Emporia. Bring a deck list, binder or set details and check buying availability with PixelNation.",
  path: "/sell-magic-cards",
});

export default function Page() {
  return (
    <CardGuide
      heading="Sell Magic cards in Emporia"
      intro="Tell us whether you have complete decks, a binder of singles or boxes of bulk. Call with a few highlights before moving a large collection."
      action={["How selling works","/buy-sell-trade"]}
      sections={[
        ["Check the printing","For newer Magic cards, look for the set code and collector number at the bottom. Flag foils, alternate art and special frames. Keep older cards protected while we identify them.","Browse Magic cards","/tcg/magic"],
        ["Keep decks together","If you already have a deck list, bring it along. Separate anything you want to keep. We’ll check condition and inventory needs before making any offer.","Plan your visit","/trading-card-store-emporia-ks"],
      ]}
    />
  );
}
