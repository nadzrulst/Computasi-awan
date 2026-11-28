import { Pencil, Search, Trash2 } from "lucide-react";
import { Badge, Card, EmptyState } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn, formatRupiah } from "@/lib/utils";
import type { AdminSharedHostingPackage } from "@/types";

export function HostingPackageTable({
  packages,
  onEdit,
  onDelete,
  onToggle,
  selectedId,
}: {
  packages: AdminSharedHostingPackage[];
  onEdit: (hostingPackage: AdminSharedHostingPackage) => void;
  onDelete: (hostingPackage: AdminSharedHostingPackage) => void;
  onToggle: (id: number, isActive: boolean) => void;
  selectedId?: number;
}) {
  return (
    <Card>
      {packages.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Paket tidak ditemukan"
          desc="Ubah kata kunci atau filter untuk melihat paket lain."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Paket</th>
                <th className="px-5 py-3 font-semibold">Harga / bulan</th>
                <th className="px-5 py-3 font-semibold">Spesifikasi</th>
                <th className="px-5 py-3 font-semibold">Akun</th>
                <th className="px-5 py-3 font-semibold">Tampil</th>
                <th className="px-5 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {packages.map((hostingPackage) => (
                <tr
                  key={hostingPackage.id}
                  className={cn(
                    "transition-colors hover:bg-slate-50/70",
                    selectedId === hostingPackage.id && "bg-amber-50/60",
                  )}
                >
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-800">{hostingPackage.name}</span>
                      {hostingPackage.isPopular && <Badge status="Terlaris" />}
                    </div>
                    <span className="mt-1 block font-mono text-xs text-slate-400">
                      {hostingPackage.code}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-semibold whitespace-nowrap text-slate-800">
                    {formatRupiah(hostingPackage.priceMonthly)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex max-w-[410px] flex-wrap gap-1.5">
                      <Spec>{hostingPackage.diskGb} GB SSD</Spec>
                      <Spec>BW {hostingPackage.bandwidth}</Spec>
                      <Spec>{hostingPackage.domains} domain</Spec>
                      <Spec>{hostingPackage.emailAccounts} email</Spec>
                      <Spec>{hostingPackage.databases} database</Spec>
                      <Spec>PHP {hostingPackage.phpVersion}</Spec>
                    </div>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                    {hostingPackage.accountCount} akun
                  </td>
                  <td className="px-5 py-4">
                    <Switch
                      aria-label={`Tampilkan paket ${hostingPackage.name}`}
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
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function Spec({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">{children}</span>
  );
}
