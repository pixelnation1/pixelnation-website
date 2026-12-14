import { RepairServiceDetails } from "@/components/services/RepairServiceDetails";
import { RepairServiceIntro } from "@/components/services/RepairServiceIntro";
import { DataRecoveryStructuredData } from "@/components/services/DataRecoveryStructuredData";
import { DATA_RECOVERY_METADATA } from "@/lib/data-recovery-page";
import { getRepairPageFaqBundle } from "@/lib/faq/page-helpers";
import { createPageMetadataFromLegacy } from "@/lib/seo/metadata";

export const metadata = createPageMetadataFromLegacy(DATA_RECOVERY_METADATA);
const { items: questions } = getRepairPageFaqBundle("data-recovery");

export default function DataRecoveryPage() {
  return (
    <article>
      <DataRecoveryStructuredData />
      <RepairServiceIntro category="data-recovery" />
      <RepairServiceDetails category="data-recovery" questions={questions} />
    </article>
  );
}
