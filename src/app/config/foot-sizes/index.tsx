import { ConfigListPage } from "@/components/config/ConfigListPage";
import type { Measurements } from "@/lib/domain";
import { formatMeasurement } from "@/lib/units";

export default function FootSizesPage() {
  return (
    <ConfigListPage<Measurements>
      type="measurements"
      title="Foot sizes"
      basePath="/config/foot-sizes"
      emptyMessage="No foot sizes saved yet. Save one from the calculator."
      summarize={(m) =>
        `Length ${formatMeasurement(m.footLengthMm, "metric")} · Ball circumference ${formatMeasurement(m.footCircumferenceMm, "metric")}`
      }
    />
  );
}
