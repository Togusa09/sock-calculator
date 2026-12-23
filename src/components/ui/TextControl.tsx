import { useTheme } from "@/hooks/use-theme";
import { useFieldControlStyle } from "@/theme/styles";
import { TextInput, type TextInputProps } from "react-native";
import { inputTypeMapping, type AppInputType } from "./inputTypeMapping";

export type TextControlProps = Omit<
  TextInputProps,
  "style" | "onChange" | "onChangeText" | "accessibilityLabel"
> & {
  /** Accessible name. Required because the control has no visible label. */
  accessibilityLabel: string;
  value: string;
  onChange: (value: string) => void;
  inputType?: AppInputType;
  hasError?: boolean;
};

/** Themed text input without a label. Use `TextField` for a labelled row. */
export function TextControl({
  onChange,
  inputType = "text",
  hasError,
  ...rest
}: TextControlProps) {
  const theme = useTheme();
  const fieldControl = useFieldControlStyle(hasError);
  return (
    <TextInput
      placeholderTextColor={theme.muted}
      {...inputTypeMapping[inputType]}
      {...rest}
      style={fieldControl}
      onChangeText={onChange}
    />
  );
}
