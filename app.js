import { NEXT_STEPS, STORAGE_KEY, escapeHtml, parseImport, readSaved, safetyWarning, todayLocal, validateItem } from "./core.js";

const storage = (() => { try { return window.localStorage; } catch { return null; } })();
const loaded = readSaved(storage);
let items = loaded.items;
let persistent = loaded.persistent;
let ready = loaded.ok;
const $ = (selector) => document.querySelector(selector);
const form = $("#itemForm");
form.elements.date.value = todayLocal();

function showStorage(message, recoverable = false) {
  $("#storageNotice").hidden = !message;
  $("#storageText").textContent = message;
  $("#recoverButton").hidden = !recoverable;
}

function setReady(value) {
  ready = value;
  form.querySelectorAll("input,textarea,select,button").forEach((control) => { control.disabled = !value; });
  $("#exportButton").disabled = !value;
}

function save() {
  if (!ready) return;
  if (!persistent) {
    showStorage("Browser storage is unavailable. Changes stay in this tab; export before closing.");
    return;
  }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, items }));
    showStorage("");
  } catch {
    persistent = false;
    showStorage("Could not save to browser storage. Export a backup before closing this tab.");
  }
}

function render() {
  $("#emptyState").hidden = items.length > 0;
  $("#itemList").innerHTML = items.map((item) => {
    const warning = safetyWarning(item.issue);
    return `<article class="log-row"><div class="log-main"><span class="log-marker" aria-hidden="true"></span><div><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.category)} · ${escapeHtml(item.date)}</p><p class="observation">${escapeHtml(item.issue || "No observation added.")}</p>${warning ? `<p class="entry-warning">${escapeHtml(warning)}</p>` : ""}</div></div><div class="log-route"><strong>${escapeHtml(item.status === "completed" ? "Done" : "Next step")}</strong><span>${escapeHtml(item.nextStep)}</span></div><div class="row-actions"><button type="button" class="text-button" data-complete="${escapeHtml(item.id)}">${item.status === "completed" ? "Reopen" : "Mark complete"}</button><button type="button" class="text-button remove-button" data-remove="${escapeHtml(item.id)}">Remove</button></div></article>`;
  }).join("");
}

function updateHazard(text) {
  const message = safetyWarning(text);
  $("#hazardMessage").textContent = message;
  $("#hazardMessage").hidden = !message;
}

form.elements.issue.addEventListener("input", (event) => updateHazard(event.target.value));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  const item = { id: crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`, ...values, status: "planned" };
  const error = validateItem(item);
  $("#formError").textContent = error;
  if (error || !ready) return;
  items.unshift(item);
  save();
  render();
  updateHazard(item.issue);
  $("#message").textContent = "Log entry added. The next step is your choice.";
  form.reset();
  form.elements.date.value = todayLocal();
});

$("#itemList").addEventListener("click", (event) => {
  const complete = event.target.closest("[data-complete]");
  const remove = event.target.closest("[data-remove]");
  if (complete) {
    const item = items.find((entry) => entry.id === complete.dataset.complete);
    if (!item) return;
    item.status = item.status === "completed" ? "planned" : "completed";
    save();
    render();
  } else if (remove) {
    if (!window.confirm("Remove this log entry from this browser?")) return;
    items = items.filter((entry) => entry.id !== remove.dataset.remove);
    save();
    render();
    $("#message").textContent = "Entry removed.";
  }
});

$("#exportButton").addEventListener("click", () => {
  if (!ready) return;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, items }, null, 2)], { type: "application/json" }));
  link.download = "repairloop-backup.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  $("#message").textContent = "Backup exported. Store it privately.";
});

$("#importInput").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    if (file.size > 1_000_000) throw new RangeError("Backup is too large (maximum 1 MB).");
    const imported = parseImport(await file.text());
    if (!window.confirm(`Replace your log with ${imported.length} imported entry(ies)?`)) return;
    items = imported;
    persistent = Boolean(storage);
    setReady(true);
    save();
    render();
    $("#message").textContent = "Backup imported.";
  } catch (error) {
    $("#message").textContent = error instanceof SyntaxError ? "That file is not valid JSON. Existing data was not changed." : error.message;
  } finally {
    event.target.value = "";
  }
});

function startFresh() {
  if (!window.confirm("Clear unreadable saved data and start with an empty log?")) return;
  try { storage?.removeItem(STORAGE_KEY); persistent = Boolean(storage); }
  catch { persistent = false; }
  items = [];
  setReady(true);
  showStorage(persistent ? "" : "Started fresh in temporary, tab-only mode.");
  render();
  updateHazard("");
}

$("#recoverButton").addEventListener("click", startFresh);
$("#resetButton").addEventListener("click", () => {
  if (!window.confirm("Clear all RepairLoop data from this browser?")) return;
  try { storage?.removeItem(STORAGE_KEY); persistent = Boolean(storage); }
  catch { persistent = false; }
  items = [];
  setReady(true);
  showStorage(persistent ? "" : "Data cleared in this tab only; browser storage is unavailable.");
  render();
  updateHazard("");
  $("#message").textContent = "";
});

if (loaded.ok) {
  setReady(true);
  if (loaded.warning) showStorage(loaded.warning);
} else {
  setReady(false);
  showStorage(loaded.warning, true);
}
render();
