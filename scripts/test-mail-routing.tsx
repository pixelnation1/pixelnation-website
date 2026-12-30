/** Run from the repository root with npx tsx --test scripts/test-mail-routing.tsx. */
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ContactForm } from "@/components/contact/ContactForm";
import { MobileSoftwareRequestForm } from "@/components/services/MobileSoftwareRequestForm";
import { applianceRequestHref } from "@/lib/appliance-services";
import { validMailAddress, validMailState } from "@/lib/nationwide-repair";
import { getRepairRequest, repairRequestHref } from "@/lib/repair-request";

const wizard = {
  booking: true,
  requestCode: "ps5-hdmi-repair",
  repairRequest: getRepairRequest("ps5-hdmi-repair"),
  selection: {
    category: "console-repair",
    issue: "hdmi",
    label: "PlayStation 5 · HDMI port · $149.99 plus tax",
    needsDetails: false,
  },
};

function oneForm(html: string) {
  assert.equal(html.match(/<form\b/g)?.length, 1);
  assert.match(html, /<form[^>]*method="post"/i);
  assert.equal(html.match(/name="contactWebsite"/g)?.length, 1);
  assert.equal(html.match(/type="submit"/g)?.length, 1);
}

test("Mail-in entry links accept known repair codes and keep appliances local", () => {
  assert.equal(repairRequestHref(wizard.requestCode, true), "/mail-in-repair?repair=ps5-hdmi-repair#mail-in-request");
  assert.equal(repairRequestHref("unknown&name=private", true), "/mail-in-repair#mail-in-request");
  assert.equal(repairRequestHref("appliance-repair", true), applianceRequestHref());
});

test("The priced wizard's mail-in option renders a single shipping intake", () => {
  const html = renderToStaticMarkup(<ContactForm {...wizard} mailIn />);
  oneForm(html);
  assert.ok(html.includes(wizard.selection.label));
  assert.match(html, /name="model"[^>]*value="PlayStation 5"/);
  assert.match(html, /<input[^>]*id="model"[^>]*readonly/i);
  for (const name of ["street", "city", "state", "zip", "battery", "symptoms", "offerCode", "confirmed", "sms"]) {
    assert.equal(html.split('name="' + name + '"').length, 2);
  }
  assert.doesNotMatch(html, /\schecked=|contact-intake|Send Repair Request/);
  assert.match(html, /Switch to Emporia drop-off/);
  assert.match(html, /Request mail-in repair/);
});

test("Device families leave room to enter an actual model for either intake method", () => {
  for (const brand of ["Google Pixel", "Tablet", "Other phone"]) {
    const props = {
      booking: true,
      requestCode: "phone-repair",
      repairRequest: getRepairRequest("phone-repair"),
      selection: {
        category: "phone-repair", issue: "screen",
        label: brand + " · Broken screen · Quote needed", needsDetails: false,
      },
    };
    for (const mail of [false, true]) {
      const html = renderToStaticMarkup(<ContactForm {...props} mailIn={mail} />);
      const model = html.match(/<input[^>]*id="(?:contact-device|model)"[^>]*>/i)?.[0];
      assert.ok(model);
      assert.doesNotMatch(model, /readonly/i);
      assert.match(model, /value=""/);
    }
  }
});

test("Mail-in preview cannot submit a request", () => {
  const html = renderToStaticMarkup(<ContactForm {...wizard} mailIn preview />);
  oneForm(html);
  assert.match(html, /<fieldset[^>]*disabled/);
  assert.match(html, /<button[^>]*type="submit"[^>]*disabled/);
});

test("Drop-off, general contact and mobile software keep separate non-shipping forms", () => {
  const dropOff = renderToStaticMarkup(<ContactForm {...wizard} />);
  const contact = renderToStaticMarkup(<ContactForm />);
  const software = renderToStaticMarkup(<MobileSoftwareRequestForm initialService="diagnostics" preview={false} />);
  for (const html of [dropOff, contact, software]) {
    oneForm(html);
    assert.doesNotMatch(html, /name="street"|Request mail-in repair/);
  }
  assert.match(dropOff, /id="contact-intake"/);
  assert.match(dropOff, /Send Repair Request/);
  assert.match(contact, /Send Message/);
  assert.match(software, /name="ownership"/);
  assert.match(software, /name="dataPreference"/);
  assert.match(software, /Mail-in — confirm before shipping/);
});

test("Mobile keyboards and autofill match the booking fields on both routes", () => {
  for (const mailIn of [false, true]) {
    const html = renderToStaticMarkup(<ContactForm {...wizard} mailIn={mailIn} />);
    const control = (key: string) => html.match(new RegExp('<input[^>]*name="' + key + '"[^>]*>', 'i'))?.[0] ?? "";
    assert.match(control("phone"), /inputmode="tel"/i);
    assert.match(control("phone"), /autocomplete="tel"/i);
    assert.match(control("email"), /inputmode="email"/i);
    assert.match(control("email"), /autocapitalize="none"/i);
    if (mailIn) {
      assert.match(control("zip"), /inputmode="numeric"/i);
      assert.match(control("zip"), /autocomplete="postal-code"/i);
      assert.match(control("state"), /autocomplete="address-level1"/i);
      assert.match(control("street"), /autocomplete="street-address"/i);
      assert.match(html, /<legend[^>]*>Return address<\/legend>/);
    } else {
      assert.equal(control("zip"), "");
    }
  }
});

test("The booking form accepts the same state codes as the shipping validator", () => {
  for (const state of ["ks", "CA", "DC", "PR", "AE", "ZZ", "Kansas", ""]) {
    const expected = ["ks", "CA", "DC", "PR", "AE"].includes(state);
    assert.equal(validMailState(state), expected);
    assert.equal(validMailAddress({ street: "123 Example St", city: "Sample", state, zip: "00000" }), expected);
  }
});
