import {
  Activity,
  ArrowLeftRight,
  FolderOpen,
  Gauge,
  Globe2,
  HardDrive,
  type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import type {
  ClientHostingPerformanceLevel,
  ClientHostingResourceKind,
  ClientHostingServiceDetail,
} from "@/types";

const RESOURCE_STYLES: Record<
  ClientHostingResourceKind,
  { icon: LucideIcon; iconClass: string; progressClass: string }
> = {
  disk: {
    icon: HardDrive,
    iconClass: "text-blue-600",
    progressClass: "[&::-webkit-progress-value]:bg-blue-500 [&::-moz-progress-bar]:bg-blue-500",
  },
  bandwidth: {
    icon: ArrowLeftRight,
    iconClass: "text-emerald-600",
    progressClass:
      "[&::-webkit-progress-value]:bg-emerald-500 [&::-moz-progress-bar]:bg-emerald-500",
  },
  domains: {
    icon: Globe2,
    iconClass: "text-amber-600",
    progressClass: "[&::-webkit-progress-value]:bg-amber-500 [&::-moz-progress-bar]:bg-amber-500",
  },
  inodes: {
    icon: FolderOpen,
    iconClass: "text-slate-600",
    progressClass: "[&::-webkit-progress-value]:bg-slate-500 [&::-moz-progress-bar]:bg-slate-500",
  },
};

const BAR_HEIGHTS: Record<ClientHostingPerformanceLevel, string> = {
  1: "h-1",
  2: "h-2",
  3: "h-4",
  4: "h-6",
  5: "h-8",
};

const numberFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

export function HostingResourceCard({ service }: { service: ClientHostingServiceDetail }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
            <Gauge className="h-4 w-4" />
          </span>
          <h2 className="font-semibold text-slate-900">Penggunaan Resource Server</h2>
        </div>
        <span className="text-[11px] text-slate-500">Sinkron: Realtime</span>
      </div>

      <div className="space-y-4 p-5">
        {service.resources.map((resource) => {
          const style = RESOURCE_STYLES[resource.kind];
          const Icon = style.icon;
          const limitLabel =
            resource.limit === null
              ? resource.kind === "bandwidth"
                ? "Unmetered"
                : "Unlimited"
              : `${numberFormatter.format(resource.limit)} ${resource.unit === "GB" ? "GB" : ""}`.trim();

          return (
            <div key={resource.kind} className="space-y-2">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                  <Icon className={cn("h-3.5 w-3.5", style.iconClass)} />
                  {resource.label}
                </span>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  <span className="font-semibold text-slate-800">
                    {numberFormatter.format(resource.used)}
                  </span>{" "}
                  / {limitLabel}
                  {resource.limit !== null && ` (${resource.usagePercent}%)`}
                </span>
              </div>
              <progress
                className={cn(
                  "h-2 w-full overflow-hidden rounded-full [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-slate-100 [&::-webkit-progress-value]:rounded-full",
                  style.progressClass,
                )}
                max={100}
                value={resource.usagePercent}
                aria-label={resource.label}
              />
            </div>
          );
        })}

        <div className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 p-4">
          <div>
            <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
              Performa CPU &amp; RAM
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
              <Activity className="h-4 w-4 text-emerald-600" />
              {service.performance.status === "optimal" ? "Optimal" : "Perlu Perhatian"} (
              {service.performance.loadAverage} Load Avg)
            </p>
          </div>
          <div className="flex h-8 w-24 shrink-0 items-end gap-1" aria-hidden="true">
            {service.performance.history.map((level, index) => (
              <span
                key={`${level}-${index}`}
                className={cn("flex-1 rounded-sm bg-emerald-500/70", BAR_HEIGHTS[level])}
              />
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
