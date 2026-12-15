export type ResourceLink = { label: string; href: string };
export type Equipment = {
  name: string;
  priority: "Start here" | "Upgrade when needed";
  why: string;
  choose: string;
  example?: string;
  links?: ResourceLink[];
};
export type TechnicianGuide = {
  slug: string;
  title: string;
  summary: string;
  intro: string;
  image: string;
  imageAlt: string;
  equipment: Equipment[];
  mistakes: string[];
  course: string;
  sources: ResourceLink[];
};

export const RESOURCE_ROOT = "/technician-resources";
const lab: ResourceLink = { label: "iPad Rehab student lab equipment collection", href: "https://ipadrehab.store/collections/individual-station-with-lab-supplies" };
const starter: ResourceLink = { label: "iPad Rehab beginner equipment collection", href: "https://ipadrehab.store/collections/perfect-start-to-microsoldering-bundle-all-the-big-equipment" };
const diagnostics: ResourceLink = { label: "iPad Rehab diagnostic equipment collection", href: "https://ipadrehab.store/collections/diagnostic-tools-and-meters" };
const historical: ResourceLink = { label: "Jessa Jones's published equipment list (2021)", href: "https://www.youtube.com/watch?v=s91eKuViXio" };
const scope: ResourceLink = { label: "iPad Rehab microscope configuration", href: "https://ipadrehab.store/products/microscope-camera-bundle-for-students-only-does-not-ship" };
const esd: ResourceLink = { label: "EOS/ESD Association: control procedures", href: "https://www.esda.org/esd-overview/esd-fundamentals/part-3-basic-esd-control-procedures-and-materials/" };
const fumes: ResourceLink = { label: "HSE: soldering fume precautions", href: "https://www.hse.gov.uk/asthma/solderers.htm" };
const hakko: ResourceLink = { label: "Hakko FX-972 specifications", href: "https://hakkousa.com/products/soldering/soldering-stations/fx-972-dual-port-soldering-station.html" };
const quick: ResourceLink = { label: "QUICK 861DW specifications", href: "https://en.quick-global.com/proinfo/222.html" };
const fluke: ResourceLink = { label: "Fluke 115 specifications", href: "https://www.fluke.com/en-us/product/electrical-testing/digital-multimeters/fluke-115" };
const thermal: ResourceLink = { label: "P2 Pro specifications", href: "https://www.xinfrared.com/products/infiray_p2_pro_thermal_camera" };
const flux: ResourceLink = { label: "Chip Quik flux specifications", href: "https://chipquik.com/store/product_info.php?products_id=310001" };

