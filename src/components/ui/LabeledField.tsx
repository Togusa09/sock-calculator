import { sharedStyles } from "@/theme/styles";
import { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

export interface LabeledFieldProps {
  label?: string;
  required?: boolean;
  error?: string;
  testID?: string;
  responsive?: boolean;
  children: ReactNode;
}

export default function LabeledField({
  label,
  required,
  error,
  testID,
  responsive = true,
  children,
}: LabeledFieldProps) {
  return (
    <View style={styles.wrapper} testID={testID}>
      <View style={responsive ? styles.container : styles.singleRowContainer}>
        {!!label && (
          <Text
            style={[
              sharedStyles.label,
              sharedStyles.formLabel,
              responsive && styles.responsiveLabel,
            ]}
            accessibilityRole="text"
            accessibilityLabel={label}
          >
            {label}
            {required && (
              <Text style={styles.asterisk} aria-hidden>
                *
              </Text>
            )}
          </Text>
        )}
        {children}
      </View>
      {!!error && (
        <Text style={styles.error} role="alert">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {},
  container: {
    ...sharedStyles.rowWrap,
    alignItems: "center",
  },
  singleRowContainer: {
    ...sharedStyles.row,
    alignItems: "center",
  },
  responsiveLabel: {
    minWidth: 0,
    maxWidth: "100%",
    flexBasis: 180,
  },
  asterisk: {
    color: "#ff4d4f",
  },
  error: {
    color: "#ff4d4f",
    marginTop: 4,
  },
});
