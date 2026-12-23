import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { useState } from "react";
import type { DisplayUnit } from "@/lib/domain";
import { MeasurementField } from "./MeasurementField";
import { NumberControl } from "./NumberControl";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const input = () => screen.getByTestId("field");
const shown = () => input().props.value as string;

/** Types like a user: each character is added to what the field shows. */
async function type(text: string) {
  for (const character of text) {
    await fireEvent.changeText(input(), shown() + character);
  }
}

/** Stores a cleared field as 0, like the required fields in the app. */
async function renderNumber(initial: number | undefined) {
  const onChange = jest.fn();
  function Parent() {
    const [value, setValue] = useState(initial);
    return (
      <NumberControl
        accessibilityLabel="Field"
        testID="field"
        value={value}
        onChange={(next) => {
          onChange(next);
          setValue(next ?? 0);
        }}
      />
    );
  }
  await render(<Parent />);
  return onChange;
}

async function renderMeasurement(initialUnit: DisplayUnit, initialCm = 0) {
  const parent = {
    cm: initialCm as number | undefined,
    setCm: (_value: number) => {},
    setUnit: (_unit: DisplayUnit) => {},
  };
  function Parent() {
    const [cm, setCm] = useState<number | undefined>(initialCm);
    const [unit, setUnit] = useState(initialUnit);
    Object.assign(parent, { cm, setCm, setUnit });
    return (
      <MeasurementField
        label="Cuff length"
        testID="field"
        unit={unit}
        value={cm}
        defaultValue={5}
        onChange={(next) => setCm(next ?? 0)}
      />
    );
  }
  await render(<Parent />);
  return parent;
}

test.each([
  ["7.5", 7.5],
  ["7.05", 7.05],
  ["7.0", 7],
  [".5", 0.5],
  ["7,5", 7.5],
])("typing %s keeps the text and reports %d", async (text, expected) => {
  const onChange = await renderNumber(3);
  await fireEvent.changeText(input(), "");
  await type(text);
  expect(shown()).toBe(text);
  expect(onChange).toHaveBeenLastCalledWith(expected);
});

test.each([
  ["metric", "7.5", 7.5],
  ["metric", "7.05", 7.05],
  ["metric", ".5", 0.5],
  ["imperial", "7.5", 19.05],
  ["imperial", "7.05", 17.907],
  ["imperial", ".5", 1.27],
  // More decimals than are displayed: not rounded while typing.
  ["imperial", "7.055", 17.9197],
] as const)("typing a %s length of %s", async (unit, text, expectedCm) => {
  const parent = await renderMeasurement(unit);
  await fireEvent.changeText(input(), "");
  await type(text);
  expect(shown()).toBe(text);
  expect(parent.cm).toBeCloseTo(expectedCm, 9);
});

test.each(["-", "abc", ".", "1.2.3", "1e3"])(
  "never reports or shows NaN for %s",
  async (text) => {
    const onChange = await renderNumber(3);
    await fireEvent.changeText(input(), text);
    await fireEvent.changeText(input(), "");
    await type(text);
    for (const [value] of onChange.mock.calls) expect(value).not.toBeNaN();
    expect(shown()).not.toContain("NaN");
  },
);

test("shows a NaN value as empty", async () => {
  await renderNumber(NaN);
  expect(shown()).toBe("");
});

test("a cleared field stays empty for a new value, then shows what is stored", async () => {
  await renderNumber(3);
  await fireEvent.changeText(input(), "");
  expect(shown()).toBe("");
  await fireEvent(input(), "blur");
  expect(shown()).toBe("0");
  await type("9");
  expect(shown()).toBe("9");
});

test("blur tidies the typed text and calls the caller's handler", async () => {
  const onBlur = jest.fn();
  await render(
    <NumberControl
      accessibilityLabel="Field"
      testID="field"
      value={7}
      onChange={jest.fn()}
      onBlur={onBlur}
    />,
  );
  await type(".");
  expect(shown()).toBe("7.");
  await fireEvent(input(), "blur");
  expect(shown()).toBe("7");
  expect(onBlur).toHaveBeenCalledTimes(1);
});

test("a loaded value, a unit switch and Reset each replace typed text", async () => {
  const parent = await renderMeasurement("metric", 7);

  await type(".");
  expect(shown()).toBe("7.");
  await act(async () => parent.setCm(25.4));
  expect(shown()).toBe("25.4");

  await fireEvent.changeText(input(), "10.");
  await act(async () => parent.setUnit("imperial"));
  expect(shown()).toBe("3.94");

  await fireEvent.changeText(input(), "3.");
  await fireEvent.press(
    screen.getByRole("button", { name: "Reset cuff length to default" }),
  );
  expect(shown()).toBe("1.97");
  expect(parent.cm).toBe(5);
});
