import {
  DEFAULT_RECORD,
  type SavedTension,
  type YarnProfile,
  type YarnTension as YarnTensionType,
} from "@/lib/domain";
import { describeYarnProfile, findTension, saveTension } from "@/lib/library";
import { Text } from "@/components/themed-text";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Panel } from "../Panel/Panel";
import { PanelHeading } from "../Panel/PanelHeading";
import { LoadedItemInfo, SavedItemsControl } from "../SavedItemsControl";
import { NumberField } from "../ui/NumberField";

type Props = {
  tension: YarnTensionType;
  yarnProfile: YarnProfile;
  yarnProfileId?: string;
  onChange: (update: Partial<YarnTensionType>) => void;
};

function toGauge(saved: SavedTension): YarnTensionType {
  const { yarnProfileId: _ignored, ...gauge } = saved;
  void _ignored;
  return gauge;
}

export function YarnTension({
  tension,
  yarnProfile,
  yarnProfileId,
  onChange,
}: Props) {
  const [status, setStatus] = useState("");
  const [lookupFound, setLookupFound] = useState(false);

  const [loadedItem, setLoadedItem] = useState<LoadedItemInfo | null>(null);

  // While the needle size is being typed, keep looking up the size it had
  // before, so "2" on the way to "2.5" doesn't load the 2 mm gauge.
  const [sizeBeforeEdit, setSizeBeforeEdit] = useState<number | null>(null);
  const lookupSizeMm = sizeBeforeEdit ?? tension.needleSizeMm;

  useEffect(() => {
    (async () => {
      const found = yarnProfileId
        ? await findTension(yarnProfileId, lookupSizeMm)
        : undefined;
      if (found) onChange(toGauge(found.data));
    })();
  }, [yarnProfileId, lookupSizeMm, onChange]);

  function handleSave() {
    if (!yarnProfileId) return;
    saveTension(
      yarnProfileId,
      tension,
      `${yarnProfile.manufacturer} ${yarnProfile.weight} @ ${tension.needleSizeMm} mm`,
    );
    setLookupFound(true);
    setStatus("Tension saved.");
  }

  return (
    <Panel>
      <View>
        <PanelHeading
          step={3}
          heading={"Yarn Tension"}
          prompt={
            yarnProfileId
              ? `${describeYarnProfile(yarnProfile)} — gauge and ease shape the fit.`
              : "Save a yarn profile to look up and store tensions."
          }
          loadedItem={loadedItem}
        >
          <SavedItemsControl
            type="tension"
            data={tension}
            defaultData={DEFAULT_RECORD.tension}
            onLoad={onChange}
            onLoadedItemChange={setLoadedItem}
          />
        </PanelHeading>
      </View>
      {yarnProfileId && (
        <Text>
          {status ||
            (lookupFound
              ? "Loaded saved tension for this yarn and needle size."
              : "No saved tension for this yarn and needle size yet; enter a gauge and save it.")}
        </Text>
      )}
      <NumberField
        label="Stitches per 10 cm"
        required
        value={tension.stitchesPer10Cm}
        onChange={(value) => onChange({ stitchesPer10Cm: value ?? 0 })}
      />
      <NumberField
        label="Rows per 10 cm"
        required
        value={tension.rowsPer10Cm}
        onChange={(value) => onChange({ rowsPer10Cm: value ?? 0 })}
      />
      <NumberField
        label="Needle size (mm)"
        required
        testID="needle-size-field"
        value={tension.needleSizeMm}
        onFocus={() => setSizeBeforeEdit(tension.needleSizeMm)}
        onBlur={() => setSizeBeforeEdit(null)}
        onChange={(value) => onChange({ needleSizeMm: value ?? 0 })}
      />
      <Text>
        A swatch under 10 cm can be less accurate. The gauge above is stored in
        metric regardless of display unit.
      </Text>
    </Panel>
  );
}
