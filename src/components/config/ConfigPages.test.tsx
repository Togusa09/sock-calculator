import {
  ConfigEditPage,
  ConfigEditor,
} from "@/components/config/ConfigEditPage";
import { ConfigListPage } from "@/components/config/ConfigListPage";
import { ConfigShell } from "@/components/config/ConfigShell";
import { MeasurementField } from "@/components/ui/MeasurementField";
import { saveItem } from "@/lib/library";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { act, Suspense } from "react";
import { Text } from "react-native";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type Data = { size: number };

async function renderPage(element: React.ReactNode) {
  await act(async () => {
    render(<Suspense>{element}</Suspense>);
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
}

function editPage(id: string) {
  return (
    <ConfigEditPage<Data>
      type="measurements"
      id={id}
      entityLabel="Foot size"
      indexHref="/config/foot-sizes"
      indexLabel="Go to foot sizes"
      validate={() => []}
      renderFields={(data, onChange) => (
        <input
          aria-label="size"
          type="number"
          value={data.size}
          onChange={(e) => onChange({ size: Number(e.target.value) })}
        />
      )}
    />
  );
}

// beforeEach(() => {
//   window.localStorage.clear();
//   document.body.innerHTML = "";
// });

describe("config pages", () => {
  it("provides accessible links from the config shell", async () => {
    await renderPage(
      <ConfigShell title="Configuration">
        <Text>Config content</Text>
      </ConfigShell>,
    );

    expect(screen.getByRole("link", { name: "All configuration" })).toHaveProp(
      "href",
      "/config",
    );
    expect(screen.getByRole("link", { name: "Calculator" })).toHaveProp(
      "href",
      "/",
    );
  });

  it("renders a unit-aware accessible measurement field", async () => {
    await renderPage(
      <MeasurementField
        label="Foot length"
        unit="metric"
        value={25}
        onChange={jest.fn()}
      />,
    );

    expect(screen.getByText(/Foot length/)).toBeOnTheScreen();
    expect(screen.getByLabelText("Foot length")).toHaveProp("value", "25");
  });

  it("lists items with an edit link", async () => {
    const item = await saveItem("measurements", { size: 3 }, "Mine");
    await renderPage(
      <ConfigListPage<Data>
        type="measurements"
        title="Foot sizes"
        basePath="/config/foot-sizes"
        emptyMessage="none"
        summarize={(d) => `size ${d.size}`}
      />,
    );

    screen.getByText("Mine");
    screen.getByText("size 3");
    // expect(container.textContent).toContain("Mine");
    // expect(container.textContent).toContain("size 3");
    const editLink = screen.getByTestId(`edit-link-${item.id}`);
    expect(editLink).not.toBeNull();
    expect(editLink).toHaveProp(
      "href",
      `/config/foot-sizes/edit?id=${item.id}`,
    );
  });

  it("saves an item from an accessible button", async () => {
    const name = "Editor for save";
    const item = await saveItem("measurements", { size: 3 }, name);
    const onSave = jest.fn();
    await renderPage(
      <ConfigEditor<Data>
        type="measurements"
        initialName={name}
        initialData={{ size: 3 }}
        exceptId={item.id}
        indexHref="/config/foot-sizes"
        validate={() => []}
        renderFields={() => null}
        onSave={onSave}
      />,
    );

    fireEvent.press(screen.getByRole("button", { name: "Save" }));

    expect(onSave).toHaveBeenCalledWith(name, { size: 3 });
  });

  it("shows not found with a link to the index for an unknown id", async () => {
    await renderPage(editPage("missing"));

    const heading = screen.getByTestId("config-heading");
    expect(heading).toHaveTextContent("Foot size not found");

    const link = screen.getByTestId("config-index-link");
    expect(link).toHaveProp("href", "/config/foot-sizes");

    // expect(container.textContent).toContain("Foot size not found");
    // expect(
    //   container.querySelector('a[href="/config/foot-sizes"]'),
    // ).not.toBeNull();
  });

  // it("saves edits and renames in place", async () => {
  //   const item = await saveItem("measurements", { size: 3 }, "Mine");
  //   const container = await renderPage(editPage(item.id));
  //   // const inputs = container.querySelectorAll("input");
  //   const setValue = Object.getOwnPropertyDescriptor(
  //     HTMLInputElement.prototype,
  //     "value",
  //   )!.set!;

  //   await act(async () => {
  //     setValue.call(inputs[0], "Renamed");
  //     inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
  //     setValue.call(inputs[1], "9");
  //     inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
  //   });
  //   await act(async () => {
  //     (
  //       Array.from(container.querySelectorAll("button")).find(
  //         (b) => b.textContent === "Save",
  //       ) as HTMLElement
  //     ).click();
  //   });

  //   const items = await listItems<Data>("measurements");
  //   expect(items).toHaveLength(1);
  //   expect(items[0]).toMatchObject({
  //     id: item.id,
  //     name: "Renamed",
  //     data: { size: 9 },
  //   });
  // });
});
