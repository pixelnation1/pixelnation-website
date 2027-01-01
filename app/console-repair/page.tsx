import { RepairAnswerSection } from "@/components/seo/RepairAnswerCards";
import { answersFor } from "@/lib/seo/repair-answers";
import { RepairServiceDetails } from "@/components/services/RepairServiceDetails";
import { RepairServiceIntro } from "@/components/services/RepairServiceIntro";
import { ConsoleRepairStructuredData } from "@/components/services/ConsoleRepairStructuredData";
import { CONSOLE_REPAIR_METADATA } from "@/lib/console-repair";
import { getRepairPageFaqBundle } from "@/lib/faq/page-helpers";
import { createPageMetadataFromLegacy } from "@/lib/seo/metadata";

export const metadata = createPageMetadataFromLegacy({
  ...CONSOLE_REPAIR_METADATA,
  title: "PS5, Xbox & Switch Repair in Emporia, KS | PixelNation",
  description: "Check HDMI and charging port prices for PS5, Xbox and Nintendo Switch. Get help with no signal, power or overheating at 22 E. 5th Ave or by mail.",
  titleAbsolute: true,
});
const { items: questions } = getRepairPageFaqBundle("console-repair");

export default function ConsoleRepairPage() {
  return (
    <article>
      <ConsoleRepairStructuredData />
      <RepairServiceIntro category="console-repair" />
      <RepairServiceDetails category="console-repair" questions={questions} />
    <RepairAnswerSection items={answersFor("Console repair")} />
</article>
  );
}
