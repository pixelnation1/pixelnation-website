// Public class catalog; shared by the training pages and server-side request validation.
export const PUBLIC_CLASS_CAPACITY = 6;
export const CLASS_HOURS = "9:00 AM–3:00 PM Central (one-hour lunch break)";
export const PUBLIC_INSTRUCTIONAL_HOURS_PER_DAY = 5;
export const PUBLIC_COURSES = [
  {
    "id": "practical-board-repair-intensive",
    "name": "Level 1 – Practical Microsoldering & Connector Repair",
    "shortName": "Level 1 Microsoldering",
    "skillLevel": "Beginner to intermediate",
    "days": 3,
    "price": 599,
    "deposit": 150,
    "summary": "Build confidence at the microscope and bring common connector repairs in-house. Start with the fundamentals, then practice charging ports, console HDMI ports, connector repairs and recovery from damaged pads.",
    "audience": "New and working technicians; no prior microsoldering experience required.",
    "prerequisite": "None; basic device disassembly experience is helpful.",
    "curriculum": [
      [
        "Microsoldering fundamentals",
        [
          "ESD and bench safety, microscope setup and tool selection",
          "Heat management, flux selection, tinning and solder behavior",
          "Through-hole and surface-mount component practice",
          "Multimeter continuity and diode-mode fundamentals"
        ]
      ],
      [
        "Ports and connectors",
        [
          "iPhone and iPad charging ports",
          "PS5 and Xbox HDMI port replacement",
          "FPC connector replacement and alignment",
          "Post-rework inspection and functional testing"
        ]
      ],
      [
        "Recovery and independent practice",
        [
          "Torn pads, jumpers and trace reconstruction",
          "Diagnose common connector-related failures",
          "Guided repair scenario and independent practical assessment",
          "Repair verification and shop workflow"
        ]
      ]
    ],
    "outcomes": [
      "Use soldering and hot-air equipment safely under a microscope.",
      "Practice connector rework and pad recovery on training boards.",
      "Inspect and test a completed repair."
    ]
  },
  {
    "id": "advanced-board-repair",
    "name": "Level 2 – Advanced Board Repair & Diagnostics",
    "shortName": "Level 2 Board Repair",
    "skillLevel": "Intermediate to advanced",
    "days": 5,
    "price": 1299,
    "deposit": 325,
    "summary": "Move beyond component swaps into structured board-level diagnosis. Practice isolating faults and repairing smartphone and tablet logic boards, with advanced split-board exercises.",
    "audience": "Working repair technicians with confident microsoldering fundamentals.",
    "prerequisite": "Level 1 or equivalent microsoldering experience.",
    "curriculum": [
      [
        "Understanding the board",
        [
          "Circuit fundamentals and component identification",
          "Schematics, boardviews and power rails",
          "Multimeter resistance and diode-mode interpretation",
          "ESD-safe inspection and diagnostic workflow"
        ]
      ],
      [
        "Fault isolation",
        [
          "Short-circuit detection and power rail troubleshooting",
          "DC power supply interpretation",
          "Thermal diagnostics and safe fault isolation",
          "Charging and no-power diagnostic scenarios"
        ]
      ],
      [
        "Component-level repair",
        [
          "Charging circuits and common IC failures",
          "Precision IC replacement and solder-joint inspection",
          "No-boot and no-power fault scenarios",
          "Jumper wire and trace repair practice"
        ]
      ],
      [
        "Complex board work",
        [
          "Split-layer board separation and reassembly practice",
          "Reballing techniques on practice boards",
          "Liquid-damage assessment and corrosion inspection",
          "Data-preserving repair decisions"
        ]
      ],
      [
        "Independent diagnostic challenge",
        [
          "Diagnose a prepared board fault",
          "Perform a guided repair and verify the result",
          "Instructor feedback and skills assessment",
          "Repair workflow, documentation and profitability"
        ]
      ]
    ],
    "outcomes": [
      "Use structured diagnostic tools to isolate board faults.",
      "Practice precision component replacement and split-board rework.",
      "Explain and verify a repair decision using diagnostic evidence."
    ]
  },
  {
    "id": "game-console-board-repair",
    "name": "Game Console Board Repair Masterclass",
    "shortName": "Game Console Board Repair",
    "skillLevel": "Intermediate",
    "days": 3,
    "price": 699,
    "deposit": 175,
    "summary": "Hands-on diagnosis and board repair for modern game consoles, including HDMI output faults, power symptoms and cooling-related problems.",
    "audience": "Repair technicians who want to offer more console board repairs.",
    "prerequisite": "Level 1 or equivalent soldering and device-disassembly experience.",
    "curriculum": [
      [
        "Console diagnosis and disassembly",
        [
          "PS5 and Xbox Series X/S board layouts and safe disassembly",
          "No-display and no-power fault isolation",
          "Multimeter testing and power circuit inspection",
          "Cooling assembly and thermal inspection"
        ]
      ],
      [
        "HDMI and connector work",
        [
          "HDMI port removal and replacement",
          "Inspect and restore damaged pads and traces",
          "HDMI circuit inspection and continuity checks",
          "Post-repair video-output verification"
        ]
      ],
      [
        "Power, cooling and troubleshooting",
        [
          "Power-related failures and schematic-based troubleshooting where documentation is available",
          "Overheating, fan and cooling-system assessment",
          "Prepared fault scenario and repair validation",
          "Instructor assessment and service workflow"
        ]
      ]
    ],
    "outcomes": [
      "Diagnose typical console HDMI and no-power symptoms.",
      "Practice port replacement and post-repair testing.",
      "Distinguish thermal, power and video-output faults."
    ]
  },
  {
    "id": "mobile-data-recovery",
    "name": "Advanced Mobile Data Recovery",
    "shortName": "Advanced Mobile Data Recovery",
    "skillLevel": "Advanced",
    "days": 3,
    "price": 999,
    "deposit": 250,
    "summary": "Learn data-preserving repair strategies for physically failed mobile devices. Focus on preventing further damage and restoring safe functionality for authorized data access.",
    "audience": "Experienced board repair technicians handling legitimate customer data-recovery cases.",
    "prerequisite": "Level 2 or equivalent board-level diagnostic experience.",
    "curriculum": [
      [
        "Data-preserving intake and diagnostics",
        [
          "Customer authorization, privacy and documentation",
          "Triage dead and liquid-damaged mobile devices",
          "Assess physical board condition and stop conditions",
          "Select a data-preserving diagnostic plan"
        ]
      ],
      [
        "Board restoration practice",
        [
          "Liquid damage inspection and cleaning concepts",
          "Diagnose no-power boards using prepared examples",
          "Practice selective component and connector repairs",
          "Evaluate when further work risks data loss"
        ]
      ],
      [
        "Recovery-focused workflow",
        [
          "Verify temporary board restoration on training devices",
          "Perform authorized recovery and preserve original data",
          "Document results, backups and secure handling",
          "Practical case review and instructor feedback"
        ]
      ]
    ],
    "outcomes": [
      "Assess recovery risks and choose data-preserving repair paths.",
      "Practice restoration of failed hardware on authorized training devices.",
      "Document recovery decisions and protect customer data."
    ]
  }
] as const;
export const PUBLIC_SESSIONS = [
  {
    "id": "level2-jan",
    "courseId": "advanced-board-repair",
    "dates": "January 25–29, 2027",
    "start": "2027-01-25",
    "end": "2027-01-29"
  },
  {
    "id": "level1-feb",
    "courseId": "practical-board-repair-intensive",
    "dates": "February 5–7, 2027",
    "start": "2027-02-05",
    "end": "2027-02-07"
  },
  {
    "id": "level2-mar",
    "courseId": "advanced-board-repair",
    "dates": "March 8–12, 2027",
    "start": "2027-03-08",
    "end": "2027-03-12"
  },
  {
    "id": "level1-apr",
    "courseId": "practical-board-repair-intensive",
    "dates": "April 9–11, 2027",
    "start": "2027-04-09",
    "end": "2027-04-11"
  },
  {
    "id": "level1-may",
    "courseId": "practical-board-repair-intensive",
    "dates": "May 6–8, 2027",
    "start": "2027-05-06",
    "end": "2027-05-08"
  },
  {
    "id": "console-may",
    "courseId": "game-console-board-repair",
    "dates": "May 21–23, 2027",
    "start": "2027-05-21",
    "end": "2027-05-23"
  },
  {
    "id": "level2-jun",
    "courseId": "advanced-board-repair",
    "dates": "June 7–11, 2027",
    "start": "2027-06-07",
    "end": "2027-06-11"
  },
  {
    "id": "recovery-jul",
    "courseId": "mobile-data-recovery",
    "dates": "July 16–18, 2027",
    "start": "2027-07-16",
    "end": "2027-07-18"
  }
] as const;
export type PublicCourse = (typeof PUBLIC_COURSES)[number];
export type PublicSession = (typeof PUBLIC_SESSIONS)[number];
export const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

