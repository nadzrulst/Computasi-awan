"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Info, Lock, Mail, Plus, Search } from "lucide-react";
import { Badge, Btn, Card, PageHeader } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { PanelEmailAccount } from "@/types";
import { EmailDialogs, type EmailDialogMode } from "./email-dialogs";
import { EmailQuickTools, type EmailSubToolKey } from "./email-quick-tools";
import { EMAIL_DOMAIN, formatEmailUsedMb, INITIAL_EMAIL_ACCOUNTS } from "./email-utils";

const SUBTOOL_NOTICES: Record<EmailSubToolKey, string> = {
  forwarders: "2 aturan penerusan email aktif (admin@ & sales@) berjalan normal.",
  autoresponders: "Belum ada penjawab otomatis (autoresponder) yang dikonfigurasi.",
  spam: "Filter Spam (SpamAssassin) aktif menyaring email masuk secara otomatis.",
};

export function EmailContent() {
  const [accounts, setAccounts] = useState<PanelEmailAccount[]>(INITIAL_EMAIL_ACCOUNTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogMode, setDialogMode] = useState<EmailDialogMode>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const filtered = accounts.filter((acc) => {
    if (!searchQuery.trim()) return true;
    const term = searchQuery.trim().toLowerCase();
    return acc.email.toLowerCase().includes(term) || acc.roleLabel.toLowerCase().includes(term);
  });

  const totalQuotaGb = accounts.reduce((sum, acc) => sum + acc.quotaGb, 0);

  function handleCreate(payload: { prefix: string; roleLabel: string; quotaGb: number }) {
    const email = `${payload.prefix}@${EMAIL_DOMAIN}`;
    if (accounts.some((acc) => acc.email.toLowerCase() === email.toLowerCase())) {
      setToastMsg(`Alamat email ${email} sudah ada.`);
      return;
    }

    const nextAccount: PanelEmailAccount = {
      id: `eml-${Date.now()}`,
      email,
      roleLabel: payload.roleLabel,
      status: "active",
      usedMb: 0,
      quotaGb: payload.quotaGb,
    };

    setAccounts((prev) => [nextAccount, ...prev]);
    setDialogMode(null);
    setToastMsg(`Akun email ${email} berhasil dibuat.`);
  }

  function handleUpdate(id: string, payload: { quotaGb: number; status: "active" | "suspended" }) {
    const target = accounts.find((acc) => acc.id === id);
    setAccounts((prev) => prev.map((acc) => (acc.id === id ? { ...acc, ...payload } : acc)));
    setDialogMode(null);
    if (target) {
      setToastMsg(`Pengaturan untuk ${target.email} berhasil diperbarui.`);
    }
  }

  function handleDelete(id: string) {
    const target = accounts.find((acc) => acc.id === id);
    setAccounts((prev) => prev.filter((acc) => acc.id !== id));
    setDialogMode(null);
    if (target) {
      setToastMsg(`Akun email ${target.email} telah dihapus.`);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Akun Email"
        desc="Kelola akses webmail, kuota penyimpanan kotak surat, dan konfigurasi keamanan email."
        right={
          <Btn onClick={() => setDialogMode({ type: "create" })}>
            <Plus className="h-4 w-4" />
            <span>Buat Email</span>
          </Btn>
        }
      />

      {/* Quick Sub-Tools Strip */}
      <EmailQuickTools onSelectTool={(tool) => setToastMsg(SUBTOOL_NOTICES[tool])} />

      {/* Email Accounts Table Card */}
      <Card className="overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900">Akun Email Aktif</h2>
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
              placeholder="Cari akun email..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-8 text-xs text-slate-800 transition placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {["Akun", "Batasan / Status", "Penyimpanan Terpakai", "Aksi"].map(
                  (heading, idx) => (
                    <th
                      key={heading}
                      className={cn(
                        "px-5 py-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase",
                        idx === 3 && "text-right",
                      )}
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((acc) => {
                const quotaMb = acc.quotaGb * 1024;
                const percent = Math.min(100, Math.round((acc.usedMb / quotaMb) * 100));

                return (
                  <tr key={acc.id} className="group transition hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-blue-50 group-hover:text-blue-600">
                          <Mail className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {acc.email}
                          </p>
                          <p className="truncate text-xs text-slate-500">{acc.roleLabel}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <Badge status={acc.status === "active" ? "Aktif" : "Ditangguhkan"} />
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-xs font-medium text-slate-700">
                          {formatEmailUsedMb(acc.usedMb)}{" "}
                          <span className="font-normal text-slate-400">/ {acc.quotaGb} GB</span>
                        </span>
                        <div className="mt-1.5 h-1.5 w-36 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setToastMsg(`Membuka sesi Roundcube Webmail untuk ${acc.email}...`)
                          }
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          <span>Cek Email</span>
                          <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDialogMode({ type: "manage", account: acc })}
                          className="h-8 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          Kelola
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-sm text-slate-400">
                    Tidak ada akun email yang sesuai pencarian Anda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Telemetry */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500 sm:flex-row">
          <div className="flex items-center gap-4">
            <span>
              Menampilkan{" "}
              <strong className="font-semibold text-slate-800">{filtered.length}</strong> dari{" "}
              <strong className="font-semibold text-slate-800">{accounts.length}</strong> akun
            </span>
            <span className="hidden text-slate-300 sm:inline-block">•</span>
            <span className="hidden sm:inline-block">
              Total Kuota Dialokasikan:{" "}
              <strong className="font-semibold text-slate-800">{totalQuotaGb.toFixed(2)} GB</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500">
            <Lock className="h-3.5 w-3.5 text-emerald-600" />
            <span>IMAP / POP3 / SMTP SSL Terverifikasi</span>
          </div>
        </div>
      </Card>

      {/* Webmail Info Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
        <p className="text-xs leading-relaxed text-blue-900">
          <strong className="font-semibold">Klien Webmail Default:</strong> Roundcube Webmail sudah
          dikonfigurasi untuk seluruh kotak surat aktif. Anda dapat mengakses webmail secara
          langsung melalui{" "}
          <code className="rounded bg-blue-100 px-1.5 py-0.5 font-mono font-medium text-blue-900">
            webmail.{EMAIL_DOMAIN}
          </code>{" "}
          atau port{" "}
          <code className="rounded bg-blue-100 px-1.5 py-0.5 font-mono font-medium text-blue-900">
            2096
          </code>{" "}
          (terenkripsi SSL/TLS).
        </p>
      </div>

      {/* Dialogs */}
      <EmailDialogs
        mode={dialogMode}
        onClose={() => setDialogMode(null)}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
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
