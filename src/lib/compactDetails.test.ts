import {
  describeConstruction,
  describeMeasurements,
  describeTension,
} from "./compactDetails";
import {
  DEFAULT_RECORD,
  withConstructionLengthDefaults,
} from "./domain";

describe("compactDetails", () => {
  it("lists only measurements that are set", () => {
    const rows = describeMeasurements(DEFAULT_RECORD.measurements);
    expect(rows.map((r) => r[0])).toEqual([
      "Foot length",
      "Circumference",
      "Toe length",
    ]);
    expect(rows[0][1]).toBe("25.0 cm");
  });

  it("describes tension and construction", () => {
    expect(
      describeTension({ ...DEFAULT_RECORD.tension, yarnProfileId: "x" })[2],
    ).toEqual(["Needle", "2.5 mm"]);
    expect(describeConstruction(DEFAULT_RECORD.construction)).toHaveLength(6);
    expect(
      describeConstruction({
        ...DEFAULT_RECORD.construction,
        heelFlapRows: 20,
      }),
    ).toContainEqual(["Heel flap rows", "20"]);
  });

  it("shows legacy construction lengths after applying defaults", () => {
    const {
      cuffLengthMm: _cuffLengthMm,
      legLengthMm: _legLengthMm,
      ...legacyConstruction
    } = DEFAULT_RECORD.construction;

    expect(
      describeConstruction(
        withConstructionLengthDefaults({
          ...legacyConstruction,
          cuffStyle: "folded",
        }),
      ),
    ).toContainEqual(["Cuff length", "6.0 cm"]);
  });
});
