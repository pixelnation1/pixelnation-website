"use client";

import {trackLink} from "@/lib/pixel-client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { enableMeasurement, forgetVisit, measure, optOutKey, signalOff } from "@/lib/repair-visit";

function click(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest("a[href]");
  if (!(link instanceof HTMLAnchorElement)) return;
  if (link.dataset.reviewLink === "true") return;
  if (link.protocol === "tel:") return void measure("call");
  if (
    /^(?:www\.)?(?:maps\.app\.goo\.gl|maps\.google\.com|goo\.gl)$/.test(link.hostname) ||
    (link.hostname === "www.google.com" && link.pathname.startsWith("/maps"))
  )
    return void measure("directions");
  if (link.origin !== location.origin) return;
  if (["#track-repair", "#track-mail-in"].includes(link.hash) || link.pathname === "/track-repair")
    return void measure("track");
  if (link.pathname === "/mail-in-repair" || new URL(link.href).searchParams.get("intake") === "mail-in")
    measure("mail_click");
  else if (link.pathname === "/start-repair" && location.pathname !== "/start-repair") measure("local_click");
}
function interact(event: Event) {
  if (!(event.target instanceof Element)) return;
  if (event.target.id === "price-search") return void measure("price_search");
  if (event.target.closest("#track-repair,#track-mail-in")) return void measure("track");
  if (event.target.closest('form[data-repair-intake="true"]')) measure("start");
}

export function RepairMeasurement() {
  const path = usePathname();
  useEffect(() => {
    enableMeasurement(true);
    trackLink();
    const open = () => {
      if (document.visibilityState === "visible") measure("visit");
    };
    open();
    document.addEventListener("visibilitychange", open);
    document.addEventListener("click", click, true);
    document.addEventListener("input", interact, true);
    document.addEventListener("change", interact, true);
    return () => {
      enableMeasurement(false);
      document.removeEventListener("visibilitychange", open);
      document.removeEventListener("click", click, true);
      document.removeEventListener("input", interact, true);
      document.removeEventListener("change", interact, true);
    };
  }, [path]);
  return null;
}

type Mode = "checking" | "off" | "on" | "browser" | "unavailable";
export function RepairPrivacyChoice() {
  const [mode, setMode] = useState<Mode>("checking");
  useEffect(() => {
    const readPreference=()=>{
    try {
      if (signalOff()) {
        forgetVisit();
        sessionStorage.removeItem("pn-pixel-visit");
        setMode("browser");
        return;
      }
      setMode(localStorage.getItem(optOutKey) === "1" ? "off" : "on");
    } catch {
      setMode("unavailable");
    }
    };
    const timer=setTimeout(readPreference,0);
    return ()=>clearTimeout(timer);
  }, []);
  return (
    <section id="repair-privacy" className="mx-auto mb-12 max-w-3xl scroll-mt-32 px-5">
      <div className="rounded-2xl border border-white/20 bg-card p-5">
        <h2 className="text-xl font-bold">Repair and chat link analytics on this browser</h2>
        <p>We count visits from service links and whether a request reached the shop. These counts exclude chat text and contact details. A random session reference lasts up to 30 minutes in this tab.</p>
        <p role="status" className="my-3 text-sm text-muted">
          {
            {
              checking: "Checking your browser settings…",
              browser: "Off because your browser sends a privacy signal.",
              on: "On. You can turn this off and still request or track a repair.",
              off: "Off. New visits on this browser won’t be measured.",
              unavailable:
                "We can’t store a preference in this browser. You can use your browser’s Do Not Track or Global Privacy Control setting.",
            }[mode]
          }
        </p>
        {(mode === "on" || mode === "off") && (
          <button
            type="button"
            className="min-h-11 rounded-lg bg-accent px-4 py-2 font-semibold text-background"
            onClick={() => {
              try {
                if (mode === "on") {
                  localStorage.setItem(optOutKey, "1");
                  forgetVisit();
                  sessionStorage.removeItem("pn-pixel-visit");
                  setMode("off");
                } else {
                  localStorage.removeItem(optOutKey);
                  setMode("on");
                }
              } catch {
                setMode("unavailable");
              }
            }}
          >
            Turn {mode === "on" ? "off" : "on"} repair analytics
          </button>
        )}
      </div>
    </section>
  );
}
