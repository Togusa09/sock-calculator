import { NavButton } from "@/components/ui/NavButton";
import { Text } from "@/components/themed-text";
import { useThemeStyles, sharedStyles } from "@/theme/styles";
import type { Href } from "expo-router";
import { type ReactNode } from "react";
import { StyleSheet, View } from "react-native";

type ShellProps = {
  title: string;
  children: ReactNode;
};

export function ConfigShell({ title, children }: ShellProps) {
  return (
    <View style={[sharedStyles.container, styles.page]}>
      <Text style={sharedStyles.title}>{title}</Text>
      <View style={sharedStyles.rowWrap}>
        <NavButton href="/config">All configuration</NavButton>
        <NavButton href="/">Calculator</NavButton>
      </View>
      <View style={sharedStyles.column}>{children}</View>
    </View>
  );
}

type NotFoundProps = {
  entityLabel: string;
  indexHref: Href;
  indexLabel: string;
};

export function ConfigNotFound({
  entityLabel,
  indexHref,
  indexLabel,
}: NotFoundProps) {
  const themedStyles = useThemeStyles();
  return (
    <View
      style={[themedStyles.card, sharedStyles.column]}
      accessibilityRole="alert"
    >
      <Text style={sharedStyles.heading2} testID="config-heading">
        {entityLabel} not found
      </Text>
      <Text>
        We couldn&apos;t find that {entityLabel.toLowerCase()}. It may have been
        deleted, or the link may be wrong.
      </Text>
      <NavButton href={indexHref} testID="config-index-link">
        {indexLabel}
      </NavButton>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
  },
});
