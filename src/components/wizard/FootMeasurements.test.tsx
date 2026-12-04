import { fireEvent, render, screen } from "@testing-library/react-native";
import { DEFAULT_RECORD } from "@/lib/domain";
import { FootMeasurements, MeasurementInput } from "./FootMeasurements";

jest.mock("@/components/SavedItemsControl", () => ({
  SavedItemsControl: () => null,
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

test("all foot measurement fields use responsive layouts", async () => {
  const onChange = jest.fn();
  await render(
    <FootMeasurements
      measurements={DEFAULT_RECORD.measurements}
      unit="metric"
      onChange={onChange}
    />,
  );
  await fireEvent.press(
    screen.getByRole("button", { name: /More measurements/ }),
  );

  for (const label of [
    "Foot length",
    "Ball circumference",
    "Heel diagonal",
    "Ankle circumference",
    "Heel height",
    "Instep circumference",
    "Toe length",
    "Low calf circumference",
    "High calf circumference",
  ]) {
    expect(screen.getByLabelText(`${label} (cm)`).parent).toHaveStyle({
      flexWrap: "wrap",
    });
    expect(screen.getByLabelText(label)).toHaveStyle({
      minWidth: 0,
      maxWidth: "100%",
    });
  }

  await fireEvent.changeText(screen.getByLabelText("Foot length"), "26");
  expect(onChange).toHaveBeenLastCalledWith({ footLengthMm: 260 });
  await fireEvent.changeText(screen.getByLabelText("Heel height"), "6");
  expect(onChange).toHaveBeenLastCalledWith({ heelHeightMm: 60 });
});

test("imperial measurements display and convert to canonical millimetres", async () => {
  const onChange = jest.fn();
  await render(
    <FootMeasurements
      measurements={DEFAULT_RECORD.measurements}
      unit="imperial"
      onChange={onChange}
    />,
  );

  expect(screen.getByLabelText("Foot length")).toHaveDisplayValue("9.84");
  await fireEvent.changeText(screen.getByLabelText("Foot length"), "10");
  expect(onChange).toHaveBeenCalledWith({ footLengthMm: 254 });

  await fireEvent.changeText(screen.getByLabelText("Foot length"), "");
  expect(onChange).toHaveBeenLastCalledWith({ footLengthMm: 0 });
});

test("clearing an optional measurement removes its entered value", async () => {
  const onChange = jest.fn();
  await render(
    <FootMeasurements
      measurements={DEFAULT_RECORD.measurements}
      unit="metric"
      onChange={onChange}
    />,
  );
  await fireEvent.press(
    screen.getByRole("button", { name: /More measurements/ }),
  );
  await fireEvent.changeText(screen.getByLabelText("Toe length"), "");

  expect(onChange).toHaveBeenCalledWith({ toeLengthMm: undefined });
});

test("MeasurementInput shows reset only when a default is supplied", async () => {
  await render(
    <MeasurementInput
      label="Cuff length"
      unit="metric"
      value={5}
      onChange={jest.fn()}
    />,
  );
  expect(
    screen.queryByRole("button", { name: "Reset cuff length to default" }),
  ).toBeNull();

  await render(
    <MeasurementInput
      label="Leg length"
      unit="metric"
      value={10}
      defaultValue={8}
      onChange={jest.fn()}
    />,
  );
  expect(
    screen.getByRole("button", { name: "Reset leg length to default" }),
  ).toBeOnTheScreen();
});

test("MeasurementInput resets to its canonical-centimeter default", async () => {
  const onChange = jest.fn();
  await render(
    <MeasurementInput
      label="Cuff length"
      unit="imperial"
      value={7}
      defaultValue={5}
      onChange={onChange}
    />,
  );

  await fireEvent.press(
    screen.getByRole("button", { name: "Reset cuff length to default" }),
  );

  expect(onChange).toHaveBeenCalledWith(5);
});
