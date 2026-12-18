import {
  centimetresToMillimetres,
  formatMeasurement,
  fromMillimetres,
  measurementLabel,
  toMillimetres,
} from "./units";

describe("unit conversions", () => {
  it("round-trips imperial measurements through canonical millimetres", () => {
    const millimetres = toMillimetres(12.5, "imperial");

    expect(millimetres).toBeCloseTo(317.5);
    expect(fromMillimetres(millimetres, "imperial")).toBeCloseTo(12.5);
  });

  it("converts metric centimetres into canonical millimetres", () => {
    expect(toMillimetres(25, "metric")).toBe(250);
    expect(fromMillimetres(250, "metric")).toBe(25);
    expect(centimetresToMillimetres(25)).toBe(250);
  });

  it("formats values using the selected display unit", () => {
    expect(formatMeasurement(317.5, "imperial")).toBe("12.5 in");
    expect(formatMeasurement(317.5, "metric")).toBe("31.8 cm");
    expect(measurementLabel("imperial")).toBe("in");
  });
});
