"use client";

import { useState } from "react";
import { MailPaperwork } from "./MailPaperwork";

type Progress = {
  number: string;
  stage: number;
  status: string;
  inbound?: string;
  outbound?: string;
  events: { status: string; date: string }[];
};

export function MailTimeline() {
  const [verified, setVerified] = useState<{ result: Progress; token: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function check(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const url = String(new FormData(event.currentTarget).get("link")).trim();
    setVerified(undefined);
    setError("");
    const token = /^https:\/\/www\.getrepairforge\.com\/portal\/([0-9a-f]{48})\/?$/.exec(url)?.[1];
    if (!token) {
      setError("Paste the full private link from your mail-in confirmation.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/mail-timeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
        cache: "no-store",
      });
      if (response.status === 503) {
        setError("The mail-in timeline is temporarily unavailable. Try again or open your original private link.");
        return;
      }
      if (!response.ok) throw Error();
      const result: Progress = await response.json();
      if (!/^RF-\d+$/.test(result?.number) || !Array.isArray(result.events)) throw Error();
      setVerified({ result, token });
    } catch {
      setError("Could not verify this link. Open your original portal or contact the shop.");
    } finally {
      setBusy(false);
    }
  }

  const result = verified?.result;
  return (
    <div className="my-5 space-y-4 border-y border-card-border py-5">
      <form onSubmit={check} className="space-y-3">
        <label className="block text-sm font-semibold">
          Private mail-in repair link
          <input
            type="password"
            autoComplete="off"
            required
            readOnly={busy}
            name="link"
            onChange={() => { setVerified(undefined); setError(""); }}
            className="mt-2 w-full rounded-lg border border-card-border bg-background p-3 text-base"
            placeholder="Paste your private link"
          />
        </label>
        <button disabled={busy} className="rounded-lg bg-accent px-4 py-3 font-bold text-background">
          {busy ? "Checking…" : "View mail-in timeline"}
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
      {verified && result && (
        <div role="status" className="space-y-3">
          <strong>{result.number} · {result.status}</strong>
          <progress className="w-full" aria-label="Repair stage" value={result.stage} max={19} />
          {result.inbound && <p className="break-all">Inbound · {result.inbound}</p>}
          {result.outbound && <p className="break-all">Return · {result.outbound}</p>}
          <ol className="space-y-2 border-l border-accent pl-3">
            {result.events.map((item, index) => (
              <li key={index} className="text-sm">{item.date} · {item.status}</li>
            ))}
          </ol>
          <MailPaperwork token={verified.token} number={result.number} />
          <a href={"https://www.getrepairforge.com/portal/" + verified.token} referrerPolicy="no-referrer" target="_blank" rel="noopener noreferrer" className="block underline">Open full repair portal</a>
          <p className="text-sm text-muted">Missing repair updates? Open the portal to review your contact details.</p>
        </div>
      )}
    </div>
  );
}
