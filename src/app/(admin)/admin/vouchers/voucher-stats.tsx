import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { AdminVoucher } from "@/types";
import { getVoucherStatus } from "./voucher-utils";

export function VoucherStats({
  vouchers,
  referenceDate,
}: {
  vouchers: AdminVoucher[];
  referenceDate: string;
}) {
  const activeCount = vouchers.filter(
    (voucher) => getVoucherStatus(voucher, referenceDate) === "active",
  ).length;
  const totalUsed = vouchers.reduce((total, voucher) => total + voucher.usedCount, 0);
  const unavailableCount = vouchers.filter((voucher) => {
    const status = getVoucherStatus(voucher, referenceDate);
    return status === "exhausted" || status === "expired";
  }).length;

  const stats = [
    { label: "Total Voucher", value: vouchers.length, color: "border-l-blue-500" },
    { label: "Voucher Berlaku", value: activeCount, color: "border-l-emerald-500" },
    { label: "Total Dipakai", value: totalUsed, color: "border-l-blue-500" },
    {
      label: "Kedaluwarsa / Habis",
      value: unavailableCount,
      color: "border-l-amber-500",
      valueColor: "text-amber-700",
    },
  ];

  return (
    <section
      aria-label="Ringkasan voucher diskon"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => (
        <Card key={stat.label} className={cn("border-l-4 p-4 sm:p-5", stat.color)}>
          <p className="text-sm font-medium text-slate-500">{stat.label}</p>
          <p
            className={cn(
              "mt-2 text-3xl font-bold tracking-tight tabular-nums",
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
