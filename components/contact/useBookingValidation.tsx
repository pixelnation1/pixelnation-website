"use client";

import { useId, useState, type FormEvent } from "react";
import { isValidUsPhone, SMS_CONSENT_PHONE_ERROR } from "@/lib/legal/sms";
import { validMailEmail, validMailState } from "@/lib/nationwide-repair";

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
const required: Record<string, string> = {
  service: "Choose the kind of help you need.",
  repairService: "Choose a repair type.",
  model: "Enter the device make and model.",
  battery: "Choose the battery condition. Select Not sure if you don’t know.",
  name: "Enter your name.",
  phone: "Enter a phone number where we can reach you.",
  street: "Enter the street address where we should return your device.",
  city: "Enter your city.",
  shop: "Enter your business or repair shop name.",
  location: "Enter your city and state.",
  volume: "Choose your expected volume.",
  interest: "Choose a service.",
  confirmed: "Review and check the confirmation to continue.",
  preferredContact: "Choose how you’d like us to contact you.",
};

function messageFor(field: Control, mail: boolean, sms: boolean) {
  const { name, validity } = field;
  const value = field.value.trim();
  if (
    name === "email" &&
    (validity.typeMismatch || !(mail ? validMailEmail(value) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)))
  )
    return "Check your email address, including the part after @.";
  if (name === "phone" && (value || sms || field.required) && !isValidUsPhone(value))
    return sms ? SMS_CONSENT_PHONE_ERROR : "Enter a 10-digit U.S. phone number, including the area code.";
  if (name === "state" && !validMailState(value))
    return "Enter a two-letter U.S. state or territory code, such as KS.";
  if (name === "zip" && !/^[0-9]{5}$/.test(value)) return "Enter your five-digit ZIP code.";
  if (name === "street" && value.length < 4) return required.street;
  if ((name === "description" || name === "symptoms") && field.required && value.length < 10)
    return "Please add a little more detail. Use at least 10 characters.";
  if (name === "offerCode" && value && !/^PN-[A-F0-9]{12}$/i.test(value))
    return "Use the full code from your offer email, including PN- and all 12 characters.";
  if (validity.valueMissing || (field.required && !value)) return required[name] || "Complete this field.";
  if (!validity.valid) return field.validationMessage;
}

export function focusBooking(node: HTMLElement | null) {
  if (!node) return;
  const panel = node.closest("details");
  if (panel) panel.open = true;
  requestAnimationFrame(() => {
    if (!node.isConnected) return;
    node.focus({ preventScroll: true });
    // Chromium can ignore scroll-margin on the textarea's inner scroll box.
    if (node instanceof HTMLTextAreaElement) {
      const margin = parseFloat(getComputedStyle(node).scrollMarginTop) || 0;
      window.scrollBy({ top: node.getBoundingClientRect().top - margin, behavior: "instant" });
      return;
    }
    node.scrollIntoView({ block: "start", behavior: "instant" });
  });
}

// Only the first problem is announced. Keep valid entries and the customer's
// place in the form, even when the field is inside collapsed optional details.
export function useBookingValidation(prefix: "contact" | "mail" | "partner") {
  const id = useId();
  const [problem, setProblem] = useState<{ name: string; message: string }>();
  const errorId = (name: string) =>
    prefix === "mail" && name === "email" ? "mail-email-error" : id + "-" + name;
  function check(form: HTMLFormElement) {
    const sms = Boolean(form.querySelector('input[name="sms"]:checked, input[name="smsConsent"]:checked'));
    for (const control of Array.from(form.elements)) {
      if (
        !(
          control instanceof HTMLInputElement ||
          control instanceof HTMLTextAreaElement ||
          control instanceof HTMLSelectElement
        ) ||
        !control.name ||
        !control.willValidate ||
        control.name === "contactWebsite"
      )
        continue;
      const message = messageFor(control, prefix === "mail", sms);
      if (!message) continue;
      setProblem({ name: control.name, message });
      focusBooking(control);
      return false;
    }
    setProblem(undefined);
    return true;
  }
  function clear() {
    setProblem(undefined);
  }
  function editing(e: FormEvent<HTMLFormElement>) {
    const name = (e.target as Control).name;
    if (
      problem &&
      (problem.name === name ||
        name === "service" ||
        name === "sender" ||
        (problem.name === "phone" && (name === "sms" || name === "smsConsent")))
    )
      clear();
  }
  function field(name: string, hint?: string) {
    const invalid = problem?.name === name;
    return { "aria-invalid": invalid || undefined, "aria-describedby": invalid ? errorId(name) : hint };
  }
  function error(name: string) {
    return problem?.name === name ? (
      <span id={errorId(name)} role="alert" className="mt-1.5 block text-sm font-semibold text-amber-200">
        {problem.message}
      </span>
    ) : null;
  }
  return { check, clear, editing, field, error };
}
