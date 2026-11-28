import { Cloud, Cpu, HardDrive, MemoryStick, Server, ShieldAlert } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { AdminHostServerInfo } from "@/types";

function barColor(percent: number) {
  if (percent >= 90) return "bg-red-500";
  if (percent >= 75) return "bg-amber-500";
  return "bg-blue-600";
}

export function ServerHostCards({
  host,
  onToggleMaintenance,
}: {
  host: AdminHostServerInfo;
  onToggleMaintenance: (enabled: boolean) => void;
}) {
  const ramPercent = Math.round((host.ramUsedGb / host.ramTotalGb) * 100);
  const diskPercent = Math.round((host.diskUsedGb / host.diskTotalGb) * 100);

  return (
    <section aria-label="Status host server bare-metal" className="space-y-4">
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Server aria-hidden="true" className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-mono text-base font-bold text-slate-900">{host.hostname}</h2>
                <Badge status={host.maintenanceMode ? "Perhatian" : "Aktif"}>
                  {host.maintenanceMode ? "Maintenance" : "Online"}
                </Badge>
                <Badge status="Normal">{host.lxdVersion}</Badge>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {host.osName} · Storage {host.storageDriver} · IP Publik NAT:{" "}
                <span className="font-mono font-semibold text-slate-700">{host.publicIp}</span> ·
                Uptime {host.uptime}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
            <ShieldAlert
              aria-hidden="true"
              className={cn("h-4 w-4", host.maintenanceMode ? "text-amber-600" : "text-slate-400")}
            />
            <div className="text-xs">
              <p className="font-semibold text-slate-700">Mode Maintenance</p>
              <p className="text-slate-500">
                {host.maintenanceMode ? "Order baru ditahan" : "Normal menerima layanan"}
              </p>
            </div>
            <Switch
              aria-label="Aktifkan mode maintenance host"
              checked={host.maintenanceMode}
              onCheckedChange={onToggleMaintenance}
            />
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold tracking-wide uppercase">CPU Host</span>
            <Cpu aria-hidden="true" className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {host.cpuUsagePercent}%
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {host.cpuCores} Core / {host.cpuThreads} Thread fisik
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className={cn("h-full rounded-full", barColor(host.cpuUsagePercent))}
              style={{ width: `${host.cpuUsagePercent}%` }}
            />
          </div>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold tracking-wide uppercase">RAM Fisik</span>
            <MemoryStick aria-hidden="true" className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {host.ramUsedGb} / {host.ramTotalGb} GB
          </p>
          <p className="mt-0.5 text-xs text-slate-500">{ramPercent}% terpakai (LXD cgroups)</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className={cn("h-full rounded-full", barColor(ramPercent))}
              style={{ width: `${ramPercent}%` }}
            />
          </div>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold tracking-wide uppercase">SSD Host</span>
            <HardDrive aria-hidden="true" className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {host.diskUsedGb} / {host.diskTotalGb} GB
          </p>
          <p className="mt-0.5 text-xs text-slate-500">{diskPercent}% terpakai (Btrfs thin pool)</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className={cn("h-full rounded-full", barColor(diskPercent))}
              style={{ width: `${diskPercent}%` }}
            />
          </div>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold tracking-wide uppercase">
              DNS &amp; Cloudflare
            </span>
            <Cloud aria-hidden="true" className="h-4 w-4 text-blue-600" />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge status={host.powerDnsStatus === "online" ? "Aktif" : "Perhatian"}>
              PowerDNS {host.powerDnsStatus === "online" ? "Online" : "Degraded"}
            </Badge>
            <Badge status={host.cloudflareZoneStatus === "synced" ? "Aktif" : "Diproses"}>
              CF {host.cloudflareZoneStatus === "synced" ? "Synced" : "Syncing"}
            </Badge>
          </div>
          <p className="mt-2.5 font-mono text-xs text-slate-500">
            ns1.cloudnova.id · ns2.cloudnova.id
          </p>
        </Card>
      </div>
    </section>
  );
}
