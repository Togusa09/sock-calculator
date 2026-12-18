import {
  DEFAULT_RECORD,
  withConstructionLengthDefaults,
  type CalculatorRecord,
} from "./domain";
import {
  migrateV1Construction,
  parseImportedRecord,
  validateRecord,
} from "./validation";

function legacyRecord(overrides: Record<string, unknown> = {}) {
  return {
    schemaVersion: 1,
    displayUnit: "metric",
    measurements: {
      footLengthCm: 25,
      footCircumferenceCm: 22,
      heelDiagonalCm: 30,
      ankleCircumferenceCm: 20,
      heelHeightCm: 7,
      instepCircumferenceCm: 22,
      toeLengthCm: 5,
      lowCalfCircumferenceCm: 23,
      highCalfCircumferenceCm: 25,
    },
    tension: DEFAULT_RECORD.tension,
    construction: {
      ribbing: "2x2",
      cuffStyle: "ribbed",
      cuffLengthCm: 5,
      legLengthCm: 8,
      heelStyle: "gussetted",
      toeStyle: "round",
      toeLengthCm: 5,
    },
    ...overrides,
  };
}

describe("record validation", () => {
  it("accepts the default v2 record and valid JSON export", () => {
    const json = JSON.stringify(DEFAULT_RECORD);

    expect(validateRecord(DEFAULT_RECORD)).toEqual([]);
    expect(parseImportedRecord(json)).toEqual(DEFAULT_RECORD);
  });

  it("rejects invalid required values", () => {
    const record: CalculatorRecord = {
      ...DEFAULT_RECORD,
      measurements: { ...DEFAULT_RECORD.measurements, footLengthMm: 0 },
      tension: { ...DEFAULT_RECORD.tension, negativeEasePercent: 100 },
      construction: {
        ...DEFAULT_RECORD.construction,
        cuffLengthMm: 0,
        legLengthMm: Number.NaN,
      },
    };

    expect(validateRecord(record)).toEqual([
      "Foot length must be greater than zero.",
      "Negative ease must be between 0 and 99%.",
      "Cuff length must be greater than zero.",
      "Leg length must be greater than zero.",
    ]);
  });

  it("migrates a v1 centimetre record to v2 millimetres", () => {
    const imported = parseImportedRecord(JSON.stringify(legacyRecord()));

    expect(imported.schemaVersion).toBe(2);
    expect(imported.measurements).toEqual({
      footLengthMm: 250,
      footCircumferenceMm: 220,
      heelDiagonalMm: 300,
      ankleCircumferenceMm: 200,
      heelHeightMm: 70,
      instepCircumferenceMm: 220,
      toeLengthMm: 50,
      lowCalfCircumferenceMm: 230,
      highCalfCircumferenceMm: 250,
    });
    expect(imported.construction).toMatchObject({
      cuffLengthMm: 50,
      legLengthMm: 80,
      toeLengthMm: 50,
    });
  });

  it("converts legacy construction defaults using the selected cuff style", () => {
    const {
      cuffLengthMm: _cuffLengthMm,
      legLengthMm: _legLengthMm,
      ...legacyV2Construction
    } = DEFAULT_RECORD.construction;
    const oldConstruction = {
      ribbing: "2x2",
      cuffStyle: "folded",
      heelStyle: "gussetted",
      toeStyle: "round",
    };

    expect(migrateV1Construction(oldConstruction)).toMatchObject({
      cuffLengthMm: 60,
      legLengthMm: 80,
    });
    expect(
      withConstructionLengthDefaults({
        ...legacyV2Construction,
        cuffStyle: "folded",
      }),
    ).toMatchObject({ cuffLengthMm: 60, legLengthMm: 80 });
  });

  it("preserves fractional values when migrating v1 imperial-input records", () => {
    const imported = parseImportedRecord(
      JSON.stringify(
        legacyRecord({
          measurements: {
            footLengthCm: 25.4,
            footCircumferenceCm: 21.59,
            heelDiagonalCm: undefined,
          },
          construction: {
            ...legacyRecord().construction,
            cuffLengthCm: 5.08,
            legLengthCm: 8.25,
          },
        }),
      ),
    );

    expect(imported.measurements.footLengthMm).toBeCloseTo(254);
    expect(imported.measurements.footCircumferenceMm).toBeCloseTo(215.9);
    expect(imported.construction.cuffLengthMm).toBeCloseTo(50.8);
    expect(imported.construction.legLengthMm).toBeCloseTo(82.5);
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

  it("rejects malformed or unsupported record versions", () => {
    expect(() =>
      parseImportedRecord(JSON.stringify({ ...legacyRecord(), measurements: null })),
    ).toThrow("The v1 calculator record is malformed.");
    expect(() =>
      parseImportedRecord(
        JSON.stringify({ ...DEFAULT_RECORD, schemaVersion: 3 }),
      ),
    ).toThrow("This calculator record version is not supported.");
    expect(() => parseImportedRecord("not json")).toThrow();
  });
});
