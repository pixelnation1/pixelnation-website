"use client";

import { useEffect, useRef } from "react";

export function Delivery({sku,ready}:{sku:string;ready:boolean}) {
  const started = useRef(false);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("returning") !== sku || started.current) return;
    if (ready) {
      started.current = true;
      window.history.replaceState(null,"",url.pathname);
      window.location.assign("/api/academy/manuals?sku=" + encodeURIComponent(sku));
      return;
    }
    const attempt = Number(url.searchParams.get("check") || 0);
    if (!Number.isInteger(attempt) || attempt < 0 || attempt >= 4) return;
    url.searchParams.set("check",String(attempt+1));
    const timer = setTimeout(()=>window.location.replace(url.href),4000);
    return ()=>clearTimeout(timer);
  },[ready,sku]);
  return <p role="status" className="mt-3 text-sm">{ready ? "Your download should start automatically. Use the download button if needed." : "Checking payment. If you already paid, do not pay again. Refresh later or contact support."}</p>;
}
