import { RepairAnswerSection } from "@/components/seo/RepairAnswerCards";
import { answersFor } from "@/lib/seo/repair-answers";
import { RepairServiceDetails } from "@/components/services/RepairServiceDetails";
import { RepairServiceIntro } from "@/components/services/RepairServiceIntro";
import { ConsoleRepairStructuredData } from "@/components/services/ConsoleRepairStructuredData";
import { CONSOLE_REPAIR_METADATA } from "@/lib/console-repair";
import { getRepairPageFaqBundle } from "@/lib/faq/page-helpers";
import { createPageMetadataFromLegacy } from "@/lib/seo/metadata";

export const metadata = createPageMetadataFromLegacy(CONSOLE_REPAIR_METADATA);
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
