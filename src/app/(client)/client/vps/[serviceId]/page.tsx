import type { Metadata } from "next";
import { ArrowLeft, ServerOff } from "lucide-react";
import { Btn, Card, EmptyState } from "@/components/ui";
import { CLIENT_VPS_SERVICES_DEMO } from "@/types";
import { VpsDetailContent } from "./vps-detail-content";

export const metadata: Metadata = {
  title: "Detail Layanan VPS — Client Area",
  description:
    "Lihat kredensial SSH/RDP, kontrol power container LXD, resource usage, dan perpanjangan via WhatsApp.",
};

export default async function ClientVpsDetailPage({
  params,
}: {
  params: Promise<{ serviceId: string }>;
}) {
  const { serviceId } = await params;
  const service = CLIENT_VPS_SERVICES_DEMO.find((item) => item.id === serviceId);

  if (!service) {
    return (
      <Card>
        <EmptyState
          icon={ServerOff}
          title="Layanan VPS tidak ditemukan"
          desc="Layanan VPS yang Anda cari tidak tersedia atau tidak terhubung ke akun ini."
          action={
            <Btn href="/client/vps" variant="outline">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Kembali ke daftar VPS
            </Btn>
          }
        />
      </Card>
    );
  }

  return <VpsDetailContent service={service} />;
}
