import { CardGuide } from "@/components/CardGuide";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Magic: The Gathering in Emporia, KS",
  description: "Browse Magic singles and Commander decks, meet players and plan a Friday Night Magic visit at PixelNation, a Wizards Play Network store in Emporia.",
  path: "/magic-the-gathering-emporia-ks",
});

export default function Page() {
  return (
    <CardGuide
      heading="Magic: The Gathering in Emporia"
      intro="Bring your deck list to the counter or browse Magic cards online. If a printing matters, include the set code and collector number."
      action={["Shop Magic cards","/tcg/magic"]}
      sections={[
        ["Friday Night Magic","Formats rotate at our Wizards Play Network store. Confirm the format, check-in time and any entry fee before you build a deck for the night.","See the play calendar","/gaming#events"],
        ["Your first Commander table","Bring a Commander deck, tokens and a way to track life. Tell us if you’re new or playing a preconstructed deck so we can help you find a group.","Plan your visit","/trading-card-store-emporia-ks"],
      ]}
    />
  );
}
