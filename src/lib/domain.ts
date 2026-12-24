export type DisplayUnit = "metric" | "imperial";
export type Ribbing = "1x1" | "1x2" | "2x2" | "3x3";
export type CuffStyle = "ribbed" | "folded";
export type HeelStyle = "gussetted" | "afterthought" | "short-row";
export type ToeStyle = "round" | "star";
export type YarnWeightUnit = "fingering" | "DK" | "worsted";

export const DEFAULT_CUFF_LENGTH_CM: Record<CuffStyle, number> = {
  ribbed: 5,
  folded: 6,
};
export const DEFAULT_LEG_LENGTH_CM = 8;

export type MeasurementValue = {
  value: number;
  source: "entered" | "calculated";
};

export type Measurements = {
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

export type MaterialComponent = {
  material: string;
  percent: number;
};

export type YarnProfile = {
  manufacturer: string;
  materials: MaterialComponent[];
  weight: YarnWeightUnit;
};
export type YarnTension = {
  stitchesPer10Cm: number;
  rowsPer10Cm: number;
  needleSizeMm: number;
  negativeEasePercent: number;
};

/** A tension saved against a yarn profile library item. */
export type SavedTension = YarnTension & { yarnProfileId: string };

/** The gauge on its own, without the link to a yarn profile. */
export function toGauge(
  tension: YarnTension & { yarnProfileId?: string },
): YarnTension {
  const { yarnProfileId: _yarnProfileId, ...gauge } = tension;
  return gauge;
}

export type ConstructionOptions = {
  ribbing: Ribbing;
  cuffStyle: CuffStyle;
  cuffLengthCm: number;
  legLengthCm: number;
  heelStyle: HeelStyle;
  toeStyle: ToeStyle;
  heelFlapRows?: number;
  toeLengthCm?: number;
  negativeEasePercent?: number;
};

export function withConstructionLengthDefaults(
  construction: Omit<ConstructionOptions, "cuffLengthCm" | "legLengthCm"> &
    Partial<Pick<ConstructionOptions, "cuffLengthCm" | "legLengthCm">>,
): ConstructionOptions {
  return {
    ...construction,
    cuffLengthCm:
      construction.cuffLengthCm === undefined
        ? DEFAULT_CUFF_LENGTH_CM[construction.cuffStyle]
        : construction.cuffLengthCm,
    legLengthCm:
      construction.legLengthCm === undefined
        ? DEFAULT_LEG_LENGTH_CM
        : construction.legLengthCm,
  };
}

export type CalculatorRecord = {
  schemaVersion: 1;
  displayUnit: DisplayUnit;
  measurements: Measurements;
  yarnProfileId?: string;
  yarnProfile?: YarnProfile;
  tension: YarnTension;
  construction: ConstructionOptions;
};

export type DerivedMeasurements = {
  ankleCircumference: MeasurementValue;
  heelHeight: MeasurementValue;
  instepCircumference: MeasurementValue;
  toeLength: MeasurementValue;
  lowCalfCircumference: MeasurementValue;
  highCalfCircumference: MeasurementValue;
};

export type FootSizeResult = {
  targetCircumferenceCm: number;
  derived: DerivedMeasurements;
};

export type FitResult = {
  easedCircumferenceCm: number;
  baseStitches: number;
  roundedStitches: number;
  easePercent: number;
};

export type CuffCalculation = {
  stitches: number;
  lengthCm: number;
  rows: number;
  detail: string;
};

export type HeelCalculation = {
  stitches: number;
  lengthCm: number;
  heelFlapRows: number;
  detail: string;
  heelFlapStitches: number;
  instepStitches: number;
  heelTurnStitches: number;
  targetGussetStitches: number;
  pickupStitches: number;
  pickupsPerSide: number;
};

export type ToeCalculation = {
  finalStitches: number;
  lengthCm: number;
  detail: string;
};

export type ConstructionCalculation = {
  cuff: CuffCalculation;
  leg: { stitches: number; lengthCm: number; rows: number };
  heel: HeelCalculation;
  foot: { stitches: number; lengthCm: number };
  toe: ToeCalculation;
};

export const DEFAULT_YARN_PROFILE: YarnProfile = {
  manufacturer: "",
  materials: [{ material: "Wool", percent: 100 }],
  weight: "fingering",
};

export const DEFAULT_RECORD: CalculatorRecord = {
  schemaVersion: 1,
  displayUnit: "metric",
  measurements: { footLengthCm: 25, footCircumferenceCm: 22, toeLengthCm: 5 },
  tension: {
    stitchesPer10Cm: 30,
    rowsPer10Cm: 42,
    needleSizeMm: 2.5,
    negativeEasePercent: 10,
  },
  construction: {
    ribbing: "2x2",
    cuffStyle: "ribbed",
    cuffLengthCm: DEFAULT_CUFF_LENGTH_CM.ribbed,
    legLengthCm: DEFAULT_LEG_LENGTH_CM,
    heelStyle: "gussetted",
    toeStyle: "round",
  },
};

export const RIBBING_REPEAT: Record<Ribbing, number> = {
  "1x1": 2,
  "1x2": 3,
  "2x2": 4,
  "3x3": 6,
};
