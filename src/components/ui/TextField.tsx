import LabeledField, { type FieldProps } from "./LabeledField";
import { TextControl, type TextControlProps } from "./TextControl";

type Props = FieldProps &
  Omit<TextControlProps, "accessibilityLabel" | "hasError">;

export function TextField({ label, required, error, ...control }: Props) {
  return (
    <LabeledField label={label} required={required} error={error}>
      <TextControl
        {...control}
        accessibilityLabel={label}
        aria-required={required}
        hasError={!!error}
      />
    </LabeledField>
  );
}
