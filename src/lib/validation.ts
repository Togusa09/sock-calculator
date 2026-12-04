import {
  DEFAULT_CUFF_LENGTH_MM,
  DEFAULT_LEG_LENGTH_MM,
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
} from "./domain";
import { centimetresToMillimetres } from "./units";

type UnknownRecord = Record<string, unknown>;
type LegacyMeasurements = {
  footLengthCm: number;
  footCircumferenceCm: number;
  heelDiagonalCm?: number;
  ankleCircumferenceCm?: number;
  heelHeightCm?: number;
  instepCircumferenceCm?: number;
  toeLengthCm?: number;
  lowCalfCircumferenceCm?: number;
  highCalfCircumferenceCm?: number;
};
type LegacyConstruction = {
  ribbing: Ribbing;
  cuffStyle: CuffStyle;
  cuffLengthCm?: number;
  legLengthCm?: number;
  heelStyle: HeelStyle;
  toeStyle: ToeStyle;
  heelFlapRows?: number;
  toeLengthCm?: number;
  negativeEasePercent?: number;
};
type LegacyCalculatorRecord = {
  schemaVersion: 1;
  displayUnit: DisplayUnit;
  measurements: LegacyMeasurements;
  yarnProfileId?: string;
  yarnProfile?: YarnProfile;
  tension: YarnTension;
  construction: LegacyConstruction;
};

const MEASUREMENT_FIELDS: [keyof Measurements, string][] = [
  ["heelDiagonalMm", "Heel diagonal"],
  ["ankleCircumferenceMm", "Ankle circumference"],
  ["heelHeightMm", "Heel height"],
  ["instepCircumferenceMm", "Instep circumference"],
  ["toeLengthMm", "Toe length"],
  ["lowCalfCircumferenceMm", "Low calf circumference"],
  ["highCalfCircumferenceMm", "High calf circumference"],
];

const RIBBINGS: Ribbing[] = ["1x1", "1x2", "2x2", "3x3"];
const CUFF_STYLES: CuffStyle[] = ["ribbed", "folded"];
const HEEL_STYLES: HeelStyle[] = ["gussetted", "afterthought", "short-row"];
const TOE_STYLES: ToeStyle[] = ["round", "star"];
const DISPLAY_UNITS: DisplayUnit[] = ["metric", "imperial"];
const WEIGHTS = ["fingering", "DK", "worsted"];

