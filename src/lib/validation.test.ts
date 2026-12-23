import {
  DEFAULT_RECORD,
  withConstructionLengthDefaults,
  type CalculatorRecord,
} from "./domain";
import {
  parseImportedRecord,
  parseSavedRecord,
  validateRecord,
} from "./validation";

describe("record validation", () => {
  it("accepts the default record and valid JSON export", () => {
    const json = JSON.stringify(DEFAULT_RECORD);

    expect(validateRecord(DEFAULT_RECORD)).toEqual([]);
    expect(parseImportedRecord(json)).toEqual(DEFAULT_RECORD);
  });

  it("rejects invalid required values", () => {
    const record: CalculatorRecord = {
      ...DEFAULT_RECORD,
      measurements: { ...DEFAULT_RECORD.measurements, footLengthCm: 0 },
      tension: { ...DEFAULT_RECORD.tension, negativeEasePercent: 100 },
      construction: {
        ...DEFAULT_RECORD.construction,
        cuffLengthCm: 0,
        legLengthCm: Number.NaN,
      },
    };

    expect(validateRecord(record)).toEqual([
      "Foot length must be greater than zero.",
      "Negative ease must be between 0 and 99%.",
      "Cuff length must be greater than zero.",
      "Leg length must be greater than zero.",
    ]);
  });

  it("fills construction lengths when importing an older record", () => {
    const {
      cuffLengthCm: _cuffLengthCm,
      legLengthCm: _legLengthCm,
      ...legacyConstruction
    } = DEFAULT_RECORD.construction;
    const legacyRecord = JSON.stringify({
      ...DEFAULT_RECORD,
      construction: { ...legacyConstruction, cuffStyle: "folded" },
    });

    expect(parseImportedRecord(legacyRecord).construction).toMatchObject({
      cuffLengthCm: 6,
      legLengthCm: 8,
    });
  });

  it("fills missing lengths for older saved construction presets", () => {
    const {
      cuffLengthCm: _cuffLengthCm,
      legLengthCm: _legLengthCm,
      ...legacyConstruction
    } = DEFAULT_RECORD.construction;

    expect(
      withConstructionLengthDefaults({
        ...legacyConstruction,
        cuffStyle: "folded",
      }),
    ).toMatchObject({ cuffLengthCm: 6, legLengthCm: 8 });
  });

  it("validates yarn profile material mixes", () => {
    const profile = {
      manufacturer: "Acme",
      weight: "DK" as const,
      materials: [
        { material: "Wool", percent: 75 },
        { material: "Acrylic", percent: 25 },
      ],
    };

    expect(validateRecord({ ...DEFAULT_RECORD, yarnProfile: profile })).toEqual(
      [],
    );
    expect(
      validateRecord({
        ...DEFAULT_RECORD,
        yarnProfile: {
          ...profile,
          manufacturer: " ",
          materials: [{ material: "Wool", percent: 60 }],
        },
      }),
    ).toEqual([
      "Yarn manufacturer is required.",
      "Material percentages must add up to 100%.",
    ]);
  });

  it("restores an unfinished record that an import would reject", () => {
    const unfinished: CalculatorRecord = {
      ...DEFAULT_RECORD,
      measurements: { ...DEFAULT_RECORD.measurements, footLengthCm: 0 },
      yarnProfile: {
        manufacturer: "",
        weight: "DK",
        materials: [{ material: "", percent: 60 }],
      },
    };
    const json = JSON.stringify(unfinished);

    expect(() => parseImportedRecord(json)).toThrow();
    expect(parseSavedRecord(json)).toEqual(unfinished);
    expect(validateRecord(parseSavedRecord(json))).not.toEqual([]);
  });

  it("repairs numbers an earlier version saved as null", () => {
    const restored = parseSavedRecord(
      JSON.stringify({
        ...DEFAULT_RECORD,
        measurements: {
          footLengthCm: null,
          footCircumferenceCm: 22,
          toeLengthCm: null,
        },
      }),
    );

    expect(restored.measurements).toEqual({
      footLengthCm: 0,
      footCircumferenceCm: 22,
    });
  });

  it("fills construction lengths when restoring an older record", () => {
    const {
      cuffLengthCm: _cuff,
      legLengthCm: _leg,
      ...legacy
    } = DEFAULT_RECORD.construction;
    expect(
      parseSavedRecord(
        JSON.stringify({ ...DEFAULT_RECORD, construction: legacy }),
      ),
    ).toEqual(DEFAULT_RECORD);
  });

  it.each([
    "not json",
    "null",
    "{}",
    JSON.stringify({ ...DEFAULT_RECORD, schemaVersion: 3 }),
    JSON.stringify({ ...DEFAULT_RECORD, tension: null }),
  ])("refuses to restore unreadable data: %s", (json) => {
    expect(() => parseSavedRecord(json)).toThrow();
  });

  it("rejects unsupported record versions and malformed JSON", () => {
    const unsupported = JSON.stringify({ ...DEFAULT_RECORD, schemaVersion: 3 });

    expect(() => parseImportedRecord(unsupported)).toThrow(
      "This calculator record version is not supported.",
    );
    expect(() => parseImportedRecord("not json")).toThrow();
  });
});
