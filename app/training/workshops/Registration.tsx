"use client";
import { capture } from "@/lib/workshops/outreach";
import { useState } from "react";
import {
  waiver,
  money,
  pathFor,
  type Session,
  type Promo,
} from "@/lib/workshops/catalog";
type Props = {
  s: Session;
  busy: boolean;
  act: (s: Session, a: string, p?: object) => Promise<boolean | undefined>;
};
export function Guest({ s, busy, act, next }: Props & { next?: string }) {
  const [addr, set] = useState("");
  return (
    <details>
      <summary>{next ? "Verify guest email" : "Continue as a guest"}</summary>
      <p>
        New or returning guest? Verify your email to register or manage your
        seat. No account needed.
      </p>
      {addr ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await act(s, "verify", {
              email: addr,
              pin: new FormData(e.currentTarget).get("pin"),
            });
          }}
        >
          <label>
            8-digit code sent to {addr}
            <input
              name="pin"
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]{8}"
              required
            />
          </label>
          <p>The code expires in 10 minutes.</p>
          <button disabled={busy}>Verify email</button>
          <button type="button" disabled={busy} onClick={() => set("")}>
            Change email or resend
          </button>
        </form>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const email = String(new FormData(e.currentTarget).get("email"));
            if (await act(s, "code", { email })) set(email);
          }}
        >
          <label>
            Email address
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              maxLength={254}
            />
          </label>
          <button disabled={busy}>Email me a code</button>
        </form>
      )}
      <p>
        <a href={"/login?next=" + encodeURIComponent(next ?? pathFor(s))}>
          Sign in with a PixelNation account
        </a>
      </p>
    </details>
  );
}
export function Signup({ s, busy, act, full }: { full: boolean } & Props) {
  const [code, set] = useState(""),
    [quote, price] = useState<number>(),
    [error, warn] = useState(""),
    [gift, toggle] = useState(false),
    [checking, pending] = useState(false);
  const pair = s.capacity === 3;
  return (
    <details>
      <summary>
        {full ? "Join waitlist" : "Register"} ·{" "}
        {pair ? "one adult and one teen" : "one seat"}
      </summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          if (
            String(f.get("signature")).trim() !== String(f.get("name")).trim()
          )
            return warn("Sign with the same name you entered above.");
          warn("");
          void act(s, "join", {
            name: f.get("name"),
            teen: f.get("teen"),
            signature: f.get("signature"),
            accepted: f.has("accepted"),
            consent: f.has("consent"),
            source: capture(),
            followups: f.has("followups"),
            wait: full,
            code,
            gift,
          });
        }}
      >
        <label>
          {pair ? "Parent or guardian name" : "Participant name"}
          <input
            name="name"
            minLength={2}
            maxLength={80}
            required
            autoComplete="name"
          />
        </label>
        {pair && (
          <label>
            Teen’s first name
            <input name="teen" required maxLength={50} />
          </label>
        )}
        <label>
          Promo code (optional)
          <input
            disabled={checking}
            value={code}
            maxLength={24}
            onChange={(e) => {
              set(e.target.value.toUpperCase().trim());
              price(undefined);
              warn("");
            }}
          />
        </label>
        {code && (
          <button
            type="button"
            disabled={checking || busy}
            onClick={async () => {
              pending(true);
              warn("");
              try {
                const r = await fetch("/api/workshops", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    action: "quote",
                    workshop: s.id,
                    code,
                  }),
                });
                const v = await r.json();
                if (!r.ok) throw Error(v.error);
                price(v.cents);
              } catch (e) {
                warn((e as Error).message);
              } finally {
                pending(false);
              }
            }}
          >
            Apply code
          </button>
        )}
        {quote !== undefined && (
          <p>Discount applied · Save {money(s.cents - quote)}</p>
        )}
        <label>
          <input
            type="checkbox"
            checked={gift}
            onChange={(e) => toggle(e.target.checked)}
          />{" "}
          Use a PixelNation Square gift card
        </label>
        {gift && (
          <p>
            Pay on a Square invoice using your gift card. Return here to check
            your registration.
          </p>
        )}
        <p>
          {full
            ? "Free to join. If a place opens, we’ll email you. Pay within 24 hours or before class starts, whichever comes first."
            : "Your seat is held for up to 30 minutes. Payment confirms your booking."}
        </p>
        <b>Workshop risk acknowledgment and release</b>
        <p>{waiver}</p>
        <label>
          <input name="accepted" type="checkbox" required /> I accept this
          release.{" "}
          {pair && "I am the parent or guardian and will attend with my teen."}
        </label>
        <label>
          Electronic signature · repeat your full name
          <input name="signature" autoComplete="off" required maxLength={80} />
        </label>
        <label>
          <input type="checkbox" name="consent" required /> Email me
          registration notices and reminders. I’ve read the{" "}
          <a href="/training/policies#workshops" target="_blank">
            workshop terms
          </a>
          .
        </label>
        <label>
          <input name="followups" type="checkbox" /> Optional · After I attend,
          email me a review invitation and a related workshop suggestion. I can
          unsubscribe anytime.
        </label>
        {error && <p aria-live="polite">{error}</p>}
        <p>
          {full ? "Price if offered a seat" : "Total"} ·{" "}
          {money(quote ?? s.cents)}
          {pair ? " per pair" : ""}
        </p>
        <button disabled={checking || busy || (!!code && quote === undefined)}>
          {busy
            ? "Working…"
            : full
              ? "Join waitlist"
              : gift
                ? "Open Square invoice"
                : "Pay with Square"}
        </button>
      </form>
    </details>
  );
}
export function Codes({ s, act, busy, promos }: Props & { promos: Promo[] }) {
  return (
    <details>
      <summary>Promo codes</summary>
      <p>
        Each code applies only to this date until disabled. Existing prices stay
        locked.
      </p>
      {promos
        .filter((p) => p.workshop === s.id)
        .map((p) => (
          <p key={p.code}>
            {p.code} · {p.percent}% off{" "}
            <button
              disabled={busy}
              onClick={() => act(s, "promo", { ...p, enabled: !p.enabled })}
            >
              {p.enabled ? "Disable" : "Enable"}
            </button>
          </p>
        ))}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget,
            f = new FormData(form);
          if (
            await act(s, "promo", {
              create: true,
              enabled: true,
              code: f.get("code"),
              percent: Number(f.get("percent")),
            })
          )
            form.reset();
        }}
      >
        <label>
          New code
          <input name="code" pattern="[A-Za-z0-9_\-]{3,24}" required />
        </label>
        <label>
          Percent off
          <input name="percent" type="number" min={1} max={90} required />
        </label>
        <button disabled={busy}>Create code</button>
      </form>
    </details>
  );
}
