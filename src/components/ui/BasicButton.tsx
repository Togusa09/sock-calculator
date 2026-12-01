import { sharedStyles } from "@/theme/styles";
import { Pressable, StyleSheet, Text, type TextStyle } from "react-native";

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
  return (
    <Pressable
      accessibilityRole="button"
      testID={testID}
      onPress={() => onPress()}
      style={[
        sharedStyles.control,
        styles.button,
        width !== undefined && { width },
      ]}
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
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: "auto",
    marginBottom: "auto",
  },
  text: {
    color: "black",
    // width: "100%",
    flexGrow: 1,
  },
});
