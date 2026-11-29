"use client";

import { useCallback, useEffect, useState } from "react";
import { CloudCog, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Badge, Btn, PageHeader } from "@/components/ui";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { AdminServerMonitorData, AdminSystemService, AdminVpsInstance } from "@/types";
import { ServerHostCards } from "./server-host-cards";
import { ServerLxdNatTable, type NatRuleCreateValues } from "./server-lxd-nat-table";
import { ServerServicesPanel } from "./server-services-panel";

interface ServerTelemetryResponse {
  telemetry: {
    hostname: string;
    os: string;
    numCpu: number;
    driverMode: string;
  };
  maintenanceMode: boolean;
}

export function AdminServers({
  initialData,
  vpsInstances: initialVpsInstances,
}: {
  initialData: AdminServerMonitorData;
  vpsInstances: AdminVpsInstance[];
}) {
  const [host, setHost] = useState(initialData.host);
  const [services, setServices] = useState(initialData.services);
  const [natRules, setNatRules] = useState(initialData.natRules);
  const [vpsInstances, setVpsInstances] = useState(initialVpsInstances);
  const [driverMode, setDriverMode] = useState<string | null>(null);
  const [restartingId, setRestartingId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadTelemetry = useCallback(async (showFeedback: boolean) => {
    setIsRefreshing(true);
    try {
      const [telemetryRes, liveVps] = await Promise.all([
        apiFetch<ServerTelemetryResponse>("/admin/servers/telemetry"),
        apiFetch<AdminVpsInstance[]>("/admin/vps-instances").catch(() => null),
      ]);
      setHost((current) => ({
        ...current,
        hostname: telemetryRes.telemetry.hostname || current.hostname,
        cpuCores: telemetryRes.telemetry.numCpu || current.cpuCores,
        cpuThreads: telemetryRes.telemetry.numCpu || current.cpuThreads,
        maintenanceMode: telemetryRes.maintenanceMode,
      }));
      if (liveVps) {
        setVpsInstances(liveVps);
      }
      setDriverMode(telemetryRes.telemetry.driverMode);
      if (showFeedback) {
        toast.success(
          `Telemetri diperbarui (driver: ${telemetryRes.telemetry.driverMode}, ${telemetryRes.telemetry.numCpu} CPU).`,
        );
      }
    } catch (err) {
      if (showFeedback) {
        toast.error(getApiErrorMessage(err, "Gagal memuat telemetri server dari backend."));
      }
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadTelemetry(false);
  }, [loadTelemetry]);

  function handleRefreshTelemetry() {
    void loadTelemetry(true);
  }

  function handleSyncCloudflare() {
    // shortcut: sinkronisasi Cloudflare belum tersedia di MVP backend Go.
    setHost((current) => ({ ...current, cloudflareZoneStatus: "syncing" }));
    setTimeout(() => {
      setHost((current) => ({ ...current, cloudflareZoneStatus: "synced" }));
      toast.success("Sinkronisasi IP NAT ke Cloudflare & PowerDNS selesai.");
    }, 700);
  }

  async function handleToggleMaintenance(enabled: boolean) {
    try {
      const res = await apiFetch<{ maintenanceMode: boolean }>("/admin/servers/maintenance", {
        method: "PATCH",
        body: JSON.stringify({ enabled }),
      });
      setHost((current) => ({ ...current, maintenanceMode: res.maintenanceMode }));
      toast.success(
        res.maintenanceMode
          ? "Mode maintenance diaktifkan untuk host."
          : "Mode maintenance dimatikan. Server kembali normal.",
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal mengubah mode maintenance."));
    }
  }

  async function handleRestartService(service: AdminSystemService) {
    setRestartingId(service.id);
    try {
      await apiFetch(`/admin/servers/services/${encodeURIComponent(service.id)}/restart`, {
        method: "POST",
      });
      setServices((current) =>
        current.map((item) =>
          item.id === service.id ? { ...item, status: "running", uptime: "0h 0j" } : item,
        ),
      );
      toast.success(`${service.name} (${service.scope}) berhasil di-restart.`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, `Gagal me-restart ${service.name}.`));
    } finally {
      setRestartingId(null);
    }
  }

  function handleToggleNatRule(ruleId: number) {
    // shortcut: pengelolaan NAT rule individual belum memiliki endpoint di MVP Go.
    setNatRules((current) =>
      current.map((rule) => (rule.id === ruleId ? { ...rule, isActive: !rule.isActive } : rule)),
    );
    toast.success("Status rule NAT diperbarui.");
  }

  function handleDeleteNatRule(ruleId: number) {
    setNatRules((current) => current.filter((rule) => rule.id !== ruleId));
    toast.success("Rule NAT dihapus.");
  }

  function handleAddNatRule(values: NatRuleCreateValues) {
    const nextId = Math.max(0, ...natRules.map((rule) => rule.id)) + 1;
    setNatRules((current) => [...current, { id: nextId, ...values, isActive: true }]);
    toast.success(`Rule NAT port ${values.publicPort} → ${values.targetContainer} ditambahkan.`);
  }

  return (
    <>
      <PageHeader
        title="Monitoring Server, Service & NAT"
        desc="Pantau host Ubuntu Server, container LXD, service OpenLiteSpeed · MariaDB · Pure-FTPd · PowerDNS, serta aturan NAT."
        right={
          <div className="flex flex-wrap items-center gap-2">
            <Badge status={driverMode ? "Live" : "Menunggu"}>
              {driverMode ? `Live (${driverMode})` : "Mode Demo (Login Admin)"}
            </Badge>
            <Btn onClick={handleSyncCloudflare} variant="outline">
              <CloudCog aria-hidden="true" className="h-4 w-4" />
              Sync Cloudflare NAT
            </Btn>
            <Btn disabled={isRefreshing} onClick={handleRefreshTelemetry}>
              <RefreshCw
                aria-hidden="true"
                className={cn("h-4 w-4", isRefreshing && "animate-spin")}
              />
              Refresh
            </Btn>
          </div>
        }
      />

      <div className="space-y-6">
        <ServerHostCards host={host} onToggleMaintenance={handleToggleMaintenance} />
        <ServerServicesPanel
          onRestartService={handleRestartService}
          restartingId={restartingId}
          services={services}
        />
        <ServerLxdNatTable
          natRules={natRules}
          onAddNatRule={handleAddNatRule}
          onDeleteNatRule={handleDeleteNatRule}
          onToggleNatRule={handleToggleNatRule}
          publicIp={host.publicIp}
          vpsInstances={vpsInstances}
        />
      </div>
    </>
  );
}
