import { ArrowDown, Cloud, Gauge, Timer, TrendingUp, Users } from "lucide-react";
import { Card } from "@/components/ui";
import type { MetricsDomainSnapshot } from "@/types";

interface MetricsKpisProps {
  snapshot: MetricsDomainSnapshot;
}

export function MetricsKpis({ snapshot }: MetricsKpisProps) {
  const bandwidthPercent = Math.min(
    100,
    Number(((snapshot.bandwidthGb / snapshot.bandwidthQuotaGb) * 100).toFixed(1)),
  );

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Card 1: Pengunjung Unik */}
      <Card className="flex h-[132px] flex-col justify-between p-4">
        <div className="flex items-start justify-between">
          <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Pengunjung Unik
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Users className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-auto flex items-baseline justify-between">
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            {snapshot.uniqueVisitors}
          </span>
          <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
            <TrendingUp className="h-3 w-3" />
            <span>{snapshot.visitorsDelta}</span>
          </span>
        </div>
        <span className="text-xs text-slate-400">{snapshot.visitorsPrevNote}</span>
      </Card>

      {/* Card 2: Total Bandwidth */}
      <Card className="flex h-[132px] flex-col justify-between p-4">
        <div className="flex items-start justify-between">
          <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Total Bandwidth
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Gauge className="h-4 w-4" />
          </div>
        </div>
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              {snapshot.bandwidthGb.toFixed(2).replace(".", ",")} GB
            </span>
            <span className="text-xs font-medium text-slate-400">
              {bandwidthPercent}% dari {snapshot.bandwidthQuotaGb} GB
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-amber-500"
              style={{ width: `${bandwidthPercent}%` }}
            />
          </div>
        </div>
      </Card>

      {/* Card 3: Permintaan HTTP */}
      <Card className="flex h-[132px] flex-col justify-between p-4">
        <div className="flex items-start justify-between">
          <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Permintaan HTTP
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <Cloud className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-auto flex items-baseline justify-between">
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            {snapshot.httpRequests}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>{snapshot.httpSuccessRate}</span>
          </span>
        </div>
        <span className="text-xs text-slate-400">{snapshot.httpAnomalyNote}</span>
      </Card>

      {/* Card 4: Waktu Respons Rata-rata */}
      <Card className="flex h-[132px] flex-col justify-between p-4">
        <div className="flex items-start justify-between">
          <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Waktu Respons
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Timer className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-auto flex items-baseline justify-between">
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            {snapshot.avgResponseMs} ms
          </span>
          <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
            <ArrowDown className="h-3 w-3" />
            <span>{snapshot.responseDeltaMs}</span>
          </span>
        </div>
        <span className="text-xs text-slate-400">{snapshot.latencyBreakdown}</span>
      </Card>
    </div>
  );
}
