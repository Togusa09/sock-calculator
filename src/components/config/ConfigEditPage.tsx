import { ConfigNotFound, ConfigShell } from "@/components/config/ConfigShell";
import { Text } from "@/components/themed-text";
import LabeledField from "@/components/ui/LabeledField";
import { NavButton } from "@/components/ui/NavButton";
import { useLibraryItem } from "@/hooks/UseLibraryItems";
import { isNameTaken, updateItem, type LibraryItemType } from "@/lib/library";
import {
  useFieldControlStyle,
  useThemeStyles,
  sharedStyles,
} from "@/theme/styles";
import type { Href } from "expo-router";
import { useEffect, useState, type ReactNode } from "react";
import { Pressable, TextInput, View } from "react-native";

type Props<T> = {
  type: LibraryItemType;
  id: string;
  entityLabel: string;
  indexHref: Href;
  indexLabel: string;
  validate: (data: T) => string[];
  renderFields: (data: T, onChange: (data: T) => void) => ReactNode;
};

export function ConfigEditPage<T>({
  type,
  id,
  entityLabel,
  indexHref,
  indexLabel,
  validate,
  renderFields,
}: Props<T>) {
  const state = useLibraryItem<T>(type, id);

  return (
    <ConfigShell title={`Edit ${entityLabel.toLowerCase()}`}>
      {state.status === "loading" && <Text>Loading…</Text>}
      {state.status === "error" && (
        <Text accessibilityRole="alert">{state.error}</Text>
      )}
      {state.status === "notFound" && (
        <ConfigNotFound
          entityLabel={entityLabel}
          indexHref={indexHref}
          indexLabel={indexLabel}
        />
      )}
      {state.status === "ready" && (
        <ConfigEditor
          type={type}
          initialName={state.item.name}
          initialData={state.item.data}
          exceptId={state.item.id}
          indexHref={indexHref}
          onSave={(name, data) => updateItem(type, state.item.id, name, data)}
          validate={validate}
          renderFields={renderFields}
        />
      )}
    </ConfigShell>
  );
}

type EditorProps<T> = Pick<
  Props<T>,
  "type" | "indexHref" | "validate" | "renderFields"
> & {
  initialName: string;
  initialData: T;
  exceptId?: string;
  onSave: (name: string, data: T) => unknown;
};

export function ConfigEditor<T>({
  type,
  initialName,
  initialData,
  exceptId,
  indexHref,
  validate,
  renderFields,
  onSave,
}: EditorProps<T>) {
  const fieldControl = useFieldControlStyle();
  const themedStyles = useThemeStyles();
  const [name, setName] = useState(initialName);
  const [data, setData] = useState<T>(initialData);
  const [saved, setSaved] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [nameTaken, setNameTaken] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  const errors = [
    ...(name.trim() ? [] : ["Name is required."]),
    ...(name.trim() && nameTaken //isNameTaken(type, name, exceptId)
      ? ["Another item already uses that name."]
      : []),
    ...validate(data),
  ];

  useEffect(() => {
    async function checkNameTaken() {
      try {
        setNameTaken(await isNameTaken(type, name, exceptId));
      } catch (error) {
        setStorageError(
          error instanceof Error
            ? error.message
            : "Saved items could not be checked.",
        );
      }
    }
    void checkNameTaken();
  }, [type, name, exceptId]);

  async function handleSave() {
    setShowErrors(true);
    if (errors.length > 0) return;
    try {
      await onSave(name.trim(), data);
      setStorageError(null);
      setSaved(true);
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? error.message
          : "Saved item could not be updated.",
      );
    }
  }

  function changeName(value: string) {
    setSaved(false);
    setStorageError(null);
    setName(value);
  }

  function changeData(value: T) {
    setSaved(false);
    setStorageError(null);
    setData(value);
  }

  return (
    <View style={sharedStyles.column}>
      <LabeledField label="Name" required responsive>
        <TextInput
          style={fieldControl}
          accessibilityLabel="Name"
          value={name}
          onChangeText={changeName}
        />
      </LabeledField>
      {renderFields(data, changeData)}
      {showErrors && errors.length > 0 && (
        <View accessibilityRole="alert">
          <Text style={themedStyles.error}>{errors[0]}</Text>
        </View>
      )}
      {storageError !== null && (
        <View accessibilityRole="alert">
          <Text style={themedStyles.error}>{storageError}</Text>
        </View>
      )}
      {saved && <Text accessibilityRole="status">Saved.</Text>}
      <View style={sharedStyles.rowWrap}>
        <Pressable
          accessibilityRole="button"
          onPress={handleSave}
          style={themedStyles.control}
        >
          <Text>Save</Text>
        </Pressable>
        <NavButton href={indexHref}>Back to list</NavButton>
      </View>
    </View>
  );
}
