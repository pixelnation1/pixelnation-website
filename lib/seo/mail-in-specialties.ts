export const MAIL_IN_SPECIALTIES = [
  {
    "slug": "ps5-hdmi-repair",
    "title": "PS5 HDMI port mail-in repair",
    "intro": "If your PlayStation 5 powers on but the TV shows No Signal, the HDMI connector, traces or video circuit may be at fault. We inspect the fault at our Emporia bench before quoting.",
    "symptoms": [
      "Loose or visibly damaged HDMI connector",
      "No picture with a known-working HDMI cable and display",
      "Intermittent video or flickering after a drop"
    ],
    "prep": "Try a different known-working cable and TV input if the port is not visibly damaged. Do not force the connector or attempt a DIY port replacement. Tell us if another repair was attempted.",
    "scope": "A port replacement is not always the answer; board damage can change the estimate.",
    "local": "/locations/emporia/ps5-hdmi-repair",
    "image": "/images/ps5-hdmi-port-replacement-before-after.webp",
    "alt": "PS5 HDMI port before and after replacement"
  },
  {
    "slug": "xbox-repair",
    "title": "Xbox Series X/S mail-in repair",
    "intro": "Send an eligible Xbox Series X or Series S to our Kansas bench for diagnosis of video, power or thermal faults. We assess the console and explain repair options before work.",
    "symptoms": [
      "No display or unstable output",
      "Loose HDMI port or mechanical damage",
      "Unexpected power loss or overheating"
    ],
    "prep": "Include the exact model and a description of any error or unusual behavior. Do not repeatedly power a unit that has liquid damage or a burning smell. Ask us which accessories to include.",
    "scope": "We evaluate the connector, board and related circuits; not every no-display fault requires a new HDMI port.",
    "local": "/locations/emporia/xbox-repair",
    "image": "/images/repair-photos/xbox-series-s-console.webp",
    "alt": "Xbox Series S console beside an Xbox wireless controller"
  },
  {
    "slug": "board-repair",
    "title": "Mail-in board repair and microsoldering",
    "intro": "When a replacement part does not solve a fault, component-level diagnostics may help. We evaluate eligible phone, computer and console boards in Emporia and discuss whether repair is practical.",
    "symptoms": [
      "No power or charging after a known-good part was tested",
      "Damaged connectors, pads or traces",
      "Liquid damage or a previously attempted board repair"
    ],
    "prep": "Do not apply power to a liquid-damaged device. Tell us what has already been attempted, and confirm with us before sending a bare board or battery-damaged device.",
    "scope": "Board-level repair depends on inspection, parts and the condition of the board. We cannot guarantee a successful repair.",
    "local": "/board-repair",
    "image": "/images/repair-photos/circuit-board-microsoldering.webp",
    "alt": "Circuit board microsoldering"
  },
  {
    "slug": "data-recovery",
    "title": "Nationwide mail-in data recovery",
    "intro": "When important files are stuck on a damaged device or storage medium, recovery is a separate goal from returning the device to normal operation. We assess eligible devices and explain the options.",
    "symptoms": [
      "Phone or computer no longer powers on",
      "External drive or other storage no longer mounts",
      "Important files on a liquid-damaged device"
    ],
    "prep": "Stop using the failing device. Do not reset, format or run repeated repair utilities. Tell us which files matter most, without sending passwords or passcodes in the request.",
    "scope": "Recovery is not guaranteed. We confirm feasibility and any storage or return arrangements after evaluation.",
    "local": "/data-recovery",
    "image": "/images/repair-photos/hard-drive-components.webp",
    "alt": "Hard drive components"
  }
] as const;

export function getMailInSpecialty(slug: string) {
  return MAIL_IN_SPECIALTIES.find(item => item.slug === slug);
}
