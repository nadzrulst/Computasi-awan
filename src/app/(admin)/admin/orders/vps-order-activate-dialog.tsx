"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Info, RefreshCw } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn, formatRupiah } from "@/lib/utils";
import type { AdminVpsOrder } from "@/types";
import {
  deriveWindowsUsername,
  generateRdpPassword,
  isValidIpv4,
  VPS_IP_PRESETS,
  VPS_SERVER_NODES,
} from "./vps-order-utils";

export interface VpsActivationValues {
  ipAddress: string;
  rdpPort: number;
  windowsUsername: string;
  windowsPassword: string;
  serverNode: string;
  notifyCustomer: boolean;
}

export function VpsOrderActivateDialog({
  order,
  onClose,
  onActivate,
}: {
  order?: AdminVpsOrder;
  onClose: () => void;
  onActivate: (orderId: number, values: VpsActivationValues) => void;
}) {
  const [ipAddress, setIpAddress] = useState("");
  const [rdpPort, setRdpPort] = useState("3389");
  const [windowsUsername, setWindowsUsername] = useState("");
  const [windowsPassword, setWindowsPassword] = useState("");
  const [serverNode, setServerNode] = useState<string>(VPS_SERVER_NODES[0]);
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (order) {
      setIpAddress(VPS_IP_PRESETS[0].ip);
      setRdpPort("3389");
      setWindowsUsername(deriveWindowsUsername(order.customerName));
      setWindowsPassword(generateRdpPassword());
      setServerNode(VPS_SERVER_NODES[0]);
      setNotifyCustomer(true);
      setErrorMessage("");
    }
  }, [order]);

  const parsedPort = Number(rdpPort);
  const isFormReady =
    isValidIpv4(ipAddress) &&
    Number.isInteger(parsedPort) &&
    parsedPort >= 1 &&
    parsedPort <= 65535 &&
    windowsUsername.trim().length > 0 &&
    windowsPassword.trim().length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!order) return;

    const cleanIp = ipAddress.trim();
    const cleanUser = windowsUsername.trim();
    const cleanPassword = windowsPassword.trim();

    if (!isValidIpv4(cleanIp)) {
      setErrorMessage("Format IP server belum benar. Contoh: 103.150.21.44");
      return;
    }
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
      setErrorMessage("Port RDP harus berada di antara 1 sampai 65535.");
      return;
    }
    if (!cleanUser || !cleanPassword) {
      setErrorMessage("Username dan password Windows wajib diisi.");
      return;
    }

    onActivate(order.id, {
      ipAddress: cleanIp,
      rdpPort: parsedPort,
      windowsUsername: cleanUser,
      windowsPassword: cleanPassword,
      serverNode,
      notifyCustomer,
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
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-[620px]">
          <DialogHeader className="border-b border-slate-200 px-6 py-5 pr-14">
            <div className="flex flex-wrap items-center gap-2.5">
              <DialogTitle className="text-lg font-bold text-slate-900">
                Aktivasi Server VPS RDP
              </DialogTitle>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 ring-1 ring-blue-600/20">
                Step 2 / 3
              </span>
            </div>
            <DialogDescription className="text-xs text-slate-500">
              Alokasikan server node dan lengkapi kredensial Remote Desktop pelanggan.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4 px-6 py-5">
              {/* Order Summary Card */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="min-w-0">
                  <span className="text-xs text-slate-500">Pemesan</span>
                  <strong className="block truncate text-sm text-slate-900">
                    {order.customerName} ({order.orderCode})
                  </strong>
                  <span className="mt-1 inline-block rounded-md bg-amber-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-800 ring-1 ring-amber-600/20">
                    {order.packageName} &middot; {order.specs}
                  </span>
                </div>
                <div className="text-right">
                  <strong className="block text-base font-extrabold text-blue-700">
                    {formatRupiah(order.total)}
                  </strong>
                  <span className="text-[11px] font-bold text-emerald-700">
                    {order.isPaid ? "✓ Pembayaran Lunas" : "Menunggu Pembayaran"}
                  </span>
                </div>
              </div>

              {/* Guide banner */}
              <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-3 text-xs leading-relaxed text-blue-900">
                <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <p>
                  Buka node hypervisor Windows Server Anda, alokasikan instance RDP baru, lalu
                  masukkan IP host dan kredensial login Windows yang dibuat di formulir ini.
                </p>
              </div>

              {errorMessage && (
                <p
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                  role="alert"
                >
                  {errorMessage}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="vps-ip">
                    Alamat IP Server Windows <span className="text-red-600">*</span>
                  </Label>
                  <Input
                    autoFocus
                    className="font-mono"
                    id="vps-ip"
                    onChange={(event) => {
                      setIpAddress(event.target.value);
                      setErrorMessage("");
                    }}
                    placeholder="Contoh: 103.150.21.44"
                    value={ipAddress}
                  />
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {VPS_IP_PRESETS.map((preset) => (
                      <button
                        key={preset.ip}
                        className={cn(
                          "rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors",
                          ipAddress.trim() === preset.ip
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:text-blue-700",
                        )}
                        onClick={() => {
                          setIpAddress(preset.ip);
                          setErrorMessage("");
                        }}
                        type="button"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="vps-port">Port RDP Standar</Label>
                  <Input
                    className="font-mono"
                    id="vps-port"
                    max={65535}
                    min={1}
                    onChange={(event) => {
                      setRdpPort(event.target.value);
                      setErrorMessage("");
                    }}
                    type="number"
                    value={rdpPort}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="vps-username">
                    Username Windows RDP <span className="text-red-600">*</span>
                  </Label>
                  <Input
                    className="font-mono"
                    id="vps-username"
                    onChange={(event) => {
                      setWindowsUsername(event.target.value);
                      setErrorMessage("");
                    }}
                    placeholder="user_siti"
                    value={windowsUsername}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="vps-password">
                    Password RDP Administrator <span className="text-red-600">*</span>
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      className="font-mono"
                      id="vps-password"
                      onChange={(event) => {
                        setWindowsPassword(event.target.value);
                        setErrorMessage("");
                      }}
                      value={windowsPassword}
                    />
                    <Button
                      onClick={() => setWindowsPassword(generateRdpPassword())}
                      type="button"
                      variant="outline"
                    >
                      <RefreshCw aria-hidden="true" />
                      Acak
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="vps-node">Server Node &amp; Datacenter</Label>
                  <Select
                    onValueChange={(value) => {
                      if (value) setServerNode(value);
                    }}
                    value={serverNode}
                  >
                    <SelectTrigger className="h-10 w-full" id="vps-node">
                      <SelectValue>{serverNode}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {VPS_SERVER_NODES.map((node) => (
                        <SelectItem key={node} value={node}>
                          {node}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 sm:col-span-2">
                  <p className="text-xs leading-relaxed text-slate-700">
                    Otomatis buat draf pesan kredensial dan kirimkan notifikasi siap akses ke{" "}
                    <strong>WhatsApp &amp; Email</strong> pelanggan
                  </p>
                  <Switch
                    aria-label="Kirim notifikasi kredensial ke pelanggan"
                    checked={notifyCustomer}
                    onCheckedChange={setNotifyCustomer}
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="mx-0 mb-0 flex-col gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    isFormReady ? "bg-emerald-500" : "bg-amber-500",
                  )}
                />
                <span>
                  {isFormReady
                    ? "Form siap divalidasi & diaktifkan"
                    : "Lengkapi IP, username, dan password"}
                </span>
              </div>
              <div className="flex justify-end gap-2">
                <Btn onClick={onClose} variant="outline">
                  Batal
                </Btn>
                <Btn type="submit">
                  <Check aria-hidden="true" className="h-4 w-4" />
                  Aktifkan &amp; Terbitkan Kredensial
                </Btn>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      )}
    </Dialog>
  );
}
