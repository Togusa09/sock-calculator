import {
  SavedItemsControl,
  type LoadedItemInfo,
} from "@/components/SavedItemsControl";
import { YarnProfileForm } from "@/components/config/YarnProfileForm";
import { FormError } from "@/components/ui/FormError";
import {
  DEFAULT_YARN_PROFILE,
  type YarnProfile as YarnProfileData,
} from "@/lib/domain";
import { deleteYarnProfile, LibraryItem } from "@/lib/library";
import { validateYarnProfile } from "@/lib/validation";
import { useState } from "react";
import { Panel } from "../Panel/Panel";
import { PanelHeading } from "../Panel/PanelHeading";

type Props = {
  profile: YarnProfileData;
  profileId?: string;
  onChange: (update: Partial<YarnProfileData>) => void;
  onSelect: (profile: YarnProfileData, profileId?: string) => void;
};

export function YarnProfile({ profile, profileId, onChange, onSelect }: Props) {
  const [loadedItem, setLoadedItem] = useState<LoadedItemInfo | null>(null);
  const errors = validateYarnProfile(profile);

  async function handleDelete(id: string) {
    await deleteYarnProfile(id);
    if (id === profileId) onSelect(DEFAULT_YARN_PROFILE, undefined);
  }

  return (
    <Panel>
      <PanelHeading
        step={2}
        heading={"Yarn profile"}
        prompt={"Save a profile to link tensions to this yarn."}
        loadedItem={loadedItem}
      >
        <SavedItemsControl
          type="yarnProfile"
          data={profile}
          defaultData={DEFAULT_YARN_PROFILE}
          onLoad={(data, item?: LibraryItem<YarnProfileData>) =>
            onSelect(data, item?.id)
          }
          onSaved={(item) => onSelect(item.data, item.id)}
          onDelete={handleDelete}
          onLoadedItemChange={setLoadedItem}
        />
      </PanelHeading>
      <YarnProfileForm profile={profile} onChange={onChange} />
      <FormError message={errors[0]} />
    </Panel>
  );
}
