export const sessions = [
  {
    id: "0114",
    name: "Introduction to Soldering",
    date: "2027-01-14",
    start: "2027-01-14T13:00:00-06:00",
    hours: 2,
    cents: 4999,
    capacity: 6,
    lesson:
      "Watch a soldering demo, practice on spare pads, then inspect three joints together.",
    outcome: "A labeled practice board and a joint inspection checklist.",
    kit: "Practice boards, irons, solder, extraction and eye protection.",
  },
  {
    id: "0121",
    name: "Multimeter Fundamentals",
    date: "2027-01-21",
    start: "2027-01-21T13:00:00-06:00",
    hours: 2,
    cents: 3999,
    capacity: 6,
    lesson:
      "Identify ports and settings. Compare known readings, then find an open connection.",
    outcome: "A worksheet with three readings and a diagnosis.",
    kit: "Meters, leads, loose components and low-voltage training kits.",
  },
  {
    id: "0211",
    name: "Introduction to 3D Printing",
    date: "2027-02-11",
    start: "2027-02-11T13:00:00-06:00",
    hours: 2,
    cents: 4999,
    capacity: 6,
    lesson:
      "Compare failed prints, slice a tag and rotate through two live printer demos.",
    outcome: "A saved slicer profile and a sample tag from the practice batch.",
    kit: "Two printers, sample failures, filament, slicer and prepared files.",
  },
  {
    id: "0225",
    name: "Design & Print a Deck Box",
    date: "2027-02-25",
    start: "2027-02-25T12:00:00-06:00",
    hours: 3,
    cents: 5999,
    capacity: 6,
    lesson:
      "Measure a deck, customize a template and test lid clearance on samples.",
    outcome:
      "A personalized STL file ready to print. Ask us about printing and pickup options.",
    kit: "CAD workstations, sleeved cards, sample boxes and test-fit pieces.",
  },
  {
    id: "0304",
    name: "Console Cleaning & Maintenance",
    date: "2027-03-04",
    start: "2027-03-04T13:00:00-06:00",
    hours: 2,
    cents: 4999,
    capacity: 6,
    lesson:
      "Map fasteners, compare airflow paths and clean a demonstration fan assembly.",
    outcome: "A maintenance checklist and a reassembled practice unit.",
    kit: "Unplugged training shells, fans, brushes, drivers and screw trays.",
  },
  {
    id: "0325",
    name: "Controller Repair",
    date: "2027-03-25",
    start: "2027-03-25T12:00:00-05:00",
    hours: 3,
    cents: 7999,
    capacity: 6,
    lesson:
      "Record inputs, inspect buttons and sticks, then compare results after reassembly.",
    outcome:
      "A before-and-after test log. Stick replacement is a demonstration.",
    kit: "Training controllers, test computer, opening tools and spare parts.",
  },
  {
    id: "0415",
    name: "Retro Cartridge Restoration",
    date: "2027-04-15",
    start: "2027-04-15T13:00:00-05:00",
    hours: 2,
    cents: 3999,
    capacity: 6,
    lesson:
      "Record a baseline test, inspect contacts, clean and retest. See how a cartridge battery works.",
    outcome: "A written condition report. We’ll work on practice cartridges.",
    kit: "Shop cartridges, game bits, test console and cleaning supplies.",
  },
  {
    id: "0429",
    name: "Introduction to Microsoldering",
    date: "2027-04-29",
    start: "2027-04-29T11:00:00-05:00",
    hours: 4,
    cents: 14999,
    capacity: 6,
    lesson:
      "Practice focusing and positioning, then place and inspect components with coaching.",
    outcome:
      "A sample board and feedback. Prior basic soldering experience recommended.",
    kit: "Microscopes, practice boards, tweezers, extraction and bench tools.",
  },
  {
    id: "0513",
    name: "Starting a Repair Business",
    date: "2027-05-13",
    start: "2027-05-13T12:00:00-05:00",
    hours: 3,
    cents: 9999,
    capacity: 6,
    lesson:
      "Pick a service, calculate job cost, draft a quote and role-play customer intake.",
    outcome: "A sample estimate and a first draft of a service menu.",
    kit: "Sample tickets, calculators, parts quotes and intake templates.",
  },
  {
    id: "0527",
    name: "3D Printing for Profit",
    date: "2027-05-27",
    start: "2027-05-27T12:00:00-05:00",
    hours: 3,
    cents: 7999,
    capacity: 6,
    lesson:
      "Cost two prints, include labor and failed jobs, then compare custom and batch pricing.",
    outcome: "A reusable pricing sheet and one sample customer quote.",
    kit: "Slicer estimates, sample prints, filament costs and pricing worksheets.",
  },
  {
    id: "0617",
    name: "Build Your Own Gaming PC",
    date: "2027-06-17",
    start: "2027-06-17T11:00:00-05:00",
    hours: 4,
    cents: 9999,
    capacity: 6,
    lesson:
      "Match parts, build in pairs, verify startup and work through a staged fault.",
    outcome:
      "A compatible parts list and boot checklist. Shop hardware stays in class.",
    kit: "Compatible shop PC kits, drivers, monitors, parts lists and ESD mats.",
  },
  {
    id: "0624",
    name: "Parent & Teen Electronics",
    date: "2027-06-24",
    start: "2027-06-24T13:00:00-05:00",
    hours: 2,
    cents: 6999,
    capacity: 3,
    lesson:
      "Build a light together, swap roles, then troubleshoot a missing connection.",
    outcome:
      "A circuit diagram and a team challenge sheet. Adult and teen attend together.",
    kit: "One battery-powered snap circuit kit per pair, switches and LED modules.",
  },
];
export type Session = (typeof sessions)[number];
export const templateId = (id: string) => id.slice(0, 4);
const localHour = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago",
  hourCycle: "h23",
  hour: "numeric",
});
export function resolveSession(id: string): Session | undefined {
  const source = sessions.find((s) => s.id === templateId(id));
  if (!source || source.id === id) return source;
  if (!/^\d{4}-\d{4}-\d{2}-\d{2}$/.test(id)) return;
  const date = id.slice(5);
  const probe = Date.parse(date + "T18:00:00Z");
  if (
    !Number.isFinite(probe) ||
    new Date(probe).toISOString().slice(0, 10) !== date
  )
    return;
  const start = new Date(
    probe + (15 - source.hours - Number(localHour.format(probe))) * 3600000,
  ).toISOString();
  return { ...source, id, date, start };
}
export function scheduleFor(stock: { id: string }[]) {
  return stock
    .map((x) => resolveSession(x.id))
    .filter((s): s is Session => !!s)
    .sort((a, b) => a.date.localeCompare(b.date));
}
export const money = (n: number) => "$" + (n / 100).toFixed(2);
export function when(s: Session) {
  return (
    new Date(s.start).toLocaleDateString("en-US", {
      timeZone: "America/Chicago",
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }) +
    " · " +
    { 2: "1 PM", 3: "Noon", 4: "11 AM" }[s.hours] +
    "–3 PM Central"
  );
}
export type Booking = {
  pass_id?: string;
  checked_at?: string;
  checked_by?: string;
  id: string;
  workshop: string;
  buyer: string;
  waiver?: string;
  signature?: string;
  promo?: string;
  gift?: boolean;
  invoice_id?: string;
  request?: string;
  resolution?: string;
  preparing?: string | null;
  email: string;
  student: string;
  teen: string;
  state: string;
  expires: string;
  cents: number;
  order_id: string | null;
  link_id: string | null;
  checkout_url: string | null;
  created_at: string;
  source?: string;
  followups?: boolean;
  stop_key?: string;
  notices: Record<string, string>;
  attendance: string;
  completed: boolean;
  refund: number;
};

