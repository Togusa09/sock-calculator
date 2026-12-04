import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, renderHook } from "@testing-library/react-native";
import { useDataPersistence } from "./UseDataPersistence";

beforeEach(async () => {
  jest.useFakeTimers();
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
});

it("migrates v1 saved records before removing the legacy storage key", async () => {
  const legacyRecord = {
    schemaVersion: 1,
    displayUnit: "metric",
    measurements: {
      footLengthCm: 25,
      footCircumferenceCm: 22,
    },
    tension: {
      stitchesPer10Cm: 30,
      rowsPer10Cm: 42,
      needleSizeMm: 2.5,
      negativeEasePercent: 10,
    },
    construction: {
      ribbing: "2x2",
      cuffStyle: "folded",
      heelStyle: "gussetted",
      toeStyle: "round",
    },
  };
  await AsyncStorage.setItem(
    "sock-calculator-record-v1",
    JSON.stringify(legacyRecord),
  );

  const { result } = await renderHook(() => useDataPersistence());
  await act(async () => {
    await jest.advanceTimersByTimeAsync(0);
  });

  expect(result.current.record.schemaVersion).toBe(2);
  expect(result.current.record.measurements).toMatchObject({
    footLengthMm: 250,
    footCircumferenceMm: 220,
  });
  expect(result.current.record.construction).toMatchObject({
    cuffLengthMm: 60,
    legLengthMm: 80,
  });
  expect(
    JSON.parse(
      (await AsyncStorage.getItem("sock-calculator-record-v2")) ?? "null",
    ).schemaVersion,
  ).toBe(2);
  expect(await AsyncStorage.getItem("sock-calculator-record-v1")).toBeNull();
});

it("preserves invalid v1 data and reports the restore failure", async () => {
  const original = "{invalid record";
  await AsyncStorage.setItem("sock-calculator-record-v1", original);

  const { result } = await renderHook(() => useDataPersistence());
  await act(async () => {
    await jest.advanceTimersByTimeAsync(0);
  });

  expect(result.current.persistenceError).toContain(
    "Saved data could not be loaded or migrated and has been preserved.",
  );
  expect(await AsyncStorage.getItem("sock-calculator-record-v1")).toBe(
    original,
  );
  expect(await AsyncStorage.getItem("sock-calculator-record-v2")).toBeNull();
});
