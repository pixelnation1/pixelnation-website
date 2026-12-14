export const PRINT_INQUIRY = "3D Printing";

export const PRINT_CATEGORIES = {
  "ornaments-and-decorations": {
    title: "Ornaments & decorations",
    description: "Plan a Christmas ornament, a set of tree decorations, or a seasonal piece for your shelf.",
    prompt: "Tell us where the piece will go, how many you want, and any colors or lettering you have in mind.",
    example: "I’d like four matching tree ornaments in red and white, about 3 inches tall.",
  },
  "gaming-and-custom-prints": {
    title: "Gaming & custom prints",
    description: "Ask about Pokémon prints for your game shelf or tell us about a custom print you have in mind.",
    prompt: "Describe the piece, where you’ll use it, and how large it should be. If you already have a model or a reference, you can include a link.",
    example: "I’m looking for a small Pokémon print for my gaming desk. What designs and colors are available?",
  },
} as const;

export type PrintCategory = keyof typeof PRINT_CATEGORIES;

export function isPrintCategory(value: string): value is PrintCategory {
  return Object.hasOwn(PRINT_CATEGORIES, value);
}