export const RESOURCE_GUIDES: TechnicianGuide[] = [
  {
    slug: "bench-setup",
    title: "Build a microsoldering bench",
    summary: "Start with clear optics, a safe workstation and the essential hand tools. Add specialty equipment when your work calls for it.",
    intro: "A useful bench is built around visibility, repeatability and safe work. The basics pay for themselves long before a shelf full of specialty tools does.",
    image: "/images/repair-photos/microscope-repair-bench.webp",
    imageAlt: "Illustrative microscope-equipped electronics workbench",
    equipment: [
      { name: "Stereo microscope and lighting", priority: "Start here", why: "Magnification and depth perception help you inspect pads, pins and solder joints.", choose: "Prioritize optical clarity, a stable boom stand, useful working distance and adjustable illumination. A camera can wait if you don't need recording.", example: "iPad Rehab documents a simul-focal trinocular stereo scope, double-arm boom, ring light and 0.7× Barlow lens; its listed kit also has an HDMI camera. The page does not give a specific microscope model.", links: [scope] },
      { name: "Electrostatic discharge (ESD) controls", priority: "Start here", why: "Static control reduces the risk of damage to sensitive components.", choose: "Use an appropriate grounded static-dissipative work surface, ESD-safe hand tools and personnel grounding appropriate to the task. A heat-resistant silicone tray alone is not a grounded ESD station.", links: [esd] },
      { name: "Fume extraction and protective setup", priority: "Start here", why: "Soldering flux fumes require effective control at the source.", choose: "Choose suitable local extraction and filtration for the materials you use; follow safety data sheets, keep food away from the bench, and use appropriate eye protection. A desktop smoke absorber alone may not provide adequate control.", example: "The iPad Rehab lab list includes a Hakko smoke absorber; evaluate actual extraction effectiveness rather than relying on the brand alone.", links: [fumes] },
      { name: "Precision hand tools", priority: "Start here", why: "Good tools make disassembly and handling small parts more controlled.", choose: "Use correct-fit drivers, ESD-safe fine and angled tweezers, board supports, non-marring openers and labeled screw trays.", example: "2UUL precision screwdrivers, fine ESD-safe tweezers and a heat-resistant work mat appear on iPad Rehab's lab list.", links: [lab] },
      { name: "Practice boards and organization", priority: "Start here", why: "Scrap boards let you develop skills without risking customer property.", choose: "Keep sacrificial boards, component organizers and a separate area for incoming devices. Record the condition and work completed." },
      { name: "Camera and documentation setup", priority: "Upgrade when needed", why: "Recorded inspection helps with quality review, teaching and communicating damage.", choose: "Consider a compatible camera and monitor after you have good optics. Keep customer data and device identifiers out of public material." },
    ],
    mistakes: ["Buying a camera before investing in usable optics and working distance.", "Treating a silicone mat as the complete ESD protection system.", "Skipping extraction and practicing on a customer's first difficult board."],
    course: "Level 1 — Practical Microsoldering & Connector Repair",
    sources: [lab, scope, esd, fumes],
  },
  {
    slug: "diagnostic-tools",
    title: "Diagnostic tools for board repair",
    summary: "Choose tools that help you narrow down a fault before you decide whether a component needs replacement.",
    intro: "A meter and a repeatable troubleshooting process matter more than a large collection of testers. These tools support trained technicians; they do not replace an understanding of the device and its electrical limits.",
    image: "/images/repair-photos/laptop-motherboard-repair.webp",
    imageAlt: "Illustrative exposed laptop motherboard undergoing inspection",
    equipment: [
      { name: "Digital multimeter", priority: "Start here", why: "A meter supports unpowered resistance and continuity checks and appropriate voltage measurements.", choose: "Look for stable readings, diode mode and replaceable fine probes. Select a meter rated for the work and learn correct measurement practices.", example: "Fluke 115 appears in Jessa Jones's 2021 equipment list; iPad Rehab's current collection also offers a lower-cost meter with fine leads without naming its model in the collection listing.", links: [fluke, diagnostics] },
      { name: "Regulated DC bench power supply", priority: "Start here", why: "A suitable regulated supply helps trained technicians observe current behavior under controlled conditions.", choose: "Look for fine voltage/current adjustment, current limiting, a readable display and protected leads. Use only within documented device limits and with appropriate training.", example: "iPad Rehab's public lab list includes a DC power supply and device-specific iBoot power connector harness.", links: [lab] },
      { name: "USB current meter and known-good cables", priority: "Start here", why: "Useful for observing charging behavior without treating a single reading as a diagnosis.", choose: "Choose compatible connectors and protocol support for your devices. Keep known-good cables and charging accessories.", example: "USB-C ammeters are listed in the iPad Rehab diagnostic collection.", links: [diagnostics] },
      { name: "Thermal camera", priority: "Upgrade when needed", why: "Close-up thermal imaging can assist a trained technician investigating unusual heating on a board.", choose: "Check close-focus ability, phone connector and app compatibility, and whether a macro lens is included. Thermal patterns are clues, not proof of the failed part.", example: "InfiRay P2 Pro is listed in the current iPad Rehab lab collection. Verify the version matches the phone you will use.", links: [thermal, lab] },
      { name: "Board reference software", priority: "Upgrade when needed", why: "Legitimate model-specific diagrams and boardviews can help a trained technician identify components and circuits.", choose: "Check supported models and revisions, licensing and renewal costs. Do not assume a boardview matches every variant.", example: "ZXW is listed in iPad Rehab's diagnostics collection. Obtain authorized access and verify coverage before buying.", links: [diagnostics] },
      { name: "Model-specific test fixtures", priority: "Upgrade when needed", why: "Matching test fixtures can support specialized assessment where ordinary checks are not enough.", choose: "Confirm exact device model and board revision, fixture compatibility and the skills needed.", example: "iSocket split-board fixtures and iBridge flexes appear in iPad Rehab's diagnostic catalog; these are specialized, not general starter tools.", links: [diagnostics] },
    ],
    mistakes: ["Diagnosing a device based on one charging-current reading alone.", "Buying a thermal camera before learning how to use a meter.", "Using incompatible test fixtures or powering an unknown or damaged board without appropriate evaluation."],
    course: "Level 2 — Advanced Board Repair & Diagnostics",
    sources: [diagnostics, lab, historical, fluke, thermal],
  },
  {
    slug: "microsoldering-tools",
    title: "Soldering and hot-air equipment",
    summary: "Compare the core rework tools, consumables and specialty upgrades used in modern training labs.",
    intro: "Good rework tools offer repeatable control and readily available replacement parts. An accessible starter station is a better investment than specialty accessories you are not ready to use.",
    image: "/images/repair-photos/circuit-board-microsoldering.webp",
    imageAlt: "Illustrative close-up of board-level soldering",
    equipment: [
      { name: "Temperature-controlled soldering station", priority: "Start here", why: "A suitable iron supports small-joint work with an appropriate tip and repeatable thermal performance.", choose: "Choose a station with readily available tips, temperature control, a stable holder and an appropriate grounded tip. Check the total cost of compatible handpieces and tips.", example: "Hakko FX-972 dual-port station with standard iron and compatible micro hot tweezers. The iPad Rehab store describes its bundle as FM972-010; Hakko's manufacturer model is FX-972 / part FX972-010.", links: [hakko, lab] },
      { name: "Hot-air rework station", priority: "Start here", why: "A controllable rework station supports trained surface-mount and connector work.", choose: "Compare airflow control, available nozzles, heat stability, serviceability and the correct US supply voltage. No single setting is safe for every board.", example: "Atten ST-862D (120 V version) is on iPad Rehab's public lab list; QUICK 861DW appears in its starter collection as used equipment. Compare new and supported options before purchasing.", links: [lab, starter, quick] },
      { name: "Flux, solder, wick and consumables", priority: "Start here", why: "Appropriate consumables support consistent rework and cleanup.", choose: "Select materials suited to the assembly and process; buy from a reputable supplier, read safety data sheets, and follow handling and cleaning instructions.", example: "Chip Quik no-clean tack flux is one example in the iPad Rehab starter collection. Select the formulation appropriate to your process.", links: [flux, starter] },
      { name: "Board holders and work supports", priority: "Start here", why: "Stable support helps reduce movement and unintended stress on the board.", choose: "Choose stable, heat-compatible fixtures for the actual board geometry. Avoid fixtures that pinch components or flex the assembly." },
      { name: "Micro hot tweezers", priority: "Upgrade when needed", why: "Paired heated tips can assist trained technicians with small two-terminal components.", choose: "Match handpiece and tip series to your station. Start with an iron and practice basic techniques first.", example: "Hakko FX-9706 micro soldering tweezers are an option for the FX-972 station.", links: [hakko] },
      { name: "Preheater and model-specific rework fixtures", priority: "Upgrade when needed", why: "Specialized equipment supports specific advanced board assemblies after suitable training.", choose: "Check supported models, heat management requirements and accessory compatibility. Do not assume a universal fixture is suitable for every board.", example: "Sunshine preheater and iSocket fixtures are examples found in iPad Rehab's public diagnostics list.", links: [diagnostics] },
    ],
    mistakes: ["Choosing equipment solely on wattage or advertised maximum temperature.", "Buying specialty split-board tools before training in fundamental rework and inspection.", "Reusing questionable consumables or bypassing appropriate extraction and safety procedures."],
    course: "Level 1 — Practical Microsoldering & Connector Repair and Level 2 — Advanced Board Repair & Diagnostics",
    sources: [lab, starter, diagnostics, hakko, quick, fumes],
  },
];

