import { SITE } from "@/lib/site";
import type { FaqItem } from "@/lib/seo/types";

export const PS5_HDMI_PATH = "/locations/emporia/ps5-hdmi-repair";
export const XBOX_REPAIR_PATH = "/locations/emporia/xbox-repair";

export const PS5_HDMI_PHOTOS = [
  {
    src: "/images/ps5-hdmi-port-repair-microscope.webp",
    width: 1536,
    height: 1024,
    alt: "Four microscope views of a PS5 HDMI port repair, from the original connector through pad preparation to the soldered replacement.",
    caption: "A microscope view of the original PS5 HDMI connector, the motherboard pads after removal, and the replacement soldered in place.",
  },
  {
    src: "/images/ps5-hdmi-port-replacement-before-after.webp",
    width: 1710,
    height: 1061,
    alt: "Side-by-side views of a PS5 HDMI connector before and after replacement.",
    caption: "Before and after a PS5 HDMI port replacement on a console that came in with no picture.",
  },
] as const;

const visit: FaqItem = {
  question: "Can I drop off my console without an appointment?",
  answer: `Yes. Bring your console to PixelNation at ${SITE.address.singleLine} during shop hours, or call ${SITE.phone} before you come in.`,
};

export const PS5_HDMI_ANSWERS: FaqItem[] = [
  {
    question: "Does No Signal mean my PS5 needs a new HDMI port?",
    answer: "A loose port or bent pins can point to port damage. Try a known-good HDMI cable and another TV input. If you still have no picture, we can check the connector, motherboard pads, and video circuitry before quoting a repair.",
  },
  {
    question: "How much does PS5 HDMI port repair cost?",
    answer: "Call us for current port replacement pricing. Torn pads, damaged traces, and other motherboard faults are quoted after inspection. We explain the price before you approve the work.",
  },
  visit,
];

export const XBOX_HDMI_ANSWERS: FaqItem[] = [
  {
    question: "Can you replace the HDMI port on an Xbox Series X or Series S?",
    answer: "Yes. We replace damaged HDMI ports and test video output in-house. If your Xbox still powers on but has no picture, we can check whether the fault is in the port or elsewhere on the board.",
  },
  {
    question: "How much does Xbox HDMI port repair cost?",
    answer: "Call us with your Xbox model for current port replacement pricing. If we find torn pads, damaged traces, or a fault in the video circuit, we quote that work after inspection.",
  },
  visit,
];
