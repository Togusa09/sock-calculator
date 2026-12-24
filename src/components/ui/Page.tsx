import { useTheme } from "@/hooks/use-theme";
import { sharedStyles } from "@/theme/styles";
import type { ReactNode, Ref } from "react";
import { ScrollView, StyleSheet, type ScrollViewInstance } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = {
  children: ReactNode;
  scrollRef?: Ref<ScrollViewInstance>;
};

/** Scrolling, width-limited screen. Every route should render inside one. */
export function Page({ children, scrollRef }: Props) {
  const theme = useTheme();
  return (
    <SafeAreaView
      edges={["left", "right", "bottom"]}
      style={[styles.safeArea, { backgroundColor: theme.paper }]}
    >
      <ScrollView
        style={[styles.scroll, { backgroundColor: theme.paper }]}
        contentContainerStyle={[sharedStyles.container, styles.content]}
        ref={scrollRef}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
    width: "100%",
  },
  content: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    padding: 16,
  },
});
