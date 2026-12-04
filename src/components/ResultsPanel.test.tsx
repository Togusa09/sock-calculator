import { ResultsPanel } from "@/components/ResultsPanel";
import { calculateStitches } from "@/lib/calculations";
import { DEFAULT_RECORD } from "@/lib/domain";
import { render, screen } from "@testing-library/react-native";

test("formats cuff length using the selected display unit", async () => {
  await render(
    <ResultsPanel
      result={calculateStitches(DEFAULT_RECORD)}
      unit="imperial"
      validation={[]}
    />,
  );

  expect(screen.getByText("2x2 rib (2.0 in working length)")).toBeTruthy();
  expect(screen.getByText("60 sts / 21 rows")).toBeTruthy();
  expect(screen.getByText("60 sts / 34 rows")).toBeTruthy();
});
