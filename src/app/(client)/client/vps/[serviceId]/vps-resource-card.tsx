import { Cpu, HardDrive, MemoryStick, Play, RotateCw, Square } from "lucide-react";
import { Card, CardHeader } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ClientVpsServiceDetail } from "@/types";

function percentOf(used: number, limit: number) {
  if (limit <= 0) return 0;
  return Math.min(100, Math.round((used / limit) * 100));
}

export function VpsResourceCard({
  service,
  powerState,
  onTogglePower,
  onRestart,
}: {
  service: ClientVpsServiceDetail;
  powerState: "running" | "stopped";
  onTogglePower: () => void;
  onRestart: () => void;
}) {
  const ramPct = percentOf(powerState === "running" ? service.ramUsedGb : 0, service.ramGbLimit);
  const diskPct = percentOf(service.diskUsedGb, service.diskGbLimit);

  return (
    <Card>
      <CardHeader title="Kontrol & Resource LXD" desc={`Host node: ${service.hostNode}`} />
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap gap-2">
          <Button onClick={onTogglePower} size="sm" type="button" variant="outline">
            {powerState === "running" ? (
              <>
                <Square aria-hidden="true" />
                Stop VPS
              </>
            ) : (
              <>
                <Play aria-hidden="true" />
                Start VPS
              </>
            )}
          </Button>
          <Button
            disabled={powerState !== "running"}
            onClick={onRestart}
            size="sm"
            type="button"
            variant="outline"
          >
            <RotateCw aria-hidden="true" />
            Restart VPS
          </Button>
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <Cpu aria-hidden="true" className="h-4 w-4 text-blue-600" />
              Limit vCPU
            </span>
            <span className="font-semibold text-slate-900">{service.vcpuLimit} vCore</span>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <MemoryStick aria-hidden="true" className="h-4 w-4 text-emerald-600" />
                Memori RAM
              </span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {powerState === "running" ? service.ramUsedGb : 0} / {service.ramGbLimit} GB (
                {ramPct}%)
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className={cn(
                  "h-full rounded-full",
                  ramPct > 85 ? "bg-red-500" : ramPct > 70 ? "bg-amber-500" : "bg-blue-600",
                )}
                style={{ width: `${ramPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <HardDrive aria-hidden="true" className="h-4 w-4 text-amber-600" />
                Penyimpanan Disk
              </span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {service.diskUsedGb} / {service.diskGbLimit} GB ({diskPct}%)
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className={cn(
                  "h-full rounded-full",
                  diskPct > 85 ? "bg-red-500" : diskPct > 70 ? "bg-amber-500" : "bg-emerald-600",
                )}
                style={{ width: `${diskPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
