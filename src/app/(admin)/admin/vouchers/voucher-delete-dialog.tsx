"use client";

import { AlertTriangle, Trash2 } from "lucide-react";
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
import { formatTanggal } from "@/lib/utils";
import type { AdminVoucher } from "@/types";
import {
  formatVoucherDiscount,
  getVoucherStatus,
  VOUCHER_SCOPE_LABELS,
  VOUCHER_STATUS_LABELS,
} from "./voucher-utils";

export function VoucherDeleteDialog({
  voucher,
  referenceDate,
  onClose,
  onDelete,
  onDisable,
}: {
  voucher?: AdminVoucher;
  referenceDate: string;
  onClose: () => void;
  onDelete: () => void;
  onDisable: () => void;
}) {
  const hasUsage = Boolean(voucher?.usedCount);
  const status = voucher ? getVoucherStatus(voucher, referenceDate) : undefined;

  return (
    <Dialog
      open={Boolean(voucher)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {voucher && status && (
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-md">
          <DialogHeader className="px-6 pt-7 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 aria-hidden="true" className="h-6 w-6" />
            </span>
            <DialogTitle className="text-lg font-bold text-slate-900">Hapus Voucher?</DialogTitle>
            <DialogDescription className="mx-auto max-w-sm text-sm leading-relaxed">
              {hasUsage
                ? "Voucher ini sudah pernah dipakai pelanggan. Nonaktifkan saja agar riwayat transaksi tetap utuh."
                : "Voucher yang belum pernah dipakai akan dihapus permanen dari daftar promo."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 px-6 py-5">
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <code className="rounded bg-amber-100 px-2 py-0.5 font-mono text-sm font-bold text-amber-800">
                  {voucher.code}
                </code>
                <Badge status={VOUCHER_STATUS_LABELS[status]} />
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Potongan ({VOUCHER_SCOPE_LABELS[voucher.scope]})</span>
                <strong className="text-slate-900">{formatVoucherDiscount(voucher)}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Pemakaian / Berlaku s.d.</span>
                <span className="font-medium text-slate-800 tabular-nums">
                  {voucher.usedCount}/{voucher.usageLimit} · {formatTanggal(voucher.expiresAt)}
                </span>
              </div>
            </div>

            {hasUsage && (
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                />
                <p>
                  Voucher <strong>{voucher.code}</strong> sudah dipakai{" "}
                  <strong>{voucher.usedCount} kali</strong>. Nonaktifkan voucher untuk mencegah
                  pemakaian baru tanpa merusak laporan pesanan lama.
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="mx-0 mb-0 border-t border-slate-200 bg-slate-50 px-6 py-4">
            <Btn onClick={onClose} variant="outline">
              Batal
            </Btn>
            {hasUsage ? (
              <Btn onClick={onDisable}>Nonaktifkan Voucher</Btn>
            ) : (
              <Button onClick={onDelete} variant="destructive">
                <Trash2 aria-hidden="true" />
                Hapus Permanen
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
