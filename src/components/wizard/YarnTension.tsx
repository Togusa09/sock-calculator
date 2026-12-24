import {
  DEFAULT_RECORD,
  toGauge,
  type SavedTension,
  type YarnProfile,
  type YarnTension as YarnTensionType,
} from "@/lib/domain";
import { describeYarnProfile, findTension, saveTension } from "@/lib/library";
import { Text } from "@/components/themed-text";
import { STORAGE_ERROR } from "@/constants/messages";
import { sharedStyles } from "@/theme/styles";
import { isSameData } from "@/lib/isSameData";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Panel } from "../Panel/Panel";
import { PanelHeading } from "../Panel/PanelHeading";
import { LoadedItemInfo, SavedItemsControl } from "../SavedItemsControl";
import { BasicButton } from "../ui/BasicButton";
import { FormError } from "../ui/FormError";
import { NumberField } from "../ui/NumberField";

type Props = {
  tension: YarnTensionType;
  yarnProfile: YarnProfile;
  yarnProfileId?: string;
  onChange: (update: Partial<YarnTensionType>) => void;
};

/** Tensions saved before a yarn was chosen have no profile. */
type LibraryTension = YarnTensionType & Partial<SavedTension>;

function describeMatch(
  match: SavedTension | undefined,
  tension: YarnTensionType,
): string {
  if (!match)
    return "No saved tension for this yarn and needle size yet; enter a gauge and save it.";
  return isSameData(toGauge(match), toGauge(tension))
    ? "This matches the saved tension for this yarn and needle size."
    : "This differs from the saved tension for this yarn and needle size.";
}

export function YarnTension({
  tension,
  yarnProfile,
  yarnProfileId,
  onChange,
}: Props) {
  const [saveFailed, setSaveFailed] = useState(false);
  const [match, setMatch] = useState<SavedTension | undefined>();
  // Bumped when saved tensions change, to look the match up again.
  const [libraryVersion, setLibraryVersion] = useState(0);
  const libraryChanged = () => setLibraryVersion((version) => version + 1);

  const [loadedItem, setLoadedItem] = useState<LoadedItemInfo | null>(null);

  // While the needle size is being typed, keep looking up the size it had
  // before, so "2" on the way to "2.5" doesn't load the 2 mm gauge.
  const [sizeBeforeEdit, setSizeBeforeEdit] = useState<number | null>(null);
  const lookupSizeMm = sizeBeforeEdit ?? tension.needleSizeMm;

  // Only describes the match. Loading it here would replace the gauge of a
  // project that has just been opened.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const found = yarnProfileId
        ? await findTension(yarnProfileId, lookupSizeMm)
        : undefined;
      if (!cancelled) setMatch(found?.data);
    })();
    return () => {
      cancelled = true;
    };
  }, [yarnProfileId, lookupSizeMm, libraryVersion]);

  async function handleNeedleBlur() {
    setSizeBeforeEdit(null);
    if (!yarnProfileId || sizeBeforeEdit === tension.needleSizeMm) return;
    const found = await findTension(yarnProfileId, tension.needleSizeMm);
    if (found) onChange(toGauge(found.data));
  }

  async function handleSave() {
    if (!yarnProfileId) return;
    try {
      await saveTension(
        yarnProfileId,
        toGauge(tension),
        `${yarnProfile.manufacturer} ${yarnProfile.weight} @ ${tension.needleSizeMm} mm`,
      );
      setSaveFailed(false);
      libraryChanged();
    } catch {
      setSaveFailed(true);
    }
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
          <SavedItemsControl<LibraryTension>
            type="tension"
            data={{
              ...toGauge(tension),
              // The compact page only offers tensions linked to a yarn.
              ...(yarnProfileId !== undefined && { yarnProfileId }),
            }}
            defaultData={DEFAULT_RECORD.tension}
            onLoad={(loaded) => onChange(toGauge(loaded))}
            onSaved={libraryChanged}
            onDeleted={libraryChanged}
            onLoadedItemChange={setLoadedItem}
          />
        </PanelHeading>
      </View>
      {yarnProfileId && (
        <View>
          <Text>{describeMatch(match, tension)}</Text>
          <View style={sharedStyles.rowWrap}>
            <BasicButton onPress={handleSave}>
              Save for this yarn and needle
            </BasicButton>
          </View>
        </View>
      )}
      {saveFailed && <FormError message={STORAGE_ERROR} />}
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
        onBlur={handleNeedleBlur}
        onChange={(value) => onChange({ needleSizeMm: value ?? 0 })}
      />
      <Text>
        A swatch under 10 cm can be less accurate. The gauge above is stored in
        metric regardless of display unit.
      </Text>
    </Panel>
  );
}
