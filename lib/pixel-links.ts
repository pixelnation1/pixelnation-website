// Public selectors only. No transcript, form fields, lookup tokens or external destinations.
const repair = "/start-repair?via=pixel";
const consolePath = repair + "&category=console-repair";
export const pixelLinks = {
  repair,
  phone: repair + "&category=phone-repair",
  iphone: repair + "&category=phone-repair&brand=Apple%20iPhone",
  samsung: repair + "&category=phone-repair&brand=Samsung%20Galaxy",
  computer: repair + "&category=computer-repair",
  console: consolePath,
  ps5: consolePath + "&model=PlayStation%205",
  "ps5-hdmi": consolePath + "&model=PlayStation%205&issue=hdmi",
  "series-x": consolePath + "&model=Xbox%20Series%20X",
  "series-s": consolePath + "&model=Xbox%20Series%20S",
  switch: consolePath + "&model=Nintendo%20Switch",
  recovery: repair + "&category=data-recovery&issue=files",
  board: "/contact?repair=board-repair#contact-form",
  android: "/mobile-software-repair/request",
  appliance: "/appliance-repair/request",
  mail: "/mail-in-repair#mail-in-request",
  "mail-status": "/mail-in-repair#track-mail-in",
  print: "/3d-printing#quote",
  "print-status": "/3d-printing/track",
  workshops: "/training/workshops",
  academy: "/training-courses#enrollment",
} as const;

export function pixelDestination(topic: string) {
  return Object.hasOwn(pixelLinks, topic) ? pixelLinks[topic as keyof typeof pixelLinks] : null;
}
