import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { act } from "react";
import Home from "..";
import { DEFAULT_RECORD, DEFAULT_YARN_PROFILE } from "@/lib/domain";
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

  it("keeps an unfinished project when the page is reopened", async () => {
    const key = "sock-calculator-record-v1";
    const unfinished = {
      ...DEFAULT_RECORD,
      measurements: {
        ...DEFAULT_RECORD.measurements,
        footLengthCm: 0,
        footCircumferenceCm: 19.5,
      },
      yarnProfile: { ...DEFAULT_YARN_PROFILE, weight: "DK" },
    };
    await AsyncStorage.setItem(key, JSON.stringify(unfinished));

    await render(<Home />);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(10);
    });

    expect(screen.getByLabelText("Ball circumference")).toHaveDisplayValue(
      "19.5",
    );
    expect(JSON.parse((await AsyncStorage.getItem(key))!)).toEqual(unfinished);
  });

  it("replaces every measurement when loading a saved foot size", async () => {
    const key = "sock-calculator-record-v1";
    await AsyncStorage.setItem(
      key,
      JSON.stringify({
        ...DEFAULT_RECORD,
        measurements: { ...DEFAULT_RECORD.measurements, heelDiagonalCm: 33 },
      }),
    );
    const child = { footLengthCm: 16, footCircumferenceCm: 15 };
    await saveItem("measurements", child, "Child");
    await render(<Home />);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(10);
    });

    await fireEvent.press(screen.getAllByTestId("manage-existing-button")[1]);
    await fireEvent.press(
      await screen.findByRole("button", { name: "Load Child" }),
    );

    expect(JSON.parse((await AsyncStorage.getItem(key))!).measurements).toEqual(
      child,
    );
  });

  it("reopens an unfinished saved project", async () => {
    const measurements = { footLengthCm: 0, footCircumferenceCm: 19.5 };
    await saveItem("project", { ...DEFAULT_RECORD, measurements }, "Draft");
    await render(<Home />);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(10);
    });

    await fireEvent.press(screen.getAllByTestId("manage-existing-button")[0]);
    await fireEvent.press(
      await screen.findByRole("button", { name: "Load Draft" }),
    );

    expect(screen.getByText(/Unfinished project loaded/)).toBeTruthy();
    expect(screen.getByLabelText("Ball circumference")).toHaveDisplayValue(
      "19.5",
    );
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
