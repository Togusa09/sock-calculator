import AsyncStorage from "@react-native-async-storage/async-storage";
import { DEFAULT_RECORD, DEFAULT_YARN_PROFILE } from "./domain";
import {
  deleteItem,
  deleteYarnProfile,
  findTension,
  isNameTaken,
  listItems,
  nextAvailableName,
  saveItem,
  saveTension,
  updateItem,
} from "./library";

beforeEach(() => {
  AsyncStorage.clear();
});

// beforeEach(() => {
//   // Type the store explicitly to avoid 'implicit any' errors
//   let store: Record<string, string> = {};

//   // Mock the localStorage methods matching the Storage interface signature
//   const localStorageMock: Partial<Storage> = {
//     getItem: jest.fn((key: string): string | null => store[key] || null),
//     setItem: jest.fn((key: string, value: string): void => {
//       store[key] = value.toString();
//     }),
//     removeItem: jest.fn((key: string): void => {
//       delete store[key];
//     }),
//     clear: jest.fn(() => {
//       store = {};
//     }),
//   };

//   // Safely cast to unknown then Storage to satisfy Object.defineProperty
//   Object.defineProperty(window, "localStorage", {
//     value: localStorageMock as Storage,
//     writable: true,
//   });
// });

// afterEach(() => {
//   jest.clearAllMocks();
// });

describe("library storage", () => {
  it("auto-generates the lowest unused numbered name", async () => {
    const first = await saveItem("measurements", { footLengthMm: 250 });
    const second = await saveItem("measurements", { footLengthMm: 260 });

    expect(first.name).toBe("Measurements 01");
    expect(second.name).toBe("Measurements 02");
  });

  it("upserts in place when saving under an existing name", async () => {
    const first = await saveItem(
      "tension",
      { stitchesPer10Cm: 30 },
      "My gauge",
    );
    const second = await saveItem(
      "tension",
      { stitchesPer10Cm: 32 },
      "My gauge",
    );

    const items = await listItems("tension");
    expect(items).toHaveLength(1);
    expect(second.id).toBe(first.id);
    expect(items[0].data).toEqual({ stitchesPer10Cm: 32 });
  });

  it("frees a number for reuse after deletion", async () => {
    const first = await saveItem("construction", { toeStyle: "round" });
    await saveItem("construction", { toeStyle: "star" });
    await deleteItem("construction", first.id);

    const third = await saveItem("construction", { toeStyle: "round" });
    expect(third.name).toBe("Construction 01");
  });

  it("reports corrupted library data without deleting the original", async () => {
    const invalidJson = "{not json";
    await AsyncStorage.setItem(
      "sock-calculator-library-project-v1",
      invalidJson,
    );
    await expect(listItems("project")).rejects.toThrow(
      "Saved project data is not valid JSON.",
    );
    expect(
      await AsyncStorage.getItem("sock-calculator-library-project-v1"),
    ).toBe(invalidJson);

    const invalidShape = JSON.stringify([{ foo: "bar" }]);
    await AsyncStorage.setItem(
      "sock-calculator-library-project-v1",
      invalidShape,
    );
    await expect(listItems("project")).rejects.toThrow(
      "Saved project data has an invalid shape.",
    );
    expect(
      await AsyncStorage.getItem("sock-calculator-library-project-v1"),
    ).toBe(invalidShape);
  });

  it("migrates saved measurement and construction presets once", async () => {
    await AsyncStorage.setItem(
      "sock-calculator-library-measurements-v1",
      JSON.stringify([
        {
          id: "foot-1",
          name: "Foot",
          schemaVersion: 1,
          updatedAt: "2026-01-01T00:00:00.000Z",
          data: {
            footLengthCm: 25,
            footCircumferenceCm: 22,
            toeLengthCm: 5,
          },
        },
      ]),
    );
    await AsyncStorage.setItem(
      "sock-calculator-library-construction-v1",
      JSON.stringify([
        {
          id: "construction-1",
          name: "Folded",
          schemaVersion: 1,
          updatedAt: "2026-01-01T00:00:00.000Z",
          data: {
            ribbing: "2x2",
            cuffStyle: "folded",
            heelStyle: "gussetted",
            toeStyle: "round",
          },
        },
      ]),
    );

    const measurements = await listItems<{
      footLengthMm: number;
      footCircumferenceMm: number;
      toeLengthMm: number;
    }>("measurements");
    const constructions = await listItems<{
      cuffLengthMm: number;
      legLengthMm: number;
    }>("construction");

    expect(measurements[0].schemaVersion).toBe(2);
    expect(measurements[0].data).toEqual({
      footLengthMm: 250,
      footCircumferenceMm: 220,
      heelDiagonalMm: undefined,
      ankleCircumferenceMm: undefined,
      heelHeightMm: undefined,
      instepCircumferenceMm: undefined,
      toeLengthMm: 50,
      lowCalfCircumferenceMm: undefined,
      highCalfCircumferenceMm: undefined,
    });
    expect(constructions[0].data).toMatchObject({
      cuffLengthMm: 60,
      legLengthMm: 80,
    });
    expect(
      await AsyncStorage.getItem("sock-calculator-library-measurements-v1"),
    ).toBeNull();
    expect(
      await AsyncStorage.getItem("sock-calculator-library-measurements-v2"),
    ).not.toBeNull();
  });

  it("migrates v1 saved project records through the calculator parser", async () => {
    await AsyncStorage.setItem(
      "sock-calculator-library-project-v1",
      JSON.stringify([
        {
          id: "project-1",
          name: "Old project",
          schemaVersion: 1,
          updatedAt: "2026-01-01T00:00:00.000Z",
          data: {
            schemaVersion: 1,
            displayUnit: "metric",
            measurements: {
              footLengthCm: 25,
              footCircumferenceCm: 22,
            },
            tension: DEFAULT_RECORD.tension,
            construction: {
              ribbing: "2x2",
              cuffStyle: "ribbed",
              cuffLengthCm: 5,
              legLengthCm: 8,
              heelStyle: "gussetted",
              toeStyle: "round",
            },
          },
        },
      ]),
    );

    const [item] = await listItems<{
      schemaVersion: number;
      measurements: { footLengthMm: number };
      construction: { cuffLengthMm: number; legLengthMm: number };
    }>("project");

    expect(item.schemaVersion).toBe(2);
    expect(item.data.schemaVersion).toBe(2);
    expect(item.data.measurements.footLengthMm).toBe(250);
    expect(item.data.construction).toMatchObject({
      cuffLengthMm: 50,
      legLengthMm: 80,
    });
  });

  it("keeps the original preset when its migration fails", async () => {
    const legacy = JSON.stringify([
      {
        id: "bad-foot",
        name: "Bad foot",
        schemaVersion: 1,
        updatedAt: "2026-01-01T00:00:00.000Z",
        data: { footLengthCm: -1, footCircumferenceCm: 22 },
      },
    ]);
    await AsyncStorage.setItem(
      "sock-calculator-library-measurements-v1",
      legacy,
    );

    await expect(listItems("measurements")).rejects.toThrow(
      "Foot length must be greater than zero.",
    );
    expect(
      await AsyncStorage.getItem("sock-calculator-library-measurements-v1"),
    ).toBe(legacy);
    expect(
      await AsyncStorage.getItem("sock-calculator-library-measurements-v2"),
    ).toBeNull();
  });

  it("computes the lowest unused number directly", () => {
    expect(nextAvailableName("project", ["Project 01", "Project 03"])).toBe(
      "Project 02",
    );
  });
});

