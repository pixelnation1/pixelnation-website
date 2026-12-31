import {retail,type Rates} from "./retail-rates";
import { getRepairRequest } from "@/lib/repair-request";
import { galaxies, iphones } from "@/lib/phone-prices";
import { options, consoles, amount, other } from "@/lib/repair-options";

// Rebuild the selected service from the catalog on the server. A pasted price
// or edited summary must never determine a quote or an amount due.
export function mailSelection(raw: unknown, service: string, model: string,rates?:Rates|null) {
  const v = raw as Record<string, unknown>;
  const category =
    typeof v?.selectionCategory === "string" ? v.selectionCategory : "";
  const issue = v?.selectionIssue;
  if (
    !category ||
    typeof issue !== "string" ||
    getRepairRequest(category)?.inquiry !== service
  )
    return;
  const phone =
    category === "phone-repair"
      ? iphones.find((p) => "iPhone " + p.model === model) ||
        galaxies.find((p) => "Galaxy " + p.model === model)
      : undefined;
  const listed =
    category === "console-repair" ? consoles.includes(model) : !!phone;
  const option = [
    ...options(category, listed ? model : "", phone),
    other,
  ].find((item) => item.id === issue);
  if (!option) return;
  const selected=listed?retail(option,model,rates??null):option;
  const price = listed && !selected.from ? (selected.price ?? null) : null;
  const label = [
    model.replace(/[\r\n·]/g, " "),
    selected.label,
    selected.price && (listed || selected.from)
      ? amount(selected) + " plus tax"
      : "Quote needed",
    selected.note,
  ]
    .filter(Boolean)
    .join(" · ");
  return { label, price };
}
