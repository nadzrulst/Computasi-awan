import { Pencil, Search, Trash2 } from "lucide-react";
import { Badge, EmptyState } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn, formatRupiah } from "@/lib/utils";
import type { AdminVpsPackage } from "@/types";
import { VpsPackageSpecs } from "./vps-package-specs";

export function VpsPackageTable({
  packages,
  editingPackageId,
  onEdit,
  onDelete,
  onToggle,
}: {
  packages: AdminVpsPackage[];
  editingPackageId?: number;
  onEdit: (hostingPackage: AdminVpsPackage) => void;
  onDelete: (hostingPackage: AdminVpsPackage) => void;
  onToggle: (id: number, isActive: boolean) => void;
}) {
  if (packages.length === 0) {
    return (
      <EmptyState
        icon={Search}
        title="Paket VPS tidak ditemukan"
        desc="Ubah kata kunci atau filter status untuk mencari paket lain."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
          <tr>
            <th className="px-5 py-3 font-semibold">Paket</th>
            <th className="px-5 py-3 font-semibold">Harga / bulan</th>
            <th className="px-5 py-3 font-semibold">Spesifikasi</th>
            <th className="px-5 py-3 font-semibold">Slot terpakai</th>
            <th className="px-5 py-3 font-semibold">Dijual</th>
            <th className="px-5 py-3 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {packages.map((hostingPackage) => {
            const slotPercent =
              hostingPackage.slotLimit > 0
                ? Math.min(
                    100,
                    Math.round((hostingPackage.activeVpsCount / hostingPackage.slotLimit) * 100),
                  )
                : 0;
            const isFull = hostingPackage.activeVpsCount >= hostingPackage.slotLimit;
            const availableSlots = Math.max(
              0,
              hostingPackage.slotLimit - hostingPackage.activeVpsCount,
            );
            const catalogBadge =
              hostingPackage.catalogBadge || (hostingPackage.isPopular ? "Terlaris" : "");

            return (
              <tr
                key={hostingPackage.id}
                className={cn(
                  "transition-colors hover:bg-slate-50/70",
                  editingPackageId === hostingPackage.id && "bg-emerald-50/50",
                )}
              >
                <td className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-800">{hostingPackage.name}</span>
                    {catalogBadge && <Badge status={catalogBadge} />}
                  </div>
                  <span className="mt-1 block font-mono text-xs text-slate-400">
                    {hostingPackage.code}
                  </span>
                </td>
                <td className="px-5 py-4 font-semibold whitespace-nowrap text-slate-800">
                  {formatRupiah(hostingPackage.priceMonthly)}
                </td>
                <td className="px-5 py-4">
                  <VpsPackageSpecs hostingPackage={hostingPackage} />
                </td>
                <td className="min-w-36 px-5 py-4">
                  <div className="mb-1.5 flex justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-700 tabular-nums">
                      {hostingPackage.activeVpsCount} / {hostingPackage.slotLimit}
                    </span>
                    <span className={cn("text-slate-500", isFull && "font-medium text-red-600")}>
                      {isFull ? "Penuh" : `${availableSlots} sisa`}
                    </span>
                  </div>
                  <div
                    aria-label={`Slot terpakai ${slotPercent}%`}
                    aria-valuemax={100}
                    aria-valuemin={0}
                    aria-valuenow={slotPercent}
                    className="h-2 overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                  >
                    <div
                      className={cn("h-full rounded-full", isFull ? "bg-red-500" : "bg-blue-500")}
                      style={{ width: `${slotPercent}%` }}
                    />
                  </div>
                </td>
                <td className="px-5 py-4">
                  <Switch
                    aria-label={`Jual ${hostingPackage.name}`}
                    checked={hostingPackage.isActive}
                    onCheckedChange={(checked) => onToggle(hostingPackage.id, checked)}
                  />
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <Button
                      aria-label={`Edit paket ${hostingPackage.name}`}
                      onClick={() => onEdit(hostingPackage)}
                      size="sm"
                      variant="outline"
                    >
                      <Pencil aria-hidden="true" />
                      Edit
                    </Button>
                    <Button
                      aria-label={`Hapus paket ${hostingPackage.name}`}
                      onClick={() => onDelete(hostingPackage)}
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
