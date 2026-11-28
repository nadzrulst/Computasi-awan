import type { Metadata } from "next";
import { ArrowLeft, ServerOff } from "lucide-react";
import { Btn, Card, EmptyState } from "@/components/ui";
import { CLIENT_HOSTING_SERVICES_DEMO } from "@/types";
import { HostingDetailContent } from "./hosting-detail-content";

export const metadata: Metadata = {
  title: "Detail Layanan Shared Hosting — Client Area",
  description:
    "Lihat informasi paket, kredensial akses, penggunaan resource, dan pintasan panel layanan shared hosting.",
};

export default async function ClientHostingDetailPage({
  params,
}: {
  params: Promise<{ serviceId: string }>;
}) {
  const { serviceId } = await params;
  const service = CLIENT_HOSTING_SERVICES_DEMO.find((item) => item.id === serviceId);

  if (!service) {
    return (
      <Card>
        <EmptyState
          icon={ServerOff}
          title="Layanan hosting tidak ditemukan"
          desc="Layanan yang Anda cari tidak tersedia atau sudah tidak terhubung ke akun ini."
          action={
            <Btn href="/client/hosting" variant="outline">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke daftar hosting
            </Btn>
          }
        />
      </Card>
    );
  }

  return <HostingDetailContent service={service} />;
}
