import assert from "node:assert/strict";
import { test } from "node:test";
import { EMPTY_REQ } from "./engine";
import { mockExtract } from "./mock";

const read = (msg: string) => mockExtract(msg, EMPTY_REQ);

test("reads metric values as written", () => {
  const r = read("40 bar, 20 m³/h, fluid at 60°C");
  assert.deepEqual([r.pressureBar, r.flowM3h, r.tempC], [40, 20, 60]);
});

test("converts psi, l/min, l/s and °F to the catalogue's units", () => {
  assert.equal(read("870 psi").pressureBar, 59.98);
  assert.equal(read("250 l/min").flowM3h, 15);
  assert.equal(read("5 l/s").flowM3h, 18);
  assert.equal(read("water at 140°F").tempC, 60);
  assert.equal(read("water at 140 F").tempC, 60);
});

test("reads a thousands separator in psi and l/min", () => {
  assert.equal(read("1,500 psi").pressureBar, 103.42);
  assert.equal(read("1.200 l/min").flowM3h, 72);
});

test("keeps earlier values when a message does not mention them", () => {
  const r = mockExtract("6 units please", { ...EMPTY_REQ, pressureBar: 40 });
  assert.deepEqual([r.pressureBar, r.quantity], [40, 6]);
});

test("requires food certification for juice, milk, pharma and hygienic use", () => {
  for (const msg of ["Juice factory", "pump for milk", "Pharma loop", "hygienic pumps", "Fruchtsaft", "Pumpe für Saft"])
    assert.equal(read(msg).foodGrade, true, msg);
});

test("does not require food certification for other industries", () => {
  for (const msg of ["Boiler feed", "Mining dewatering", "Papierwirtschaft"]) assert.equal(read(msg).foodGrade, null, msg);
});
