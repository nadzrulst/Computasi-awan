"use client";

import { AlertTriangle, Info, Trash2 } from "lucide-react";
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
import { cn } from "@/lib/utils";
import type { AdminCustomer } from "@/types";
import {
  CUSTOMER_STATUS_LABELS,
  getCustomerAvatarTone,
  getCustomerInitials,
  hasCustomerServices,
} from "./customer-utils";

function formatServiceSummary(customer: AdminCustomer) {
  const parts: string[] = [];
  if (customer.hostingServices.length > 0) {
    parts.push(`${customer.hostingServices.length} akun Shared Hosting`);
  }
  if (customer.vpsOrders.length > 0) {
    parts.push(`${customer.vpsOrders.length} VPS RDP`);
  }
  return parts.join(" dan ");
}

export function CustomerDeleteDialog({
  customer,
  onClose,
  onDelete,
  onSuspend,
}: {
  customer?: AdminCustomer;
  onClose: () => void;
  onDelete: () => void;
  onSuspend: () => void;
}) {
  const hasServices = customer ? hasCustomerServices(customer) : false;

  return (
    <Dialog
      open={Boolean(customer)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {customer && (
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-lg">
          <DialogHeader className="px-6 pt-7 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle aria-hidden="true" className="h-7 w-7" />
            </span>
            <DialogTitle className="text-xl font-bold text-slate-900">
              Hapus Akun Pelanggan?
            </DialogTitle>
            <DialogDescription className="mx-auto max-w-md text-sm leading-relaxed">
              Tindakan ini permanen dan akan menghapus data riwayat akun dari daftar pelanggan aktif
              sistem CloudNova.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 px-6 py-5">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  aria-hidden="true"
                  className={cn(
                    "grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold",
                    getCustomerAvatarTone(customer.id),
                  )}
                >
                  {getCustomerInitials(customer.name)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-red-900">{customer.name}</p>
                  <p className="truncate text-xs text-red-700">
                    {customer.email} · {customer.phone}
                  </p>
                </div>
              </div>
              <Badge status={CUSTOMER_STATUS_LABELS[customer.status]} />
            </div>

            {hasServices && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
                <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p>
                  <strong>Perhatian:</strong> Pelanggan ini masih memiliki{" "}
                  <strong>{formatServiceSummary(customer)}</strong>. Disarankan untuk menangguhkan
                  status akun lewat menu <em>Edit</em> terlebih dahulu agar riwayat tagihan dan
                  server tetap aman.
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="mx-0 mb-0 flex-wrap border-t border-slate-200 bg-slate-50 px-6 py-4">
            <Btn onClick={onClose} variant="outline">
              Batal
            </Btn>
            {hasServices && customer.status === "active" && (
              <Btn onClick={onSuspend} variant="outline">
                Tangguhkan Akun
              </Btn>
            )}
            <Button onClick={onDelete} variant="destructive">
              <Trash2 aria-hidden="true" />
              {hasServices ? "Tetap Hapus Pelanggan" : "Hapus Pelanggan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
