"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, Server } from "lucide-react";
import { Btn } from "@/components/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CLOUDNOVA_DEFAULT_SERVER } from "@/lib/whatsapp";
import type { AdminHostingOrder } from "@/types";
import { generateHostingPassword } from "../hosting/hosting-utils";
import {
  generatePanelUsername,
  HOSTING_ORDER_QUOTA_LABELS,
  HOSTING_PROVISION_STEPS,
} from "./hosting-order-utils";

export interface HostingProvisionValues {
  panelUsername: string;
  panelPassword: string;
  clientAreaPassword: string;
  serverIp: string;
  homeRoot: string;
  quotaLabel: string;
  nameserver1: string;
  nameserver2: string;
  panelUrl: string;
  clientAreaUrl: string;
}

export function HostingOrderProvisionDialog({
  order,
  sequence,
  onClose,
  onConfirm,
}: {
  order?: AdminHostingOrder;
  sequence: number;
  onClose: () => void;
  onConfirm: (orderId: number, values: HostingProvisionValues) => void;
}) {
  const [panelUsername, setPanelUsername] = useState("");
  const [panelPassword, setPanelPassword] = useState("");
  const [clientAreaPassword, setClientAreaPassword] = useState("");
  const [serverIp, setServerIp] = useState<string>(CLOUDNOVA_DEFAULT_SERVER.serverIp);
  const [nameserver1, setNameserver1] = useState<string>(CLOUDNOVA_DEFAULT_SERVER.nameserver1);
  const [nameserver2, setNameserver2] = useState<string>(CLOUDNOVA_DEFAULT_SERVER.nameserver2);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!order) return;
    setPanelUsername(order.panelUsername ?? generatePanelUsername(sequence));
    setPanelPassword(order.panelPassword ?? generateHostingPassword());
    setClientAreaPassword(order.clientAreaPassword ?? generateHostingPassword(10));
    setServerIp(order.serverIp ?? CLOUDNOVA_DEFAULT_SERVER.serverIp);
    setNameserver1(order.nameserver1 ?? CLOUDNOVA_DEFAULT_SERVER.nameserver1);
    setNameserver2(order.nameserver2 ?? CLOUDNOVA_DEFAULT_SERVER.nameserver2);
    setError("");
  }, [order, sequence]);

  const homeRoot = `/users/${panelUsername.trim() || "cn_369522"}/public_html`;
  const quotaLabel = order ? HOSTING_ORDER_QUOTA_LABELS[order.packageName] : "";

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!order) return;

    if (!panelUsername.trim() || !panelPassword.trim() || !nameserver1.trim()) {
      setError("Username panel, password panel, dan Nameserver 1 wajib diisi.");
      return;
    }

    onConfirm(order.id, {
      panelUsername: panelUsername.trim(),
      panelPassword: panelPassword.trim(),
      clientAreaPassword: clientAreaPassword.trim(),
      serverIp: serverIp.trim(),
      homeRoot,
      quotaLabel,
      nameserver1: nameserver1.trim(),
      nameserver2: nameserver2.trim(),
      panelUrl: CLOUDNOVA_DEFAULT_SERVER.panelUrl,
      clientAreaUrl: CLOUDNOVA_DEFAULT_SERVER.clientAreaUrl,
    });
  }

  return (
    <Dialog
      open={Boolean(order)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {order && (
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-2xl">
          <DialogHeader className="border-b border-slate-200 px-6 py-5 pr-14">
            <div className="flex items-center gap-2">
              <Server aria-hidden="true" className="h-5 w-5 text-blue-600" />
              <DialogTitle className="text-lg font-bold text-slate-900">
                Approve &amp; Provision — {order.domain}
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-slate-500">
              {order.orderCode} · {order.customerName} · Paket {order.packageName} ({quotaLabel})
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4 px-6 py-5" onSubmit={handleSubmit}>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Alur Provisioning Otomatis Server CloudNova
              </p>
              <ul className="mt-2.5 grid gap-1.5 text-xs text-slate-700 sm:grid-cols-2">
                {HOSTING_PROVISION_STEPS.map((step) => (
                  <li key={step} className="flex items-start gap-2">
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                    />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prov-username">Username Panel &amp; Pure-FTPd</Label>
                <Input
                  className="font-mono"
                  id="prov-username"
                  onChange={(event) => setPanelUsername(event.target.value)}
                  value={panelUsername}
                />
                <p className="font-mono text-[11px] text-slate-400">HomeRoot: {homeRoot}</p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prov-ip">IP Publik Server (NAT)</Label>
                <Input
                  className="font-mono"
                  id="prov-ip"
                  onChange={(event) => setServerIp(event.target.value)}
                  value={serverIp}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prov-panel-pass">Password Panel &amp; FTP</Label>
                <div className="flex gap-2">
                  <Input
                    className="font-mono"
                    id="prov-panel-pass"
                    onChange={(event) => setPanelPassword(event.target.value)}
                    value={panelPassword}
                  />
                  <Button
                    aria-label="Buat password panel acak"
                    onClick={() => setPanelPassword(generateHostingPassword())}
                    size="icon"
                    type="button"
                    variant="outline"
                  >
                    <RefreshCw aria-hidden="true" className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prov-client-pass">Password Client Area (Awal)</Label>
                <div className="flex gap-2">
                  <Input
                    className="font-mono"
                    id="prov-client-pass"
                    onChange={(event) => setClientAreaPassword(event.target.value)}
                    value={clientAreaPassword}
                  />
                  <Button
                    aria-label="Buat password client area acak"
                    onClick={() => setClientAreaPassword(generateHostingPassword(10))}
                    size="icon"
                    type="button"
                    variant="outline"
                  >
                    <RefreshCw aria-hidden="true" className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prov-ns1">NameServer 1 (PowerDNS / Cloudflare)</Label>
                <Input
                  className="font-mono"
                  id="prov-ns1"
                  onChange={(event) => setNameserver1(event.target.value)}
                  value={nameserver1}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prov-ns2">NameServer 2 (PowerDNS / Cloudflare)</Label>
                <Input
                  className="font-mono"
                  id="prov-ns2"
                  onChange={(event) => setNameserver2(event.target.value)}
                  value={nameserver2}
                />
              </div>
            </div>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <DialogFooter className="mx-0 mb-0 border-t border-slate-200 pt-4">
              <Btn onClick={onClose} variant="outline">
                Batal
              </Btn>
              <Btn type="submit">Approve, Provision &amp; Buka Info WA</Btn>
            </DialogFooter>
          </form>
        </DialogContent>
      )}
    </Dialog>
  );
}
