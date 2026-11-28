import Link from "next/link";
import { Activity, ChevronRight, FileText, Server, Settings, type LucideIcon } from "lucide-react";
import { Card, CardHeader } from "@/components/ui";
import { PANEL_DASHBOARD_DEMO, type PanelInfoIconKey } from "@/types";

const INFO_ICONS: Record<PanelInfoIconKey, LucideIcon> = {
  hosting: FileText,
  server: Server,
  resources: Activity,
  php: Settings,
};

export function PanelServerInfo() {
  const { infoLinks, overview } = PANEL_DASHBOARD_DEMO;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Informasi Server" />
        <ul className="divide-y divide-slate-100">
          {infoLinks.map((link) => {
            const Icon = INFO_ICONS[link.icon];
            return (
              <li key={link.id}>
                <Link
                  href={link.href}
                  className="flex h-11 items-center justify-between gap-3 px-5 transition hover:bg-slate-50"
                >
                  <span className="flex items-center gap-2.5 text-sm text-slate-700">
                    <Icon className="h-4 w-4 text-slate-500" />
                    {link.label}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                </Link>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <CardHeader title="Ringkasan Sistem" />
        <ul className="divide-y divide-slate-100">
          {overview.map((item) => {
            const Icon = INFO_ICONS[item.icon];
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="flex h-10 items-center justify-between gap-3 px-5 transition hover:bg-slate-50"
                >
                  <span className="flex items-center gap-2.5 text-sm text-slate-700">
                    <Icon className="h-4 w-4 text-slate-500" />
                    {item.label}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                    {item.value}
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
