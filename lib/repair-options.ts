import type { Phone } from "@/lib/phone-prices";

export type Option = {
  id: string;
  label: string;
  price?: number | null;
  note?: string;
  from?: boolean;
};
export const other: Option = { id: "other", label: "Something else or unsure" };
export const consoles = [
  "PlayStation 5",
  "PlayStation 4",
  "Xbox Series X",
  "Xbox Series S",
  "Xbox One",
  "Xbox One X",
  "Xbox One S",
  "Xbox 360",
  "Xbox (original)",
  "Xbox (other model)",
  "Nintendo Switch",
  "Nintendo Switch Lite",
  "Nintendo Switch OLED",
  "Steam Deck",
];

// Installed retail pricing before tax. Unlisted models need an individual quote.
const hdmiPricing = new Map<string, number>([
  ["PlayStation 5", 149.99],
  ["Xbox Series X", 149.99],
  ["PlayStation 4", 99.99],
  ["Xbox One", 99.99],
  ["Xbox One X", 99.99],
  ["Xbox Series S", 99.99],
]);

function phoneOptions(p: Phone, samsung: boolean): Option[] {
  const result: Option[] = [];
  if (p.lcd)
    result.push({
      id: "lcd",
      label: "LCD screen",
      price: p.lcd,
      note: !samsung
        ? "Aftermarket LCD / Incell"
        : p.model === "S24 FE"
          ? "Out of stock at last check. Ask about availability."
          : (p.model === "S20" ? "Non-Verizon only. " : "") +
            "Check fingerprint sensor compatibility with us first.",
    });
  if (p.oled)
    result.push({
      id: "oled",
      label: p.panel + " screen",
      price: p.oled,
      note:
        p.model === "S20"
          ? "Verizon 5G UW only"
          : p.panel.includes("Refurbished") || p.panel.includes("Service Pack")
            ? ""
            : "Aftermarket",
    });
  result.push({
    id: "battery",
    label: "Battery replacement",
    price: p.battery,
    note: ["17", "17 Pro Max"].includes(p.model)
      ? "Aftermarket battery availability pending"
      : "",
  });
  if (p.model === "17")
    result.push({
      id: "apple",
      label: "Genuine Apple battery",
      price: 139.99,
      note: "Subject to availability",
    });
  result.push({ id: "port", label: "Charging port", price: p.port });
  if (!/^([67])(S)?( Plus)?$/.test(p.model))
    result.push({ id: "glass", label: "Back glass", price: p.glass });
  return result;
}

export function options(
  category: string,
  model: string,
  phone?: Phone,
): Option[] {
  if (phone) return phoneOptions(phone, model.startsWith("Galaxy"));
  if (category === "data-recovery")
    return [
      {
        id: "files",
        label: "Recover photos or files",
        price: 500,
        from: true,
        note: "Standard rate for eligible recoveries; storage extra. Complex cases quoted separately.",
      },
    ];
  if (category === "computer-repair")
    return [
      { id: "power", label: "Won’t turn on" },
      { id: "display", label: "Broken display" },
      { id: "slow", label: "Slow or freezing" },
      { id: "board", label: "Board repair", price: 200, from: true },
    ];
  if (category === "console-repair") {
    if (model === "Nintendo Switch Lite" || model === "Nintendo Switch OLED")
      return [
        { id: "port", label: "Charging port" },
        { id: "power", label: "No power" },
        { id: "battery", label: "Battery replacement" },
        { id: "screen", label: model.endsWith("OLED") ? "OLED screen" : "LCD screen" },
      ];
    if (model === "Nintendo Switch")
      return [
        { id: "port", label: "Charging port", price: 99.99 },
        { id: "power", label: "No power", price: 149.99 },
        { id: "battery", label: "Battery replacement", price: 99.99 },
        { id: "screen", label: "LCD screen", price: 119.99 },
      ];
    if (model === "Steam Deck")
      return [{ id: "port", label: "Charging port", price: 129.99 }];
    return [
      ...(model === "Xbox (original)" || model === "Xbox (other model)" || !model
        ? [{ id: "video", label: "No picture or video output issue" }]
        : [{ id: "hdmi", label: "HDMI port", price: hdmiPricing.get(model) ?? null }]),
      {
        id: "power",
        label: "No power",
        price:
          model.startsWith("Xbox") ||
          ["PlayStation 4", "PlayStation 5"].includes(model)
            ? 149.99
            : null,
      },
      { id: "heat", label: "Overheating" },
    ];
  }
  return [
    { id: "screen", label: "Broken screen" },
    { id: "battery", label: "Battery replacement" },
    { id: "port", label: "Charging port" },
  ];
}

export function amount(item: Option) {
  return item.price
    ? (item.from ? "From " : "") + "$" + item.price.toFixed(2)
    : "Get quote";
}
