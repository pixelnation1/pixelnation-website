"use client";

import {pixelHeader} from "@/lib/pixel-client";
import { measure } from "@/lib/repair-visit";
import { ContactHoneypot } from "@/components/contact/ContactHoneypot";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  APPLIANCE_BRANDS,
  APPLIANCE_SERVICES,
  getApplianceService,
  APPLIANCE_SERVICE_CALL,
} from "@/lib/appliance-services";
import { isValidUsPhone, SMS_CONSENT_DISCLOSURE, SMS_CONSENT_SOURCE_CONTACT } from "@/lib/legal/sms";
import { SITE } from "@/lib/site";

const fieldClass =
  "min-h-11 w-full min-w-0 max-w-full rounded-lg border border-card-border bg-background px-4 py-2.5 text-base text-foreground placeholder:text-muted/75 focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary/40";
const labelClass = "mb-1.5 block text-sm font-semibold text-foreground";

export function ApplianceRequestForm({
  initialAppliance,
  preview,
}: {
  initialAppliance: string;
  preview: boolean;
}) {
  const [appliance, setAppliance] = useState(initialAppliance);
  const [symptom, setSymptom] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const active = useRef(false);
  const attempt = useRef({ fields: "", id: "" });
  const item = getApplianceService(appliance);

  const feedback = useRef<HTMLDivElement>(null);
  const [reference, setReference] = useState("");
  const [phoneError, setPhoneError] = useState("");
  useEffect(() => {
    if (status !== "success" && status !== "error") return;
    feedback.current?.focus({ preventScroll: true });
    feedback.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [status]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preview || active.current) return;
    const data = new FormData(event.currentTarget);
    const contactWebsite = String(data.get("contactWebsite") ?? "");
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const phone = value("phone"),
      smsConsent = data.get("sms") === "on";
    if ((phone && !isValidUsPhone(phone)) || (smsConsent && !phone)) {
      setPhoneError(
        phone
          ? "Check your U.S. phone number, including the area code."
          : "Enter your phone number for texts or uncheck the text message option.",
      );
      setStatus("idle");
      const input = event.currentTarget.querySelector<HTMLInputElement>('[name="phone"]');
      input?.focus({ preventScroll: true });
      input?.scrollIntoView({ block: "center", behavior: "instant" });
      return;
    }
    setPhoneError("");
    const payload = {
      name: value("name"),
      email: value("email"),
      phone,
      service: "Appliance Repair",
      preferredContact: phone ? "Either" : "Email",
      applianceRequest: {
        appliance,
        brand: value("brand"),
        model: value("model"),
        symptom,
        details: value("details"),
        errorCode: value("errorCode"),
        serviceMethod: "On-site service",
        address: value("address"),
        city: value("city"),
        zip: value("zip").replace(/^(\d{5})(\d{4})$/, "$1-$2"),
        preferredTime: value("preferredTime"),
      },
      smsConsent,
      smsConsentText: smsConsent ? SMS_CONSENT_DISCLOSURE : "",
      smsConsentSource: SMS_CONSENT_SOURCE_CONTACT + " – Appliance Request",
    };
    const fields = JSON.stringify(payload);
    if (attempt.current.fields !== fields) attempt.current = { fields, id: crypto.randomUUID() };
    active.current = true;
    setError("");
    setStatus("submitting");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { ...pixelHeader(), "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          contactWebsite,
          attribution: measure("start"),
          inquiryId: attempt.current.id,
          smsConsentTimestamp: smsConsent ? new Date().toISOString() : null,
        }),
      });
      const body = await response.json();
      if (!response.ok || body.ok !== true) {
        setError(body.error || "Unable to send the request. Please try again.");
        setStatus("error");
        return;
      }
      if (typeof body.reference === "string") setReference(body.reference);
      setStatus("success");
    } catch {
      setError("We couldn’t confirm your request. Please try again or call us.");
      setStatus("error");
    } finally {
      active.current = false;
    }
  }

  if (status === "success")
    return (
      <div
        role="status"
        ref={feedback}
        tabIndex={-1}
        className="scroll-mt-28 rounded-2xl border border-accent-secondary/40 bg-accent-secondary-muted p-5 sm:p-8"
      >
        <h2 className="text-xl font-bold">Appliance request received</h2>
        {reference && (
          <p className="mt-3 text-sm text-muted">
            Save your website reference{" "}
            <strong className="block break-all font-mono text-foreground">{reference}</strong>
          </p>
        )}
        <p className="mt-3 text-muted">
          We’ll contact you during business hours to confirm your on-site service appointment. Your appointment is
          not yet booked.
        </p>
        <Link href="/appliance-repair" className="mt-4 inline-flex min-h-11 items-center text-accent underline">
          Return to appliance services
        </Link>
      </div>
    );

  return (
    <form data-repair-intake={true} method="post" onSubmit={submit} aria-busy={status === "submitting"} className="min-w-0 space-y-5">
      <ContactHoneypot />
      {preview && (
        <p role="status" className="rounded-lg border border-accent-secondary/40 bg-card p-4 text-sm">
          Preview only. You can explore the form without sending a request.
        </p>
      )}
      <fieldset
        disabled={status === "submitting"}
        className="min-w-0 space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-6"
      >
        <legend className="max-w-full px-2 text-base font-bold sm:text-lg">Appliance details</legend>
        <div>
          <label htmlFor="appliance" className={labelClass}>
            Appliance type *
          </label>
          <select
            id="appliance"
            name="appliance"
            className={fieldClass}
            required
            value={appliance}
            onChange={(e) => {
              setAppliance(e.target.value);
              setSymptom("");
            }}
          >
            <option value="">Choose your appliance</option>
            {APPLIANCE_SERVICES.map((a) => (
              <option key={a.slug} value={a.slug}>
                {a.short}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="appliance-brand" className={labelClass}>
              Brand (if known)
            </label>
            <input
              id="appliance-brand"
              name="brand"
              list="appliance-brands"
              className={fieldClass}
              maxLength={80}
              placeholder="Choose or type a brand"
            />
            <datalist id="appliance-brands">
              {APPLIANCE_BRANDS.map((brand) => (
                <option key={brand} value={brand} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="appliance-model" className={labelClass}>
              Model number (if known)
            </label>
            <input
              id="appliance-model"
              name="model"
              autoCorrect="off"
              spellCheck={false}
              autoComplete="off"
              className={fieldClass}
              maxLength={100}
              placeholder="From the appliance label"
            />
          </div>
        </div>
        <div>
          <label htmlFor="appliance-symptom" className={labelClass}>
            What is wrong? *
          </label>
          <select
            id="appliance-symptom"
            name="symptom"
            className={fieldClass}
            required
            disabled={!item}
            value={symptom}
            onChange={(e) => setSymptom(e.target.value)}
          >
            <option value="">Choose a symptom</option>
            {item?.symptoms.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            <option value="Other / not sure">Other / not sure</option>
          </select>
        </div>
        <div>
          <label htmlFor="appliance-details" className={labelClass}>
            Describe the problem *
          </label>
          <textarea
            id="appliance-details"
            name="details"
            required
            minLength={10}
            maxLength={1800}
            aria-describedby="appliance-details-hint"
            rows={4}
            onChange={(e) => {
              const field = e.currentTarget;
              field.setCustomValidity(
                field.value && field.value.trim().length < 10
                  ? "Describe the problem in at least 10 characters."
                  : "",
              );
            }}
            className={fieldClass}
            placeholder="What happens when you use it? When did the problem start?"
          />
          <p id="appliance-details-hint" className="mt-1 text-sm text-muted">
            Use at least 10 characters.
          </p>
        </div>
        <div>
          <label htmlFor="appliance-error-code" className={labelClass}>
            Error code (optional)
          </label>
          <input
            id="appliance-error-code"
            name="errorCode"
            autoCorrect="off"
            spellCheck={false}
            maxLength={80}
            className={fieldClass}
            placeholder="If one appears on the display"
          />
        </div>
      </fieldset>
      <fieldset
        disabled={status === "submitting"}
        className="min-w-0 space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-6"
      >
        <legend className="max-w-full px-2 text-base font-bold sm:text-lg">Service request</legend>
        <p className="rounded-lg border border-card-border bg-background p-3 text-sm font-semibold">
          We come to your home or business. Appliance service is on-site only.
        </p>
        <div>
          <label htmlFor="appliance-address" className={labelClass}>
            Service street address *
          </label>
          <input
            id="appliance-address"
            name="address"
            required
            minLength={3}
            maxLength={160}
            className={fieldClass}
            autoComplete="street-address"
            pattern=".*\S.+\S.*"
            title="Enter the full service address"
            placeholder="Street address and apartment or unit number"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="appliance-city" className={labelClass}>
              Service city *
            </label>
            <input
              id="appliance-city"
              name="city"
              required
              maxLength={100}
              autoComplete="address-level2"
              pattern=".*\S.*"
              title="Enter your city"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="appliance-zip" className={labelClass}>
              ZIP code *
            </label>
            <input
              id="appliance-zip"
              name="zip"
              required
              pattern="[0-9]{5}(-?[0-9]{4})?"
              placeholder="66801"
              title="Enter a five-digit ZIP code or ZIP+4"
              maxLength={10}
              autoComplete="postal-code"
              inputMode="numeric"
              className={fieldClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="appliance-time" className={labelClass}>
            Preferred appointment window (optional)
          </label>
          <input
            id="appliance-time"
            name="preferredTime"
            maxLength={120}
            placeholder="e.g. Tuesday afternoon"
            className={fieldClass}
          />
          <p className="mt-2 text-xs text-muted">We’ll confirm the date, time and service area with you.</p>
        </div>
        <p className="text-sm text-muted">
          On-site service calls are ${APPLIANCE_SERVICE_CALL}. We quote parts and repair labor separately. You
          won’t be charged when you submit.
        </p>
      </fieldset>
      <fieldset
        disabled={status === "submitting"}
        className="min-w-0 space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-6"
      >
        <legend className="max-w-full px-2 text-base font-bold sm:text-lg">Your contact information</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="appliance-name" className={labelClass}>
              Your name *
            </label>
            <input
              id="appliance-name"
              name="name"
              required
              maxLength={120}
              autoComplete="name"
              pattern=".*\S.*"
              title="Enter your name"
              autoCapitalize="words"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="appliance-email" className={labelClass}>
              Email *
            </label>
            <input
              id="appliance-email"
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              pattern=".+@.+\..+"
              title="Enter your full email address, including the domain"
              className={fieldClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="appliance-phone" className={labelClass}>
            Phone (optional)
          </label>
          <input
            id="appliance-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            onChange={() => setPhoneError("")}
            aria-invalid={phoneError ? true : undefined}
            aria-describedby={phoneError ? "appliance-phone-error" : undefined}
            autoComplete="tel"
            maxLength={30}
            className={fieldClass}
          />
          {phoneError && (
            <p role="alert" id="appliance-phone-error" className="mt-2 text-sm text-red-200">
              {phoneError}
            </p>
          )}
        </div>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted">
          <input
            name="sms"
            onChange={() => setPhoneError("")}
            type="checkbox"
            className="mt-0.5 h-5 w-5 shrink-0 accent-accent-secondary"
          />
          {SMS_CONSENT_DISCLOSURE}
        </label>
        <p className="text-sm text-muted">
          We use your contact and service details to respond to this request and coordinate repairs.
        </p>
        <div className="flex flex-wrap gap-x-4 text-sm">
          <Link href="/privacy-policy" className="inline-flex min-h-11 items-center text-accent underline">
            Privacy Policy
          </Link>
          <Link href="/terms-of-service" className="inline-flex min-h-11 items-center text-accent underline">
            Terms of Service
          </Link>
        </div>
      </fieldset>
      {status === "error" && (
        <div
          role="alert"
          ref={feedback}
          tabIndex={-1}
          className="scroll-mt-28 rounded-lg border border-red-300/60 p-3 text-sm text-red-200"
        >
          {error}{" "}
          <a
            href={SITE.phoneHref}
            className="inline-flex min-h-11 items-center font-semibold text-accent underline"
          >
            Call {SITE.phone}
          </a>
        </div>
      )}
      <button
        type="submit"
        disabled={preview || status === "submitting"}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-accent px-5 py-3 text-base font-bold text-background transition hover:bg-accent-hover disabled:opacity-60 sm:w-auto"
      >
        {status === "submitting" ? "Sending…" : "Send appliance request"}
      </button>
    </form>
  );
}
