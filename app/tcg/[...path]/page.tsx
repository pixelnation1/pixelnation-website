import { notFound } from "next/navigation";
import { cache } from "react";
import { catalog } from "@/lib/commerce/store";
import { games, types } from "@/lib/commerce/catalog";
import Shop from "../Shop";
import "../shop.css";
export const dynamic = "force-dynamic";
const read = cache(() => catalog());
type Props = { params: Promise<{ path: string[] }> };
async function resolve({ params }: Props) {
  const { path } = await params;
  const items = await read();
  const group =
    path.length === 1 && Object.hasOwn({ ...games, ...types }, path[0])
      ? path[0]
      : "";
  const item =
    path.length === 2 && path[0] === "product"
      ? items.find((x) => x.kind !== "banner" && x.slug === path[1])
      : undefined;
  if (!group && !item) notFound();
  return { items, group, item, url: "/tcg/" + path.join("/") };
}
export async function generateMetadata(p: Props) {
  const { group, item, url } = await resolve(p);
  return {
    title: (item?.title || games[group] || types[group]) + " | PixelNationTCG",
    description:
      item?.description ||
      "Browse trading cards and request local pickup in Emporia.",
    alternates: { canonical: url },
  };
}
export default async function Page(p: Props) {
  const { items, group, item, url } = await resolve(p);
  return <Shop key={url} items={items} group={group} item={item} />;
}
