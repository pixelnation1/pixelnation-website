"use client";

import {pixelHeader} from "@/lib/pixel-client";
import { measure } from "@/lib/repair-visit";
import { ContactHoneypot } from "@/components/contact/ContactHoneypot";
import Link from "next/link";
import { NationwideRequestForm, type MailDraft } from "@/components/contact/NationwideRequestForm";
import { validateMobileSoftwareIntake } from "@/lib/mobile-software-intake";
import { useEffect, useRef, useState } from "react";
import {
  MOBILE_SOFTWARE_PATH,
  MOBILE_SOFTWARE_SERVICES,
  MOBILE_SOFTWARE_BRANDS,
  INTAKE_METHODS,
  DATA_PREFERENCES,
  SOFTWARE_PRICING_NOTE,
  getMobileSoftwareService,
  servicePriceLabel,
} from "@/lib/mobile-software";
import { isValidUsPhone, SMS_CONSENT_DISCLOSURE, SMS_CONSENT_SOURCE_CONTACT } from "@/lib/legal/sms";
import { SITE } from "@/lib/site";
const field =
  "min-h-11 w-full min-w-0 max-w-full rounded-lg border border-card-border bg-background px-4 py-2.5 text-base text-foreground focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary/40";
const label = "mb-1.5 block text-sm font-semibold text-foreground";
export function MobileSoftwareRequestForm({
  initialService,
  preview,
}: {
  initialService: string;
  preview: boolean;
}) {
  const [service, setService] = useState(initialService),
    [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle"),
    [error, setError] = useState("");
  const [simulation, setSimulation] = useState<{
    device_type: string;
    brand: string;
    model: string;
    issue: string;
  } | null>(null);
  const active = useRef(false),
    attempt = useRef({ fields: "", id: "" });
  const item = getMobileSoftwareService(service);
  const [preference, setPreference] = useState<string>(DATA_PREFERENCES[0]);
  const [method, setMethod] = useState<string>(INTAKE_METHODS[0]);
  const [draft, setDraft] = useState<Partial<MailDraft>>();
  const [shipping, setShipping] = useState(false);
  const isMail = method === INTAKE_METHODS[1];
  const mailHeading = useRef<HTMLHeadingElement>(null);
  const originalForm = useRef<HTMLFormElement>(null);
  const previous = (name: string, fallback = "") => String(draft?.software?.[name] ?? fallback);

  const feedback = useRef<HTMLDivElement>(null);
  const [reference, setReference] = useState("");
  const [phoneError, setPhoneError] = useState("");
  useEffect(() => {
    if (status !== "success" && status !== "error") return;
    feedback.current?.focus({ preventScroll: true });
    feedback.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [status]);
  function backToService(next: MailDraft) {
    setDraft((prev) => ({ ...prev, ...next, software: prev?.software }));
    setShipping(false);
    requestAnimationFrame(() => originalForm.current?.querySelector("select")?.focus());
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (active.current) return;
    const form = new FormData(e.currentTarget);
    const contactWebsite = String(form.get("contactWebsite") ?? "");
    const read = (k: string) => String(form.get(k) ?? "").trim();
    const phone = read("phone"),
      smsConsent = form.get("sms") === "on";
    if ((phone && !isValidUsPhone(phone)) || (smsConsent && !phone)) {
      setPhoneError(
        phone
          ? "Check your U.S. phone number, including the area code."
          : "Enter your phone number for texts or uncheck the text message option.",
      );
      setStatus("idle");
      const input = e.currentTarget.querySelector<HTMLInputElement>('[name="phone"]');
      input?.focus({ preventScroll: true });
      input?.scrollIntoView({ block: "center", behavior: "instant" });
      return;
    }
    setPhoneError("");
    const payload = {
      name: read("name"),
      email: read("email"),
      phone,
      service: "Phone Repair",
      preferredContact: phone ? "Either" : "Email",
      smsConsent,
      smsConsentText: smsConsent ? SMS_CONSENT_DISCLOSURE : "",
      smsConsentSource: SMS_CONSENT_SOURCE_CONTACT + " – Mobile Software Repair",
      mobileSoftwareRequest: {
        service,
        brand: read("brand"),
        model: read("model"),
        deviceType: read("deviceType"),
        firmware: read("firmware"),
        carrier: read("carrier"),
        details: read("details"),
        method: read("method"),
        dataPreference: read("dataPreference"),
        ownership: form.get("ownership") === "on",
        consent: form.get("consent") === "on",
      },
    };
    // Collect ownership and data preferences first. Only the nationwide form
    // submits a mail-in, so the software step cannot also create a local quote.
    if (payload.mobileSoftwareRequest.method === INTAKE_METHODS[1]) {
      const checked = validateMobileSoftwareIntake(payload.mobileSoftwareRequest);
      if (contactWebsite.trim() || !checked || !item) {
        setError("Check your device, service, ownership and data preferences.");
        setStatus("error");
        return;
      }
      setDraft({
        ...draft,
        service: "Phone Repair",
        name: payload.name,
        email: payload.email,
        phone,
        smsConsent,
        model: checked.device,
        symptoms: payload.mobileSoftwareRequest.details,
        selectionLabel: item.name + " · " + servicePriceLabel(item),
        software: payload.mobileSoftwareRequest,
      });
      setStatus("idle");
      setError("");
      setShipping(true);
      requestAnimationFrame(() => {
        mailHeading.current?.focus({ preventScroll: true });
        mailHeading.current?.scrollIntoView({ block: "start", behavior: "instant" });
      });
      return;
    }
    const fields = JSON.stringify(payload);
    if (attempt.current.fields !== fields) attempt.current = { fields, id: crypto.randomUUID() };
    active.current = true;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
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
      const body = await res.json();
      if (!res.ok || body.ok !== true || (preview && body.preview !== true)) {
        setStatus("error");
        setError(body.error || "Unable to send the request. Try again.");
        return;
      }
      if (preview) setSimulation(body.quote);
      if (typeof body.reference === "string") setReference(body.reference);
      setStatus("success");
    } catch {
      setStatus("error");
      setError("We couldn’t confirm your request. Please try again or call us.");
    } finally {
      active.current = false;
    }
  }
  if (status === "success")
    return (
      <div
        ref={feedback}
        tabIndex={-1}
        className="scroll-mt-28 space-y-4 rounded-2xl border border-accent-secondary/40 bg-card p-6"
        role="status"
      >
        <h2 className="text-xl font-bold">{preview ? "Preview validation passed" : "Request received"}</h2>
        {reference && (
          <p className="mt-3 text-sm text-muted">
            Save your website reference{" "}
            <strong className="block break-all font-mono text-foreground">{reference}</strong>
          </p>
        )}
        <p className="mt-3 text-muted">
          {preview
            ? "This is a simulation of the RepairForge quote. No live request, ticket or email was created."
            : "We will contact you to confirm next steps, eligibility and final pricing. Your repair has not yet been authorized."}
        </p>
        {simulation && (
          <div className="rounded-xl border border-card-border bg-background p-4">
            <h3 className="font-semibold">RepairForge quote preview</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-muted">Device type</dt>
                <dd>{simulation.device_type}</dd>
              </div>
              <div>
                <dt className="text-muted">Brand / model</dt>
                <dd>
                  {simulation.brand} · {simulation.model}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Issue & intake notes</dt>
                <dd className="mt-1 whitespace-pre-wrap break-words">{simulation.issue}</dd>
              </div>
            </dl>
          </div>
        )}
        <div className="flex flex-wrap gap-4">
          <Link href={MOBILE_SOFTWARE_PATH} className="inline-flex min-h-11 items-center text-accent underline">
            Return to services
          </Link>
          {preview && (
            <button
              className="inline-flex min-h-11 items-center text-accent underline"
              onClick={() => {
                setStatus("idle");
                setSimulation(null);
                setReference("");
                attempt.current = { fields: "", id: "" };
              }}
            >
              Try another sample
            </button>
          )}
        </div>
      </div>
    );
  if (shipping && draft)
    return (
      <section className="min-w-0 space-y-4" aria-labelledby="software-shipping">
        <h2 ref={mailHeading} tabIndex={-1} className="scroll-mt-28 text-xl font-bold" id="software-shipping">
          Finish your mail-in request
        </h2>
        <p className="text-sm text-muted">
          Wait for approval and packing instructions before shipping. Shipping is quoted separately.
        </p>
        <NationwideRequestForm
          mode="mail-in"
          preview={preview}
          initialService="Phone Repair"
          initialRequestCode="phone-repair"
          initialDraft={draft}
          onReturnToDropOff={backToService}
        />
      </section>
    );
  return (
    <form data-repair-intake={true}
      ref={originalForm}
      method="post"
      onSubmit={submit}
      aria-busy={status === "sending"}
      className="min-w-0 space-y-5"
    >
      <ContactHoneypot />
      {preview && (
        <p className="rounded-lg border border-accent-secondary/40 bg-card p-4 text-sm" role="status">
          <strong>Preview only.</strong> Use fictional contact and device details. Test submission runs validation
          and shows the proposed RepairForge quote without sending emails or writing to live systems.
        </p>
      )}
      <fieldset
        disabled={status === "sending"}
        className="min-w-0 space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-6"
      >
        <legend className="max-w-full px-2 text-base font-bold sm:text-lg">Device & service</legend>
        <div>
          <label htmlFor="ms-service" className={label}>
            Requested service *
          </label>
          <select
            id="ms-service"
            name="service"
            className={field}
            required
            value={service}
            onChange={(e) => setService(e.target.value)}
          >
            <option value="">Choose a service</option>
            {MOBILE_SOFTWARE_SERVICES.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name} — {servicePriceLabel(s)}
              </option>
            ))}
          </select>
          {item && (
            <p aria-live="polite" className="mt-2 text-sm font-semibold text-accent">
              <span className="block">{item.name}</span>
              {servicePriceLabel(item)}
              {item.price === null ? " — final price after evaluation" : " + applicable tax"}
            </p>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ms-type" className={label}>
              Device type *
            </label>
            <select
              id="ms-type"
              name="deviceType"
              required
              defaultValue={previous("deviceType", "Phone")}
              className={field}
            >
              <option>Phone</option>
              <option>Tablet</option>
            </select>
          </div>
          <div>
            <label htmlFor="ms-brand" className={label}>
              Brand *
            </label>
            <select id="ms-brand" name="brand" defaultValue={previous("brand")} required className={field}>
              <option value="">Select brand</option>
              {MOBILE_SOFTWARE_BRANDS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="ms-model" className={label}>
            Phone or tablet model (if known)
          </label>
          <input
            name="model"
            autoCorrect="off"
            spellCheck={false}
            autoComplete="off"
            defaultValue={previous("model")}
            id="ms-model"
            className={field}
            maxLength={100}
            placeholder="e.g. Galaxy S24, SM-S921U"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ms-firmware" className={label}>
              Android version (optional)
            </label>
            <input
              name="firmware"
              defaultValue={previous("firmware")}
              id="ms-firmware"
              className={field}
              maxLength={100}
              placeholder="e.g. Android 15"
            />
          </div>
          <div>
            <label htmlFor="ms-carrier" className={label}>
              Cell phone provider (if known)
            </label>
            <input
              name="carrier"
              defaultValue={previous("carrier")}
              id="ms-carrier"
              className={field}
              maxLength={80}
            />
          </div>
        </div>
        <div>
          <label htmlFor="ms-details" className={label}>
            Describe the issue *
          </label>
          <textarea
            id="ms-details"
            name="details"
            defaultValue={draft?.symptoms}
            className={field}
            aria-describedby="ms-details-hint"
            rows={4}
            onChange={(e) => {
              const field = e.currentTarget;
              field.setCustomValidity(
                field.value && field.value.trim().length < 10
                  ? "Describe the problem in at least 10 characters."
                  : "",
              );
            }}
            required
            minLength={10}
            maxLength={1800}
            placeholder="What happened, when did it begin, and does the phone turn on?"
          />
          <p id="ms-details-hint" className="mt-2 text-sm text-muted">
            Use at least 10 characters. Do not include any passwords, PINs, account recovery codes, IMEI or payment
            information.
          </p>
        </div>
      </fieldset>
      <fieldset
        disabled={status === "sending"}
        className="min-w-0 space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-6"
      >
        <legend className="max-w-full px-2 text-base font-bold sm:text-lg">Data & service preferences</legend>
        <div>
          <label htmlFor="ms-data" className={label}>
            Data preservation *
          </label>
          <select
            id="ms-data"
            name="dataPreference"
            required
            className={field}
            value={preference}
            onChange={(e) => setPreference(e.target.value)}
          >
            {DATA_PREFERENCES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <p className="mt-2 text-sm text-muted sm:hidden" aria-live="polite">
            {preference}
          </p>
        </div>
        <div>
          <label htmlFor="ms-method" className={label}>
            Preferred intake *
          </label>
          <select
            id="ms-method"
            name="method"
            required
            value={method}
            disabled={status === "sending"}
            onChange={(e) => setMethod(e.target.value)}
            className={field}
          >
            {INTAKE_METHODS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="ownership"
            defaultChecked={draft?.software?.ownership === true}
            required
            className="mt-0.5 h-5 w-5 shrink-0 accent-accent-secondary"
          />
          I own this device or am authorized to request service and can show proof of ownership.
        </label>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="consent"
            defaultChecked={draft?.software?.consent === true}
            required
            className="mt-0.5 h-5 w-5 shrink-0 accent-accent-secondary"
          />
          I understand the final quote and eligibility must be confirmed. I know that sending this form does not
          approve repairs, account changes or erasing my data.
        </label>
        <p className="text-sm text-muted">{SOFTWARE_PRICING_NOTE}</p>
      </fieldset>
      <fieldset
        disabled={status === "sending"}
        className="min-w-0 space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-6"
      >
        <legend className="max-w-full px-2 text-base font-bold sm:text-lg">Contact information</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ms-name" className={label}>
              Name *
            </label>
            <input
              id="ms-name"
              name="name"
              required
              maxLength={120}
              autoComplete="name"
              pattern=".*\S.*"
              title="Enter your name"
              autoCapitalize="words"
              className={field}
              defaultValue={draft?.name ?? (preview ? "Preview Customer" : "")}
            />
          </div>
          <div>
            <label htmlFor="ms-email" className={label}>
              Email *
            </label>
            <input
              name="email"
              id="ms-email"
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
              className={field}
              defaultValue={draft?.email ?? (preview ? "preview@example.com" : "")}
            />
          </div>
        </div>
        <div>
          <label htmlFor="ms-phone" className={label}>
            Phone (optional)
          </label>
          <input
            id="ms-phone"
            name="phone"
            defaultValue={draft?.phone}
            type="tel"
            inputMode="tel"
            onChange={() => setPhoneError("")}
            aria-invalid={phoneError ? true : undefined}
            aria-describedby={phoneError ? "ms-phone-error" : undefined}
            maxLength={30}
            autoComplete="tel"
            className={field}
          />
          {phoneError && (
            <p role="alert" id="ms-phone-error" className="mt-2 text-sm text-red-200">
              {phoneError}
            </p>
          )}
        </div>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted">
          <input
            name="sms"
            onChange={() => setPhoneError("")}
            defaultChecked={draft?.smsConsent}
            type="checkbox"
            className="mt-0.5 h-5 w-5 shrink-0 accent-accent-secondary"
          />
          {SMS_CONSENT_DISCLOSURE}
        </label>
        <div className="flex flex-wrap gap-x-4 text-sm">
          <Link className="inline-flex min-h-11 items-center text-accent underline" href="/privacy-policy">
            Privacy Policy
          </Link>
          <Link className="inline-flex min-h-11 items-center text-accent underline" href="/terms-of-service">
            Terms of Service
          </Link>
        </div>
      </fieldset>
      {isMail && (
        <p className="text-sm text-muted">
          Next, add your return address and battery condition. Nothing is sent until you finish the mail-in form.
        </p>
      )}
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
        disabled={status === "sending"}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-accent px-5 py-3 text-base font-bold text-background hover:bg-accent-hover disabled:opacity-60 sm:w-auto"
      >
        {status === "sending"
          ? "Validating…"
          : isMail
            ? "Continue to mail-in details"
            : preview
              ? "Test preview request"
              : "Send repair request"}
      </button>
    </form>
  );
}
