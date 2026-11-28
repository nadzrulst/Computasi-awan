"use client";

import { useState } from "react";
import { Copy, KeyRound } from "lucide-react";
import { Btn } from "@/components/ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { PanelFtpAccount } from "@/types";
import { FTP_HOST, generateFtpPassword } from "./ftp-utils";

export type FtpDialogMode =
  | { type: "password"; account: PanelFtpAccount }
  | { type: "quota"; account: PanelFtpAccount }
  | { type: "client"; account: PanelFtpAccount }
  | { type: "delete"; account: PanelFtpAccount }
  | null;

interface FtpDialogsProps {
  mode: FtpDialogMode;
  onClose: () => void;
  onUpdatePassword: (account: PanelFtpAccount) => void;
  onUpdateQuota: (account: PanelFtpAccount, quotaMb: number | null) => void;
  onCopyConfig: (label: string) => void;
  onDelete: (account: PanelFtpAccount) => void;
}

export function FtpDialogs({
  mode,
  onClose,
  onUpdatePassword,
  onUpdateQuota,
  onCopyConfig,
  onDelete,
}: FtpDialogsProps) {
  return (
    <Dialog open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        {mode?.type === "password" && (
          <PasswordForm
            key={mode.account.id}
            account={mode.account}
            onCancel={onClose}
            onSubmit={() => onUpdatePassword(mode.account)}
          />
        )}

        {mode?.type === "quota" && (
          <QuotaForm
            key={mode.account.id}
            account={mode.account}
            onCancel={onClose}
            onSubmit={(quota) => onUpdateQuota(mode.account, quota)}
          />
        )}

        {mode?.type === "client" && (
          <ClientConfigView account={mode.account} onClose={onClose} onCopy={onCopyConfig} />
        )}

        {mode?.type === "delete" && (
          <div className="space-y-4">
            <DialogHeader>
              <DialogTitle>Hapus Akun FTP?</DialogTitle>
              <DialogDescription>
                Akses FTP untuk{" "}
                <span className="font-mono font-semibold">{mode.account.username}</span> akan
                dicabut. File di dalam <span className="font-mono">{mode.account.directory}</span>{" "}
                tidak akan dihapus.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Btn variant="outline" onClick={onClose}>
                Batal
              </Btn>
              <button
                type="button"
                onClick={() => onDelete(mode.account)}
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-red-700"
              >
                Hapus Akun
              </button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function PasswordForm({
  account,
  onCancel,
  onSubmit,
}: {
  account: PanelFtpAccount;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  const [password, setPassword] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password.trim()) return;
    onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Ubah Kata Sandi FTP</DialogTitle>
        <DialogDescription>
          Atur kata sandi baru untuk{" "}
          <span className="font-mono font-semibold">{account.username}</span>
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-700">Kata Sandi Baru</label>
        <div className="flex gap-2">
          <Input
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 8 karakter"
            className="h-9 flex-1 font-mono text-xs"
          />
          <Btn variant="outline" onClick={() => setPassword(generateFtpPassword())}>
            <KeyRound className="h-3.5 w-3.5" />
            Acak
          </Btn>
        </div>
      </div>
      <DialogFooter>
        <Btn variant="outline" onClick={onCancel}>
          Batal
        </Btn>
        <Btn type="submit" disabled={password.trim().length < 6}>
          Simpan Sandi
        </Btn>
      </DialogFooter>
    </form>
  );
}

function QuotaForm({
  account,
  onCancel,
  onSubmit,
}: {
  account: PanelFtpAccount;
  onCancel: () => void;
  onSubmit: (quotaMb: number | null) => void;
}) {
  const [isUnlimited, setIsUnlimited] = useState(account.quotaMb === null);
  const [quotaMb, setQuotaMb] = useState(String(account.quotaMb ?? 2048));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(isUnlimited ? null : Math.max(50, Number.parseInt(quotaMb, 10) || 2048));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Ubah Kuota Penyimpanan</DialogTitle>
        <DialogDescription>
          Batasi ruang disk untuk{" "}
          <span className="font-mono font-semibold">{account.username}</span>
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        <div className="flex items-center gap-4 text-xs">
          <label className="flex cursor-pointer items-center gap-1.5 text-slate-700">
            <input
              type="radio"
              checked={!isUnlimited}
              onChange={() => setIsUnlimited(false)}
              className="h-3.5 w-3.5 accent-blue-600"
            />
            <span>Tentukan (MB)</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5 text-slate-700">
            <input
              type="radio"
              checked={isUnlimited}
              onChange={() => setIsUnlimited(true)}
              className="h-3.5 w-3.5 accent-blue-600"
            />
            <span>Tak Terbatas</span>
          </label>
        </div>

        {!isUnlimited && (
          <Input
            type="number"
            min={50}
            value={quotaMb}
            onChange={(e) => setQuotaMb(e.target.value)}
            className="h-9 font-mono"
          />
        )}
      </div>

      <DialogFooter>
        <Btn variant="outline" onClick={onCancel}>
          Batal
        </Btn>
        <Btn type="submit">Simpan Kuota</Btn>
      </DialogFooter>
    </form>
  );
}

function ClientConfigView({
  account,
  onClose,
  onCopy,
}: {
  account: PanelFtpAccount;
  onClose: () => void;
  onCopy: (label: string) => void;
}) {
  const rows = [
    ["Username FTP", account.username],
    ["Server FTP", FTP_HOST],
    ["Port FTP", "21"],
    ["Enkripsi", "FTP over Explicit TLS (FTPES)"],
    ["Direktori Awal", account.directory],
  ];

  return (
    <div className="space-y-4">
      <DialogHeader>
        <DialogTitle>Konfigurasi Klien FTP</DialogTitle>
        <DialogDescription>
          Gunakan detail berikut pada FileZilla, WinSCP, atau Cyberduck.
        </DialogDescription>
      </DialogHeader>

      <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex items-center justify-between gap-4 px-3.5 py-2.5 text-xs"
          >
            <dt className="text-slate-500">{label}</dt>
            <dd className="font-mono font-semibold text-slate-800">{value}</dd>
          </div>
        ))}
      </dl>

      <DialogFooter>
        <Btn
          variant="outline"
          onClick={() => {
            navigator.clipboard?.writeText(
              `Host: ${FTP_HOST} | Port: 21 | User: ${account.username}`,
            );
            onCopy(`Konfigurasi ${account.username} disalin ke papan klip.`);
          }}
        >
          <Copy className="h-3.5 w-3.5" />
          Salin Detail
        </Btn>
        <Btn onClick={onClose}>Tutup</Btn>
      </DialogFooter>
    </div>
  );
}
