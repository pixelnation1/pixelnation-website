"use client";
import { useSyncExternalStore } from "react";
import Link from "next/link";
function previous() {
  try {
    const ref = JSON.parse(
      sessionStorage.getItem("pn-tcg-checkout") || "null",
    )?.reference;
    return typeof ref === "string" && /^[a-f0-9-]{36}$/i.test(ref) ? ref : "";
  } catch {
    return "";
  }
}
const subscribe = () => () => {};
export default function Previous() {
  const ref = useSyncExternalStore(subscribe, previous, () => "");
  return ref ? (
    <p>
      <Link href={"/tcg/confirmation?ref=" + ref} prefetch={false}>
        Check previous payment or cancel an unpaid checkout →
      </Link>
    </p>
  ) : null;
}
