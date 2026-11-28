import { ArrowRight, Receipt } from "lucide-react";
import { Badge, Btn, Card, CardHeader, EmptyState, PageHeader } from "@/components/ui";
import { formatRupiah } from "@/lib/utils";
import { CLIENT_INVOICES_DEMO } from "@/types";

export default function Page() {
  const invoices = CLIENT_INVOICES_DEMO;

  return (
    <>
      <PageHeader
        title="Tagihan"
        desc="Faktur untuk seluruh layanan Shared Hosting & VPS CloudNova Anda. Pembayaran dikonfirmasi melalui WhatsApp."
      />
      <Card>
        <CardHeader title="Daftar Tagihan" desc={`Total ${invoices.length} tagihan`} />
        {invoices.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="Belum ada tagihan"
            desc="Tagihan baru untuk layanan atau perpanjangan akan muncul di sini."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-400 uppercase">
                <tr>
                  <th className="px-5 py-2.5 font-semibold">No. Invoice</th>
                  <th className="px-5 py-2.5 font-semibold">Order</th>
                  <th className="px-5 py-2.5 font-semibold">Total</th>
                  <th className="px-5 py-2.5 font-semibold">Jatuh Tempo</th>
                  <th className="px-5 py-2.5 font-semibold">Status</th>
                  <th className="px-5 py-2.5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-800">
                      {invoice.invoiceNo}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                      {invoice.orderNo}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900 tabular-nums">
                      {formatRupiah(invoice.total)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">{invoice.dueAt}</td>
                    <td className="px-5 py-3.5">
                      <Badge status={invoice.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Btn
                        href={`/client/invoices/${invoice.id}`}
                        variant={invoice.status === "Pending" ? "primary" : "outline"}
                      >
                        {invoice.status === "Pending" ? "Bayar via WA" : "Lihat Faktur"}
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </Btn>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
