import { CheckCircle2, Globe, MessageSquareText, Play, XCircle } from "lucide-react";
import { Badge, EmptyState } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { cn, formatRupiah, formatTanggal } from "@/lib/utils";
import type { AdminHostingOrder } from "@/types";
import {
  HOSTING_ORDER_STATUS_BADGE_TEXT,
  HOSTING_ORDER_STATUS_LABELS,
} from "./hosting-order-utils";

export function HostingOrderTable({
  orders,
  provisioningOrderId,
  cancellingOrderId,
  onVerifyPayment,
  onProvision,
  onOpenWaInfo,
  onCancel,
}: {
  orders: AdminHostingOrder[];
  provisioningOrderId?: number;
  cancellingOrderId?: number;
  onVerifyPayment: (order: AdminHostingOrder) => void;
  onProvision: (order: AdminHostingOrder) => void;
  onOpenWaInfo: (order: AdminHostingOrder) => void;
  onCancel: (order: AdminHostingOrder) => void;
}) {
  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Globe}
        title="Belum ada pesanan yang cocok"
        desc="Ubah kata kunci pencarian, pilih filter lain, atau catat pesanan baru dari WhatsApp."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1080px] text-left text-sm">
        <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
          <tr>
            <th className="px-5 py-3 font-semibold">Kode order</th>
            <th className="px-5 py-3 font-semibold">Pelanggan &amp; WA</th>
            <th className="px-5 py-3 font-semibold">Domain &amp; paket</th>
            <th className="px-5 py-3 font-semibold">Total</th>
            <th className="px-5 py-3 font-semibold">Bukti transfer WA</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {orders.map((order) => (
            <tr
              key={order.id}
              className={cn(
                "transition-colors hover:bg-slate-50/70",
                provisioningOrderId === order.id && "bg-blue-50/60 hover:bg-blue-50/80",
                cancellingOrderId === order.id && "bg-red-50/70 hover:bg-red-50/80",
              )}
            >
              <td className="px-5 py-4 whitespace-nowrap">
                <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-medium text-slate-800">
                  {order.orderCode}
                </span>
                <p className="mt-1 text-xs text-slate-400">{formatTanggal(order.orderedAt)}</p>
              </td>
              <td className="px-5 py-4">
                <p className="font-semibold text-slate-900">{order.customerName}</p>
                <p className="mt-0.5 font-mono text-xs text-slate-500">{order.customerWhatsapp}</p>
                <p className="text-xs text-slate-400">{order.customerEmail}</p>
              </td>
              <td className="px-5 py-4">
                <p className="font-semibold text-slate-900">{order.domain}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Paket {order.packageName} · {order.periodMonths} bulan
                  {order.panelUsername ? ` · ${order.panelUsername}` : ""}
                </p>
              </td>
              <td className="px-5 py-4 font-bold whitespace-nowrap text-slate-900 tabular-nums">
                {formatRupiah(order.total)}
              </td>
              <td className="max-w-60 px-5 py-4">
                <p
                  className={cn(
                    "text-xs font-semibold",
                    order.isPaid ? "text-emerald-700" : "text-amber-700",
                  )}
                >
                  {order.isPaid ? "Bukti WA terverifikasi" : "Belum terverifikasi"}
                </p>
                {order.paymentProofNote && (
                  <p className="mt-0.5 text-xs text-slate-500">{order.paymentProofNote}</p>
                )}
              </td>
              <td className="px-5 py-4 whitespace-nowrap">
                <Badge status={HOSTING_ORDER_STATUS_LABELS[order.status]}>
                  {HOSTING_ORDER_STATUS_BADGE_TEXT[order.status]}
                </Badge>
              </td>
              <td className="px-5 py-4">
                <div className="flex flex-wrap justify-end gap-1.5">
                  {order.status === "waiting_payment" && (
                    <>
                      <Button
                        aria-label={`Verifikasi bukti WA ${order.orderCode}`}
                        onClick={() => onVerifyPayment(order)}
                        size="sm"
                        variant="outline"
                      >
                        <CheckCircle2 aria-hidden="true" />
                        Verifikasi WA
                      </Button>
                      <Button
                        aria-label={`Batalkan pesanan ${order.orderCode}`}
                        onClick={() => onCancel(order)}
                        size="sm"
                        variant="destructive"
                      >
                        <XCircle aria-hidden="true" />
                        Batalkan
                      </Button>
                    </>
                  )}
                  {order.status === "waiting_provision" && (
                    <>
                      <Button
                        aria-label={`Approve dan provision ${order.orderCode}`}
                        onClick={() => onProvision(order)}
                        size="sm"
                      >
                        <Play aria-hidden="true" />
                        Approve &amp; Provision
                      </Button>
                      <Button
                        aria-label={`Batalkan pesanan ${order.orderCode}`}
                        onClick={() => onCancel(order)}
                        size="sm"
                        variant="destructive"
                      >
                        <XCircle aria-hidden="true" />
                        Batalkan
                      </Button>
                    </>
                  )}
                  {order.status === "active" && (
                    <Button
                      aria-label={`Salin dan kirim info akun WA ${order.domain}`}
                      className="border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                      onClick={() => onOpenWaInfo(order)}
                      size="sm"
                      variant="outline"
                    >
                      <MessageSquareText aria-hidden="true" />
                      Info Akun WA
                    </Button>
                  )}
                  {order.status === "cancelled" && order.cancellationReason && (
                    <span className="text-xs text-slate-400">Dibatalkan</span>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
