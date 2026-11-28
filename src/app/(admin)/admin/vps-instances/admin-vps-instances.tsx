"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Btn, Card, PageHeader } from "@/components/ui";
import type { AdminCustomer, AdminVpsInstance } from "@/types";
import { generateHostingPassword } from "../hosting/hosting-utils";
import {
  VpsInstanceExtendDialog,
  VpsInstanceSuspendDialog,
  VpsInstanceTerminateDialog,
} from "./vps-instance-confirm-dialogs";
import {
  VpsInstanceCreateDialog,
  type VpsInstanceCreateValues,
} from "./vps-instance-create-dialog";
import { VpsInstanceDetailDialog } from "./vps-instance-detail-dialog";
import { VpsInstanceStats } from "./vps-instance-stats";
import { VpsInstanceTable } from "./vps-instance-table";
import { VpsInstanceToolbar } from "./vps-instance-toolbar";
import {
  addMonthsToVpsDate,
  getDaysUntilVpsDue,
  getVpsInstanceStatus,
  type VpsInstanceFilter,
} from "./vps-instance-utils";

export function AdminVpsInstances({
  initialInstances,
  customers,
  referenceDate,
}: {
  initialInstances: AdminVpsInstance[];
  customers: AdminCustomer[];
  referenceDate: string;
}) {
  const [instances, setInstances] = useState(initialInstances);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<VpsInstanceFilter>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [detailTargetId, setDetailTargetId] = useState<number>();
  const [extendTarget, setExtendTarget] = useState<AdminVpsInstance>();
  const [suspendTarget, setSuspendTarget] = useState<AdminVpsInstance>();
  const [terminateTarget, setTerminateTarget] = useState<AdminVpsInstance>();

  const detailTarget = useMemo(
    () => instances.find((item) => item.id === detailTargetId),
    [instances, detailTargetId],
  );

  const nextSuggestedPort = useMemo(() => {
    const maxPort = instances.reduce((max, item) => Math.max(max, item.natPort), 2200);
    return maxPort + 1;
  }, [instances]);

  const visibleInstances = useMemo(() => {
    const query = search.trim().toLowerCase();
    return instances.filter((instance) => {
      const matchesQuery =
        instance.containerName.toLowerCase().includes(query) ||
        instance.customerName.toLowerCase().includes(query) ||
        instance.osImage.toLowerCase().includes(query) ||
        instance.internalIp.toLowerCase().includes(query) ||
        String(instance.natPort).includes(query);
      const status = getVpsInstanceStatus(instance, referenceDate);
      const matchesStatus = statusFilter === "all" || status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [instances, referenceDate, search, statusFilter]);

  function handleCreate(values: VpsInstanceCreateValues) {
    // TODO backend: POST /api/admin/vps-instances (lxc launch + limits + proxy nat)
    const nextId = Math.max(0, ...instances.map((item) => item.id)) + 1;
    const created: AdminVpsInstance = {
      id: nextId,
      containerName: values.containerName,
      runtimeType: values.runtimeType,
      osImage: values.osImage,
      customerId: values.customerId,
      customerName: values.customerName,
      customerEmail: values.customerEmail,
      customerWhatsapp: values.customerWhatsapp,
      packageName: values.packageName,
      vcpuLimit: values.vcpuLimit,
      ramGbLimit: values.ramGbLimit,
      diskGbLimit: values.diskGbLimit,
      ramUsedGb: 0.2,
      diskUsedGb: 0.6,
      internalIp: `10.120.44.${100 + nextId}`,
      publicIp: values.publicIp,
      natPort: values.natPort,
      username: values.username,
      password: values.password,
      powerState: "running",
      isSuspended: false,
      startedAt: referenceDate,
      dueAt: addMonthsToVpsDate(referenceDate, values.periodMonths),
    };

    setInstances((current) => [created, ...current]);
    setIsCreateOpen(false);
    setDetailTargetId(created.id);
    toast.success(`Container ${created.containerName} aktif! Info login siap dikirim ke WA.`);
  }

  function handleTogglePower(instance: AdminVpsInstance) {
    // TODO backend: POST /api/admin/vps-instances/:id/power (lxc start / lxc stop)
    const nextState = instance.powerState === "running" ? "stopped" : "running";
    setInstances((current) =>
      current.map((item) =>
        item.id === instance.id
          ? { ...item, powerState: nextState, ramUsedGb: nextState === "running" ? 0.3 : 0 }
          : item,
      ),
    );
    toast.success(
      nextState === "running"
        ? `Container ${instance.containerName} dijalankan (lxc start).`
        : `Container ${instance.containerName} dihentikan (lxc stop).`,
    );
  }

  function handleRestart(instance: AdminVpsInstance) {
    // TODO backend: POST /api/admin/vps-instances/:id/restart (lxc restart)
    toast.success(`Container ${instance.containerName} di-restart (lxc restart).`);
  }

  function handleExtend(instanceId: number, months: number, unsuspend: boolean) {
    // TODO backend: POST /api/admin/vps-instances/:id/extend
    setInstances((current) =>
      current.map((item) => {
        if (item.id !== instanceId) return item;
        const base = getDaysUntilVpsDue(item.dueAt, referenceDate) < 0 ? referenceDate : item.dueAt;
        const reactivate = item.isSuspended && unsuspend;
        return {
          ...item,
          dueAt: addMonthsToVpsDate(base, months),
          isSuspended: reactivate ? false : item.isSuspended,
          powerState: reactivate ? "running" : item.powerState,
        };
      }),
    );
    setExtendTarget(undefined);
    toast.success(`Masa aktif VPS diperpanjang ${months} bulan.`);
  }

  function handleToggleSuspendRequest(instance: AdminVpsInstance) {
    if (!instance.isSuspended) {
      setSuspendTarget(instance);
      return;
    }
    // TODO backend: POST /api/admin/vps-instances/:id/unsuspend
    setInstances((current) =>
      current.map((item) =>
        item.id === instance.id
          ? { ...item, isSuspended: false, powerState: "running", ramUsedGb: 0.3 }
          : item,
      ),
    );
    toast.success(`Container ${instance.containerName} diaktifkan kembali.`);
  }

  function handleConfirmSuspend(instanceId: number, reasonLabel: string) {
    // TODO backend: POST /api/admin/vps-instances/:id/suspend
    setInstances((current) =>
      current.map((item) =>
        item.id === instanceId
          ? { ...item, isSuspended: true, powerState: "stopped", ramUsedGb: 0 }
          : item,
      ),
    );
    setSuspendTarget(undefined);
    toast.success(`Container ditangguhkan (${reasonLabel}).`);
  }

  function handleResetPassword(instance: AdminVpsInstance) {
    // TODO backend: POST /api/admin/vps-instances/:id/reset-password
    const nextPassword = generateHostingPassword();
    setInstances((current) =>
      current.map((item) => (item.id === instance.id ? { ...item, password: nextPassword } : item)),
    );
    toast.success("Password VPS baru dibuat. Segera kirim ke WA pelanggan.");
  }

  function handleTerminate(instanceId: number) {
    // TODO backend: DELETE /api/admin/vps-instances/:id (lxc delete --force)
    setInstances((current) => current.filter((item) => item.id !== instanceId));
    setTerminateTarget(undefined);
    toast.success("Container VPS dihapus permanen dan port NAT dikembalikan ke pool.");
  }

  async function copyText(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} disalin ke clipboard.`);
    } catch {
      toast.info(`${label}: ${value}`);
    }
  }

  return (
    <>
      <PageHeader
        title="Instance VPS Aktif (LXD)"
        desc="Kelola container VPS LXD pada Ubuntu Server: kontrol Start/Stop/Restart, limit CPU/RAM/Disk, port NAT SSH/RDP, perpanjangan, dan kirim kredensial ke WhatsApp."
        right={
          <Btn onClick={() => setIsCreateOpen(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Buat Container VPS
          </Btn>
        }
      />

      <div className="space-y-6">
        <VpsInstanceStats instances={instances} referenceDate={referenceDate} />

        <Card>
          <VpsInstanceToolbar
            onSearchChange={setSearch}
            onStatusFilterChange={setStatusFilter}
            search={search}
            statusFilter={statusFilter}
            totalCount={instances.length}
            visibleCount={visibleInstances.length}
          />
          <VpsInstanceTable
            instances={visibleInstances}
            onCopy={copyText}
            onDetail={(instance) => setDetailTargetId(instance.id)}
            onExtend={setExtendTarget}
            onRestart={handleRestart}
            onTerminate={setTerminateTarget}
            onTogglePower={handleTogglePower}
            onToggleSuspend={handleToggleSuspendRequest}
            referenceDate={referenceDate}
          />
        </Card>
      </div>

      <VpsInstanceCreateDialog
        customers={customers}
        existingContainers={instances.map((item) => item.containerName)}
        nextSuggestedPort={nextSuggestedPort}
        onOpenChange={setIsCreateOpen}
        onSave={handleCreate}
        open={isCreateOpen}
      />
      <VpsInstanceDetailDialog
        instance={detailTarget}
        onClose={() => setDetailTargetId(undefined)}
        onCopy={copyText}
        onResetPassword={handleResetPassword}
        referenceDate={referenceDate}
      />
      <VpsInstanceExtendDialog
        instance={extendTarget}
        onClose={() => setExtendTarget(undefined)}
        onConfirm={handleExtend}
        referenceDate={referenceDate}
      />
      <VpsInstanceSuspendDialog
        instance={suspendTarget}
        onClose={() => setSuspendTarget(undefined)}
        onConfirm={handleConfirmSuspend}
      />
      <VpsInstanceTerminateDialog
        instance={terminateTarget}
        onClose={() => setTerminateTarget(undefined)}
        onConfirm={handleTerminate}
      />
    </>
  );
}
