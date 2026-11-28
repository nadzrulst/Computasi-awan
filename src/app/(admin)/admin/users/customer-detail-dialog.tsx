"use client";

import { CheckCircle2, Globe, Info, Pencil, Server } from "lucide-react";
import { Badge, Btn } from "@/components/ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn, formatRupiah, formatTanggal } from "@/lib/utils";
import type { AdminCustomer } from "@/types";
import {
  CUSTOMER_STATUS_LABELS,
  getCustomerAvatarTone,
  getCustomerCode,
  getCustomerInitials,
  getCustomerMonthlySpend,
  getCustomerServiceCount,
  VPS_ORDER_STATUS_LABELS,
} from "./customer-utils";

export function CustomerDetailDialog({
  customer,
  onClose,
  onEdit,
}: {
  customer?: AdminCustomer;
  onClose: () => void;
  onEdit: (customer: AdminCustomer) => void;
}) {
  const serviceCount = customer ? getCustomerServiceCount(customer) : 0;

  return (
    <Dialog
      open={Boolean(customer)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {customer && (
        <DialogContent className="flex max-h-[92vh] flex-col overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="shrink-0 border-b border-slate-200 px-6 py-5 pr-14">
            <div className="flex items-center gap-3.5">
              <div
                aria-hidden="true"
                className={cn(
                  "grid h-13 w-13 shrink-0 place-items-center rounded-full text-base font-bold",
                  getCustomerAvatarTone(customer.id),
                )}
              >
                {getCustomerInitials(customer.name)}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="truncate text-lg font-bold text-slate-900">
                    {customer.name}
                  </DialogTitle>
                  <Badge status={CUSTOMER_STATUS_LABELS[customer.status]} />
                </div>
                <p className="text-xs text-slate-500">
                  ID Pelanggan:{" "}
                  <span className="font-mono font-semibold text-slate-700">
                    {getCustomerCode(customer.id)}
                  </span>{" "}
                  · Terdaftar sejak {formatTanggal(customer.joinedAt)}
                </p>
              </div>
            </div>
            <DialogDescription className="sr-only">
              Detail profil, layanan shared hosting, dan pesanan VPS RDP pelanggan.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <Info aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                {serviceCount > 0
                  ? `Pelanggan memiliki ${serviceCount} langganan aktif dan tidak ada tunggakan pembayaran.`
                  : "Pelanggan ini belum memiliki langganan layanan aktif."}
              </span>
            </div>

            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Alamat Email
                </p>
                <p className="mt-1 font-semibold text-slate-900">{customer.email}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  No. WhatsApp / HP
                </p>
                <p className="mt-1 font-mono text-xs font-semibold text-slate-900">
                  {customer.phone}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Total Tagihan Rutin
                </p>
                <p className="mt-1 font-bold text-blue-600 tabular-nums">
                  {formatRupiah(getCustomerMonthlySpend(customer))} / bulan
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Status Verifikasi
                </p>
                <p
                  className={cn(
                    "mt-1 inline-flex items-center gap-1.5 font-semibold",
                    customer.status === "active" ? "text-emerald-700" : "text-amber-700",
                  )}
                >
                  <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                  {customer.status === "active"
                    ? "Email & Kontak Terverifikasi"
                    : "Akses Portal Ditangguhkan"}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                  Layanan Shared Hosting Aktif
                </h3>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                  {customer.hostingServices.length} Akun
                </span>
              </div>
              {customer.hostingServices.length > 0 ? (
                <div className="space-y-2">
                  {customer.hostingServices.map((service) => (
                    <div
                      key={service.domain}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm transition-colors hover:border-amber-300"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-700">
                          <Globe aria-hidden="true" className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">{service.domain}</p>
                          <p className="truncate text-xs text-slate-500">
                            Paket {service.packageName}
                            {service.serverName ? ` · ${service.serverName}` : ""}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-bold text-slate-900 tabular-nums">
                          {formatRupiah(service.monthlyPrice)}
                        </p>
                        {service.renewsAt && (
                          <p className="text-[11px] text-slate-500">
                            Perpanjangan {formatTanggal(service.renewsAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-xs text-slate-500">
                  Belum punya akun hosting.
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                  Layanan VPS Windows RDP Aktif
                </h3>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                  {customer.vpsOrders.length} Server
                </span>
              </div>
              {customer.vpsOrders.length > 0 ? (
                <div className="space-y-2">
                  {customer.vpsOrders.map((order) => (
                    <div
                      key={order.orderCode}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm transition-colors hover:border-blue-300"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700">
                          <Server aria-hidden="true" className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">
                            {order.packageName}
                            {order.osName ? ` (${order.osName})` : ""}
                          </p>
                          <p className="truncate font-mono text-[11px] text-slate-500">
                            {order.orderCode}
                            {order.ipAddress ? ` · IP: ${order.ipAddress}` : ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <p className="font-bold text-slate-900 tabular-nums">
                          {formatRupiah(order.total)}
                        </p>
                        <Badge status={VPS_ORDER_STATUS_LABELS[order.status]} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-xs text-slate-500">
                  Belum pernah memesan VPS.
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="mx-0 mb-0 shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
              <span>Sinkronisasi data real-time dengan modul billing</span>
            </div>
            <div className="flex justify-end gap-2">
              <Btn onClick={onClose} variant="outline">
                Tutup
              </Btn>
              <Btn
                onClick={() => {
                  onClose();
                  onEdit(customer);
                }}
              >
                <Pencil aria-hidden="true" className="h-4 w-4" />
                Edit Data Pelanggan
              </Btn>
            </div>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
