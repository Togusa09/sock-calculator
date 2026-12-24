import { Text } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import { sharedStyles } from "@/theme/styles";
import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

/** Props shared by every labelled form field. */
export type FieldProps = {
  label: string;
  required?: boolean;
  error?: string;
};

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
  const theme = useTheme();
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
              <Text
                style={[styles.asterisk, { color: theme.error }]}
                aria-hidden
              >
                *
              </Text>
            )}
          </Text>
        )}
        {children}
      </View>
      {!!error && (
        <Text style={[styles.error, { color: theme.error }]} role="alert">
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
    fontWeight: "700",
  },
  error: {
    marginTop: 4,
  },
});
