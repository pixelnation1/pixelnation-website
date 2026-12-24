"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { SITE } from "@/lib/site";
export function Confirmation() {
  const [message, setMessage] = useState("Checking your Square payment…"),
    [verified, setVerified] = useState(false);
  useEffect(() => {
    let mounted = true;
    async function verify() {
      try {
        const reference = new URLSearchParams(location.search).get("ref");
        const saved = JSON.parse(
          sessionStorage.getItem("pn-pickup-" + reference) || "null",
        );
        if (!reference || !saved) throw Error();
        const res = await fetch("/api/print-checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "verify",
            reference,
            order: saved.order,
          }),
        });
        if (!res.ok || !(await res.json()).paid) throw Error();
        if (!mounted) return;
        setVerified(true);
        setMessage(
          "Payment confirmed. Keep your Square receipt and wait for a pickup notification before visiting.",
        );
        try {
          const key = "pn-print-cart-v1";
          if (localStorage.getItem(key) === saved.snapshot) {
            localStorage.removeItem(key);
            window.dispatchEvent(new Event(key));
          }
        } catch {
          /* A browser storage restriction must not hide a verified payment. */
        }
      } catch {
        if (mounted)
          setMessage(
            "Payment hasn’t been verified here. Check your Square receipt or call the shop before paying again. Your cart is unchanged.",
          );
      }
    }
    void verify();
    return () => {
      mounted = false;
    };
  }, []);
  return (
    <section id="quote" className="mx-auto max-w-xl space-y-5 px-5 py-16">
      <h1 className="text-3xl font-bold">Print Lab · Emporia pickup</h1>
      <p role="status">{message}</p>
      {!verified && (
        <button
          className="block py-3 font-semibold text-accent"
          onClick={() => location.reload()}
        >
          Check again
        </button>
      )}
      <a className="block underline" href={SITE.phoneHref}>
        Call {SITE.phone}
      </a>
      <Link className="block text-accent" href="/3d-printing">
        Back to the Print Lab
      </Link>
    </section>
  );
}
