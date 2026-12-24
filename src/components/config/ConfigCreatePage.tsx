import { ConfigEditor } from "@/components/config/ConfigEditPage";
import { ConfigShell } from "@/components/config/ConfigShell";
import { saveItem, type LibraryItemType } from "@/lib/library";
import { Href, useRouter } from "expo-router";
import { type ReactNode } from "react";

type Props<T> = {
  type: LibraryItemType;
  entityLabel: string;
  indexHref: Href;
  defaultData: T;
  validate: (data: T) => string[];
  renderFields: (data: T, onChange: (data: T) => void) => ReactNode;
};

export function ConfigCreatePage<T>({
  type,
  entityLabel,
  indexHref,
  defaultData,
  validate,
  renderFields,
}: Props<T>) {
  const router = useRouter();

  return (
    <ConfigShell title={`New ${entityLabel.toLowerCase()}`}>
      <ConfigEditor<T>
        type={type}
        initialName=""
        initialData={defaultData}
        indexHref={indexHref}
        validate={validate}
        renderFields={renderFields}
        onSave={async (name, data) => {
          await saveItem(type, data, name);
          router.push(indexHref);
        }}
      />
    </ConfigShell>
  );
}
