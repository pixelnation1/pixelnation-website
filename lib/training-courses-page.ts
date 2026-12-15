import { PUBLIC_CLASS_CAPACITY as GROUP_CLASS_CAPACITY, PUBLIC_COURSES, money } from "@/lib/training-program";
import { SITE } from "@/lib/site";

export const TRAINING_COURSES_METADATA = {
  title: "Microsoldering Training Courses & Pricing | PixelNation",
  description:
    "Explore PixelNation microsoldering and board repair training courses, pricing, and hands-on instruction options. Learn advanced diagnostics and real-world repair skills.",
  path: "/training-courses",
  canonical: "https://www.pixelnation.co/training-courses",
} as const;

export type TrainingCourse = {
  id: string;
  name: string;
  track: string;
  skillLevel: string;
  duration: string;
  /** Optional public schedule; omit on Investigator Track courses. */
  schedule?: string;
  price: number;
  priceDisplay: string;
  priceNote?: string;
  badge?: string;
  featured?: boolean;
  restricted?: boolean;
  audience: string;
  summary: string;
  learn: readonly string[];
  handsOn?: readonly string[];
  comparison: {
    topicsCovered: string;
    handsOnPractice: string;
    recommendedExperience: string;
  };
};

export const REPAIR_TRACK_COURSES: readonly TrainingCourse[] = PUBLIC_COURSES.map((course) => ({
  id: course.id, name: course.name, track: "Repair Track", skillLevel: course.skillLevel,
  duration: course.days + " days / " + course.days * 7 + " instructional hours",
  price: course.price, priceDisplay: money(course.price), priceNote: "Per student",
  audience: course.audience, summary: course.summary,
  learn: course.outcomes,
  comparison: {
    topicsCovered: course.curriculum.map(([day]) => day).join("; "),
    handsOnPractice: course.outcomes.join(" "),
    recommendedExperience: course.prerequisite,
  },
}));

/** Repair Track / Practical Board Repair Intensive only. */
export const REPAIR_TRACK_INSTRUCTOR = {
  eyebrow: "About Your Instructor",
  name: "Nathan Jobe",
  paragraphs: [
    "Nathan Jobe has extensive hands-on experience in electronics repair, microsoldering, and board-level diagnostics.",
    "His professional training includes hands-on microsoldering instruction with Jessa Jones of iPad Rehab and board-level MacBook repair training with Louis Rossmann.",
    "Since that training, Nathan has spent years applying board-level diagnostic and microsoldering techniques to real customer devices including smartphones, tablets, laptops, game consoles, liquid-damaged electronics, and component-level board failures.",
  ],
  disclaimer:
    "This describes historical professional training only. Nathan Jobe and PixelNation are not currently affiliated with, endorsed by, sponsored by, or certified by Jessa Jones, iPad Rehab, Louis Rossmann, or their businesses.",
} as const;

export const INVESTIGATOR_TRACK_COURSES: readonly TrainingCourse[] = [
  {
    id: "investigator-level-1",
    name: "Level 1 – Device Disassembly & Microsoldering Fundamentals",
    track: "Investigator Track",
    skillLevel: "Professional",
    duration: "5 days",
    price: 3500,
    priceDisplay: "$3,500",
    priceNote: "Per student",
    restricted: true,
    audience:
      "Law enforcement personnel, government agencies, and other explicitly authorized government investigative personnel who require advanced device handling skills.",
    summary:
      "Foundational training in safe device handling and microsoldering with emphasis on preserving device integrity during repair and recovery workflows.",
    learn: [
      "Safe disassembly and reassembly procedures",
      "Port and connector replacement",
      "Foundational microsoldering techniques",
      "Handling torn pads, misalignment, and common challenges",
      "Best practices for maintaining device condition",
    ],
    comparison: {
      topicsCovered: "Disassembly, ports, foundational microsoldering, integrity",
      handsOnPractice: "Guided device-handling scenarios",
      recommendedExperience: "Professional investigator or agency role",
    },
  },
  {
    id: "investigator-level-2",
    name: "Level 2 – Board-Level Diagnostics",
    track: "Investigator Track",
    skillLevel: "Professional",
    duration: "5 days",
    price: 4000,
    priceDisplay: "$4,000",
    priceNote: "Per student",
    restricted: true,
    audience:
      "Authorized law enforcement or government personnel who completed Level 1 or equivalent experience and need structured board-level diagnostic capability.",
    summary:
      "Builds on foundational skills with focus on diagnosing and resolving complex board-level issues using structured troubleshooting and power/data circuit analysis.",
    learn: [
      "Advanced multimeter usage",
      "Faults in power and data circuits",
      "Structured troubleshooting methods",
      "Schematics and board-level analysis introduction",
      "DC power supplies for device evaluation",
    ],
    handsOn: ["Real-world fault scenarios and guided repair work"],
    comparison: {
      topicsCovered: "Diagnostics, power/data circuits, schematics, evaluation",
      handsOnPractice: "Real fault scenarios",
      recommendedExperience: "Level 1 or approved equivalent",
    },
  },
  {
    id: "investigator-level-3",
    name: "Level 3 – Advanced Board Work & Component Recovery",
    track: "Investigator Track",
    skillLevel: "Expert",
    duration: "5 days",
    price: 5000,
    priceDisplay: "$5,000",
    priceNote: "Per student",
    restricted: true,
    audience:
      "Authorized agency personnel ready for complex board-level repairs, precision component work, and advanced recovery scenarios.",
    summary:
      "Advanced course for complex board repairs and component-level recovery—non-standard layouts, precision removal/replacement, and high-stakes troubleshooting workflows.",
    learn: [
      "Advanced troubleshooting workflows",
      "Non-standard board layouts",
      "Precision component removal and replacement",
      "Advanced soldering techniques",
      "Complex repair and recovery scenarios",
    ],
    comparison: {
      topicsCovered: "Advanced recovery, components, complex boards",
      handsOnPractice: "Complex guided scenarios",
      recommendedExperience: "Level 2 or significant board-level background",
    },
  },
] as const;

