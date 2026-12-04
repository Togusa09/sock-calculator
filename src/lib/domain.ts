export type DisplayUnit = "metric" | "imperial";
export type Ribbing = "1x1" | "1x2" | "2x2" | "3x3";
export type CuffStyle = "ribbed" | "folded";
export type HeelStyle = "gussetted" | "afterthought" | "short-row";
export type ToeStyle = "round" | "star";
export type YarnWeightUnit = "fingering" | "DK" | "worsted";

export const DEFAULT_CUFF_LENGTH_MM: Record<CuffStyle, number> = {
  ribbed: 50,
  folded: 60,
};
export const DEFAULT_LEG_LENGTH_MM = 80;

export type MeasurementValue = {
  value: number;
  source: "entered" | "calculated";
};

export type Measurements = {
  footLengthMm: number;
  footCircumferenceMm: number;
  heelDiagonalMm?: number;
  ankleCircumferenceMm?: number;
  heelHeightMm?: number;
  instepCircumferenceMm?: number;
  toeLengthMm?: number;
  lowCalfCircumferenceMm?: number;
  highCalfCircumferenceMm?: number;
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

export type ConstructionOptions = {
  ribbing: Ribbing;
  cuffStyle: CuffStyle;
  cuffLengthMm: number;
  legLengthMm: number;
  heelStyle: HeelStyle;
  toeStyle: ToeStyle;
  heelFlapRows?: number;
  toeLengthMm?: number;
  negativeEasePercent?: number;
};

export function withConstructionLengthDefaults(
  construction: Omit<ConstructionOptions, "cuffLengthMm" | "legLengthMm"> &
    Partial<Pick<ConstructionOptions, "cuffLengthMm" | "legLengthMm">>,
): ConstructionOptions {
  return {
    ...construction,
    cuffLengthMm:
      construction.cuffLengthMm === undefined
        ? DEFAULT_CUFF_LENGTH_MM[construction.cuffStyle]
        : construction.cuffLengthMm,
    legLengthMm:
      construction.legLengthMm === undefined
        ? DEFAULT_LEG_LENGTH_MM
        : construction.legLengthMm,
  };
}

export type CalculatorRecord = {
  schemaVersion: 2;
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
  targetCircumferenceMm: number;
  derived: DerivedMeasurements;
};

export type FitResult = {
  easedCircumferenceMm: number;
  baseStitches: number;
  roundedStitches: number;
  easePercent: number;
};

export type CuffCalculation = {
  stitches: number;
  lengthMm: number;
  rows: number;
  detail: string;
};

export type HeelCalculation = {
  stitches: number;
  lengthMm: number;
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
  lengthMm: number;
  detail: string;
};

export type ConstructionCalculation = {
  cuff: CuffCalculation;
  leg: { stitches: number; lengthMm: number; rows: number };
  heel: HeelCalculation;
  foot: { stitches: number; lengthMm: number };
  toe: ToeCalculation;
};

export const DEFAULT_YARN_PROFILE: YarnProfile = {
  manufacturer: "",
  materials: [{ material: "Wool", percent: 100 }],
  weight: "fingering",
};

export const DEFAULT_RECORD: CalculatorRecord = {
  schemaVersion: 2,
  displayUnit: "metric",
  measurements: {
    footLengthMm: 250,
    footCircumferenceMm: 220,
    toeLengthMm: 50,
  },
  tension: {
    stitchesPer10Cm: 30,
    rowsPer10Cm: 42,
    needleSizeMm: 2.5,
    negativeEasePercent: 10,
  },
  construction: {
    ribbing: "2x2",
    cuffStyle: "ribbed",
    cuffLengthMm: DEFAULT_CUFF_LENGTH_MM.ribbed,
    legLengthMm: DEFAULT_LEG_LENGTH_MM,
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
