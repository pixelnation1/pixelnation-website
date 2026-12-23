"use client";

import { useState } from "react";

const choices = [
  ["Quote a replacement port immediately", "The failure began after a setup change. You still need evidence that the port is at fault."],
  ["Test the original cable directly, changing only the receiver path", "Correct. Keep the console, screen, cable and display mode consistent. Compare the two paths and record whether the problem follows the receiver."],
  ["Replace the cable and change the display together", "Two changes make the result harder to interpret. Try one variable at a time."],
];

export function Practice() {
  const [choice, setChoice] = useState<number | null>(null);
  return <section className="rounded-2xl border border-card-border bg-card p-6">
    <p className="text-sm font-bold text-accent-secondary">Practice lesson · Diagnostic reasoning</p>
    <h2 className="my-3 text-2xl font-bold">What changed?</h2>
    <p>A console worked yesterday. Today the customer added a receiver and the image drops during gameplay. What would you test first?</p>
    <div className="my-4 grid gap-3">{choices.map(([answer], i) =>
      <button key={answer} type="button" aria-pressed={choice === i} onClick={()=>setChoice(i)}
        className="rounded-xl border border-card-border p-4 text-left hover:border-accent aria-pressed:border-accent-secondary">{answer}</button>)}</div>
    <p role="status" className="leading-relaxed text-muted">{choice === null ? "Select an answer for feedback. This exercise is ungraded." : choices[choice][1]}</p>
    {choice !== null && <button className="mt-4 underline" onClick={()=>setChoice(null)}>Try again</button>}
  </section>;
}
