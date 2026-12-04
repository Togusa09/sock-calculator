import {
  listItems,
  type LibraryItem,
  type LibraryItemType,
} from "@/lib/library";
import { useCallback, useEffect, useState } from "react";

export type LibraryItemsState<T> =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "ready"; items: LibraryItem<T>[] };

export type LibraryItemState<T> =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "notFound" }
  | { status: "ready"; item: LibraryItem<T> };

/** Reads localStorage after mount, so server and first client render agree. */
export function useLibraryItems<T>(
  type: LibraryItemType,
): LibraryItemsState<T> & { reload: () => void } {
  const [state, setState] = useState<LibraryItemsState<T>>({
    status: "loading",
  });
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => {
    setState({ status: "loading" });
    setVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      listItems<T>(type)
        .then((items) => setState({ status: "ready", items }))
        .catch((error: unknown) =>
          setState({
            status: "error",
            error:
              error instanceof Error
                ? error.message
                : "Saved items could not be loaded.",
          }),
        );
    }, 0);
    return () => window.clearTimeout(id);
  }, [type, version]);

  return { ...state, reload };
}

export function useLibraryItem<T>(
  type: LibraryItemType,
  id: string,
): LibraryItemState<T> {
  const state = useLibraryItems<T>(type);
  if (state.status === "loading") return { status: "loading" };
  if (state.status === "error")
    return { status: "error", error: state.error };
  const item = state.items.find((candidate) => candidate.id === id);
  return item ? { status: "ready", item } : { status: "notFound" };
}