export const waiver =
  "I understand that workshop activities may involve hot tools, sharp parts and electrical equipment. I accept the ordinary risks of participation and agree to follow staff directions, use required protective equipment and stop if I am unsure. To the extent permitted by law, I release PixelNation LLC from claims arising from those inherent risks. This does not waive rights that cannot be waived. I agree that typing my name is my electronic signature.";
export const slug = (s: Session) =>
  s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + s.date;
export const pathFor = (s: Session) => "/training/workshops/" + slug(s);
export const urlFor = (s: Session) => "https://www.pixelnation.co" + pathFor(s);
const stamp = (t: number) =>
  new Date(t).toISOString().replace(/[-:]/g, "").replace(".000", "");
export const schedule = (s: Session) => {
  const t = Date.parse(s.start);
  return { start: stamp(t), end: stamp(t + s.hours * 3600000) };
};
export function google(s: Session) {
  const d = schedule(s);
  return (
    "https://calendar.google.com/calendar/render?" +
    new URLSearchParams({
      action: "TEMPLATE",
      text: "PixelNation · " + s.name,
      dates: d.start + "/" + d.end,
      location: "22 E 5th Ave, Emporia, KS 66801",
      details: urlFor(s),
    })
  );
}
export type Promo = {
  code: string;
  percent: number;
  workshop: string;
  enabled: boolean;
};
