export const manuals = [
  {sku:"console-video-v1", title:"No signal at the bench", category:"Console diagnostics", cents:999,
    intro:"Follow three no-video cases from intake to handoff. Decide when to quote a port and when to stop.",
    topics:["Intake interview", "Controlled comparisons", "Inspection and estimates", "Three case studies", "Verification record"]},
  {sku:"shop-pricing-v1", title:"Price the repair", category:"Shop operations", cents:1499,
    intro:"Build an estimate from actual bench time, overhead and rework. Practice with a worked quote and a monthly review.",
    topics:["Hourly cost", "Parts and rework", "Pricing for margin", "Outsource or train", "Quote worksheet"]},
] as const;
export type Manual = typeof manuals[number];
export const findManual = (sku: string) => manuals.find(item => item.sku === sku);
