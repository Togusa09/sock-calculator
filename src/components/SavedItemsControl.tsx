import { Text } from "@/components/themed-text";
import { STORAGE_ERROR } from "@/constants/messages";
import { useTheme } from "@/hooks/use-theme";
import { isSameData } from "@/lib/isSameData";
import {
  deleteItem,
  listItems,
  nextAvailableName,
  saveItem,
  type LibraryItem,
  type LibraryItemType,
} from "@/lib/library";
import { camelToDescription } from "@/lib/stringFormatting";
import { sharedStyles } from "@/theme/styles";
import { useEffect, useRef, useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, View } from "react-native";
import { BasicButton } from "./ui/BasicButton";
import { FormError } from "./ui/FormError";
import { TextControl } from "./ui/TextControl";

export type LoadedItemInfo = {
  id?: string;
  name: string;
  dirty: boolean;
};

type Props<T> = {
  type: LibraryItemType;
  data: T;
  defaultData: T;
  /**
   * Receives a saved item, or `defaultData` when starting new. It must replace
   * the current data, not merge into it. Return false if the item can't be used.
   */
  onLoad: (data: T, item?: LibraryItem<T>) => boolean | void;
  onSaved?: (item: LibraryItem<T>) => void;
  /** Deletes the item in place of the default, which removes only the item. */
  onDelete?: (id: string) => Promise<void>;
  onDeleted?: () => void;
  onLoadedItemChange?: (info: LoadedItemInfo | null) => void;
};

type SavedItemRecordProps<T> = {
  item: LibraryItem<T>;
  onLoad: (item: LibraryItem<T>) => void;
  onDelete: (item: LibraryItem<T>) => void;
};

/** An action in the dialog that destroys saved data, waiting for a yes. */
type Confirmation = {
  message: string;
  confirmLabel: string;
  action: () => Promise<void>;
};

