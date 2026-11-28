import { ArrowRight, ExternalLink, Monitor, Plus, Terminal } from "lucide-react";
import { Badge, Btn, Card, CardHeader, EmptyState, PageHeader } from "@/components/ui";
import { formatRupiah } from "@/lib/utils";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { CLIENT_VPS_SERVICES_DEMO } from "@/types";

export default function Page() {
  const services = CLIENT_VPS_SERVICES_DEMO;
  const orderWaUrl = buildWhatsappUrl(
    "6281234567890",
    "Halo Admin CloudNova, saya ingin memesan layanan VPS baru. Mohon info paket yang tersedia.",
  );

  return (
    <>
      <PageHeader
        title="VPS Cloud (LXD / RDP)"
        desc="Kelola layanan VPS Anda: akses SSH/RDP, status container, pemakaian resource, dan perpanjangan via WhatsApp."
        right={
          <a
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            href={orderWaUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            Pesan VPS via WA
            <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        }
      />

      <Card>
        <CardHeader
          title="Daftar VPS Anda"
          desc={`Total ${services.length} layanan VPS ditemukan`}
        />

        {services.length === 0 ? (
          <EmptyState
            icon={Monitor}
            title="Belum ada layanan VPS"
            desc="VPS Linux (LXD) atau Windows RDP yang Anda pesan lewat WhatsApp akan muncul di sini."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3 font-semibold">Container &amp; OS</th>
                  <th className="px-5 py-3 font-semibold">Spesifikasi</th>
                  <th className="px-5 py-3 font-semibold">Akses NAT</th>
                  <th className="px-5 py-3 font-semibold">Masa Aktif</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((vps) => (
                  <tr key={vps.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Terminal aria-hidden="true" className="h-4 w-4 text-blue-600" />
                        <span className="font-mono font-semibold text-slate-900">
                          {vps.containerName}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {vps.osImage} · {vps.packageName}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-700">
                      <p className="font-semibold">
                        {vps.vcpuLimit} vCPU · {vps.ramGbLimit} GB RAM · {vps.diskGbLimit} GB Disk
                      </p>
                      <p className="mt-0.5 text-slate-400">
                        {formatRupiah(vps.monthlyPrice)} / bulan
                      </p>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-700">
                      <p className="font-semibold text-slate-900">
                        {vps.publicIp}:{vps.natPort}
                      </p>
                      <p className="mt-0.5 text-slate-400">User: {vps.username}</p>
                    </td>
                    <td className="px-5 py-4 text-xs whitespace-nowrap text-slate-600">
                      s/d <span className="font-semibold text-slate-800">{vps.expiresAt}</span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <Badge status={vps.status} />
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <Btn href={`/client/vps/${vps.id}`} variant="outline">
                        Kelola VPS
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </Btn>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
