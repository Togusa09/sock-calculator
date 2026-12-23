import { MeasurementField } from "@/components/ui/MeasurementField";
import { SelectField } from "@/components/ui/SelectField";
import { DISPLAY_UNIT_OPTIONS } from "@/constants/selectOptions";
import type { DisplayUnit, Measurements } from "@/lib/domain";
import { sharedStyles } from "@/theme/styles";
import { useState } from "react";
import { View } from "react-native";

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
  { key: "footLengthCm", label: "Foot length", required: true },
  { key: "footCircumferenceCm", label: "Ball circumference", required: true },
  { key: "heelDiagonalCm", label: "Heel diagonal" },
  { key: "ankleCircumferenceCm", label: "Ankle circumference" },
  { key: "heelHeightCm", label: "Heel height" },
  { key: "instepCircumferenceCm", label: "Instep circumference" },
  { key: "toeLengthCm", label: "Toe length" },
  { key: "lowCalfCircumferenceCm", label: "Low calf circumference" },
  { key: "highCalfCircumferenceCm", label: "High calf circumference" },
];

export function FootSizeForm({ measurements, onChange }: Props) {
  const [unit, setUnit] = useState<DisplayUnit>("metric");

  return (
    <View style={sharedStyles.column}>
      <SelectField
        label="Display"
        required
        options={DISPLAY_UNIT_OPTIONS}
        value={unit}
        onChange={setUnit}
      />
      {FIELDS.map(({ key, label, required }) => (
        <MeasurementField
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
