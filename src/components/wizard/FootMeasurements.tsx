import {
  SavedItemsControl,
  type LoadedItemInfo,
} from "@/components/SavedItemsControl";
import {
  DEFAULT_RECORD,
  type DisplayUnit,
  type Measurements,
} from "@/lib/domain";
import { fromMillimetres, toMillimetres } from "@/lib/units";
import { Text } from "@/components/themed-text";
import {
  useFieldControlStyle,
  useThemeStyles,
} from "@/theme/styles";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Panel } from "../Panel/Panel";
import { PanelHeading } from "../Panel/PanelHeading";
import LabeledUnitField from "../ui/LabeledUnitField";

type MeasurementInputProps = {
  label: string;
  unit: DisplayUnit;
  value: number | undefined;
  required?: boolean;
  defaultValue?: number;
  onChange: (value: number | undefined) => void;
};

function MeasurementInputReset({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const themedStyles = useThemeStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Reset ${label.toLowerCase()} to default`}
      onPress={onPress}
      style={themedStyles.control}
    >
      <Text>Reset</Text>
    </Pressable>
  );
}

export function MeasurementInput({
  label,
  unit,
  value,
  required,
  defaultValue,
  onChange,
}: MeasurementInputProps) {
  const fieldControl = useFieldControlStyle();
  return (
    <>
      <LabeledUnitField label={label} unit={unit} required={required} responsive>
        <TextInput
          style={[fieldControl, styles.measurementControl]}
          accessibilityLabel={label}
          aria-required={required}
          value={
            value === undefined
              ? ""
              : String(Number(fromMillimetres(value, unit).toFixed(2)))
          }
          onChangeText={(text) =>
            onChange(text === "" ? undefined : toMillimetres(Number(text), unit))
          }
        />
      </LabeledUnitField>
      {defaultValue !== undefined && value !== defaultValue && (
        <MeasurementInputReset
          label={label}
          onPress={() => onChange(defaultValue)}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  measurementControl: {
    minWidth: 0,
    maxWidth: "100%",
    flexBasis: 220,
    flexGrow: 1,
  },
});
type Props = {
  measurements: Measurements;
  unit: DisplayUnit;
  onChange: (update: Partial<Measurements>) => void;
};

export function FootMeasurements({ measurements, unit, onChange }: Props) {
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
          onLoad={onChange}
          onLoadedItemChange={setLoadedItem}
        />
      </PanelHeading>

      <MeasurementInput
        label="Foot length"
        unit={unit}
        value={measurements.footLengthMm}
        required
        onChange={(mm) => onChange({ footLengthMm: mm ?? 0 })}
      />
      <MeasurementInput
        label="Ball circumference"
        unit={unit}
        value={measurements.footCircumferenceMm}
        required
        onChange={(mm) => onChange({ footCircumferenceMm: mm ?? 0 })}
      />

      <TouchableOpacity
        accessibilityRole="button"
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <Text>
          {isExpanded ? "▼ More measurements" : "▶ More measurements"}
        </Text>
      </TouchableOpacity>

      {isExpanded && (
        <View>
          <MeasurementInput
            label="Heel diagonal"
            unit={unit}
            value={measurements.heelDiagonalMm}
            onChange={(mm) => onChange({ heelDiagonalMm: mm })}
          />
          <MeasurementInput
            label="Ankle circumference"
            unit={unit}
            value={measurements.ankleCircumferenceMm}
            onChange={(mm) => onChange({ ankleCircumferenceMm: mm })}
          />
          <MeasurementInput
            label="Heel height"
            unit={unit}
            value={measurements.heelHeightMm}
            onChange={(mm) => onChange({ heelHeightMm: mm })}
          />
          <MeasurementInput
            label="Instep circumference"
            unit={unit}
            value={measurements.instepCircumferenceMm}
            onChange={(mm) => onChange({ instepCircumferenceMm: mm })}
          />
          <MeasurementInput
            label="Toe length"
            unit={unit}
            value={measurements.toeLengthMm}
            onChange={(mm) => onChange({ toeLengthMm: mm })}
          />
          <MeasurementInput
            label="Low calf circumference"
            unit={unit}
            value={measurements.lowCalfCircumferenceMm}
            onChange={(mm) => onChange({ lowCalfCircumferenceMm: mm })}
          />
          <MeasurementInput
            label="High calf circumference"
            unit={unit}
            value={measurements.highCalfCircumferenceMm}
            onChange={(mm) => onChange({ highCalfCircumferenceMm: mm })}
          />
        </View>
      )}
    </Panel>
  );
}
