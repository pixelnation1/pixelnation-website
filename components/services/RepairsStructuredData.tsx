import { PageStructuredData } from "@/components/seo/PageStructuredData";
import { REPAIRS_METADATA, REPAIR_CATEGORIES } from "@/lib/repairs-page";
import { getRepairPageFaqBundle } from "@/lib/faq/page-helpers";

const { schema: repairsFaqSchema } = getRepairPageFaqBundle("repairs");

export function RepairsStructuredData() {
  return (
    <PageStructuredData
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Repair Services", path: "/repairs" },
      ]}
      faq={repairsFaqSchema}
      service={{
        name: "Repair Services",
        serviceType: "Electronics and Appliance Repair",
        description: REPAIRS_METADATA.description,
        path: "/repairs",
        offers: Object.values(REPAIR_CATEGORIES).map((card) => ({
          name: card.title,
          description: card.description,
        })),
      }}
    />
  );
}
