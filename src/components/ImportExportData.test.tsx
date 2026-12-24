import { DEFAULT_RECORD } from "@/lib/domain";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { getDocumentAsync } from "expo-document-picker";
import { ImportExportData } from "./ImportExportData";

const mockWrite = jest.fn();
let mockFileText = "";

jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn() }));
jest.mock("expo-sharing", () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));
jest.mock("expo-file-system", () => ({
  Paths: { cache: "cache" },
  File: class {
    uri = "file://export.json";
    write = (text: string) => mockWrite(text);
    text = async () => mockFileText;
  },
}));

async function importFile(text: string) {
  mockFileText = text;
  jest.mocked(getDocumentAsync).mockResolvedValue({
    canceled: false,
    assets: [{ uri: "file://import.json", name: "import.json" }],
  } as Awaited<ReturnType<typeof getDocumentAsync>>);
  const onImported = jest.fn();
  const onError = jest.fn();
  await render(
    <ImportExportData
      record={DEFAULT_RECORD}
      onImported={onImported}
      onError={onError}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Import JSON" }));
  return { onImported, onError };
}

test("exports the record as it is now, not as it was when first shown", async () => {
  const props = { onImported: jest.fn(), onError: jest.fn() };
  const edited = {
    ...DEFAULT_RECORD,
    measurements: { ...DEFAULT_RECORD.measurements, footLengthCm: 27 },
  };
  const { rerender } = await render(
    <ImportExportData record={DEFAULT_RECORD} {...props} />,
  );
  await rerender(<ImportExportData record={edited} {...props} />);
  await fireEvent.press(screen.getByRole("button", { name: "Export JSON" }));

  expect(JSON.parse(mockWrite.mock.lastCall[0])).toEqual(edited);
});

test("passes a valid file on", async () => {
  const { onImported, onError } = await importFile(
    JSON.stringify(DEFAULT_RECORD),
  );
  expect(onImported).toHaveBeenCalledWith(DEFAULT_RECORD);
  expect(onError).not.toHaveBeenCalled();
});

test("reports why a file was rejected", async () => {
  const { onImported, onError } = await importFile("not json");
  expect(onImported).not.toHaveBeenCalled();
  expect(onError).toHaveBeenCalledWith(
    "Import failed. The selected file is not valid JSON.",
  );
});
