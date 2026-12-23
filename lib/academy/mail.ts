import "server-only";
import { balanceDueDate } from "@/lib/training-program";
import { optionFor } from "./dashboard";

type Notice = {
  stage: "inquiry" | "waitlisted" | "confirmed";
  id: string;
  optionId: string;
  address?: string;
  paidCents?: number;
};

export async function sendStudentNotice(input: Notice): Promise<boolean> {
  const key = process.env.PIXELNATION_CONTACT_KEY?.trim();
  const option = optionFor(input.optionId);
  if (process.env.VERCEL_ENV !== "production" || !key || !option ||
      !input.address || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(input.address)) return false;
  try {
    const response = await fetch("https://systemarc-assistant.vercel.app/api/pixelnation-contact", {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(16000),
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ academy: {
        address: input.address, stage: input.stage, course: option.name, dates: option.dates,
        reference: "PN-" + input.id.toUpperCase(), due: balanceDueDate(option.starts),
        balance: input.stage === "confirmed" ? option.price * 100 - (input.paidCents ?? 0) : 0,
      } }),
    });
    return response.status === 202 && response.headers.get("x-pn-academy") === "accepted";
  } catch { return false; }
}
