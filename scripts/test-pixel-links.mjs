import assert from "node:assert/strict";
import { pixelLinks, pixelDestination } from "../lib/pixel-links.ts";
import { consoles, options } from "../lib/repair-options.ts";
for (const [slug, path] of Object.entries(pixelLinks)) {
  assert.equal(pixelDestination(slug), path);
  const url = new URL(path, "https://www.pixelnation.co");
  assert.equal(url.origin, "https://www.pixelnation.co");
  const q = url.searchParams;
  for (const key of q.keys()) assert(["via","category","brand","model","issue","repair"].includes(key));
  if (url.pathname !== "/start-repair") continue;
  assert.equal(q.get("via"), "pixel");
  const model = q.get("model") ?? "";
  if (model) assert(consoles.includes(model));
  if (q.has("issue")) assert(options(q.get("category"),model).some(o=>o.id===q.get("issue")));
}
for(const input of ["constructor","__proto__","toString","//example.com","../admin","status?code=private",""]) {
  assert.equal(pixelDestination(input),null);
}
console.log(Object.keys(pixelLinks).length,"routes and 7 invalid selectors passed");
