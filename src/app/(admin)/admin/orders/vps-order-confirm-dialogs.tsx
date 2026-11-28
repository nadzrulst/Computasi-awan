"use client";

import { useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { cn, formatRupiah } from "@/lib/utils";
import type { AdminVpsOrder } from "@/types";
import { VPS_CANCEL_REASONS, type VpsCancelReason } from "./vps-order-utils";

export function VpsOrderPayDialog({
  order,
  onClose,
  onConfirm,
}: {
  order?: AdminVpsOrder;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog
      open={Boolean(order)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {order && (
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-md">
          <DialogHeader className="px-6 pt-7 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 aria-hidden="true" className="h-6 w-6" />
            </span>
            <DialogTitle className="text-lg font-bold text-slate-900">
              Konfirmasi Pembayaran?
            </DialogTitle>
            <DialogDescription className="mx-auto max-w-sm text-sm leading-relaxed">
              Konfirmasi pembayaran <strong className="font-mono">{order.orderCode}</strong> sebesar{" "}
              <strong>{formatRupiah(order.total)}</strong> sudah diterima?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mx-0 mt-5 mb-0 border-t border-slate-200 bg-slate-50 px-6 py-4">
            <Btn onClick={onClose} variant="outline">
              Batal
            </Btn>
            <Btn onClick={onConfirm}>
              <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
              Ya, Sudah Dibayar
            </Btn>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}

const DEFAULT_CANCEL_REASON: VpsCancelReason = "hypervisor_full";

export function VpsOrderCancelDialog({
  order,
  onClose,
  onConfirm,
}: {
  order?: AdminVpsOrder;
  onClose: () => void;
  onConfirm: (reasonLabel: string) => void;
}) {
  const [reason, setReason] = useState<VpsCancelReason>(DEFAULT_CANCEL_REASON);
  const [customNote, setCustomNote] = useState("");

  const selectedReasonLabel =
    VPS_CANCEL_REASONS.find((item) => item.value === reason)?.label ?? VPS_CANCEL_REASONS[1].label;

  function resetAndClose() {
    setReason(DEFAULT_CANCEL_REASON);
    setCustomNote("");
    onClose();
  }

  function handleConfirm() {
    const cleanNote = customNote.trim();
    const resolvedReason =
      reason === "other" && cleanNote
        ? `${selectedReasonLabel}: ${cleanNote}`
        : selectedReasonLabel;
    setReason(DEFAULT_CANCEL_REASON);
    setCustomNote("");
    onConfirm(resolvedReason);
  }

  return (
    <Dialog
      open={Boolean(order)}
      onOpenChange={(open) => {
        if (!open) resetAndClose();
      }}
    >
      {order && (
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-[540px]">
          <DialogHeader className="px-6 pt-7 text-center">
            <span className="mx-auto mb-1 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle aria-hidden="true" className="h-8 w-8" />
            </span>
            <DialogTitle className="text-xl font-bold text-slate-900">
              Batalkan Pesanan VPS RDP?
            </DialogTitle>
            <DialogDescription className="mx-auto max-w-md text-sm leading-relaxed">
              Tindakan ini akan mengubah status pesanan menjadi{" "}
              <strong className="text-red-700">Dibatalkan</strong> dan menghapus antrean aktivasi
              server untuk pesanan ini.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 px-6 py-5">
            {/* Target order summary */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-left">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">Kode Order</span>
                <strong className="font-mono text-xs text-slate-900">{order.orderCode}</strong>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">Nama Pelanggan</span>
                <strong className="text-right text-sm text-slate-900">
                  {order.customerName} ({order.customerEmail})
                </strong>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">Layanan Dipesan</span>
                <span className="text-right text-sm text-slate-700">
                  {order.packageName} ({formatRupiah(order.total)} / bln)
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">Status Pembayaran</span>
                <span
                  className={cn(
                    "text-sm font-bold",
                    order.isPaid ? "text-emerald-700" : "text-red-700",
                  )}
                >
                  {order.isPaid ? "Sudah Dibayar (Lunas)" : "Belum Dibayar"}
                </span>
              </div>
            </div>

            {/* Refund warning for paid orders */}
            {order.isPaid && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-left">
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                />
                <p className="text-xs leading-relaxed text-amber-900">
                  <strong>Perhatian Pengembalian Dana (Refund):</strong> Karena pesanan ini
                  berstatus <em>Sudah dibayar</em>, pastikan Anda memproses pengembalian dana manual
                  ke rekening pelanggan atau mengonfirmasi via WhatsApp.
                </p>
              </div>
            )}

            {/* Cancellation reason */}
            <div className="space-y-2 text-left">
              <Label
                className="block text-xs font-bold text-slate-700"
                htmlFor="cancel-reason-select"
              >
                Alasan Pembatalan Pesanan
              </Label>
              <Select
                onValueChange={(value) => {
                  const found = VPS_CANCEL_REASONS.find((item) => item.value === value);
                  if (found) setReason(found.value);
                }}
                value={reason}
              >
                <SelectTrigger className="h-10 w-full" id="cancel-reason-select">
                  <SelectValue>{selectedReasonLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {VPS_CANCEL_REASONS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {reason === "other" && (
                <Textarea
                  aria-label="Keterangan alasan pembatalan"
                  onChange={(event) => setCustomNote(event.target.value)}
                  placeholder="Tuliskan keterangan alasan pembatalan..."
                  rows={2}
                  value={customNote}
                />
              )}
            </div>
          </div>

          <DialogFooter className="mx-0 mb-0 border-t border-slate-200 bg-slate-50 px-6 py-4">
            <Btn onClick={resetAndClose} variant="outline">
              Kembali
            </Btn>
            <Button onClick={handleConfirm} variant="destructive">
              <XCircle aria-hidden="true" />
              Konfirmasi Batalkan Pesanan
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
