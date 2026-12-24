import { CompactDetails } from "@/components/compact/CompactDetails";
import type { DetailRow } from "@/lib/compactDetails";
import { SelectField } from "@/components/ui/SelectField";
import { View } from "react-native";

type Option = { id: string; label: string };

type Props = {
  label: string;
  options: Option[];
  value: string;
  onChange: (id: string) => void;
  details?: DetailRow[];
};

export function CompactSelect({
  label,
  options,
  value,
  onChange,
  details,
}: Props) {
  const isEmpty = options.length === 0;

  return (
    <View>
      <SelectField
        label={label}
        disabled={isEmpty}
        value={value}
        onChange={onChange}
        options={[
          { label: isEmpty ? "None saved" : "Select…", value: "" },
          ...options.map((o) => ({ label: o.label, value: o.id })),
        ]}
      />
      {details && <CompactDetails rows={details} />}
    </View>
  );
}
