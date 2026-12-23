import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { YARN_WEIGHT_OPTIONS } from "@/constants/selectOptions";
import type { YarnProfile } from "@/lib/domain";
import { sharedStyles } from "@/theme/styles";
import { View } from "react-native";
import { MaterialMixEditor } from "../wizard/MaterialMixEditor";

type Props = {
  profile: YarnProfile;
  onChange: (profile: YarnProfile) => void;
};

export function YarnProfileForm({ profile, onChange }: Props) {
  return (
    <View style={sharedStyles.column}>
      <TextField
        label="Manufacturer"
        required
        value={profile.manufacturer}
        onChange={(manufacturer) => onChange({ ...profile, manufacturer })}
      />
      <SelectField
        label="Weight"
        required
        options={YARN_WEIGHT_OPTIONS}
        value={profile.weight}
        onChange={(weight) => onChange({ ...profile, weight })}
      />
      <MaterialMixEditor
        materials={profile.materials}
        onChange={(materials) => onChange({ ...profile, materials })}
      />
    </View>
  );
}
