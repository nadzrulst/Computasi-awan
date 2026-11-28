"use client";

import Link from "next/link";
import { Check, Copy, Globe, LifeBuoy, Mail } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui";

interface HostingGuidanceCardsProps {
  nameservers: string[];
  onCopySuccess: (msg: string) => void;
  onOpenSupport: () => void;
}

export function HostingGuidanceCards({
  nameservers,
  onCopySuccess,
  onOpenSupport,
}: HostingGuidanceCardsProps) {
  const [copiedNs, setCopiedNs] = useState(false);

  function handleCopyNameservers() {
    navigator.clipboard.writeText(nameservers.join("\n")).then(() => {
      setCopiedNs(true);
      onCopySuccess("Nameserver otoritatif disalin ke clipboard.");
      setTimeout(() => setCopiedNs(false), 1500);
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {/* Card 1: Nameservers */}
      <Card className="flex items-start gap-3 p-4">
        <div className="mt-0.5 shrink-0 rounded-lg bg-amber-50 p-2 text-amber-600">
          <Globe className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">Nameserver Otoritatif</h3>
            <button
              type="button"
              onClick={handleCopyNameservers}
              title="Salin nameserver"
              className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              {copiedNs ? (
                <Check className="h-3 w-3 text-emerald-600" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              <span>{copiedNs ? "Tersalin" : "Salin"}</span>
            </button>
          </div>
          <div className="mt-1 space-y-0.5 font-mono text-xs text-slate-500">
            {nameservers.map((ns) => (
              <p key={ns}>{ns}</p>
            ))}
          </div>
        </div>
      </Card>

      {/* Card 2: Webmail */}
      <Card className="flex items-start gap-3 p-4">
        <div className="mt-0.5 shrink-0 rounded-lg bg-blue-50 p-2 text-blue-600">
          <Mail className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Akses Webmail Langsung</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            Kelola akun email domain dan buka webmail secara langsung dari panel.
          </p>
          <Link
            href="/panel/email"
            className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            Buka Webmail &amp; Email →
          </Link>
        </div>
      </Card>

      {/* Card 3: Support */}
      <Card className="flex items-start gap-3 p-4">
        <div className="mt-0.5 shrink-0 rounded-lg bg-slate-100 p-2 text-slate-600">
          <LifeBuoy className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Pusat Bantuan &amp; Tiket</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            Mengalami kendala koneksi atau DNS? Hubungi tim support 24/7.
          </p>
          <button
            type="button"
            onClick={onOpenSupport}
            className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            Kirim Tiket Support →
          </button>
        </div>
      </Card>
    </div>
  );
}
