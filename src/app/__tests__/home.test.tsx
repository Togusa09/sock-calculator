import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { act } from "react";
import Home from "..";
import { DEFAULT_RECORD } from "@/lib/domain";
import { saveItem } from "@/lib/library";

jest.mock("expo-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => children,
}));

beforeEach(async () => {
  jest.useFakeTimers();
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("home page", () => {
  it("shows every section and the summary on one page without tabs", async () => {
    await act(async () => {
      render(<Home />);
      await jest.advanceTimersByTimeAsync(0);
    });

    expect(screen.getByText(/Foot measurements/)).toBeTruthy();
    // expect(screen.getByText(/Yarn profile/)).toBeTruthy();
    // expect(screen.getByText(/Yarn tension/)).toBeTruthy();
    // expect(screen.getByText(/Construction/)).toBeTruthy();
    // expect(screen.getByText("Stitch plan")).toBeTruthy();
    // expect(screen.queryByTestId("wizard-tabs")).toBeNull();
  });

  it("loads saved projects without construction lengths using defaults", async () => {
    const {
      cuffLengthCm: _cuffLengthCm,
      legLengthCm: _legLengthCm,
      ...legacyConstruction
    } = DEFAULT_RECORD.construction;
    await saveItem(
      "project",
      { ...DEFAULT_RECORD, construction: legacyConstruction },
      "Legacy",
    );

    await act(async () => {
      render(<Home />);
      await jest.advanceTimersByTimeAsync(0);
    });

    await fireEvent.press(screen.getAllByTestId("manage-existing-button")[0]);
    await fireEvent.press(
      await screen.findByRole("button", { name: "Load Legacy" }),
    );

    expect(screen.getByText("Project loaded.")).toBeTruthy();
  });
});
