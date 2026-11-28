import { Badge, Btn, Card, CardHeader } from "@/components/ui";
import { formatRupiah, formatTanggal } from "@/lib/utils";
import type { AdminDashboardOrder } from "@/types";

const orderStatusLabels: Record<AdminDashboardOrder["status"], string> = {
  pending: "Menunggu",
  paid: "Lunas",
  provisioning: "Diproses",
  active: "Aktif",
  expired: "Kedaluwarsa",
  cancelled: "Dibatalkan",
};

export function AdminRecentOrders({ orders }: { orders: AdminDashboardOrder[] }) {
  return (
    <Card>
      <CardHeader
        title="Pesanan Terbaru"
        desc="Transaksi yang masuk ke CloudNova"
        right={
          <Btn className="shrink-0" href="/admin/orders" variant="outline">
            Lihat semua
          </Btn>
        }
      />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="px-5 py-3 font-semibold">No. Pesanan</th>
              <th className="px-5 py-3 font-semibold">Pelanggan</th>
              <th className="px-5 py-3 font-semibold">Produk</th>
              <th className="px-5 py-3 font-semibold">Total</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 font-semibold">Tanggal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr key={order.orderNo} className="transition-colors hover:bg-slate-50/70">
                <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap text-slate-600">
                  {order.orderNo}
                </td>
                <td className="px-5 py-3.5 font-medium whitespace-nowrap text-slate-800">
                  {order.customerName}
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap text-slate-500">
                  {order.productName}
                </td>
                <td className="px-5 py-3.5 font-medium whitespace-nowrap text-slate-700">
                  {formatRupiah(order.amount)}
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <Badge status={orderStatusLabels[order.status]} />
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap text-slate-500">
                  {formatTanggal(order.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
