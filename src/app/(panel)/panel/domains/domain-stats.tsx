import { Globe, Server, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui";
import type { PanelDomain } from "@/types";

interface DomainStatsProps {
  domains: PanelDomain[];
}

export function DomainStats({ domains }: DomainStatsProps) {
  const userDomains = domains.filter((d) => !d.isSystemSubdomain);
  const sslCount = userDomains.filter((d) => d.sslActive).length;
  const primaryDomain = userDomains.find((d) => d.isPrimary) ?? userDomains[0];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {/* KPI 1: Total Domain */}
      <Card className="flex items-center justify-between p-5">
        <div className="flex flex-col">
          <span className="text-xs font-medium text-slate-500">Total Domain</span>
          <span className="mt-1 text-2xl font-bold text-slate-900">{userDomains.length}</span>
          <span className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            Semua domain beroperasi
          </span>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50">
          <Globe className="h-5 w-5 text-blue-600" />
        </div>
      </Card>

      {/* KPI 2: Sertifikat SSL Aktif */}
      <Card className="flex items-center justify-between p-5">
        <div className="flex flex-col">
          <span className="text-xs font-medium text-slate-500">Sertifikat SSL Aktif</span>
          <span className="mt-1 text-xl font-bold text-slate-900">
            {sslCount} / {userDomains.length} Terjamin
          </span>
          <span className="mt-2 text-xs text-slate-500">
            Pembaruan otomatis via Let&apos;s Encrypt
          </span>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
        </div>
      </Card>

      {/* KPI 3: Domain Utama */}
      <Card className="flex items-center justify-between p-5">
        <div className="flex min-w-0 flex-col pr-2">
          <span className="text-xs font-medium text-slate-500">Domain Utama</span>
          <span className="mt-1 truncate text-base font-semibold text-slate-900">
            {primaryDomain?.domain ?? "—"}
          </span>
          <span className="mt-2 flex items-center gap-1 truncate text-xs text-slate-500">
            Terhubung ke{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-800">
              {primaryDomain?.documentRoot ?? "/public_html"}
            </code>
          </span>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50">
          <Server className="h-5 w-5 text-amber-600" />
        </div>
      </Card>
    </div>
  );
}
