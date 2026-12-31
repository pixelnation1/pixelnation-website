export const games: Record<string, string> = {
  magic: "Magic: The Gathering",
  pokemon: "Pokémon",
  lorcana: "Disney Lorcana",
  "one-piece": "One Piece",
  riftbound: "Riftbound",
};
export const types: Record<string, string> = {
  sealed: "Sealed",
  singles: "Singles",
  accessories: "Accessories",
  preorders: "Preorders",
};
export type Item = {
  offers?: Record<number, { cents: number; units: number }>;
  slug: string;
  title: string;
  description: string;
  game: string;
  kind: string;
  published: boolean;
  featured: boolean;
  version: number;
  cents: number | null;
  image: string | null;
};
export const money = (n: number | null) =>
  n ? "$" + (n / 100).toFixed(2) : "Ask for price";
export const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
