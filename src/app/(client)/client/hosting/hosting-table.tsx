"use client";

import Link from "next/link";
import { ArrowRight, ExternalLink, Plus, Search, Server } from "lucide-react";
import { Badge, Btn, Card, EmptyState } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { ClientHostingService } from "@/types";

interface HostingTableProps {
  services: ClientHostingService[];
  totalCount: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function HostingTable({
  services,
  totalCount,
  searchQuery,
  onSearchChange,
  currentPage,
  totalPages,
  onPageChange,
}: HostingTableProps) {
  return (
    <Card className="overflow-hidden">
      {/* Toolbar Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Daftar Layanan Shared Hosting</h2>
          <p className="mt-0.5 text-xs text-slate-500">Total {totalCount} item ditemukan</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari paket, domain, order, atau username..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <Btn href="/checkout">
            <Plus className="h-4 w-4" />
            Pesan Baru
          </Btn>
        </div>
      </div>

      {/* Table / Empty State */}
      {services.length === 0 ? (
        <EmptyState
          icon={Server}
          title="Layanan hosting tidak ditemukan"
          desc="Coba ubah kata kunci pencarian Anda atau buat pesanan shared hosting baru."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="h-10 border-b border-slate-100 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <th className="w-[24%] px-5 py-2.5">Paket &amp; Domain</th>
                <th className="w-[20%] px-5 py-2.5">Username / No. Order</th>
                <th className="w-[15%] px-5 py-2.5">Tanggal Pesan</th>
                <th className="w-[18%] px-5 py-2.5">Kadaluarsa / Batas Bayar</th>
                <th className="w-[10%] px-5 py-2.5">Status</th>
                <th className="w-[13%] px-5 py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {services.map((service) => (
                <tr key={service.id} className="transition-colors hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-900">{service.packageName}</span>
                      <a
                        href={`https://${service.domain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                      >
                        <span>{service.domain}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </td>

                  <td className="px-5 py-3.5">
                    <div className="flex flex-col items-start gap-1">
                      <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
                        {service.panelUsername}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {service.orderNo}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-3.5 text-slate-600">{service.orderedAt}</td>

                  <td className="px-5 py-3.5 text-slate-600">{service.expiresAt}</td>

                  <td className="px-5 py-3.5">
                    <Badge status={service.status} />
                  </td>

                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <Btn href={`/client/hosting/${service.id}`} variant="outline">
                        Detail
                      </Btn>
                      {service.status === "Pending" ? (
                        <Btn href="/client/invoices">
                          Bayar
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Btn>
                      ) : (
                        <Link
                          href="/panel"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                        >
                          <span>Masuk Panel</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer / Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500">
        <span>
          Menampilkan {services.length} dari {totalCount} paket hosting
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            className="cursor-pointer rounded border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-white"
          >
            Sebelumnya
          </button>
          {Array.from({ length: Math.max(1, totalPages) }, (_, idx) => idx + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={cn(
                "cursor-pointer rounded border px-2.5 py-1 text-xs font-semibold transition",
                page === currentPage
                  ? "border-blue-200 bg-blue-50 text-blue-600"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100",
              )}
            >
              {page}
            </button>
          ))}
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            className="cursor-pointer rounded border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-white"
          >
            Selanjutnya
          </button>
        </div>
      </div>
    </Card>
  );
}
