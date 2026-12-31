import { PS5_HDMI_QUOTE } from "@/lib/console-hdmi";
export const REPAIR_ANSWERS = [
  {
    "id": "ps5-price",
    "group": "Console repair",
    "question": "How much does PS5 HDMI port repair cost?",
    "answer": "Check the PS5 HDMI repair form for the current estimate before tax. Additional motherboard damage requires a separate estimate after inspection. Shipping, if needed, is separate.",
    "href": "/locations/emporia/ps5-hdmi-repair",
    "repair": "ps5-hdmi-repair",
    "guide": "/knowledge/why-ps5-hdmi-ports-fail"
  },
  {
    "id": "ps5-no-picture",
    "group": "Console repair",
    "question": "Why does my PS5 turn on but show no picture?",
    "answer": "A damaged HDMI port, torn motherboard pads or video circuitry can cause no signal. If the port looks intact, try a known-working cable and another display input. Do not force a loose port; request diagnosis to distinguish the fault.",
    "href": "/locations/emporia/ps5-hdmi-repair",
    "repair": "ps5-hdmi-repair",
    "guide": "/knowledge/hdmi-port-vs-encoder-failure"
  },
  {
    "id": "xbox-hdmi",
    "group": "Console repair",
    "question": "Can an Xbox Series X or Series S HDMI port be repaired?",
    "answer": "Yes, a damaged HDMI connector may be replaceable. No-display problems are not always caused by the connector. PixelNation assesses the port and board before quoting; call with your model for current pricing.",
    "href": "/locations/emporia/xbox-repair",
    "repair": "xbox-repair",
    "guide": "/mail-in-repair/xbox-repair"
  },
  {
    "id": "console-overheat",
    "group": "Console repair",
    "question": "Why does my game console shut off or overheat?",
    "answer": "Dust, restricted airflow, thermal-interface problems or power faults may cause shutdowns. Stop using a console that smells burnt or repeatedly overheats. Diagnosis separates cooling issues from board or power faults.",
    "href": "/console-repair",
    "repair": "console-repair",
    "guide": "/knowledge/how-console-overheating-damages"
  },
  {
    "id": "phone-charge",
    "group": "Phone repair",
    "question": "Why will my phone not charge?",
    "answer": "A cable, power adapter, damaged charging port, battery or board circuit can cause charging failure. Try a known-working compatible charger if safe. Do not charge a wet or swollen device. Ask for diagnostics before replacing parts.",
    "href": "/phone-repair",
    "repair": "charging-port-repair",
    "guide": "/knowledge/what-causes-charging-port-failure"
  },
  {
    "id": "phone-liquid",
    "group": "Phone repair",
    "question": "What should I do if my phone gets wet?",
    "answer": "Turn it off if safe, disconnect chargers and stop attempting to power it on. Do not use heat or rice. Liquid damage can corrode connectors and circuits; tell us if your data is the priority before authorizing repairs.",
    "href": "/phone-repair",
    "repair": "liquid-damage-repair",
    "guide": "/knowledge/how-liquid-damage-corrodes"
  },
  {
    "id": "dead-phone-data",
    "group": "Data recovery",
    "question": "Can data be recovered from a dead phone?",
    "answer": "Sometimes. If the original storage and security hardware remain usable, a recovery-focused repair may allow access to files. Do not reset or format the device. Recovery is not guaranteed and depends on the device, encryption and damage.",
    "href": "/data-recovery",
    "repair": "data-recovery",
    "guide": "/knowledge/can-data-be-recovered-from-dead-phone"
  },
  {
    "id": "failed-drive",
    "group": "Data recovery",
    "question": "What should I do if an external hard drive stops working?",
    "answer": "Stop repeated attempts to access or repair the drive, particularly if it clicks or disconnects. Do not initialize, format or open it. Request a recovery assessment; specialist escalation may be needed.",
    "href": "/data-recovery",
    "repair": "data-recovery",
    "guide": "/mail-in-repair/data-recovery"
  },
  {
    "id": "laptop-no-display",
    "group": "Computer repair",
    "question": "Why does my laptop power on with a black screen?",
    "answer": "Possible causes include the display, cable, graphics circuitry, memory or power management. If there is no liquid or physical damage, an external display may help narrow the symptom, but diagnosis is needed before buying parts.",
    "href": "/computer-repair",
    "repair": "computer-repair",
    "guide": "/knowledge/common-causes-laptop-no-display"
  },
  {
    "id": "repair-or-replace",
    "group": "Computer repair",
    "question": "Is it worth repairing my laptop instead of replacing it?",
    "answer": "Compare the confirmed repair estimate with replacement cost, device age, condition, performance needs and the importance of existing files. A targeted repair may be worthwhile; a widespread board fault may change that decision.",
    "href": "/computer-repair",
    "repair": "computer-repair",
    "guide": "/knowledge/what-happens-during-diagnostic-repair"
  },
  {
    "id": "microsoldering",
    "group": "Board repair",
    "question": "What is microsoldering and when is it needed?",
    "answer": "Microsoldering repairs tiny connections and components on a circuit board under magnification. It may be appropriate for torn pads, damaged ports and component faults when replacing a complete assembly is impractical.",
    "href": "/board-repair",
    "repair": "microsoldering",
    "guide": "/knowledge/what-is-microsoldering"
  },
  {
    "id": "board-estimate",
    "group": "Board repair",
    "question": "Is motherboard repair cheaper than motherboard replacement?",
    "answer": "It can be, depending on the part, extent of damage and available replacement boards. PixelNation diagnoses the fault and quotes the proposed work before approval; repairability cannot be guaranteed without inspection.",
    "href": "/board-repair",
    "repair": "board-repair",
    "guide": "/mail-in-repair/board-repair"
  },
  {
    "id": "emporia-shop",
    "group": "Local and mail-in",
    "question": "Where can I get electronics repaired in Emporia, Kansas?",
    "answer": "PixelNation is an independent repair shop at 22 E. 5th Ave, Emporia, KS 66801. We assess phones, computers, consoles, board-level faults and data recovery. Call (620) 779-7158 for current availability.",
    "href": "/locations/emporia",
    "repair": "",
    "guide": "/about"
  },
  {
    "id": "outside-emporia",
    "group": "Local and mail-in",
    "question": "Does PixelNation have repair shops in Wichita, Topeka or Kansas City?",
    "answer": "No. PixelNation has one physical storefront in Emporia, Kansas. Customers elsewhere can request mail-in service for eligible electronics or visit the Emporia shop. Wait for approval before shipping.",
    "href": "/locations",
    "repair": "",
    "guide": "/mail-in-repair"
  },
  {
    "id": "nationwide-mail",
    "group": "Local and mail-in",
    "question": "Can I mail my damaged PS5 or electronics for repair from another state?",
    "answer": "Yes, eligible electronics can be sent from across the United States after approval. Submit the online request, save your private repair details, wait for shipping instructions, and approve the estimate before work. Postage is separate.",
    "href": "/mail-in-repair",
    "repair": "ps5-hdmi-repair",
    "guide": "/mail-in-repair/ps5-hdmi-repair"
  },
  {
    "id": "mail-safety",
    "group": "Local and mail-in",
    "question": "What should I send with a mail-in electronics repair?",
    "answer": "Wait for approval and device-specific packing instructions. Use the packing slip or repair number, a sturdy padded box, and tracked shipping. Do not ship damaged, swollen, leaking or recalled batteries. Do not include passwords.",
    "href": "/mail-in-repair",
    "repair": "",
    "guide": "/mail-in-repair#shipping-guide"
  },
  {
    "id": "appliance-local",
    "group": "Local and mail-in",
    "question": "Can I mail an appliance to PixelNation for repair?",
    "answer": "Appliance service uses the local service-request process, not the nationwide electronics mail-in form. Tell us the appliance, symptoms and service address so we can confirm coverage.",
    "href": "/appliance-repair",
    "repair": "appliance-repair",
    "guide": "/appliance-repair"
  },
  {
    "id": "training",
    "group": "Training",
    "question": "Where can I learn practical board repair and microsoldering?",
    "answer": "PixelNation Repair Academy offers hands-on technical training in Emporia, Kansas. Review the published courses, prerequisites, dates, pricing and seat availability before requesting registration.",
    "href": "/training",
    "repair": "",
    "guide": "/training-courses"
  }
] as const;
export type RepairAnswer = (typeof REPAIR_ANSWERS)[number];
export function answerText(item: RepairAnswer) {
  return item.id === "ps5-price" ? PS5_HDMI_QUOTE + " Applicable tax and shipping are separate." : item.answer;
}
export function answersFor(group: string) { return REPAIR_ANSWERS.filter(item=>item.group===group); }
