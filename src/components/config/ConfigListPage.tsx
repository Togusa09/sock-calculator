import { ConfigShell } from "@/components/config/ConfigShell";
import { NavButton } from "@/components/ui/NavButton";
import { useLibraryItems } from "@/hooks/UseLibraryItems";
import type { LibraryItem, LibraryItemType } from "@/lib/library";
import { sharedStyles } from "@/theme/styles";
import type { Href } from "expo-router";
import { type ReactNode } from "react";
import { FlatList, Text, View } from "react-native";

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

  return (
    <ConfigShell title={title}>
      <NavButton href={`${basePath}/new` as Href}>Create new</NavButton>
      <View>
        {state.status === "loading" && <Text>Loading…</Text>}
        {state.status === "ready" && state.items.length === 0 && (
          <Text>{emptyMessage}</Text>
        )}
        {state.status === "ready" && state.items.length > 0 && (
          <FlatList
            data={sortByName(state.items)}
            contentContainerStyle={sharedStyles.column}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={[sharedStyles.card, sharedStyles.row]}>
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
