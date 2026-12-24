import { DEFAULT_RECORD } from "@/lib/domain";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Construction } from "./Construction";

jest.mock("@/components/SavedItemsControl", () => ({
  SavedItemsControl: () => null,
}));

const renderConstruction = (
  construction = DEFAULT_RECORD.construction,
  unit: "metric" | "imperial" = "metric",
  onChange = jest.fn(),
) =>
  render(
    <Construction
      construction={construction}
      unit={unit}
      tensionNegativeEase={10}
      onChange={onChange}
      onLoad={jest.fn()}
    />,
  );

test("construction length inputs convert display units to canonical centimeters", async () => {
  const onChange = jest.fn();
  await renderConstruction(DEFAULT_RECORD.construction, "imperial", onChange);

  expect(screen.getByLabelText("Cuff length")).toHaveDisplayValue("1.97");
  expect(screen.getByLabelText("Leg length")).toHaveDisplayValue("3.15");
  expect(
    screen.queryByRole("button", { name: "Reset cuff length to default" }),
  ).toBeNull();
  expect(
    screen.queryByRole("button", { name: "Reset leg length to default" }),
  ).toBeNull();

  await fireEvent.changeText(screen.getByLabelText("Cuff length"), "2");
  expect(onChange).toHaveBeenLastCalledWith({ cuffLengthCm: 5.08 });
});

test("cuff style changes update untouched defaults but preserve custom lengths", async () => {
  const onChange = jest.fn();
  const { rerender } = await renderConstruction(
    DEFAULT_RECORD.construction,
    "metric",
    onChange,
  );

  await fireEvent(
    screen.getByTestId("construction-cuff-style"),
    "valueChange",
    "folded",
  );
  expect(onChange).toHaveBeenLastCalledWith({
    cuffStyle: "folded",
    cuffLengthCm: 6,
  });

  await rerender(
    <Construction
      construction={{
        ...DEFAULT_RECORD.construction,
        cuffLengthCm: 7.5,
      }}
      unit="metric"
      tensionNegativeEase={10}
      onChange={onChange}
      onLoad={jest.fn()}
    />,
  );
  await fireEvent(
    screen.getByTestId("construction-cuff-style"),
    "valueChange",
    "folded",
  );
  expect(onChange).toHaveBeenLastCalledWith({
    cuffStyle: "folded",
    cuffLengthCm: 7.5,
  });
});

test("custom length values expose reset actions for their defaults", async () => {
  const onChange = jest.fn();
  await renderConstruction(
    {
      ...DEFAULT_RECORD.construction,
      cuffLengthCm: 7.5,
      legLengthCm: 10,
    },
    "metric",
    onChange,
  );

  await fireEvent.press(
    screen.getByRole("button", { name: "Reset cuff length to default" }),
  );
  expect(onChange).toHaveBeenLastCalledWith({ cuffLengthCm: 5 });
  await fireEvent.press(
    screen.getByRole("button", { name: "Reset leg length to default" }),
  );
  expect(onChange).toHaveBeenLastCalledWith({ legLengthCm: 8 });
});
