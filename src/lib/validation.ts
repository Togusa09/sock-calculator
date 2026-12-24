import {
  DEFAULT_RECORD,
  withConstructionLengthDefaults,
  type CalculatorRecord,
  type ConstructionOptions,
  type CuffStyle,
  type DisplayUnit,
  type HeelStyle,
  type Measurements,
  type Ribbing,
  type ToeStyle,
  type YarnProfile,
  type YarnTension,
  type YarnWeightUnit,
} from "./domain";

const WEIGHTS: readonly YarnWeightUnit[] = ["fingering", "DK", "worsted"];
const DISPLAY_UNITS: readonly DisplayUnit[] = ["metric", "imperial"];
const RIBBINGS: readonly Ribbing[] = ["1x1", "1x2", "2x2", "3x3"];
const CUFF_STYLES: readonly CuffStyle[] = ["ribbed", "folded"];
const HEEL_STYLES: readonly HeelStyle[] = [
  "gussetted",
  "afterthought",
  "short-row",
];
const TOE_STYLES: readonly ToeStyle[] = ["round", "star"];

const OPTIONAL_MEASUREMENTS: [keyof Measurements, string][] = [
  ["heelDiagonalCm", "Heel diagonal"],
  ["ankleCircumferenceCm", "Ankle circumference"],
  ["heelHeightCm", "Heel height"],
  ["instepCircumferenceCm", "Instep circumference"],
  ["toeLengthCm", "Toe length"],
  ["lowCalfCircumferenceCm", "Low calf circumference"],
  ["highCalfCircumferenceCm", "High calf circumference"],
];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// These take `unknown` because records read from a file only claim to match
// their type: `"25" > 0` is true, but "25" is not a usable measurement.
function isPositive(value: unknown): boolean {
  return Number.isFinite(value) && (value as number) > 0;
}

function isZeroOrMore(value: unknown): boolean {
  return Number.isFinite(value) && (value as number) >= 0;
}

function isEase(value: unknown): boolean {
  return isZeroOrMore(value) && (value as number) < 100;
}

export function validateYarnProfile(profile: YarnProfile): string[] {
  const errors: string[] = [];
  if (!profile.manufacturer.trim())
    errors.push("Yarn manufacturer is required.");
  if (!WEIGHTS.includes(profile.weight))
    errors.push("Yarn weight is not supported.");
  if (
    profile.materials.length === 0 ||
    profile.materials.some((m) => !m.material.trim() || !isPositive(m.percent))
  )
    errors.push("Each material needs a name and a percentage above zero.");
  const total = profile.materials.reduce((sum, m) => sum + m.percent, 0);
  if (!(Math.abs(total - 100) <= 0.001))
    errors.push("Material percentages must add up to 100%.");
  return errors;
}

export function validateMeasurements(measurements: Measurements): string[] {
  const errors: string[] = [];
  if (!isPositive(measurements.footLengthCm))
    errors.push("Foot length must be greater than zero.");
  if (!isPositive(measurements.footCircumferenceCm))
    errors.push("Foot circumference must be greater than zero.");
  for (const [key, label] of OPTIONAL_MEASUREMENTS) {
    const value = measurements[key];
    if (value !== undefined && !isZeroOrMore(value))
      errors.push(`${label} must be a number, zero or more.`);
  }
  return errors;
}

function validateTension(tension: YarnTension): string[] {
  const errors: string[] = [];
  if (!isPositive(tension.stitchesPer10Cm))
    errors.push("Stitches per 10 cm must be greater than zero.");
  if (!isPositive(tension.rowsPer10Cm))
    errors.push("Rows per 10 cm must be greater than zero.");
  if (!isZeroOrMore(tension.needleSizeMm))
    errors.push("Needle size must be a number, zero or more.");
  if (!isEase(tension.negativeEasePercent))
    errors.push("Negative ease must be between 0 and 99%.");
  return errors;
}

function validateConstruction(construction: ConstructionOptions): string[] {
  const errors: string[] = [];
  if (!isPositive(construction.cuffLengthCm))
    errors.push("Cuff length must be greater than zero.");
  if (!isPositive(construction.legLengthCm))
    errors.push("Leg length must be greater than zero.");
  if (!RIBBINGS.includes(construction.ribbing))
    errors.push("Ribbing repeat is not supported.");
  if (!CUFF_STYLES.includes(construction.cuffStyle))
    errors.push("Cuff style is not supported.");
  if (!HEEL_STYLES.includes(construction.heelStyle))
    errors.push("Heel style is not supported.");
  if (!TOE_STYLES.includes(construction.toeStyle))
    errors.push("Toe style is not supported.");
  if (
    construction.heelFlapRows !== undefined &&
    !isZeroOrMore(construction.heelFlapRows)
  )
    errors.push("Heel flap rows must be a number, zero or more.");
  if (
    construction.toeLengthCm !== undefined &&
    !isZeroOrMore(construction.toeLengthCm)
  )
    errors.push("Toe length must be a number, zero or more.");
  if (
    construction.negativeEasePercent !== undefined &&
    !isEase(construction.negativeEasePercent)
  )
    errors.push("Project negative ease must be between 0 and 99%.");
  return errors;
}

