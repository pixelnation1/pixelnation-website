export const BLOG_CATEGORIES = [
  "Repair Tips",
  "Behind the Bench",
  "Tech News",
  "TCG & Gaming",
  "3D Printing",
  "PixelNation Updates",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];
export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  category: BlogCategory;
  datePublished: string;
  dateModified?: string;
  image: string;
  imageAlt: string;
  readTimeMinutes: number;
  featured?: boolean;
  keywords: string[];
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
  cta: { title: string; description: string; label: string; href: string };
};

export const BLOG_AUTHOR = "PixelNation Team";

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "what-goes-into-a-console-hdmi-repair",
    title: "What really goes into a console HDMI repair?",
    description: "A closer look at the work behind a damaged HDMI port, from diagnosis and board inspection to testing the repaired console.",
    category: "Behind the Bench",
    datePublished: "2026-12-18",
    image: "/images/ps5-hdmi-port-repair-microscope.webp",
    imageAlt: "Four microscope views showing a console HDMI port before repair, the exposed solder pads, and the replacement connection",
    readTimeMinutes: 3,
    featured: true,
    keywords: ["PS5", "Xbox Series X", "HDMI", "microsoldering", "board repair", "no picture"],
    intro: "A console that powers on but never shows a picture can look like a simple port replacement. At the repair bench, though, the important part is figuring out what actually failed before replacing anything.",
    sections: [
      { heading: "It starts with a diagnosis", paragraphs: ["A bent connector, damaged cable or a fault elsewhere in the video-output circuit can produce similar symptoms. We begin with the symptoms and inspect the physical connector before deciding what work is necessary.", "When a port is visibly damaged, a close inspection can help identify whether the surrounding board and solder pads have also been affected. That matters because a port alone will not solve damage elsewhere in the circuit."] },
      { heading: "The work is more than a new connector", paragraphs: ["Board-level port replacement takes controlled heat, precision tools, and careful handling. A new connector needs sound electrical and mechanical connections. The tiny surrounding components and board layers deserve just as much attention as the port itself.", "This is why a repair estimate may change when an inspection reveals additional board damage. We want customers to understand the difference between a standard port replacement and a more complex board repair."] },
      { heading: "Verification is the last step", paragraphs: ["Once the work is complete, the goal is reliable operation, not simply a connector that looks new. Testing the video output and checking normal operation helps confirm whether the original symptom is resolved.", "If your console is powering on with no picture, bring the console for inspection. Tell us whether it was dropped, the cable was pulled, or the issue happened without any obvious damage. That history helps guide the diagnosis."] },
    ],
    cta: { title: "Console not showing a picture?", description: "Get help with HDMI ports, no-display faults and console board repairs.", label: "Explore console repair", href: "/console-repair" },
  },
  {
    slug: "before-bringing-your-phone-in-for-repair",
    title: "Before you bring your phone in for repair",
    description: "A few simple steps can make getting your phone repaired easier — and help protect the data that matters to you.",
    category: "Repair Tips",
    datePublished: "2026-12-18",
    image: "/images/repair-photos/phone-disassembly.webp",
    imageAlt: "A phone opened for repair on a work surface",
    readTimeMinutes: 2,
    keywords: ["iPhone", "Android", "screen", "battery", "backup", "data", "phone repair"],
    intro: "A cracked screen, failing battery or unreliable charging port is frustrating enough. Here's how to prepare for your repair visit without making the problem worse.",
    sections: [
      { heading: "Back up what you can", paragraphs: ["If the phone still works, make a recent backup using the backup method you already trust. Confirm that photos, messages and other important files are included. If you cannot access the phone, don't perform a reset just to prepare it for repair.", "Let us know up front if preserving the data is your main priority. A phone repair and a data-recovery job can require different diagnostic decisions."] },
      { heading: "Write down what changed", paragraphs: ["Think about when the problem started. Was there a drop, liquid exposure, an update, or an intermittent charging issue? A clear description helps narrow down the possible causes and avoids guessing.", "If accessories seem involved, let us know which ones. Bring the relevant charger or cable only if it helps us reproduce the issue."] },
      { heading: "Avoid making the fault worse", paragraphs: ["If the device becomes unusually hot, the battery appears swollen, or there has been liquid exposure, stop charging it and arrange an inspection. Don't attempt to force a damaged connector into place.", "For other issues, contact the shop and tell us your model and symptoms. We can help you plan the next step."] },
    ],
    cta: { title: "Need your phone looked at?", description: "Find screen, charging, battery and board-level repair options.", label: "View phone repair", href: "/phone-repair" },
  },
  {
    slug: "repair-or-replace-your-electronics",
    title: "Repair or replace? Making a smarter tech decision",
    description: "The price of a repair is only one part of the equation. Consider reliability, data, replacement costs and how you use the device.",
    category: "Tech News",
    datePublished: "2026-12-18",
    image: "/images/repair-photos/laptop-motherboard-repair.webp",
    imageAlt: "Laptop motherboard undergoing repair inspection",
    readTimeMinutes: 2,
    keywords: ["repair versus replacement", "laptop", "electronics", "technology", "right to repair", "upgrade"],
    intro: "New devices get plenty of attention, but replacing a device is not automatically the best choice. We prefer looking at the problem, the cost, and what a customer actually needs from their technology.",
    sections: [
      { heading: "Start with the fault, not the price tag", paragraphs: ["A device that no longer turns on is not necessarily beyond repair. It may be affected by a replaceable part, a power issue or a more complex fault. Diagnosis helps put the decision on firmer ground.", "Compare a confirmed repair estimate with what a suitable replacement would cost, rather than comparing a symptom with a shiny new product."] },
      { heading: "Think about your everyday use", paragraphs: ["Would the repaired device still meet your needs? Consider performance, software support, battery condition and reliability. Replacing an older device may be sensible if it can no longer support the tasks you need.", "For a device with important personal or business files, there may also be value in repairing it enough to access those files or using a dedicated recovery service."] },
      { heading: "Make the decision with good information", paragraphs: ["We want customers to know what the likely repair involves and what other problems an inspection may reveal. A thoughtful decision is better than rushing to buy something new or sinking money into an unsuitable repair."] },
    ],
    cta: { title: "Not sure whether to repair or replace?", description: "Tell us what's happening and we'll help you understand the options.", label: "Request a repair", href: "/start-repair" },
  },
  {
    slug: "get-your-commander-deck-ready-for-game-night",
    title: "Get your Commander deck ready for game night",
    description: "From sleeves and deck storage to counters, here's a simple kit for keeping your Magic collection organized and ready to play.",
    category: "TCG & Gaming",
    datePublished: "2026-12-18",
    image: "/images/prints/tabletop/chocobo-open.jpg",
    imageAlt: "An open 3D-printed tabletop deck storage box",
    readTimeMinutes: 2,
    keywords: ["Magic the Gathering", "MTG", "Commander", "Pokémon", "TCG", "deck box", "sleeves"],
    intro: "Game night is a lot more enjoyable when your deck and accessories are organized. Whether you're bringing a favorite Commander deck or trading cards with friends, a little preparation goes a long way.",
    sections: [
      { heading: "Protect the cards you play", paragraphs: ["Use sleeves that fit your cards and a deck box that comfortably holds the entire sleeved deck. Make sure the box closes without crushing the sleeves.", "Keep your trade binder separate from your playable decks so it's easier to find cards and keep track of what you brought."] },
      { heading: "Bring the little things", paragraphs: ["A life counter, dice, tokens and a playmat make the table easier to manage. Choose accessories that are practical for your deck rather than bringing everything you own.", "If you have a particularly themed deck, a custom deck box or counter can be a fun way to make your setup your own."] },
      { heading: "Enjoy your local card community", paragraphs: ["Talk with the other players about power level and the style of game everyone wants before shuffling up. A good game is one that everyone at the table can enjoy.", "At PixelNation, our trading-card interests and custom-print projects often meet at the tabletop. Contact us for local card product inquiries or custom accessories."] },
    ],
    cta: { title: "Looking for trading cards?", description: "Find PixelNation's local trading-card information and special-order inquiries.", label: "Visit Trading Cards", href: "/tcg" },
  },
  {
    slug: "from-idea-to-custom-3d-print",
    title: "From idea to finished print: custom 3D printing",
    description: "How material, size, shape and intended use influence a custom print — and what to share when requesting one.",
    category: "3D Printing",
    datePublished: "2026-12-18",
    image: "/images/prints/flame-box.webp",
    imageAlt: "A decorative custom 3D-printed box with flame detailing",
    readTimeMinutes: 2,
    keywords: ["3D printing", "custom print", "PLA", "deck box", "decor", "Emporia", "design"],
    intro: "A custom print can be a tabletop accessory, a display piece or a personalized project. The route from an idea to a finished object starts with understanding what you actually want the print to do.",
    sections: [
      { heading: "Tell us what you're making", paragraphs: ["Share a picture, the design file if you have one, the size you need, the color or finish you're after, and how you plan to use the piece. A decorative item has different requirements from a part that will be handled regularly.", "For a file you found online, make sure you have permission to use it for the intended purpose."] },
      { heading: "There's more to printing than pressing start", paragraphs: ["We consider scale, material, print orientation, support structures and the time a piece will take. Fine details, thin walls and moving parts may need special attention.", "Material and design choices depend on where the item will be used. An indoor decoration and an object exposed to heat or mechanical loads are not the same job."] },
      { heading: "Let the design drive the quote", paragraphs: ["We can discuss the project, confirm the dimensions and provide an estimate before starting production. Small changes early in a project are much easier than changing a print once it is finished."] },
    ],
    cta: { title: "Have an idea you want printed?", description: "Explore our print gallery and request a custom project.", label: "Explore 3D printing", href: "/3d-printing" },
  },
  {
    slug: "learning-electronics-repair-at-pixelnation",
    title: "Learning electronics repair beyond the surface",
    description: "A look at PixelNation's hands-on training direction, from soldering fundamentals to structured technician education.",
    category: "PixelNation Updates",
    datePublished: "2026-12-18",
    image: "/images/repair-photos/hands-on-soldering.webp",
    imageAlt: "Hands working with soldering tools at a technician workstation",
    readTimeMinutes: 2,
    keywords: ["TechLab", "training", "workshops", "microsoldering", "repair training", "Emporia"],
    intro: "After years of working with electronics, we know that repair skills grow through practice, curiosity and the willingness to understand how a device works. That's the thinking behind PixelNation's training and technical education.",
    sections: [
      { heading: "Start with fundamentals", paragraphs: ["Good repair habits begin with identifying components, using tools appropriately, protecting the workpiece and understanding basic troubleshooting. The goal is to build confidence through a repeatable process, not shortcuts.", "A hands-on workstation gives students room to practice and receive feedback as they develop those skills."] },
      { heading: "Build toward more advanced work", paragraphs: ["Different students bring different levels of experience. We want training to make space for beginners as well as technicians ready to develop their diagnostic and board-level abilities.", "Our Knowledge Hub and technician resources are complementary ways to learn about repair concepts and continue learning outside of a classroom."] },
      { heading: "Explore the training options", paragraphs: ["Visit the training section to see current course information, enrollment details and TechLab early-access opportunities. Contact us if you have questions about which path fits your experience."] },
    ],
    cta: { title: "Ready to learn?", description: "Browse PixelNation training programs and enrollment information.", label: "View training programs", href: "/training" },
  },
  {
    slug: "console-will-not-update-before-you-reset",
    title: "Your console won't update. Do you really need to reset it?",
    description: "Before choosing a reset, understand your options and why preserving saved games and personal data should be part of the conversation.",
    category: "Repair Tips",
    datePublished: "2026-12-18",
    image: "/images/repair-photos/ps5-console.webp",
    imageAlt: "A PlayStation 5 console",
    readTimeMinutes: 2,
    keywords: ["PS5", "safe mode", "system update", "reset", "save games", "data recovery"],
    intro: "When a console repeatedly fails a system update or boots into a recovery menu, a factory reset can feel like the obvious next step. But if you care about the data on the console, stop and consider the consequences first.",
    sections: [
      { heading: "Read the recovery options carefully", paragraphs: ["Different recovery options have different effects. Some may repair system software without intentionally deleting user data, while others can erase games, settings and local saves. Read the on-screen description before confirming anything.", "Don't assume a reset is reversible, or that your saves were automatically backed up. The safest approach depends on the console, its current state and the data available elsewhere."] },
      { heading: "The symptom doesn't tell the whole story", paragraphs: ["A failed update can have several causes, including software corruption, connection issues, storage faults or another hardware issue. Repeatedly trying the same operation does not necessarily identify which one is responsible."] },
      { heading: "Make data preservation part of the repair request", paragraphs: ["If you need to keep the data, say so before a technician starts work. Ask which diagnostic steps preserve it and which may involve risk. There is no guarantee that data can be retained or recovered from every failing device.", "Bring the console and describe the error message and anything you've already attempted. That information helps us discuss appropriate next steps."] },
    ],
    cta: { title: "Stuck in recovery or safe mode?", description: "Get a diagnosis before choosing a destructive reset or reinstall.", label: "Contact PixelNation", href: "/contact" },
  },
];

export function getBlogPost(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function formatBlogDate(value: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Chicago" }).format(new Date(value.includes("T") ? value : value + "T12:00:00Z"));
}

export function getRelatedBlogPosts(post: BlogPost, posts: BlogPost[]) {
  return posts.filter((item) => item.slug !== post.slug)
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category) ||
      b.keywords.filter((word) => post.keywords.includes(word)).length - a.keywords.filter((word) => post.keywords.includes(word)).length)
    .slice(0, 3);
}
