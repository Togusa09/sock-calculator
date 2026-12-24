import { useTheme } from "@/hooks/use-theme";
import { useFieldControlStyle } from "@/theme/styles";
import { Picker } from "@react-native-picker/picker";
import { Platform, StyleSheet, View } from "react-native";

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
  // Android's native picker ignores borders and corner radius, and adds its own
  // padding, so there a wrapping View draws the field instead.
  const isAndroid = Platform.OS === "android";
  const picker = (
    <Picker
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={
        isAndroid
          ? [styles.androidPicker, { color: theme.textPrimary }]
          : [fieldControl, styles.select, disabled && styles.disabled]
      }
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
  if (!isAndroid) return picker;
  return (
    <View
      style={[fieldControl, styles.androidField, disabled && styles.disabled]}
    >
      {picker}
    </View>
  );
}

const styles = StyleSheet.create({
  // Browsers give <select> its own font and a 4px text indent; match TextInput.
  select: Platform.select({
    web: { fontFamily: "System", paddingHorizontal: 8 },
    default: {},
  }),
  androidField: {
    justifyContent: "center",
    overflow: "hidden",
    paddingVertical: 0,
    // The native item already insets its text by 8; this makes up the usual 12.
    paddingStart: 4,
    paddingHorizontal: 0,
  },
  androidPicker: {
    backgroundColor: "transparent",
    // The native item has 16 of vertical padding (about 54 tall). Fixing the
    // height would clip its text, so trim the excess to match a 44 tall input.
    marginVertical: -6,
  },
  disabled: {
    opacity: 0.6,
  },
});
