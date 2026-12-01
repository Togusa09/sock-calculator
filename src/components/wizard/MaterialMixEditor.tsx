import { Text } from "@/components/themed-text";
import { useFieldControlStyle, sharedStyles } from "@/theme/styles";
import { StyleSheet, TextInput, View } from "react-native";
import { BasicButton } from "../ui/BasicButton";

type Props = {
  materials: MaterialComponent[];
  onChange: (materials: MaterialComponent[]) => void;
};

export function MaterialMixEditor({ materials, onChange }: Props) {
  const fieldControl = useFieldControlStyle();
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
          <TextInput
            style={[styles.textField, fieldControl]}
            placeholder="Material name"
            value={item.material}
            onChangeText={(text) => updateRow(index, { material: text })}
          />
          <TextInput
            style={[styles.textField, fieldControl]}
            keyboardType="number-pad"
            placeholder="0"
            value={String(item.percent)}
            onChangeText={(text) =>
              updateRow(index, { percent: Number(text) || 0 })
            }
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
  textField: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 8,
    height: 40,
    flexGrow: 1,
    flexShrink: 1,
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
