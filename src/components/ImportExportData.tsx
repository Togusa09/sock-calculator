import type { CalculatorRecord } from "@/lib/domain";
import { parseImportedRecord } from "@/lib/validation";
import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { isAvailableAsync, shareAsync } from "expo-sharing";
import { Platform } from "react-native";
import { BasicButton } from "./ui/BasicButton";

const EXPORT_FILENAME = "exported_data.json";

type Props = {
  record: CalculatorRecord;
  onImported: (data: CalculatorRecord) => void;
  /** Receives a message to show the user. */
  onError: (message: string) => void;
};

async function readAsset(
  asset: DocumentPicker.DocumentPickerAsset,
): Promise<string> {
  if (Platform.OS !== "web") return new File(asset.uri).text();
  // On web, asset.file is the standard Web File object.
  if (!asset.file) throw new Error("Web file object not found.");
  return asset.file.text();
}

/** Returns the file's text, or null when the user cancels. */
async function pickFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["application/json", "text/json"],
    copyToCacheDirectory: true,
  });
  return result.canceled ? null : readAsset(result.assets[0]);
}

function downloadOnWeb(json: string) {
  const url = URL.createObjectURL(
    new Blob([json], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = EXPORT_FILENAME;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function shareOnNative(json: string) {
  const file = new File(Paths.cache, EXPORT_FILENAME);
  await file.write(json);
  await shareAsync(file.uri, {
    mimeType: "application/json",
    dialogTitle: "Export JSON File",
    UTI: "public.json",
  });
}

// Errors are shown, not logged: they can quote the user's measurements.
export function ImportExportData({ record, onImported, onError }: Props) {
  async function importData() {
    let text: string | null;
    try {
      text = await pickFile();
    } catch {
      onError("Import failed. The file couldn't be opened.");
      return;
    }
    if (text === null) return;

    let imported: CalculatorRecord;
    try {
      imported = parseImportedRecord(text);
    } catch (error) {
      onError(`Import failed. ${(error as Error).message}`);
      return;
    }
    onImported(imported);
  }

  async function exportData() {
    try {
      const json = JSON.stringify(record);
      if (Platform.OS === "web") {
        downloadOnWeb(json);
      } else if (await isAvailableAsync()) {
        await shareOnNative(json);
      } else {
        onError("Export failed. This device can't share files.");
      }
    } catch {
      onError("Export failed. The file couldn't be created.");
    }
  }

  return (
    <>
      <BasicButton onPress={exportData}>Export JSON</BasicButton>
      <BasicButton onPress={importData}>Import JSON</BasicButton>
    </>
  );
}
