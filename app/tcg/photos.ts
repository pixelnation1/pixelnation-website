// TCGplayer catalog IDs. See docs/tcg-images.md for product and source URLs.
export type Photo = { id: number; label: string };
export const galleries: Record<string, Photo[]> = {
  "mtg-706171": [
    { id: 706171, label: "Star Trek Commander Deck - We Are the Borg" },
  ],
  "mtg-706169": [
    { id: 706169, label: "Star Trek Commander Deck - Klingon Fury" },
  ],
  "mtg-706168": [
    { id: 706168, label: "Star Trek Commander Deck - Landing Party" },
  ],
  "mtg-706167": [
    { id: 706167, label: "Star Trek Commander Deck - Federation Fleet" },
  ],
  "mtg-706141": [{ id: 706141, label: "Star Trek Collector Booster Pack" }],
  "mtg-706136": [{ id: 706136, label: "Star Trek Play Booster Pack" }],
  "commander-bloomburrow": [
    { id: 541249, label: "Squirreled Away" },
    { id: 541246, label: "Animated Army" },
    { id: 541247, label: "Family Matters" },
    { id: 541248, label: "Peace Offering" },
  ],
  "lorcana-first-chapter": [
    { id: 482417, label: "Amber & Amethyst" },
    { id: 482418, label: "Emerald & Ruby" },
    { id: 482419, label: "Sapphire & Steel" },
  ],
  "shock-lands": [
    { id: 175202, label: "Steam Vents" },
    { id: 175205, label: "Watery Grave" },
    { id: 175200, label: "Sacred Foundry" },
    { id: 175196, label: "Overgrown Tomb" },
    { id: 175203, label: "Temple Garden" },
  ],
  "foundations-play-booster": [
    { id: 562116, label: "Foundations Play Booster" },
  ],
  "surging-sparks-etb": [
    { id: 565630, label: "Surging Sparks Elite Trainer Box" },
  ],
  "pokemon-151-bundle": [{ id: 502000, label: "151 Booster Bundle" }],
  "origins-booster": [{ id: 635366, label: "Riftbound Origins pack" }],
  "romance-dawn": [{ id: 450085, label: "OP-01 Romance Dawn pack" }],
  pikachu: [{ id: 513721, label: "Pikachu • 151, 173/165" }],
  "magic-next": [{ id: 562125, label: "Foundations Bundle" }],
  "pokemon-next": [{ id: 565606, label: "Surging Sparks display" }],
  "banner-magic": [{ id: 541246, label: "Animated Army" }],
  "banner-pokemon": [{ id: 565630, label: "Surging Sparks Elite Trainer Box" }],
};
export const photoUrl = (id: number) => "/images/tcg/" + id + ".jpg";
