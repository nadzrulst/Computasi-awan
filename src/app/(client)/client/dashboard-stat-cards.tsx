import Link from "next/link";
import { ArrowRight, Globe, PackageCheck, Receipt, Server, type LucideIcon } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { ClientDashboardMetric, ClientDashboardMetricIcon } from "@/types";

const METRIC_STYLES: Record<ClientDashboardMetricIcon, { icon: LucideIcon; tileClass: string }> = {
  server: { icon: Server, tileClass: "bg-blue-50 text-blue-600" },
  domain: { icon: Globe, tileClass: "bg-slate-100 text-slate-600" },
  billing: { icon: Receipt, tileClass: "bg-emerald-50 text-emerald-600" },
  order: { icon: PackageCheck, tileClass: "bg-amber-50 text-amber-600" },
};

export function DashboardStatCards({ metrics }: { metrics: ClientDashboardMetric[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => {
        const style = METRIC_STYLES[metric.icon];
        const Icon = style.icon;

        return (
          <Card key={metric.id} className="flex flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                  {metric.label}
                </p>
                <div className="mt-1 flex flex-wrap items-baseline gap-2">
                  <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {metric.value}
                  </span>
                  <Badge status={metric.badgeStatus}>{metric.badgeLabel}</Badge>
                </div>
                <p className="mt-1 truncate text-xs text-slate-500">{metric.detail}</p>
              </div>
              <span className={cn("shrink-0 rounded-lg p-2.5", style.tileClass)}>
                <Icon className="h-5 w-5" />
              </span>
            </div>

            <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
              <span className="truncate">{metric.footerLeft}</span>
              {metric.footerRight.href ? (
                <Link
                  href={metric.footerRight.href}
                  className="inline-flex shrink-0 items-center gap-0.5 font-medium text-blue-600 hover:text-blue-700 hover:underline"
                >
                  {metric.footerRight.label}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ) : (
                <span className="shrink-0 text-slate-600 tabular-nums">
                  {metric.footerRight.label}
                </span>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
