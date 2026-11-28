"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Cloud, Copy, ExternalLink, ShieldCheck, Terminal } from "lucide-react";
import { toast } from "sonner";
import { Badge, Btn, Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { ClientHostingServiceDetail } from "@/types";
import { DashboardPanelShortcuts } from "./dashboard-panel-shortcuts";
import { DashboardServiceUsage } from "./dashboard-service-usage";

export function DashboardServiceCard({ service }: { service: ClientHostingServiceDetail }) {
  const [isCopied, setIsCopied] = useState(false);
  const isSslValid = service.access.sslStatus === "valid";

  async function handleCopyIp() {
    try {
      await navigator.clipboard.writeText(service.ipAddress);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 1500);
      toast.success("Alamat IP server disalin.");
    } catch {
      toast.error("Browser menolak akses clipboard.");
    }
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
            <Cloud className="h-4 w-4" />
          </span>
          <h2 className="font-semibold text-slate-900">Layanan Aktif Anda</h2>
        </div>
        <Link
          href="/client/hosting"
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
        >
          Lihat Semua Layanan
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="p-5">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="shrink-0 rounded-lg border border-slate-200 bg-white p-2.5 text-blue-600">
                <Terminal className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-slate-900">
                    Shared Hosting — {service.packageName}
                  </p>
                  <Badge status={service.status}>{service.status}</Badge>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-medium text-blue-600">{service.domain}</span>
                  <span aria-hidden="true">•</span>
                  <span>{service.panelUsername}</span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-1.5">
              <Btn href="/panel" className="h-8 px-3 text-xs">
                <ExternalLink className="h-3.5 w-3.5" />
                Masuk Panel
              </Btn>
              <span className="text-[11px] text-slate-500">Jatuh Tempo: {service.expiresAt}</span>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-3">
            <div>
              <dt className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                Server IP
              </dt>
              <dd className="mt-0.5 flex items-center gap-1.5">
                <span className="text-sm font-semibold text-slate-800 tabular-nums">
                  {service.ipAddress}
                </span>
                <Btn
                  variant="ghost"
                  ariaLabel="Salin alamat IP"
                  onClick={handleCopyIp}
                  className="h-6 w-6 p-0 text-slate-500 hover:text-slate-800"
                >
                  {isCopied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </Btn>
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                Region Data Center
              </dt>
              <dd className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-slate-800">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {service.access.serverLocation}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                SSL Sertifikat
              </dt>
              <dd
                className={cn(
                  "mt-0.5 flex items-center gap-1.5 text-sm font-medium",
                  isSslValid ? "text-emerald-700" : "text-amber-700",
                )}
              >
                <ShieldCheck className="h-4 w-4" />
                {isSslValid ? "Let's Encrypt (Auto)" : "Perlu Diperbarui"}
              </dd>
            </div>
          </dl>

          <DashboardServiceUsage service={service} />
        </div>

        <DashboardPanelShortcuts />
      </div>
    </Card>
  );
}
