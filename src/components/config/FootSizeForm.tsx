import { NumberField } from "@/components/NumberField";
import type { DisplayUnit, Measurements } from "@/lib/domain";
import { useFieldControlStyle, sharedStyles } from "@/theme/styles";
import { Picker } from "@react-native-picker/picker";
import { useState } from "react";
import { View } from "react-native";
import LabeledField from "../ui/LabeledField";

type Props = {
  measurements: Measurements;
  onChange: (measurements: Measurements) => void;
};

type FieldDefinition = {
  key: keyof Measurements;
  label: string;
  required?: boolean;
};

const FIELDS: FieldDefinition[] = [
  { key: "footLengthMm", label: "Foot length", required: true },
  { key: "footCircumferenceMm", label: "Ball circumference", required: true },
  { key: "heelDiagonalMm", label: "Heel diagonal" },
  { key: "ankleCircumferenceMm", label: "Ankle circumference" },
  { key: "heelHeightMm", label: "Heel height" },
  { key: "instepCircumferenceMm", label: "Instep circumference" },
  { key: "toeLengthMm", label: "Toe length" },
  { key: "lowCalfCircumferenceMm", label: "Low calf circumference" },
  { key: "highCalfCircumferenceMm", label: "High calf circumference" },
];

export function FootSizeForm({ measurements, onChange }: Props) {
  const [unit, setUnit] = useState<DisplayUnit>("metric");
  const fieldControl = useFieldControlStyle();

  return (
    <View style={sharedStyles.column}>
      <LabeledField label="Display" required responsive>
        <Picker
          accessibilityLabel="Display"
          style={fieldControl}
          selectedValue={unit}
          onValueChange={(value) => setUnit(value as DisplayUnit)}
        >
          <Picker.Item key="metric" label="Metric" value="metric" />
          <Picker.Item key="imperial" label="Imperial" value="imperial" />
        </Picker>
      </LabeledField>
      {FIELDS.map(({ key, label, required }) => (
        <NumberField
          key={key}
          label={label}
          required={required}
          unit={unit}
          value={measurements[key]}
          onChange={(value) =>
            onChange({
              ...measurements,
              [key]: required ? (value ?? 0) : value,
            })
          }
        />
      ))}
    </View>
  );
}
