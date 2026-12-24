import { FeatureToggle } from "@/components/FeatureToggle";
import { ImportExportData } from "@/components/ImportExportData";
import { sharedStyles } from "@/theme/styles";
import { ResultsPanel } from "@/components/ResultsPanel";
import {
  SavedItemsControl,
  type LoadedItemInfo,
} from "@/components/SavedItemsControl";
import { Text } from "@/components/themed-text";
import { FormError } from "@/components/ui/FormError";
import { NavButton } from "@/components/ui/NavButton";
import { Page } from "@/components/ui/Page";
import { SelectField } from "@/components/ui/SelectField";
import { Wizard, WizardStep } from "@/components/Wizard";
import { Construction } from "@/components/wizard/Construction";
import { FootMeasurements } from "@/components/wizard/FootMeasurements";
import { YarnProfile } from "@/components/wizard/YarnProfile";
import { YarnTension } from "@/components/wizard/YarnTension";
import { STORAGE_ERROR } from "@/constants/messages";
import { DISPLAY_UNIT_OPTIONS } from "@/constants/selectOptions";
import { calculateStitches } from "@/lib/calculations";
import {
  DEFAULT_RECORD,
  DEFAULT_YARN_PROFILE,
  toGauge,
  type CalculatorRecord,
  type YarnProfile as YarnProfileData,
} from "@/lib/domain";
import { findTension, type LibraryItem } from "@/lib/library";
import { readSavedRecord, validateRecord } from "@/lib/validation";
import { useEffect, useMemo, useRef, useState } from "react";
import { View, type ScrollViewInstance, type ViewInstance } from "react-native";
import { useDataPersistence } from "../hooks/UseDataPersistence";

export default function Home() {
  const {
    record,
    storageFailed,
    setRecord,
    updateRecord,
    updateMeasurements,
    updateTension,
    updateConstruction,
  } = useDataPersistence();

  const [message, setMessage] = useState("");
  const [loadedItem, setLoadedItem] = useState<LoadedItemInfo | null>(null);
  const unit = record.displayUnit;
  const result = useMemo(() => calculateStitches(record), [record]);
  const errors = validateRecord(record);

  // Used as keys. A new project remounts the panels below, and an import also
  // remounts the project control, so none of them still names (and could
  // overwrite) a saved item whose data has just been replaced.
  const [projectCount, setProjectCount] = useState(0);
  const [importCount, setImportCount] = useState(0);

  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const contentRef = useRef<ViewInstance>(null);
  const resultsRef = useRef<ViewInstance>(null);
  const [finishCount, setFinishCount] = useState(0);

  // Runs after the results have rendered, so there is something to scroll to.
  useEffect(() => {
    if (finishCount === 0 || !contentRef.current) return;
    resultsRef.current?.measureLayout(contentRef.current, (_x, y) =>
      scrollViewRef.current?.scrollTo({ y, animated: true }),
    );
  }, [finishCount]);

  function replaceRecord(next: CalculatorRecord) {
    setRecord(next);
    setProjectCount((count) => count + 1);
  }

  function loadProject(
    saved: CalculatorRecord,
    item?: LibraryItem<CalculatorRecord>,
  ): boolean {
    let loaded: CalculatorRecord;
    try {
      loaded = readSavedRecord(saved);
    } catch {
      setMessage("That project can't be read.");
      return false;
    }
    replaceRecord(loaded);
    const [problem] = validateRecord(loaded);
    if (!item) setMessage("New project started.");
    else if (problem) setMessage(`Unfinished project loaded. ${problem}`);
    else setMessage("Project loaded.");
    return true;
  }

  async function selectYarn(yarnProfile: YarnProfileData, id?: string) {
    updateRecord({ yarnProfile, yarnProfileId: id });
    if (!id || id === record.yarnProfileId) return;
    const found = await findTension(id, record.tension.needleSizeMm);
    if (found) updateTension(toGauge(found.data));
  }

  return (
    <Page scrollRef={scrollViewRef}>
      <View ref={contentRef} collapsable={false}>
        <View>
          <Text style={sharedStyles.title}>
            Sock calculator
            {loadedItem && (
              <Text>
                {" "}
                — {loadedItem.name}
                {loadedItem.dirty ? " (edited)" : ""}
              </Text>
            )}
          </Text>

          <SelectField
            label="Display Unit"
            required
            options={DISPLAY_UNIT_OPTIONS}
            value={unit}
            onChange={(displayUnit) => updateRecord({ displayUnit })}
          />

          <SavedItemsControl
            key={importCount}
            type="project"
            data={record}
            defaultData={DEFAULT_RECORD}
            onLoad={loadProject}
            onLoadedItemChange={setLoadedItem}
          />

          <View style={sharedStyles.rowWrap}>
            <FeatureToggle feature="config">
              <NavButton href="/config">Edit Configuration</NavButton>
            </FeatureToggle>

            <ImportExportData
              record={record}
              onImported={(data) => {
                replaceRecord(data);
                setImportCount((count) => count + 1);
                setMessage("Project imported.");
              }}
              onError={setMessage}
            />
          </View>
        </View>

        {message !== "" && (
          <Text accessibilityLiveRegion="polite">{message}</Text>
        )}
        {storageFailed && <FormError message={STORAGE_ERROR} />}

        <View>
          <Wizard
            canAdvance={() => true}
            onFinish={() => setFinishCount((count) => count + 1)}
          >
            <WizardStep
              id="foot"
              label="Foot Measurements"
              component={
                <FootMeasurements
                  key={projectCount}
                  measurements={record.measurements}
                  unit={unit}
                  onChange={updateMeasurements}
                  onLoad={(measurements) => updateRecord({ measurements })}
                />
              }
            />
            <WizardStep
              id="yarn"
              label="Yarn Profile"
              component={
                <YarnProfile
                  key={projectCount}
                  profile={record.yarnProfile ?? DEFAULT_YARN_PROFILE}
                  profileId={record.yarnProfileId}
                  onChange={(update) =>
                    updateRecord({
                      yarnProfile: {
                        ...(record.yarnProfile ?? DEFAULT_YARN_PROFILE),
                        ...update,
                      },
                    })
                  }
                  onSelect={selectYarn}
                />
              }
            />
            <WizardStep
              id="tension"
              label="Yarn Tension"
              component={
                <YarnTension
                  key={projectCount}
                  tension={record.tension}
                  yarnProfile={record.yarnProfile ?? DEFAULT_YARN_PROFILE}
                  yarnProfileId={record.yarnProfileId}
                  onChange={updateTension}
                />
              }
            />
            <WizardStep
              id="construction"
              label="Construction"
              component={
                <Construction
                  key={projectCount}
                  construction={record.construction}
                  unit={unit}
                  tensionNegativeEase={record.tension.negativeEasePercent}
                  onChange={updateConstruction}
                  onLoad={(construction) => updateRecord({ construction })}
                />
              }
            />
          </Wizard>
        </View>

        {/* collapsable={false} keeps this measurable on Android. */}
        <View ref={resultsRef} collapsable={false}>
          {finishCount > 0 && (
            <ResultsPanel result={result} unit={unit} validation={errors} />
          )}
        </View>
      </View>
    </Page>
  );
}
