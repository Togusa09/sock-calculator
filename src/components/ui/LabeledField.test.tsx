import { render, screen } from "@testing-library/react-native";
import { useFieldControlStyle } from "@/theme/styles";
import { Text, TextInput } from "react-native";
import LabeledField from "./LabeledField";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

describe("LabeledField", () => {
  function FieldControl() {
    const style = useFieldControlStyle();
    return <TextInput testID="manufacturer-control" style={style} />;
  }

  test("renders label and arbitrary control", async () => {
    await render(
      <LabeledField label="Weight">
        <Text>control</Text>
      </LabeledField>,
    );
    expect(screen.getByText("Weight")).toBeTruthy();
    expect(screen.getByText("control")).toBeTruthy();
  });

  test("shows required marker and error message", async () => {
    await render(
      <LabeledField label="Length" required error="Too short">
        <Text>control</Text>
      </LabeledField>,
    );
    expect(screen.getByText("*", { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByText("Too short")).toBeTruthy();
  });

  test("wraps by default but can preserve a single row", async () => {
    await render(
      <>
        <LabeledField label="Default">
          <Text>default control</Text>
        </LabeledField>
        <LabeledField label="Single row" responsive={false}>
          <Text>single row control</Text>
        </LabeledField>
      </>,
    );

    expect(screen.getByText("Default").parent).toHaveStyle({
      flexWrap: "wrap",
    });
    expect(screen.getByText("Default")).toHaveStyle({
      minWidth: 0,
      flexBasis: 180,
    });
    expect(screen.getByText("Single row").parent).not.toHaveStyle({
      flexWrap: "wrap",
    });
  });

  test("allows shared form controls to shrink within their field", async () => {
    await render(
      <LabeledField label="Manufacturer">
        <FieldControl />
      </LabeledField>,
    );

    expect(screen.getByTestId("manufacturer-control")).toHaveStyle({
      flexBasis: 220,
      flexShrink: 1,
      minWidth: 0,
      maxWidth: "100%",
    });
  });
});
