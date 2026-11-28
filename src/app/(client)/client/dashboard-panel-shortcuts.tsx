import { Database, FolderOpen, Mail, ShieldCheck } from "lucide-react";
import { Btn } from "@/components/ui";
import { cn } from "@/lib/utils";

const PANEL_SHORTCUTS = [
  {
    href: "/panel/files",
    label: "File Manager",
    desc: "DirectAdmin Web",
    icon: FolderOpen,
    tileClass: "bg-amber-50 text-amber-600",
  },
  {
    href: "/panel/phpmyadmin",
    label: "phpMyAdmin",
    desc: "MySQL • v8.0",
    icon: Database,
    tileClass: "bg-blue-50 text-blue-600",
  },
  {
    href: "/panel/email",
    label: "Webmail",
    desc: "Roundcube Client",
    icon: Mail,
    tileClass: "bg-slate-100 text-slate-600",
  },
  {
    href: "/panel/security",
    label: "SSL Manager",
    desc: "Auto Renewal",
    icon: ShieldCheck,
    tileClass: "bg-emerald-50 text-emerald-600",
  },
];

export function DashboardPanelShortcuts() {
  return (
    <div className="mt-4">
      <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
        Pintasan Cepat Panel
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {PANEL_SHORTCUTS.map((shortcut) => {
          const Icon = shortcut.icon;
          return (
            <Btn
              key={shortcut.href}
              href={shortcut.href}
              variant="ghost"
              className="h-auto flex-col items-start justify-center rounded-xl bg-slate-50 p-3 text-left whitespace-normal hover:bg-slate-100"
            >
              <span className={cn("rounded-lg p-2", shortcut.tileClass)}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="mt-1.5 block text-xs font-semibold text-slate-800">
                {shortcut.label}
              </span>
              <span className="mt-0.5 block text-[11px] font-normal text-slate-500">
                {shortcut.desc}
              </span>
            </Btn>
          );
        })}
      </div>
    </div>
  );
}
