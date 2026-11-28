import { ReceiptText } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { formatRupiah, formatTanggal } from "@/lib/utils";
import type { ClientHostingServiceDetail } from "@/types";
import { HostingPackageActions } from "./hosting-package-actions";

function getRemainingDays(dueAt: string) {
  const dueDate = new Date(`${dueAt}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((dueDate.getTime() - today.getTime()) / 86_400_000);
}

export function HostingPackageCard({ service }: { service: ClientHostingServiceDetail }) {
  const remainingDays = getRemainingDays(service.billing.dueAt);
  const domainLabel = service.plan.domainLimit === null ? "Unlimited" : service.plan.domainLimit;

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
            <ReceiptText className="h-4 w-4" />
          </span>
          <h2 className="font-semibold text-slate-900">Informasi Paket &amp; Siklus Tagihan</h2>
        </div>
        <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-medium text-slate-600">
          {service.serviceCode}
        </span>
      </div>

      <dl className="divide-y divide-slate-100 px-5">
        <DetailRow label="No. Order">
          <span className="rounded-md bg-slate-50 px-2 py-1 font-mono text-xs font-semibold text-slate-700 select-all">
            {service.orderNo}
          </span>
        </DetailRow>
        <DetailRow label="Paket Hosting">
          <span className="text-right font-semibold text-slate-800">
            {service.packageName}{" "}
            <span className="font-normal text-slate-500">
              ({service.plan.diskGb} GB {service.plan.storageType}, {service.plan.vcpu} vCPU,{" "}
              {domainLabel} Domains)
            </span>
          </span>
        </DetailRow>
        <DetailRow label="Tanggal Registrasi">
          <span className="text-slate-700 tabular-nums">
            {formatTanggal(service.billing.registeredAt)}
          </span>
        </DetailRow>
        <DetailRow label="Jatuh Tempo Berikutnya">
          <span className="flex flex-wrap items-center justify-end gap-2 tabular-nums">
            <span className="font-semibold text-slate-800">
              {formatTanggal(service.billing.dueAt)}
            </span>
            <Badge status={remainingDays > 0 ? "peringatan" : "expired"}>
              {remainingDays > 0 ? `Sisa ${remainingDays} Hari` : "Sudah Jatuh Tempo"}
            </Badge>
          </span>
        </DetailRow>
        <DetailRow label="Biaya Perpanjangan">
          <span className="font-semibold text-blue-600 tabular-nums">
            {formatRupiah(service.billing.renewalPrice)}{" "}
            <span className="text-xs font-normal text-slate-500">/ Bulan</span>
          </span>
        </DetailRow>
        <DetailRow label="Metode Pembayaran">
          <span className="flex items-center justify-end gap-2 text-right text-slate-700">
            <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500" />
            {service.billing.paymentMethod}
          </span>
        </DetailRow>
      </dl>

      <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4">
        <HostingPackageActions service={service} />
      </div>
    </Card>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="min-w-0 text-sm">{children}</dd>
    </div>
  );
}
