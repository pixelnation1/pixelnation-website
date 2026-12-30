import type { Booking, Session } from "./catalog";
import type { Stock } from "./outreach";

type Lesson = {
  track: string;
  badge: string;
  prompts: string[];
  practice: string;
};
export const materials: Record<string, Lesson> = {
  "0114": {
    track: "Electronics",
    badge: "Solder joints",
    prompts: [
      "Sketch three practice joints. Which one has the smoothest transition from pad to lead?",
      "Mark any gaps or bridges on the sketch. What did the instructor notice?",
      "Which one change improved your last joint?",
    ],
    practice:
      "Label a sketch of a joint with the pad, lead and solder. Circle the areas you would inspect first.",
  },
  "0121": {
    track: "Electronics",
    badge: "Meter readings",
    prompts: [
      "Record the expected value and units for each of three training samples.",
      "Write down the actual readings and the meter setting used.",
      "Which reading points to an open connection? Explain your choice.",
    ],
    practice:
      "Make a three-column table for expected reading, observed reading and the difference. Compare the classroom samples.",
  },
  "0211": {
    track: "3D printing",
    badge: "Slicer basics",
    prompts: [
      "Sketch the first layer of your tag and mark where it touches the bed.",
      "Compare two slicer previews. Record print time and material for each.",
      "Which profile would you save for a second tag, and why?",
    ],
    practice:
      "Plan a set of three matching tags. Estimate total print time and filament using the slicer preview.",
  },
  "0225": {
    track: "3D printing",
    badge: "Deck box design",
    prompts: [
      "Record your sleeved deck’s width, height and depth in millimeters.",
      "Compare the deck with the internal dimensions of the sample box. How much room remains?",
      "Record the lid fit on two samples. Which version would you export?",
    ],
    practice:
      "Sketch a second version with room for a divider. Label each dimension that needs to change.",
  },
  "0304": {
    track: "Gaming hardware",
    badge: "Console care",
    prompts: [
      "Sketch the practice shell and map fastener positions.",
      "Trace the intake and exhaust path on your diagram.",
      "Compare the parts list with the reassembled practice unit. What needs another look?",
    ],
    practice:
      "Make a maintenance log with the date, visible dust, airflow obstructions and follow-up questions.",
  },
  "0325": {
    track: "Gaming hardware",
    badge: "Input testing",
    prompts: [
      "List the buttons and axes you tested and the expected input.",
      "Record any repeated, missing or drifting inputs before the demo.",
      "Compare the same inputs afterward. What evidence supports your conclusion?",
    ],
    practice:
      "Design a controller intake checklist a second tester can repeat without your help.",
  },
  "0415": {
    track: "Gaming hardware",
    badge: "Cartridge care",
    prompts: [
      "Record label, shell and contact condition on the practice cartridge.",
      "Write down the baseline test result and any visible changes.",
      "Record the repeat result and flag any unresolved issues.",
    ],
    practice:
      "Create a sample condition report that separates observations from suspected causes.",
  },
  "0429": {
    track: "Electronics",
    badge: "Precision placement",
    prompts: [
      "Sketch how the component should line up with the pads.",
      "Record one adjustment that improved visibility under the microscope.",
      "Compare your placement with the sample and note the instructor’s feedback.",
    ],
    practice:
      "Annotate a practice-board photo or sketch with alignment, orientation and inspection points.",
  },
  "0513": {
    track: "Business",
    badge: "Service estimates",
    prompts: [
      "Define one service and list what is included and excluded.",
      "Add parts, labor time, overhead and a rework allowance for a fictional job.",
      "Draft the estimate and explain when you would ask for further approval.",
    ],
    practice:
      "Write a sample three-item service menu. Use fictional details and compare the time each job requires.",
  },
  "0527": {
    track: "Business",
    badge: "Print pricing",
    prompts: [
      "Record grams, machine hours and finishing time for two sample prints.",
      "Add filament, labor, overhead and failed-print costs for each.",
      "Compare one custom item with a batch of five. Which costs are shared?",
    ],
    practice:
      "Draft a quote for five identical tags, showing setup cost separately from the price per item.",
  },
  "0617": {
    track: "Gaming hardware",
    badge: "PC components",
    prompts: [
      "Match the sample processor, board and memory using their specifications.",
      "Record case and cooler clearance and identify the source of each measurement.",
      "List what happened during the instructor-led boot test. Which observation helped isolate the fault?",
    ],
    practice:
      "Build a paper parts list. Mark every compatibility assumption that still needs checking.",
  },
  "0624": {
    track: "Electronics",
    badge: "Team circuits",
    prompts: [
      "Draw the classroom snap circuit and label the light, switch and power source.",
      "Switch roles. Have each partner explain the path in their own words.",
      "Which missing connection did you spot together? Draw it on the diagram.",
    ],
    practice:
      "Trade circuit drawings. Have each partner mark the path a closed switch would complete.",
  },
};
export function studentRecord(b: Booking, s: Session, now: number) {
  const ended = now >= Date.parse(s.start) + s.hours * 3600000;
  const earned =
    ended && b.state === "paid" && b.completed && b.attendance === "present";
  return {
    workshop: s.id,
    state: b.state,
    ended,
    earned,
    pass:
      b.state === "paid" && !ended && b.attendance !== "present"
        ? b.pass_id
        : undefined,
    attendance: b.attendance,
    expires: b.expires,
    request: b.request,
    resolution: b.resolution,
    recipient: earned
      ? [b.student, b.teen].filter(Boolean).join(" & ")
      : undefined,
  };
}
export type StudentRecord = ReturnType<typeof studentRecord>;
export function studentView(
  buyer: string,
  bookings: Booking[],
  catalog: Session[],
  stock: Stock[],
  now = Date.now(),
) {
  const records: StudentRecord[] = [];
  for (const s of catalog) {
    const matches = bookings.filter(
      (b) => b.buyer === buyer && b.workshop === s.id && b.state !== "closed",
    );
    const b = matches.find((b) => b.state !== "refunded") ?? matches.at(-1);
    if (b) records.push(studentRecord(b, s, now));
  }
  return {
    records,
    ids: catalog.map((s) => s.id),
    available: stock
      .filter(
        (x) =>
          !x.paused &&
          x.left > 0 &&
          catalog.some((s) => s.id === x.id && Date.parse(s.start) > now),
      )
      .map((x) => x.id),
  };
}
export type StudentView = ReturnType<typeof studentView> & { guest: boolean };

export function suggestions(
  view: StudentView,
  tracks: Record<string, string[]>,
  catalog: Session[],
) {
  const owned = view.records
    .filter((r) => r.state === "paid")
    .reverse()
    .sort((a, b) => Number(b.earned) - Number(a.earned));
  const open = (id: string) =>
    view.available.includes(id) &&
    !view.records.some((r) => r.workshop === id && r.state !== "refunded");
  const picks = new Map<string, string>();
  for (const r of owned)
    for (const id of tracks[r.workshop.slice(0, 4)] ?? []) {
      const slot = catalog.find((x) => x.id.slice(0, 4) === id && open(x.id));
      if (slot && !picks.has(slot.id))
        picks.set(slot.id, materials[r.workshop.slice(0, 4)].badge);
    }
  for (const s of catalog)
    if (
      open(s.id) &&
      s.capacity !== 3 &&
      !s.id.startsWith("0429") &&
      !picks.has(s.id)
    )
      picks.set(s.id, "");
  return Array.from(picks).slice(0, 2);
}