function isObject(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isPositiveFinite(value: number | undefined): value is number {
  return value !== undefined && Number.isFinite(value) && value > 0;
}

function isOneOf<T extends string>(
  value: unknown,
  options: readonly T[],
): value is T {
  return typeof value === "string" && options.includes(value as T);
}

function requiredCentimetres(value: unknown, label: string): number {
  if (!isFiniteNumber(value))
    throw new Error(`${label} must be a finite number in the v1 record.`);
  return centimetresToMillimetres(value);
}

function optionalCentimetres(
  value: unknown,
  label: string,
): number | undefined {
  return value === undefined ? undefined : requiredCentimetres(value, label);
}

function isLegacyMeasurements(value: unknown): value is LegacyMeasurements {
  if (!isObject(value)) return false;
  return (
    isFiniteNumber(value.footLengthCm) &&
    isFiniteNumber(value.footCircumferenceCm) &&
    [
      value.heelDiagonalCm,
      value.ankleCircumferenceCm,
      value.heelHeightCm,
      value.instepCircumferenceCm,
      value.toeLengthCm,
      value.lowCalfCircumferenceCm,
      value.highCalfCircumferenceCm,
    ].every((field) => field === undefined || isFiniteNumber(field))
  );
}

function isMeasurements(value: unknown): value is Measurements {
  if (!isObject(value)) return false;
  return (
    isFiniteNumber(value.footLengthMm) &&
    isFiniteNumber(value.footCircumferenceMm) &&
    [
      value.heelDiagonalMm,
      value.ankleCircumferenceMm,
      value.heelHeightMm,
      value.instepCircumferenceMm,
      value.toeLengthMm,
      value.lowCalfCircumferenceMm,
      value.highCalfCircumferenceMm,
    ].every((field) => field === undefined || isFiniteNumber(field))
  );
}

function isLegacyConstruction(value: unknown): value is LegacyConstruction {
  if (!isObject(value)) return false;
  return (
    isOneOf(value.ribbing, RIBBINGS) &&
    isOneOf(value.cuffStyle, CUFF_STYLES) &&
    isOneOf(value.heelStyle, HEEL_STYLES) &&
    isOneOf(value.toeStyle, TOE_STYLES) &&
    [value.cuffLengthCm, value.legLengthCm, value.toeLengthCm].every(
      (field) => field === undefined || isFiniteNumber(field),
    ) &&
    [value.heelFlapRows, value.negativeEasePercent].every(
      (field) => field === undefined || isFiniteNumber(field),
    )
  );
}

function isConstruction(value: unknown): value is ConstructionOptions {
  if (!isObject(value)) return false;
  return (
    isOneOf(value.ribbing, RIBBINGS) &&
    isOneOf(value.cuffStyle, CUFF_STYLES) &&
    isOneOf(value.heelStyle, HEEL_STYLES) &&
    isOneOf(value.toeStyle, TOE_STYLES) &&
    isFiniteNumber(value.cuffLengthMm) &&
    isFiniteNumber(value.legLengthMm) &&
    [value.toeLengthMm, value.heelFlapRows, value.negativeEasePercent].every(
      (field) => field === undefined || isFiniteNumber(field),
    )
  );
}

function isYarnTension(value: unknown): value is YarnTension {
  return (
    isObject(value) &&
    isFiniteNumber(value.stitchesPer10Cm) &&
    isFiniteNumber(value.rowsPer10Cm) &&
    isFiniteNumber(value.needleSizeMm) &&
    isFiniteNumber(value.negativeEasePercent)
  );
}

function isYarnProfile(value: unknown): value is YarnProfile {
  return (
    isObject(value) &&
    typeof value.manufacturer === "string" &&
    isOneOf(value.weight, WEIGHTS) &&
    Array.isArray(value.materials) &&
    value.materials.every(
      (material) =>
        isObject(material) &&
        typeof material.material === "string" &&
        isFiniteNumber(material.percent),
    )
  );
}

function isLegacyCalculatorRecord(
  value: UnknownRecord,
): value is UnknownRecord & LegacyCalculatorRecord {
  return (
    value.schemaVersion === 1 &&
    isOneOf(value.displayUnit, DISPLAY_UNITS) &&
    isLegacyMeasurements(value.measurements) &&
    isLegacyConstruction(value.construction) &&
    isYarnTension(value.tension) &&
    (value.yarnProfileId === undefined ||
      typeof value.yarnProfileId === "string") &&
    (value.yarnProfile === undefined || isYarnProfile(value.yarnProfile))
  );
}

function isCalculatorRecord(value: UnknownRecord): value is CalculatorRecord {
  return (
    value.schemaVersion === 2 &&
    isOneOf(value.displayUnit, DISPLAY_UNITS) &&
    isMeasurements(value.measurements) &&
    isConstruction(value.construction) &&
    isYarnTension(value.tension) &&
    (value.yarnProfileId === undefined ||
      typeof value.yarnProfileId === "string") &&
    (value.yarnProfile === undefined || isYarnProfile(value.yarnProfile))
  );
}

export function migrateV1Measurements(value: unknown): Measurements {
  if (!isLegacyMeasurements(value))
    throw new Error("The v1 record contains invalid foot measurements.");

  const measurements: Measurements = {
    footLengthMm: requiredCentimetres(value.footLengthCm, "Foot length"),
    footCircumferenceMm: requiredCentimetres(
      value.footCircumferenceCm,
      "Foot circumference",
    ),
    heelDiagonalMm: optionalCentimetres(
      value.heelDiagonalCm,
      "Heel diagonal",
    ),
    ankleCircumferenceMm: optionalCentimetres(
      value.ankleCircumferenceCm,
      "Ankle circumference",
    ),
    heelHeightMm: optionalCentimetres(value.heelHeightCm, "Heel height"),
    instepCircumferenceMm: optionalCentimetres(
      value.instepCircumferenceCm,
      "Instep circumference",
    ),
    toeLengthMm: optionalCentimetres(value.toeLengthCm, "Toe length"),
    lowCalfCircumferenceMm: optionalCentimetres(
      value.lowCalfCircumferenceCm,
      "Low calf circumference",
    ),
    highCalfCircumferenceMm: optionalCentimetres(
      value.highCalfCircumferenceCm,
      "High calf circumference",
    ),
  };
  const errors = validateMeasurements(measurements);
  if (errors.length > 0) throw new Error(errors[0]);
  return measurements;
}

export function migrateV1Construction(value: unknown): ConstructionOptions {
  if (!isLegacyConstruction(value))
    throw new Error("The v1 record contains invalid construction options.");

  const cuffStyle = value.cuffStyle;

  const construction: ConstructionOptions = {
    ribbing: value.ribbing,
    cuffStyle,
    cuffLengthMm:
      value.cuffLengthCm === undefined
        ? DEFAULT_CUFF_LENGTH_MM[cuffStyle]
        : requiredCentimetres(value.cuffLengthCm, "Cuff length"),
    legLengthMm:
      value.legLengthCm === undefined
        ? DEFAULT_LEG_LENGTH_MM
        : requiredCentimetres(value.legLengthCm, "Leg length"),
    heelStyle: value.heelStyle,
    toeStyle: value.toeStyle,
    heelFlapRows: value.heelFlapRows,
    toeLengthMm: optionalCentimetres(value.toeLengthCm, "Toe length"),
    negativeEasePercent: value.negativeEasePercent,
  };
  if (!isPositiveFinite(construction.cuffLengthMm))
    throw new Error("Cuff length must be greater than zero.");
  if (!isPositiveFinite(construction.legLengthMm))
    throw new Error("Leg length must be greater than zero.");
  if (
    construction.toeLengthMm !== undefined &&
    !isPositiveFinite(construction.toeLengthMm)
  )
    throw new Error("Toe length must be greater than zero.");
  if (
    construction.negativeEasePercent !== undefined &&
    (construction.negativeEasePercent < 0 ||
      construction.negativeEasePercent >= 100)
  )
    throw new Error("Negative ease must be between 0 and 99%.");
  return construction;
}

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
  if (!isPositiveFinite(measurements.footLengthMm))
    errors.push("Foot length must be greater than zero.");
  if (!isPositiveFinite(measurements.footCircumferenceMm))
    errors.push("Foot circumference must be greater than zero.");
  for (const [field, label] of MEASUREMENT_FIELDS) {
    const value = measurements[field];
    if (value !== undefined && !isPositiveFinite(value))
      errors.push(`${label} must be greater than zero.`);
  }
  return errors;
}

