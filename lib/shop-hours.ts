import { SITE } from "@/lib/site";

const localClock = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago", weekday: "long", year: "numeric", month: "2-digit",
  day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

const closures: Record<string, string> = {
  "2026-12-25": "Christmas Day",
  "2027-01-01": "New Year’s Day",
};

export function shopHoursAt(instant: Date) {
  const parts = Object.fromEntries(localClock.formatToParts(instant).map(({ type, value }) => [type, value]));
  const date = [parts.year, parts.month, parts.day].join("-");
  const time = [parts.hour, parts.minute].join(":");
  const hours = SITE.businessHours.find(row => row.dayOfWeek.some(day => day === parts.weekday));
  const holiday = closures[date];
  const holidayNote = date >= "2026-12-01" && date <= "2027-01-01"
    ? "Holiday hours: closed Dec 25 and Jan 1. Regular hours on both eves."
    : "";
  if (holiday || !hours || hours.display === "Closed") {
    return { label: holiday ? `Closed today for ${holiday}` : "Closed today", holidayNote };
  }
  const open = time >= hours.opens && time < hours.closes;
  return { label: `${open ? "Open now" : "Closed now"} · Today ${hours.display} CT`, holidayNote };
}
