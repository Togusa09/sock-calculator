import { ConfigShell } from "@/components/config/ConfigShell";
import { NavButton } from "@/components/ui/NavButton";
import { Text } from "@/components/themed-text";
import { useLibraryItems } from "@/hooks/UseLibraryItems";
import type { LibraryItem, LibraryItemType } from "@/lib/library";
import { useThemeStyles, sharedStyles } from "@/theme/styles";
import type { Href } from "expo-router";
import { type ReactNode } from "react";
import { StyleSheet, View } from "react-native";

type Props<T> = {
  type: LibraryItemType;
  title: string;
  basePath: string;
  emptyMessage: string;
  summarize: (data: T) => ReactNode;
};

export function ConfigListPage<T>({
  type,
  title,
  basePath,
  emptyMessage,
  summarize,
}: Props<T>) {
  const state = useLibraryItems<T>(type);
  const themedStyles = useThemeStyles();

  return (
    <ConfigShell title={title}>
      <NavButton href={`${basePath}/new` as Href}>Create new</NavButton>
      <View style={sharedStyles.column}>
        {state.status === "loading" && <Text>Loading…</Text>}
        {state.status === "ready" && state.items.length === 0 && (
          <Text>{emptyMessage}</Text>
        )}
        {/* The page scrolls, so this can't be a FlatList of its own. */}
        {state.status === "ready" &&
          sortByName(state.items).map((item) => (
            <View key={item.id} style={[themedStyles.card, styles.item]}>
              <View style={styles.itemDetails}>
                <Text style={[sharedStyles.heading2, sharedStyles.leftAligned]}>
                  {item.name}
                </Text>
                <Text>{summarize(item.data)}</Text>
              </View>
              <NavButton
                href={
                  `${basePath}/edit?id=${encodeURIComponent(item.id)}` as Href
                }
                testID={`edit-link-${item.id}`}
              >
                Edit
              </NavButton>
            </View>
          ))}
      </View>
    </ConfigShell>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
  },
  // Wraps long text instead of pushing the button off the screen.
  itemDetails: {
    flex: 1,
    minWidth: 0,
  },
});

function sortByName<T>(items: LibraryItem<T>[]): LibraryItem<T>[] {
  return [...items].sort((a, b) => a.name.localeCompare(b.name));
}
