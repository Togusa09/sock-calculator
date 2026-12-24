import { listItems, saveItem } from "@/lib/library";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { SavedItemsControl } from "./SavedItemsControl";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

beforeEach(async () => {
  await AsyncStorage.clear();
});

test("opens saved items in a modal and closes it after loading", async () => {
  const item = await saveItem("measurements", { footLengthCm: 25 }, "Pair");
  const onLoad = jest.fn();

  await render(
    <SavedItemsControl
      type="measurements"
      data={{ footLengthCm: 24 }}
      defaultData={{ footLengthCm: 0 }}
      onLoad={onLoad}
    />,
  );

  expect(screen.queryByLabelText("Name to save as")).toBeNull();
  await fireEvent.press(screen.getByTestId("manage-existing-button"));

  expect(await screen.findByLabelText("Name to save as")).toBeTruthy();
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Load Pair" })).toBeTruthy(),
  );

  await fireEvent.press(screen.getByRole("button", { name: "Load Pair" }));

  expect(onLoad).toHaveBeenCalledWith(item.data, item);
  expect(screen.queryByLabelText("Name to save as")).toBeNull();
});

test("closes the saved items modal with its close button", async () => {
  await render(
    <SavedItemsControl
      type="project"
      data={{}}
      defaultData={{}}
      onLoad={jest.fn()}
    />,
  );

  await fireEvent.press(screen.getByTestId("manage-existing-button"));
  expect(await screen.findByLabelText("Name to save as")).toBeTruthy();

  await fireEvent.press(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByLabelText("Name to save as")).toBeNull();
});

async function openDialog(onLoad: () => boolean | void = jest.fn()) {
  await render(
    <SavedItemsControl
      type="measurements"
      data={{ footLengthCm: 24 }}
      defaultData={{ footLengthCm: 0 }}
      onLoad={onLoad}
    />,
  );
  await fireEvent.press(screen.getByTestId("manage-existing-button"));
  await screen.findByRole("button", { name: "Load Pair" });
}

const press = (name: string) =>
  fireEvent.press(screen.getByRole("button", { name }));

const savedLengths = async () =>
  (await listItems<{ footLengthCm: number }>("measurements")).map(
    (item) => item.data.footLengthCm,
  );

test("deletes an item only after confirmation and removes it from the list", async () => {
  await saveItem("measurements", { footLengthCm: 25 }, "Pair");
  await openDialog();

  await press("Delete Pair");
  expect(await savedLengths()).toEqual([25]);
  await press("Cancel");
  expect(await savedLengths()).toEqual([25]);

  await press("Delete Pair");
  await press("Delete");
  await waitFor(() =>
    expect(screen.queryByRole("button", { name: "Load Pair" })).toBeNull(),
  );
  expect(await savedLengths()).toEqual([]);
});

test("asks before saving over a different item with the same name", async () => {
  await saveItem("measurements", { footLengthCm: 25 }, "Pair");
  await openDialog();

  await fireEvent.changeText(screen.getByLabelText("Name to save as"), "Pair");
  await press("Save");
  await screen.findByRole("button", { name: "Replace" });
  expect(await savedLengths()).toEqual([25]);

  await press("Replace");
  await waitFor(async () => expect(await savedLengths()).toEqual([24]));
});

test("a refused item is not treated as loaded, so saving can't replace it", async () => {
  await saveItem("measurements", { footLengthCm: 25 }, "Pair");
  await openDialog(() => false);
  await press("Load Pair");

  await fireEvent.press(screen.getByTestId("manage-existing-button"));
  await press("Save");
  await waitFor(async () => expect(await savedLengths()).toEqual([25, 24]));
});

test("says so when an item can't be saved", async () => {
  await saveItem("measurements", { footLengthCm: 25 }, "Pair");
  await openDialog();
  jest
    .mocked(AsyncStorage.setItem)
    .mockRejectedValueOnce(new Error("storage full"));

  await press("Save");
  expect(await screen.findByText(/Couldn't save the change/)).toBeTruthy();
});
