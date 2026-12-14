"use client";

import { useEffect, useState } from "react";
import { shopHoursAt } from "@/lib/shop-hours";

export function ShopHoursToday() {
  const [today, setToday] = useState<ReturnType<typeof shopHoursAt> | null>(null);
  useEffect(() => {
    const refresh = () => setToday(shopHoursAt(new Date()));
    refresh();
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return (
    <div className="mt-2 text-sm">
      <p className="font-semibold">{today?.label ?? "Emporia shop hours · Central time"}</p>
      {today?.holidayNote && <p className="text-muted">{today.holidayNote}</p>}
    </div>
  );
}
