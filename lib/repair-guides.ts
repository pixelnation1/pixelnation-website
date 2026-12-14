type Guide = {
  slug: string;
  title: string;
  kind: "iphone" | "galaxy" | "xbox" | "power" | "switch";
  issues: string[];
  image: string;
  description: string;
  questions: [string, string][];
};

export const guides: Guide[] = [
  {
    slug: "iphone-screen-repair",
    title: "iPhone screen repair",
    kind: "iphone",
    issues: ["lcd", "oled"],
    image: "phone-disassembly",
    description:
      "Cracked glass, green lines or a touchscreen that misses taps? Compare installed iPhone screen prices by model at PixelNation in Emporia.",
    questions: [
      [
        "Which screen should I choose?",
        "If your iPhone came with OLED, an OLED replacement keeps the deep blacks you’re used to. An LCD costs less and uses a backlight. Select your model to see which panels we offer.",
      ],
      [
        "What if my screen is black?",
        "Tell us whether calls still ring, alarms sound or the phone vibrates. Those clues help us distinguish a display problem from a phone that has lost power.",
      ],
      [
        "How do I find my exact iPhone model?",
        "Open Settings, then General, then About and look for Model Name. If the screen is unreadable, bring the phone in so we can identify it before ordering a part.",
      ],
    ],
  },
  {
    slug: "iphone-battery-replacement",
    title: "iPhone battery replacement",
    kind: "iphone",
    issues: ["battery", "apple"],
    image: "phone-disassembly",
    description:
      "If your iPhone shuts down with charge left or needs a midday top-up, check battery replacement prices and request a drop-off in Emporia.",
    questions: [
      [
        "What should I check before requesting a battery?",
        "Look under Battery in Settings for battery health or a service message. Include the maximum capacity and when you notice the drain in your request.",
      ],
      [
        "What if the phone only charges at an angle?",
        "That often points to the cable or charging port. Tell us if a second cable works or if wireless charging still works so we can check the right part first.",
      ],
    ],
  },
  {
    slug: "samsung-galaxy-screen-repair",
    title: "Samsung Galaxy screen repair",
    kind: "galaxy",
    issues: ["lcd", "oled"],
    image: "circuit-board-microsoldering",
    description:
      "Compare Galaxy S and Note screen prices in Emporia. Check panel options and fingerprint compatibility before choosing a replacement.",
    questions: [
      [
        "Will my fingerprint reader still work?",
        "Some replacement LCD assemblies exclude the fingerprint sensor. If you use fingerprint unlock, tell us before we order so we can confirm a compatible screen.",
      ],
      [
        "Which Galaxy do I have?",
        "Open Settings and choose About phone. Include the model number and carrier with your request. Plus, Ultra and FE screens are different parts, even within the same generation.",
      ],
      [
        "Why does my Galaxy S20 carrier matter?",
        "The standard S20 LCD price here covers non-Verizon frames. The listed OLED option covers Verizon 5G UW. Ask us to check your exact model if you’re unsure.",
      ],
    ],
  },
  {
    slug: "samsung-galaxy-battery-replacement",
    title: "Samsung Galaxy battery replacement",
    kind: "galaxy",
    issues: ["battery"],
    image: "hands-on-soldering",
    description:
      "Find installed battery prices for Galaxy S and Note phones. Tell our Emporia shop about sudden shutdowns, short battery life or charging issues.",
    questions: [
      [
        "Is it the battery or the charging port?",
        "A phone that charges fully but runs down quickly behaves differently from one that keeps disconnecting on the cable. Tell us which happens and whether wireless charging works.",
      ],
      [
        "What if my model says Get quote?",
        "Send the model number from About phone along with your symptoms. We’ll check part availability and confirm pricing before you make the trip.",
      ],
    ],
  },
  {
    slug: "xbox-hdmi-repair",
    title: "Xbox HDMI port repair",
    kind: "xbox",
    issues: ["hdmi"],
    image: "xbox-series-s-console",
    description:
      "Xbox turns on but the TV says no signal? Check HDMI port repair prices for Xbox Series X, Series S and Xbox One at PixelNation in Emporia.",
    questions: [
      [
        "Does no signal mean the port is broken?",
        "Try a known working cable and another TV input first. If the socket is loose or the picture drops when the cable moves, mention that in your request. We’ll check the port and signal path.",
      ],
      [
        "What does the listed price cover?",
        "The price covers standard HDMI port replacement. Damage to the board or signal circuitry may require additional work, which we quote separately.",
      ],
    ],
  },
  {
    slug: "console-no-power-repair",
    title: "PS5, PS4 and Xbox no-power repair",
    kind: "power",
    issues: ["power"],
    image: "ps5-console",
    description:
      "No light, no startup sound or a console that immediately shuts off? Check no-power repair pricing for PlayStation and Xbox consoles in Emporia.",
    questions: [
      [
        "What should I include in my request?",
        "Tell us if you hear a beep, see a light or notice the fan start. Include how long the console stays on and whether the problem started after a move or power outage.",
      ],
      [
        "My console stays on but the screen is blank. Which repair do I choose?",
        "If the console stays powered on, start with a video or HDMI check. Mention whether the TV shows no signal or the picture cuts in and out.",
      ],
    ],
  },
  {
    slug: "nintendo-switch-repair",
    title: "Nintendo Switch repair",
    kind: "switch",
    issues: ["port", "power", "battery", "screen"],
    image: "microscope-repair-bench",
    description:
      "Compare Nintendo Switch charging port, battery, LCD and no-power repair prices at PixelNation in Emporia, Kansas.",
    questions: [
      [
        "Which Switch models do these prices cover?",
        "These are standard Nintendo Switch prices. For a Switch Lite, OLED or Switch 2, ask for a model-specific quote before choosing a repair.",
      ],
      [
        "What if the Switch works in handheld mode but won’t display on the TV?",
        "Mention that the handheld screen works and describe what happens in the dock. That helps us check the dock connection and video output before considering a screen replacement.",
      ],
    ],
  },
];

export function guideLinks(phone: boolean) {
  return guides
    .filter((g) => ["iphone", "galaxy"].includes(g.kind) === phone)
    .map((g) => ({ label: g.title, href: "/repairs/" + g.slug }));
}
