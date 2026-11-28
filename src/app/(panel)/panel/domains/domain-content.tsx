"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Info, Plus, Search } from "lucide-react";
import { Btn, Card, PageHeader } from "@/components/ui";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { PanelDomain } from "@/types";
import { DomainDialogs, type DomainDialogMode } from "./domain-dialogs";
import { DomainStats } from "./domain-stats";
import { INITIAL_PANEL_DOMAINS } from "./domain-utils";

export function DomainContent() {
  const [domains, setDomains] = useState<PanelDomain[]>(INITIAL_PANEL_DOMAINS);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSystemSubdomains, setShowSystemSubdomains] = useState(false);
  const [dialogMode, setDialogMode] = useState<DomainDialogMode>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const visibleDomains = domains.filter((item) => {
    if (!showSystemSubdomains && item.isSystemSubdomain) return false;
    if (!searchQuery.trim()) return true;
    return item.domain.toLowerCase().includes(searchQuery.trim().toLowerCase());
  });

  function handleToggleHttps(id: string, nextValue: boolean) {
    const target = domains.find((d) => d.id === id);
    setDomains((prev) => prev.map((d) => (d.id === id ? { ...d, forceHttps: nextValue } : d)));
    if (target) {
      setToastMsg(
        `Paksa HTTPS untuk ${target.domain} ${nextValue ? "diaktifkan" : "dinonaktifkan"}.`,
      );
    }
  }

  function handleCreate(payload: {
    domain: string;
    documentRoot: string;
    redirectTo: string | null;
    forceHttps: boolean;
  }) {
    if (domains.some((d) => d.domain.toLowerCase() === payload.domain.toLowerCase())) {
      setToastMsg(`Domain ${payload.domain} sudah terdaftar.`);
      return;
    }

    const newDomain: PanelDomain = {
      id: `dom-${Date.now()}`,
      domain: payload.domain,
      documentRoot: payload.documentRoot,
      redirectTo: payload.redirectTo,
      forceHttps: payload.forceHttps,
      sslActive: true,
      sslExpiry: "26 Nov 2027",
    };

    setDomains((prev) => [newDomain, ...prev]);
    setDialogMode(null);
    setToastMsg(`Domain ${payload.domain} berhasil ditambahkan.`);
  }

  function handleUpdate(
    id: string,
    payload: {
      documentRoot: string;
      redirectTo: string | null;
      forceHttps: boolean;
    },
  ) {
    const target = domains.find((d) => d.id === id);
    setDomains((prev) => prev.map((d) => (d.id === id ? { ...d, ...payload } : d)));
    setDialogMode(null);
    if (target) {
      setToastMsg(`Konfigurasi ${target.domain} berhasil diperbarui.`);
    }
  }

  function handleDelete(id: string) {
    const target = domains.find((d) => d.id === id);
    setDomains((prev) => prev.filter((d) => d.id !== id));
    setDialogMode(null);
    if (target) {
      setToastMsg(`Domain ${target.domain} telah dihapus.`);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Domain & SSL"
        desc="Kelola domain terdaftar, document root, pengalihan HTTPS, dan routing DNS."
        right={
          <Btn onClick={() => setDialogMode({ type: "create" })}>
            <Plus className="h-4 w-4" />
            Tambah Domain Baru
          </Btn>
        }
      />

      {/* KPI Cards */}
      <DomainStats domains={domains} />

      {/* Table Card */}
      <Card className="overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-col items-stretch justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari domain..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-8 text-sm text-slate-800 transition placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-end gap-2.5 select-none">
            <span className="text-sm text-slate-600">Tampilkan Subdomain Sistem</span>
            <Switch
              checked={showSystemSubdomains}
              onCheckedChange={setShowSystemSubdomains}
              className="data-checked:bg-blue-600"
            />
          </label>
        </div>

        {/* Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="h-10 border-b border-slate-100 bg-slate-50">
                {["Domain", "Document Root", "Dialihkan Ke", "Paksa HTTPS", "Aksi"].map(
                  (heading, idx) => (
                    <th
                      key={heading}
                      scope="col"
                      className={cn(
                        "px-5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase",
                        idx === 4 && "text-right",
                      )}
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleDomains.map((item) => (
                <tr key={item.id} className="h-[52px] transition hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">{item.domain}</span>
                      {item.isPrimary && (
                        <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                          Utama
                        </span>
                      )}
                      {item.isSystemSubdomain && (
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          Sistem
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-5 py-3">
                    <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
                      {item.documentRoot}
                    </code>
                  </td>

                  <td className="px-5 py-3">
                    {item.redirectTo ? (
                      <a
                        href={item.redirectTo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1 text-sm text-blue-600 underline-offset-2 hover:underline"
                      >
                        <span>{item.redirectTo}</span>
                        <ExternalLink className="h-3.5 w-3.5 opacity-60 transition group-hover:opacity-100" />
                      </a>
                    ) : (
                      <span className="text-sm text-slate-400">Tidak Dialihkan</span>
                    )}
                  </td>

                  <td className="px-5 py-3">
                    <Switch
                      checked={item.forceHttps}
                      onCheckedChange={(checked) => handleToggleHttps(item.id, checked)}
                      aria-label={`Paksa HTTPS untuk ${item.domain}`}
                      className="data-checked:bg-blue-600"
                    />
                  </td>

                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setDialogMode({ type: "manage", domain: item })}
                      className="inline-flex h-7 items-center justify-center rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                      Kelola
                    </button>
                  </td>
                </tr>
              ))}

              {visibleDomains.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-slate-400">
                    Tidak ada domain yang cocok dengan pencarian Anda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer / Pagination Summary */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-white px-5 py-3.5 text-xs text-slate-500">
          <div>
            Menampilkan{" "}
            <span className="font-semibold text-slate-800">{visibleDomains.length}</span> dari{" "}
            <span className="font-semibold text-slate-800">{visibleDomains.length}</span> domain
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-300"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              className="rounded bg-blue-600 px-2.5 py-1 font-semibold text-white"
            >
              1
            </button>
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-300"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </Card>

      {/* Info Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
        <p className="text-sm leading-relaxed text-blue-900">
          <span className="font-semibold">Penegakan HTTPS Otomatis:</span> Mengaktifkan Paksa HTTPS
          akan membuat aturan pengalihan permanen 301 secara otomatis pada lapisan web server
          (OpenLiteSpeed / Nginx reverse proxy), menjaga otoritas SEO serta memastikan enkripsi TLS
          1.3 menyeluruh.
        </p>
      </div>

      {/* Dialogs */}
      <DomainDialogs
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
