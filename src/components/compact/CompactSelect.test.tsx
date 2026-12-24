import { fireEvent, render, screen } from "@testing-library/react-native";
import { Picker } from "@react-native-picker/picker";
import { CompactSelect } from "./CompactSelect";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("@react-native-picker/picker", () => {
  const { View } = jest.requireActual("react-native");
  const Picker = jest.fn((props) => <View {...props} />);
  return { Picker: Object.assign(Picker, { Item: View }) };
});

test("reports the id of the chosen saved item", async () => {
  const onChange = jest.fn();
  await render(
    <CompactSelect
      label="Foot"
      value=""
      onChange={onChange}
      options={[{ id: "a", label: "Mine" }]}
    />,
  );
  const select = screen.getAllByLabelText("Foot").at(-1)!;
  await fireEvent(select, "valueChange", "a");
  expect(onChange).toHaveBeenCalledWith("a");
});

test("is disabled when nothing is saved", async () => {
  await render(
    <CompactSelect label="Foot" value="" onChange={jest.fn()} options={[]} />,
  );
  expect(
    jest.mocked(Picker as unknown as jest.Mock).mock.lastCall?.[0],
  ).toMatchObject({
    enabled: false,
  });
});