function SavedItemRecord<T>({
  item,
  onLoad,
  onDelete,
}: SavedItemRecordProps<T>) {
  return (
    <View style={styles.savedItemsRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Load ${item.name}`}
        style={styles.savedItemName}
        onPress={() => onLoad(item)}
      >
        <Text>{item.name}</Text>
      </Pressable>
      <BasicButton
        accessibilityLabel={`Delete ${item.name}`}
        onPress={() => onDelete(item)}
      >
        Delete
      </BasicButton>
    </View>
  );
}

export function SavedItemsControl<T>({
  type,
  data,
  defaultData,
  onLoad,
  onSaved,
  onDelete,
  onDeleted,
  onLoadedItemChange,
}: Props<T>) {
  const theme = useTheme();
  const [items, setItems] = useState<LibraryItem<T>[]>([]);
  const [nameDraft, setNameDraft] = useState("");
  const [open, setOpen] = useState(false);
  const [loadedItem, setLoadedItem] = useState<LibraryItem<T> | null>(null);
  const [confirmingNew, setConfirmingNew] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [storageFailed, setStorageFailed] = useState(false);

  const isDirty = loadedItem !== null && !isSameData(data, loadedItem.data);

  const onLoadedItemChangeRef = useRef(onLoadedItemChange);
  useEffect(() => {
    onLoadedItemChangeRef.current = onLoadedItemChange;
  });
  useEffect(() => {
    onLoadedItemChangeRef.current?.(
      loadedItem
        ? { id: loadedItem.id, name: loadedItem.name, dirty: isDirty }
        : null,
    );
  }, [loadedItem, isDirty]);

  async function refresh() {
    setItems(await listItems<T>(type));
  }

  /** Runs a change to storage. Returns false, and says so, if it fails. */
  async function attempt(change: () => Promise<void>): Promise<boolean> {
    try {
      await change();
      setStorageFailed(false);
      return true;
    } catch {
      setStorageFailed(true);
      return false;
    }
  }

  async function save(name: string) {
    await attempt(async () => {
      const saved = await saveItem(type, data, name);
      await refresh();
      setNameDraft("");
      setLoadedItem(saved);
      onSaved?.(saved);
    });
  }

  async function handleSave() {
    const saved = await listItems<T>(type);
    const name =
      nameDraft.trim() ||
      loadedItem?.name ||
      nextAvailableName(
        type,
        saved.map((item) => item.name),
      );
    const existing = saved.find((item) => item.name === name);
    if (existing && existing.id !== loadedItem?.id) {
      setConfirmation({
        message: `"${name}" already exists. Replace it?`,
        confirmLabel: "Replace",
        action: () => save(name),
      });
      return;
    }
    await save(name);
  }

  function openDialog() {
    setConfirmation(null);
    setStorageFailed(false);
    refresh();
    setOpen(true);
  }

  function handleLoad(item: LibraryItem<T>) {
    setOpen(false);
    if (onLoad(item.data, item) === false) return;
    setLoadedItem(item);
    setNameDraft(item.name);
  }

  function handleDelete(item: LibraryItem<T>) {
    setConfirmation({
      message: `Delete "${item.name}"? This can't be undone.`,
      confirmLabel: "Delete",
      action: async () => {
        await attempt(async () => {
          await (onDelete ? onDelete(item.id) : deleteItem(type, item.id));
          if (loadedItem?.id === item.id) {
            setLoadedItem(null);
            setNameDraft("");
          }
          await refresh();
          onDeleted?.();
        });
      },
    });
  }

  function handleNew() {
    if (loadedItem && isDirty) {
      setStorageFailed(false);
      setConfirmingNew(true);
      return;
    }
    startNew();
  }

  function startNew() {
    onLoad(defaultData);
    setLoadedItem(null);
    setNameDraft("");
    setOpen(false);
  }

  return (
    <View>
      {/* Saved Items Control Heading */}
      <View style={[sharedStyles.rowWrap, styles.buttonRow]}>
        <BasicButton
          onPress={handleNew}
        >{`New ${camelToDescription(type)}`}</BasicButton>
        <BasicButton
          testID="manage-existing-button"
          onPress={openDialog}
        >{`Manage Existing ${camelToDescription(type)}`}</BasicButton>
      </View>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.centeredView}>
          <View
            accessibilityRole="dialog"
            accessibilityLabel="Manage Existing dialog"
            accessibilityViewIsModal
            style={[
              styles.modalView,
              sharedStyles.container,
              { backgroundColor: theme.panel, borderColor: theme.border },
            ]}
          >
            {/* Borrowing the saved items row style for moment, will likely need to change */}
            <View style={styles.savedItemsRow}>
              <Text
                style={sharedStyles.heading1}
              >{`Manage ${camelToDescription(type)}`}</Text>
              <BasicButton
                textAlignment={"center"}
                onPress={() => setOpen(false)}
              >
                Close
              </BasicButton>
            </View>
            {storageFailed && <FormError message={STORAGE_ERROR} />}
            {confirmation ? (
              <View accessibilityRole="alert" style={sharedStyles.column}>
                <Text>{confirmation.message}</Text>
                <View style={sharedStyles.rowWrap}>
                  <BasicButton onPress={() => setConfirmation(null)}>
                    Cancel
                  </BasicButton>
                  <BasicButton
                    onPress={() => {
                      setConfirmation(null);
                      confirmation.action();
                    }}
                  >
                    {confirmation.confirmLabel}
                  </BasicButton>
                </View>
              </View>
            ) : (
              <View style={sharedStyles.rowWrap}>
                <TextControl
                  placeholder="Name to save as…"
                  value={nameDraft}
                  onChange={setNameDraft}
                  accessibilityLabel="Name to save as"
                />
                <BasicButton onPress={handleSave}>Save</BasicButton>
              </View>
            )}
            <View
              style={[
                sharedStyles.column,
                sharedStyles.centered,
                styles.savedItems,
              ]}
            >
              <Text style={sharedStyles.heading2}>Saved Items</Text>
              {items.length === 0 ? (
                <Text>Nothing saved yet.</Text>
              ) : (
                <FlatList
                  style={styles.savedItemList}
                  data={items}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <SavedItemRecord
                      item={item}
                      onLoad={handleLoad}
                      onDelete={handleDelete}
                    />
                  )}
                />
              )}
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={confirmingNew}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmingNew(false)}
      >
        <View style={styles.centeredView}>
          <View
            style={[
              styles.modalView,
              sharedStyles.container,
              { backgroundColor: theme.panel, borderColor: theme.border },
            ]}
          >
            <Text>Save before starting new?</Text>
            <Text>{`"${loadedItem?.name}" has unsaved changes.`}</Text>
            {storageFailed && <FormError message={STORAGE_ERROR} />}
            <View style={sharedStyles.rowWrap}>
              <BasicButton onPress={() => setConfirmingNew(false)}>
                Cancel
              </BasicButton>
              <BasicButton
                onPress={() => {
                  setConfirmingNew(false);
                  startNew();
                }}
              >
                Discard
              </BasicButton>
              <BasicButton
                onPress={async () => {
                  const isSaved = await attempt(async () => {
                    if (loadedItem)
                      onSaved?.(await saveItem(type, data, loadedItem.name));
                  });
                  if (!isSaved) return;
                  setConfirmingNew(false);
                  startNew();
                }}
              >
                Save
              </BasicButton>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  buttonRow: {
    alignItems: "flex-start",
  },
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalView: {
    width: "100%",
    maxWidth: 560,
    // Keep the dialog on the screen; the list inside shrinks and scrolls.
    maxHeight: "100%",
    // backgroundColor: "white",
    // borderRadius: 20,
    borderRadius: 4,
    borderWidth: 1,
    padding: 35,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  savedItems: {
    flexShrink: 1,
    minHeight: 0,
  },
  savedItemList: {
    width: "100%",
    flexGrow: 0,
    flexShrink: 1,
  },
  savedItemName: {
    flexShrink: 1,
    minHeight: 44,
    justifyContent: "center",
  },
  savedItemsRow: {
    ...sharedStyles.rowWrap,
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    width: "100%",
  },
});
