import { render, screen } from "@testing-library/react-native";
import { Platform } from "react-native";
import { SelectControl } from "./SelectControl";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("@react-native-picker/picker", () => {
  const { View } = jest.requireActual("react-native");
  const Picker = (props: object) => <View {...props} />;
  return { Picker: Object.assign(Picker, { Item: View }) };
});

const originalOS = Platform.OS;
afterEach(() => {
  Platform.OS = originalOS;
});

test("on Android a wrapper draws the field around the picker", async () => {
  Platform.OS = "android";
  await render(
    <SelectControl
      accessibilityLabel="Weight"
      testID="select"
      value="a"
      options={[{ label: "A", value: "a" }]}
      onChange={jest.fn()}
      hasError
    />,
  );
  const picker = screen.getByTestId("select");
  expect(picker).toHaveStyle({ backgroundColor: "transparent" });
  expect(picker.parent).toHaveStyle({
    minHeight: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#7d3320",
    paddingVertical: 0,
  });
});
