"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Badge, Btn, Card, PageHeader } from "@/components/ui";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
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
  const [isLiveBackend, setIsLiveBackend] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<VpsInstanceFilter>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [detailTargetId, setDetailTargetId] = useState<number>();
  const [extendTarget, setExtendTarget] = useState<AdminVpsInstance>();
  const [suspendTarget, setSuspendTarget] = useState<AdminVpsInstance>();
  const [terminateTarget, setTerminateTarget] = useState<AdminVpsInstance>();

  useEffect(() => {
    let cancelled = false;
    apiFetch<AdminVpsInstance[]>("/admin/vps-instances")
      .then((data) => {
        if (cancelled) return;
        setInstances(data);
        setIsLiveBackend(true);
      })
      .catch(() => {
        if (!cancelled) setIsLiveBackend(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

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

  async function handleCreate(values: VpsInstanceCreateValues) {
    const loadingId = toast.loading(
      `Menjalankan lxc launch untuk ${values.containerName} di Ubuntu Server…`,
    );
    try {
      const created = await apiFetch<AdminVpsInstance>("/admin/vps-instances", {
        method: "POST",
        body: JSON.stringify({
          containerName: values.containerName,
          runtimeType: values.runtimeType,
          osImage: values.osImage,
          customerName: values.customerName,
          customerEmail: values.customerEmail,
          customerWhatsapp: values.customerWhatsapp,
          packageName: values.packageName,
          vcpuLimit: values.vcpuLimit,
          ramGbLimit: values.ramGbLimit,
          diskGbLimit: values.diskGbLimit,
          natPort: values.natPort,
          username: values.username,
          password: values.password,
          periodMonths: values.periodMonths,
        }),
      });
      toast.dismiss(loadingId);
      setInstances((current) => [created, ...current]);
      setIsLiveBackend(true);
      setIsCreateOpen(false);
      setDetailTargetId(created.id);
      toast.success(`Container ${created.containerName} aktif! Info login siap dikirim ke WA.`);
    } catch (err) {
      toast.dismiss(loadingId);
      toast.error(getApiErrorMessage(err, "Gagal membuat container VPS di backend."));
    }
  }

  async function handleTogglePower(instance: AdminVpsInstance) {
    const action = instance.powerState === "running" ? "stop" : "start";
    const loadingId = toast.loading(
      `${action === "start" ? "Menyalakan" : "Menghentikan"} ${instance.containerName}…`,
    );
    try {
      const res = await apiFetch<{ containerName: string; powerState: "running" | "stopped" }>(
        `/admin/vps-instances/${instance.id}/power`,
        {
          method: "POST",
          body: JSON.stringify({ action }),
        },
      );
      toast.dismiss(loadingId);
      setInstances((current) =>
        current.map((item) =>
          item.id === instance.id
            ? {
                ...item,
                powerState: res.powerState,
                ramUsedGb: res.powerState === "running" ? Math.max(item.ramUsedGb, 0.3) : 0,
              }
            : item,
        ),
      );
      toast.success(
        res.powerState === "running"
          ? `Container ${instance.containerName} dijalankan (lxc start).`
          : `Container ${instance.containerName} dihentikan (lxc stop).`,
      );
    } catch (err) {
      toast.dismiss(loadingId);
      toast.error(getApiErrorMessage(err, "Gagal mengubah status power container."));
    }
  }

  async function handleRestart(instance: AdminVpsInstance) {
    const loadingId = toast.loading(`Me-restart container ${instance.containerName}…`);
    try {
      await apiFetch(`/admin/vps-instances/${instance.id}/restart`, { method: "POST" });
      toast.dismiss(loadingId);
      toast.success(`Container ${instance.containerName} di-restart (lxc restart).`);
    } catch (err) {
      toast.dismiss(loadingId);
      toast.error(getApiErrorMessage(err, "Gagal me-restart container."));
    }
  }

  async function handleExtend(instanceId: number, months: number, unsuspend: boolean) {
    const target = instances.find((item) => item.id === instanceId);
    if (target?.isSuspended && unsuspend) {
      try {
        await apiFetch(`/admin/vps-instances/${instanceId}/power`, {
          method: "POST",
          body: JSON.stringify({ action: "start" }),
        });
      } catch (err) {
        toast.error(getApiErrorMessage(err, "Gagal menyalakan ulang container saat perpanjangan."));
        return;
      }
    }
    // shortcut: backend Go belum punya endpoint /extend; jatuh tempo diperbarui di UI sampai endpoint billing ditambahkan.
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

  async function handleToggleSuspendRequest(instance: AdminVpsInstance) {
    if (!instance.isSuspended) {
      setSuspendTarget(instance);
      return;
    }
    const loadingId = toast.loading(`Mengaktifkan kembali ${instance.containerName}…`);
    try {
      await apiFetch(`/admin/vps-instances/${instance.id}/power`, {
        method: "POST",
        body: JSON.stringify({ action: "start" }),
      });
      toast.dismiss(loadingId);
      setInstances((current) =>
        current.map((item) =>
          item.id === instance.id
            ? { ...item, isSuspended: false, powerState: "running", ramUsedGb: 0.3 }
            : item,
        ),
      );
      toast.success(`Container ${instance.containerName} diaktifkan kembali.`);
    } catch (err) {
      toast.dismiss(loadingId);
      toast.error(getApiErrorMessage(err, "Gagal mengaktifkan kembali container."));
    }
  }

  async function handleConfirmSuspend(instanceId: number, reasonLabel: string) {
    const loadingId = toast.loading("Menghentikan container untuk suspend…");
    try {
      await apiFetch(`/admin/vps-instances/${instanceId}/power`, {
        method: "POST",
        body: JSON.stringify({ action: "stop" }),
      });
      toast.dismiss(loadingId);
      setInstances((current) =>
        current.map((item) =>
          item.id === instanceId
            ? { ...item, isSuspended: true, powerState: "stopped", ramUsedGb: 0 }
            : item,
        ),
      );
      setSuspendTarget(undefined);
      toast.success(`Container ditangguhkan (${reasonLabel}).`);
    } catch (err) {
      toast.dismiss(loadingId);
      toast.error(getApiErrorMessage(err, "Gagal menangguhkan container."));
    }
  }

  async function handleResetPassword(instance: AdminVpsInstance) {
    const nextPassword = generateHostingPassword();
    const loadingId = toast.loading(`Memperbarui password ${instance.username} di LXD…`);
    try {
      await apiFetch(`/admin/vps-instances/${instance.id}/reset-password`, {
        method: "POST",
        body: JSON.stringify({ password: nextPassword }),
      });
      toast.dismiss(loadingId);
      setInstances((current) =>
        current.map((item) =>
          item.id === instance.id ? { ...item, password: nextPassword } : item,
        ),
      );
      toast.success("Password VPS baru diterapkan di container. Segera kirim ke WA pelanggan.");
    } catch (err) {
      toast.dismiss(loadingId);
      toast.error(getApiErrorMessage(err, "Gagal mereset password VPS."));
    }
  }

  async function handleTerminate(instanceId: number) {
    const loadingId = toast.loading("Menghapus container VPS permanen (lxc delete --force)…");
    try {
      await apiFetch(`/admin/vps-instances/${instanceId}`, { method: "DELETE" });
      toast.dismiss(loadingId);
      setInstances((current) => current.filter((item) => item.id !== instanceId));
      setTerminateTarget(undefined);
      toast.success("Container VPS dihapus permanen dan port NAT dikembalikan ke pool.");
    } catch (err) {
      toast.dismiss(loadingId);
      toast.error(getApiErrorMessage(err, "Gagal menghapus container VPS."));
    }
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
          <div className="flex flex-wrap items-center gap-2">
            <Badge status={isLiveBackend ? "Live" : "Menunggu"}>
              {isLiveBackend ? "Backend Live" : "Mode Demo (Login Admin)"}
            </Badge>
            <Btn onClick={() => setIsCreateOpen(true)}>
              <Plus aria-hidden="true" className="h-4 w-4" />
              Buat Container VPS
            </Btn>
          </div>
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
