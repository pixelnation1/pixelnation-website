import { CardGuide } from "@/components/CardGuide";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Trading Card Store in Emporia, KS",
  description: "Visit PixelNation at 22 E. 5th Ave for Magic and Pokémon singles, local pickup, trading and game nights in downtown Emporia.",
  path: "/trading-card-store-emporia-ks",
});

export default function Page() {
  return (
    <CardGuide
      heading="Find a table in downtown Emporia"
      intro="Looking for a card or a group to play with? Stop at the counter at 22 E. 5th Ave. Tell us what you collect or what you play and we’ll help you get started."
      action={["Plan a game night","/gaming#events"]}
      sections={[
        ["Shopping for a specific card","Bring the set name, collector number and preferred printing. If you’re driving in from outside Emporia, call first so we can check the case.","Browse trading cards","/trading-cards"],
        ["Coming in on your own","Ask us about a Commander table or bring a binder to Pokémon Trade Night. Check event times separately from regular shopping hours.","Meet other collectors","/gaming"],
      ]}
    />
  );
}
