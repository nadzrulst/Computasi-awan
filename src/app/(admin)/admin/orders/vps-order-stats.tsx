import { Card } from "@/components/ui";
import { cn, formatRupiah } from "@/lib/utils";
import type { AdminVpsOrder } from "@/types";

export function VpsOrderStats({ orders }: { orders: AdminVpsOrder[] }) {
  const pendingCount = orders.filter((order) => order.status === "pending").length;
  const activeOrders = orders.filter((order) => order.status === "active");
  const monthlyRevenue = activeOrders.reduce((sum, order) => sum + order.total, 0);

  const stats = [
    {
      label: "Total Pesanan",
      value: String(orders.length),
      borderColor: "border-l-blue-500",
    },
    {
      label: "Menunggu Aktivasi",
      value: String(pendingCount),
      borderColor: "border-l-amber-500",
      valueColor: "text-amber-700",
    },
    {
      label: "VPS Aktif",
      value: String(activeOrders.length),
      borderColor: "border-l-emerald-500",
      valueColor: "text-emerald-700",
    },
    {
      label: "Pendapatan Bulanan",
      value: formatRupiah(monthlyRevenue),
      borderColor: "border-l-slate-500",
    },
  ];

  return (
    <section
      aria-label="Ringkasan pesanan VPS RDP"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => (
        <Card key={stat.label} className={cn("border-l-4 p-4 sm:p-5", stat.borderColor)}>
          <p className="text-sm font-medium text-slate-500">{stat.label}</p>
          <p
            className={cn(
              "mt-2 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl",
              stat.valueColor ?? "text-slate-900",
            )}
          >
            {stat.value}
          </p>
        </Card>
      ))}
    </section>
  );
}
