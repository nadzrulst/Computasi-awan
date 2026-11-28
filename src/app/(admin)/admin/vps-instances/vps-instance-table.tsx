import {
  CalendarPlus,
  Copy,
  MessageSquareText,
  PauseCircle,
  Play,
  RotateCw,
  Server,
  Square,
  Trash2,
} from "lucide-react";
import { Badge, EmptyState } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { cn, formatTanggal } from "@/lib/utils";
import type { AdminVpsInstance } from "@/types";
import {
  getDaysUntilVpsDue,
  getUsageRatio,
  getVpsInstanceStatus,
  VPS_INSTANCE_STATUS_BADGE,
  VPS_INSTANCE_STATUS_TEXT,
} from "./vps-instance-utils";

export function VpsInstanceTable({
  instances,
  referenceDate,
  onDetail,
  onTogglePower,
  onRestart,
  onExtend,
  onToggleSuspend,
  onTerminate,
  onCopy,
}: {
  instances: AdminVpsInstance[];
  referenceDate: string;
  onDetail: (instance: AdminVpsInstance) => void;
  onTogglePower: (instance: AdminVpsInstance) => void;
  onRestart: (instance: AdminVpsInstance) => void;
  onExtend: (instance: AdminVpsInstance) => void;
  onToggleSuspend: (instance: AdminVpsInstance) => void;
  onTerminate: (instance: AdminVpsInstance) => void;
  onCopy: (label: string, value: string) => void;
}) {
  if (instances.length === 0) {
    return (
      <EmptyState
        icon={Server}
        title="Belum ada instance VPS yang cocok"
        desc="Ubah filter pencarian atau buat container LXD baru untuk pelanggan."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1140px] text-left text-sm">
        <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
          <tr>
            <th className="px-5 py-3 font-semibold">Container &amp; OS</th>
            <th className="px-5 py-3 font-semibold">Pelanggan</th>
            <th className="px-5 py-3 font-semibold">Limit &amp; Pemakaian</th>
            <th className="px-5 py-3 font-semibold">Akses NAT</th>
            <th className="px-5 py-3 font-semibold">Jatuh tempo</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {instances.map((instance) => {
            const status = getVpsInstanceStatus(instance, referenceDate);
            const daysLeft = getDaysUntilVpsDue(instance.dueAt, referenceDate);
            const ramPct = getUsageRatio(instance.ramUsedGb, instance.ramGbLimit);
            const diskPct = getUsageRatio(instance.diskUsedGb, instance.diskGbLimit);
            const isLinux = instance.runtimeType === "lxd_linux";
            const accessText = isLinux
              ? `ssh ${instance.username}@${instance.publicIp} -p ${instance.natPort}`
              : `${instance.publicIp}:${instance.natPort}`;

            return (
              <tr key={instance.id} className="transition-colors hover:bg-slate-50/70">
                <td className="px-5 py-4">
                  <p className="font-mono text-sm font-semibold text-slate-900">
                    {instance.containerName}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {instance.osImage} · {isLinux ? "LXD SSH" : "VM RDP"}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <p className="font-semibold text-slate-900">{instance.customerName}</p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">
                    {instance.customerWhatsapp}
                  </p>
                </td>

                <td className="min-w-48 px-5 py-4">
                  <p className="mb-1.5 text-xs font-semibold text-slate-700">
                    {instance.vcpuLimit} vCPU · {instance.packageName}
                  </p>
                  <div className="space-y-2">
                    <div>
                      <div className="mb-0.5 flex justify-between gap-2 text-[11px]">
                        <span className="text-slate-500">RAM</span>
                        <span className="font-medium text-slate-700 tabular-nums">
                          {instance.ramUsedGb} / {instance.ramGbLimit} GB
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            ramPct > 85
                              ? "bg-red-500"
                              : ramPct > 70
                                ? "bg-amber-500"
                                : "bg-blue-500",
                          )}
                          style={{ width: `${ramPct}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="mb-0.5 flex justify-between gap-2 text-[11px]">
                        <span className="text-slate-500">Disk</span>
                        <span className="font-medium text-slate-700 tabular-nums">
                          {instance.diskUsedGb} / {instance.diskGbLimit} GB
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            diskPct > 85
                              ? "bg-red-500"
                              : diskPct > 70
                                ? "bg-amber-500"
                                : "bg-emerald-500",
                          )}
                          style={{ width: `${diskPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-1.5">
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                      {instance.publicIp}:{instance.natPort}
                    </code>
                    <Button
                      aria-label={`Salin perintah akses ${instance.containerName}`}
                      className="h-7 w-7 p-0"
                      onClick={() => onCopy(isLinux ? "Perintah SSH" : "Target RDP", accessText)}
                      size="icon"
                      variant="ghost"
                    >
                      <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">
                    LXD: {instance.internalIp} · {instance.username}
                  </p>
                </td>

                <td className="px-5 py-4 whitespace-nowrap">
                  <p className="font-medium text-slate-800">{formatTanggal(instance.dueAt)}</p>
                  <p
                    className={cn(
                      "mt-0.5 text-xs font-semibold",
                      daysLeft < 0
                        ? "text-red-600"
                        : daysLeft <= 7
                          ? "text-amber-700"
                          : "text-slate-500",
                    )}
                  >
                    {daysLeft < 0 ? `Lewat ${-daysLeft} hari` : `${daysLeft} hari lagi`}
                  </p>
                </td>

                <td className="px-5 py-4 whitespace-nowrap">
                  <Badge status={VPS_INSTANCE_STATUS_BADGE[status]}>
                    {VPS_INSTANCE_STATUS_TEXT[status]}
                  </Badge>
                </td>

                <td className="px-5 py-4">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <Button
                      aria-label={`Info dan kirim WA ${instance.containerName}`}
                      className="border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                      onClick={() => onDetail(instance)}
                      size="sm"
                      variant="outline"
                    >
                      <MessageSquareText aria-hidden="true" />
                      Info WA
                    </Button>

                    {!instance.isSuspended && (
                      <>
                        <Button
                          aria-label={
                            instance.powerState === "running"
                              ? `Hentikan ${instance.containerName}`
                              : `Jalankan ${instance.containerName}`
                          }
                          onClick={() => onTogglePower(instance)}
                          size="sm"
                          variant="outline"
                        >
                          {instance.powerState === "running" ? (
                            <>
                              <Square aria-hidden="true" />
                              Stop
                            </>
                          ) : (
                            <>
                              <Play aria-hidden="true" />
                              Start
                            </>
                          )}
                        </Button>
                        {instance.powerState === "running" && (
                          <Button
                            aria-label={`Restart ${instance.containerName}`}
                            className="h-8 w-8 p-0"
                            onClick={() => onRestart(instance)}
                            size="icon"
                            title="Restart container"
                            variant="outline"
                          >
                            <RotateCw aria-hidden="true" className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </>
                    )}

                    <Button
                      aria-label={`Perpanjang ${instance.containerName}`}
                      onClick={() => onExtend(instance)}
                      size="sm"
                      variant="outline"
                    >
                      <CalendarPlus aria-hidden="true" />
                      Perpanjang
                    </Button>

                    <Button
                      aria-label={
                        instance.isSuspended
                          ? `Aktifkan kembali ${instance.containerName}`
                          : `Tangguhkan ${instance.containerName}`
                      }
                      className={cn(
                        instance.isSuspended
                          ? "border-blue-300 bg-blue-50 text-blue-800 hover:bg-blue-100"
                          : "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100",
                      )}
                      onClick={() => onToggleSuspend(instance)}
                      size="sm"
                      variant="outline"
                    >
                      <PauseCircle aria-hidden="true" />
                      {instance.isSuspended ? "Unsuspend" : "Suspend"}
                    </Button>

                    <Button
                      aria-label={`Hapus permanen ${instance.containerName}`}
                      className="h-8 w-8 p-0"
                      onClick={() => onTerminate(instance)}
                      size="icon"
                      title="Hapus container permanen"
                      variant="destructive"
                    >
                      <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
