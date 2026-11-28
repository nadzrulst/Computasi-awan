import { PanelTopbar } from "@/components/ui";
import { MetricsContent } from "./metrics-content";

export default function Page() {
  return (
    <>
      <PanelTopbar crumb="Metrik & Trafik" />
      <div className="mx-auto max-w-6xl px-6 py-8">
        <MetricsContent />
      </div>
    </>
  );
}
