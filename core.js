export const STORAGE_KEY = "repairloop.items.v1";
export function todayLocal(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export const CATEGORIES = ["Electronics", "Appliance", "Clothing", "Furniture", "Bike", "Other"];
export const NEXT_STEPS = [
  "Check warranty or the maker's official support",
  "Contact a qualified repair professional",
  "Ask a local repair or reuse group",
  "Contact a local collection or recycling service"
];

export function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function validateItem(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) return "Item details are missing.";
  if (typeof item.id !== "string" || !item.id.trim()) return "Item ID is missing.";
  if (typeof item.name !== "string" || !item.name.trim() || item.name.length > 100) return "Enter an item name up to 100 characters.";
  if (!CATEGORIES.includes(item.category)) return "Choose a listed item category.";
  if (typeof item.issue !== "string" || item.issue.length > 600) return "Describe the issue in 600 characters or fewer.";
  if (!NEXT_STEPS.includes(item.nextStep)) return "Choose a safe next step.";
  if (!validDate(item.date)) return "Choose a valid date.";
  if (!["planned", "completed"].includes(item.status)) return "Choose a valid status.";
  return "";
}

export function validData(data) {
  if (!data || data.version !== 1 || !Array.isArray(data.items)) return false;
  const ids = new Set();
  return data.items.every((item) => {
    if (validateItem(item) || ids.has(item.id)) return false;
    ids.add(item.id);
    return true;
  });
}

export function parseImport(text) {
  const data = JSON.parse(text);
  if (!validData(data)) throw new TypeError("This is not a valid RepairLoop backup (version 1).");
  return data.items;
}

export function readSaved(storage) {
  let raw;
  try { raw = storage.getItem(STORAGE_KEY); }
  catch { return { ok: true, items: [], persistent: false, warning: "Browser storage is unavailable. Changes stay in this tab; export before closing." }; }
  if (raw === null) return { ok: true, items: [], persistent: true, warning: "" };
  try {
    const data = JSON.parse(raw);
    if (!validData(data)) throw new TypeError();
    return { ok: true, items: data.items, persistent: true, warning: "" };
  } catch {
    return { ok: false, items: [], persistent: false, warning: "Saved log is unreadable and has not been overwritten. Import a valid backup or choose Start fresh." };
  }
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function safetyWarning(issue) {
  return /smok|sparks?|overheat|too hot|swollen|leak|burning smell/i.test(String(issue))
    ? "Possible immediate hazard noted. Stop using the item, do not open or handle it, and contact qualified local help or emergency services as appropriate."
    : "";
}
