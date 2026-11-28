import Link from "next/link";
import { Activity, BadgeCheck } from "lucide-react";
import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { ClientDashboardServerMetric, ClientDashboardServerMetricTone } from "@/types";

const BAR_STYLES: Record<ClientDashboardServerMetricTone, string> = {
  blue: "[&::-webkit-progress-value]:bg-blue-500 [&::-moz-progress-bar]:bg-blue-500",
  emerald: "[&::-webkit-progress-value]:bg-emerald-500 [&::-moz-progress-bar]:bg-emerald-500",
  slate: "[&::-webkit-progress-value]:bg-slate-500 [&::-moz-progress-bar]:bg-slate-500",
};

export function DashboardServerMetricsCard({
  metrics,
  nodeHost,
}: {
  metrics: ClientDashboardServerMetric[];
  nodeHost: string;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-slate-100 p-2 text-slate-600">
            <Activity className="h-4 w-4" />
          </span>
          <h2 className="font-semibold text-slate-900">Metrik Beban Server (24 Jam)</h2>
        </div>
        <span className="text-[11px] text-slate-500">
          Node: <span className="font-medium text-slate-700">{nodeHost}</span>
        </span>
      </div>

      <div className="grid gap-3 px-5 md:grid-cols-3">
        {metrics.map((metric) => (
          <div key={metric.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>{metric.label}</span>
              <span className="font-semibold text-slate-800 tabular-nums">{metric.value}</span>
            </div>
            <progress
              aria-label={metric.label}
              className={cn(
                "mt-2 h-1.5 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:rounded-full [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:rounded-full",
                BAR_STYLES[metric.tone],
              )}
              max={100}
              value={metric.percent}
            />
            <p className="mt-1.5 text-[10px] text-slate-500">{metric.footnote}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
          <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
          Semua sub-komponen berjalan normal tanpa kegagalan cron
        </span>
        <Link
          href="/panel/logs"
          className="text-[11px] font-medium text-blue-600 hover:text-blue-700 hover:underline"
        >
          Log Aktivitas →
        </Link>
      </div>
    </Card>
  );
}
