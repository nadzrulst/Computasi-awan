"use client";

import { useEffect, useState } from "react";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, formatTanggal } from "@/lib/utils";
import type { AdminVpsInstance } from "@/types";
import {
  addMonthsToVpsDate,
  getDaysUntilVpsDue,
  VPS_EXTEND_PRESETS,
  VPS_SUSPEND_REASONS,
  type VpsSuspendReason,
} from "./vps-instance-utils";

export function VpsInstanceExtendDialog({
  instance,
  referenceDate,
  onClose,
  onConfirm,
}: {
  instance?: AdminVpsInstance;
  referenceDate: string;
  onClose: () => void;
  onConfirm: (instanceId: number, months: number, unsuspend: boolean) => void;
}) {
  const [months, setMonths] = useState<number>(1);
  const [unsuspend, setUnsuspend] = useState(true);

  useEffect(() => {
    setMonths(1);
    setUnsuspend(true);
  }, [instance?.id]);

  const baseDate =
    instance && getDaysUntilVpsDue(instance.dueAt, referenceDate) < 0
      ? referenceDate
      : (instance?.dueAt ?? referenceDate);
  const nextDue = addMonthsToVpsDate(baseDate, months);

  return (
    <Dialog
      open={Boolean(instance)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {instance && (
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Perpanjang Masa Aktif — {instance.containerName}</DialogTitle>
            <DialogDescription>
              Perpanjang setelah pelanggan mengirim bukti transfer perpanjangan via WhatsApp.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-2">
              {VPS_EXTEND_PRESETS.map((preset) => (
                <button
                  key={preset}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-xs font-semibold transition",
                    months === preset
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
                  )}
                  onClick={() => setMonths(preset)}
                  type="button"
                >
                  +{preset} bln
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Jatuh tempo saat ini</span>
                <span className="font-semibold text-slate-800">
                  {formatTanggal(instance.dueAt)}
                </span>
              </div>
              <div className="mt-1.5 flex justify-between">
                <span className="text-slate-500">Jatuh tempo baru</span>
                <span className="font-bold text-emerald-700">{formatTanggal(nextDue)}</span>
              </div>
            </div>

            {instance.isSuspended && (
              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                <input
                  checked={unsuspend}
                  className="h-4 w-4 accent-blue-600"
                  onChange={(event) => setUnsuspend(event.target.checked)}
                  type="checkbox"
                />
                Aktifkan kembali &amp; jalankan container LXD setelah diperpanjang
              </label>
            )}
          </div>

          <DialogFooter>
            <Btn onClick={onClose} variant="outline">
              Batal
            </Btn>
            <Btn onClick={() => onConfirm(instance.id, months, unsuspend)}>Simpan Perpanjangan</Btn>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}

export function VpsInstanceSuspendDialog({
  instance,
  onClose,
  onConfirm,
}: {
  instance?: AdminVpsInstance;
  onClose: () => void;
  onConfirm: (instanceId: number, reasonLabel: string) => void;
}) {
  const [reason, setReason] = useState<VpsSuspendReason>("overdue");

  useEffect(() => {
    setReason("overdue");
  }, [instance?.id]);

  const reasonLabel =
    VPS_SUSPEND_REASONS.find((item) => item.value === reason)?.label ??
    VPS_SUSPEND_REASONS[0].label;

  return (
    <Dialog
      open={Boolean(instance)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {instance && (
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tangguhkan {instance.containerName}?</DialogTitle>
            <DialogDescription>
              Container akan dihentikan (`lxc stop {instance.containerName}`) dan akses NAT ditutup
              sementara hingga diaktifkan kembali.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="vps-suspend-reason">Alasan penangguhan</Label>
            <Select
              onValueChange={(value) => value && setReason(value as VpsSuspendReason)}
              value={reason}
            >
              <SelectTrigger id="vps-suspend-reason">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {VPS_SUSPEND_REASONS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Btn onClick={onClose} variant="outline">
              Batal
            </Btn>
            <Button
              className="border-amber-300 bg-amber-500 text-white hover:bg-amber-600"
              onClick={() => onConfirm(instance.id, reasonLabel)}
              type="button"
            >
              Ya, Tangguhkan
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}

export function VpsInstanceTerminateDialog({
  instance,
  onClose,
  onConfirm,
}: {
  instance?: AdminVpsInstance;
  onClose: () => void;
  onConfirm: (instanceId: number) => void;
}) {
  return (
    <Dialog
      open={Boolean(instance)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {instance && (
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Hapus Permanen {instance.containerName}?</DialogTitle>
            <DialogDescription>
              Aksi ini akan menjalankan <code>lxc delete --force {instance.containerName}</code> dan
              melepaskan port NAT <b>{instance.natPort}</b>. Seluruh data di dalam container milik{" "}
              <b>{instance.customerName}</b> akan hilang permanen.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Btn onClick={onClose} variant="outline">
              Batal
            </Btn>
            <Button onClick={() => onConfirm(instance.id)} variant="destructive">
              Hapus Permanen
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
