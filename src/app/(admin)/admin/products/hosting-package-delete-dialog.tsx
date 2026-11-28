import { AlertTriangle, Info, Trash2 } from "lucide-react";
import { Btn, Card } from "@/components/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn, formatRupiah } from "@/lib/utils";
import type { AdminSharedHostingPackage } from "@/types";

export function HostingPackageDeleteDialog({
  hostingPackage,
  onClose,
  onDelete,
  onDisable,
}: {
  hostingPackage?: AdminSharedHostingPackage;
  onClose: () => void;
  onDelete: () => void;
  onDisable: () => void;
}) {
  const isAssigned = Boolean(hostingPackage?.accountCount);

  return (
    <Dialog
      open={Boolean(hostingPackage)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="p-5 pb-3 sm:p-6 sm:pb-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="min-w-0 pt-0.5">
              <DialogTitle className="text-lg font-bold text-slate-900">
                Hapus Paket Hosting?
              </DialogTitle>
              <DialogDescription className="mt-1 text-xs">
                Konfirmasi penghapusan katalog paket
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {hostingPackage && (
          <div className="space-y-3 px-5 pb-5 sm:px-6 sm:pb-6">
            <p className="text-sm leading-relaxed text-slate-600">
              {isAssigned ? (
                <>
                  Paket <strong className="text-slate-900">{hostingPackage.name}</strong> masih
                  digunakan oleh pelanggan. Nonaktifkan paket agar tidak tampil di katalog.
                </>
              ) : (
                <>
                  Apakah Anda yakin ingin menghapus paket{" "}
                  <strong className="text-slate-900">{hostingPackage.name}</strong>{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">
                    {hostingPackage.code}
                  </code>
                  ? Tindakan ini tidak dapat dibatalkan dan paket akan dihapus permanen dari
                  katalog.
                </>
              )}
            </p>

            <Card className="space-y-2 rounded-lg bg-slate-50 p-3 shadow-none">
              <PackageDetailRow label="Nama Paket" value={hostingPackage.name} />
              <PackageDetailRow
                label="Harga Katalog"
                value={`${formatRupiah(hostingPackage.priceMonthly)} / bln`}
              />
              <PackageDetailRow
                label="Akun Terpasang"
                value={`${hostingPackage.accountCount} akun aktif`}
                valueClassName={isAssigned ? "text-amber-700" : "text-emerald-700"}
              />
            </Card>

            <div className="flex items-start gap-2 rounded-lg border border-l-4 border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
              <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {isAssigned
                  ? "Paket dengan akun aktif tidak dapat dihapus. Nonaktifkan paket untuk menghentikan pemesanan baru."
                  : "Pastikan tidak ada akun aktif yang bergantung pada paket ini sebelum menghapus."}
              </span>
            </div>
          </div>
        )}

        <DialogFooter className="border-t border-slate-200 bg-slate-50 p-4 sm:px-6">
          <Btn onClick={onClose} variant="outline">
            Batal
          </Btn>
          {isAssigned ? (
            <Btn onClick={onDisable}>Nonaktifkan Paket</Btn>
          ) : (
            <Button onClick={onDelete} variant="destructive">
              <Trash2 aria-hidden="true" />
              Ya, Hapus Paket
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PackageDetailRow({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs">
      <span className="text-slate-500">{label}</span>
      <span className={cn("text-right font-semibold text-slate-800", valueClassName)}>{value}</span>
    </div>
  );
}
