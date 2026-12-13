import test from "node:test";
import assert from "node:assert/strict";
import { NEXT_STEPS, parseImport, readSaved, safetyWarning, todayLocal, validData, validateItem } from "../core.js";

const item = { id: "r1", name: "Desk lamp", category: "Appliance", issue: "Switch is unreliable", nextStep: NEXT_STEPS[1], date: "2026-03-01", status: "planned" };

test("validates log entries and rejects unsupported next steps", () => {
  assert.equal(validateItem(item), "");
  assert.match(validateItem({ ...item, nextStep: "Open the casing" }), /safe next step/);
  assert.equal(validData({ version: 1, items: [item] }), true);
  assert.equal(validData({ version: 1, items: [item, item] }), false);
});

test("uses the local date rather than a UTC-shifted calendar day", () => {
  assert.equal(todayLocal(new Date(2026, 0, 2)), "2026-01-02");
});

test("imports only valid backups and leaves malformed data rejected", () => {
  assert.deepEqual(parseImport(JSON.stringify({ version: 1, items: [item] })), [item]);
  assert.throws(() => parseImport("[]"), /valid RepairLoop backup/);
  assert.throws(() => parseImport("{"), SyntaxError);
});

test("flags potential hazards without giving repair instructions", () => {
  assert.match(safetyWarning("battery is swollen"), /Stop using/);
  assert.equal(safetyWarning("loose thread"), "");
  assert.match(safetyWarning("smoke"), /do not open or handle it/);
  assert.doesNotMatch(safetyWarning("smoke"), /open the|remove the|cut the|disassemble the/i);
});

test("corrupt storage remains untouched until explicit reset", () => {
  assert.equal(readSaved({ getItem: () => "{broken" }).ok, false);
  assert.equal(readSaved({ getItem: () => { throw Error("blocked"); } }).persistent, false);
});
