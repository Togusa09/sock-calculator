import type { DisplayUnit } from "@/lib/domain";
import { fromCentimetres, toCentimetres } from "@/lib/units";
import { fieldControlStyle } from "@/theme/styles";
import { TextInput } from "react-native";
import LabeledUnitField from "./ui/LabeledUnitField";

type Props = {
  label: string;
  value: number | undefined;
  unit: DisplayUnit;
  onChange: (value: number | undefined) => void;
  required?: boolean;
};

export function NumberField({
  label,
  value,
  unit,
  onChange,
  required = false,
}: Props) {
  return (
    <LabeledUnitField
      label={label}
      unit={unit}
      required={required}
      responsive
    >
      <TextInput
        style={fieldControlStyle()}
        keyboardType="numeric"
        accessibilityLabel={label}
        aria-required={required}
        value={
          value === undefined
            ? ""
            : String(Number(fromCentimetres(value, unit).toFixed(2)))
        }
        onChangeText={(text) =>
          onChange(text === "" ? undefined : toCentimetres(Number(text), unit))
        }
      />
    </LabeledUnitField>
  );
}
