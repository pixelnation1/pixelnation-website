"use client";
import { useEffect, useRef } from "react";
import { passURL } from "@/lib/workshops/operations";
export default function Pass({ token }: { token: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    if (el)
      void import("qrcode")
        .then((q) =>
          q.toCanvas(el, passURL(token), {
            width: 300,
            margin: 4,
            errorCorrectionLevel: "M",
          }),
        )
        .catch(() => {
          el.hidden = true;
        });
  }, [token]);
  return (
    <details>
      <summary>Show check-in QR</summary>
      <p>
        Show this private pass to staff at the workshop. Each parent and teen
        pair checks in together.
      </p>
      <canvas
        ref={canvas}
        style={{
          maxWidth: "100%",
          height: "auto",
          aspectRatio: "1",
          width: "240px",
        }}
        aria-label="Workshop check-in pass"
      />
      <p>
        Desk code · <strong>{token.slice(0, 8).toUpperCase()}</strong>
      </p>
    </details>
  );
}
