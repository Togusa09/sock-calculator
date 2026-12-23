import type { SelectOption } from "@/components/ui/SelectControl";
import type {
  CuffStyle,
  DisplayUnit,
  HeelStyle,
  Ribbing,
  ToeStyle,
  YarnWeightUnit,
} from "@/lib/domain";

export const DISPLAY_UNIT_OPTIONS: SelectOption<DisplayUnit>[] = [
  { label: "Metric", value: "metric" },
  { label: "Imperial", value: "imperial" },
];

export const YARN_WEIGHT_OPTIONS: SelectOption<YarnWeightUnit>[] = [
  { label: "Fingering", value: "fingering" },
  { label: "DK", value: "DK" },
  { label: "Worsted", value: "worsted" },
];

export const CUFF_STYLE_OPTIONS: SelectOption<CuffStyle>[] = [
  { label: "Ribbed cuff", value: "ribbed" },
  { label: "Folded cuff", value: "folded" },
];

export const RIBBING_OPTIONS: SelectOption<Ribbing>[] = [
  { label: "1x1", value: "1x1" },
  { label: "1x2", value: "1x2" },
  { label: "2x2", value: "2x2" },
  { label: "3x3", value: "3x3" },
];

export const HEEL_STYLE_OPTIONS: SelectOption<HeelStyle>[] = [
  { label: "Gussetted", value: "gussetted" },
  { label: "Afterthought", value: "afterthought" },
  { label: "Short-row", value: "short-row" },
];

export const TOE_STYLE_OPTIONS: SelectOption<ToeStyle>[] = [
  { label: "Round", value: "round" },
  { label: "Star", value: "star" },
];
