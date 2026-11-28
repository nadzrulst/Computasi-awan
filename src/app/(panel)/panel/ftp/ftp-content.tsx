"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, FileText, Folder, Info, Search, Server } from "lucide-react";
import { Btn, Card, PageHeader } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { PanelFtpAccount } from "@/types";
import { FtpCreateForm } from "./ftp-create-form";
import { FtpDialogs, type FtpDialogMode } from "./ftp-dialogs";
import { formatStorageMb, FTP_DOMAIN_SUFFIX, FTP_HOST, INITIAL_FTP_ACCOUNTS } from "./ftp-utils";

export function FtpContent() {
  const [accounts, setAccounts] = useState<PanelFtpAccount[]>(INITIAL_FTP_ACCOUNTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogMode, setDialogMode] = useState<FtpDialogMode>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const filtered = accounts.filter((acc) => {
    if (!searchQuery.trim()) return true;
    const term = searchQuery.trim().toLowerCase();
    return acc.username.toLowerCase().includes(term) || acc.directory.toLowerCase().includes(term);
  });

  function handleCreate(payload: {
    loginPrefix: string;
    directory: string;
    quotaMb: number | null;
  }) {
    const username = `${payload.loginPrefix}${FTP_DOMAIN_SUFFIX}`;
    if (accounts.some((acc) => acc.username.toLowerCase() === username.toLowerCase())) {
      setToastMsg(`Akun FTP ${username} sudah terdaftar.`);
      return;
    }

    const nextAcc: PanelFtpAccount = {
      id: `ftp-${Date.now()}`,
      username,
      subtitle: "FTP / FTPS Standar",
      directory: payload.directory,
      usedMb: 0,
      quotaMb: payload.quotaMb,
    };

    setAccounts((prev) => [nextAcc, ...prev]);
    setToastMsg(`Akun FTP ${username} berhasil dibuat.`);
  }

  function handleUpdatePassword(account: PanelFtpAccount) {
    setDialogMode(null);
    setToastMsg(`Kata sandi untuk ${account.username} berhasil diperbarui.`);
  }

  function handleUpdateQuota(account: PanelFtpAccount, quotaMb: number | null) {
    setAccounts((prev) => prev.map((acc) => (acc.id === account.id ? { ...acc, quotaMb } : acc)));
    setDialogMode(null);
    setToastMsg(
      `Kuota untuk ${account.username} diubah menjadi ${
        quotaMb === null ? "Tak Terbatas" : `${quotaMb.toLocaleString("id-ID")} MB`
      }.`,
    );
  }

  function handleDelete(account: PanelFtpAccount) {
    setAccounts((prev) => prev.filter((acc) => acc.id !== account.id));
    setDialogMode(null);
    setToastMsg(`Akun FTP ${account.username} telah dihapus.`);
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Akses FTP"
        desc="Kelola kredensial akses FTP, izin direktori, dan kuota penyimpanan akun."
        right={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 font-mono text-xs text-slate-500">
              <Info className="h-3.5 w-3.5 text-slate-400" />
              <span>
                Port Default: <strong className="text-slate-800">21 (FTPS/Explicit)</strong>
              </span>
            </div>
            <Btn
              variant="outline"
              onClick={() =>
                setToastMsg(
                  "Gunakan protokol FTPES (Explicit TLS) pada port 21 dan aktifkan Mode Pasif.",
                )
              }
            >
              <FileText className="h-4 w-4" />
              <span>Panduan Konfigurasi FTP</span>
            </Btn>
          </div>
        }
      />

      {/* Add FTP Account Card */}
      <FtpCreateForm onCreate={handleCreate} />

      {/* Active FTP Accounts Table Card */}
      <Card className="overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900">Akun FTP Aktif</h2>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {accounts.length} Terkonfigurasi
            </span>
          </div>

          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari akun FTP..."
              className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-8 text-xs text-slate-800 transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <th className="px-5 py-2.5">Log In</th>
                <th className="w-64 px-4 py-2.5">Path</th>
                <th className="w-60 px-4 py-2.5">Pemakaian / Kuota</th>
                <th className="px-5 py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((acc) => {
                const percent =
                  acc.quotaMb && acc.quotaMb > 0
                    ? Math.min(100, Math.round((acc.usedMb / acc.quotaMb) * 1000) / 10)
                    : 0;

                return (
                  <tr key={acc.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                            acc.isSystemAccount ? "bg-slate-100" : "bg-blue-50",
                          )}
                        >
                          <Server
                            className={cn(
                              "h-4 w-4",
                              acc.isSystemAccount ? "text-slate-600" : "text-blue-600",
                            )}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
                            <span>{acc.username}</span>
                            {acc.isSystemAccount && (
                              <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                                Akun Sistem Utama
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400">{acc.subtitle}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2 py-1 font-mono text-xs text-slate-700">
                        <Folder className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="truncate">{acc.directory}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      {acc.quotaMb !== null ? (
                        <div className="flex w-44 flex-col gap-1">
                          <div className="flex items-baseline justify-between font-mono text-xs text-slate-800">
                            <span className="font-medium">{formatStorageMb(acc.usedMb)}</span>
                            <span className="text-slate-400">
                              / {acc.quotaMb.toLocaleString("id-ID")} MB
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-blue-600"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 font-mono text-xs">
                          <span className="font-medium text-slate-800">
                            {formatStorageMb(acc.usedMb)}
                          </span>
                          <span className="text-slate-400">/ ∞ (Tak Terbatas)</span>
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      {acc.isSystemAccount ? (
                        <button
                          type="button"
                          onClick={() => setDialogMode({ type: "client", account: acc })}
                          className="text-xs font-semibold text-blue-600 transition hover:underline"
                        >
                          Konfigurasi Klien FTP
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-2 text-xs font-medium">
                          <button
                            type="button"
                            onClick={() => setDialogMode({ type: "password", account: acc })}
                            className="text-slate-500 transition hover:text-blue-600"
                          >
                            Ubah Sandi
                          </button>
                          <span className="text-slate-300">•</span>
                          <button
                            type="button"
                            onClick={() => setDialogMode({ type: "quota", account: acc })}
                            className="text-slate-500 transition hover:text-blue-600"
                          >
                            Ubah Kuota
                          </button>
                          <span className="text-slate-300">•</span>
                          <button
                            type="button"
                            onClick={() => setDialogMode({ type: "client", account: acc })}
                            className="font-semibold text-slate-600 transition hover:text-slate-900"
                          >
                            Konfigurasi Klien
                          </button>
                          <span className="text-slate-300">•</span>
                          <button
                            type="button"
                            onClick={() => setDialogMode({ type: "delete", account: acc })}
                            className="font-semibold text-red-600 transition hover:text-red-700"
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-sm text-slate-400">
                    Tidak ada akun FTP yang cocok dengan pencarian Anda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Connection Settings Info */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 shadow-sm">
        <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100">
          <Info className="h-4 w-4 text-blue-600" />
        </div>
        <div className="text-xs leading-relaxed text-slate-600">
          <p className="mb-0.5 text-sm font-semibold text-slate-900">Pengaturan Koneksi FTP</p>
          <p>
            Host: <strong className="font-mono text-slate-900">{FTP_HOST}</strong> • Port:{" "}
            <strong className="font-mono text-slate-900">21</strong> (Explicit TLS wajib) • Mode
            Pasif: <strong className="text-slate-900">Direkomendasikan</strong>.
          </p>
          <p className="mt-1 text-slate-500">
            Anda dapat melihat parameter konfigurasi untuk FileZilla, CoreFTP, atau Cyberduck
            melalui tautan &ldquo;Konfigurasi Klien&rdquo; di sebelah akun aktif di atas.
          </p>
        </div>
      </div>

      {/* Dialogs */}
      <FtpDialogs
        mode={dialogMode}
        onClose={() => setDialogMode(null)}
        onUpdatePassword={handleUpdatePassword}
        onUpdateQuota={handleUpdateQuota}
        onCopyConfig={(msg) => setToastMsg(msg)}
        onDelete={handleDelete}
      />

      {/* Toast */}
      {toastMsg && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2.5 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
