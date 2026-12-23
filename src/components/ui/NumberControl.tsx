import { TextControl, type TextControlProps } from "./TextControl";

export type NumberControlProps = Omit<
  TextControlProps,
  "value" | "onChange" | "inputType"
> & {
  value: number | undefined;
  /** Receives `undefined` when the input is cleared. */
  onChange: (value: number | undefined) => void;
  inputType?: "decimal" | "numeric";
};

/** Themed number input without a label. Use `NumberField` for a labelled row. */
export function NumberControl({
  value,
  onChange,
  inputType = "decimal",
  ...rest
}: NumberControlProps) {
  return (
    <TextControl
      {...rest}
      inputType={inputType}
      value={value === undefined ? "" : String(value)}
      onChange={(text) => onChange(text === "" ? undefined : Number(text))}
    />
  );
}
