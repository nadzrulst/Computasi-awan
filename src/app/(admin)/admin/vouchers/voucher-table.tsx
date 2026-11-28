import { Copy, Pencil, Ticket, Trash2 } from "lucide-react";
import { Badge, EmptyState } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn, formatRupiah, formatTanggal } from "@/lib/utils";
import type { AdminVoucher } from "@/types";
import {
  formatVoucherDiscount,
  getVoucherStatus,
  VOUCHER_SCOPE_LABELS,
  VOUCHER_STATUS_LABELS,
} from "./voucher-utils";

export function VoucherTable({
  vouchers,
  referenceDate,
  editingVoucherId,
  onCopyCode,
  onEdit,
  onDelete,
  onToggle,
}: {
  vouchers: AdminVoucher[];
  referenceDate: string;
  editingVoucherId?: number;
  onCopyCode: (code: string) => void;
  onEdit: (voucher: AdminVoucher) => void;
  onDelete: (voucher: AdminVoucher) => void;
  onToggle: (id: number, isActive: boolean) => void;
}) {
  if (vouchers.length === 0) {
    return (
      <EmptyState
        icon={Ticket}
        title="Tidak ada voucher yang cocok"
        desc="Ubah kata kunci pencarian, pilih filter lain, atau buat voucher baru."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1040px] text-left text-sm">
        <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
          <tr>
            <th className="px-5 py-3 font-semibold">Kode</th>
            <th className="px-5 py-3 font-semibold">Potongan</th>
            <th className="px-5 py-3 font-semibold">Berlaku untuk</th>
            <th className="px-5 py-3 font-semibold">Min. order</th>
            <th className="px-5 py-3 font-semibold">Pemakaian</th>
            <th className="px-5 py-3 font-semibold">Masa berlaku</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 font-semibold">Aktif</th>
            <th className="px-5 py-3 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {vouchers.map((voucher) => {
            const status = getVoucherStatus(voucher, referenceDate);
            const usagePercent =
              voucher.usageLimit > 0
                ? Math.min(100, Math.round((voucher.usedCount / voucher.usageLimit) * 100))
                : 0;
            const isExhausted = voucher.usedCount >= voucher.usageLimit;

            return (
              <tr
                key={voucher.id}
                className={cn(
                  "transition-colors hover:bg-slate-50/70",
                  editingVoucherId === voucher.id && "bg-amber-50/60",
                )}
              >
                <td className="px-5 py-4">
                  <button
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-amber-400 bg-amber-50 px-2.5 py-1 font-mono text-xs font-bold text-amber-800 transition-colors hover:bg-amber-100"
                    onClick={() => onCopyCode(voucher.code)}
                    title="Salin kode voucher"
                    type="button"
                  >
                    <span>{voucher.code}</span>
                    <Copy aria-hidden="true" className="h-3.5 w-3.5 text-amber-600" />
                  </button>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <p className="font-bold text-slate-900">{formatVoucherDiscount(voucher)}</p>
                  <p className="text-xs text-slate-500">
                    {voucher.discountType === "percent" ? "potongan persen" : "potongan nominal"}
                  </p>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-slate-700">
                  {VOUCHER_SCOPE_LABELS[voucher.scope]}
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-slate-600 tabular-nums">
                  {voucher.minOrder > 0 ? formatRupiah(voucher.minOrder) : "Tanpa minimum"}
                </td>
                <td className="min-w-36 px-5 py-4">
                  <div className="mb-1.5 flex justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-700 tabular-nums">
                      {voucher.usedCount} / {voucher.usageLimit}
                    </span>
                    <span
                      className={cn("text-slate-500 tabular-nums", isExhausted && "text-amber-700")}
                    >
                      {usagePercent}%
                    </span>
                  </div>
                  <div
                    aria-label={`Pemakaian voucher ${usagePercent}%`}
                    aria-valuemax={100}
                    aria-valuemin={0}
                    aria-valuenow={usagePercent}
                    className="h-2 overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                  >
                    <div
                      className={cn(
                        "h-full rounded-full",
                        isExhausted ? "bg-amber-500" : "bg-blue-500",
                      )}
                      style={{ width: `${usagePercent}%` }}
                    />
                  </div>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                  {formatTanggal(voucher.expiresAt)}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <Badge status={VOUCHER_STATUS_LABELS[status]} />
                </td>
                <td className="px-5 py-4">
                  <Switch
                    aria-label={`Aktifkan ${voucher.code}`}
                    checked={voucher.isActive}
                    onCheckedChange={(checked) => onToggle(voucher.id, checked)}
                  />
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <Button
                      aria-label={`Edit voucher ${voucher.code}`}
                      onClick={() => onEdit(voucher)}
                      size="sm"
                      variant={editingVoucherId === voucher.id ? "default" : "outline"}
                    >
                      <Pencil aria-hidden="true" />
                      Edit
                    </Button>
                    <Button
                      aria-label={`Hapus voucher ${voucher.code}`}
                      onClick={() => onDelete(voucher)}
                      size="sm"
                      variant="destructive"
                    >
                      <Trash2 aria-hidden="true" />
                      Hapus
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
