import { RepairTracker } from "@/components/RepairTracker";
import { SITE } from "@/lib/site";

const statusEmail =
  SITE.emailHref +
  "?subject=" +
  encodeURIComponent("Repair status request") +
  "&body=" +
  encodeURIComponent(
    "Hi PixelNation, could I get an update on my repair?\n\nTicket number (if available):\nName on ticket:\nDevice:",
  );

export function RepairStatusLink({ appliance = false }: { appliance?: boolean } = {}) {
  return (
    <details className="mt-2 text-sm">
      <summary className="w-fit cursor-pointer py-3 font-medium text-accent underline">
        {appliance ? "Check an appliance work order" : "Already dropped off a device?"}
      </summary>

      {appliance && <p>Use your RF code below. For appointment changes, call <a className="underline" href={SITE.phoneHref}>{SITE.phone}</a>. We come to you.</p>}
      <RepairStatusActions />
    </details>
  );
}

export function RepairStatusActions() {
  return (
    <>
      <RepairTracker preview={process.env.VERCEL_ENV !== "production"} />
      <p className="mt-5 border-t border-white/15 pt-4 text-sm text-muted">
        Need help? Have your name and device model handy.
      </p>
      <div className="flex flex-wrap gap-x-5 text-sm">
        <a
          className="inline-flex min-h-11 items-center text-accent underline"
          href={SITE.phoneHref}
        >
          Call for an update
        </a>
        <a
          className="inline-flex min-h-11 items-center text-accent underline"
          href={statusEmail}
        >
          Email the shop
        </a>
      </div>
    </>
  );
}
