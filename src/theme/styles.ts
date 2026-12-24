import { useTheme } from "@/hooks/use-theme";
import { StyleSheet } from "react-native";

const gap = 8;

// Shared by inputs, selects and buttons so they line up when placed in a row.
const controlBase = {
  minHeight: 44,
  paddingVertical: 8,
  paddingHorizontal: 12,
  borderWidth: 1,
  borderRadius: 8,
} as const;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    width: "100%",
    gap,
    paddingTop: gap,
    paddingBottom: gap,
  },
  rowWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
    gap,
    paddingTop: gap,
    paddingBottom: gap,
  },
  column: {
    flexDirection: "column",
    width: "100%",
    gap,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
  },
  leftAligned: {
    justifyContent: "flex-start",
    alignItems: "flex-start",
    textAlign: "left",
  },
  rightAligned: {
    justifyContent: "flex-end",
    alignItems: "flex-end",
    textAlign: "right",
  },
  container: {
    // flex: 1,
    padding: gap,
    marginBottom: gap,
  },
  bordered: {
    borderWidth: 1,
    borderRadius: 4,
  },
  card: {
    borderWidth: 1,
    borderRadius: 4,
    padding: 12,
    gap,
  },
  control: {
    ...controlBase,
    justifyContent: "center",
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
    fontWeight: "500",
  },
  formLabel: {
    minWidth: 180,
  },
  formControl: {
    flexBasis: 220,
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
    maxWidth: "100%",
  },
  error: {
    fontWeight: "500",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  heading1: {
    fontSize: 20,
    marginBottom: 16,
    textAlign: "center",
  },
  heading2: {
    fontSize: 18,
    marginBottom: 14,
    textAlign: "center",
  },
});

export { styles as sharedStyles };

export function useThemeStyles() {
  const theme = useTheme();
  return {
    ...styles,
    bordered: [styles.bordered, { borderColor: theme.border }],
    card: [
      styles.card,
      { borderColor: theme.border, backgroundColor: theme.panel },
    ],
    control: [
      styles.control,
      { borderColor: theme.border, backgroundColor: theme.panel },
    ],
    error: [styles.error, { color: theme.error }],
  };
}

export function useFieldControlStyle(hasError?: boolean) {
  const theme = useTheme();
  return [
    {
      ...controlBase,
      borderColor: hasError ? theme.error : theme.border,
      fontSize: 16,
      backgroundColor: hasError ? theme.errorBackground : theme.inputBackground,
      color: theme.textPrimary,
    },
    styles.formControl,
  ];
}
