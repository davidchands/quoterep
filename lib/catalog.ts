// Fictional demo catalogue for "Kraus Pumpentechnik GmbH".
// In production this table is extracted from the customer's PDF datasheets
// (Qwen) and reviewed once by the customer before going live.

export type Product = {
  id: string;
  name: string;
  family: string;
  maxPressureBar: number;
  maxFlowM3h: number;
  maxTempC: number;
  material: "Cast iron" | "Stainless 1.4404 (316L)" | "Duplex steel" | "Bronze";
  foodGrade: boolean; // EHEDG / FDA food contact
  atex: boolean; // explosion-proof
  priceEur: number; // list price per unit
  leadTimeWeeks: number;
  datasheet: string; // source reference shown to the buyer
};

const raw: Omit<Product, "datasheet">[] = [
  // KP-100 compact series
  { id: "KP-100", name: "KP-100 Standard", family: "KP-100", maxPressureBar: 10, maxFlowM3h: 8, maxTempC: 80, material: "Cast iron", foodGrade: false, atex: false, priceEur: 1450, leadTimeWeeks: 2 },
  { id: "KP-100-INOX", name: "KP-100 Inox", family: "KP-100", maxPressureBar: 10, maxFlowM3h: 8, maxTempC: 95, material: "Stainless 1.4404 (316L)", foodGrade: true, atex: false, priceEur: 2390, leadTimeWeeks: 3 },
  { id: "KP-100-EX", name: "KP-100 Ex", family: "KP-100", maxPressureBar: 10, maxFlowM3h: 8, maxTempC: 80, material: "Cast iron", foodGrade: false, atex: true, priceEur: 2980, leadTimeWeeks: 5 },
  // KP-200
  { id: "KP-200", name: "KP-200 Standard", family: "KP-200", maxPressureBar: 16, maxFlowM3h: 15, maxTempC: 90, material: "Cast iron", foodGrade: false, atex: false, priceEur: 2150, leadTimeWeeks: 2 },
  { id: "KP-200-INOX", name: "KP-200 Inox", family: "KP-200", maxPressureBar: 16, maxFlowM3h: 15, maxTempC: 95, material: "Stainless 1.4404 (316L)", foodGrade: true, atex: false, priceEur: 3480, leadTimeWeeks: 3 },
  { id: "KP-200-EX", name: "KP-200 Ex", family: "KP-200", maxPressureBar: 16, maxFlowM3h: 15, maxTempC: 90, material: "Cast iron", foodGrade: false, atex: true, priceEur: 4100, leadTimeWeeks: 6 },
  { id: "KP-200-BR", name: "KP-200 Marine", family: "KP-200", maxPressureBar: 16, maxFlowM3h: 14, maxTempC: 60, material: "Bronze", foodGrade: false, atex: false, priceEur: 3900, leadTimeWeeks: 4 },
  // KP-300
  { id: "KP-300", name: "KP-300 Standard", family: "KP-300", maxPressureBar: 25, maxFlowM3h: 18, maxTempC: 90, material: "Cast iron", foodGrade: false, atex: false, priceEur: 3350, leadTimeWeeks: 3 },
  { id: "KP-300-INOX", name: "KP-300 Inox", family: "KP-300", maxPressureBar: 25, maxFlowM3h: 18, maxTempC: 95, material: "Stainless 1.4404 (316L)", foodGrade: true, atex: false, priceEur: 5200, leadTimeWeeks: 4 },
  { id: "KP-300-DX", name: "KP-300 Duplex", family: "KP-300", maxPressureBar: 25, maxFlowM3h: 18, maxTempC: 120, material: "Duplex steel", foodGrade: false, atex: false, priceEur: 6400, leadTimeWeeks: 6 },
  { id: "KP-300-EX", name: "KP-300 Ex", family: "KP-300", maxPressureBar: 25, maxFlowM3h: 18, maxTempC: 90, material: "Cast iron", foodGrade: false, atex: true, priceEur: 5900, leadTimeWeeks: 7 },
  // KP-400 (demo hero)
  { id: "KP-400", name: "KP-400 Standard", family: "KP-400", maxPressureBar: 45, maxFlowM3h: 22, maxTempC: 90, material: "Cast iron", foodGrade: false, atex: false, priceEur: 4800, leadTimeWeeks: 4 },
  { id: "KP-400-INOX", name: "KP-400 Inox", family: "KP-400", maxPressureBar: 45, maxFlowM3h: 22, maxTempC: 90, material: "Stainless 1.4404 (316L)", foodGrade: true, atex: false, priceEur: 7000, leadTimeWeeks: 5 },
  { id: "KP-400-HT", name: "KP-400 HT", family: "KP-400", maxPressureBar: 45, maxFlowM3h: 22, maxTempC: 110, material: "Stainless 1.4404 (316L)", foodGrade: true, atex: false, priceEur: 8600, leadTimeWeeks: 7 },
  { id: "KP-400-EX", name: "KP-400 Ex", family: "KP-400", maxPressureBar: 45, maxFlowM3h: 22, maxTempC: 90, material: "Cast iron", foodGrade: false, atex: true, priceEur: 7900, leadTimeWeeks: 8 },
  // KP-500 high flow
  { id: "KP-500", name: "KP-500 Standard", family: "KP-500", maxPressureBar: 40, maxFlowM3h: 45, maxTempC: 90, material: "Cast iron", foodGrade: false, atex: false, priceEur: 8200, leadTimeWeeks: 5 },
  { id: "KP-500-INOX", name: "KP-500 Inox", family: "KP-500", maxPressureBar: 40, maxFlowM3h: 45, maxTempC: 95, material: "Stainless 1.4404 (316L)", foodGrade: true, atex: false, priceEur: 11800, leadTimeWeeks: 6 },
  { id: "KP-500-DX", name: "KP-500 Duplex", family: "KP-500", maxPressureBar: 40, maxFlowM3h: 45, maxTempC: 130, material: "Duplex steel", foodGrade: false, atex: false, priceEur: 13900, leadTimeWeeks: 8 },
  // KP-600 high pressure
  { id: "KP-600", name: "KP-600 Standard", family: "KP-600", maxPressureBar: 63, maxFlowM3h: 30, maxTempC: 90, material: "Cast iron", foodGrade: false, atex: false, priceEur: 10400, leadTimeWeeks: 6 },
  { id: "KP-600-INOX", name: "KP-600 Inox", family: "KP-600", maxPressureBar: 63, maxFlowM3h: 30, maxTempC: 95, material: "Stainless 1.4404 (316L)", foodGrade: true, atex: false, priceEur: 14600, leadTimeWeeks: 8 },
  { id: "KP-600-EX", name: "KP-600 Ex", family: "KP-600", maxPressureBar: 63, maxFlowM3h: 30, maxTempC: 90, material: "Cast iron", foodGrade: false, atex: true, priceEur: 15200, leadTimeWeeks: 10 },
  // KP-800 heavy duty
  { id: "KP-800", name: "KP-800 Standard", family: "KP-800", maxPressureBar: 100, maxFlowM3h: 60, maxTempC: 90, material: "Cast iron", foodGrade: false, atex: false, priceEur: 21500, leadTimeWeeks: 10 },
  { id: "KP-800-DX", name: "KP-800 Duplex", family: "KP-800", maxPressureBar: 100, maxFlowM3h: 60, maxTempC: 140, material: "Duplex steel", foodGrade: false, atex: false, priceEur: 28900, leadTimeWeeks: 12 },
  { id: "KP-800-INOX", name: "KP-800 Inox", family: "KP-800", maxPressureBar: 100, maxFlowM3h: 60, maxTempC: 95, material: "Stainless 1.4404 (316L)", foodGrade: true, atex: false, priceEur: 26400, leadTimeWeeks: 12 },
  // HY hygienic low-pressure series
  { id: "HY-20", name: "HY-20 Hygienic", family: "HY", maxPressureBar: 6, maxFlowM3h: 20, maxTempC: 120, material: "Stainless 1.4404 (316L)", foodGrade: true, atex: false, priceEur: 2900, leadTimeWeeks: 3 },
  { id: "HY-40", name: "HY-40 Hygienic", family: "HY", maxPressureBar: 8, maxFlowM3h: 40, maxTempC: 120, material: "Stainless 1.4404 (316L)", foodGrade: true, atex: false, priceEur: 4300, leadTimeWeeks: 4 },
  { id: "HY-60", name: "HY-60 Hygienic", family: "HY", maxPressureBar: 10, maxFlowM3h: 60, maxTempC: 120, material: "Stainless 1.4404 (316L)", foodGrade: true, atex: false, priceEur: 6100, leadTimeWeeks: 5 },
  // CH chemical series
  { id: "CH-25", name: "CH-25 Chemical", family: "CH", maxPressureBar: 16, maxFlowM3h: 25, maxTempC: 150, material: "Duplex steel", foodGrade: false, atex: true, priceEur: 7800, leadTimeWeeks: 8 },
  { id: "CH-50", name: "CH-50 Chemical", family: "CH", maxPressureBar: 25, maxFlowM3h: 50, maxTempC: 150, material: "Duplex steel", foodGrade: false, atex: true, priceEur: 11200, leadTimeWeeks: 9 },
  { id: "CH-80", name: "CH-80 Chemical", family: "CH", maxPressureBar: 40, maxFlowM3h: 80, maxTempC: 150, material: "Duplex steel", foodGrade: false, atex: true, priceEur: 16800, leadTimeWeeks: 11 },
];

export const CATALOG: Product[] = raw.map((p, i) => ({
  ...p,
  datasheet: `Datasheet ${p.id}, p.${(i % 3) + 1}`,
}));

export const COMPANY = {
  name: "Kraus Pumpentechnik GmbH",
  city: "Regensburg",
  tagline: "Industrial pumps since 1978",
};
