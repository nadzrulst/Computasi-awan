"use client";

import { useState } from "react";
import { Check, Copy, Globe2, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { Badge, Btn, Card } from "@/components/ui";
import type { ClientHostingServiceDetail } from "@/types";

export function HostingAccessCard({ service }: { service: ClientHostingServiceDetail }) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function handleCopy(key: string, label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success(`${label} disalin ke clipboard.`);
      setTimeout(() => setCopiedKey((current) => (current === key ? null : current)), 1600);
    } catch {
      toast.error(`${label} gagal disalin. Silakan salin manual.`);
    }
  }

  const rows = [
    {
      key: "username",
      label: "Username Panel",
      value: service.panelUsername,
      copyable: true,
    },
    {
      key: "hostname",
      label: "Server Hostname",
      value: service.access.panelHostname,
      note: `Port ${service.access.panelPort}`,
      copyable: true,
    },
    {
      key: "ip",
      label: "Shared IP Address",
      value: service.ipAddress,
      note: service.access.serverLocation,
      copyable: true,
    },
  ];

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
            <Globe2 className="h-4 w-4" />
          </span>
          <h2 className="font-semibold text-slate-900">Kredensial Akses &amp; Nameserver</h2>
        </div>
        <Badge status="SSL Valid" />
      </div>

      <div className="space-y-2.5 p-5">
        {rows.map((row) => (
          <div
            key={row.key}
            className="flex flex-col gap-2 rounded-lg bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                {row.label}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-mono text-xs font-semibold text-slate-800 select-all">
                  {row.value}
                </span>
                {row.note && <span className="text-xs text-slate-500">{row.note}</span>}
              </div>
            </div>
            {row.copyable && (
              <Btn
                variant="ghost"
                onClick={() => handleCopy(row.key, row.label, row.value)}
                className="h-7 shrink-0 self-start px-2 text-xs sm:self-auto"
                ariaLabel={`Salin ${row.label}`}
              >
                {copiedKey === row.key ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === row.key ? "Tersalin" : "Salin"}
              </Btn>
            )}
          </div>
        ))}

        <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
          {service.access.nameservers.map((nameserver, index) => (
            <div
              key={nameserver}
              className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-slate-50 p-3"
            >
              <div className="min-w-0">
                <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                  Nameserver {index + 1}
                </p>
                <p className="mt-1 truncate font-mono text-xs text-slate-800 select-all">
                  {nameserver}
                </p>
              </div>
              <Btn
                variant="ghost"
                onClick={() =>
                  handleCopy(`nameserver-${index}`, `Nameserver ${index + 1}`, nameserver)
                }
                className="h-7 w-7 shrink-0 px-0"
                ariaLabel={`Salin Nameserver ${index + 1}`}
              >
                {copiedKey === `nameserver-${index}` ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </Btn>
            </div>
          ))}
        </div>

        <p className="flex items-center gap-1.5 pt-1 text-[11px] text-slate-500">
          <LockKeyhole className="h-3.5 w-3.5 text-emerald-600" />
          Koneksi panel dienkripsi dengan sertifikat SSL yang valid.
        </p>
      </div>
    </Card>
  );
}
