"use client";

import { useEffect, useState } from "react";
import { Copy, Eye, EyeOff, KeyRound, MessageSquareText } from "lucide-react";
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
import type { AdminHostingAccount } from "@/types";
import {
  getHostingAccountStatus,
  HOSTING_PACKAGE_QUOTAS,
  HOSTING_STATUS_LABELS,
} from "./hosting-utils";

export function HostingDetailDialog({
  account,
  referenceDate,
  onClose,
  onCopy,
  onOpenWaInfo,
  onResetPassword,
}: {
  account?: AdminHostingAccount;
  referenceDate: string;
  onClose: () => void;
  onCopy: (label: string, value: string) => void;
  onOpenWaInfo: (account: AdminHostingAccount) => void;
  onResetPassword: (account: AdminHostingAccount) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setShowPassword(false);
  }, [account?.id]);

  const status = account ? getHostingAccountStatus(account, referenceDate) : undefined;
  const quota = account ? HOSTING_PACKAGE_QUOTAS[account.packageName] : undefined;

  return (
    <Dialog
      open={Boolean(account)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {account && status && quota && (
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-xl">
          <DialogHeader className="border-b border-slate-200 px-6 py-5 pr-14">
            <div className="flex flex-wrap items-center gap-2.5">
              <DialogTitle className="text-lg font-bold text-slate-900">
                {account.domain}
              </DialogTitle>
              <Badge status={HOSTING_STATUS_LABELS[status]} />
            </div>
            <DialogDescription className="sr-only">
              Detail akun hosting, informasi FTP, panel, serta kredensial login pelanggan.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 px-6 py-5">
            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Pelanggan</p>
                <p className="mt-0.5 font-semibold text-slate-900">{account.customerName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Paket</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {account.packageName} ({quota.diskGb} GB)
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Mulai aktif</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {formatTanggal(account.startedAt)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Jatuh tempo</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {formatTanggal(account.dueAt)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Panel akun</p>
                <p className="mt-0.5 font-mono text-xs font-semibold break-all text-slate-900">
                  https://{account.domain}/panel
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">FTP host</p>
                <p className="mt-0.5 font-mono text-xs font-semibold break-all text-slate-900">
                  ftp.{account.domain}
                </p>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-slate-500">Username</span>
                <div className="flex items-center gap-2">
                  <code className="font-mono text-xs font-bold text-slate-900">
                    {account.username}
                  </code>
                  <Button
                    onClick={() => onCopy("Username", account.username)}
                    size="sm"
                    variant="outline"
                  >
                    <Copy aria-hidden="true" />
                    Salin
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
                <span className="text-xs font-medium text-slate-500">Password</span>
                <div className="flex items-center gap-2">
                  <code className="font-mono text-xs font-bold text-slate-900">
                    {showPassword ? account.password : "••••••••••"}
                  </code>
                  <Button
                    onClick={() => setShowPassword((visible) => !visible)}
                    size="sm"
                    variant="outline"
                  >
                    {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                    {showPassword ? "Sembunyikan" : "Lihat"}
                  </Button>
                  <Button
                    onClick={() => onCopy("Password", account.password)}
                    size="sm"
                    variant="outline"
                  >
                    <Copy aria-hidden="true" />
                    Salin
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="mx-0 mb-0 flex-wrap justify-between border-t border-slate-200 bg-slate-50 px-6 py-4 sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <Button
                className="border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                onClick={() => onResetPassword(account)}
                type="button"
                variant="outline"
              >
                <KeyRound aria-hidden="true" />
                Reset password
              </Button>
              <Button
                className="border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                onClick={() => onOpenWaInfo(account)}
                type="button"
                variant="outline"
              >
                <MessageSquareText aria-hidden="true" />
                Format Info WA
              </Button>
            </div>
            <Btn onClick={onClose}>Tutup</Btn>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
