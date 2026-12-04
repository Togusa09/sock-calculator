import {
  SavedItemsControl,
  type LoadedItemInfo,
} from "@/components/SavedItemsControl";
import LabeledField from "@/components/ui/LabeledField";
import {
  DEFAULT_CUFF_LENGTH_CM,
  DEFAULT_LEG_LENGTH_CM,
  DEFAULT_RECORD,
  withConstructionLengthDefaults,
  type CuffStyle,
  type ConstructionOptions,
  type DisplayUnit,
  type HeelStyle,
  type Ribbing,
  type ToeStyle,
} from "@/lib/domain";
import { Text } from "@/components/themed-text";
import { NumberField } from "@/components/NumberField";
import {
  useFieldControlStyle,
  useThemeStyles,
  sharedStyles,
} from "@/theme/styles";
import { Picker } from "@react-native-picker/picker";
import { useState } from "react";
import { Pressable, Switch, TextInput, View } from "react-native";
import { Panel } from "../Panel/Panel";
import { PanelHeading } from "../Panel/PanelHeading";

type Props = {
  construction: ConstructionOptions;
  unit: DisplayUnit;
  tensionNegativeEase: number;
  onChange: (update: Partial<ConstructionOptions>) => void;
};

export function Construction({
  construction,
  unit,
  tensionNegativeEase,
  onChange,
}: Props) {
  const [loadedItem, setLoadedItem] = useState<LoadedItemInfo | null>(null);
  const fieldControl = useFieldControlStyle();
  const themedStyles = useThemeStyles();

  return (
    <Panel>
      <PanelHeading
        step={4}
        heading="Construction"
        prompt="Choose the shape you plan to knit."
        loadedItem={loadedItem}
      >
        <SavedItemsControl
          type="construction"
          data={construction}
          defaultData={DEFAULT_RECORD.construction}
          onLoad={(loaded) => onChange(withConstructionLengthDefaults(loaded))}
          onLoadedItemChange={setLoadedItem}
        />
      </PanelHeading>
      <LabeledField label="Cuff style" required responsive>
        <Picker
          style={fieldControl}
          selectedValue={construction.cuffStyle}
          testID="construction-cuff-style"
          onValueChange={(cuffStyle) => {
            const nextStyle = cuffStyle as CuffStyle;
            const cuffLengthCm =
              construction.cuffLengthCm ===
              DEFAULT_CUFF_LENGTH_CM[construction.cuffStyle]
                ? DEFAULT_CUFF_LENGTH_CM[nextStyle]
                : construction.cuffLengthCm;
            onChange({ cuffStyle: nextStyle, cuffLengthCm });
          }}
        >
          <Picker.Item label="Ribbed cuff" value="ribbed" />
          <Picker.Item label="Folded cuff" value="folded" />
        </Picker>
      </LabeledField>

      <View style={sharedStyles.rowWrap}>
        <NumberField
          label="Cuff length"
          value={construction.cuffLengthCm}
          unit={unit}
          required
          onChange={(cuffLengthCm) =>
            onChange({ cuffLengthCm: cuffLengthCm ?? 0 })
          }
        />
        {construction.cuffLengthCm !==
          DEFAULT_CUFF_LENGTH_CM[construction.cuffStyle] && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reset cuff length to default"
            testID="reset-cuff-length"
            onPress={() =>
              onChange({
                cuffLengthCm: DEFAULT_CUFF_LENGTH_CM[construction.cuffStyle],
              })
            }
            style={themedStyles.control}
          >
            <Text>Reset</Text>
          </Pressable>
        )}
      </View>

      <View style={sharedStyles.rowWrap}>
        <NumberField
          label="Leg length"
          value={construction.legLengthCm}
          unit={unit}
          required
          onChange={(legLengthCm) =>
            onChange({ legLengthCm: legLengthCm ?? 0 })
          }
        />
        {construction.legLengthCm !== DEFAULT_LEG_LENGTH_CM && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reset leg length to default"
            testID="reset-leg-length"
            onPress={() => onChange({ legLengthCm: DEFAULT_LEG_LENGTH_CM })}
            style={themedStyles.control}
          >
            <Text>Reset</Text>
          </Pressable>
        )}
      </View>

      {construction.cuffStyle === "ribbed" && (
        <View testID="construction-ribbing-field">
          <LabeledField
            label="Ribbing repeat"
            required
            responsive
            testID="construction-ribbing-repeat-field"
          >
            <Picker
              selectedValue={construction.ribbing}
              style={fieldControl}
              onValueChange={(ribbing) =>
                onChange({ ribbing: ribbing as Ribbing })
              }
            >
              <Picker.Item label="1x1" value="1x1" />
              <Picker.Item label="1x2" value="1x2" />
              <Picker.Item label="2x2" value="2x2" />
              <Picker.Item label="3x3" value="3x3" />
            </Picker>
          </LabeledField>
        </View>
      )}

      <LabeledField
        label="Heel style"
        required
        responsive
        testID="construction-heel-style-field"
      >
        <Picker
          style={fieldControl}
          selectedValue={construction.heelStyle}
          onValueChange={(heelStyle) =>
            onChange({ heelStyle: heelStyle as HeelStyle })
          }
        >
          <Picker.Item label="Gussetted" value="gussetted" />
          <Picker.Item label="Afterthought" value="afterthought" />
          <Picker.Item label="Short-row" value="short-row" />
        </Picker>
      </LabeledField>

      <LabeledField
        label="Toe style"
        required
        responsive
        testID="construction-toe-style-field"
      >
        <Picker
          style={fieldControl}
          selectedValue={construction.toeStyle}
          onValueChange={(toeStyle) =>
            onChange({ toeStyle: toeStyle as ToeStyle })
          }
        >
          <Picker.Item label="Round" value="round" />
          <Picker.Item label="Star" value="star" />
        </Picker>
      </LabeledField>

      <View style={sharedStyles.rowWrap}>
        <Switch
          accessibilityLabel="Override project ease"
          value={construction.negativeEasePercent !== undefined}
          onValueChange={(checked) =>
            onChange({
              negativeEasePercent: checked ? tensionNegativeEase : undefined,
            })
          }
        />
        <Text>Override project ease</Text>
      </View>

      {construction.negativeEasePercent !== undefined && (
        <View>
          <LabeledField label="Project negative ease (%)" responsive>
            <TextInput
              style={fieldControl}
              keyboardType="numeric"
              value={String(construction.negativeEasePercent)}
              onChangeText={(text) =>
                onChange({ negativeEasePercent: Number(text) })
              }
            />
          </LabeledField>
        </View>
      )}
    </Panel>
  );
}
