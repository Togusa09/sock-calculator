import LabeledField, { type FieldProps } from "./LabeledField";
import { NumberControl, type NumberControlProps } from "./NumberControl";

type Props = FieldProps &
  Omit<NumberControlProps, "accessibilityLabel" | "hasError">;

/** Unitless number row. Use `MeasurementField` for lengths. */
export function NumberField({ label, required, error, ...control }: Props) {
  return (
    <LabeledField label={label} required={required} error={error}>
      <NumberControl
        {...control}
        accessibilityLabel={label}
        aria-required={required}
        hasError={!!error}
      />
    </LabeledField>
  );
}
