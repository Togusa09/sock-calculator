import { FeatureToggle } from "@/components/FeatureToggle";
import { ImportExportData } from "@/components/ImportExportData";
import { sharedStyles, useFieldControlStyle } from "@/theme/styles";
import { Picker } from "@react-native-picker/picker";

import { ResultsPanel } from "@/components/ResultsPanel";
import {
  SavedItemsControl,
  type LoadedItemInfo,
} from "@/components/SavedItemsControl";
import { Text } from "@/components/themed-text";
import LabeledField from "@/components/ui/LabeledField";
import { NavButton } from "@/components/ui/NavButton";
import { Wizard, WizardStep } from "@/components/Wizard";
import { Construction } from "@/components/wizard/Construction";
import { FootMeasurements } from "@/components/wizard/FootMeasurements";
import { YarnProfile } from "@/components/wizard/YarnProfile";
import { YarnTension } from "@/components/wizard/YarnTension";
import { useTheme } from "@/hooks/use-theme";
import { calculateStitches } from "@/lib/calculations";
import {
  DEFAULT_RECORD,
  DEFAULT_YARN_PROFILE,
  DisplayUnit,
  withConstructionLengthDefaults,
} from "@/lib/domain";
import { validateRecord } from "@/lib/validation";
import { useMemo, useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDataPersistence } from "../hooks/UseDataPersistence";

const displayUnits = [
  { label: "Metric", value: "metric" },
  { label: "Imperial", value: "imperial" },
];

export default function Home() {
  const {
    record,
    persistenceError,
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

  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const [targetY, setTargetY] = useState(0);
  const [wizardCompleted, setWizardCompleted] = useState(false);
  const fieldControl = useFieldControlStyle();
  const theme = useTheme();

  const handleScroll = () => {
    scrollViewRef.current?.scrollTo({
      y: targetY,
      animated: true,
    });
  };

  return (
    <SafeAreaView
      edges={["left", "right", "bottom"]}
      style={[styles.safeArea, { backgroundColor: theme.paper }]}
    >
      <ScrollView
        style={[styles.pageRoot, { backgroundColor: theme.paper }]}
        contentContainerStyle={[sharedStyles.container, styles.pageContent]}
        ref={scrollViewRef}
      >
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

          <LabeledField label="Display Unit" required>
            <Picker
              accessibilityLabel="Display Unit"
              style={[fieldControl, styles.fitPicker]}
              selectedValue={unit}
              onValueChange={(value) =>
                updateRecord({ displayUnit: value as DisplayUnit })
              }
            >
              {displayUnits.map((f) => (
                <Picker.Item key={f.value} label={f.label} value={f.value} />
              ))}
            </Picker>
          </LabeledField>

          <SavedItemsControl
            type="project"
            data={record}
            defaultData={DEFAULT_RECORD}
            onLoad={(loaded) => {
              const normalized = {
                ...loaded,
                construction: withConstructionLengthDefaults(
                  loaded.construction,
                ),
              };
              const validationErrors = validateRecord(normalized);
              if (validationErrors.length > 0) {
                setMessage(validationErrors[0]);
                return;
              }
              setRecord(normalized);
              setMessage("Project loaded.");
            }}
            onLoadedItemChange={setLoadedItem}
          />

          <View style={sharedStyles.rowWrap}>
            <FeatureToggle feature="config">
              <NavButton href="/config">Edit Configuration</NavButton>
            </FeatureToggle>

            <ImportExportData
              record={record}
              onImported={(data) => setRecord(data)}
              onError={setMessage}
              onExported={() => {}}
            />
          </View>
        </View>

        {message !== "" && <Text accessibilityRole="text">{message}</Text>}
        {persistenceError !== null && (
          <Text accessibilityRole="alert">{persistenceError}</Text>
        )}

        <View>
          <Wizard
            canAdvance={() => true}
            onFinish={() => {
              setWizardCompleted(true);
              handleScroll();
            }}
          >
            <WizardStep
              id="foot"
              label="Foot Measurements"
              component={
                <FootMeasurements
                  measurements={record.measurements}
                  unit={unit}
                  onChange={updateMeasurements}
                />
              }
            />
            <WizardStep
              id="yarn"
              label="Yarn Profile"
              component={
                <YarnProfile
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
                  onSelect={(yarnProfile, yarnProfileId) =>
                    updateRecord({ yarnProfile, yarnProfileId })
                  }
                />
              }
            />
            <WizardStep
              id="tension"
              label="Yarn Tension"
              component={
                <YarnTension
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
                  construction={record.construction}
                  unit={unit}
                  tensionNegativeEase={record.tension.negativeEasePercent}
                  onChange={updateConstruction}
                />
              }
            />
          </Wizard>
        </View>

        {/* Marker for top of results panel */}
        <View
          onLayout={(event) => {
            const layout = event.nativeEvent.layout;
            setTargetY(layout.y);
          }}
        >
          {wizardCompleted && (
            <ResultsPanel result={result} unit={unit} validation={errors} />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  pageRoot: {
    flex: 1,
    width: "100%",
  },
  pageContent: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    padding: 16,
  },
  fitPicker: { flexGrow: 1, minWidth: 150 },
});
