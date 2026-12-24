import { fireEvent, render, screen } from "@testing-library/react-native";
import { MeasurementField } from "./MeasurementField";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

test("MeasurementField shows reset only when a default is supplied", async () => {
  await render(
    <MeasurementField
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
    <MeasurementField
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

test("MeasurementField resets to its canonical-centimeter default", async () => {
  const onChange = jest.fn();
  await render(
    <MeasurementField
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
