"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Btn, Card, PageHeader } from "@/components/ui";
import type { AdminVoucher } from "@/types";
import { VoucherDeleteDialog } from "./voucher-delete-dialog";
import { VoucherFormDialog, type VoucherFormValues } from "./voucher-form-dialog";
import { VoucherStats } from "./voucher-stats";
import { VoucherTable } from "./voucher-table";
import { VoucherToolbar } from "./voucher-toolbar";
import { getVoucherStatus, type VoucherStatusFilter } from "./voucher-utils";

export function AdminVouchers({
  initialVouchers,
  referenceDate,
}: {
  initialVouchers: AdminVoucher[];
  referenceDate: string;
}) {
  const [vouchers, setVouchers] = useState(initialVouchers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<VoucherStatusFilter>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<AdminVoucher>();
  const [deleteTarget, setDeleteTarget] = useState<AdminVoucher>();

  const visibleVouchers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return vouchers.filter((voucher) => {
      const matchesCode = voucher.code.toLowerCase().includes(query);
      const status = getVoucherStatus(voucher, referenceDate);
      const matchesStatus = statusFilter === "all" || status === statusFilter;
      return matchesCode && matchesStatus;
    });
  }, [referenceDate, search, statusFilter, vouchers]);

  function openCreateDialog() {
    setEditingVoucher(undefined);
    setIsFormOpen(true);
  }

  function openEditDialog(voucher: AdminVoucher) {
    setEditingVoucher(voucher);
    setIsFormOpen(true);
  }

  function handleFormOpenChange(open: boolean) {
    setIsFormOpen(open);
    if (!open) setEditingVoucher(undefined);
  }

  function saveVoucher(values: VoucherFormValues) {
    if (editingVoucher) {
      setVouchers((current) =>
        current.map((voucher) =>
          voucher.id === editingVoucher.id ? { ...voucher, ...values } : voucher,
        ),
      );
      toast.success(`Voucher ${values.code} berhasil diperbarui.`);
    } else {
      setVouchers((current) => {
        const nextId = Math.max(0, ...current.map((voucher) => voucher.id)) + 1;
        return [...current, { ...values, id: nextId, usedCount: 0 }];
      });
      toast.success(`Voucher ${values.code} berhasil dibuat.`);
    }

    setIsFormOpen(false);
    setEditingVoucher(undefined);
  }

  function toggleVoucher(id: number, isActive: boolean) {
    setVouchers((current) =>
      current.map((voucher) => (voucher.id === id ? { ...voucher, isActive } : voucher)),
    );
  }

  async function copyVoucherCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Kode ${code} disalin.`);
    } catch {
      toast.info(`Kode voucher: ${code}`);
    }
  }

  function deleteVoucher() {
    if (!deleteTarget || deleteTarget.usedCount > 0) return;
    setVouchers((current) => current.filter((voucher) => voucher.id !== deleteTarget.id));
    toast.success(`Voucher ${deleteTarget.code} dihapus.`);
    setDeleteTarget(undefined);
  }

  function disableVoucher() {
    if (!deleteTarget) return;
    toggleVoucher(deleteTarget.id, false);
    toast.success(`Voucher ${deleteTarget.code} dinonaktifkan.`);
    setDeleteTarget(undefined);
  }

  return (
    <>
      <PageHeader
        title="Voucher Diskon"
        desc="Buat kode promo untuk pelanggan: potongan persen atau nominal, kuota pemakaian, dan masa berlaku."
        right={
          <Btn onClick={openCreateDialog}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Buat Voucher
          </Btn>
        }
      />

      <div className="space-y-6">
        <VoucherStats referenceDate={referenceDate} vouchers={vouchers} />
        <Card>
          <VoucherToolbar
            onSearchChange={setSearch}
            onStatusFilterChange={setStatusFilter}
            search={search}
            statusFilter={statusFilter}
            totalCount={vouchers.length}
            visibleCount={visibleVouchers.length}
          />
          <VoucherTable
            editingVoucherId={editingVoucher?.id}
            onCopyCode={copyVoucherCode}
            onDelete={setDeleteTarget}
            onEdit={openEditDialog}
            onToggle={toggleVoucher}
            referenceDate={referenceDate}
            vouchers={visibleVouchers}
          />
        </Card>
      </div>

      <VoucherFormDialog
        existingCodes={vouchers.map((voucher) => voucher.code)}
        onOpenChange={handleFormOpenChange}
        onSave={saveVoucher}
        open={isFormOpen}
        referenceDate={referenceDate}
        voucher={editingVoucher}
      />
      <VoucherDeleteDialog
        onClose={() => setDeleteTarget(undefined)}
        onDelete={deleteVoucher}
        onDisable={disableVoucher}
        referenceDate={referenceDate}
        voucher={deleteTarget}
      />
    </>
  );
}
