import { PageStructuredData } from "@/components/seo/PageStructuredData";
import { APPLIANCE_REPAIR_METADATA, APPLIANCE_FAQ } from "@/lib/appliance-repair";
import { APPLIANCE_SERVICES } from "@/lib/appliance-services";
import { repairBreadcrumbs } from "@/lib/seo/schema";


export function ApplianceRepairStructuredData() {
  return (
    <PageStructuredData
      breadcrumbs={repairBreadcrumbs("Appliance Repair", "/appliance-repair")}
      faq={APPLIANCE_FAQ}
      service={{
        name: "Appliance Repair",
        serviceType: "Appliance Repair",
        description: APPLIANCE_REPAIR_METADATA.description,
        path: "/appliance-repair",
        offers: APPLIANCE_SERVICES.map(item => ({ name: item.name + " repair", description: item.description })),
      }}
    />
  );
}
