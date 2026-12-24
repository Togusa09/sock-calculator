import { DEFAULT_YARN_PROFILE } from "@/lib/domain";
import { findTension, saveTension } from "@/lib/library";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { useCallback, useState } from "react";
import { YarnTension } from "./YarnTension";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const START = {
  stitchesPer10Cm: 30,
  rowsPer10Cm: 42,
  needleSizeMm: 3,
  negativeEasePercent: 10,
};
const SAVED = {
  stitchesPer10Cm: 40,
  rowsPer10Cm: 50,
  needleSizeMm: 2,
  negativeEasePercent: 5,
};

function Parent() {
  const [value, setValue] = useState(START);
  const onChange = useCallback(
    (update: Partial<typeof START>) =>
      setValue((current) => ({ ...current, ...update })),
    [],
  );
  return (
    <YarnTension
      tension={value}
      yarnProfile={DEFAULT_YARN_PROFILE}
      yarnProfileId="yarn"
      onChange={onChange}
    />
  );
}

const needle = () => screen.getByTestId("needle-size-field");
const shownGauge = () =>
  ["Stitches per 10 cm", "Rows per 10 cm", "Needle size (mm)"].map(
    (label) =>
      screen
        .getAllByLabelText(label)
        .find((element) => element.props.value !== undefined)?.props.value,
  );
const settle = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
  });

async function enterNeedleSize(text: string) {
  await fireEvent(needle(), "focus");
  await fireEvent.changeText(needle(), "");
  for (const character of text) {
    await fireEvent.changeText(needle(), needle().props.value + character);
    await settle();
  }
}

beforeEach(async () => {
  await AsyncStorage.clear();
  await saveTension("yarn", SAVED, "2 mm");
  await render(<Parent />);
  await settle();
});

test("a half-typed needle size does not load that size's saved gauge", async () => {
  await enterNeedleSize("2.5");
  await fireEvent(needle(), "blur");
  await settle();
  expect(shownGauge()).toEqual(["30", "42", "2.5"]);
});

test("a finished needle size loads its saved gauge", async () => {
  await enterNeedleSize("2");
  expect(shownGauge()).toEqual(["30", "42", "2"]);
  await fireEvent(needle(), "blur");
  await settle();
  expect(shownGauge()).toEqual(["40", "50", "2"]);
});

test("saves the current gauge against the yarn and needle size", async () => {
  await fireEvent.press(
    screen.getByRole("button", { name: "Save for this yarn and needle" }),
  );
  await settle();
  expect((await findTension("yarn", 3))?.data).toEqual({
    ...START,
    yarnProfileId: "yarn",
  });
  expect(screen.getByText(/This matches the saved tension/)).toBeTruthy();
});

test("opening a project does not replace its gauge with the saved one", async () => {
  await saveTension("yarn", { ...SAVED, needleSizeMm: 3 }, "3 mm");
  await screen.unmount();
  await render(<Parent />);
  await settle();
  expect(shownGauge()).toEqual(["30", "42", "3"]);
  expect(screen.getByText(/This differs from the saved tension/)).toBeTruthy();
});
