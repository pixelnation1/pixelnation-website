import assert from "node:assert/strict";
import { caseDraft, prompts } from "../lib/blog/case-study";

const fields = {
  title: "Console with no video",
  symptom: "No picture on startup.",
  test: "Inspected the connector.",
  finding: "A damaged pin.",
  work: "Replaced the port.",
  result: "Video on two monitors.",
  lesson: "Inspect the pads first.",
  extra: "Private customer information",
};
const draft = caseDraft("Console",fields,"PN-12345");
assert.equal(draft.slug,"console-with-no-video");
assert.equal(draft.sections.length,5);
assert.ok(draft.keywords.includes("repair-case-study"));
assert.doesNotMatch(JSON.stringify(draft),/PN-12345|Private customer information/);
for (const [key] of prompts) {
  for (const value of ["", "Call 620-555-0123", "Email demo@example.org", "Look at PN-12345", "IMEI removed", "https://example.org"]) {
    assert.throws(()=>caseDraft("Console",{...fields,[key]:value},"PN-12345"));
  }
}
console.log("Case drafting and privacy checks passed.");
