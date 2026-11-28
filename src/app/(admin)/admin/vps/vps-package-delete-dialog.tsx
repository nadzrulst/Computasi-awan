"use client";

import { useEffect, useState } from "react";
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
import { formatRupiah } from "@/lib/utils";
import type { AdminVpsPackage } from "@/types";
import { VpsPackageSpecs } from "./vps-package-specs";

export function VpsPackageDeleteDialog({
  hostingPackage,
  onClose,
  onDelete,
  onDisable,
}: {
  hostingPackage?: AdminVpsPackage;
  onClose: () => void;
  onDelete: () => void;
  onDisable: () => void;
}) {
  const [isConfirmed, setIsConfirmed] = useState(false);
  const hasActiveVps = Boolean(hostingPackage?.activeVpsCount);
  const isAtCapacity = Boolean(
    hostingPackage && hostingPackage.activeVpsCount >= hostingPackage.slotLimit,
  );

  useEffect(() => {
    setIsConfirmed(false);
  }, [hostingPackage]);

  return (
    <Dialog
      open={Boolean(hostingPackage)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {hostingPackage && (
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-lg">
          <DialogHeader className="px-6 pt-7 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 aria-hidden="true" className="h-7 w-7" />
            </span>
            <DialogTitle className="text-lg font-bold text-slate-900">
              Hapus Paket VPS RDP?
            </DialogTitle>
            <DialogDescription className="mx-auto max-w-sm text-sm leading-relaxed">
              {hasActiveVps
                ? "Paket ini masih digunakan VPS aktif. Sembunyikan dari katalog untuk menghentikan pesanan baru tanpa mengganggu layanan."
                : "Tindakan ini akan menghapus paket dari katalog secara permanen dan tidak dapat dibatalkan."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 px-6 py-5">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900">{hostingPackage.name}</p>
                  <code className="mt-1 inline-block rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                    {hostingPackage.code}
                  </code>
                </div>
                <p className="font-bold text-emerald-700">
                  {formatRupiah(hostingPackage.priceMonthly)}{" "}
                  <span className="text-xs font-medium text-slate-500">/ bln</span>
                </p>
              </div>
              <VpsPackageSpecs hostingPackage={hostingPackage} />
              <div className="flex items-center justify-between gap-3 border-t border-dashed border-slate-300 pt-3 text-xs">
                <span className="text-slate-500">Status slot terpakai</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700 tabular-nums">
                    {hostingPackage.activeVpsCount} / {hostingPackage.slotLimit} slot
                  </span>
                  <Badge status={isAtCapacity ? "Penuh" : "Tersedia"} />
                </div>
              </div>
            </div>
            {hasActiveVps && (
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                />
                <p>
                  <strong>Perhatian:</strong> Masih ada {hostingPackage.activeVpsCount} VPS aktif
                  yang menggunakan paket ini. Paket aktif tidak dapat dihapus; nonaktifkan penjualan
                  untuk menghentikan pesanan baru tanpa mengganggu layanan yang berjalan.
                </p>
              </div>
            )}
            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg bg-slate-100 p-3 text-xs leading-relaxed text-slate-700">
              <input
                checked={isConfirmed}
                className="mt-0.5 h-4 w-4 shrink-0 accent-red-600"
                onChange={(event) => setIsConfirmed(event.target.checked)}
                type="checkbox"
              />
              <span>
                {hasActiveVps
                  ? "Saya memahami paket akan disembunyikan, sementara layanan VPS aktif tetap berjalan."
                  : "Saya memahami konsekuensi penghapusan paket ini terhadap operasional layanan."}
              </span>
            </label>
          </div>
          <DialogFooter className="mx-0 mb-0 border-t border-slate-200 bg-slate-50 px-6 py-4">
            <Btn onClick={onClose} variant="outline">
              Batal
            </Btn>
            {hasActiveVps ? (
              <Btn
                className="disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!isConfirmed}
                onClick={onDisable}
              >
                Sembunyikan Paket
              </Btn>
            ) : (
              <Button disabled={!isConfirmed} onClick={onDelete} variant="destructive">
                <Trash2 aria-hidden="true" />
                Hapus Paket Permanen
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
