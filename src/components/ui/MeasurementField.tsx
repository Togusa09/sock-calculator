import type { DisplayUnit } from "@/lib/domain";
import { fromCentimetres, measurementLabel, toCentimetres } from "@/lib/units";
import { BasicButton } from "./BasicButton";
import LabeledField, { type FieldProps } from "./LabeledField";
import { NumberControl } from "./NumberControl";

type Props = FieldProps & {
  /** Length in centimetres, whatever the display unit. */
  value: number | undefined;
  unit: DisplayUnit;
  /** Receives centimetres, or `undefined` when the input is cleared. */
  onChange: (valueCm: number | undefined) => void;
  /** When set, a reset button appears while the value differs from it. */
  defaultValue?: number;
  testID?: string;
};

export function MeasurementField({
  label,
  required,
  error,
  value,
  unit,
  onChange,
  defaultValue,
  testID,
}: Props) {
  return (
    <LabeledField
      label={`${label} (${measurementLabel(unit)})`}
      required={required}
      error={error}
    >
      <NumberControl
        accessibilityLabel={label}
        aria-required={required}
        hasError={!!error}
        testID={testID}
        value={
          value === undefined
            ? undefined
            : Number(fromCentimetres(value, unit).toFixed(2))
        }
        onChange={(next) =>
          onChange(next === undefined ? undefined : toCentimetres(next, unit))
        }
      />
      {defaultValue !== undefined && value !== defaultValue && (
        <BasicButton
          accessibilityLabel={`Reset ${label.toLowerCase()} to default`}
          onPress={() => onChange(defaultValue)}
        >
          Reset
        </BasicButton>
      )}
    </LabeledField>
  );
}
