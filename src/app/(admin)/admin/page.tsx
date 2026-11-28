import { Activity, CircleDollarSign, ShoppingCart, Users } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { AdminActivityList } from "./admin-activity-list";
import { AdminMetricCard } from "./admin-metric-card";
import { AdminRecentOrders } from "./admin-recent-orders";
import { AdminRevenueChart } from "./admin-revenue-chart";
import { AdminServiceHealth } from "./admin-service-health";
import { ADMIN_DASHBOARD_DEMO } from "@/types";

const metricIcons = [Users, ShoppingCart, CircleDollarSign, Activity] as const;

export default function Page() {
  return (
    <>
      <PageHeader
        title="Dashboard Admin"
        desc="Pantau bisnis, transaksi, dan kondisi layanan CloudNova."
      />

      <section aria-label="Ringkasan bisnis" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ADMIN_DASHBOARD_DEMO.metrics.map((metric, index) => (
          <AdminMetricCard key={metric.id} metric={metric} icon={metricIcons[index]} />
        ))}
      </section>

      <section
        aria-label="Ringkasan operasional"
        className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]"
      >
        <AdminRevenueChart points={ADMIN_DASHBOARD_DEMO.revenue} />
        <AdminServiceHealth services={ADMIN_DASHBOARD_DEMO.services} />
      </section>

      <section
        aria-label="Aktivitas terbaru"
        className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]"
      >
        <AdminRecentOrders orders={ADMIN_DASHBOARD_DEMO.orders} />
        <AdminActivityList activities={ADMIN_DASHBOARD_DEMO.activities} />
      </section>
    </>
  );
}
