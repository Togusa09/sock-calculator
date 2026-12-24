import {
  SavedItemsControl,
  type LoadedItemInfo,
} from "@/components/SavedItemsControl";
import { MeasurementField } from "@/components/ui/MeasurementField";
import { NumberField } from "@/components/ui/NumberField";
import { SelectField } from "@/components/ui/SelectField";
import { SwitchField } from "@/components/ui/SwitchField";
import {
  CUFF_STYLE_OPTIONS,
  HEEL_STYLE_OPTIONS,
  RIBBING_OPTIONS,
  TOE_STYLE_OPTIONS,
} from "@/constants/selectOptions";
import {
  DEFAULT_CUFF_LENGTH_CM,
  DEFAULT_LEG_LENGTH_CM,
  DEFAULT_RECORD,
  withConstructionLengthDefaults,
  type ConstructionOptions,
  type DisplayUnit,
} from "@/lib/domain";
import { useState } from "react";
import { Panel } from "../Panel/Panel";
import { PanelHeading } from "../Panel/PanelHeading";

type Props = {
  construction: ConstructionOptions;
  unit: DisplayUnit;
  tensionNegativeEase: number;
  onChange: (update: Partial<ConstructionOptions>) => void;
  /** Replaces every option, so no previous override is kept. */
  onLoad: (construction: ConstructionOptions) => void;
};

export function Construction({
  construction,
  unit,
  tensionNegativeEase,
  onChange,
  onLoad,
}: Props) {
  const [loadedItem, setLoadedItem] = useState<LoadedItemInfo | null>(null);

  return (
    <Panel>
      <PanelHeading
        step={4}
        heading="Construction"
        prompt="Choose the shape you plan to knit."
        loadedItem={loadedItem}
      >
        <SavedItemsControl
          type="construction"
          data={construction}
          defaultData={DEFAULT_RECORD.construction}
          onLoad={(loaded) => onLoad(withConstructionLengthDefaults(loaded))}
          onLoadedItemChange={setLoadedItem}
        />
      </PanelHeading>
      <SelectField
        label="Cuff style"
        required
        testID="construction-cuff-style"
        options={CUFF_STYLE_OPTIONS}
        value={construction.cuffStyle}
        onChange={(cuffStyle) => {
          const cuffLengthCm =
            construction.cuffLengthCm ===
            DEFAULT_CUFF_LENGTH_CM[construction.cuffStyle]
              ? DEFAULT_CUFF_LENGTH_CM[cuffStyle]
              : construction.cuffLengthCm;
          onChange({ cuffStyle, cuffLengthCm });
        }}
      />

      <MeasurementField
        label="Cuff length"
        value={construction.cuffLengthCm}
        unit={unit}
        required
        defaultValue={DEFAULT_CUFF_LENGTH_CM[construction.cuffStyle]}
        onChange={(cuffLengthCm) =>
          onChange({ cuffLengthCm: cuffLengthCm ?? 0 })
        }
      />

      <MeasurementField
        label="Leg length"
        value={construction.legLengthCm}
        unit={unit}
        required
        defaultValue={DEFAULT_LEG_LENGTH_CM}
        onChange={(legLengthCm) => onChange({ legLengthCm: legLengthCm ?? 0 })}
      />

      {construction.cuffStyle === "ribbed" && (
        <SelectField
          label="Ribbing repeat"
          required
          options={RIBBING_OPTIONS}
          value={construction.ribbing}
          onChange={(ribbing) => onChange({ ribbing })}
        />
      )}

      <SelectField
        label="Heel style"
        required
        options={HEEL_STYLE_OPTIONS}
        value={construction.heelStyle}
        onChange={(heelStyle) => onChange({ heelStyle })}
      />

      <SelectField
        label="Toe style"
        required
        options={TOE_STYLE_OPTIONS}
        value={construction.toeStyle}
        onChange={(toeStyle) => onChange({ toeStyle })}
      />

      <SwitchField
        label="Override project ease"
        value={construction.negativeEasePercent !== undefined}
        onChange={(checked) =>
          onChange({
            negativeEasePercent: checked ? tensionNegativeEase : undefined,
          })
        }
      />

      {construction.negativeEasePercent !== undefined && (
        <NumberField
          label="Project negative ease (%)"
          value={construction.negativeEasePercent}
          // Clearing means 0; `undefined` would switch the override off.
          onChange={(value) => onChange({ negativeEasePercent: value ?? 0 })}
        />
      )}
    </Panel>
  );
}
