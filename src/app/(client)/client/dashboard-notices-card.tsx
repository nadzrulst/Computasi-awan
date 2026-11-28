import { Database, Info, LifeBuoy, type LucideIcon } from "lucide-react";
import { Btn, Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { ClientDashboardNotice, ClientDashboardNoticeTone } from "@/types";

const NOTICE_STYLES: Record<
  ClientDashboardNoticeTone,
  { icon: LucideIcon; borderClass: string; iconClass: string }
> = {
  info: { icon: Info, borderClass: "border-blue-400", iconClass: "text-blue-600" },
  neutral: { icon: Database, borderClass: "border-slate-300", iconClass: "text-slate-500" },
};

export function DashboardNoticesCard({
  notices,
  onOpenTicket,
}: {
  notices: ClientDashboardNotice[];
  onOpenTicket: () => void;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
        <h2 className="font-semibold text-slate-900">Pemberitahuan Sistem</h2>
        <span className="text-[11px] text-slate-500">Pusat Informasi</span>
      </div>

      <div className="flex flex-col gap-2 px-5">
        {notices.map((notice) => {
          const style = NOTICE_STYLES[notice.tone];
          const Icon = style.icon;
          return (
            <div
              key={notice.id}
              className={cn(
                "flex items-start gap-2.5 rounded-lg border-l-2 bg-slate-50 p-3",
                style.borderClass,
              )}
            >
              <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", style.iconClass)} />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800">{notice.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{notice.detail}</p>
                <p className="mt-1 text-[10px] text-slate-400">{notice.time}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3">
        <span className="text-[11px] text-slate-500">Butuh bantuan teknis darurat?</span>
        <Btn variant="outline" onClick={onOpenTicket} className="h-7 px-2.5 text-[11px]">
          <LifeBuoy className="h-3.5 w-3.5" />
          Buka Tiket
        </Btn>
      </div>
    </Card>
  );
}
