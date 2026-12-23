function normalize(value: string) {
  return value
    .toLowerCase()
    .replaceAll("+", "plus")
    .replace(/[^a-z0-9]/g, "");
}

const aliases: Record<string, string[]> = {
  "PlayStation 5": ["PS5"],
  "PlayStation 4": ["PS4"],
  "Xbox Series X": ["XSX"],
  "Xbox Series S": ["XSS"],
  "Xbox One": ["XB1"],
  "Nintendo Switch Lite": ["Switch Lite", "NS Lite"],
  "Nintendo Switch OLED": ["Switch OLED"],
};

export function matchesModel(model: string, query: string) {
  const raw = normalize(query);
  if (raw.startsWith("samsung") && !model.startsWith("Galaxy ")) return false;
  if (raw.startsWith("apple") && !model.startsWith("iPhone ")) return false;
  if (!raw && query.trim()) return false;
  const term = raw.replace(/^samsung/, "").replace(/^apple/, "");
  return [model, ...(aliases[model] ?? [])].some(name => normalize(name).includes(term));
}
