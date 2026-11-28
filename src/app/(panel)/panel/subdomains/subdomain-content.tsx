"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  ExternalLink,
  Folder,
  Info,
  Network,
  Search,
} from "lucide-react";
import { Btn, Card, PageHeader } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { PanelSubdomain } from "@/types";
import { SubdomainCreateForm } from "./subdomain-create-form";
import { SubdomainDialogs, type SubdomainDialogMode } from "./subdomain-dialogs";
import { INITIAL_SUBDOMAINS } from "./subdomain-utils";

export function SubdomainContent() {
  const [subdomains, setSubdomains] = useState<PanelSubdomain[]>(INITIAL_SUBDOMAINS);
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogMode, setDialogMode] = useState<SubdomainDialogMode>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const filtered = subdomains.filter((item) => {
    if (!searchQuery.trim()) return true;
    const term = searchQuery.trim().toLowerCase();
    return item.fqdn.toLowerCase().includes(term) || item.documentRoot.toLowerCase().includes(term);
  });

  function handleCreate(payload: { prefix: string; parentDomain: string; documentRoot: string }) {
    const fqdn = `${payload.prefix}.${payload.parentDomain}`;
    if (subdomains.some((s) => s.fqdn.toLowerCase() === fqdn.toLowerCase())) {
      setToastMsg(`Subdomain ${fqdn} sudah terkonfigurasi.`);
      return;
    }

    const nextItem: PanelSubdomain = {
      id: `sub-${Date.now()}`,
      prefix: payload.prefix,
      parentDomain: payload.parentDomain,
      fqdn,
      documentRoot: payload.documentRoot,
      redirectTo: null,
      recordType: "A / CNAME Record",
      autoSslActive: true,
    };

    setSubdomains((prev) => [nextItem, ...prev]);
    setToastMsg(`Subdomain ${fqdn} berhasil dibuat dan DNS sedang dipropagasi.`);
  }

  function handleSaveRedirect(id: string, redirectTo: string | null) {
    const target = subdomains.find((s) => s.id === id);
    setSubdomains((prev) => prev.map((s) => (s.id === id ? { ...s, redirectTo } : s)));
    setDialogMode(null);
    if (target) {
      setToastMsg(
        redirectTo
          ? `Pengalihan untuk ${target.fqdn} disimpan.`
          : `Pengalihan untuk ${target.fqdn} dinonaktifkan.`,
      );
    }
  }

  function handleDelete(id: string) {
    const target = subdomains.find((s) => s.id === id);
    setSubdomains((prev) => prev.filter((s) => s.id !== id));
    setDialogMode(null);
    if (target) {
      setToastMsg(`Subdomain ${target.fqdn} telah dihapus.`);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Subdomain"
        desc="Pisahkan jalur routing dan atur document root independen untuk ekosistem domain Anda."
        right={
          <div className="flex flex-wrap items-center gap-2">
            <Btn variant="outline" href="/panel/domains">
              <Code2 className="h-4 w-4" />
              <span>Editor Zona DNS</span>
            </Btn>
            <Btn
              variant="outline"
              onClick={() =>
                setToastMsg("Dokumentasi Wildcard DNS & AutoSSL tersedia di pusat bantuan.")
              }
            >
              <BookOpen className="h-4 w-4" />
              <span>Dokumentasi</span>
            </Btn>
          </div>
        }
      />

      {/* Create Subdomain Card */}
      <SubdomainCreateForm onCreate={handleCreate} />

      {/* Active Subdomains Card */}
      <Card className="overflow-hidden">
        {/* Card Toolbar */}
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900">Subdomain Aktif</h2>
            <span className="inline-flex items-center rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {subdomains.length} Terkonfigurasi
            </span>
          </div>

          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari subdomain..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-800 transition placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                {["Subdomain", "Document Root", "Pengalihan", "Status SSL", "Aksi"].map(
                  (heading, idx) => (
                    <th key={heading} className={cn("px-5 py-2.5", idx === 4 && "text-right")}>
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((item) => (
                <tr key={item.id} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                        <Network className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900">{item.fqdn}</span>
                        <span className="text-[11px] text-slate-400">{item.recordType}</span>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5 font-mono text-xs text-slate-700">
                      <Folder className="h-4 w-4 shrink-0 text-slate-400" />
                      <span>{item.documentRoot}</span>
                    </div>
                  </td>

                  <td className="px-5 py-3.5">
                    {item.redirectTo ? (
                      <a
                        href={item.redirectTo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                      >
                        <span>{item.redirectTo}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400 italic">tidak dialihkan</span>
                    )}
                  </td>

                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>AutoSSL Aktif</span>
                    </span>
                  </td>

                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-3 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => setDialogMode({ type: "redirect", subdomain: item })}
                        className="text-slate-600 transition hover:text-slate-900"
                      >
                        Atur Pengalihan
                      </button>
                      <span className="text-slate-300">•</span>
                      <button
                        type="button"
                        onClick={() => setDialogMode({ type: "delete", subdomain: item })}
                        className="text-red-600 transition hover:underline"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-slate-400">
                    Tidak ada subdomain yang sesuai pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-5 py-2.5 text-xs text-slate-500">
          <span>
            Menampilkan {filtered.length} dari {subdomains.length} subdomain
          </span>
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            <span className="font-semibold text-slate-700">Routing DNS Tersinkronisasi</span>
          </div>
        </div>
      </Card>

      {/* Contextual Notice Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50">
          <Info className="h-4 w-4 text-blue-600" />
        </div>
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-slate-900">
            Pemberitahuan Wildcard DNS &amp; Routing SSL
          </h3>
          <p className="text-xs leading-relaxed text-slate-500">
            Catatan DNS subdomain secara otomatis diisi ke dalam zone file otoritatif. Sertifikat
            diperbarui otomatis setiap 90 hari melalui Let&apos;s Encrypt setelah CNAME verifikasi
            terpropagasi.
          </p>
        </div>
      </div>

      {/* Dialogs */}
      <SubdomainDialogs
        mode={dialogMode}
        onClose={() => setDialogMode(null)}
        onSaveRedirect={handleSaveRedirect}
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
