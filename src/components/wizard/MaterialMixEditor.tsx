import { StyleSheet, Text, TextInput, View } from "react-native";
import { BasicButton } from "../ui/BasicButton";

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
          <TextInput
            style={[styles.textField]}
            placeholder="Material name"
            value={item.material}
            onChangeText={(text) => updateRow(index, { material: text })}
          />
          <TextInput
            style={[styles.textField]}
            keyboardType="number-pad"
            placeholder="0"
            value={String(item.percent)}
            onChangeText={(text) =>
              updateRow(index, { percent: Number(text) || 0 })
            }
          />
          <Text style={[{ flexBasis: 1 }]}>%</Text>
          {materials.length > 1 && (
            <BasicButton
              onPress={() => onChange(materials.filter((_, i) => i !== index))}
            >
              Remove
            </BasicButton>
          )}
        </View>
      ))}

      <View style={styles.actionRow}>
        <BasicButton
          onPress={() => onChange([...materials, { material: "", percent: 0 }])}
        >
          Add material
        </BasicButton>
        <Text>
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

let styles = StyleSheet.create({
  materialMixContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    marginTop: 16,

    flexShrink: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 4,
    marginBottom: 4,
    //maxWidth: 300,
  },
  materialRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minWidth: 0,
    flexGrow: 1,
    flexShrink: 1,

    borderWidth: 1,
    borderColor: "#ccc",
    padding: 4,
    marginBottom: 4,
  },
  textField: {
    flex: 1, // Distributes available width equally
    minWidth: 0, // Prevents long text or placeholders from pushing the input wider than its share
    borderWidth: 1,
    borderColor: "#ccc",
    paddingHorizontal: 8,
    height: 40,
    flexGrow: 1, // Allows the input to grow and fill available space
    flexShrink: 1, // Allows the input to shrink if necessary
    // maxWidth: 150,
  },
  actionRow: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
    flexWrap: "wrap",
    maxWidth: 300,
  },
});
