import { fireEvent, render, screen } from "@testing-library/react-native";
import { BasicButton } from "./BasicButton";
import { NumberField } from "./NumberField";
import { SelectField } from "./SelectField";
import { SwitchField } from "./SwitchField";
import { TextField } from "./TextField";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const options = [
  { label: "Round", value: "round" },
  { label: "Star", value: "star" },
] as const;

test("inputs, selects and buttons share the same control metrics", async () => {
  await render(
    <>
      <TextField label="Text" testID="text" value="" onChange={jest.fn()} />
      <NumberField label="Num" testID="num" value={1} onChange={jest.fn()} />
      <SelectField
        label="Select"
        testID="select"
        value="round"
        options={options}
        onChange={jest.fn()}
      />
      <BasicButton testID="button" onPress={jest.fn()}>
        Go
      </BasicButton>
    </>,
  );

  const controls = [
    screen.getByTestId("text"),
    screen.getByTestId("num"),
    // The iOS picker applies `style` to a wrapper around the native view.
    screen.getByTestId("select").parent,
    screen.getByTestId("button"),
  ];
  for (const control of controls) {
    expect(control).toHaveStyle({
      minHeight: 44,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: "#ddd8ca",
    });
  }
});

test("fields show their error and highlight the control", async () => {
  await render(
    <TextField
      label="Name"
      testID="name"
      value=""
      error="Name is required."
      onChange={jest.fn()}
    />,
  );
  expect(screen.getByText("Name is required.")).toBeOnTheScreen();
  expect(screen.getByTestId("name")).toHaveStyle({ borderColor: "#7d3320" });
});

test("NumberField reports numbers, and undefined when cleared", async () => {
  const onChange = jest.fn();
  await render(
    <NumberField label="Rows" testID="rows" value={30} onChange={onChange} />,
  );
  await fireEvent.changeText(screen.getByTestId("rows"), "32.5");
  expect(onChange).toHaveBeenLastCalledWith(32.5);
  await fireEvent.changeText(screen.getByTestId("rows"), "");
  expect(onChange).toHaveBeenLastCalledWith(undefined);
});

test("SelectField and SwitchField report their new value", async () => {
  const onSelect = jest.fn();
  const onSwitch = jest.fn();
  await render(
    <>
      <SelectField
        label="Toe"
        testID="toe"
        value="round"
        options={options}
        onChange={onSelect}
      />
      <SwitchField
        label="Override"
        testID="override"
        value={false}
        onChange={onSwitch}
      />
    </>,
  );
  await fireEvent(screen.getByTestId("toe"), "valueChange", "star");
  expect(onSelect).toHaveBeenLastCalledWith("star");
  await fireEvent(screen.getByTestId("override"), "valueChange", true);
  expect(onSwitch).toHaveBeenLastCalledWith(true);
});