export const ENROLLMENT_OPTIONS = [
  ...PUBLIC_SESSIONS.map((session) => {
    const course = PUBLIC_COURSES.find((item) => item.id === session.courseId)!;
    return { id: session.id, name: course.name, dates: session.dates, starts: session.start, price: course.price, deposit: course.deposit };
  }),
  { id: "bootcamp-spring", name: "Board Repair Bootcamp (Levels 1 + 2)", dates: "February 5–7 and March 8–12, 2027", starts: "2027-02-05", price: 1699, deposit: 425 },
  { id: "bootcamp-summer", name: "Board Repair Bootcamp (Levels 1 + 2)", dates: "April 9–11 and June 7–11, 2027", starts: "2027-04-09", price: 1699, deposit: 425 },
] as const;

export function balanceDueDate(start: string) {
  const date = new Date(start + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() - 14);
  return date.toISOString().slice(0, 10);
}
export function displayDate(date: string) {
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(date + "T12:00:00Z"));
}
export function centralToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const part = (type: string) => parts.find(item => item.type === type)?.value ?? "";
  return part("year") + "-" + part("month") + "-" + part("day");
}
export const REGISTRATION_VERSION = "academy-2026-12-23-v1";

export function enrollmentSummary(id: unknown, payment: unknown, notes: unknown, now = new Date(), waitlist = false) {
  const option = ENROLLMENT_OPTIONS.find((item) => item.id === id);
  if (!option || option.starts <= centralToday(now) || (payment !== "deposit" && payment !== "full") || typeof notes !== "string" || notes.length > 1000) return null;
  if (payment === "deposit" && centralToday(now) >= balanceDueDate(option.starts)) return null;
  return [
    waitlist ? "TRAINING WAITLIST — no reservation or invoice" : "TRAINING ENROLLMENT REQUEST — seat not yet reserved",
    "Course: " + option.name,
    "Dates: " + option.dates,
    "Tuition: " + money(option.price),
    waitlist ? "Payment preference if offered a seat: " + payment + " (recheck deadline)" : payment === "deposit" ? "Payment preference: " + money(option.deposit) + " deposit; " + money(option.price - option.deposit) + " balance due " + displayDate(balanceDueDate(option.starts)) : "Payment preference: full tuition (" + money(option.price) + ")",
    waitlist ? "Contact the student before moving to enrollment. Check both dates for a bootcamp." : "Please confirm availability before sending a Square invoice. For a bootcamp, confirm both sessions.",
    notes.trim() ? "Student experience / notes: " + notes.trim() : "",
  ].filter(Boolean).join("\n");
}