export const RESOURCE_LINKS = [
  ...RESOURCE_GUIDES.map(g => ({ label: g.title, href: RESOURCE_ROOT + "/" + g.slug })),
  { label: "Suppliers & learning links", href: RESOURCE_ROOT + "/suppliers" },
  { label: "Bench checklist", href: RESOURCE_ROOT + "/bench-checklist" },
];

export const SUPPLIER_GROUPS = [
  { title: "Device parts and repair tools", items: [
    { name: "MobileSentrix", use: "Device-specific parts, hand tools and microsoldering supplies.", href: "https://www.mobilesentrix.com/repair-tools/microsoldering" },
    { name: "Injured Gadgets", use: "Repair parts, precision tools and equipment for phone and console repair.", href: "https://www.injuredgadgets.com/tools-equipment" },
    { name: "iFixit", use: "Precision toolkits, parts and repair guides.", href: "https://www.ifixit.com/Store" },
    { name: "iPad Rehab equipment reference", use: "Compare the publicly listed microsoldering student-lab equipment and diagnostic supplies.", href: lab.href },
  ] },
  { title: "Components and equipment manufacturers", items: [
    { name: "DigiKey", use: "Electronic components, datasheets, connectors and test equipment.", href: "https://www.digikey.com/en/" },
    { name: "Mouser Electronics", use: "Electronic components, manufacturer documentation and tools.", href: "https://www.mouser.com/" },
    { name: "Hakko USA", use: "Soldering stations, compatible handpieces, tips and documentation.", href: "https://hakkousa.com/products/soldering.html" },
    { name: "QUICK", use: "Hot-air and rework station product documentation.", href: quick.href },
    { name: "Chip Quik", use: "Flux and other electronics rework consumables.", href: flux.href },
    { name: "Fluke", use: "Test instruments and manufacturer documentation.", href: fluke.href },
  ] },
  { title: "Learning and safety references", items: [
    { name: "iFixit repair guides", use: "Model-specific repair and disassembly guides.", href: "https://www.ifixit.com/Guide/" },
    { name: "Apple Self Service Repair", use: "Official repair manuals and supported self-service options for eligible Apple products.", href: "https://support.apple.com/self-service-repair" },
    { name: "EOS/ESD Association", use: "Fundamentals of static-control work areas and procedures.", href: esd.href },
    { name: "Health and Safety Executive", use: "Solder-flux fume risks and control guidance.", href: fumes.href },
  ] },
];

