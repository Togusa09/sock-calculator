import LabeledField, { type FieldProps } from "./LabeledField";
import { SelectControl, type SelectControlProps } from "./SelectControl";

type Props<T extends string> = FieldProps &
  Omit<SelectControlProps<T>, "accessibilityLabel" | "hasError">;

export function SelectField<T extends string>({
  label,
  required,
  error,
  ...control
}: Props<T>) {
  return (
    <LabeledField label={label} required={required} error={error}>
      <SelectControl
        {...control}
        accessibilityLabel={label}
        hasError={!!error}
      />
    </LabeledField>
  );
}
