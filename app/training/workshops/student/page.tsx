import { createPageMetadata } from "@/lib/seo/metadata";
import Portal from "./Portal";
export const metadata = createPageMetadata({
  title: "My workshops | PixelNation Repair Academy",
  description:
    "Your upcoming sessions, workshop resources, skill badges and certificates.",
  path: "/training/workshops/student",
  noIndex: true,
  titleAbsolute: true,
});
export default function StudentPage() {
  return <Portal />;
}
