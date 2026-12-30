import { RepairAnswerSection } from "@/components/seo/RepairAnswerCards";
import { answersFor } from "@/lib/seo/repair-answers";
import { RepairServiceDetails } from "@/components/services/RepairServiceDetails";
import { RepairServiceIntro } from "@/components/services/RepairServiceIntro";
import { ComputerRepairStructuredData } from "@/components/services/ComputerRepairStructuredData";
import { COMPUTER_REPAIR_METADATA } from "@/lib/computer-repair";
import { getRepairPageFaqBundle } from "@/lib/faq/page-helpers";
import { createPageMetadataFromLegacy } from "@/lib/seo/metadata";

export const metadata = createPageMetadataFromLegacy(COMPUTER_REPAIR_METADATA);
const { items: questions } = getRepairPageFaqBundle("computer-repair");

export default function ComputerRepairPage() {
  return (
    <article>
      <ComputerRepairStructuredData />
      <RepairServiceIntro category="computer-repair" />
      <RepairServiceDetails category="computer-repair" questions={questions} />
    <RepairAnswerSection items={answersFor("Computer repair")} />
</article>
  );
}
