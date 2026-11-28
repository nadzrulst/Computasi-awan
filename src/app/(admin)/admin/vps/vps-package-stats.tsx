import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { AdminVpsPackage } from "@/types";

export function VpsPackageStats({
  packages,
  pendingActivationCount,
}: {
  packages: AdminVpsPackage[];
  pendingActivationCount: number;
}) {
  const activePackages = packages.filter((hostingPackage) => hostingPackage.isActive);
  const availableSlots = activePackages.reduce(
    (total, hostingPackage) =>
      total + Math.max(0, hostingPackage.slotLimit - hostingPackage.activeVpsCount),
    0,
  );
  const stats = [
    { label: "Total Paket VPS", value: packages.length, color: "border-l-blue-500" },
    { label: "Paket Dijual", value: activePackages.length, color: "border-l-emerald-500" },
    { label: "Sisa Slot Tersedia", value: availableSlots, color: "border-l-blue-500" },
    {
      label: "Pesanan Menunggu Aktivasi",
      value: pendingActivationCount,
      color: "border-l-amber-500",
      valueColor: "text-amber-700",
    },
  ];

  return (
    <section aria-label="Ringkasan paket VPS" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className={cn("border-l-4 p-4 sm:p-5", stat.color)}>
          <p className="text-sm font-medium text-slate-500">{stat.label}</p>
          <p
            className={cn(
              "mt-2 text-3xl font-bold tracking-tight",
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
