import Link from "next/link";
import { ArrowLeft, ChevronRight, ExternalLink } from "lucide-react";
import { Badge, Btn, PageHeader } from "@/components/ui";
import type { ClientHostingServiceDetail } from "@/types";

export function HostingDetailHeader({ service }: { service: ClientHostingServiceDetail }) {
  return (
    <div>
      <nav
        aria-label="Breadcrumb"
        className="mb-3 flex items-center gap-1.5 text-xs text-slate-500"
      >
        <Link href="/client/hosting" className="transition-colors hover:text-blue-600">
          Shared Hosting
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="font-medium text-slate-700">Detail Layanan</span>
      </nav>

      <PageHeader
        title={`${service.packageName} — ${service.domain}`}
        desc="Informasi layanan, tagihan, akses panel, dan kondisi resource server dalam satu tempat."
        right={
          <div className="flex flex-wrap items-center gap-2">
            <Badge status={service.status} />
            <Btn href="/client/hosting" variant="outline">
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </Btn>
            <Btn href="/panel">
              Masuk ke Panel
              <ExternalLink className="h-4 w-4" />
            </Btn>
          </div>
        }
      />
    </div>
  );
}