describe("yarn profile tensions", () => {
  it("finds a tension by profile and needle size and upserts on resave", async () => {
    const profile = await saveItem("yarnProfile", DEFAULT_YARN_PROFILE);
    await saveTension(profile.id, DEFAULT_RECORD.tension, "A");
    await saveTension(
      profile.id,
      { ...DEFAULT_RECORD.tension, stitchesPer10Cm: 32 },
      "B",
    );

    expect(await listItems("tension")).toHaveLength(1);
    expect((await findTension(profile.id, 2.5))?.data.stitchesPer10Cm).toBe(32);
    expect(await findTension(profile.id, 3)).toBeUndefined();
    expect(await findTension("other", 2.5)).toBeUndefined();
  });

  it("removes a profile's tensions when the profile is deleted", async () => {
    const keep = await saveItem("yarnProfile", DEFAULT_YARN_PROFILE, "Keep");
    const drop = await saveItem("yarnProfile", DEFAULT_YARN_PROFILE, "Drop");
    await saveTension(keep.id, DEFAULT_RECORD.tension, "Keep tension");
    await saveTension(drop.id, DEFAULT_RECORD.tension, "Drop tension");

    await deleteYarnProfile(drop.id);

    expect(await listItems("yarnProfile")).toHaveLength(1);
    expect(await listItems("tension")).toHaveLength(1);
    expect(findTension(keep.id, 2.5)).toBeDefined();
  });
});

describe("updateItem and isNameTaken", () => {
  it("renames in place by id without duplicating", async () => {
    const item = await saveItem("measurements", { footLengthMm: 250 }, "Old");
    const updated = await updateItem("measurements", item.id, " New ", {
      footLengthMm: 270,
    });

    expect(updated?.name).toBe("New");
    expect(await listItems("measurements")).toHaveLength(1);
    expect(await readItemData(item.id)).toEqual({ footLengthMm: 270 });
  });

  it("returns undefined for an unknown id", async () => {
    expect(
      await updateItem("measurements", "missing", "x", {}),
    ).toBeUndefined();
  });

  it("detects name clashes, ignoring the item being edited", async () => {
    const a = await saveItem("yarnProfile", {}, "Alpha");
    await saveItem("yarnProfile", {}, "Beta");

    expect(await isNameTaken("yarnProfile", "beta")).toBe(true);
    expect(await isNameTaken("yarnProfile", "Alpha", a.id)).toBe(false);
    expect(await isNameTaken("yarnProfile", "Gamma")).toBe(false);
  });
});

async function readItemData(id: string) {
  const items = await listItems("measurements");
  return items.find((i) => i.id === id)?.data;
}
