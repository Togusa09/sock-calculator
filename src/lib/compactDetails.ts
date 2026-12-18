import { withConstructionLengthDefaults } from "./domain";
import type {
  ConstructionOptions,
  Measurements,
  SavedTension,
  YarnProfile,
} from "./domain";
import { formatMeasurement } from "./units";

export type DetailRow = [label: string, value: string];

const cm = (value: number) => formatMeasurement(value, "metric");

export function describeMeasurements(m: Measurements): DetailRow[] {
  const optional: [string, number | undefined][] = [
    ["Heel diagonal", m.heelDiagonalMm],
    ["Ankle", m.ankleCircumferenceMm],
    ["Heel height", m.heelHeightMm],
    ["Instep", m.instepCircumferenceMm],
    ["Toe length", m.toeLengthMm],
    ["Low calf", m.lowCalfCircumferenceMm],
    ["High calf", m.highCalfCircumferenceMm],
  ];
  return [
    ["Foot length", cm(m.footLengthMm)],
    ["Circumference", cm(m.footCircumferenceMm)],
    ...optional
      .filter((row): row is [string, number] => row[1] !== undefined)
      .map(([label, value]): DetailRow => [label, cm(value)]),
  ];
}

export function describeYarn(y: YarnProfile): DetailRow[] {
  return [
    ["Manufacturer", y.manufacturer || "—"],
    ["Weight", y.weight],
    [
      "Materials",
      y.materials.map((m) => `${m.percent}% ${m.material}`).join(", "),
    ],
  ];
}

export function describeTension(t: SavedTension): DetailRow[] {
  return [
    ["Stitches", `${t.stitchesPer10Cm} per 10 cm`],
    ["Rows", `${t.rowsPer10Cm} per 10 cm`],
    ["Needle", `${t.needleSizeMm} mm`],
    ["Negative ease", `${t.negativeEasePercent}%`],
  ];
}

export function describeConstruction(c: ConstructionOptions): DetailRow[] {
  const construction = withConstructionLengthDefaults(c);
  const rows: DetailRow[] = [
    ["Ribbing", construction.ribbing],
    ["Cuff", construction.cuffStyle],
    ["Cuff length", cm(construction.cuffLengthMm)],
    ["Leg length", cm(construction.legLengthMm)],
    ["Heel", construction.heelStyle],
    ["Toe", construction.toeStyle],
  ];
  if (construction.heelFlapRows !== undefined)
    rows.push(["Heel flap rows", String(construction.heelFlapRows)]);
  if (construction.toeLengthMm !== undefined)
    rows.push(["Toe length", cm(construction.toeLengthMm)]);
  if (construction.negativeEasePercent !== undefined)
    rows.push(["Ease override", `${construction.negativeEasePercent}%`]);
  return rows;
}
