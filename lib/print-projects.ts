export const projects = [
  { label: "Custom print", hint: "Describe your idea, or share a model you have permission to print." },
  { label: "Deck box", hint: "How many cards should fit? Include sleeve type and any space you need for tokens.", range: [20, 35] },
  { label: "Life counter", hint: "Tell us the starting life total, number of wheels and preferred colors.", range: [10, 15] },
  { label: "Dice tray or tower", hint: "Include the dice size and the space you have on your table.", range: [15, 40] },
  { label: "Phone or controller stand", hint: "Which device and case should fit? Tell us where the charging cable goes.", range: [10, 25] },
  { label: "Business card holder", hint: "Include card dimensions, how many cards it should hold and your brand colors.", range: [20, 35] },
  { label: "Logo or QR display", hint: "Describe the counter space, the sign text and the logo or code you can provide.", range: [25, 45] },
  { label: "Business or bulk order", hint: "Describe the event, quantities per design and any packaging requirements." },
  { label: "Prototype or noncritical replacement", hint: "Describe the fit, measurements and intended use. We do not accept medical or safety-critical parts." },
  { label: "Ornament or personalized gift", hint: "Provide the wording exactly as you want it printed, plus your preferred style." },
] as const;

export const colors = [
  ["Black", "#171923"], ["White", "#f7f5ec"], ["Blue", "#3070dc"],
  ["Green", "#259a63"], ["Red", "#de424b"], ["Gold", "#e7b43a"],
] as const;

export function pilotRange(label: string, count: number) {
  const project = projects.find(p => p.label === label);
  if (!project || !("range" in project) || !Number.isInteger(count) || count < 1 || count > 9) return null;
  return project.range.map(price => price * count).join("–$");
}

export function printSummary(data: FormData, category: string, design?: string) {
  const value = (key: string) => String(data.get(key) ?? "").trim();
  const quantity = Number(value("quantity"));
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9999) throw new Error("Enter a quantity between 1 and 9,999.");
  const idea = value("idea");
  if (idea.length < 10) throw new Error("Tell us a little more about the print (at least 10 characters).");
  const link = value("reference");
  if (link) {
    let url: URL;
    try { url = new URL(link); } catch { throw new Error("Check your reference link."); }
    if (url.protocol !== "https:" || url.username || url.password) throw new Error("Use an HTTPS reference link without login details.");
  }
  const summary = [
    category, design && "Design: " + design, "Project: " + value("project"), "Quantity: " + quantity,
    value("meshSize") && "Attached STL geometry (mm): " + value("meshSize"),
    value("size") && "Dimensions: " + value("size"), "Material preference: " + value("material"),
    "Colors: " + (data.getAll("color").join(", ") || "Open to suggestions"),
    value("date") && "Preferred pickup: " + value("date"),
    link && "Reference: " + link, idea,
  ].filter(Boolean).join("\n");
  if (summary.length > 4000) throw new Error("Please shorten the project details or link.");
  return summary;
}
