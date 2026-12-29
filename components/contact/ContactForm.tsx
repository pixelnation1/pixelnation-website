"use client";

import { PhotoField, clearChoice } from "./RepairExtras";
import { NationwideRequestForm, type MailDraft } from "./NationwideRequestForm";
import { ContactHoneypot } from "@/components/contact/ContactHoneypot";

import Link from "next/link";
import { applianceRequestHref } from "@/lib/appliance-services";
import { useRef, useState } from "react";
import {
  FORM_SERVICE_OPTIONS,
  isRepairInquiry,
  PREFERRED_CONTACT_OPTIONS,
  REPAIR_SERVICE_OPTIONS,
} from "@/lib/contact-page";
import {
  isValidUsPhone,
  SMS_CONSENT_DISCLOSURE,
  SMS_CONSENT_PHONE_ERROR,
  SMS_CONSENT_SOURCE_CONTACT,
} from "@/lib/legal/sms";
import type { getRepairRequest } from "@/lib/repair-request";
import { SITE } from "@/lib/site";

const fieldClass =
  "min-h-11 w-full rounded-lg border border-card-border bg-background px-4 py-2.5 text-base text-foreground placeholder:text-muted/50 focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary/40 sm:text-sm";

type FormState = {
  name: string;
  email: string;
  phone: string;
  service: string;
  deviceType: string;
  intake: string;
  preferredDropOff: string;
  description: string;
  preferredContact: string;
  smsConsent: boolean;
};

const initialState: FormState = {
  name: "",
  email: "",
  phone: "",
  service: "",
  deviceType: "",
  intake: "",
  preferredDropOff: "",
  description: "",
  preferredContact: "",
  smsConsent: false,
};

