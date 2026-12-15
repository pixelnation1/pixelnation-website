import { centralToday, money } from "./training-program";

export const INVESTIGATOR_CAPACITY = 6;
export const INVESTIGATOR_HOURS = "9:00 AM–5:00 PM Central (one-hour lunch break)";
export const INVESTIGATOR_COURSES = [
  {
    "id": "investigator-level-1",
    "name": "Level 1 – Device Handling & Microsoldering",
    "shortName": "Level 1 – Foundational Training",
    "price": 1995,
    "skillLevel": "Foundational",
    "audience": "Verified law enforcement and authorized government personnel who are new to board-level work.",
    "prerequisite": "Professional agency affiliation; no prior microsoldering experience required.",
    "summary": "Foundational hands-on training in safe device handling, evidence-preserving repair practices and microsoldering on prepared training devices.",
    "outcomes": [
      "Document device condition and maintain evidence integrity.",
      "Practice safe disassembly, connector rework and visual inspection.",
      "Recognize when to stop and escalate a damaged device."
    ],
    "curriculum": [
      [
        "Evidence handling and bench safety",
        [
          "Scope of authorized hardware work, evidence intake and documentation",
          "Chain-of-custody principles and safe handling of fragile devices",
          "ESD protection and professional bench organization"
        ]
      ],
      [
        "Device disassembly and assessment",
        [
          "Safe mobile-device disassembly and reassembly",
          "Photographic documentation and condition assessment",
          "Identify damage, corrosion and signs that work should stop"
        ]
      ],
      [
        "Microsoldering fundamentals",
        [
          "Microscope use, heat control and soldering practice",
          "Training-board component handling and inspection",
          "Recognize common rework errors and avoid additional damage"
        ]
      ],
      [
        "Ports and connectors",
        [
          "Practice port and connector replacement on non-evidentiary boards",
          "Assess damaged pads and connector alignment",
          "Inspect and verify rework without altering evidence data"
        ]
      ],
      [
        "Practical assessment",
        [
          "Complete a guided training-device scenario",
          "Document findings, condition changes and escalation decisions",
          "Instructor feedback and evidence-preservation review"
        ]
      ]
    ]
  },
  {
    "id": "investigator-level-2",
    "name": "Level 2 – Board-Level Diagnostics",
    "shortName": "Level 2 – Board-Level Diagnostics",
    "price": 2495,
    "skillLevel": "Intermediate",
    "audience": "Verified government investigators and forensic personnel with foundational board repair skills.",
    "prerequisite": "Level 1 or equivalent microsoldering and device-handling experience.",
    "summary": "Develop structured diagnostic skills for physically damaged mobile devices while prioritizing evidence integrity and avoiding unnecessary board work.",
    "outcomes": [
      "Apply a systematic, evidence-preserving diagnostic workflow.",
      "Interpret schematics and evaluate physical power-circuit faults.",
      "Document repair decisions and verify device condition after hardware work."
    ],
    "curriculum": [
      [
        "Diagnostic planning",
        [
          "Review intake records, authorization boundaries and device condition",
          "Select appropriate diagnostic approaches and stop conditions",
          "Interpret board layouts, schematics and common components"
        ]
      ],
      [
        "Board-level measurements",
        [
          "Multimeter and power-supply measurements on prepared training boards",
          "Identify physical charging and power-related faults",
          "Record diagnostic observations and compare against reference boards"
        ]
      ],
      [
        "Liquid-damaged devices",
        [
          "Corrosion assessment and evidence-preserving handling decisions",
          "Recognize risks associated with powering damaged hardware",
          "Practice safe inspection and document treatment considerations"
        ]
      ],
      [
        "Data-preserving hardware repair",
        [
          "Evaluate component and connector repair options on authorized training hardware",
          "Choose interventions that minimize changes to device condition",
          "Inspect repair quality and recognize when specialist referral is warranted"
        ]
      ],
      [
        "Diagnostic challenge",
        [
          "Work through a prepared physical fault scenario",
          "Complete diagnostic and repair documentation",
          "Review evidence integrity, device condition and instructor feedback"
        ]
      ]
    ]
  },
  {
    "id": "investigator-level-3",
    "name": "Level 3 – Advanced Board Repair & Recovery",
    "shortName": "Level 3 – Advanced Recovery",
    "price": 2995,
    "skillLevel": "Advanced",
    "audience": "Verified government forensic personnel with established board-level diagnostic and precision rework experience.",
    "prerequisite": "Level 2 or equivalent advanced board-level experience; instructor review before acceptance.",
    "summary": "Advanced evidence-preserving hardware restoration and complex board troubleshooting on prepared devices, with a strong emphasis on risk assessment and documented professional judgment.",
    "outcomes": [
      "Evaluate complex physical board failures and recovery risks.",
      "Practice precision component work on non-evidentiary training boards.",
      "Document restoration outcomes and identify appropriate specialist referrals."
    ],
    "curriculum": [
      [
        "Complex board assessment",
        [
          "Review complex physical failure scenarios and device condition",
          "Assess evidence risks and plan minimal interventions",
          "Recognize board layouts and component-level failure patterns"
        ]
      ],
      [
        "Precision component repair",
        [
          "Practice precision rework and inspection on prepared boards",
          "Evaluate fragile assemblies and risk of further damage",
          "Review quality control and safe stopping points"
        ]
      ],
      [
        "Recovery-focused restoration",
        [
          "Assess hardware repair options for physically failed devices",
          "Practice recovery-oriented hardware restoration on authorized training devices",
          "Verify hardware functionality without bypassing access controls"
        ]
      ],
      [
        "Complex case exercises",
        [
          "Work through prepared multi-fault scenarios",
          "Maintain clear records of actions and observed changes",
          "Evaluate referral decisions for work outside training scope"
        ]
      ],
      [
        "Independent practical evaluation",
        [
          "Perform an evidence-preserving hardware assessment and restoration exercise",
          "Complete case-style documentation and verification",
          "Instructor review of skills, limitations and next steps"
        ]
      ]
    ]
  }
] as const;
export const INVESTIGATOR_SESSIONS = [
  {
    "id": "inv-l1-mar",
    "courseId": "investigator-level-1",
    "dates": "March 22–26, 2027",
    "start": "2027-03-22",
    "end": "2027-03-26"
  },
  {
    "id": "inv-l2-may",
    "courseId": "investigator-level-2",
    "dates": "May 3–7, 2027",
    "start": "2027-05-03",
    "end": "2027-05-07"
  },
  {
    "id": "inv-l3-jul",
    "courseId": "investigator-level-3",
    "dates": "July 26–30, 2027",
    "start": "2027-07-26",
    "end": "2027-07-30"
  },
  {
    "id": "inv-l1-sep",
    "courseId": "investigator-level-1",
    "dates": "September 13–17, 2027",
    "start": "2027-09-13",
    "end": "2027-09-17"
  },
  {
    "id": "inv-l2-nov",
    "courseId": "investigator-level-2",
    "dates": "November 8–12, 2027",
    "start": "2027-11-08",
    "end": "2027-11-12"
  }
] as const;

