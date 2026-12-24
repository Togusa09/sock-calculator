import {
  SavedItemsControl,
  type LoadedItemInfo,
} from "@/components/SavedItemsControl";
import {
  DEFAULT_RECORD,
  type DisplayUnit,
  type Measurements,
} from "@/lib/domain";
import { useState } from "react";
import { View } from "react-native";
import { Panel } from "../Panel/Panel";
import { PanelHeading } from "../Panel/PanelHeading";
import { BasicButton } from "../ui/BasicButton";
import { MeasurementField } from "../ui/MeasurementField";

type Props = {
  measurements: Measurements;
  unit: DisplayUnit;
  onChange: (update: Partial<Measurements>) => void;
  /** Replaces every measurement, so none of the previous foot's are kept. */
  onLoad: (measurements: Measurements) => void;
};

export function FootMeasurements({
  measurements,
  unit,
  onChange,
  onLoad,
}: Props) {
  const [loadedItem, setLoadedItem] = useState<LoadedItemInfo | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Panel>
      <PanelHeading
        step={1}
        heading="Foot measurements"
        prompt="Two measurements are enough to begin."
        loadedItem={loadedItem}
      >
        <SavedItemsControl
          type="measurements"
          data={measurements}
          defaultData={DEFAULT_RECORD.measurements}
          onLoad={onLoad}
          onLoadedItemChange={setLoadedItem}
        />
      </PanelHeading>

      <MeasurementField
        label="Foot length"
        unit={unit}
        value={measurements.footLengthCm}
        required
        onChange={(cm) => onChange({ footLengthCm: cm ?? 0 })}
      />
      <MeasurementField
        label="Ball circumference"
        unit={unit}
        value={measurements.footCircumferenceCm}
        required
        onChange={(cm) => onChange({ footCircumferenceCm: cm ?? 0 })}
      />

      <BasicButton
        expanded={isExpanded}
        textAlignment="left"
        onPress={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? "▼ More measurements" : "▶ More measurements"}
      </BasicButton>

      {isExpanded && (
        <View>
          <MeasurementField
            label="Heel diagonal"
            unit={unit}
            value={measurements.heelDiagonalCm}
            onChange={(cm) => onChange({ heelDiagonalCm: cm })}
          />
          <MeasurementField
            label="Ankle circumference"
            unit={unit}
            value={measurements.ankleCircumferenceCm}
            onChange={(cm) => onChange({ ankleCircumferenceCm: cm })}
          />
          <MeasurementField
            label="Heel height"
            unit={unit}
            value={measurements.heelHeightCm}
            onChange={(cm) => onChange({ heelHeightCm: cm })}
          />
          <MeasurementField
            label="Instep circumference"
            unit={unit}
            value={measurements.instepCircumferenceCm}
            onChange={(cm) => onChange({ instepCircumferenceCm: cm })}
          />
          <MeasurementField
            label="Toe length"
            unit={unit}
            value={measurements.toeLengthCm}
            onChange={(cm) => onChange({ toeLengthCm: cm })}
          />
          <MeasurementField
            label="Low calf circumference"
            unit={unit}
            value={measurements.lowCalfCircumferenceCm}
            onChange={(cm) => onChange({ lowCalfCircumferenceCm: cm })}
          />
          <MeasurementField
            label="High calf circumference"
            unit={unit}
            value={measurements.highCalfCircumferenceCm}
            onChange={(cm) => onChange({ highCalfCircumferenceCm: cm })}
          />
        </View>
      )}
    </Panel>
  );
}
