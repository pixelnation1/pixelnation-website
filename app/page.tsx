import { RepairFinder } from "@/components/services/RepairFinder";
import { HeroSection } from "@/components/home/HomePageSections";
import { HOME_METADATA } from "@/lib/homepage";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: HOME_METADATA.title,
  description: HOME_METADATA.description,
  path: HOME_METADATA.path,
  titleAbsolute: true,
});

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <RepairFinder />
    </>
  );
}
