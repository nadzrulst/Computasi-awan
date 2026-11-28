"use client";

import { useState } from "react";
import { CloudCog, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Btn, PageHeader } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { AdminServerMonitorData, AdminSystemService, AdminVpsInstance } from "@/types";
import { ServerHostCards } from "./server-host-cards";
import { ServerLxdNatTable, type NatRuleCreateValues } from "./server-lxd-nat-table";
import { ServerServicesPanel } from "./server-services-panel";

export function AdminServers({
  initialData,
  vpsInstances,
}: {
  initialData: AdminServerMonitorData;
  vpsInstances: AdminVpsInstance[];
}) {
  const [host, setHost] = useState(initialData.host);
  const [services, setServices] = useState(initialData.services);
  const [natRules, setNatRules] = useState(initialData.natRules);
  const [restartingId, setRestartingId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  function handleRefreshTelemetry() {
    // TODO backend: GET /api/admin/servers/telemetry
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("Telemetri host Ubuntu Server & LXD diperbarui.");
    }, 500);
  }

  function handleSyncCloudflare() {
    // TODO backend: POST /api/admin/servers/cloudflare-sync
    setHost((current) => ({ ...current, cloudflareZoneStatus: "syncing" }));
    setTimeout(() => {
      setHost((current) => ({ ...current, cloudflareZoneStatus: "synced" }));
      toast.success("Sinkronisasi IP NAT ke Cloudflare & PowerDNS selesai.");
    }, 700);
  }

  function handleToggleMaintenance(enabled: boolean) {
    // TODO backend: PATCH /api/admin/servers/maintenance
    setHost((current) => ({ ...current, maintenanceMode: enabled }));
    toast.success(
      enabled
        ? "Mode maintenance diaktifkan untuk host."
        : "Mode maintenance dimatikan. Server kembali normal.",
    );
  }

  function handleRestartService(service: AdminSystemService) {
    // TODO backend: POST /api/admin/servers/services/:id/restart
    setRestartingId(service.id);
    setTimeout(() => {
      setServices((current) =>
        current.map((item) =>
          item.id === service.id ? { ...item, status: "running", uptime: "0h 0j" } : item,
        ),
      );
      setRestartingId(null);
      toast.success(`${service.name} (${service.scope}) berhasil di-restart.`);
    }, 650);
  }

  function handleToggleNatRule(ruleId: number) {
    // TODO backend: PATCH /api/admin/servers/nat-rules/:id
    setNatRules((current) =>
      current.map((rule) => (rule.id === ruleId ? { ...rule, isActive: !rule.isActive } : rule)),
    );
    toast.success("Status rule NAT diperbarui.");
  }

  function handleDeleteNatRule(ruleId: number) {
    // TODO backend: DELETE /api/admin/servers/nat-rules/:id
    setNatRules((current) => current.filter((rule) => rule.id !== ruleId));
    toast.success("Rule NAT dihapus.");
  }

  function handleAddNatRule(values: NatRuleCreateValues) {
    // TODO backend: POST /api/admin/servers/nat-rules
    const nextId = Math.max(0, ...natRules.map((rule) => rule.id)) + 1;
    setNatRules((current) => [...current, { id: nextId, ...values, isActive: true }]);
    toast.success(`Rule NAT port ${values.publicPort} → ${values.targetContainer} ditambahkan.`);
  }

  return (
    <>
      <PageHeader
        title="Monitoring Server, Service & NAT"
        desc="Pantau host Ubuntu Server (6 Core · 12 GB RAM · 120 GB), container LXD, service OpenLiteSpeed · MariaDB · Pure-FTPd · PowerDNS, serta aturan NAT."
        right={
          <div className="flex flex-wrap gap-2">
            <Btn onClick={handleSyncCloudflare} variant="outline">
              <CloudCog aria-hidden="true" className="h-4 w-4" />
              Sync Cloudflare NAT
            </Btn>
            <Btn onClick={handleRefreshTelemetry}>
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
