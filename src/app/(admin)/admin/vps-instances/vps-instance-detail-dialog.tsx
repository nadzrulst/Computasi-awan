"use client";

import { useEffect, useState } from "react";
import { Copy, ExternalLink, Eye, EyeOff, KeyRound, MessageSquareText, Send } from "lucide-react";
import { Badge, Btn } from "@/components/ui";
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
import { formatTanggal } from "@/lib/utils";
import {
  buildVpsInstanceInfoBox,
  buildVpsInstanceWhatsappMessage,
  buildWhatsappUrl,
} from "@/lib/whatsapp";
import type { AdminVpsInstance } from "@/types";
import {
  getVpsInstanceStatus,
  VPS_INSTANCE_STATUS_BADGE,
  VPS_INSTANCE_STATUS_TEXT,
} from "./vps-instance-utils";

export function VpsInstanceDetailDialog({
  instance,
  referenceDate,
  onClose,
  onCopy,
  onResetPassword,
}: {
  instance?: AdminVpsInstance;
  referenceDate: string;
  onClose: () => void;
  onCopy: (label: string, value: string) => void;
  onResetPassword: (instance: AdminVpsInstance) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");

  useEffect(() => {
    setShowPassword(false);
    setPhoneInput(instance?.customerWhatsapp ?? "");
  }, [instance]);

  const status = instance ? getVpsInstanceStatus(instance, referenceDate) : undefined;
  const isLinux = instance?.runtimeType === "lxd_linux";
  const accessCommand = instance
    ? isLinux
      ? `ssh ${instance.username}@${instance.publicIp} -p ${instance.natPort}`
      : `${instance.publicIp}:${instance.natPort}`
    : "";
  const infoBox = instance ? buildVpsInstanceInfoBox(instance) : "";
  const fullWaMessage = instance ? buildVpsInstanceWhatsappMessage(instance) : "";

  return (
    <Dialog
      open={Boolean(instance)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {instance && status && (
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-2xl">
          <DialogHeader className="border-b border-slate-200 px-6 py-5 pr-14">
            <div className="flex flex-wrap items-center gap-2.5">
              <MessageSquareText aria-hidden="true" className="h-5 w-5 text-emerald-600" />
              <DialogTitle className="font-mono text-lg font-bold text-slate-900">
                {instance.containerName}
              </DialogTitle>
              <Badge status={VPS_INSTANCE_STATUS_BADGE[status]}>
                {VPS_INSTANCE_STATUS_TEXT[status]}
              </Badge>
            </div>
            <DialogDescription className="text-xs text-slate-500">
              {instance.customerName} · {instance.osImage} · Berlaku s/d{" "}
              {formatTanggal(instance.dueAt)}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 px-6 py-5">
            <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-end">
              <div className="min-w-0 flex-1 space-y-1.5">
                <Label className="text-xs text-slate-600" htmlFor="vps-wa-phone">
                  Nomor WhatsApp Tujuan
                </Label>
                <Input
                  id="vps-wa-phone"
                  onChange={(event) => setPhoneInput(event.target.value)}
                  placeholder="0812-3456-7890"
                  type="tel"
                  value={phoneInput}
                />
              </div>
              <Button
                className="border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                onClick={() =>
                  window.open(
                    buildWhatsappUrl(phoneInput, fullWaMessage),
                    "_blank",
                    "noopener,noreferrer",
                  )
                }
                type="button"
              >
                <Send aria-hidden="true" className="h-4 w-4" />
                Kirim Info VPS ke WA
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </Button>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-slate-500">
                  {isLinux ? "Perintah SSH (NAT)" : "Target RDP (NAT)"}
                </span>
                <div className="flex items-center gap-2">
                  <code className="font-mono font-bold text-slate-900">{accessCommand}</code>
                  <Button
                    onClick={() => onCopy(isLinux ? "Perintah SSH" : "Target RDP", accessCommand)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <Copy aria-hidden="true" />
                    Salin
                  </Button>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5">
                <span className="font-medium text-slate-500">Username &amp; IP Internal LXD</span>
                <span className="font-mono font-semibold text-slate-800">
                  {instance.username} · {instance.internalIp}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5">
                <span className="font-medium text-slate-500">Password</span>
                <div className="flex items-center gap-2">
                  <code className="font-mono font-bold text-slate-900">
                    {showPassword ? instance.password : "••••••••••"}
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
                    onClick={() => onCopy("Password VPS", instance.password)}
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

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-700">
                Format New VPS Info (siap salin ke WhatsApp)
              </p>
              <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
                {infoBox}
              </pre>
            </div>
          </div>

          <DialogFooter className="mx-0 mb-0 flex-wrap justify-between border-t border-slate-200 bg-slate-50 px-6 py-4 sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <Button
                className="border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                onClick={() => onResetPassword(instance)}
                type="button"
                variant="outline"
              >
                <KeyRound aria-hidden="true" />
                Reset Password
              </Button>
              <Button
                onClick={() => onCopy("Pesan lengkap VPS", fullWaMessage)}
                type="button"
                variant="outline"
              >
                <Copy aria-hidden="true" />
                Salin Pesan WA
              </Button>
            </div>
            <Btn onClick={onClose}>Tutup</Btn>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
