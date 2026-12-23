export const steps = {
  Submitted: ["Received", "Returned"],
  Received: ["Diagnosing", "Returned"],
  Diagnosing: ["Quoted", "Unrepairable", "Returned"],
  Quoted: ["Approved", "Declined"],
  Approved: ["Repairing", "Returned"],
  Declined: ["Returned"],
  Repairing: ["Ready", "Unrepairable"],
  Ready: ["Returned"],
  Unrepairable: ["Returned"],
  Returned: [],
} as const;

export type Stage = keyof typeof steps;

export function choices(stage: Stage, admin: boolean): readonly string[] {
  return admin === (stage !== "Quoted") ? steps[stage] : [];
}

export function price(value: string) {
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(value)) return null;
  return Math.round(Number(value) * 100) || null;
}
