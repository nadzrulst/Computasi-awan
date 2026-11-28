import type { Metadata } from "next";
import { ArrowLeft, Receipt } from "lucide-react";
import { Btn, Card, EmptyState } from "@/components/ui";
import { ADMIN_SYSTEM_SETTINGS_DEMO, CLIENT_INVOICES_DEMO } from "@/types";
import { InvoiceDetailContent } from "./invoice-detail-content";

export const metadata: Metadata = {
  title: "Detail Tagihan — CloudNova Client Area",
  description: "Rincian faktur, rekening transfer, dan konfirmasi bukti bayar via WhatsApp.",
};

export default async function ClientInvoiceDetailPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const { invoiceId } = await params;
  const invoice = CLIENT_INVOICES_DEMO.find((item) => item.id === invoiceId);

  if (!invoice) {
    return (
      <Card>
        <EmptyState
          icon={Receipt}
          title="Tagihan tidak ditemukan"
          desc="Nomor faktur yang Anda cari tidak tersedia atau tidak terhubung ke akun ini."
          action={
            <Btn href="/client/invoices" variant="outline">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Kembali ke daftar tagihan
            </Btn>
          }
        />
      </Card>
    );
  }

  return (
    <InvoiceDetailContent
      bankAccounts={ADMIN_SYSTEM_SETTINGS_DEMO.bankAccounts}
      invoice={invoice}
    />
  );
}
