import { Card } from "@/components/ui";

export function HostingPackageStats({
  total,
  active,
  inactive,
  accounts,
}: {
  total: number;
  active: number;
  inactive: number;
  accounts: number;
}) {
  const stats = [
    { label: "Total Paket", value: total, color: "border-l-blue-500" },
    { label: "Paket Aktif", value: active, color: "border-l-emerald-500" },
    { label: "Paket Nonaktif", value: inactive, color: "border-l-amber-500" },
    { label: "Akun Terpasang", value: accounts, color: "border-l-slate-400" },
  ];

  return (
    <section aria-label="Ringkasan paket" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className={`border-l-4 p-4 ${stat.color} sm:p-5`}>
          <p className="text-sm font-medium text-slate-500">{stat.label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{stat.value}</p>
        </Card>
      ))}
    </section>
  );
}
