import { ShieldCheck } from "lucide-react";
import type { ClientHostingServiceDetail } from "@/types";

export function HostingBackupBanner({ service }: { service: ClientHostingServiceDetail }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
      <span className="shrink-0 rounded-lg bg-white p-2.5 text-blue-600 shadow-sm">
        <ShieldCheck className="h-5 w-5" />
      </span>
      <div>
        <h2 className="text-sm font-semibold text-slate-900">
          {service.backup.isActive ? "Backup Otomatis Harian Aktif" : "Backup Otomatis Nonaktif"}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Snapshot terakhir disimpan {service.backup.lastBackupLabel} ({service.backup.provider}).
          Retensi tersedia selama {service.backup.retentionDays} hari.
        </p>
      </div>
    </div>
  );
}