export function ContactForm({ repairRequest, requestCode, mailIn = false, booking = false, selection, preview = false }: {
  preview?: boolean;
  selection?: { label: string; needsDetails: boolean; category: string; issue: string };
  requestCode?: string;
  repairRequest?: ReturnType<typeof getRepairRequest>;
  mailIn?: boolean;
  booking?: boolean;
}) {
  const startingForm = {
    ...initialState,
    service: repairRequest?.inquiry ?? "",
    deviceType: repairRequest?.device ?? "",
    intake: mailIn ? "Mail-in" : selection ? "Walk-in" : "",
    preferredContact: booking ? "Email" : "",
  };
  const attempt = useRef({ fields: "", id: "" });
  const [form, setForm] = useState<FormState>(startingForm);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    "idle",
  );
  const [photo, setPhoto] = useState("");
  const [mailDraft, setMailDraft] = useState<MailDraft>();
  const intakeField = useRef<HTMLSelectElement>(null);
  const mailHeading = useRef<HTMLHeadingElement>(null);
  const [preparing, setPreparing] = useState(false);
  const [code, setCode] = useState("");
  const [receipt, setReceipt] = useState(false);
  const [updates, setUpdates] = useState<string[]>([]);
  const [reference, setReference] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    phone?: string;
    smsConsent?: string;
  }>({});

  const isRepair = booking || isRepairInquiry(form.service);
  const optionalNotes = selection && !selection.needsDetails;
  const prefersDropOff = booking && form.intake === "Walk-in";
  const mailSelected = isRepair && form.intake === "Mail-in";
  const showExtras = !!selection || (isRepair && !!mailDraft);

  // Keep both drafts in this tab's component state. Never place contact data,
  // photos, addresses, consent or offer codes in URLs or browser storage.
  function returnToDropOff(draft: MailDraft) {
    setMailDraft(draft);
    setPhoto(draft.photo);
    setCode(draft.offerCode);
    setForm(prev => ({
      ...prev, intake: "Walk-in",
      service: !selection && draft.service && isRepairInquiry(draft.service) ? draft.service : prev.service,
      name: draft.name, email: draft.email, phone: draft.phone,
      deviceType: selection && repairRequest?.device ? repairRequest.device : draft.model,
      description: draft.symptoms, smsConsent: draft.smsConsent,
    }));
    setStatus("idle");
    setFieldErrors({});
    requestAnimationFrame(() => intakeField.current?.focus());
  }

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate(): boolean {
    const next: { phone?: string; smsConsent?: string } = {};

    if (!isRepair && !form.phone.trim()) {
      next.phone = "Please enter a mobile phone number.";
    } else if (form.phone.trim() && !isValidUsPhone(form.phone)) {
      next.phone =
        "Please enter a valid U.S. phone number (for example, 620-779-7158 or (620) 779-7158).";
    }

    if (form.smsConsent && (!form.phone.trim() || !isValidUsPhone(form.phone))) {
      next.smsConsent = SMS_CONSENT_PHONE_ERROR;
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (preview || preparing || mailSelected || status === "submitting") return;
    const contactWebsite = String(new FormData(e.currentTarget).get("contactWebsite") ?? "");
    setErrorMessage("");

    if ((!selection || selection.needsDetails) && form.description.trim().length < 10) {
      setStatus("error");
      setErrorMessage("Please enter at least 10 characters about what happened.");
      return;
    }

    if (!validate()) {
      setStatus("error");
      setErrorMessage("Please correct the highlighted fields and try again.");
      return;
    }

    setStatus("submitting");

    const smsConsent = form.smsConsent === true;
    const requestDetails = [
      selection ? `Requested repair: ${selection.label}` : isRepair && repairRequest?.inquiry === form.service ? `Requested repair: ${repairRequest.label}` : "",
      prefersDropOff && form.preferredDropOff.trim() ? `Preferred drop-off: ${form.preferredDropOff.trim()}` : "",
      isRepair && form.intake ? `Intake preference: ${form.intake}` : "",
    ].filter(Boolean);
    const payload = {
      ...(showExtras ? { offerCode: code.trim().toUpperCase(), devicePhoto: photo || undefined, receiptRequested: receipt } : {}),
      name: form.name,
      email: form.email,
      phone: form.phone,
      service: form.service,
      deviceType: isRepair ? form.deviceType : "",
      description: [form.description.trim(), ...requestDetails].filter(Boolean).join("\n"),
      preferredContact: isRepair ? (form.phone.trim() ? "Either" : "Email") : form.preferredContact,
      smsConsent,
      smsConsentText: smsConsent ? SMS_CONSENT_DISCLOSURE : "",
      smsConsentTimestamp: smsConsent ? new Date().toISOString() : null,
      smsConsentSource: SMS_CONSENT_SOURCE_CONTACT,
    };

    const fields = JSON.stringify({ ...payload, smsConsentTimestamp: null });
    if (attempt.current.fields !== fields) attempt.current = { fields, id: crypto.randomUUID() };
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(showExtras && photo ? { "x-pn-photo": "1" } : {}) },
        body: JSON.stringify({ ...payload, contactWebsite, inquiryId: attempt.current.id }),
      });
      const data = (await res.json()) as { ok?: boolean; updates?: string[]; reference?: string; message?: string; error?: string };

      if (!res.ok || data.ok !== true) {
        setStatus("error");
        setErrorMessage(data.error ?? "Something went wrong. Please try again or call us.");
        return;
      }

      attempt.current = { fields: "", id: "" };
      setReference(data.reference ?? "");
      setUpdates(data.updates ?? []);
      setPhoto(""); setReceipt(false); setCode("");
      if (selection) clearChoice();
      setMailDraft(undefined);
      setStatus("success");
      setForm(startingForm);
      setFieldErrors({});
    } catch {
      setStatus("error");
      setErrorMessage(
        `Unable to send your message. Please call ${SITE.phone} or email ${SITE.email}.`,
      );
    }
  }

  if (status === "success") {
    return (
      <div
        className="rounded-2xl border border-accent-secondary/40 bg-accent-secondary-muted p-8 text-center"
        role="status"
        aria-live="polite"
      >
        <p className="text-lg font-semibold text-foreground">{booking ? "Repair request received" : "Message sent"}</p>
        {updates.map(message => <p key={message} className="mt-3 text-sm text-muted">{message}</p>)}
        {reference && <div className="mt-4 rounded-xl border border-white/15 bg-background p-4 text-sm">
          <p className="font-semibold">Save your request reference</p>
          <code className="my-2 block select-all break-all text-accent">{reference}</code>
          <p>Use this when contacting the shop. Online tracking uses the separate RF code issued at check-in.</p>
        </div>}
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {booking
            ? "We’ll follow up during shop hours to confirm your next step."
            : `Thank you for contacting PixelNation. We’ll respond during business hours (${SITE.hours}).`}
          {" "}For urgent help, call{" "}
          <a href={SITE.phoneHref} className="font-medium text-accent-secondary">
            {SITE.phone}
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => selection ? window.location.assign("/start-repair") : setStatus("idle")}
          className="mt-6 inline-flex min-h-11 items-center px-3 text-sm font-semibold text-accent hover:underline"
        >
          {booking ? "Request another repair" : "Send another message"}
        </button>
      </div>
    );
  }

  if (mailSelected) {
    return (
      <section aria-labelledby="mail-intake-heading" className="min-w-0 space-y-4">
        <h2 ref={mailHeading} tabIndex={-1} id="mail-intake-heading" className="scroll-mt-24 text-xl font-semibold">
          Nationwide mail-in repair
        </h2>
        <p className="text-sm leading-relaxed text-muted">
          Shipping is quoted separately. Wait for our confirmation before sending your device.
          Do not ship damaged or swollen batteries.
        </p>
        <NationwideRequestForm
          mode="mail-in"
          preview={preview}
          initialService={form.service}
          initialRequestCode={repairRequest?.inquiry === form.service ? requestCode : undefined}
          initialDraft={{
            ...mailDraft,
            service: form.service, model: form.deviceType, symptoms: form.description,
            name: form.name, email: form.email, phone: form.phone,
            photo, smsConsent: form.smsConsent, offerCode: code,
            selectionLabel: selection?.label ?? "",
            selectionCategory: selection?.category,
            selectionIssue: selection?.issue,
            // Customer-entered models stay editable in both forms.
            lockModel: !!selection && !!repairRequest?.device,
          }}
          onReturnToDropOff={returnToDropOff}
        />
      </section>
    );
  }

  return (
    <form method="post" onSubmit={handleSubmit} className="space-y-5">
      <ContactHoneypot />
      {!selection && <div>
        <label htmlFor="contact-service" className="mb-1.5 block text-xs font-semibold uppercase text-foreground">
          {booking ? "What needs repair?" : "Inquiry type"} <span className="text-accent">*</span>
        </label>
        <select
          id="contact-service"
          name="service"
          disabled={preparing || status === "submitting"}
          required
          value={form.service}
          onChange={(e) => {
            const service = e.target.value;
            if (service === "Appliance Repair") { window.location.assign(applianceRequestHref()); return; }
            setForm((prev) => ({
              ...prev,
              service,
              deviceType: repairRequest && prev.deviceType === repairRequest.device && service !== repairRequest.inquiry
                ? ""
                : prev.deviceType,
            }));
          }}
          className={fieldClass}
        >
          <option value="">{booking ? "Choose a repair type" : "Select an inquiry type"}</option>
          {(booking ? REPAIR_SERVICE_OPTIONS : FORM_SERVICE_OPTIONS).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>}

      {isRepair && (
        <div>
          <label htmlFor="contact-intake" className="mb-1.5 block text-sm font-semibold text-foreground">
            How will you get it to us?
          </label>
          <select
            ref={intakeField}
            id="contact-intake"
            name="intake"
            value={form.intake}
            disabled={preparing || status === "submitting"}
            onChange={e => {
              updateField("intake", e.target.value);
              if (e.target.value === "Mail-in") {
                requestAnimationFrame(() => {
                  mailHeading.current?.focus({ preventScroll: true });
                  mailHeading.current?.scrollIntoView({ block: "start" });
                });
              }
            }}
            className={fieldClass + " scroll-mt-24"}
          >
            <option value="">Choose an option</option>
            <option value="Walk-in">Drop off in Emporia</option>
            <option value="Mail-in">Mail it in</option>
            <option value="Not sure">I’m not sure yet</option>
          </select>
        </div>
      )}
      <div>
        <label htmlFor="contact-description" className="mb-1.5 block text-xs font-semibold uppercase text-foreground">
          {form.service === "Data Recovery" ? "What happened and what files do you need recovered?" : optionalNotes ? "Additional notes (optional)" : isRepair ? "Description of the problem" : "Your message"} {!optionalNotes && <span className="text-accent">*</span>}
        </label>
        <textarea
          id="contact-description"
          name="description"
          required={!optionalNotes}
          minLength={optionalNotes ? undefined : 10}
          rows={selection ? 2 : 5}
          placeholder={form.service === "Data Recovery" ? "Describe the device model, symptoms, previous repairs, whether a backup exists, and file types you need." : isRepair
            ? "Describe symptoms, damage, and what you need recovered or repaired."
            : "Tell us what you need help with."}
          value={form.description}
          onChange={(e) => updateField("description", e.target.value)}
          className={`${fieldClass} resize-y ${selection ? "min-h-16" : "min-h-[120px]"}`}
        />
        {form.service === "Data Recovery" && <p className="mt-2 text-xs text-muted">Do not enter passwords, passcodes, private files or sensitive information. Only request service for a device you own or are authorized to manage.</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold uppercase text-foreground">
            Your name <span className="text-accent">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            maxLength={120}
            autoComplete="name"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold uppercase text-foreground">
            Email address <span className="text-accent">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            className={fieldClass}
          />
        </div>
      </div>

      <details key={isRepair ? "repair" : "general"} open={!!selection || !isRepair || !!fieldErrors.phone || !!fieldErrors.smsConsent || undefined} className="space-y-4">
        <summary className="cursor-pointer font-medium">{selection ? "Device, drop-off and phone details" : isRepair ? "Add model, drop-off, or phone details (optional)" : "Phone and text updates"}</summary>
        {isRepair && (
            <div>
              <label htmlFor="contact-device" className="mb-1.5 block text-xs font-semibold uppercase text-foreground">
                {selection && repairRequest?.device ? "Selected device" : "Device model (optional)"}
              </label>
              <input
                id="contact-device"
                readOnly={!!selection && !!repairRequest?.device}
                name="deviceType"
                type="text"
                maxLength={120}
                placeholder="e.g. iPhone 14 or PlayStation 5"
                value={form.deviceType}
                onChange={(e) => updateField("deviceType", e.target.value)}
                className={fieldClass}
              />
            </div>
        )}

        {prefersDropOff && (
          <div>
            <label htmlFor="contact-drop-off" className="mb-1.5 block text-xs font-semibold uppercase text-foreground">
              Preferred drop-off day or time (optional)
            </label>
            <input
              id="contact-drop-off"
              name="preferredDropOff"
              type="text"
              maxLength={80}
              placeholder="e.g. Thursday after 4 PM"
              value={form.preferredDropOff}
              onChange={(e) => updateField("preferredDropOff", e.target.value)}
              className={fieldClass}
            />
          </div>
        )}
        <div>
          <label htmlFor="contact-phone" className="mb-1.5 block text-xs font-semibold uppercase text-foreground">
            Mobile phone number {isRepair ? "(optional)" : <span className="text-accent">*</span>}
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            required={!isRepair}
            autoComplete="tel"
            inputMode="tel"
            placeholder="(620) 779-7158"
            value={form.phone}
            onChange={(e) => {
              updateField("phone", e.target.value);
              if (fieldErrors.phone || fieldErrors.smsConsent) {
                setFieldErrors((prev) => ({
                  ...prev,
                  phone: undefined,
                  smsConsent: undefined,
                }));
              }
            }}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? "contact-phone-error" : "contact-phone-hint"}
            className={fieldClass}
          />
          <p id="contact-phone-hint" className="mt-1.5 text-xs text-muted">
            U.S. formats accepted (for example, 620-779-7158 or (620) 779-7158).
          </p>
          {fieldErrors.phone ? (
            <p id="contact-phone-error" className="mt-1.5 text-sm text-accent" role="alert">
              {fieldErrors.phone}
            </p>
          ) : null}
        </div>

        <div className="rounded-xl border border-card-border bg-background/80 p-4 sm:p-5">
          <div className="flex gap-3">
            <input
              id="contact-sms-consent"
              name="smsConsent"
              type="checkbox"
              checked={form.smsConsent}
              onChange={(e) => {
                updateField("smsConsent", e.target.checked);
                if (fieldErrors.smsConsent) {
                  setFieldErrors((prev) => ({ ...prev, smsConsent: undefined }));
                }
              }}
              className="mt-1 h-4 w-4 shrink-0 accent-accent-secondary"
              aria-describedby="contact-sms-consent-help contact-sms-legal-links"
            />
            <label htmlFor="contact-sms-consent" className="cursor-pointer text-sm leading-relaxed text-muted">
              {SMS_CONSENT_DISCLOSURE}
            </label>
          </div>
          <p id="contact-sms-legal-links" className="mt-3 pl-7 text-sm text-muted">
            View our{" "}
            <Link href="/privacy-policy" className="font-medium text-accent-secondary hover:underline">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link href="/terms-of-service" className="font-medium text-accent-secondary hover:underline">
              Terms of Service
            </Link>
            .
          </p>
          <p id="contact-sms-consent-help" className="mt-2 pl-7 text-xs text-muted">
            Optional. You can submit this form without agreeing to SMS messages.
          </p>
          {fieldErrors.smsConsent ? (
            <p className="mt-2 pl-7 text-sm text-accent" role="alert">
              {fieldErrors.smsConsent}
            </p>
          ) : null}
        </div>
      </details>

      {!isRepair && <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase text-foreground">
          Preferred contact method <span className="text-accent">*</span>
        </legend>
        <div className="flex flex-wrap gap-4">
          {PREFERRED_CONTACT_OPTIONS.map((option) => (
            <label
              key={option}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm text-muted"
            >
              <input
                type="radio"
                name="preferredContact"
                value={option}
                required
                checked={form.preferredContact === option}
                onChange={() => updateField("preferredContact", option)}
                className="accent-accent-secondary"
              />
              {option}
            </label>
          ))}
        </div>
      </fieldset>}

      {showExtras && <fieldset disabled={status === "submitting"} className="min-w-0 space-y-4 rounded-xl border border-white/15 p-4">
        <legend className="px-2 font-semibold">Optional repair details</legend>
        <PhotoField initialPhoto={!!photo} onPhoto={(value, busy) => { setPhoto(value); setPreparing(busy); }} />
        <div>
          <label className="block font-semibold" htmlFor="offer-code">Repair discount code</label>
          <input id="offer-code" value={code} onChange={e => setCode(e.target.value.toUpperCase())}
            className={fieldClass + " mt-2"} placeholder="PN-XXXXXXXXXXXX" pattern="PN-[A-F0-9]{12}" maxLength={15}
            title="Enter PN- followed by the 12 letters and numbers from your offer email." />
          <p className="mt-2 text-sm text-muted">Use the email that received the offer. We check your code when you submit. $10 off eligible repairs of $75 or more before tax, applied at checkout after verification. One per customer. Cannot be combined.</p>
        </div>
        <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-accent" checked={receipt} onChange={e => setReceipt(e.target.checked)} />Email me a confirmation with my request reference.</label>
      </fieldset>}

      {status === "error" && errorMessage ? (
        <p className="text-sm text-accent" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={preview || preparing || status === "submitting"}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-background transition hover:bg-accent-hover disabled:opacity-60 sm:w-auto"
      >
        {preview ? "Preview only" : preparing ? "Preparing photo…" : status === "submitting" ? "Sending…" : isRepair ? "Send Repair Request" : "Send Message"}
      </button>
      <p className="text-xs text-muted">
        Prefer to talk? Call{" "}
        <a href={SITE.phoneHref} className="text-accent-secondary hover:underline">
          {SITE.phone}
        </a>
        .
      </p>
    </form>
  );
}

