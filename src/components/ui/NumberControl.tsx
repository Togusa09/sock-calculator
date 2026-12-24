import { useState } from "react";
import { TextControl, type TextControlProps } from "./TextControl";

export type NumberControlProps = Omit<
  TextControlProps,
  "value" | "onChange" | "inputType"
> & {
  value: number | undefined;
  /** Receives `undefined` when the text holds no digits. Never receives NaN. */
  onChange: (value: number | undefined) => void;
  /** Formats `value` for display when the user is not part-way through typing. */
  format?: (value: number) => string;
  inputType?: "decimal" | "numeric";
};

type Draft = { text: string; value: number | undefined };

const PARTIAL_NUMBER = /^\d*[.,]?\d*$/;

/**
 * True while the parent still holds what the user typed. Callers may store a
 * cleared field as 0, and unit conversion can add floating-point noise.
 */
function holdsDraft(draft: Draft, value: number | undefined): boolean {
  return Math.abs((draft.value ?? 0) - (value ?? 0)) < 1e-9;
}

/** Themed number input without a label. Use `NumberField` for a labelled row. */
export function NumberControl({
  value,
  onChange,
  onBlur,
  format = String,
  inputType = "decimal",
  ...rest
}: NumberControlProps) {
  // Text such as "7." or "7.0" can't be rebuilt from its number, so keep it
  // until the field blurs or the value changes from elsewhere.
  const [draft, setDraft] = useState<Draft | null>(null);

  function handleChange(input: string) {
    const text = input.trim().replace(/^0+(?=\d)/, "");
    if (!PARTIAL_NUMBER.test(text)) return;
    const next = /\d/.test(text) ? Number(text.replace(",", ".")) : undefined;
    setDraft({ text, value: next });
    onChange(next);
  }

  let text = "";
  if (draft && holdsDraft(draft, value)) text = draft.text;
  else if (Number.isFinite(value)) text = format(value as number);

  return (
    <TextControl
      {...rest}
      inputType={inputType}
      value={text}
      onChange={handleChange}
      onBlur={(event) => {
        setDraft(null);
        onBlur?.(event);
      }}
    />
  );
}
