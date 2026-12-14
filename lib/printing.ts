export const PRINT_INQUIRY = "3D Printing";

export const PRINT_CATEGORIES = {
  "deck-boxes-and-life-counters": {
    title: "Deck boxes & life counters",
    description: "Choose a deck box for your cards or a rotating life counter for game night.",
    prompt: "Pick a design below to start a quote. For deck boxes, tell us how many cards you play and whether you sleeve them.",
    example: "I’d like one green Forest deck box for 100 double-sleeved cards.",
    photos: [
      { image: "/images/prints/tabletop/squirrel.jpg", caption: "Squirrel Knight deck box", alt: "Green and gold box with an armored squirrel and a window for a card" },
      { image: "/images/prints/tabletop/dwarf.jpg", caption: "Dwarf King deck box", alt: "Red and black box with a king on a throne beside a card window" },
      { image: "/images/prints/tabletop/shire.jpg", caption: "Shire deck box", alt: "Green and brown textured deck box with a round door and gold inscription" },
      { image: "/images/prints/tabletop/white-tree.jpg", caption: "White Tree of Gondor deck box", alt: "White and silver woodgrain box with a blue tree medallion" },
      { image: "/images/prints/tabletop/chocobo.jpg", caption: "Chocobo deck box", alt: "Yellow deck box with a white lid featuring a Chocobo", alternate: "/images/prints/tabletop/chocobo-open.jpg" },
      { image: "/images/prints/tabletop/plains.jpg", caption: "Plains deck box", alt: "White box with a black sun on a yellow circle" },
      { image: "/images/prints/tabletop/island.jpg", caption: "Island deck box", alt: "Blue box with a black water drop on a light blue circle" },
      { image: "/images/prints/tabletop/swamp.jpg", caption: "Swamp deck box", alt: "Black box with a skull emblem on a white circle" },
      { image: "/images/prints/tabletop/forest.jpg", caption: "Forest deck box", alt: "Green box with a black tree on a mint circle" },
      { image: "/images/prints/tabletop/vault-tec.jpg", caption: "Vault-Tec life counter", alt: "Blue and yellow rotating number wheels beside a Dogmeat card and radiation token" },
      { image: "/images/prints/tabletop/tmnt.jpg", caption: "TMNT life counter", alt: "Green life counters with four turtle faces in different mask colors" },
    ],
  },
  "ornaments-and-decorations": {
    photos: [
      { image: "/images/prints/winter-train.webp", caption: "Winter train scene", alt: "White locomotive crossing a bridge inside an open globe on a bronze-colored base" },
      { image: "/images/prints/winged-nativity.webp", caption: "Angel-wing nativity", alt: "White nativity figures sheltered by two curved angel wings" },
      { image: "/images/prints/dobby-ornament.webp", caption: "Dobby ornament", alt: "White hanging ornament showing Dobby holding a sock" },
    ],
    title: "Ornaments & decorations",
    description: "Plan a Christmas ornament, a set of tree decorations, or a seasonal piece for your shelf.",
    prompt: "Tell us where the piece will go, how many you want, and any colors or lettering you have in mind.",
    example: "I’d like four matching tree ornaments in red and white, about 3 inches tall.",
  },
  "gaming-and-custom-prints": {
    photos: [
      { image: "/images/prints/jolteon.webp", caption: "Jolteon figure", alt: "Yellow Jolteon print with tall pointed ears and a white collar" },
      { image: "/images/prints/eevee.webp", caption: "Eevee figure", alt: "Brown Eevee print with a cream collar on a wooden shelf" },
      { image: "/images/prints/sci-fi-cube.webp", caption: "Sci-fi cube", alt: "Gray and teal cube with raised panels and a Star Trek insignia" },
      { image: "/images/prints/hobbit-book.webp", caption: "The Hobbit book print", alt: "Green book-shaped print with gold lettering on its cover" },
      { image: "/images/prints/flame-box.webp", caption: "Flame-symbol box", alt: "Red box with a black flame emblem on its lid" },
      { image: "/images/prints/gta-displays.webp", caption: "Grand Theft Auto VI displays", alt: "Two freestanding Grand Theft Auto VI logos with pink and blue palm trees" },
    ],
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
