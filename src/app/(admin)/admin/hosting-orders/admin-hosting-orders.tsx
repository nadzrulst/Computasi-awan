"use client";

import { WaAccountInfoDialog } from "@/components/shared/wa-account-info-dialog";
import { Badge, Btn, Card, PageHeader } from "@/components/ui";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import type { AdminCustomer, AdminHostingOrder, WaHostingAccountInfo } from "@/types";
import { Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  HostingOrderCancelDialog,
  HostingOrderVerifyDialog,
} from "./hosting-order-confirm-dialogs";
import {
  HostingOrderCreateDialog,
  type HostingOrderCreateValues,
} from "./hosting-order-create-dialog";
import {
  HostingOrderProvisionDialog,
  type HostingProvisionValues,
} from "./hosting-order-provision-dialog";
import { HostingOrderStats } from "./hosting-order-stats";
import { HostingOrderTable } from "./hosting-order-table";
import { HostingOrderToolbar } from "./hosting-order-toolbar";
import { orderToWaAccountInfo, type HostingOrderFilter } from "./hosting-order-utils";

const STATUS_PRIORITY: Record<AdminHostingOrder["status"], number> = {
  waiting_provision: 0,
  waiting_payment: 1,
  active: 2,
  cancelled: 3,
};

export function AdminHostingOrders({
  initialOrders,
  customers,
}: {
  initialOrders: AdminHostingOrder[];
  customers: AdminCustomer[];
  referenceDate: string;
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [isLiveBackend, setIsLiveBackend] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<HostingOrderFilter>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [verifyTarget, setVerifyTarget] = useState<AdminHostingOrder>();
  const [provisionTarget, setProvisionTarget] = useState<AdminHostingOrder>();
  const [cancelTarget, setCancelTarget] = useState<AdminHostingOrder>();
  const [waInfoTarget, setWaInfoTarget] = useState<WaHostingAccountInfo>();

  useEffect(() => {
    let cancelled = false;
    apiFetch<AdminHostingOrder[]>("/admin/hosting-orders")
      .then((data) => {
        if (cancelled) return;
        setOrders(data);
        setIsLiveBackend(true);
      })
      .catch(() => {
        if (!cancelled) setIsLiveBackend(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders
      .filter((order) => {
        const matchesQuery =
          order.orderCode.toLowerCase().includes(query) ||
          order.domain.toLowerCase().includes(query) ||
          order.customerName.toLowerCase().includes(query) ||
          order.customerWhatsapp.toLowerCase().includes(query) ||
          order.customerEmail.toLowerCase().includes(query);
        const matchesStatus = statusFilter === "all" || order.status === statusFilter;
        return matchesQuery && matchesStatus;
      })
      .sort((a, b) => {
        const priorityDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
        if (priorityDiff !== 0) return priorityDiff;
        return b.orderedAt.localeCompare(a.orderedAt);
      });
  }, [orders, search, statusFilter]);

  async function handleCreateOrder(values: HostingOrderCreateValues) {
    try {
      const created = await apiFetch<AdminHostingOrder>("/admin/hosting-orders", {
        method: "POST",
        body: JSON.stringify({
          customerName: values.customerName,
          customerEmail: values.customerEmail,
          customerWhatsapp: values.customerWhatsapp,
          domain: values.domain,
          packageName: values.packageName,
          periodMonths: values.periodMonths,
          total: values.total,
          paymentProofNote: values.paymentProofNote,
          isPaid: values.isPaid,
        }),
      });
      setOrders((current) => [created, ...current]);
      setIsLiveBackend(true);
      setIsCreateOpen(false);
      toast.success(`Pesanan ${created.orderCode} (${created.domain}) berhasil dicatat.`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal mencatat pesanan hosting."));
    }
  }

  async function handleVerifyPayment(orderId: number, proofNote: string) {
    try {
      const updated = await apiFetch<AdminHostingOrder>(
        `/admin/hosting-orders/${orderId}/verify-wa`,
        {
          method: "POST",
          body: JSON.stringify({
            proofNote: proofNote || "Bukti transfer WA terverifikasi",
          }),
        },
      );
      setOrders((current) => current.map((order) => (order.id === orderId ? updated : order)));
      setVerifyTarget(undefined);
      toast.success("Bukti transfer WA terverifikasi. Pesanan siap di-provision.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal memverifikasi bukti transfer WA."));
    }
  }

  async function handleProvision(orderId: number, values: HostingProvisionValues) {
    const loadingId = toast.loading(
      `Menjalankan provisioning ${values.panelUsername} di container hosting-server…`,
    );
    try {
      const updated = await apiFetch<AdminHostingOrder>(
        `/admin/hosting-orders/${orderId}/provision`,
        {
          method: "POST",
          body: JSON.stringify({
            panelUsername: values.panelUsername,
            panelPassword: values.panelPassword,
            clientAreaPassword: values.clientAreaPassword,
            serverIp: values.serverIp,
            nameserver1: values.nameserver1,
            nameserver2: values.nameserver2,
          }),
        },
      );
      toast.dismiss(loadingId);
      const merged: AdminHostingOrder = {
        ...updated,
        quotaLabel: updated.quotaLabel ?? values.quotaLabel,
      };
      setOrders((current) => current.map((order) => (order.id === orderId ? merged : order)));
      setProvisionTarget(undefined);
      setWaInfoTarget(orderToWaAccountInfo(merged));
      toast.success("Akun hosting aktif! Format New Account Info siap dikirim ke WhatsApp.");
    } catch (err) {
      toast.dismiss(loadingId);
      toast.error(getApiErrorMessage(err, "Gagal menjalankan provisioning hosting."));
    }
  }

  async function handleCancelOrder(orderId: number, reasonLabel: string) {
    try {
      const updated = await apiFetch<AdminHostingOrder>(`/admin/hosting-orders/${orderId}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason: reasonLabel }),
      });
      setOrders((current) => current.map((order) => (order.id === orderId ? updated : order)));
      setCancelTarget(undefined);
      toast.success(`Pesanan dibatalkan (${reasonLabel}).`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal membatalkan pesanan."));
    }
  }

  return (
    <>
      <PageHeader
        title="Pesanan Shared Hosting"
        desc="Verifikasi bukti transfer WhatsApp, jalankan provisioning OpenLiteSpeed + MariaDB + Pure-FTPd + PowerDNS/Cloudflare NAT, lalu kirim Info Akun ke WA."
        right={
          <div className="flex flex-wrap items-center gap-2">
            <Badge status={isLiveBackend ? "Live" : "Menunggu"}>
              {isLiveBackend ? "Backend Live" : "Mode Demo (Login Admin)"}
            </Badge>
            <Btn onClick={() => setIsCreateOpen(true)}>
              <Plus aria-hidden="true" className="h-4 w-4" />
              Catat Pesanan WA
            </Btn>
          </div>
        }
      />

      <div className="space-y-6">
        <HostingOrderStats orders={orders} />

        <Card>
          <HostingOrderToolbar
            onSearchChange={setSearch}
            onStatusFilterChange={setStatusFilter}
            search={search}
            statusFilter={statusFilter}
            totalCount={orders.length}
            visibleCount={visibleOrders.length}
          />
          <HostingOrderTable
            cancellingOrderId={cancelTarget?.id}
            onCancel={setCancelTarget}
            onOpenWaInfo={(order) => setWaInfoTarget(orderToWaAccountInfo(order))}
            onProvision={setProvisionTarget}
            onVerifyPayment={setVerifyTarget}
            orders={visibleOrders}
            provisioningOrderId={provisionTarget?.id}
          />
        </Card>
      </div>

      <HostingOrderCreateDialog
        customers={customers}
        onOpenChange={setIsCreateOpen}
        onSave={handleCreateOrder}
        open={isCreateOpen}
      />
      <HostingOrderVerifyDialog
        onClose={() => setVerifyTarget(undefined)}
        onConfirm={handleVerifyPayment}
        order={verifyTarget}
      />
      <HostingOrderProvisionDialog
        onClose={() => setProvisionTarget(undefined)}
        onConfirm={handleProvision}
        order={provisionTarget}
        sequence={orders.length + 1}
      />
      <HostingOrderCancelDialog
        onClose={() => setCancelTarget(undefined)}
        onConfirm={handleCancelOrder}
        order={cancelTarget}
      />
      <WaAccountInfoDialog info={waInfoTarget} onClose={() => setWaInfoTarget(undefined)} />
    </>
  );
}
