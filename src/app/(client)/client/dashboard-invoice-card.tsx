"use client";

import Link from "next/link";
import { ArrowRight, Bolt, Download, Receipt, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge, Btn, Card } from "@/components/ui";
import { formatRupiah } from "@/lib/utils";
import type { ClientDashboardInvoice } from "@/types";

export function DashboardInvoiceCard({ invoice }: { invoice: ClientDashboardInvoice }) {
  function handleDownload() {
    toast.success(`Faktur ${invoice.orderNo} disiapkan untuk diunduh.`);
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-slate-100 p-2 text-slate-600">
            <Receipt className="h-4 w-4" />
          </span>
          <h2 className="font-semibold text-slate-900">Faktur Terbaru</h2>
        </div>
        <Link
          href="/client/invoices"
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
        >
          Lihat Invoice
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="space-y-3 p-5">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-800">{invoice.orderNo}</span>
              <Badge status={invoice.badgeStatus}>{invoice.badgeLabel}</Badge>
            </div>
            <Btn
              variant="ghost"
              onClick={handleDownload}
              className="h-7 px-2 text-[11px] text-slate-500 hover:text-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh PDF
            </Btn>
          </div>

          <div className="my-3 flex flex-wrap items-baseline justify-between gap-3 border-y border-slate-200 py-3">
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                Total Tagihan
              </p>
              <p className="text-lg font-bold text-slate-900 tabular-nums">
                {formatRupiah(invoice.total)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                Metode Pembayaran
              </p>
              <p className="text-sm font-medium text-slate-800">{invoice.paymentMethod}</p>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-500">
            <div className="flex justify-between gap-3">
              <span>Waktu Pembayaran</span>
              <span className="text-right font-medium text-slate-700 tabular-nums">
                {invoice.paidAt}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Paket Langganan</span>
              <span className="text-right font-medium text-slate-700">{invoice.planName}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Nomor Referensi</span>
              <span className="text-right text-slate-600 tabular-nums">{invoice.referenceNo}</span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
              <Bolt className="h-3.5 w-3.5" />
              Notifikasi Instan Duitku Terverifikasi
            </span>
            <span className="text-[11px] text-slate-500">Otomatisasi Lunas</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-100 p-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800">{invoice.protectionLabel}</p>
              <p className="text-[11px] text-slate-500">{invoice.protectionDetail}</p>
            </div>
          </div>
          <Badge status="aktif">Terlindungi</Badge>
        </div>
      </div>
    </Card>
  );
}
