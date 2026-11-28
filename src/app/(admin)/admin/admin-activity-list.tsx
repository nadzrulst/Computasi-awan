import { Badge, Card, CardHeader } from "@/components/ui";
import type { AdminDashboardActivity } from "@/types";

const activityStatusLabels = {
  success: "Berhasil",
  warning: "Perhatian",
  error: "Gagal",
} as const;

export function AdminActivityList({ activities }: { activities: AdminDashboardActivity[] }) {
  return (
    <Card>
      <CardHeader title="Aktivitas Terbaru" desc="Perubahan penting pada sistem" />
      <div className="divide-y divide-slate-100 px-4 sm:px-5">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start justify-between gap-3 py-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-800">{activity.title}</p>
              <p className="mt-1 truncate text-xs text-slate-500">{activity.detail}</p>
              <p className="mt-2 text-xs text-slate-400">{activity.time}</p>
            </div>
            <Badge status={activityStatusLabels[activity.status]} />
          </div>
        ))}
      </div>
    </Card>
  );
}
