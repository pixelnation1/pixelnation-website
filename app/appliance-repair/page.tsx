import { RepairServiceDetails } from "@/components/services/RepairServiceDetails";
import { RepairServiceIntro } from "@/components/services/RepairServiceIntro";
import { ApplianceRepairStructuredData } from "@/components/services/ApplianceRepairStructuredData";
import { APPLIANCE_REPAIR_METADATA } from "@/lib/appliance-repair";
import { getRepairPageFaqBundle } from "@/lib/faq/page-helpers";
import { createPageMetadataFromLegacy } from "@/lib/seo/metadata";

export const metadata = createPageMetadataFromLegacy(APPLIANCE_REPAIR_METADATA);
const { items: questions } = getRepairPageFaqBundle("appliance-repair");

export default function ApplianceRepairPage() {
  return (
    <article>
      <ApplianceRepairStructuredData />
      <RepairServiceIntro category="appliance-repair" />
      <RepairServiceDetails category="appliance-repair" questions={questions} />
    </article>
  );
}
