import { PageStructuredData } from "@/components/seo/PageStructuredData";
import { DATA_RECOVERY_METADATA } from "@/lib/data-recovery-page";
import { RECOVERY_CENTER_FAQS, RECOVERY_CATEGORIES } from "@/lib/data-recovery-center";
import { repairBreadcrumbs } from "@/lib/seo/schema";



export function DataRecoveryStructuredData() {
  return (
    <PageStructuredData
      breadcrumbs={repairBreadcrumbs("Data Recovery", "/data-recovery")}
      faq={RECOVERY_CENTER_FAQS}
      service={{
        name: "Data Recovery",
        serviceType: "Data Recovery",
        description: DATA_RECOVERY_METADATA.description,
        path: "/data-recovery",
        offers: RECOVERY_CATEGORIES.map(item => ({ name: item.name, description: item.description })),
      }}
    />
  );
}
