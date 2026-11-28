"use client";

import { useState } from "react";
import { ArrowLeft, CalendarClock, ExternalLink, MessageSquareText, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Badge, Btn, Card, CardHeader } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/utils";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import type { ClientVpsServiceDetail } from "@/types";
import { VpsAccessCard } from "./vps-access-card";
import { VpsResourceCard } from "./vps-resource-card";

export function VpsDetailContent({ service }: { service: ClientVpsServiceDetail }) {
  const [powerState, setPowerState] = useState<"running" | "stopped">(service.powerState);

  const renewMessage = [
    `Halo Admin CloudNova, saya ingin memperpanjang layanan VPS berikut:`,
    "",
    `Kode Layanan : ${service.serviceCode}`,
    `Container    : ${service.containerName}`,
    `Paket        : ${service.packageName} (${formatRupiah(service.monthlyPrice)}/bln)`,
    `Jatuh Tempo  : ${service.expiresAt}`,
    "",
    "Mohon informasi rekening/QRIS untuk transfer perpanjangan. Terima kasih.",
  ].join("\n");

  const supportMessage = [
    `Halo Admin CloudNova, saya butuh bantuan untuk VPS ${service.containerName} (${service.serviceCode}):`,
    "- ",
  ].join("\n");

  const reinstallMessage = [
    `Halo Admin CloudNova, saya ingin mengajukan Reinstall OS / Upgrade untuk VPS ${service.containerName} (${service.serviceCode}).`,
  ].join("\n");

  function handleTogglePower() {
    // TODO backend: POST /api/client/vps/:id/power
    const next = powerState === "running" ? "stopped" : "running";
    setPowerState(next);
    toast.success(
      next === "running"
        ? `VPS ${service.containerName} sedang dijalankan.`
        : `VPS ${service.containerName} berhasil dihentikan.`,
    );
  }

  function handleRestart() {
    // TODO backend: POST /api/client/vps/:id/restart
    toast.success(`Perintah restart dikirim ke ${service.containerName}.`);
  }

  async function handleCopy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} disalin ke clipboard.`);
    } catch {
      toast.info(`${label}: ${value}`);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Btn className="mb-2 -ml-2 h-8 px-2 text-xs" href="/client/vps" variant="ghost">
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            Kembali ke Daftar VPS
          </Btn>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-mono text-xl font-bold text-slate-900">{service.containerName}</h1>
            <Badge status={powerState === "running" ? "Aktif" : "Nonaktif"}>
              {powerState === "running" ? "Berjalan" : "Dihentikan"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {service.packageName} · {service.osImage} · Kode {service.serviceCode}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() =>
              window.open(
                buildWhatsappUrl(service.adminWhatsapp, supportMessage),
                "_blank",
                "noopener,noreferrer",
              )
            }
            type="button"
            variant="outline"
          >
            <MessageSquareText aria-hidden="true" />
            Bantuan Admin WA
          </Button>
          <Button
            className="border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
            onClick={() =>
              window.open(
                buildWhatsappUrl(service.adminWhatsapp, renewMessage),
                "_blank",
                "noopener,noreferrer",
              )
            }
            type="button"
          >
            <CalendarClock aria-hidden="true" />
            Perpanjang via WhatsApp
            <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
          <VpsAccessCard onCopy={handleCopy} service={service} />

          <Card>
            <CardHeader
              title="Informasi Layanan & Tagihan"
              desc="Pembayaran perpanjangan dilakukan melalui transfer manual & konfirmasi WhatsApp."
            />
            <dl className="grid gap-4 p-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Paket Layanan</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{service.packageName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Biaya Bulanan</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {formatRupiah(service.monthlyPrice)} / bulan
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Tanggal Aktivasi</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{service.orderedAt}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Aktif Hingga</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{service.expiresAt}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">IP Internal LXD</dt>
                <dd className="mt-0.5 font-mono text-xs font-semibold text-slate-800">
                  {service.internalIp}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Sistem Operasi</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{service.osImage}</dd>
              </div>
            </dl>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-5 lg:col-span-5">
          <VpsResourceCard
            onRestart={handleRestart}
            onTogglePower={handleTogglePower}
            powerState={powerState}
            service={service}
          />

          <Card className="p-5">
            <h2 className="text-sm font-semibold text-slate-900">Butuh Reinstall OS / Upgrade?</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Ingin ganti OS (Ubuntu 22.04 / 24.04 / AlmaLinux) atau tambah limit CPU/RAM/Disk LXD?
              Ajukan langsung ke admin CloudNova lewat WhatsApp.
            </p>
            <Button
              className="mt-3 w-full"
              onClick={() =>
                window.open(
                  buildWhatsappUrl(service.adminWhatsapp, reinstallMessage),
                  "_blank",
                  "noopener,noreferrer",
                )
              }
              size="sm"
              type="button"
              variant="outline"
            >
              <RefreshCw aria-hidden="true" />
              Ajukan Reinstall / Upgrade via WA
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
