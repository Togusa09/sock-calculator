import { CompactResults } from "@/components/compact/CompactResults";
import { calculateStitches } from "@/lib/calculations";
import { DEFAULT_RECORD } from "@/lib/domain";
import { render, screen } from "@testing-library/react-native";

test("shows cuff and leg row counts in the compact results", async () => {
  await render(
    <CompactResults result={calculateStitches(DEFAULT_RECORD)} errors={[]} />,
  );

  expect(screen.getByText("60 sts, 21 rows")).toBeTruthy();
  expect(screen.getByText("60 sts, 34 rows")).toBeTruthy();
});
