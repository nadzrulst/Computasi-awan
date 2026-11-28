import { RotateCw } from "lucide-react";
import { Badge, Card, CardHeader } from "@/components/ui";
import { Button } from "@/components/ui/button";
import type { AdminSystemService, AdminSystemServiceStatus } from "@/types";

const SERVICE_STATUS_MAP: Record<AdminSystemServiceStatus, { badge: string; label: string }> = {
  running: { badge: "Aktif", label: "Running" },
  degraded: { badge: "Perhatian", label: "Degraded" },
  stopped: { badge: "Gangguan", label: "Stopped" },
};

export function ServerServicesPanel({
  services,
  restartingId,
  onRestartService,
}: {
  services: AdminSystemService[];
  restartingId: string | null;
  onRestartService: (service: AdminSystemService) => void;
}) {
  return (
    <Card>
      <CardHeader
        title="Status Service Stack CloudNova"
        desc="Pantau & restart service inti di host Ubuntu Server dan container hosting-server."
      />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="px-5 py-3 font-semibold">Service</th>
              <th className="px-5 py-3 font-semibold">Lokasi</th>
              <th className="px-5 py-3 font-semibold">Versi &amp; Port</th>
              <th className="px-5 py-3 font-semibold">Memori</th>
              <th className="px-5 py-3 font-semibold">Uptime</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 text-right font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {services.map((service) => {
              const statusMeta = SERVICE_STATUS_MAP[service.status];
              const isRestarting = restartingId === service.id;

              return (
                <tr key={service.id} className="transition-colors hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{service.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{service.role}</p>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
                      {service.scope}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <p className="font-mono text-xs font-medium text-slate-800">
                      {service.version}
                    </p>
                    <p className="font-mono text-[11px] text-slate-400">Port {service.portLabel}</p>
                  </td>
                  <td className="px-5 py-3.5 font-medium whitespace-nowrap text-slate-700 tabular-nums">
                    {service.memoryMb} MB
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-slate-600 tabular-nums">
                    {service.uptime}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <Badge status={statusMeta.badge}>{statusMeta.label}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <Button
                      aria-label={`Restart ${service.name}`}
                      disabled={isRestarting}
                      onClick={() => onRestartService(service)}
                      size="sm"
                      type="button"
                      variant="outline"
                    >
                      <RotateCw
                        aria-hidden="true"
                        className={isRestarting ? "animate-spin" : undefined}
                      />
                      {isRestarting ? "Restarting…" : "Restart"}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