export function validateRecord(record: CalculatorRecord): string[] {
  const errors: string[] = [];
  if (record.schemaVersion !== 2)
    errors.push("This calculator record version is not supported.");
  if (!DISPLAY_UNITS.includes(record.displayUnit))
    errors.push("Display unit is not supported.");
  errors.push(...validateMeasurements(record.measurements));
  if (!isPositiveFinite(record.tension.stitchesPer10Cm))
    errors.push("Stitches per 10 cm must be greater than zero.");
  if (!isPositiveFinite(record.tension.rowsPer10Cm))
    errors.push("Rows per 10 cm must be greater than zero.");
  if (
    !Number.isFinite(record.tension.negativeEasePercent) ||
    record.tension.negativeEasePercent < 0 ||
    record.tension.negativeEasePercent >= 100
  )
    errors.push("Negative ease must be between 0 and 99%.");
  if (!isPositiveFinite(record.construction.cuffLengthMm))
    errors.push("Cuff length must be greater than zero.");
  if (!isPositiveFinite(record.construction.legLengthMm))
    errors.push("Leg length must be greater than zero.");
  if (
    record.construction.toeLengthMm !== undefined &&
    !isPositiveFinite(record.construction.toeLengthMm)
  )
    errors.push("Toe length must be greater than zero.");
  if (record.yarnProfile)
    errors.push(...validateYarnProfile(record.yarnProfile));
  return errors;
}

export function parseCalculatorRecord(value: unknown): CalculatorRecord {
  if (!isObject(value))
    throw new Error("The selected file is not a sock calculator record.");

  let record: CalculatorRecord;
  if (value.schemaVersion === 1) {
    if (!isLegacyCalculatorRecord(value))
      throw new Error("The v1 calculator record is malformed.");
    record = {
      schemaVersion: 2,
      displayUnit: value.displayUnit,
      measurements: migrateV1Measurements(value.measurements),
      ...(value.yarnProfileId === undefined
        ? {}
        : { yarnProfileId: value.yarnProfileId }),
      ...(value.yarnProfile === undefined
        ? {}
        : { yarnProfile: value.yarnProfile }),
      tension: value.tension,
      construction: migrateV1Construction(value.construction),
    };
  } else if (value.schemaVersion === 2) {
    if (!isCalculatorRecord(value))
      throw new Error("The v2 calculator record is malformed.");
    record = value;
  } else {
    throw new Error("This calculator record version is not supported.");
  }

  const errors = validateRecord(record);
  if (errors.length > 0) throw new Error(errors[0]);
  return record;
}

export function parseImportedRecord(value: string): CalculatorRecord {
  const parsed: unknown = JSON.parse(value);
  return parseCalculatorRecord(parsed);
}
