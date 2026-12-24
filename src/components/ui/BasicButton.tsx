import { Text } from "@/components/themed-text";
import { useThemeStyles } from "@/theme/styles";
import { Pressable, type TextStyle } from "react-native";

type TextAlignValues = TextStyle["textAlign"];

type Props = {
  children: string;
  onPress: () => void;
  width?: number;
  testID?: string;
  /** Overrides the visible text as the accessible name. */
  accessibilityLabel?: string;
  /** Set on buttons that show or hide other content. */
  expanded?: boolean;
  textAlignment?: TextAlignValues;
};

export function BasicButton({
  children,
  onPress,
  width,
  testID,
  accessibilityLabel,
  expanded,
  textAlignment = "center",
}: Props) {
  const themedStyles = useThemeStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      aria-expanded={expanded}
      testID={testID}
      onPress={() => onPress()}
      style={[themedStyles.control, width !== undefined && { width }]}
    >
      <Text style={{ textAlign: textAlignment }}>{children}</Text>
    </Pressable>
  );
}
