import { CompactResults } from "@/components/compact/CompactResults";
import { CompactSelect } from "@/components/compact/CompactSelect";
import { useLibraryItems } from "@/hooks/UseLibraryItems";
import { calculateStitches } from "@/lib/calculations";
import {
  describeConstruction,
  describeMeasurements,
  describeTension,
  describeYarn,
} from "@/lib/compactDetails";
import { withConstructionLengthDefaults } from "@/lib/domain";
import type {
  CalculatorRecord,
  ConstructionOptions,
  Measurements,
  SavedTension,
  YarnProfile,
} from "@/lib/domain";
import { describeYarnProfile, type LibraryItem } from "@/lib/library";
import { validateRecord } from "@/lib/validation";
import { Text } from "@/components/themed-text";
import { useState } from "react";
import { View } from "react-native";

function itemsOf<T>(state: { status: string; items?: LibraryItem<T>[] }) {
  return state.items ?? [];
}

export default function CompactPage() {
  const [footId, setFootId] = useState("");
  const [yarnId, setYarnId] = useState("");
  const [tensionId, setTensionId] = useState("");
  const [constructionId, setConstructionId] = useState("");

  const feetState = useLibraryItems<Measurements>("measurements");
  const yarnsState = useLibraryItems<YarnProfile>("yarnProfile");
  const tensionsState = useLibraryItems<SavedTension>("tension");
  const constructionsState =
    useLibraryItems<ConstructionOptions>("construction");
  const feet = itemsOf(feetState);
  const yarns = itemsOf(yarnsState);
  const tensions = itemsOf(tensionsState);
  const constructions = itemsOf(constructionsState);
  const libraryError = [
    feetState,
    yarnsState,
    tensionsState,
    constructionsState,
  ].find((state) => state.status === "error");

  const yarnTensions = tensions.filter((t) => t.data.yarnProfileId === yarnId);
  const foot = feet.find((i) => i.id === footId);
  const yarn = yarns.find((i) => i.id === yarnId);
  const tension = yarnTensions.find((i) => i.id === tensionId);
  const construction = constructions.find((i) => i.id === constructionId);
  const constructionOptions =
    construction && withConstructionLengthDefaults(construction.data);

  function buildRecord(): CalculatorRecord | null {
    if (!foot || !yarn || !tension || !constructionOptions) return null;
    const { yarnProfileId, ...yarnTension } = tension.data;
    return {
      schemaVersion: 2,
      displayUnit: "metric",
      measurements: foot.data,
      yarnProfileId,
      yarnProfile: yarn.data,
      tension: yarnTension,
      construction: constructionOptions,
    };
  }
  const record = buildRecord();

  return (
    <View>
      <Text>Sock calculator</Text>
      {libraryError?.status === "error" && (
        <Text accessibilityRole="alert">{libraryError.error}</Text>
      )}
      <CompactSelect
        label="Foot"
        value={footId}
        onChange={setFootId}
        details={foot && describeMeasurements(foot.data)}
        options={feet.map((i) => ({ id: i.id, label: i.name }))}
      />
      <CompactSelect
        label="Yarn"
        value={yarnId}
        onChange={(id) => {
          setYarnId(id);
          setTensionId("");
        }}
        details={yarn && describeYarn(yarn.data)}
        options={yarns.map((i) => ({
          id: i.id,
          label: `${i.name} — ${describeYarnProfile(i.data)}`,
        }))}
      />
      <CompactSelect
        label="Tension"
        value={tensionId}
        onChange={setTensionId}
        details={tension && describeTension(tension.data)}
        options={yarnTensions.map((i) => ({
          id: i.id,
          label: `${i.data.needleSizeMm} mm — ${i.name}`,
        }))}
      />
      <CompactSelect
        label="Construction"
        value={constructionId}
        onChange={setConstructionId}
        details={
          constructionOptions && describeConstruction(constructionOptions)
        }
        options={constructions.map((i) => ({ id: i.id, label: i.name }))}
      />
      {record && (
        <CompactResults
          result={calculateStitches(record)}
          errors={validateRecord(record)}
        />
      )}
    </View>
  );
}
