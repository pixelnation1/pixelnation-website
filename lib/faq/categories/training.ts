import type { EnrichedFaqItem } from "@/lib/faq/types";
import { SITE } from "@/lib/site";
import { CLASS_HOURS, PUBLIC_CLASS_CAPACITY, PUBLIC_COURSES, money } from "@/lib/training-program";
import { REPAIR_TRACK_REGISTRATION_POLICIES } from "@/lib/training-courses-page";

const [registration, cancellation] = REPAIR_TRACK_REGISTRATION_POLICIES.sections;
const levelOne = PUBLIC_COURSES.find(course => course.id === "practical-board-repair-intensive")!;

function faq(question: string, answer: string, label?: string, href?: string): EnrichedFaqItem {
  return { question, answer, ...(label && href ? { links: [{ label, href }] } : {}) };
}

export const TRAINING_FAQ_GROUPS = [
  {
    id: "start", title: "Choosing a class", items: [
      faq("Do I need soldering experience?", "Start with Level 1 if you’re new to a microscope. Basic device disassembly experience helps, but previous microsoldering is optional.", "Compare courses", "/training/why-us"),
      faq("What does hands-on training look like?", "You work at your own station with practice boards, guided exercises and a practical evaluation. We ask you to explain what you found and how you verified your work.", "Try the console exercise", "/training/why-us"),
      faq("Can I skip Level 1?", "Level 2 accepts equivalent microsoldering experience. Tell us about the connector work and board repairs you already perform so we can discuss placement."),
      faq("Which class covers console HDMI repair?", "Level 1 introduces connector work. The console masterclass expects Level 1 or comparable soldering and device disassembly experience.", "See console training", "/training-courses#game-console-board-repair"),
      faq("Can I start with data recovery?", "Advanced Mobile Data Recovery requires Level 2 or equivalent board diagnostic experience.", "Check prerequisites", "/training-courses#mobile-data-recovery"),
      faq("Can I book both levels together?", "The bootcamp combines two scheduled sessions. We verify space in both before confirming your booking.", "Review dates", "/training-courses#schedule"),
      faq("Can you train our shop staff?", "Tell us your team size, experience and the work you currently refer to another shop.", "Ask about private training", "/training-courses#custom-training"),
      faq("Is investigator training included?", "That is a separate track for verified law enforcement and authorized government investigative personnel.", "Investigator training", "/law-enforcement-training"),
    ],
  },
  {
    id: "visit", title: "Travel and equipment", items: [
      faq("Where and when do classes meet?", SITE.address.singleLine + ". Public class hours are " + CLASS_HOURS + "."),
      faq("How many people share a class?", "We limit scheduled public classes to " + PUBLIC_CLASS_CAPACITY + " students. Each student has an individual workstation."),
      faq("Do I bring my own tools?", "We provide equipment, practice boards and standard materials for public classes. Ask us before bringing personal tools.", "Explore the bench checklist", "/technician-resources"),
      faq("Can I bring a broken device?", "Ask us before bringing a device. Exercises use training materials. Please leave customer devices and private data at your shop."),
      faq("Are meals and hotels covered?", cancellation.paragraphs[2]),
      faq("How do I discuss accommodations?", "Contact us before booking to discuss access, seating or training materials. Please leave private medical details out of the enrollment form."),
      faq("Can a minor attend?", "A parent or guardian should contact us about eligibility and supervision before submitting student information or booking travel."),
    ],
  },
  {
    id: "booking", title: "Booking, payments and refunds", items: [
      faq("Does requesting a seat charge me?", registration.paragraphs[0], "Request a seat", "/training-courses#enrollment"),
      faq("What happens if a date is full?", "Select the full session and submit a waitlist request. We review openings before offering seats. A waitlist request does not reserve a seat."),
      faq("How much do I owe after a deposit?", "For example, a " + money(levelOne.deposit) + " Level 1 deposit leaves " + money(levelOne.price - levelOne.deposit) + " of the " + money(levelOne.price) + " tuition.", "See all balances", "/training/policies#balances"),
      faq("When is the balance due?", registration.paragraphs[1]),
      faq("Can I request a last-minute seat?", "You may request an available future session. Full tuition is due for bookings within 14 days. Wait for confirmation before traveling."),
      faq("Can I cancel or move my booking?", cancellation.paragraphs[0], "Read the full policy", "/training/policies"),
      faq("What if PixelNation changes the date?", cancellation.paragraphs[1]),
      faq("Can I use outside funding?", "Confirm eligibility with the funding provider and us before booking. Ask before relying on employer reimbursement or benefits."),
    ],
  },
  {
    id: "support", title: "Student support and privacy", items: [
      faq("What if I’m running late or miss a day?", "Call " + SITE.phone + " as soon as possible to discuss missed instruction. Check with us before assuming a make-up date is available."),
      faq("May I record a demonstration?", "Ask the instructor before recording. Keep classmates, customer information and other people’s work out of the recording."),
      faq("Will I be ready for paid repairs?", "That depends on the work and your independent practice. Use your instructor’s feedback to decide what to practice and which jobs to refer."),
      faq("Does enrollment start a TechLab subscription?", "No. TechLab has a separate free early-access list. Joining the list does not start billing.", "Explore TechLab", "/techlab"),
      faq("How do I correct my information?", "Email " + SITE.email + " with your course and date. Leave out passwords, payment card details and customer information.", "Student privacy", "/privacy-policy#academy"),
    ],
  },
];

export const TRAINING_FAQS: readonly EnrichedFaqItem[] = TRAINING_FAQ_GROUPS.flatMap(group => group.items);
