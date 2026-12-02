import { Text } from "@/components/themed-text";
import { useThemeStyles } from "@/theme/styles";
import { Link, type Href } from "expo-router";
import { Pressable, StyleSheet, type TextStyle } from "react-native";

type TextAlignValues = TextStyle["textAlign"];

type Props = {
  children: string;
  href: Href;
  width?: number;
  textAlignment?: TextAlignValues;
  testID?: string;
};

export function NavButton({
  children,
  href,
  width,
  textAlignment = "center",
  testID,
}: Props) {
  const themedStyles = useThemeStyles();
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        testID={testID}
        style={StyleSheet.flatten([
          themedStyles.control,
          width !== undefined && { width },
        ])}
      >
        <Text
          style={[
            styles.text,
            textAlignment !== undefined && { textAlign: textAlignment },
          ]}
        >
          {children}
        </Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  text: {
    width: "100%",
  },
});
