import { CheckCircle2, Eye, KeyRound, Play, Server, XCircle } from "lucide-react";
import { Badge, EmptyState } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { cn, formatRupiah, formatTanggal } from "@/lib/utils";
import type { AdminVpsOrder } from "@/types";
import { VPS_ORDER_STATUS_LABELS } from "./vps-order-utils";

export function VpsOrderTable({
  orders,
  activatingOrderId,
  cancellingOrderId,
  onActivate,
  onConfirmPayment,
  onCancel,
  onDetail,
}: {
  orders: AdminVpsOrder[];
  activatingOrderId?: number;
  cancellingOrderId?: number;
  onActivate: (order: AdminVpsOrder) => void;
  onConfirmPayment: (order: AdminVpsOrder) => void;
  onCancel: (order: AdminVpsOrder) => void;
  onDetail: (order: AdminVpsOrder) => void;
}) {
  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Server}
        title="Tidak ada pesanan yang cocok"
        desc="Tidak ada pesanan yang cocok dengan pencarian atau filter ini."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1040px] text-left text-sm">
        <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
          <tr>
            <th className="px-5 py-3 font-semibold">Kode order</th>
            <th className="px-5 py-3 font-semibold">Pelanggan</th>
            <th className="px-5 py-3 font-semibold">Paket</th>
            <th className="px-5 py-3 font-semibold">Total</th>
            <th className="px-5 py-3 font-semibold">Tanggal</th>
            <th className="px-5 py-3 font-semibold">Pembayaran</th>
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
                activatingOrderId === order.id && "bg-blue-50/60 hover:bg-blue-50/80",
                cancellingOrderId === order.id && "bg-red-50/70 hover:bg-red-50/80",
              )}
            >
              <td className="px-5 py-4 whitespace-nowrap">
                <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-medium text-slate-800">
                  {order.orderCode}
                </span>
              </td>
              <td className="px-5 py-4">
                <p className="font-semibold text-slate-900">{order.customerName}</p>
                <p className="mt-0.5 text-xs text-slate-500">{order.customerEmail}</p>
              </td>
              <td className="px-5 py-4">
                <p className="font-medium text-slate-800">{order.packageName}</p>
                <p className="mt-0.5 text-xs text-slate-500">{order.specs}</p>
              </td>
              <td className="px-5 py-4 font-bold whitespace-nowrap text-slate-900 tabular-nums">
                {formatRupiah(order.total)}
              </td>
              <td className="px-5 py-4 whitespace-nowrap text-slate-700">
                {formatTanggal(order.orderedAt)}
              </td>
              <td className="px-5 py-4 whitespace-nowrap">
                <span
                  className={cn(
                    "text-xs font-bold",
                    order.isPaid ? "text-emerald-700" : "text-red-700",
                  )}
                >
                  {order.isPaid ? "Sudah dibayar" : "Belum dibayar"}
                </span>
              </td>
              <td className="px-5 py-4 whitespace-nowrap">
                <Badge status={VPS_ORDER_STATUS_LABELS[order.status]} />
              </td>
              <td className="px-5 py-4">
                <div className="flex flex-wrap justify-end gap-1.5">
                  {order.status === "pending" && (
                    <>
                      {order.isPaid ? (
                        <Button
                          aria-label={`Proses aktivasi ${order.orderCode}`}
                          onClick={() => onActivate(order)}
                          size="sm"
                        >
                          <Play aria-hidden="true" />
                          Proses aktivasi
                        </Button>
                      ) : (
                        <Button
                          aria-label={`Konfirmasi pembayaran ${order.orderCode}`}
                          onClick={() => onConfirmPayment(order)}
                          size="sm"
                          variant="outline"
                        >
                          <CheckCircle2 aria-hidden="true" />
                          Konfirmasi bayar
                        </Button>
                      )}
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
                      aria-label={`Lihat kredensial ${order.orderCode}`}
                      onClick={() => onDetail(order)}
                      size="sm"
                      variant="outline"
                    >
                      <KeyRound aria-hidden="true" />
                      Lihat kredensial
                    </Button>
                  )}
                  {order.status === "cancelled" && (
                    <Button
                      aria-label={`Detail pesanan ${order.orderCode}`}
                      onClick={() => onDetail(order)}
                      size="sm"
                      variant="outline"
                    >
                      <Eye aria-hidden="true" />
                      Detail
                    </Button>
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
