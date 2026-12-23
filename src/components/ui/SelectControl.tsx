import { useTheme } from "@/hooks/use-theme";
import { useFieldControlStyle } from "@/theme/styles";
import { Picker } from "@react-native-picker/picker";
import { Platform, StyleSheet } from "react-native";

export type SelectOption<T extends string> = { label: string; value: T };

export type SelectControlProps<T extends string> = {
  /** Accessible name. Required because the control has no visible label. */
  accessibilityLabel: string;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
  hasError?: boolean;
  testID?: string;
};

/** Themed select without a label. Use `SelectField` for a labelled row. */
export function SelectControl<T extends string>({
  accessibilityLabel,
  value,
  options,
  onChange,
  disabled = false,
  hasError,
  testID,
}: SelectControlProps<T>) {
  const theme = useTheme();
  const fieldControl = useFieldControlStyle(hasError);
  return (
    <Picker
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[fieldControl, styles.select, disabled && styles.disabled]}
      dropdownIconColor={theme.textPrimary}
      enabled={!disabled}
      selectedValue={value}
      onValueChange={(next) => onChange(next as T)}
    >
      {options.map((option) => (
        <Picker.Item
          key={option.value}
          label={option.label}
          value={option.value}
        />
      ))}
    </Picker>
  );
}

const styles = StyleSheet.create({
  // Browsers give <select> its own font and a 4px text indent; match TextInput.
  select: Platform.select({
    web: { fontFamily: "System", paddingHorizontal: 8 },
    default: {},
  }),
  disabled: {
    opacity: 0.6,
  },
});
