import { AcademyNav } from "@/components/training/AcademyGuide";
import { createPageMetadata } from "@/lib/seo/metadata";
import Workshops from "./Workshops";
export const metadata = createPageMetadata({
  title: "Community Workshops in Emporia, KS | PixelNation",
  path: "/training/workshops",
  description:
    "Small hands-on electronics, 3D printing and gaming workshops at PixelNation Repair Academy. Browse dates and register.",
});
export default function Page() {
  return (
    <>
      <AcademyNav current="/training/workshops" />
      <Workshops />
    </>
  );
}