export function validateRecord(record: CalculatorRecord): string[] {
  const errors: string[] = [];
  if (record.schemaVersion !== 1)
    errors.push("This calculator record version is not supported.");
  errors.push(
    ...validateMeasurements(record.measurements),
    ...validateTension(record.tension),
    ...validateConstruction(record.construction),
  );
  if (record.yarnProfile)
    errors.push(...validateYarnProfile(record.yarnProfile));
  return errors;
}

/** JSON stores NaN as null, and earlier versions saved cleared fields that way. */
function withoutNulls<T extends object>(section: T): T {
  return Object.fromEntries(
    Object.entries(section).filter(([, value]) => value !== null),
  ) as T;
}

function hasYarnProfileShape(value: unknown): value is YarnProfile {
  return (
    isObject(value) &&
    typeof value.manufacturer === "string" &&
    Array.isArray(value.materials) &&
    value.materials.every(
      (m) =>
        isObject(m) &&
        typeof m.material === "string" &&
        (m.percent === null || typeof m.percent === "number"),
    )
  );
}

/** The parts of a record that can't be calculated with, so are safe to default. */
function readSettings(record: Record<string, unknown>) {
  return {
    displayUnit: oneOf(
      DISPLAY_UNITS,
      record.displayUnit,
      DEFAULT_RECORD.displayUnit,
    ),
    yarnProfileId:
      typeof record.yarnProfileId === "string"
        ? record.yarnProfileId
        : undefined,
  };
}

function oneOf<T>(allowed: readonly T[], value: unknown, fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/**
 * Parses a record file. Throws unless it is complete and valid. The error
 * message is written for the user and never quotes the file.
 */
export function parseImportedRecord(value: string): CalculatorRecord {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error("The selected file is not valid JSON.");
  }
  if (!isObject(parsed) || !("schemaVersion" in parsed))
    throw new Error("The selected file is not a sock calculator record.");
  if (parsed.schemaVersion !== 1)
    throw new Error("This calculator record version is not supported.");
  const { measurements, tension, construction, yarnProfile } = parsed;
  if (
    !isObject(measurements) ||
    !isObject(tension) ||
    !isObject(construction) ||
    (yarnProfile !== undefined && !hasYarnProfileShape(yarnProfile))
  )
    throw new Error("The selected file is incomplete or damaged.");

  const { yarnProfileId, displayUnit } = readSettings(parsed);
  const record: CalculatorRecord = {
    schemaVersion: 1,
    displayUnit,
    measurements: withoutNulls(measurements) as Measurements,
    tension: withoutNulls(tension) as YarnTension,
    construction: withConstructionLengthDefaults(
      withoutNulls(construction) as ConstructionOptions,
    ),
    ...(yarnProfile !== undefined && { yarnProfile }),
    ...(yarnProfileId !== undefined && { yarnProfileId }),
  };
  const errors = validateRecord(record);
  if (errors.length > 0) throw new Error(errors[0]);
  return record;
}

/** Drops anything that isn't a number, and shows required numbers as 0. */
function repairNumbers<T extends object>(section: T, required: (keyof T)[]): T {
  const repaired = Object.fromEntries(
    Object.entries(section).filter(([, value]) => Number.isFinite(value)),
  ) as T;
  return required.reduce(
    (result, key) => ({ ...result, [key]: result[key] ?? 0 }),
    repaired,
  );
}

/**
 * Reads a record the app saved itself. The user may have left it half-finished,
 * so invalid numbers are kept for them to correct. Values that would crash the
 * calculation are replaced. It only throws when the data isn't a record at all.
 */
export function readSavedRecord(saved: unknown): CalculatorRecord {
  if (
    !isObject(saved) ||
    saved.schemaVersion !== 1 ||
    !isObject(saved.measurements) ||
    !isObject(saved.tension) ||
    !isObject(saved.construction)
  )
    throw new Error("The saved calculator record can't be read.");

  const { yarnProfile } = saved;
  const { yarnProfileId, displayUnit } = readSettings(saved);
  const measurements = saved.measurements as Measurements;
  const tension = saved.tension as YarnTension;
  const construction = saved.construction as ConstructionOptions;
  const defaults = DEFAULT_RECORD.construction;
  return {
    schemaVersion: 1,
    displayUnit,
    measurements: repairNumbers(measurements, [
      "footLengthCm",
      "footCircumferenceCm",
    ]),
    tension: repairNumbers(tension, [
      "stitchesPer10Cm",
      "rowsPer10Cm",
      "needleSizeMm",
      "negativeEasePercent",
    ]),
    construction: withConstructionLengthDefaults({
      ...repairNumbers(construction, []),
      ribbing: oneOf(RIBBINGS, construction.ribbing, defaults.ribbing),
      cuffStyle: oneOf(CUFF_STYLES, construction.cuffStyle, defaults.cuffStyle),
      heelStyle: oneOf(HEEL_STYLES, construction.heelStyle, defaults.heelStyle),
      toeStyle: oneOf(TOE_STYLES, construction.toeStyle, defaults.toeStyle),
    }),
    ...(hasYarnProfileShape(yarnProfile) && { yarnProfile }),
    ...(yarnProfileId !== undefined && { yarnProfileId }),
  };
}

/** Parses the working record from storage. See `readSavedRecord`. */
export function parseSavedRecord(value: string): CalculatorRecord {
  return readSavedRecord(JSON.parse(value));
}
