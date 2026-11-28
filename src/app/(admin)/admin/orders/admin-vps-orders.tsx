"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Card, PageHeader } from "@/components/ui";
import type { AdminVpsOrder } from "@/types";
import { VpsOrderActivateDialog, type VpsActivationValues } from "./vps-order-activate-dialog";
import { VpsOrderCancelDialog, VpsOrderPayDialog } from "./vps-order-confirm-dialogs";
import { VpsOrderDetailDialog } from "./vps-order-detail-dialog";
import { VpsOrderStats } from "./vps-order-stats";
import { VpsOrderSteps } from "./vps-order-steps";
import { VpsOrderTable } from "./vps-order-table";
import { VpsOrderToolbar } from "./vps-order-toolbar";
import { addOneMonthToDate, type VpsOrderFilter } from "./vps-order-utils";

export function AdminVpsOrders({
  initialOrders,
  referenceDate,
}: {
  initialOrders: AdminVpsOrder[];
  referenceDate: string;
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<VpsOrderFilter>("all");
  const [activateTarget, setActivateTarget] = useState<AdminVpsOrder>();
  const [payTarget, setPayTarget] = useState<AdminVpsOrder>();
  const [cancelTarget, setCancelTarget] = useState<AdminVpsOrder>();
  const [detailTargetId, setDetailTargetId] = useState<number>();

  const detailTarget = useMemo(
    () => orders.find((order) => order.id === detailTargetId),
    [orders, detailTargetId],
  );

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders
      .filter((order) => {
        const matchesQuery =
          order.orderCode.toLowerCase().includes(query) ||
          order.customerName.toLowerCase().includes(query) ||
          order.customerEmail.toLowerCase().includes(query);
        const matchesStatus = statusFilter === "all" || order.status === statusFilter;
        return matchesQuery && matchesStatus;
      })
      .sort((a, b) => {
        const pendingDiff = Number(b.status === "pending") - Number(a.status === "pending");
        if (pendingDiff !== 0) return pendingDiff;
        return b.orderedAt.localeCompare(a.orderedAt);
      });
  }, [orders, search, statusFilter]);

  function confirmPayment() {
    if (!payTarget) return;
    setOrders((current) =>
      current.map((order) => (order.id === payTarget.id ? { ...order, isPaid: true } : order)),
    );
    toast.success(`Pembayaran ${payTarget.orderCode} dikonfirmasi.`);
    setPayTarget(undefined);
  }

  function confirmCancel(reasonLabel: string) {
    if (!cancelTarget) return;
    setOrders((current) =>
      current.map((order) =>
        order.id === cancelTarget.id
          ? { ...order, status: "cancelled", cancellationReason: reasonLabel }
          : order,
      ),
    );
    toast.success(`Pesanan ${cancelTarget.orderCode} dibatalkan (${reasonLabel}).`);
    setCancelTarget(undefined);
  }

  function activateOrder(orderId: number, values: VpsActivationValues) {
    const dueAt = addOneMonthToDate(referenceDate);
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: "active",
              ipAddress: values.ipAddress,
              rdpPort: values.rdpPort,
              windowsUsername: values.windowsUsername,
              windowsPassword: values.windowsPassword,
              serverNode: values.serverNode,
              activatedAt: referenceDate,
              dueAt,
            }
          : order,
      ),
    );
    setActivateTarget(undefined);
    setDetailTargetId(orderId);
    toast.success(
      values.notifyCustomer
        ? "VPS aktif. Draf kredensial & notifikasi siap dikirim ke pelanggan."
        : "VPS aktif. Kredensial berhasil diterbitkan.",
    );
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
        title="Pesanan VPS RDP"
        desc="Antrean aktivasi manual dan riwayat pengiriman kredensial RDP ke pelanggan."
      />

      <div className="space-y-6">
        <VpsOrderStats orders={orders} />
        <VpsOrderSteps isActivating={Boolean(activateTarget)} />
        <Card>
          <VpsOrderToolbar
            onSearchChange={setSearch}
            onStatusFilterChange={setStatusFilter}
            search={search}
            statusFilter={statusFilter}
            totalCount={orders.length}
            visibleCount={visibleOrders.length}
          />
          <VpsOrderTable
            activatingOrderId={activateTarget?.id}
            cancellingOrderId={cancelTarget?.id}
            onActivate={setActivateTarget}
            onCancel={setCancelTarget}
            onConfirmPayment={setPayTarget}
            onDetail={(order) => setDetailTargetId(order.id)}
            orders={visibleOrders}
          />
        </Card>
      </div>

      <VpsOrderActivateDialog
        onActivate={activateOrder}
        onClose={() => setActivateTarget(undefined)}
        order={activateTarget}
      />
      <VpsOrderDetailDialog
        onClose={() => setDetailTargetId(undefined)}
        onCopy={copyText}
        order={detailTarget}
      />
      <VpsOrderPayDialog
        onClose={() => setPayTarget(undefined)}
        onConfirm={confirmPayment}
        order={payTarget}
      />
      <VpsOrderCancelDialog
        onClose={() => setCancelTarget(undefined)}
        onConfirm={confirmCancel}
        order={cancelTarget}
      />
    </>
  );
}
