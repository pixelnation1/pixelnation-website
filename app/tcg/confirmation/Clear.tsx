"use client";
import { useEffect } from "react";
export default function Clear({ reference }: { reference: string }) {
  useEffect(() => {
    try {
      const entry = JSON.parse(
        sessionStorage.getItem("pn-tcg-checkout") || "null",
      );
      if (entry?.reference === reference) {
        if (localStorage.getItem("pn-tcg-basket-1") === entry.raw)
          localStorage.removeItem("pn-tcg-basket-1");
        sessionStorage.removeItem("pn-tcg-checkout");
      }
    } catch {}
  }, [reference]);
  return null;
}