export const INVESTIGATOR_OPTIONS = INVESTIGATOR_SESSIONS.map(session => {
  const course = INVESTIGATOR_COURSES.find(item => item.id === session.courseId)!;
  return { ...session, name: course.name, price: course.price };
});
export const AGENCY_PAYMENT_OPTIONS = [
  { id: "agency-invoice", label: "Department / agency invoice" },
  { id: "purchase-order", label: "Government purchase order" },
  { id: "individual-payment", label: "Individual payment (after agency verification)" },
] as const;

export type InvestigatorRequest = {
  sessionId?: unknown;
  agency?: unknown;
  role?: unknown;
  attendees?: unknown;
  paymentOption?: unknown;
  attested?: unknown;
  notes?: unknown;
};

const cleanLine = (value: string) => value.replace(/\s+/g, " ").trim();

export function investigatorEnrollmentSummary(details: InvestigatorRequest, now = new Date()) {
  const option = INVESTIGATOR_OPTIONS.find(item => item.id === details.sessionId);
  const privateTraining = details.sessionId === "private-agency";
  const payment = AGENCY_PAYMENT_OPTIONS.find(item => item.id === details.paymentOption);
  if ((!privateTraining && (!option || option.start <= centralToday(now))) || !payment || details.attested !== true) return null;
  if (typeof details.agency !== "string" || !details.agency.trim() || details.agency.length > 160 ||
      typeof details.role !== "string" || !details.role.trim() || details.role.length > 100 ||
      typeof details.attendees !== "number" || !Number.isInteger(details.attendees) || details.attendees < 1 ||
      details.attendees > (privateTraining ? 50 : INVESTIGATOR_CAPACITY) ||
      typeof details.notes !== "string" || details.notes.length > 600) return null;
  return [
    "INVESTIGATOR TRAINING REQUEST — requires agency verification and availability confirmation",
    "Agency: " + cleanLine(details.agency),
    "Professional role: " + cleanLine(details.role),
    "Requested attendees: " + details.attendees,
    "Course: " + (option?.name ?? "Private / on-site agency training — quote requested"),
    ...(option ? ["Dates: " + option.dates, "Tuition per student: " + money(option.price), "Estimated total tuition: " + money(option.price * details.attendees)] : ["Dates and tuition to be determined with agency"]),
    "Requested payment method: " + payment.label,
    "Applicant attests to authorized agency affiliation; credentials must be verified independently before enrollment or invoicing. No seats are reserved and no payment has been taken.",
    details.notes.trim() ? "Scheduling / logistics notes (unverified): " + cleanLine(details.notes) : "",
  ].filter(Boolean).join("\n");
}

export const INVESTIGATOR_POLICY = {
  registration: "Enrollment is limited to verified law enforcement, government agencies and explicitly authorized government investigative personnel. PixelNation confirms agency affiliation, prerequisites and available seats before issuing an invoice or accepting an approved purchase order.",
  payment: "Tuition is payable in full after acceptance unless PixelNation approves a departmental invoice or government purchase-order arrangement. We also accept individual payment from verified participants. No payment is collected when an enrollment request is submitted.",
  cancellation: "A paid registration may be cancelled for a full refund within one week of registration when the course is more than four weeks away. After that grace period, a refund may be available only if the seat is filled; a $100 cancellation fee may apply. Rescheduling may be available, subject to approval and availability. If PixelNation cancels a course, we will offer a transfer or refund.",
  travel: "Training equipment and practice materials are included. Travel, lodging and meals are not included. Wait for written confirmation before making non-refundable travel arrangements.",
  scope: "Training uses prepared, authorized practice devices. We do not request case evidence, case identifiers, credentials, passwords or investigative records through this website. Instruction concerns lawful hardware repair and evidence-preserving practices; no accreditation or forensic certification is represented.",
} as const;
