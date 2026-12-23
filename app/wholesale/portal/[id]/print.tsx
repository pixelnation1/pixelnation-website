"use client";
export default function Print() {
  return (
    <button
      className="cursor-pointer rounded-lg bg-accent px-4 py-3 font-bold text-background print:hidden"
      onClick={() => window.print()}
    >
      Print or save PDF
    </button>
  );
}
