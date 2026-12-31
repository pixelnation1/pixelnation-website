"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";

const key = "pn-repair10-v1";
function remember(days: number) {
  try {
    localStorage.setItem(key, String(Date.now() + days * 86400000));
  } catch {}
}
function hidden() {
  try {
    return Number(localStorage.getItem(key)) > Date.now();
  } catch {
    return false;
  }
}
export function RepairOffer({ preview }: { preview: boolean }) {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">(
    "idle",
  );
  const eligible = [
    "/",
    "/repairs",
    "/phone-repair",
    "/computer-repair",
    "/console-repair",
    "/board-repair",
    "/data-recovery",
    "/appliance-repair",
  ].includes(path);
  useEffect(() => {
    const el = dialog.current;
    if (!eligible || !el) return;
    const direct =
      preview &&
      new URLSearchParams(location.search).get("offer") === "preview";
    let timer: number;
    function open() {
      if (!el || el.open || (!direct && hidden())) return;
      if (
        !direct &&
        (window.Tawk_API?.isChatMaximized?.() ||
          location.hash ||
          document.activeElement?.closest(
            "form, input, textarea, select, [contenteditable=true],details[open]",
          ) ||
          document.querySelector('dialog[open], .pn-header [aria-expanded="true"]'))
      )
        return;
      if (document.hidden) {
        timer = window.setTimeout(open, 1500);
        return;
      }
      el.showModal();
      if (!preview) navigator.sendBeacon?.("/api/repair-offer", "shown");
    }
    // Do not interrupt an active repair chat or cover its live estimate.
    function chatOpened(){
      if(direct)return;
      window.clearTimeout(timer);
      if(el?.open && el.querySelector("input[type=email]:enabled") &&
         !Array.from(el.querySelectorAll("input")).some(i=>i.type==="checkbox"?i.checked:i.value))el.close();
    }
    window.addEventListener("pn-chat-open",chatOpened);
    timer = window.setTimeout(open, direct ? 0 : 8000);
    return () => {
      window.removeEventListener("pn-chat-open",chatOpened);
      window.clearTimeout(timer);
      if (el?.open) el.close();
    };
  }, [eligible, path, preview]);
  function dismiss() {
    remember(state === "done" ? 365 : 7);
    dialog.current?.close();
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "busy") return;
    const data = new FormData(e.currentTarget);
    if (preview) {
      setState("done");
      remember(30);
      return;
    }
    setState("busy");
    try {
      const r = await fetch("/api/repair-offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(data.get("email")).trim(),
          marketing: data.has("marketing"),
          website: data.get("website"),
        }),
        signal: AbortSignal.timeout(18000),
      });
      if (!r.ok) throw Error();
      setState("done");
      remember(365);
    } catch {
      setState("error");
    }
  }
  if (!eligible) return null;
  return (
    <dialog
      ref={dialog}
      aria-labelledby="offer-title"
      aria-describedby="offer-terms"
      className="pn-offer"
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div className="relative overflow-hidden rounded-[22px]">
        <button
          type="button"
          aria-label="Close offer"
          onClick={dismiss}
          className="absolute right-2 top-2 z-10 grid size-11 cursor-pointer place-items-center rounded-full text-3xl text-white hover:bg-white/10"
        >
          ×
        </button>
        <div className="pn-banner">
          <div className="flex items-center justify-center gap-2 text-xl font-bold tracking-tight">
            <Image
              src="/images/pixellogo.png"
              alt=""
              width={48}
              height={48}
              unoptimized
            />
            PixelNation
          </div>
          <h2 id="offer-title" className="pn-head">
            <span>$</span>10 <strong>OFF</strong>
          </h2>
          <p className="text-xl font-bold sm:text-2xl">Your next $75+ repair</p>
        </div>
        <div className="px-5 pt-5 pb-6 sm:px-8">
          {state === "done" ? (
            <div role="status">
              <h3 className="text-xl font-bold text-accent-secondary">
                {preview ? "Your sample code" : "Check your inbox"}
              </h3>
              {preview ? (
                <>
                  <p className="my-3 rounded-lg border border-dashed border-accent/70 bg-background p-3 text-2xl font-bold tracking-widest text-accent">
                    PN-DEMO-0010
                  </p>
                  <p className="text-sm">
                    Preview only. No email was sent. This code has no cash value
                    and won’t work on live tickets.
                  </p>
                </>
              ) : (
                <p className="mt-2">
                  If eligible, you’ll receive your code by email. Show it before
                  paying and use the same email on your repair ticket.
                </p>
              )}
              <Link href="/start-repair" onClick={dismiss} className="pn-submit">
                Start a repair →
              </Link>
            </div>
          ) : (
            <form onSubmit={submit}>
              <p className="mb-4 text-[15px] text-muted">
                {preview
                  ? "Preview only • Try a sample email. Nothing is sent or saved."
                  : "Enter your email and we’ll send your repair code."}
              </p>
              <label className="block text-left text-sm font-semibold">
                Email address
                <input
                  type="email"
                  autoComplete="email"
                  disabled={state === "busy"}
                  required
                  maxLength={254}
                  name="email"
                  placeholder="you@example.com"
                  className="mt-1.5 block min-h-12 w-full rounded-lg border border-white/35 bg-background px-3 text-base font-normal text-white placeholder:text-slate-400"
                />
              </label>
              <input
                type="text"
                name="website"
                hidden
                tabIndex={-1}
                autoComplete="off"
              />
              <label className="mt-4 flex cursor-pointer items-start gap-3 text-left text-sm leading-5 text-muted">
                <input
                  name="marketing"
                  type="checkbox"
                  className="mt-0.5 size-4 shrink-0 accent-accent"
                  disabled={state === "busy"}
                />
                Also email me deals, repair tips and game nights. Optional.
              </label>
              {state === "error" && (
                <p role="alert" className="mt-3 text-sm text-accent">
                  We couldn’t confirm delivery. Check your email or try again
                  later.
                </p>
              )}
              <button className="pn-submit" disabled={state === "busy"}>
                {state === "busy"
                  ? "Requesting…"
                  : preview
                    ? "Try the discount code"
                    : "Email me my $10 code"}
              </button>
            </form>
          )}
          <p id="offer-terms" className="mt-4 text-[13px] leading-5 text-muted">
            One per customer. Valid for 30 days on repairs of $75 or more before
            tax. Cannot be combined with other offers.{" "}
            <Link className="underline" href="/privacy-policy">
              Privacy policy
            </Link>
          </p>
          <button
            onClick={dismiss}
            className="mt-2 min-h-10 cursor-pointer px-4 text-sm font-semibold text-white underline underline-offset-4"
          >
            {state === "done" ? "Back to the site" : "No thanks"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
