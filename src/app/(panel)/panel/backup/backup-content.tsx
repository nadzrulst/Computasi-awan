"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Btn, Card, PageHeader } from "@/components/ui";
import { Archive, Folder, Database, Download, CheckCircle } from "lucide-react";
import { BACKUP_SNAPSHOTS, type BackupFilterType } from "./backup-utils";

// ─── Quick Backup Cards ───────────────────────────────────────────────────────

interface QuickCard {
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  title: string;
  desc: string;
  btnLabel: string;
  toastLabel: string;
}

const QUICK_CARDS: QuickCard[] = [
  {
    icon: Archive,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    title: "Full Backup Akun",
    desc: "Arsip lengkap direktori home, database, email & DNS.",
    btnLabel: "Unduh Terbaru (.tar.gz · 1,48 GB)",
    toastLabel: "Full Backup Akun (.tar.gz · 1,48 GB)",
  },
  {
    icon: Folder,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    title: "Files & Home Directory",
    desc: "Unduh atau pulihkan public_html dan aset website saja.",
    btnLabel: "Unduh Snapshot Files (.zip)",
    toastLabel: "Snapshot Files (.zip)",
  },
  {
    icon: Database,
    iconBg: "bg-slate-100",
    iconColor: "text-slate-600",
    title: "Snapshot Database",
    desc: "Unduh dump .sql.gz individual untuk database MySQL Anda.",
    btnLabel: "Unduh Database (.sql.gz)",
    toastLabel: "Database (.sql.gz)",
  },
];

// ─── Filter Tabs ──────────────────────────────────────────────────────────────

const FILTER_TABS: { value: BackupFilterType; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "daily", label: "Harian" },
  { value: "weekly", label: "Mingguan" },
];

// ─── Main Client Component ────────────────────────────────────────────────────

export function BackupContent() {
  const [filter, setFilter] = useState<BackupFilterType>("all");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const id = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(id);
  }, [toastMsg]);

  function showToast(msg: string) {
    setToastMsg(msg);
  }

  const filtered = BACKUP_SNAPSHOTS.filter((s) => filter === "all" || s.scheduleType === filter);

  return (
    <>
      {/* Page Header */}
      <PageHeader
        title="Backup & Restore"
        desc="Buat cadangan akun penuh, unduh snapshot, atau pulihkan dari titik cadangan harian/mingguan."
        right={
          <Btn
            onClick={() =>
              showToast("Pembuatan backup akun penuh dimulai. Anda akan diberitahu saat selesai.")
            }
          >
            <Download className="h-4 w-4" />
            Generate Full Backup
          </Btn>
        }
      />

      {/* Quick Backup Cards */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {QUICK_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title}>
              <div className="flex flex-col gap-3 p-5">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                      card.iconBg,
                    )}
                  >
                    <Icon className={cn("h-4 w-4", card.iconColor)} />
                  </span>
                  <h2 className="text-sm font-semibold text-slate-800">{card.title}</h2>
                </div>
                <p className="text-xs leading-relaxed text-slate-500">{card.desc}</p>
                <button
                  type="button"
                  onClick={() => showToast(`Mempersiapkan unduhan: ${card.toastLabel}`)}
                  className="h-8 w-full rounded-lg bg-slate-100 px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-200"
                >
                  {card.btnLabel}
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Restore Points Table */}
      <Card>
        {/* Custom card header — badge + title on left, filter tabs on right */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-slate-800">Titik Pulih Backup Otomatis</h3>
            <span className="inline-flex h-[22px] items-center rounded-full bg-blue-50 px-2.5 text-[11px] font-semibold text-blue-700">
              Auto-Backup Aktif (Harian pukul 02:00 UTC)
            </span>
          </div>
          {/* Filter tabs */}
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value)}
                className={cn(
                  "rounded-md px-3 py-1 text-xs font-medium transition",
                  filter === tab.value
                    ? "bg-white text-slate-800 shadow-sm"
                    : "text-slate-500 hover:text-slate-700",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50">
                {["Titik Pulih / Tanggal", "Jadwal", "Cakupan", "Ukuran", "Status", ""].map(
                  (h, i) => (
                    <th
                      key={h || `col-${i}`}
                      className={cn(
                        "py-2.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase",
                        i === 0 || i === 5 ? "px-5" : "px-4",
                        i === 5 && "text-right",
                      )}
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((snap) => (
                <tr key={snap.id} className="h-12 transition hover:bg-slate-50">
                  <td className="px-5 text-sm font-medium text-slate-800">{snap.label}</td>
                  <td className="px-4">
                    <span
                      className={cn(
                        "inline-flex h-[22px] items-center rounded-full px-2.5 text-[11px] font-semibold",
                        snap.scheduleType === "daily"
                          ? "bg-slate-100 text-slate-600"
                          : "bg-blue-50 text-blue-700",
                      )}
                    >
                      {snap.scheduleType === "daily" ? "Harian" : "Mingguan"}
                    </span>
                  </td>
                  <td className="px-4 text-sm text-slate-700">{snap.scope}</td>
                  <td className="px-4 font-mono text-xs text-slate-500">{snap.archiveSize}</td>
                  <td className="px-4">
                    <span className="inline-flex h-[22px] items-center rounded-full bg-emerald-50 px-2.5 text-[11px] font-semibold text-emerald-700">
                      Siap
                    </span>
                  </td>
                  <td className="px-5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => showToast(`Mempersiapkan unduhan: ${snap.label}`)}
                      className="text-xs font-medium text-slate-500 transition hover:text-slate-800"
                    >
                      Unduh
                    </button>
                    <span className="mx-2 text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={() => showToast(`Pemulihan dijadwalkan: ${snap.label}`)}
                      className="text-xs font-medium text-amber-600 transition hover:text-amber-800"
                    >
                      Pulihkan
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-400">
                    Tidak ada snapshot untuk filter ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-3 rounded-lg bg-slate-800 px-4 py-3 shadow-xl">
          <CheckCircle className="h-4 w-4 shrink-0 text-emerald-400" />
          <span className="text-sm text-white">{toastMsg}</span>
        </div>
      )}
    </>
  );
}
