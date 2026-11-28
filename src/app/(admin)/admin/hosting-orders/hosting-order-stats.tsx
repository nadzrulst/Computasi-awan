import { Card } from "@/components/ui";
import { cn, formatRupiah } from "@/lib/utils";
import type { AdminHostingOrder } from "@/types";

export function HostingOrderStats({ orders }: { orders: AdminHostingOrder[] }) {
  const waitingPaymentCount = orders.filter((order) => order.status === "waiting_payment").length;
  const waitingProvisionCount = orders.filter(
    (order) => order.status === "waiting_provision",
  ).length;
  const activeOrders = orders.filter((order) => order.status === "active");
  const activeRevenue = activeOrders.reduce((sum, order) => sum + order.total, 0);

  const stats = [
    {
      label: "Menunggu Bukti WA",
      value: String(waitingPaymentCount),
      borderColor: "border-l-amber-500",
      valueColor: "text-amber-700",
    },
    {
      label: "Siap Provision",
      value: String(waitingProvisionCount),
      borderColor: "border-l-blue-500",
      valueColor: "text-blue-700",
    },
    {
      label: "Hosting Aktif",
      value: String(activeOrders.length),
      borderColor: "border-l-emerald-500",
      valueColor: "text-emerald-700",
    },
    {
      label: "Nilai Order Aktif",
      value: formatRupiah(activeRevenue),
      borderColor: "border-l-slate-500",
    },
  ];

  return (
    <section
      aria-label="Ringkasan pesanan shared hosting"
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
