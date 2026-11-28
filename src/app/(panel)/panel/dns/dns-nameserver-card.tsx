import { Cloud, Copy, Globe, Server } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { Button } from "@/components/ui/button";
import type { PanelDnsZone } from "@/types";

export function DnsNameserverCard({
  zone,
  onCopy,
}: {
  zone: PanelDnsZone;
  onCopy: (label: string, value: string) => void;
}) {
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Globe aria-hidden="true" className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">Panduan Nameserver — {zone.domain}</h2>
            <Badge status={zone.powerDnsStatus}>PowerDNS {zone.powerDnsStatus}</Badge>
            <Badge status={zone.cloudflareSync === "Tersinkron" ? "Aktif" : "Menunggu"}>
              Cloudflare {zone.cloudflareSync}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Arahkan Nameserver di registrar domain Anda ke server DNS CloudNova di bawah agar record
            di zona ini aktif melalui PowerDNS &amp; Cloudflare NAT.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
          <Server aria-hidden="true" className="h-4 w-4 text-slate-500" />
          <span className="text-slate-500">IP Server (NAT):</span>
          <code className="font-mono font-semibold text-slate-900">{zone.serverIp}</code>
          <Button
            aria-label="Salin IP server"
            className="h-7 px-2"
            onClick={() => onCopy("IP Server NAT", zone.serverIp)}
            size="sm"
            type="button"
            variant="outline"
          >
            <Copy aria-hidden="true" className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          { label: "NameServer 1 (NS1)", value: zone.nameserver1 },
          { label: "NameServer 2 (NS2)", value: zone.nameserver2 },
        ].map((ns) => (
          <div
            key={ns.label}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
          >
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                {ns.label}
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">{ns.value}</p>
            </div>
            <Button
              onClick={() => onCopy(ns.label, ns.value)}
              size="sm"
              type="button"
              variant="outline"
            >
              <Copy aria-hidden="true" />
              Salin
            </Button>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
        <Cloud aria-hidden="true" className="h-3.5 w-3.5 text-blue-600" />
        <span>
          Propagasi DNS biasanya selesai dalam 5–30 menit (maksimal 24 jam tergantung registrar).
        </span>
      </div>
    </Card>
  );
}
