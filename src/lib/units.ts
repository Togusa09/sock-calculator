import type { DisplayUnit } from "./domain";

export const CM_PER_INCH = 2.54;
export const MM_PER_CM = 10;
export const MM_PER_INCH = CM_PER_INCH * MM_PER_CM;

export function centimetresToMillimetres(valueCm: number): number {
  return valueCm * MM_PER_CM;
}

export function toMillimetres(value: number, unit: DisplayUnit): number {
  return unit === "metric"
    ? centimetresToMillimetres(value)
    : value * MM_PER_INCH;
}

export function fromMillimetres(valueMm: number, unit: DisplayUnit): number {
  return unit === "metric"
    ? valueMm / MM_PER_CM
    : valueMm / MM_PER_INCH;
}

export function formatMeasurement(valueMm: number, unit: DisplayUnit): string {
  return `${fromMillimetres(valueMm, unit).toFixed(1)} ${unit === "metric" ? "cm" : "in"}`;
}

export function measurementLabel(unit: DisplayUnit): string {
  return unit === "metric" ? "cm" : "in";
}
