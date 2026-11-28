import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { AdminDashboardMetric } from "@/types";

const directionIcons = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  steady: Minus,
};

export function AdminMetricCard({
  metric,
  icon: Icon,
}: {
  metric: AdminDashboardMetric;
  icon: LucideIcon;
}) {
  const DirectionIcon = directionIcons[metric.changeDirection];

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{metric.label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{metric.value}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Icon aria-hidden="true" className="h-5 w-5" />
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs">
        <span
          className={cn(
            "inline-flex items-center gap-0.5 font-semibold",
            metric.changeDirection === "up" && "text-emerald-700",
            metric.changeDirection === "down" && "text-red-700",
            metric.changeDirection === "steady" && "text-slate-600",
          )}
        >
          <DirectionIcon aria-hidden="true" className="h-3.5 w-3.5" />
          {metric.change}
        </span>
        <span className="text-slate-400">{metric.comparison}</span>
      </div>
    </Card>
  );
}
