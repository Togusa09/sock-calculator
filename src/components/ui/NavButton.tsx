import { sharedStyles } from "@/theme/styles";
import { Link, type Href } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  type TextStyle,
} from "react-native";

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
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        testID={testID}
        style={StyleSheet.flatten([
          sharedStyles.control,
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
    color: "black",
    width: "100%",
  },
});
