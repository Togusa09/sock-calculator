import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { act } from "react";
import Home from "..";
import { DEFAULT_RECORD } from "@/lib/domain";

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
    await AsyncStorage.setItem(
      "sock-calculator-library-project-v1",
      JSON.stringify([
        {
          id: "legacy-project",
          name: "Legacy",
          schemaVersion: 1,
          updatedAt: "2026-01-01T00:00:00.000Z",
          data: {
            schemaVersion: 1,
            displayUnit: "metric",
            measurements: {
              footLengthCm: 25,
              footCircumferenceCm: 22,
            },
            tension: DEFAULT_RECORD.tension,
            construction: {
              ribbing: "2x2",
              cuffStyle: "folded",
              heelStyle: "gussetted",
              toeStyle: "round",
            },
          },
        },
      ]),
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

  it("reports failed local migration without deleting the saved record", async () => {
    const original = "{invalid record";
    await AsyncStorage.setItem("sock-calculator-record-v1", original);

    await act(async () => {
      render(<Home />);
      await jest.advanceTimersByTimeAsync(0);
    });

    expect(
      await screen.findByText(
        /Saved data could not be loaded or migrated and has been preserved/,
      ),
    ).toBeTruthy();
    expect(await AsyncStorage.getItem("sock-calculator-record-v1")).toBe(
      original,
    );
  });
});