/** Repair Track / Practical Board Repair Intensive only. Not used by Investigator Track. */
export const REPAIR_TRACK_REGISTRATION_POLICIES = {
  paymentNotice: "Request enrollment first. We confirm availability and send a Square invoice for your selected payment option. Your seat is reserved only after payment is received.",
  sections: [
    { title: "Registration & payment", paragraphs: [
      "A public class request is not a confirmed reservation and does not charge you. We review your request, confirm space and send a Square invoice for the deposit or full tuition.",
      "When you choose the deposit option, the amount is credited toward tuition. The remaining balance is due 14 days before the first day of training. Within 14 days, only full tuition is accepted. Unpaid balances may result in the seat being released after we contact you.",
      "Tuition includes the entire course, use of training equipment, practice boards and standard materials. Each public class is limited to six students. The bootcamp covers the selected Level 1 and Level 2 sessions; availability must be confirmed for both."
    ]},
    { title: "Cancellation & rescheduling", paragraphs: [
      "Students may cancel within seven days of paying their first invoice for a full refund, provided the first scheduled course is still at least 30 days away. After that grace period, payments are non-refundable. You may request a transfer to a future available class, subject to approval and availability.",
      "If PixelNation cancels or reschedules a class, registered students may transfer their payment or receive a full refund for the affected course. For a bootcamp, we will coordinate a transfer or refund for any unprovided training.",
      "Travel, lodging, meals and other personal expenses are not included. Please wait for written confirmation before purchasing non-refundable travel."
    ]},
    { title: "Before arriving", paragraphs: [
      "After your seat is confirmed, we send the course schedule, preparation and arrival information. Professional equipment is provided; you do not need to bring your own tools unless arranged in advance.",
      "Please review the course prerequisites and tell us your experience level on your request. Contact us if you need help selecting a course."
    ]},
  ],
} as const;

export const ALL_COURSES = [
  ...REPAIR_TRACK_COURSES,
  ...INVESTIGATOR_TRACK_COURSES,
] as const;

export const TRAINING_FORMAT_NOTES = [
  `Small group instruction (maximum ${GROUP_CLASS_CAPACITY} students)`,
  "Hands-on, guided repair work",
  "Individual workstation provided",
  "Real devices and boards used for training",
] as const;

export const PAYMENT_POLICY = {
  payment:
    "Investigator Track payment is required in full at registration unless an agency arrangement is approved. Public repair training offers deposit or full tuition by invoice.",
  government:
    "Government agencies: please call to arrange payment via check or money order.",
  investigatorCancellation:
    "One-week grace period for a full refund when the course date is more than 4 weeks away. After the grace period, cancellations may be refunded only if the seat can be filled; a $100 cancellation fee may apply. Rescheduling may be available based on availability if you cannot attend due to unforeseen circumstances.",
  afterRegistration:
    "After registering, you receive a confirmation email with schedule, location, and preparation information.",
} as const;

export const WHAT_STUDENTS_LEARN = [
  "Microsoldering fundamentals",
  "Board-level diagnostics",
  "Charging port replacement",
  "HDMI port repair",
  "Trace and pad repair",
  "Short circuit diagnosis",
  "Liquid damage recovery",
  "Component identification",
  "Tool setup and selection",
  "Real-world troubleshooting",
] as const;

export const WHO_SHOULD_ENROLL = [
  "Repair shop owners",
  "Technicians",
  "Beginners",
  "Entrepreneurs",
  "Electronics hobbyists",
  "Advanced technicians",
] as const;

export const COURSES_FAQ = [
  {
    question: "What experience level is required?",
    answer:
      "Level 1 requires no prior microsoldering experience; Level 2 and specialty courses have prerequisites. Investigator track levels expect prior skills as described on each course card. Contact us if you are unsure which course fits.",
  },
  {
    question: "Are the courses hands-on?",
    answer:
      "Yes. All courses focus on active participation, guided repair work, and real-world scenarios—not lecture-only instruction.",
  },
  {
    question: "What tools are used?",
    answer:
      "Students train with professional microscopes, soldering irons, hot air stations, multimeters, DC power supplies, thermal tools, and precision hand tools provided at individual workstations.",
  },
  {
    question: "Can I book private training?",
    answer:
      "Yes. PixelNation offers one-on-one instruction and customized courses for businesses and organizations. Contact us to discuss goals and scheduling.",
  },
  {
    question: "What is included in the course fee?",
    answer:
      "Tuition covers hands-on training, guided instruction, access to professional equipment during class, and practice boards/materials as specified. Public repair students may request a deposit or full-tuition invoice; remaining balances are due 14 days before training.",
  },
  {
    question: "How do I reserve my spot?",
    answer:
      `Request a seat through our training courses page or contact us at ${SITE.phone} or support@pixelnation.co. Seats are limited to ensure individual instruction.`,
  },
] as const;

export const AEO_ANSWERS = [
  {
    question: "How much does PixelNation microsoldering training cost?",
    answer:
      "Public repair training starts at $599. Level 2 is $1,299, console board repair is $699, and mobile data recovery is $999. A Level 1 + Level 2 bootcamp is $1,699.",
  },
  {
    question: "What is included in the training courses?",
    answer:
      "Courses include hands-on practice, diagnostics instruction, microsoldering techniques, and real-world repair workflows.",
  },
  {
    question: "Can I book private training?",
    answer:
      "Yes. PixelNation offers one-on-one and customized private training options.",
  },
] as const;
