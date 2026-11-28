"use client";

import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Copy,
  ExternalLink,
  Printer,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Badge, Btn, Card, CardHeader } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/utils";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import type { AdminBankAccount, ClientInvoiceDetail } from "@/types";

export function InvoiceDetailContent({
  invoice,
  bankAccounts,
}: {
  invoice: ClientInvoiceDetail;
  bankAccounts: AdminBankAccount[];
}) {
  const subtotal = invoice.items.reduce((sum, item) => sum + item.amount, 0);
  const waConfirmMessage = [
    `Halo Admin CloudNova, saya sudah melakukan transfer untuk tagihan berikut:`,
    "",
    `No. Invoice : ${invoice.invoiceNo}`,
    `No. Order   : ${invoice.orderNo}`,
    `Nama        : ${invoice.customerName}`,
    `Total Bayar : ${formatRupiah(invoice.total)}`,
    "",
    "Berikut saya lampirkan bukti transfernya. Mohon diproses. Terima kasih.",
  ].join("\n");

  async function handleCopy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} disalin ke clipboard.`);
    } catch {
      toast.info(`${label}: ${value}`);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <Btn className="mb-2 -ml-2 h-8 px-2 text-xs" href="/client/invoices" variant="ghost">
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            Kembali ke Daftar Tagihan
          </Btn>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-mono text-xl font-bold text-slate-900">{invoice.invoiceNo}</h1>
            <Badge status={invoice.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Order {invoice.orderNo} · Diterbitkan {invoice.issuedAt} · Jatuh tempo {invoice.dueAt}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => window.print()} type="button" variant="outline">
            <Printer aria-hidden="true" />
            Cetak / PDF
          </Button>
          {invoice.status === "Pending" && (
            <Button
              className="border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
              onClick={() =>
                window.open(
                  buildWhatsappUrl(invoice.adminWhatsapp, waConfirmMessage),
                  "_blank",
                  "noopener,noreferrer",
                )
              }
              type="button"
            >
              <Send aria-hidden="true" />
              Kirim Bukti Transfer via WA
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <p className="text-lg font-extrabold text-slate-900">CloudNova</p>
              <p className="text-xs text-slate-500">Shared Hosting &amp; VPS LXD Indonesia</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">Faktur</p>
              <p className="font-mono text-sm font-bold text-slate-900">{invoice.invoiceNo}</p>
              <p className="text-xs text-slate-500">Jatuh tempo: {invoice.dueAt}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                Ditagihkan Kepada
              </p>
              <p className="mt-1 font-semibold text-slate-900">{invoice.customerName}</p>
              <p className="text-xs text-slate-500">{invoice.customerEmail}</p>
              <p className="font-mono text-xs text-slate-500">{invoice.customerWhatsapp}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                Metode Pembayaran
              </p>
              <p className="mt-1 font-semibold text-slate-900">{invoice.paymentMethod}</p>
              {invoice.paidAt && (
                <p className="mt-0.5 text-xs text-emerald-700">Lunas pada {invoice.paidAt}</p>
              )}
            </div>
          </div>

          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Deskripsi Layanan</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoice.items.map((item) => (
                  <tr key={item.description}>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-800">{item.description}</p>
                      <p className="mt-0.5 text-xs text-slate-500">Periode: {item.period}</p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold whitespace-nowrap text-slate-900 tabular-nums">
                      {formatRupiah(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 ml-auto max-w-xs space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatRupiah(subtotal)}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Diskon</span>
                <span className="tabular-nums">- {formatRupiah(invoice.discount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
              <span>Total Tagihan</span>
              <span className="tabular-nums">{formatRupiah(invoice.total)}</span>
            </div>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-4 print:hidden">
          {invoice.status === "Lunas" ? (
            <Card className="border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 text-emerald-600" />
                <div>
                  <h2 className="text-sm font-bold text-emerald-900">Tagihan Sudah Lunas</h2>
                  <p className="mt-1 text-xs text-emerald-800">
                    Pembayaran Anda telah diverifikasi admin CloudNova pada {invoice.paidAt}. Anda
                    dapat mencetak faktur ini sebagai arsip.
                  </p>
                </div>
              </div>
            </Card>
          ) : (
            <Card>
              <CardHeader
                title="Rekening Transfer CloudNova"
                desc="Transfer sesuai total tagihan, lalu kirim bukti lewat WhatsApp."
              />
              <div className="space-y-3 p-5">
                {bankAccounts.map((bank) => (
                  <div
                    key={bank.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                        <Building2 aria-hidden="true" className="h-3.5 w-3.5 text-blue-600" />
                        {bank.bankName}
                      </span>
                      <Button
                        onClick={() => handleCopy(bank.bankName, bank.accountNumber)}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        <Copy aria-hidden="true" />
                        Salin
                      </Button>
                    </div>
                    <p className="mt-1.5 font-mono text-sm font-bold text-slate-900">
                      {bank.accountNumber}
                    </p>
                    <p className="mt-0.5 text-slate-500">a.n. {bank.accountHolder}</p>
                  </div>
                ))}

                <Button
                  className="w-full border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                  onClick={() =>
                    window.open(
                      buildWhatsappUrl(invoice.adminWhatsapp, waConfirmMessage),
                      "_blank",
                      "noopener,noreferrer",
                    )
                  }
                  type="button"
                >
                  <Send aria-hidden="true" />
                  Kirim Bukti Bayar ke WhatsApp
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
