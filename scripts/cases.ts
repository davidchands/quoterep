import { EMPTY_REQ, Requirements } from "../lib/engine";

// 20 simulated buyer requests. "truth" is the real requirement; the expected product
// is computed from it by the deterministic engine, so the answer key is objective.
// `also`: other answers that are equally right (e.g. bronze for seawater, which the spec numbers alone don't capture).
export type Case = { msg: string; truth: Partial<Requirements>; also?: string[] };

export const CASES: Case[] = [
  { msg: "We need 6 pumps for our food plant in Austria, 40 bar, 20 m³/h, fluid at 60°C.", truth: { pressureBar: 40, flowM3h: 20, tempC: 60, quantity: 6, foodGrade: true, country: "Austria" } },
  { msg: "Wir brauchen 3 Pumpen für Kühlwasser, 12 bar, 10 m³/h, 30 Grad, Lieferung nach Deutschland.", truth: { pressureBar: 12, flowM3h: 10, tempC: 30, quantity: 3, country: "Germany" } },
  { msg: "Brewery in Bavaria: 2 hygienic pumps for wort, 5 bar, 35 m³/h, 98°C.", truth: { pressureBar: 5, flowM3h: 35, tempC: 98, quantity: 2, foodGrade: true, country: "Germany" } },
  { msg: "Chemical plant, ATEX zone 1, 20 bar, 40 m³/h, solvent at 70°C, 4 units to Poland.", truth: { pressureBar: 20, flowM3h: 40, tempC: 70, quantity: 4, atex: true, country: "Poland" } },
  { msg: "Need one pump: 870 psi, 25 m³/h, water at 50°C, delivery Switzerland.", truth: { pressureBar: 60, flowM3h: 25, tempC: 50, quantity: 1, country: "Switzerland" } },
  { msg: "Dairy in France needs 10 pumps, 8 bar, 250 l/min, milk at 75°C.", truth: { pressureBar: 8, flowM3h: 15, tempC: 75, quantity: 10, foodGrade: true, country: "France" } },
  { msg: "Hot oil transfer, 30 bar, 15 m³/h, 135°C, 2 units, Italy.", truth: { pressureBar: 30, flowM3h: 15, tempC: 135, quantity: 2, country: "Italy" } },
  { msg: "Mining dewatering: 90 bar, 55 m³/h, 25°C, 3 pumps, Germany.", truth: { pressureBar: 90, flowM3h: 55, tempC: 25, quantity: 3, country: "Germany" } },
  { msg: "Juice factory, 14 bar, 12 m³/h, 85°C, 5 Stück, Österreich.", truth: { pressureBar: 14, flowM3h: 12, tempC: 85, quantity: 5, foodGrade: true, country: "Austria" } },
  { msg: "Chocolate production, 40 bar, 20 m³/h, 120°C, 2 units, Belgium.", truth: { pressureBar: 40, flowM3h: 20, tempC: 120, quantity: 2, foodGrade: true, country: "Belgium" } },
  { msg: "Washing system, 22 bar, 16 m³/h, 60°C, 8 units to Netherlands.", truth: { pressureBar: 22, flowM3h: 16, tempC: 60, quantity: 8, country: "Netherlands" } },
  { msg: "Seawater cooling on a ship, 10 bar, 12 m³/h, 20°C, 2 pumps, Germany.", truth: { pressureBar: 10, flowM3h: 12, tempC: 20, quantity: 2, country: "Germany" }, also: ["KP-200-BR"] },
  { msg: "Pharma hygienic loop, 9 bar, 50 m³/h, 110°C, 1 unit, Switzerland.", truth: { pressureBar: 9, flowM3h: 50, tempC: 110, quantity: 1, foodGrade: true, country: "Switzerland" } },
  { msg: "Refinery Ex area, 35 bar, 70 m³/h, 140°C, 2 units, Germany.", truth: { pressureBar: 35, flowM3h: 70, tempC: 140, quantity: 2, atex: true, country: "Germany" } },
  { msg: "High pressure cleaning, 150 bar, 10 m³/h, 40°C, 1 unit, Austria.", truth: { pressureBar: 150, flowM3h: 10, tempC: 40, quantity: 1, country: "Austria" } },
  { msg: "Wir brauchen 4 Edelstahlpumpen für eine Molkerei, 45 bar, 20 m³/h, 70 Grad, Lieferung Schweiz.", truth: { pressureBar: 45, flowM3h: 20, tempC: 70, quantity: 4, foodGrade: true, country: "Switzerland" } },
  { msg: "Boiler feed, 60 bar, 28 m³/h, 85°C, 2 pumps, Czech Republic.", truth: { pressureBar: 60, flowM3h: 28, tempC: 85, quantity: 2, country: "Czech Republic" } },
  { msg: "Small food line: 6 bar, 5 m³/h, 90°C, 12 units, Germany.", truth: { pressureBar: 6, flowM3h: 5, tempC: 90, quantity: 12, foodGrade: true, country: "Germany" } },
  { msg: "Paint factory ATEX, 12 bar, 7 m³/h, 35°C, 6 units, Poland.", truth: { pressureBar: 12, flowM3h: 7, tempC: 35, quantity: 6, atex: true, country: "Poland" } },
  { msg: "Process water, 38 bar, 40 m³/h, 80°C, 3 units, Denmark.", truth: { pressureBar: 38, flowM3h: 40, tempC: 80, quantity: 3, country: "Denmark" } },
].map((c) => ({ ...c, truth: { ...EMPTY_REQ, ...c.truth } })) as (Case & { truth: Requirements })[];
