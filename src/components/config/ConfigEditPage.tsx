import { ConfigNotFound, ConfigShell } from "@/components/config/ConfigShell";
import { Text } from "@/components/themed-text";
import { BasicButton } from "@/components/ui/BasicButton";
import { FormError } from "@/components/ui/FormError";
import { NavButton } from "@/components/ui/NavButton";
import { TextField } from "@/components/ui/TextField";
import { useLibraryItem } from "@/hooks/UseLibraryItems";
import { isNameTaken, updateItem, type LibraryItemType } from "@/lib/library";
import { sharedStyles } from "@/theme/styles";
import type { Href } from "expo-router";
import { useEffect, useState, type ReactNode } from "react";
import { View } from "react-native";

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
          onSave={async (name, data) => {
            const updated = await updateItem(type, state.item.id, name, data);
            if (!updated) throw new Error("The item no longer exists.");
          }}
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
  /** The form reports an error when this rejects. */
  onSave: (name: string, data: T) => void | Promise<void>;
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
  const [name, setName] = useState(initialName);
  const [data, setData] = useState<T>(initialData);
  const [saved, setSaved] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [nameTaken, setNameTaken] = useState(false);

  const errors = [
    ...(name.trim() ? [] : ["Name is required."]),
    ...(name.trim() && nameTaken //isNameTaken(type, name, exceptId)
      ? ["Another item already uses that name."]
      : []),
    ...validate(data),
  ];

  useEffect(() => {
    async function checkNameTaken() {
      const taken = await isNameTaken(type, name, exceptId);
      setNameTaken(taken);
    }
    checkNameTaken();
  }, [type, name, exceptId]);

  async function handleSave() {
    setShowErrors(true);
    if (errors.length > 0) return;
    try {
      await onSave(name.trim(), data);
      setSaveFailed(false);
      setSaved(true);
    } catch {
      setSaveFailed(true);
      setSaved(false);
    }
  }

  function changeName(value: string) {
    setSaved(false);
    setName(value);
  }

  function changeData(value: T) {
    setSaved(false);
    setData(value);
  }

  return (
    <View style={sharedStyles.column}>
      <TextField label="Name" required value={name} onChange={changeName} />
      {renderFields(data, changeData)}
      {showErrors && <FormError message={errors[0]} />}
      {saveFailed && (
        <FormError message="Couldn't save. The item may have been deleted, or this device's storage may be full." />
      )}
      {saved && <Text accessibilityRole="status">Saved.</Text>}
      <View style={sharedStyles.rowWrap}>
        <BasicButton onPress={handleSave}>Save</BasicButton>
        <NavButton href={indexHref}>Back to list</NavButton>
      </View>
    </View>
  );
}
