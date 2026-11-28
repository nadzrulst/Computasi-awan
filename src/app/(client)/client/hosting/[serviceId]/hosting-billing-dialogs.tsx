"use client";

import { useState } from "react";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Btn } from "@/components/ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, formatRupiah } from "@/lib/utils";
import type { ClientHostingServiceDetail } from "@/types";

const PERIOD_OPTIONS = [
  { value: "1", label: "1 bulan" },
  { value: "3", label: "3 bulan" },
  { value: "6", label: "6 bulan" },
  { value: "12", label: "12 bulan" },
];

interface HostingBillingDialogsProps {
  service: ClientHostingServiceDetail;
  activeDialog: "renew" | "upgrade" | null;
  onClose: () => void;
}

export function HostingBillingDialogs({
  service,
  activeDialog,
  onClose,
}: HostingBillingDialogsProps) {
  const [period, setPeriod] = useState("1");
  const [upgradeId, setUpgradeId] = useState(service.upgradeOptions[0]?.id ?? "");
  const selectedUpgrade = service.upgradeOptions.find((option) => option.id === upgradeId);
  const renewalTotal = service.billing.renewalPrice * Number(period);

  function handleRenewal() {
    onClose();
    toast.success(`Permintaan perpanjangan ${period} bulan berhasil dibuat.`);
  }

  function handleUpgrade() {
    if (!selectedUpgrade) return;
    onClose();
    toast.success(`Permintaan upgrade ke paket ${selectedUpgrade.name} berhasil dibuat.`);
  }

  return (
    <>
      <Dialog open={activeDialog === "renew"} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900">
              <RefreshCw className="h-4 w-4 text-blue-600" />
              Perpanjang Layanan
            </DialogTitle>
            <DialogDescription>
              Pilih masa aktif tambahan untuk {service.domain}. Pembayaran menggunakan{" "}
              {service.billing.paymentMethod}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="renewal-period">Masa Perpanjangan</Label>
              <Select value={period} onValueChange={(value) => value !== null && setPeriod(value)}>
                <SelectTrigger id="renewal-period" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PERIOD_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>Total pembayaran</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatRupiah(renewalTotal)}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {formatRupiah(service.billing.renewalPrice)} × {period} bulan
              </p>
            </div>
          </div>

          <DialogFooter>
            <Btn variant="outline" onClick={onClose}>
              Batal
            </Btn>
            <Btn onClick={handleRenewal}>Buat Tagihan</Btn>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={activeDialog === "upgrade"} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900">
              <ArrowUpRight className="h-4 w-4 text-blue-600" />
              Upgrade Paket Hosting
            </DialogTitle>
            <DialogDescription>
              Pilih paket dengan resource lebih besar. Layanan akan diperbarui setelah tagihan
              dibayar.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            {service.upgradeOptions.map((option) => (
              <Btn
                key={option.id}
                variant={upgradeId === option.id ? "primary" : "outline"}
                onClick={() => setUpgradeId(option.id)}
                className={cn(
                  "h-auto w-full flex-col items-start justify-center px-4 py-3 text-left",
                  upgradeId === option.id && "ring-2 ring-blue-200",
                )}
              >
                <span className="flex w-full items-center justify-between gap-3">
                  <span className="font-semibold">Paket {option.name}</span>
                  <span className="text-sm tabular-nums">
                    {formatRupiah(option.monthlyPrice)}/bulan
                  </span>
                </span>
                <span className="mt-1 text-xs font-normal opacity-80">{option.summary}</span>
              </Btn>
            ))}
          </div>

          <DialogFooter>
            <Btn variant="outline" onClick={onClose}>
              Batal
            </Btn>
            <Btn onClick={handleUpgrade} disabled={!selectedUpgrade}>
              Ajukan Upgrade
            </Btn>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
