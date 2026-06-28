export interface PricePreset {
  label: string;
  min: number | undefined;
  max: number | undefined;
}

export const PRICE_PRESETS_SALE: PricePreset[] = [
  { label: "Under ₹50L", min: undefined, max: 5_000_000 },
  { label: "₹50L – ₹1Cr", min: 5_000_000, max: 10_000_000 },
  { label: "₹1Cr – ₹5Cr", min: 10_000_000, max: 50_000_000 },
  { label: "Above ₹5Cr", min: 50_000_000, max: undefined },
];

export const PRICE_PRESETS_RENT: PricePreset[] = [
  { label: "Under ₹15K/mo", min: undefined, max: 15_000 },
  { label: "₹15K – ₹50K/mo", min: 15_000, max: 50_000 },
  { label: "₹50K – ₹1L/mo", min: 50_000, max: 100_000 },
  { label: "Above ₹1L/mo", min: 100_000, max: undefined },
];