export const BENCH_CHECKLIST = [
  { title: "Essential workstation", items: ["Stable, well-lit work surface", "Appropriate grounded ESD setup", "Suitable local fume extraction and eye protection", "Stereo microscope and adjustable lighting", "Precision drivers, ESD-safe tweezers and opening tools", "Board holders, screw trays and labeled storage", "Practice boards"] },
  { title: "Soldering and diagnostics", items: ["Temperature-controlled iron and suitable tips", "Controlled hot-air station and nozzles", "Appropriate solder, flux, wick and cleaning supplies", "Multimeter and fine leads", "Regulated DC power supply and compatible test leads", "USB current meter and known-good accessories"] },
  { title: "Specialty upgrades as your work grows", items: ["Microscope camera and monitor", "Close-focus thermal camera", "Micro hot tweezers compatible with your station", "Licensed board reference software", "Model-specific test jigs and appropriate preheater"] },
];

export const RESOURCE_DISCLOSURE = "These are independently researched examples and selection criteria, informed by iPad Rehab’s publicly listed lab equipment and published recommendations. They are not a claim that PixelNation owns, uses, or has tested every listed model. PixelNation is not affiliated with or endorsed by iPad Rehab. A listing does not imply an endorsement, sponsorship or manufacturer partnership. Supplier and product purchase links are intentionally withheld for now. Research source titles are identified for transparency; educational and safety references may link directly to their publishers.";
