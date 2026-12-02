import { fireEvent, render, screen } from "@testing-library/react-native";
import { MaterialMixEditor } from "./MaterialMixEditor";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

test("keeps the editor shrinkable and wraps its action row", async () => {
  const onChange = jest.fn();
  await render(
    <MaterialMixEditor
      materials={[{ material: "Wool", percent: 100 }]}
      onChange={onChange}
    />,
  );

  expect(screen.getByTestId("material-mix-editor")).toHaveStyle({
    minWidth: 0,
  });
  expect(screen.getByTestId("material-row-0")).toHaveStyle({
    minWidth: 0,
  });
  expect(screen.getByText("Total: 100%").parent).toHaveStyle({
    flexWrap: "wrap",
  });

  await fireEvent.press(screen.getByRole("button", { name: "Add material" }));
  expect(onChange).toHaveBeenCalledWith([
    { material: "Wool", percent: 100 },
    { material: "", percent: 0 },
  ]);
});
