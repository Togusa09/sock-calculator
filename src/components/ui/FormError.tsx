import { Text } from "@/components/themed-text";
import { useThemeStyles } from "@/theme/styles";
import { View } from "react-native";

type Props = { message?: string };

/** Form-level validation message. Field-level errors belong to the field. */
export function FormError({ message }: Props) {
  const themedStyles = useThemeStyles();
  if (!message) return null;
  return (
    <View accessibilityRole="alert">
      <Text style={themedStyles.error}>{message}</Text>
    </View>
  );
}
