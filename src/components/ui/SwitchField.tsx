import { useTheme } from "@/hooks/use-theme";
import { Platform, Switch } from "react-native";
import LabeledField, { type FieldProps } from "./LabeledField";

type Props = Omit<FieldProps, "required"> & {
  value: boolean;
  onChange: (value: boolean) => void;
  testID?: string;
};

export function SwitchField({ label, error, value, onChange, testID }: Props) {
  const theme = useTheme();
  // react-native-web ignores `thumbColor` while the switch is on.
  const webProps =
    Platform.OS === "web" ? { activeThumbColor: theme.panel } : undefined;
  return (
    <LabeledField label={label} error={error}>
      <Switch
        {...webProps}
        accessibilityLabel={label}
        testID={testID}
        trackColor={{ false: theme.border, true: theme.sage }}
        thumbColor={value ? theme.panel : theme.muted}
        value={value}
        onValueChange={onChange}
      />
    </LabeledField>
  );
}
