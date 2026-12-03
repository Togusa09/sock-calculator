import { Text } from "@/components/themed-text";
import { useThemeStyles } from "@/theme/styles";
import { Pressable, type TextStyle } from "react-native";

type TextAlignValues = TextStyle["textAlign"];

type Props = {
  children: string;
  onPress: () => void;
  width?: number;
  testID?: string;
  textAlignment?: TextAlignValues;
};

export function BasicButton({
  children,
  onPress,
  width,
  testID,
  textAlignment = "center",
}: Props) {
  const themedStyles = useThemeStyles();
  return (
    <Pressable
      accessibilityRole="button"
      testID={testID}
      onPress={() => onPress()}
      style={[themedStyles.control, width !== undefined && { width }]}
    >
      <Text style={{ textAlign: textAlignment }}>{children}</Text>
    </Pressable>
  );
}
