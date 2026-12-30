"use client";

import { useEffect, useState, useRef } from "react";

const storageKey = "pn-repair-choice-v1";
type Saved = { path: string; expires: number };
function readChoice(): Saved | null {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (!value || typeof value.path !== "string" || !value.path.startsWith("/start-repair?")) return null;
    if (!(value.expires > Date.now())) {
      localStorage.removeItem(storageKey);
      return null;
    }
    return value;
  } catch {
    return null;
  }
}
export function clearChoice() {
  try {
    localStorage.removeItem(storageKey);
  } catch {
    /* Browser storage unavailable. */
  }
}
export function ResumeRepair() {
  const [choice, setChoice] = useState<Saved | null>(null);
  useEffect(() => {
    const sync = () => setChoice(readChoice());
    const id = window.setTimeout(sync, 0);
    window.addEventListener("pageshow", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  if (!choice) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-sm">
      <a href={choice.path} className="py-3 font-semibold text-accent underline">
        Resume saved repair
      </a>
      <button
        type="button"
        className="py-3 text-muted underline"
        onClick={() => {
          clearChoice();
          setChoice(null);
        }}
      >
        Forget selection
      </button>
    </div>
  );
}

export function SaveRepair({ path }: { path: string }) {
  const [message, setMessage] = useState("");
  return (
    <div className="mt-3 text-sm">
      <button
        type="button"
        className="min-h-11 font-semibold text-accent underline"
        onClick={() => {
          try {
            localStorage.setItem(storageKey, JSON.stringify({ path, expires: Date.now() + 7 * 86400000 }));
            setMessage("Saved. Resume from the homepage on this browser.");
          } catch {
            setMessage("Storage is unavailable. Bookmark this page to return.");
          }
        }}
      >
        Save repair selection
      </button>
      <p className="text-muted" role="status">
        {message ||
          "Keep this choice for 7 days on this browser. Contact details, notes, photos and codes aren’t saved."}
      </p>
    </div>
  );
}

export async function preparePhoto(file: File, mailIn = false) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > (mailIn ? 12000000 : 10 * 1024 * 1024)
  )
    throw new Error("Choose a smaller JPG, PNG or WebP.");
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, (mailIn ? 1000 : 1400) / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error();
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.82, 0.65, 0.45]) {
      const bytes = canvas.toDataURL("image/jpeg", quality).split(",")[1];
      if (bytes && bytes.length <= 700000) return bytes;
    }
    throw new Error();
  } finally {
    bitmap.close();
  }
}

export function PhotoField({
  onPhoto,
  initialPhoto = false,
  mailIn = false,
}: {
  mailIn?: boolean;
  onPhoto: (photo: string, busy: boolean) => void;
  initialPhoto?: boolean;
}) {
  const [message, setMessage] = useState(
    initialPhoto ? "Photo attached. Choose a new file to replace it." : "",
  );
  const revision = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <label className="block font-semibold" htmlFor="device-photo">
        Device photo (optional)
      </label>
      <p className="my-2 text-sm text-muted">
        One JPG, PNG or WebP up to {mailIn ? 12 : 10} MB. Show only the damage. Leave personal information out
        of view.
      </p>
      <input
        id="device-photo"
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="min-h-11 min-w-0 w-full max-w-full text-sm file:mr-3 file:rounded-lg file:bg-card file:p-3 file:text-accent"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          const token = ++revision.current;
          onPhoto("", !!file);
          if (!file) {
            setMessage("");
            return;
          }
          setMessage("Preparing photo…");
          try {
            const jpeg = await preparePhoto(file, mailIn);
            if (token !== revision.current) return;
            onPhoto(jpeg, false);
            setMessage("Photo ready to send.");
          } catch {
            if (token !== revision.current) return;
            if (input.current) input.current.value = "";
            onPhoto("", false);
            setMessage("Photo could not be attached. Choose a smaller image or continue without it.");
          }
        }}
      />
      <p role="status" className="break-words text-sm text-muted">
        {message}
      </p>
      {message && (
        <button
          type="button"
          className="min-h-11 text-sm text-accent underline"
          onClick={() => {
            revision.current++;
            if (input.current) input.current.value = "";
            onPhoto("", false);
            setMessage("");
          }}
        >
          Clear photo
        </button>
      )}
    </div>
  );
}
