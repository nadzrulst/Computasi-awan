"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { WaAccountInfoDialog } from "@/components/shared/wa-account-info-dialog";
import { Btn, Card, PageHeader } from "@/components/ui";
import type { AdminCustomer, AdminHostingOrder, WaHostingAccountInfo } from "@/types";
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
import {
  addMonthsIso,
  generateHostingOrderCode,
  orderToWaAccountInfo,
  type HostingOrderFilter,
} from "./hosting-order-utils";

const STATUS_PRIORITY: Record<AdminHostingOrder["status"], number> = {
  waiting_provision: 0,
  waiting_payment: 1,
  active: 2,
  cancelled: 3,
};

export function AdminHostingOrders({
  initialOrders,
  customers,
  referenceDate,
}: {
  initialOrders: AdminHostingOrder[];
  customers: AdminCustomer[];
  referenceDate: string;
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<HostingOrderFilter>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [verifyTarget, setVerifyTarget] = useState<AdminHostingOrder>();
  const [provisionTarget, setProvisionTarget] = useState<AdminHostingOrder>();
  const [cancelTarget, setCancelTarget] = useState<AdminHostingOrder>();
  const [waInfoTarget, setWaInfoTarget] = useState<WaHostingAccountInfo>();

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

  function handleCreateOrder(values: HostingOrderCreateValues) {
    // TODO backend: POST /api/admin/hosting-orders
    const nextId = Math.max(0, ...orders.map((order) => order.id)) + 1;
    const orderCode = generateHostingOrderCode(referenceDate, nextId + 15);
    const created: AdminHostingOrder = {
      id: nextId,
      orderCode,
      customerId: values.customerId,
      customerName: values.customerName,
      customerEmail: values.customerEmail,
      customerWhatsapp: values.customerWhatsapp,
      domain: values.domain,
      packageName: values.packageName,
      periodMonths: values.periodMonths,
      total: values.total,
      orderedAt: referenceDate,
      paymentProofNote: values.paymentProofNote || undefined,
      isPaid: values.isPaid,
      status: values.isPaid ? "waiting_provision" : "waiting_payment",
    };

    setOrders((current) => [created, ...current]);
    setIsCreateOpen(false);
    toast.success(`Pesanan ${orderCode} (${values.domain}) berhasil dicatat.`);
  }

  function handleVerifyPayment(orderId: number, proofNote: string) {
    // TODO backend: POST /api/admin/hosting-orders/:id/verify-wa
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? {
              ...order,
              isPaid: true,
              status: "waiting_provision",
              paymentProofNote: proofNote || "Bukti transfer WA terverifikasi",
            }
          : order,
      ),
    );
    setVerifyTarget(undefined);
    toast.success("Bukti transfer WA terverifikasi. Pesanan siap di-provision.");
  }

  function handleProvision(orderId: number, values: HostingProvisionValues) {
    // TODO backend: POST /api/admin/hosting-orders/:id/provision
    let updatedOrder: AdminHostingOrder | undefined;

    setOrders((current) =>
      current.map((order) => {
        if (order.id !== orderId) return order;
        updatedOrder = {
          ...order,
          status: "active",
          isPaid: true,
          panelUsername: values.panelUsername,
          panelPassword: values.panelPassword,
          clientAreaPassword: values.clientAreaPassword,
          serverIp: values.serverIp,
          homeRoot: values.homeRoot,
          quotaLabel: values.quotaLabel,
          nameserver1: values.nameserver1,
          nameserver2: values.nameserver2,
          panelUrl: values.panelUrl,
          clientAreaUrl: values.clientAreaUrl,
          activatedAt: referenceDate,
          dueAt: addMonthsIso(referenceDate, order.periodMonths),
        };
        return updatedOrder;
      }),
    );

    setProvisionTarget(undefined);
    if (updatedOrder) {
      setWaInfoTarget(orderToWaAccountInfo(updatedOrder));
    }
    toast.success("Akun hosting aktif! Format New Account Info siap dikirim ke WhatsApp.");
  }

  function handleCancelOrder(orderId: number, reasonLabel: string) {
    // TODO backend: POST /api/admin/hosting-orders/:id/cancel
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? { ...order, status: "cancelled", cancellationReason: reasonLabel }
          : order,
      ),
    );
    setCancelTarget(undefined);
    toast.success(`Pesanan dibatalkan (${reasonLabel}).`);
  }

  return (
    <>
      <PageHeader
        title="Pesanan Shared Hosting"
        desc="Verifikasi bukti transfer WhatsApp, jalankan provisioning OpenLiteSpeed + MariaDB + Pure-FTPd + PowerDNS/Cloudflare NAT, lalu kirim Info Akun ke WA."
        right={
          <Btn onClick={() => setIsCreateOpen(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Catat Pesanan WA
          </Btn>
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
