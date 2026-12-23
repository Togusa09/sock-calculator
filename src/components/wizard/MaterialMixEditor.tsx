import { Text } from "@/components/themed-text";
import { sharedStyles } from "@/theme/styles";
import { StyleSheet, View } from "react-native";
import { BasicButton } from "../ui/BasicButton";
import { NumberControl } from "../ui/NumberControl";
import { TextControl } from "../ui/TextControl";

type Props = {
  materials: MaterialComponent[];
  onChange: (materials: MaterialComponent[]) => void;
};

export function MaterialMixEditor({ materials, onChange }: Props) {
  const total = materials.reduce((sum, item) => sum + item.percent, 0);

  function updateRow(index: number, update: Partial<MaterialComponent>) {
    onChange(
      materials.map((item, i) => (i === index ? { ...item, ...update } : item)),
    );
  }

  return (
    <View testID="material-mix-editor" style={styles.materialMixContainer}>
      <Text>Material mix</Text>

      {materials.map((item, index) => (
        <View
          key={index}
          testID={`material-row-${index}`}
          style={[styles.materialRow]}
        >
          <TextControl
            accessibilityLabel={`Material ${index + 1} name`}
            placeholder="Material name"
            value={item.material}
            onChange={(material) => updateRow(index, { material })}
          />
          <NumberControl
            accessibilityLabel={`Material ${index + 1} percentage`}
            inputType="numeric"
            placeholder="0"
            value={item.percent}
            onChange={(percent) => updateRow(index, { percent: percent || 0 })}
          />
          <Text style={styles.percent}>%</Text>
          {materials.length > 1 && (
            <BasicButton
              onPress={() => onChange(materials.filter((_, i) => i !== index))}
            >
              Remove
            </BasicButton>
          )}
        </View>
      ))}

      <View style={[sharedStyles.rowWrap]}>
        <BasicButton
          onPress={() => onChange([...materials, { material: "", percent: 0 }])}
        >
          Add material
        </BasicButton>
        <Text style={styles.total}>
          Total: {total}%{total !== 100 ? " — must add up to 100%." : ""}
        </Text>
      </View>
    </View>
  );
}

type MaterialComponent = {
  material: string;
  percent: number;
};

const styles = StyleSheet.create({
  materialMixContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    marginTop: 16,
    flexShrink: 1,
    minWidth: 0,
    padding: 4,
    marginBottom: 4,
  },
  materialRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minWidth: 0,
    flexGrow: 1,
    flexShrink: 1,

    padding: 4,
    marginBottom: 4,
  },
  percent: {
    flexBasis: 1,
    flexShrink: 0,
  },
  total: {
    flexShrink: 1,
    minWidth: 0,
  },
});
