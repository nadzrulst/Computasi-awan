import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { AdminCustomer } from "@/types";

export function CustomerStats({ customers }: { customers: AdminCustomer[] }) {
  const activeCount = customers.filter((customer) => customer.status === "active").length;
  const hostingCount = customers.filter((customer) => customer.hostingServices.length > 0).length;
  const vpsCount = customers.filter((customer) => customer.vpsOrders.length > 0).length;

  const stats = [
    { label: "Total Pelanggan", value: customers.length, color: "border-l-blue-500" },
    { label: "Akun Aktif", value: activeCount, color: "border-l-emerald-500" },
    { label: "Pakai Shared Hosting", value: hostingCount, color: "border-l-blue-500" },
    { label: "Pakai VPS RDP", value: vpsCount, color: "border-l-amber-500" },
  ];

  return (
    <section aria-label="Ringkasan pelanggan" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className={cn("border-l-4 p-4 sm:p-5", stat.color)}>
          <p className="text-sm font-medium text-slate-500">{stat.label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
            {stat.value}
          </p>
        </Card>
      ))}
    </section>
  );
}
