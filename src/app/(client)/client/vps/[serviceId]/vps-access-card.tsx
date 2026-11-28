"use client";

import { useState } from "react";
import { Copy, Download, Eye, EyeOff, KeyRound, Terminal } from "lucide-react";
import { Card, CardHeader } from "@/components/ui";
import { Button } from "@/components/ui/button";
import type { ClientVpsServiceDetail } from "@/types";

export function VpsAccessCard({
  service,
  onCopy,
}: {
  service: ClientVpsServiceDetail;
  onCopy: (label: string, value: string) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);

  const isLinux = service.runtimeType === "lxd_linux";
  const sshCommand = `ssh ${service.username}@${service.publicIp} -p ${service.natPort}`;
  const rdpTarget = `${service.publicIp}:${service.natPort}`;
  const sshConfigSnippet = [
    `Host ${service.containerName}`,
    `  HostName ${service.publicIp}`,
    `  Port ${service.natPort}`,
    `  User ${service.username}`,
  ].join("\n");

  function handleDownloadRdpFile() {
    const content = [
      `full address:s:${rdpTarget}`,
      `username:s:${service.username}`,
      "prompt for credentials:i:1",
    ].join("\r\n");
    const blob = new Blob([content], { type: "application/x-rdp" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${service.containerName}.rdp`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Card>
      <CardHeader
        title={isLinux ? "Akses SSH (NAT Port Forwarding)" : "Akses Remote Desktop (RDP)"}
        desc="Gunakan kredensial di bawah untuk terhubung ke VPS Anda dari terminal atau Remote Desktop."
      />
      <div className="space-y-4 p-5">
        <div className="rounded-xl bg-slate-900 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
              <Terminal aria-hidden="true" className="h-3.5 w-3.5 text-emerald-400" />
              {isLinux ? "Perintah SSH Siap Pakai" : "Alamat RDP"}
            </span>
            <Button
              className="h-7 border-slate-700 bg-slate-800 text-xs text-slate-100 hover:bg-slate-700"
              onClick={() =>
                onCopy(isLinux ? "Perintah SSH" : "Target RDP", isLinux ? sshCommand : rdpTarget)
              }
              size="sm"
              type="button"
              variant="outline"
            >
              <Copy aria-hidden="true" />
              Salin
            </Button>
          </div>
          <code className="mt-2 block font-mono text-xs break-all text-emerald-300">
            {isLinux ? sshCommand : rdpTarget}
          </code>
        </div>

        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
            <span className="text-slate-500">Host IP Publik (NAT)</span>
            <div className="flex items-center gap-2">
              <code className="font-mono font-semibold text-slate-900">{service.publicIp}</code>
              <Button
                onClick={() => onCopy("IP Publik", service.publicIp)}
                size="sm"
                type="button"
                variant="outline"
              >
                <Copy aria-hidden="true" />
                Salin
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
            <span className="text-slate-500">{isLinux ? "Port SSH (NAT)" : "Port RDP (NAT)"}</span>
            <code className="font-mono font-semibold text-slate-900">{service.natPort}</code>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
            <span className="text-slate-500">Username (sudo)</span>
            <div className="flex items-center gap-2">
              <code className="font-mono font-semibold text-slate-900">{service.username}</code>
              <Button
                onClick={() => onCopy("Username", service.username)}
                size="sm"
                type="button"
                variant="outline"
              >
                <Copy aria-hidden="true" />
                Salin
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <KeyRound aria-hidden="true" className="h-3.5 w-3.5" />
              Password Awal
            </span>
            <div className="flex items-center gap-2">
              <code className="font-mono font-semibold text-slate-900">
                {showPassword ? service.password : "••••••••••"}
              </code>
              <Button
                onClick={() => setShowPassword((visible) => !visible)}
                size="sm"
                type="button"
                variant="outline"
              >
                {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                {showPassword ? "Tutup" : "Lihat"}
              </Button>
              <Button
                onClick={() => onCopy("Password VPS", service.password)}
                size="sm"
                type="button"
                variant="outline"
              >
                <Copy aria-hidden="true" />
                Salin
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          {isLinux ? (
            <Button
              onClick={() => onCopy("Konfigurasi ~/.ssh/config", sshConfigSnippet)}
              size="sm"
              type="button"
              variant="outline"
            >
              <Copy aria-hidden="true" />
              Salin ~/.ssh/config
            </Button>
          ) : (
            <Button onClick={handleDownloadRdpFile} size="sm" type="button" variant="outline">
              <Download aria-hidden="true" />
              Unduh File .rdp
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
