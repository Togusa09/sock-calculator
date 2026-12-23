import {
  withConstructionLengthDefaults,
  type CalculatorRecord,
  type Measurements,
  type YarnProfile,
} from "./domain";

const WEIGHTS = ["fingering", "DK", "worsted"];

export function validateYarnProfile(profile: YarnProfile): string[] {
  const errors: string[] = [];
  if (!profile.manufacturer.trim())
    errors.push("Yarn manufacturer is required.");
  if (!WEIGHTS.includes(profile.weight))
    errors.push("Yarn weight is not supported.");
  if (
    profile.materials.length === 0 ||
    profile.materials.some((m) => !m.material.trim() || !(m.percent > 0))
  )
    errors.push("Each material needs a name and a percentage above zero.");
  const total = profile.materials.reduce((sum, m) => sum + m.percent, 0);
  if (Math.abs(total - 100) > 0.001)
    errors.push("Material percentages must add up to 100%.");
  return errors;
}

export function validateMeasurements(measurements: Measurements): string[] {
  const errors: string[] = [];
  if (!(measurements.footLengthCm > 0))
    errors.push("Foot length must be greater than zero.");
  if (!(measurements.footCircumferenceCm > 0))
    errors.push("Foot circumference must be greater than zero.");
  return errors;
}

export function validateRecord(record: CalculatorRecord): string[] {
  const errors: string[] = [];
  if (record.schemaVersion !== 1)
    errors.push("This calculator record version is not supported.");
  if (record.measurements.footLengthCm <= 0)
    errors.push("Foot length must be greater than zero.");
  if (record.measurements.footCircumferenceCm <= 0)
    errors.push("Foot circumference must be greater than zero.");
  if (record.tension.stitchesPer10Cm <= 0)
    errors.push("Stitches per 10 cm must be greater than zero.");
  if (record.tension.rowsPer10Cm <= 0)
    errors.push("Rows per 10 cm must be greater than zero.");
  if (
    record.tension.negativeEasePercent < 0 ||
    record.tension.negativeEasePercent >= 100
  )
    errors.push("Negative ease must be between 0 and 99%.");
  if (
    !Number.isFinite(record.construction.cuffLengthCm) ||
    record.construction.cuffLengthCm <= 0
  )
    errors.push("Cuff length must be greater than zero.");
  if (
    !Number.isFinite(record.construction.legLengthCm) ||
    record.construction.legLengthCm <= 0
  )
    errors.push("Leg length must be greater than zero.");
  if (record.yarnProfile)
    errors.push(...validateYarnProfile(record.yarnProfile));
  return errors;
}

/** Parses a record file. Throws unless it is complete and valid. */
export function parseImportedRecord(value: string): CalculatorRecord {
  const parsed: unknown = JSON.parse(value);
  if (!parsed || typeof parsed !== "object" || !("schemaVersion" in parsed))
    throw new Error("The selected file is not a sock calculator record.");
  const importedRecord = parsed as CalculatorRecord;
  const record: CalculatorRecord = {
    ...importedRecord,
    construction: withConstructionLengthDefaults(importedRecord.construction),
  };
  const errors = validateRecord(record);
  if (errors.length > 0) throw new Error(errors[0]);
  return record;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** JSON stores NaN as null: drop those, and show required numbers as 0. */
function repairNumbers<T extends object>(section: T, required: (keyof T)[]): T {
  const repaired = Object.fromEntries(
    Object.entries(section).filter(([, value]) => value !== null),
  ) as T;
  return required.reduce(
    (result, key) => ({ ...result, [key]: result[key] ?? 0 }),
    repaired,
  );
}

/**
 * Parses the working record the app saved itself. The user may have left it
 * half-finished, so invalid values are kept for them to correct; it only throws
 * when the data can't be read as a record at all.
 */
export function parseSavedRecord(value: string): CalculatorRecord {
  const parsed: unknown = JSON.parse(value);
  if (
    !isObject(parsed) ||
    parsed.schemaVersion !== 1 ||
    !isObject(parsed.measurements) ||
    !isObject(parsed.tension) ||
    !isObject(parsed.construction)
  )
    throw new Error("The saved calculator record can't be read.");

  const { yarnProfile, ...record } = parsed as CalculatorRecord;
  const hasReadableYarn =
    isObject(yarnProfile) &&
    typeof yarnProfile.manufacturer === "string" &&
    Array.isArray(yarnProfile.materials) &&
    yarnProfile.materials.every(isObject);
  return {
    ...record,
    ...(hasReadableYarn && { yarnProfile }),
    measurements: repairNumbers(record.measurements, [
      "footLengthCm",
      "footCircumferenceCm",
    ]),
    tension: repairNumbers(record.tension, [
      "stitchesPer10Cm",
      "rowsPer10Cm",
      "needleSizeMm",
      "negativeEasePercent",
    ]),
    construction: withConstructionLengthDefaults(
      repairNumbers(record.construction, []),
    ),
  };
}
