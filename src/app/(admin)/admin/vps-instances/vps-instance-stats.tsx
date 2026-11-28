import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { AdminVpsInstance } from "@/types";
import { getVpsInstanceStatus, HOST_SERVER_CAPACITY } from "./vps-instance-utils";

export function VpsInstanceStats({
  instances,
  referenceDate,
}: {
  instances: AdminVpsInstance[];
  referenceDate: string;
}) {
  const running = instances.filter(
    (item) => getVpsInstanceStatus(item, referenceDate) === "running",
  );
  const pausedOrIssue = instances.filter(
    (item) => getVpsInstanceStatus(item, referenceDate) !== "running",
  );
  const allocatedVcpu = instances.reduce((sum, item) => sum + item.vcpuLimit, 0);
  const allocatedRamGb = instances.reduce((sum, item) => sum + item.ramGbLimit, 0);

  const stats = [
    {
      label: "Total Instance VPS",
      value: String(instances.length),
      sub: `Host: ${HOST_SERVER_CAPACITY.hostname}`,
      borderColor: "border-l-blue-500",
    },
    {
      label: "Sedang Berjalan",
      value: String(running.length),
      sub: "Container / VM aktif",
      borderColor: "border-l-emerald-500",
      valueColor: "text-emerald-700",
    },
    {
      label: "Berhenti / Suspend",
      value: String(pausedOrIssue.length),
      sub: "Butuh pengecekan atau perpanjangan",
      borderColor: "border-l-amber-500",
      valueColor: pausedOrIssue.length > 0 ? "text-amber-700" : "text-slate-900",
    },
    {
      label: "Alokasi Limit LXD",
      value: `${allocatedRamGb} / ${HOST_SERVER_CAPACITY.ramGbTotal} GB`,
      sub: `${allocatedVcpu} / ${HOST_SERVER_CAPACITY.vcpuTotal} vCPU · Host ${HOST_SERVER_CAPACITY.diskGbTotal} GB`,
      borderColor: "border-l-slate-500",
    },
  ];

  return (
    <section
      aria-label="Ringkasan instance VPS"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => (
        <Card key={stat.label} className={cn("border-l-4 p-4 sm:p-5", stat.borderColor)}>
          <p className="text-sm font-medium text-slate-500">{stat.label}</p>
          <p
            className={cn(
              "mt-2 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl",
              stat.valueColor ?? "text-slate-900",
            )}
          >
            {stat.value}
          </p>
          <p className="mt-1 text-xs text-slate-400">{stat.sub}</p>
        </Card>
      ))}
    </section>
  );
}
