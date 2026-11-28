"use client";

import { Copy, ExternalLink, Send } from "lucide-react";
import { Badge, Btn } from "@/components/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatRupiah, formatTanggal } from "@/lib/utils";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import type { AdminVpsOrder } from "@/types";
import { buildVpsActivationMessage, VPS_ORDER_STATUS_LABELS } from "./vps-order-utils";

export function VpsOrderDetailDialog({
  order,
  onClose,
  onCopy,
}: {
  order?: AdminVpsOrder;
  onClose: () => void;
  onCopy: (label: string, value: string) => void;
}) {
  const isActive = order?.status === "active";
  const readyMessage = order && isActive ? buildVpsActivationMessage(order) : "";
  const hostValue = order ? `${order.ipAddress ?? "-"}:${order.rdpPort ?? 3389}` : "";

  return (
    <Dialog
      open={Boolean(order)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {order && (
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-[580px]">
          <DialogHeader className="border-b border-slate-200 px-6 py-5 pr-14">
            <div className="flex flex-wrap items-center gap-2.5">
              <DialogTitle className="text-lg font-bold text-slate-900">
                {isActive ? `VPS ${order.customerName}` : order.orderCode}
              </DialogTitle>
              <Badge status={VPS_ORDER_STATUS_LABELS[order.status]} />
            </div>
            <DialogDescription className="text-xs text-slate-500">
              {isActive
                ? "Rincian kredensial akses Remote Desktop dan pesan siap kirim ke pelanggan."
                : "Ringkasan informasi pesanan VPS RDP pelanggan."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 px-6 py-5">
            {isActive ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-500">Kode order</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
                      {order.orderCode}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Paket</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {order.packageName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Aktif sejak</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {order.activatedAt ? formatTanggal(order.activatedAt) : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Berlaku sampai</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {order.dueAt ? formatTanggal(order.dueAt) : "-"}
                    </p>
                  </div>
                  {order.serverNode && (
                    <div className="sm:col-span-2">
                      <p className="text-xs text-slate-500">Server Node &amp; Datacenter</p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        {order.serverNode}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">IP : Port</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-900">
                        {hostValue}
                      </span>
                      <Button
                        onClick={() => onCopy("IP : Port", hostValue)}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        <Copy aria-hidden="true" />
                        Salin
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">Username</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-900">
                        {order.windowsUsername ?? "-"}
                      </span>
                      <Button
                        onClick={() => onCopy("Username", order.windowsUsername ?? "")}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        <Copy aria-hidden="true" />
                        Salin
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">Password</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-900">
                        {order.windowsPassword ?? "-"}
                      </span>
                      <Button
                        onClick={() => onCopy("Password", order.windowsPassword ?? "")}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        <Copy aria-hidden="true" />
                        Salin
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-700">
                    Pesan siap kirim ke pelanggan
                  </p>
                  <pre className="rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-slate-100">
                    {readyMessage}
                  </pre>
                </div>
              </>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-500">Pelanggan</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {order.customerName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Paket</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">{order.packageName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Total</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {formatRupiah(order.total)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Status</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {VPS_ORDER_STATUS_LABELS[order.status]}
                  </p>
                </div>
                {order.cancellationReason && (
                  <div className="sm:col-span-2">
                    <p className="text-xs text-slate-500">Alasan pembatalan</p>
                    <p className="mt-0.5 text-sm font-semibold text-red-700">
                      {order.cancellationReason}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <DialogFooter className="mx-0 mb-0 flex-wrap border-t border-slate-200 bg-slate-50 px-6 py-4">
            {isActive ? (
              <>
                <Btn onClick={onClose} variant="outline">
                  Tutup
                </Btn>
                <Btn onClick={() => onCopy("Pesan aktivasi", readyMessage)} variant="outline">
                  <Copy aria-hidden="true" className="h-4 w-4" />
                  Salin pesan
                </Btn>
                <Button
                  className="border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                  onClick={() =>
                    window.open(buildWhatsappUrl("", readyMessage), "_blank", "noopener,noreferrer")
                  }
                  type="button"
                >
                  <Send aria-hidden="true" className="h-4 w-4" />
                  Kirim via WA
                  <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                </Button>
              </>
            ) : (
              <Btn onClick={onClose}>Tutup</Btn>
            )}
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
