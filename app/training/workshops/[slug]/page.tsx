import { publicSlot } from "@/lib/workshops/server";
import { notFound } from "next/navigation";
import { pathFor, when } from "@/lib/workshops/catalog";
import { createPageMetadata } from "@/lib/seo/metadata";
import Workshops from "../Workshops";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function get({ params }: Props) {
  const { slug } = await params;
  return (await publicSlot(slug)) ?? notFound();
}
export async function generateMetadata(p: Props) {
  const s = await get(p);
  return createPageMetadata({
    path: pathFor(s),
    title: s.name + " in Emporia, KS",
    description:
      when(s) + " · " + s.lesson + " Register at PixelNation Repair Academy.",
  });
}
export default async function Page(p: Props) {
  return <Workshops focus={(await get(p)).id} />;
}
