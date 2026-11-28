import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { AdminHostingAccount } from "@/types";
import { getDaysUntilDue, getHostingAccountStatus } from "./hosting-utils";

export function HostingStats({
  accounts,
  referenceDate,
}: {
  accounts: AdminHostingAccount[];
  referenceDate: string;
}) {
  const activeCount = accounts.filter(
    (account) => getHostingAccountStatus(account, referenceDate) === "active",
  ).length;
  const suspendedCount = accounts.filter(
    (account) => getHostingAccountStatus(account, referenceDate) === "suspended",
  ).length;
  const dueSoonCount = accounts.filter((account) => {
    const daysLeft = getDaysUntilDue(account.dueAt, referenceDate);
    return daysLeft >= 0 && daysLeft <= 7;
  }).length;

  const stats = [
    { label: "Total Akun", value: accounts.length, color: "border-l-blue-500" },
    { label: "Akun Aktif", value: activeCount, color: "border-l-emerald-500" },
    { label: "Ditangguhkan", value: suspendedCount, color: "border-l-red-500" },
    {
      label: "Jatuh Tempo ≤ 7 Hari",
      value: dueSoonCount,
      color: "border-l-amber-500",
      valueColor: "text-amber-700",
    },
  ];

  return (
    <section
      aria-label="Ringkasan akun shared hosting"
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
