import { ArrowUpRight, BarChart3 } from "lucide-react";
import { Card, CardHeader } from "@/components/ui";
import { formatRupiah } from "@/lib/utils";
import type { AdminRevenuePoint } from "@/types";

function getBarHeight(value: number, max: number) {
  const ratio = value / max;
  if (ratio >= 0.85) return "h-40";
  if (ratio >= 0.7) return "h-32";
  if (ratio >= 0.55) return "h-24";
  if (ratio >= 0.4) return "h-20";
  return "h-14";
}

export function AdminRevenueChart({ points }: { points: AdminRevenuePoint[] }) {
  const maxRevenue = Math.max(...points.map((point) => point.revenue));
  const latestRevenue = points[points.length - 1]?.revenue ?? 0;

  return (
    <Card>
      <CardHeader
        title="Pendapatan"
        desc="Performa pemasukan enam bulan terakhir"
        right={
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <BarChart3 aria-hidden="true" className="h-4 w-4" />
          </span>
        }
      />
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Pendapatan bulan ini</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              {formatRupiah(latestRevenue)}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            12,5% dari bulan lalu
          </span>
        </div>

        <div
          aria-label="Grafik pendapatan enam bulan terakhir"
          className="mt-6 grid grid-cols-6 items-end gap-3 border-b border-slate-100 pb-2 sm:gap-5"
          role="img"
        >
          {points.map((point, index) => (
            <div key={point.month} className="flex min-w-0 flex-col items-center gap-2">
              <div className="flex h-40 w-full items-end rounded-t-md bg-slate-50">
                <div
                  className={`w-full rounded-t-md ${getBarHeight(point.revenue, maxRevenue)} ${
                    index === points.length - 1 ? "bg-blue-600" : "bg-blue-200"
                  }`}
                />
              </div>
              <span className="text-xs font-medium text-slate-500">{point.month}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <span className="h-2 w-2 rounded-full bg-blue-600" />
          Pendapatan bulanan
        </div>
      </div>
    </Card>
  );
}
