import { Eye, Pencil, Trash2, Users } from "lucide-react";
import { Badge, EmptyState } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { cn, formatRupiah, formatTanggal } from "@/lib/utils";
import type { AdminCustomer } from "@/types";
import {
  CUSTOMER_STATUS_LABELS,
  getCustomerAvatarTone,
  getCustomerInitials,
  getCustomerMonthlySpend,
  hasCustomerServices,
} from "./customer-utils";

export function CustomerTable({
  customers,
  detailCustomerId,
  editingCustomerId,
  deletingCustomerId,
  onDetail,
  onEdit,
  onDelete,
}: {
  customers: AdminCustomer[];
  detailCustomerId?: number;
  editingCustomerId?: number;
  deletingCustomerId?: number;
  onDetail: (customer: AdminCustomer) => void;
  onEdit: (customer: AdminCustomer) => void;
  onDelete: (customer: AdminCustomer) => void;
}) {
  if (customers.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="Tidak ada pelanggan yang cocok"
        desc="Ubah kata kunci pencarian, pilih filter lain, atau tambah pelanggan baru."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[960px] text-left text-sm">
        <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
          <tr>
            <th className="px-5 py-3 font-semibold">Pelanggan</th>
            <th className="px-5 py-3 font-semibold">No. WhatsApp</th>
            <th className="px-5 py-3 font-semibold">Layanan</th>
            <th className="px-5 py-3 font-semibold">Total belanja</th>
            <th className="px-5 py-3 font-semibold">Bergabung</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {customers.map((customer) => {
            const monthlySpend = getCustomerMonthlySpend(customer);
            const hasServices = hasCustomerServices(customer);

            const isDetailRow = detailCustomerId === customer.id;
            const isEditingRow = editingCustomerId === customer.id;
            const isDeletingRow = deletingCustomerId === customer.id;

            return (
              <tr
                key={customer.id}
                className={cn(
                  "transition-colors hover:bg-slate-50/70",
                  (isDetailRow || isEditingRow) && "bg-amber-50/60",
                  isDeletingRow && "bg-red-50/70",
                )}
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div
                      aria-hidden="true"
                      className={cn(
                        "grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold",
                        getCustomerAvatarTone(customer.id),
                      )}
                    >
                      {getCustomerInitials(customer.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{customer.name}</p>
                      <p className="truncate text-xs text-slate-500">{customer.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 font-mono text-xs whitespace-nowrap text-slate-700">
                  {customer.phone}
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    {customer.hostingServices.length > 0 && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {customer.hostingServices.length} hosting
                      </span>
                    )}
                    {customer.vpsOrders.length > 0 && (
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                        {customer.vpsOrders.length} VPS RDP
                      </span>
                    )}
                    {!hasServices && (
                      <span className="text-xs text-slate-400">Belum ada layanan</span>
                    )}
                  </div>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <p className="font-bold text-slate-900 tabular-nums">
                    {formatRupiah(monthlySpend)}
                  </p>
                  <p className="text-xs text-slate-500">per bulan</p>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                  {formatTanggal(customer.joinedAt)}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <Badge status={CUSTOMER_STATUS_LABELS[customer.status]} />
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <Button
                      aria-label={`Detail pelanggan ${customer.name}`}
                      onClick={() => onDetail(customer)}
                      size="sm"
                      variant={isDetailRow ? "default" : "outline"}
                    >
                      <Eye aria-hidden="true" />
                      Detail
                    </Button>
                    <Button
                      aria-label={`Edit pelanggan ${customer.name}`}
                      onClick={() => onEdit(customer)}
                      size="sm"
                      variant={isEditingRow ? "default" : "outline"}
                    >
                      <Pencil aria-hidden="true" />
                      Edit
                    </Button>
                    <Button
                      aria-label={`Hapus pelanggan ${customer.name}`}
                      className={cn(isDeletingRow && "ring-2 ring-red-500/40")}
                      onClick={() => onDelete(customer)}
                      size="sm"
                      variant="destructive"
                    >
                      <Trash2 aria-hidden="true" />
                      Hapus
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
