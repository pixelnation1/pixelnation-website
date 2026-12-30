"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type Chat = {
  customStyle?: object;
  onLoad?: () => void;
  hideWidget?: () => void;
  shutdown?: () => void;
  start?: (options: { showWidget: boolean }) => void;
};

declare global {
  interface Window {
    Tawk_API?: Chat;
    Tawk_LoadStart?: Date;
  }
}

const privateRoute = /^\/(chat|admin|account|auth|login|wholesale\/portal|3d-printing\/confirmation)(\/|$)/;
let active = false;

function stop() {
  window.Tawk_API?.hideWidget?.();
  window.Tawk_API?.shutdown?.();
}

function Widget() {
  useEffect(() => {
    active = true;
    const api = window.Tawk_API ??= {};
    if (!document.getElementById("pn-tawk")) {
      window.Tawk_LoadStart = new Date();
      // Leave room for the fixed repair/print shortcuts and phone safe area.
      const position = { position: "br", xOffset: 12, yOffset: 112 };
      api.customStyle = {
        visibility: {
          desktop: window.innerWidth < 768 ? position : { ...position, yOffset: 20 },
          mobile: position,
        },
      };
      api.onLoad = () => { if (!active) stop(); };
      const script = document.createElement("script");
      script.id = "pn-tawk";
      script.async = true;
      script.src = "https://embed.tawk.to/657d36d970c9f2407f807ba8/1hhohsgcr";
      script.charset = "UTF-8";
      script.crossOrigin = "anonymous";
      script.onerror = () => script.remove();
      document.head.appendChild(script);
    } else {
      api.start?.({ showWidget: true });
    }
    return () => {
      active = false;
      stop();
    };
  }, []);
  return null;
}

export function PublicChat({ guestHub = false }: { guestHub?: boolean }) {
  const path = usePathname();
  // The server renders a separate instance only for guests on this mixed route.
  if (privateRoute.test(path) || (path === "/collector-hub") !== guestHub) return null;
  return <Widget />;
}
