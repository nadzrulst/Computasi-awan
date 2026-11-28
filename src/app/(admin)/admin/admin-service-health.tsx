import { Server } from "lucide-react";
import { Badge, Card, CardHeader } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { AdminServiceHealthItem } from "@/types";

const statusLabels = {
  normal: "Normal",
  warning: "Peringatan",
  critical: "Gangguan",
} as const;

const statusBarColors = {
  normal: "bg-emerald-500",
  warning: "bg-amber-500",
  critical: "bg-red-500",
} as const;

function getUsageWidth(percent: number) {
  if (percent >= 90) return "w-full";
  if (percent >= 70) return "w-3/4";
  if (percent >= 45) return "w-1/2";
  if (percent >= 25) return "w-2/5";
  return "w-1/4";
}

export function AdminServiceHealth({ services }: { services: AdminServiceHealthItem[] }) {
  return (
    <Card>
      <CardHeader
        title="Kesehatan Layanan"
        desc="Status infrastruktur saat ini"
        right={<Server aria-hidden="true" className="mt-0.5 h-5 w-5 text-slate-400" />}
      />
      <div className="divide-y divide-slate-100 px-4 sm:px-5">
        {services.map((service) => (
          <div key={service.name} className="py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-800">{service.name}</p>
              <Badge status={statusLabels[service.status]} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-500">
              <span>{service.detail}</span>
              <span className="shrink-0 tabular-nums">{service.usagePercent}%</span>
            </div>
            <div
              aria-label={`Penggunaan ${service.name}: ${service.usagePercent}%`}
              aria-valuemax={100}
              aria-valuemin={0}
              aria-valuenow={service.usagePercent}
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
            >
              <div
                className={cn(
                  "h-full rounded-full",
                  statusBarColors[service.status],
                  getUsageWidth(service.usagePercent),
                )}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500 sm:px-5">
        <span>Uptime rata-rata</span>
        <span className="font-semibold text-slate-700 tabular-nums">99,98%</span>
      </div>
    </Card>
  );
}
