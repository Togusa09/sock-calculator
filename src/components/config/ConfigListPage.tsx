import { ConfigShell } from "@/components/config/ConfigShell";
import { NavButton } from "@/components/ui/NavButton";
import { Text } from "@/components/themed-text";
import { useLibraryItems } from "@/hooks/UseLibraryItems";
import type { LibraryItem, LibraryItemType } from "@/lib/library";
import { useThemeStyles, sharedStyles } from "@/theme/styles";
import type { Href } from "expo-router";
import { type ReactNode } from "react";
import { FlatList, View } from "react-native";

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
      <View>
        {state.status === "loading" && <Text>Loading…</Text>}
        {state.status === "error" && (
          <Text accessibilityRole="alert">{state.error}</Text>
        )}
        {state.status === "ready" && state.items.length === 0 && (
          <Text>{emptyMessage}</Text>
        )}
        {state.status === "ready" && state.items.length > 0 && (
          <FlatList
            data={sortByName(state.items)}
            contentContainerStyle={sharedStyles.column}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={[themedStyles.card, sharedStyles.row]}>
                <View style={sharedStyles.column}>
                  <Text
                    style={[sharedStyles.heading2, sharedStyles.leftAligned]}
                  >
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
            )}
          />
        )}
      </View>
    </ConfigShell>
  );
}

function sortByName<T>(items: LibraryItem<T>[]): LibraryItem<T>[] {
  return [...items].sort((a, b) => a.name.localeCompare(b.name));
}
