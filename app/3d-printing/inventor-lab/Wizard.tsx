"use client";
import { useRef, useState } from "react";
import {
  classify,
  dollars,
  path,
  purposes,
  ref,
  services,
  version,
  type Summary,
} from "@/lib/inventor/catalog";
import s from "./lab.module.css";
async function request(body: object): Promise<Summary> {
  const res = await fetch("/api/inventor-lab", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok || !data.id)
    throw Error(data.error || "Please retry or call the shop.");
  return data;
}
function Status({ job }: { job: Summary }) {
  return (
    <div className={s.note} role="status">
      <b>
        {ref(job.id)} · {job.stage}
      </b>
      <p>
        {job.kind} × {job.qty}
        {job.nda ? " · Private review requested. No NDA is signed." : ""}
      </p>
      {job.stage === "Confirmed"
        ? "Visit the shop at " + job.window_ct
        : job.stage === "Closed"
          ? "This inquiry is closed."
          : job.stage === "Contact shop"
            ? "Please call 620-779-7158."
            : "No appointment confirmed. Check back here or contact the shop."}
    </div>
  );
}
export default function Wizard({
  email,
  verified,
  slots,
}: {
  email: string;
  verified: boolean;
  slots: string[];
}) {
  const [i, choose] = useState(4),
    [purpose, setPurpose] = useState(-1),
    [qty, count] = useState("1"),
    [nda, privateMode] = useState(false),
    [slot, time] = useState(""),
    [step, go] = useState(0),
    [name, who] = useState(""),
    [address, to] = useState(email),
    [error, err] = useState(""),
    [busy, wait] = useState(false),
    [job, done] = useState<Summary | null>(null),
    [ticket, setTicket] = useState(""),
    [key, code] = useState(""),
    [status, show] = useState<Summary | null>(null),
    [problem, warn] = useState("");
  const token = useRef(""),
    pending = useRef(false);
  const quote = classify(i, purpose, +qty, nda);
  function change(n: number) {
    go(n);
    err("");
    document.getElementById("start")?.focus();
  }
  return (
    <>
      <section id="start" tabIndex={-1}>
        {job ? (
          <>
            <h2>Request received</h2>
            <Status job={job} />
            <p>
              Save your private tracking code. Anyone with this code can see
              your status. We’ll use your email for follow-up.
            </p>
            <code>{ticket}</code>
            <p>
              <a href="#track">Check status below ↓</a>
            </p>
          </>
        ) : (
          <>
            <small>
              0{step + 1} / 03 &nbsp; · &nbsp;{" "}
              {["PROJECT", "FIT & TIMING", "REVIEW"][step]}
            </small>
            <h2>
              {
                [
                  "What would you like to make?",
                  "How will you use it?",
                  "Review your inquiry",
                ][step]
              }
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (pending.current) return;
                if (step < 2) {
                  if (step === 1 && (purpose < 0 || purpose === 4)) return;
                  change(step + 1);
                  return;
                }
                const form = new FormData(e.currentTarget);
                pending.current = true;
                wait(true);
                err("");
                try {
                  let model: string | undefined;
                  const file = form.get("file");
                  if (file instanceof File && file.size) {
                    if (
                      !/\.stl$/i.test(file.name) ||
                      file.size > 500084 ||
                      !form.get("rights")
                    )
                      throw Error(
                        "Choose a binary STL up to 500,084 bytes and confirm your rights.",
                      );
                    const bytes = new Uint8Array(await file.arrayBuffer());
                    let raw = "";
                    for (let j = 0; j < bytes.length; j += 8192)
                      raw += String.fromCharCode(
                        ...bytes.subarray(j, j + 8192),
                      );
                    model = btoa(raw);
                  }
                  token.current ||= crypto.randomUUID();
                  const data = await request({
                    key: token.current,
                    name: name.trim(),
                    email: address.trim(),
                    service: i,
                    purpose,
                    qty: +qty,
                    nda,
                    slot,
                    consent: version,
                    website: form.get("website"),
                    model,
                    rights: !!form.get("rights"),
                  });
                  done(data);
                  setTicket(token.current);
                  code(token.current);
                  document.getElementById("start")?.focus();
                } catch (ex) {
                  err(
                    ex instanceof Error
                      ? ex.message
                      : "Unable to submit. Retry here.",
                  );
                } finally {
                  pending.current = false;
                  wait(false);
                }
              }}
            >
              {step === 0 && (
                <>
                  <p>
                    Starting prices before tax. This form requests a
                    conversation only.
                  </p>
                  <div className={s.tiles}>
                    {services.map((x, j) => (
                      <button
                        key={x.name}
                        type="button"
                        aria-pressed={j === i}
                        onClick={() => choose(j)}
                      >
                        <b>{x.name}</b>
                        <strong>
                          {x.price
                            ? "From " + dollars(x.price)
                            : "Custom quote"}
                        </strong>
                        <span>{x.detail}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
              {step === 1 && (
                <>
                  <label>
                    Intended use
                    <select
                      required
                      value={purpose === -1 ? "" : purpose}
                      onChange={(e) =>
                        setPurpose(e.target.value === "" ? -1 : +e.target.value)
                      }
                    >
                      <option value="">Select one</option>
                      {purposes.map((p, j) => (
                        <option key={p} value={j}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </label>
                  {purpose === 4 ? (
                    <p role="alert">
                      This use is outside our pilot. We can’t accept this
                      project.
                    </p>
                  ) : (
                    <>
                      <label>
                        Quantity
                        <input
                          type="number"
                          required
                          min={1}
                          max={500}
                          value={qty}
                          onChange={(e) => count(e.target.value)}
                        />
                      </label>
                      <label>
                        <input
                          type="checkbox"
                          checked={nda}
                          onChange={(e) => privateMode(e.target.checked)}
                        />{" "}
                        Request a private review and mutual NDA before sharing
                        details.
                      </label>
                      <label>
                        Preferred 15-minute visit • Central time
                        <select
                          value={slot}
                          onChange={(e) => time(e.target.value)}
                        >
                          <option value="">Email me to arrange a time</option>
                          {slots.map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                      </label>
                      <p>
                        Staff must confirm before you visit. No time is reserved
                        yet.
                      </p>
                    </>
                  )}
                </>
              )}
              {step === 2 && (
                <>
                  <div className={s.note}>
                    <b>
                      {services[i].name} × {qty} · {quote.path}
                    </b>
                    <p>
                      {purposes[purpose]} · {slot || "Arrange by email"}
                    </p>
                    {quote.floor_cents
                      ? "Starting estimate " +
                        dollars(quote.floor_cents) +
                        " before tax"
                      : "Custom quote after review"}{" "}
                    · $0 due now
                  </div>
                  <p>
                    Keep confidential details off this form. We charge for
                    design, prototypes and printing. No contract, NDA,
                    production or payment is authorized here.
                  </p>
                  {!email && (
                    <p>
                      Guest requests use a tracking code.{" "}
                      <a href={"/login?next=" + encodeURIComponent(path)}>
                        Sign in first
                      </a>{" "}
                      for account history and eligible model uploads.
                    </p>
                  )}
                  <label>
                    Name
                    <input
                      required
                      minLength={2}
                      maxLength={70}
                      autoComplete="name"
                      value={name}
                      onChange={(e) => who(e.target.value)}
                    />
                  </label>
                  <label>
                    Email for follow-up
                    <input
                      required
                      type="email"
                      maxLength={254}
                      autoComplete="email"
                      value={address}
                      onChange={(e) => to(e.target.value)}
                    />
                  </label>
                  <input name="website" type="hidden" value="" />
                  {verified && i === 0 && !nda && purpose < 3 ? (
                    <>
                      <label>
                        Optional nonconfidential binary STL · up to 10,000
                        triangles
                        <input type="file" accept=".stl" name="file" />
                      </label>
                      <label>
                        <input type="checkbox" name="rights" /> I can authorize
                        reproduction of this nonconfidential model.
                      </label>
                    </>
                  ) : (
                    nda && (
                      <p>
                        Uploads are off for private reviews. Wait for a separate
                        signed NDA and an approved transfer method.
                      </p>
                    )
                  )}
                  <p>
                    We keep inquiries for 30 days unless held for review.{" "}
                    <a href="#questions">Read the handling details.</a>
                  </p>
                  <label>
                    <input type="checkbox" required /> I authorize a reply,
                    understand the fees and confirm this request contains no
                    confidential material or safety-critical use.
                  </label>
                </>
              )}
              {error && <p role="alert">{error}</p>}
              <div className={s.actions}>
                {step > 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => change(step - 1)}
                  >
                    Back
                  </button>
                )}
                <button
                  key={step}
                  className={s.cta}
                  disabled={busy || (step === 1 && purpose === 4)}
                >
                  {busy
                    ? "Submitting…"
                    : step === 2
                      ? "Request free introduction"
                      : "Continue →"}
                </button>
              </div>
            </form>
          </>
        )}
      </section>
      <section id="track">
        <h2>Track an inquiry</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            warn("");
            show(null);
            try {
              show(await request({ action: "status", key: key.trim() }));
            } catch {
              warn("Check your private code or call 620-779-7158.");
            }
          }}
        >
          <label>
            Private tracking code
            <input
              autoComplete="off"
              required
              value={key}
              onChange={(e) => {
                code(e.target.value);
                show(null);
              }}
            />
          </label>
          <button>Check status</button>
        </form>
        {problem && <p role="alert">{problem}</p>}
        {status && <Status job={status} />}
      </section>
    </>
  );
}
