export const APPLIANCE_SERVICE_CALL = 89;

export const APPLIANCE_SERVICES = [
  { slug: "refrigerator-freezer", name: "Refrigerator & freezer", short: "Refrigerator or freezer", description: "Cooling problems, frost buildup, leaks and temperature fluctuations.", symptoms: ["Refrigerator not cooling", "Freezer not freezing", "Excess frost or ice buildup", "Water leaking", "Unusual noise", "Ice maker not working"], assessment: "We evaluate temperature readings, airflow, sensors, fans, defrost components and electronic controls before recommending repairs." },
  { slug: "washer", name: "Washer", short: "Washer", description: "Front-load and top-load washing machine diagnostics and repair.", symptoms: ["Won’t start", "Won’t drain", "Won’t spin", "Leaking water", "Excessive vibration or noise", "Error code or cycle interruption"], assessment: "We check the affected cycle and evaluate drainage, water inlet components, door or lid locks, drive systems and controls.", image: "/images/repair-photos/washing-machine.webp", imageAlt: "Front-loading washing machine" },
  { slug: "dryer", name: "Dryer", short: "Dryer", description: "Dryers that won’t heat, tumble or complete a cycle.", symptoms: ["No heat", "Not turning or tumbling", "Clothes taking too long to dry", "Won’t start", "Unusual noise", "Shuts off during cycle"], assessment: "We evaluate heating, temperature sensing, airflow, drum operation and control components. Tell us whether the unit is electric or gas so we can confirm eligibility." },
  { slug: "oven-range", name: "Oven & range", short: "Oven or range", description: "Cooking appliance heating, temperature and control issues.", symptoms: ["Oven won’t heat", "Temperature is inconsistent", "Burner not working", "Control panel not responding", "Door or latch issue", "Error code"], assessment: "We investigate temperature sensors, heating circuits, switches and electronic controls as appropriate to the model. Tell us whether your appliance is gas or electric before scheduling." },
  { slug: "dishwasher", name: "Dishwasher", short: "Dishwasher", description: "Drainage, cleaning, leaking and cycle problems.", symptoms: ["Not draining", "Dishes aren’t getting clean", "Leaking", "Won’t start", "Not filling", "Stops during cycle"], assessment: "We assess drainage, circulation, water inlet, door switches and controls based on the symptoms." },
  { slug: "microwave", name: "Microwave", short: "Microwave", description: "Heating, door, display and control issues on eligible units.", symptoms: ["No heat", "Won’t turn on", "Turntable not rotating", "Door or latch issue", "Display or controls not working"], assessment: "We evaluate the model and fault to determine whether the unit is eligible for repair, before arranging service." },
  { slug: "ice-maker", name: "Ice maker", short: "Ice maker", description: "Ice production, dispensing and water supply problems.", symptoms: ["Not making ice", "Ice cubes are small or irregular", "Not dispensing", "Leaking", "Ice buildup"], assessment: "We evaluate water supply, temperature, ice-making components and controls for the specific model." },
  { slug: "garbage-disposal", name: "Garbage disposal", short: "Garbage disposal", description: "Disposal units that jam, leak or stop operating.", symptoms: ["Won’t turn on", "Humming or jamming", "Leaking", "Unusual noise", "Stops during operation"], assessment: "We review the symptoms and model to determine the appropriate repair or replacement recommendation." },
  { slug: "control-board", name: "Appliance control board", short: "Appliance control board", description: "Electronic and board-level diagnostics for eligible appliances.", symptoms: ["Blank or unresponsive display", "Intermittent operation", "Recurring error codes", "Relays or outputs not operating", "Suspected control board failure"], assessment: "We evaluate the appliance’s electronics and determine whether board-level repair is appropriate. Please tell us the appliance type, model and any previous diagnoses; leave the board installed for our on-site assessment." },
  { slug: "other", name: "Other household appliance", short: "Other or unsure", description: "Not sure what category fits? Ask us about your model.", symptoms: ["Won’t start", "Not operating normally", "Error code", "Other symptoms"], assessment: "We review the model and symptoms to confirm whether we can service the appliance and the best way to proceed." },
] as const;

export type ApplianceService = (typeof APPLIANCE_SERVICES)[number];

export function getApplianceService(slug: unknown) {
  return typeof slug === "string" ? APPLIANCE_SERVICES.find(item => item.slug === slug) : undefined;
}

export function applianceRequestHref(slug?: string) {
  return "/appliance-repair/request" + (getApplianceService(slug) ? "?appliance=" + encodeURIComponent(slug!) : "");
}

export const APPLIANCE_BRANDS = ["Whirlpool", "Maytag", "GE", "GE Profile", "Samsung", "LG", "Frigidaire", "KitchenAid", "Bosch", "Amana", "Kenmore", "Electrolux", "Speed Queen", "Other / not sure"] as const;

export const APPLIANCE_SERVICE_FEE_COPY = "$89 on-site service-call fee. We come to your home or business; appliances are not accepted at our shop. Parts and repair labor are quoted separately after evaluation. We confirm service availability, location and timing before your appointment.";
