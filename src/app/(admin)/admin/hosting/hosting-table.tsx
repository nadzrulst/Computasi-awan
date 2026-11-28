import {
  CalendarPlus,
  Eye,
  Globe,
  MessageSquareText,
  PauseCircle,
  PlayCircle,
  Trash2,
} from "lucide-react";
import { Badge, EmptyState } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { cn, formatTanggal } from "@/lib/utils";
import type { AdminHostingAccount } from "@/types";
import {
  getDaysUntilDue,
  getHostingAccountStatus,
  getUsagePercent,
  HOSTING_PACKAGE_QUOTAS,
  HOSTING_STATUS_LABELS,
} from "./hosting-utils";

export function HostingTable({
  accounts,
  referenceDate,
  extendingAccountId,
  deletingAccountId,
  suspendingAccountId,
  onDetail,
  onExtend,
  onOpenWaInfo,
  onToggle,
  onDelete,
}: {
  accounts: AdminHostingAccount[];
  referenceDate: string;
  extendingAccountId?: number;
  deletingAccountId?: number;
  suspendingAccountId?: number;
  onDetail: (account: AdminHostingAccount) => void;
  onExtend: (account: AdminHostingAccount) => void;
  onOpenWaInfo: (account: AdminHostingAccount) => void;
  onToggle: (account: AdminHostingAccount) => void;
  onDelete: (account: AdminHostingAccount) => void;
}) {
  if (accounts.length === 0) {
    return (
      <EmptyState
        icon={Globe}
        title="Tidak ada akun yang cocok"
        desc="Ubah kata kunci pencarian, pilih filter lain, atau buat akun baru."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1060px] text-left text-sm">
        <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
          <tr>
            <th className="px-5 py-3 font-semibold">Domain</th>
            <th className="px-5 py-3 font-semibold">Pelanggan</th>
            <th className="px-5 py-3 font-semibold">Paket</th>
            <th className="px-5 py-3 font-semibold">Pemakaian</th>
            <th className="px-5 py-3 font-semibold">Jatuh tempo</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {accounts.map((account) => {
            const status = getHostingAccountStatus(account, referenceDate);
            const quota = HOSTING_PACKAGE_QUOTAS[account.packageName];
            const diskPercent = getUsagePercent(account.diskUsedGb, quota.diskGb) ?? 0;
            const bandwidthPercent = getUsagePercent(account.bandwidthUsedGb, quota.bandwidthGb);
            const daysLeft = getDaysUntilDue(account.dueAt, referenceDate);

            return (
              <tr
                key={account.id}
                className={cn(
                  "transition-colors hover:bg-slate-50/70",
                  extendingAccountId === account.id && "bg-blue-50/60 hover:bg-blue-50/80",
                  deletingAccountId === account.id && "bg-red-50/70 hover:bg-red-50/80",
                  suspendingAccountId === account.id && "bg-amber-50/70 hover:bg-amber-50/80",
                )}
              >
                <td className="px-5 py-4">
                  <p className="font-semibold text-slate-900">{account.domain}</p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">{account.username}</p>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-slate-700">
                  {account.customerName}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <span className="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-600/20">
                    {account.packageName}
                  </span>
                </td>
                <td className="min-w-44 px-5 py-4">
                  <div className="space-y-2.5">
                    <div>
                      <div className="mb-1 flex justify-between gap-2 text-xs">
                        <span className="text-slate-500">Disk</span>
                        <span className="font-medium text-slate-700 tabular-nums">
                          {account.diskUsedGb} / {quota.diskGb} GB
                        </span>
                      </div>
                      <div
                        aria-label={`Pemakaian disk ${diskPercent}%`}
                        aria-valuemax={100}
                        aria-valuemin={0}
                        aria-valuenow={diskPercent}
                        className="h-2 overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                      >
                        <div
                          className={cn(
                            "h-full rounded-full",
                            diskPercent > 80 ? "bg-red-500" : "bg-amber-500",
                          )}
                          style={{ width: `${diskPercent}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between gap-2 text-xs">
                        <span className="text-slate-500">Bandwidth</span>
                        <span className="font-medium text-slate-700 tabular-nums">
                          {account.bandwidthUsedGb} GB
                          {quota.bandwidthGb ? ` / ${quota.bandwidthGb} GB` : " · unlimited"}
                        </span>
                      </div>
                      <div
                        aria-label="Pemakaian bandwidth"
                        aria-valuemax={100}
                        aria-valuemin={0}
                        aria-valuenow={bandwidthPercent ?? 8}
                        className="h-2 overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                      >
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{ width: `${bandwidthPercent ?? 8}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <p className="font-medium text-slate-800">{formatTanggal(account.dueAt)}</p>
                  <p
                    className={cn(
                      "mt-0.5 text-xs font-semibold",
                      daysLeft < 0
                        ? "text-red-600"
                        : daysLeft <= 7
                          ? "text-amber-700"
                          : "text-slate-500",
                    )}
                  >
                    {daysLeft < 0 ? `Lewat ${-daysLeft} hari` : `${daysLeft} hari lagi`}
                  </p>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <Badge status={HOSTING_STATUS_LABELS[status]} />
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <Button
                      aria-label={`Info akun WA ${account.domain}`}
                      className="border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                      onClick={() => onOpenWaInfo(account)}
                      size="sm"
                      variant="outline"
                    >
                      <MessageSquareText aria-hidden="true" />
                      Info WA
                    </Button>
                    <Button
                      aria-label={`Detail akun ${account.domain}`}
                      onClick={() => onDetail(account)}
                      size="sm"
                      variant="outline"
                    >
                      <Eye aria-hidden="true" />
                      Detail
                    </Button>
                    <Button
                      aria-label={`Perpanjang akun ${account.domain}`}
                      onClick={() => onExtend(account)}
                      size="sm"
                      variant="outline"
                    >
                      <CalendarPlus aria-hidden="true" />
                      Perpanjang
                    </Button>
                    <Button
                      aria-label={`${account.isActive ? "Tangguhkan" : "Aktifkan"} akun ${account.domain}`}
                      className={cn(
                        account.isActive
                          ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                          : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
                      )}
                      onClick={() => onToggle(account)}
                      size="sm"
                      variant="outline"
                    >
                      {account.isActive ? (
                        <>
                          <PauseCircle aria-hidden="true" />
                          Tangguhkan
                        </>
                      ) : (
                        <>
                          <PlayCircle aria-hidden="true" />
                          Aktifkan
                        </>
                      )}
                    </Button>
                    <Button
                      aria-label={`Hapus akun ${account.domain}`}
                      onClick={() => onDelete(account)}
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
