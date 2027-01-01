import { CardGuide } from "@/components/CardGuide";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Pokémon Cards & Trade Night in Emporia, KS",
  description: "Find Pokémon cards in Emporia, Kansas. Browse listings and join our free, all-ages Pokémon Trade Night on the second Sunday of each month at 3 PM.",
  path: "/pokemon-cards-emporia-ks",
});

export default function Page() {
  return (
    <CardGuide
      heading="Pokémon cards in Emporia"
      intro="Looking for a favorite Pokémon or finishing a set? Check our Pokémon listings or call with the card number and expansion name."
      action={["Shop Pokémon cards","/tcg/pokemon"]}
      sections={[
        ["Pokémon Trade Night","Meet other collectors on the second Sunday of the month at 3 PM Central. It’s free and open to all ages. This is a special event outside regular hours. Confirm before traveling.","See in-store events","/gaming#events"],
        ["Build a wish list","Mark the cards you still need, including whether you want a regular, holo or reverse holo version. Bring the list and a separate trade binder.","Open Collector Hub","/collector-hub"],
      ]}
    />
  );
}
