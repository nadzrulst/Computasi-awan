"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Btn, Card, PageHeader } from "@/components/ui";
import type { AdminCustomer } from "@/types";
import { CustomerDeleteDialog } from "./customer-delete-dialog";
import { CustomerDetailDialog } from "./customer-detail-dialog";
import { CustomerFormDialog, type CustomerFormValues } from "./customer-form-dialog";
import { CustomerStats } from "./customer-stats";
import { CustomerTable } from "./customer-table";
import { CustomerToolbar } from "./customer-toolbar";
import type { CustomerStatusFilter } from "./customer-utils";

export function AdminCustomers({
  initialCustomers,
  defaultJoinedDate,
}: {
  initialCustomers: AdminCustomer[];
  defaultJoinedDate: string;
}) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CustomerStatusFilter>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<AdminCustomer>();
  const [detailTarget, setDetailTarget] = useState<AdminCustomer>();
  const [deleteTarget, setDeleteTarget] = useState<AdminCustomer>();

  const visibleCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return customers.filter((customer) => {
      const matchesQuery =
        customer.name.toLowerCase().includes(query) || customer.email.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "all" || customer.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [customers, search, statusFilter]);

  function openCreateDialog() {
    setEditingCustomer(undefined);
    setIsFormOpen(true);
  }

  function openEditDialog(customer: AdminCustomer) {
    setEditingCustomer(customer);
    setIsFormOpen(true);
  }

  function handleFormOpenChange(open: boolean) {
    setIsFormOpen(open);
    if (!open) setEditingCustomer(undefined);
  }

  function saveCustomer({ notifyCustomer, ...customerFields }: CustomerFormValues) {
    if (editingCustomer) {
      setCustomers((current) =>
        current.map((customer) =>
          customer.id === editingCustomer.id ? { ...customer, ...customerFields } : customer,
        ),
      );
      toast.success(
        notifyCustomer
          ? `Data pelanggan ${customerFields.name} diperbarui dan notifikasi dikirim.`
          : `Data pelanggan ${customerFields.name} berhasil diperbarui.`,
      );
    } else {
      setCustomers((current) => {
        const nextId = Math.max(0, ...current.map((customer) => customer.id)) + 1;
        return [
          ...current,
          {
            ...customerFields,
            id: nextId,
            joinedAt: defaultJoinedDate,
            hostingServices: [],
            vpsOrders: [],
          },
        ];
      });
      toast.success(
        notifyCustomer
          ? `Pelanggan ${customerFields.name} ditambahkan dan info akun dikirim.`
          : `Pelanggan ${customerFields.name} berhasil ditambahkan.`,
      );
    }

    setIsFormOpen(false);
    setEditingCustomer(undefined);
  }

  function deleteCustomer() {
    if (!deleteTarget) return;
    setCustomers((current) => current.filter((customer) => customer.id !== deleteTarget.id));
    toast.success(`Akun pelanggan ${deleteTarget.name} telah dihapus.`);
    setDeleteTarget(undefined);
  }

  function suspendCustomer() {
    if (!deleteTarget) return;
    setCustomers((current) =>
      current.map((customer) =>
        customer.id === deleteTarget.id ? { ...customer, status: "suspended" } : customer,
      ),
    );
    toast.success(`Akun ${deleteTarget.name} ditangguhkan.`);
    setDeleteTarget(undefined);
  }

  return (
    <>
      <PageHeader
        title="Daftar Pelanggan"
        desc="Lihat data pelanggan, layanan yang mereka pakai, dan kelola status akunnya."
        right={
          <Btn onClick={openCreateDialog}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Tambah Pelanggan
          </Btn>
        }
      />

      <div className="space-y-6">
        <CustomerStats customers={customers} />
        <Card>
          <CustomerToolbar
            onSearchChange={setSearch}
            onStatusFilterChange={setStatusFilter}
            search={search}
            statusFilter={statusFilter}
            totalCount={customers.length}
            visibleCount={visibleCustomers.length}
          />
          <CustomerTable
            customers={visibleCustomers}
            deletingCustomerId={deleteTarget?.id}
            detailCustomerId={detailTarget?.id}
            editingCustomerId={editingCustomer?.id}
            onDelete={setDeleteTarget}
            onDetail={setDetailTarget}
            onEdit={openEditDialog}
          />
        </Card>
      </div>

      <CustomerFormDialog
        customer={editingCustomer}
        existingEmails={customers.map((customer) => customer.email)}
        onOpenChange={handleFormOpenChange}
        onSave={saveCustomer}
        open={isFormOpen}
      />
      <CustomerDetailDialog
        customer={detailTarget}
        onClose={() => setDetailTarget(undefined)}
        onEdit={openEditDialog}
      />
      <CustomerDeleteDialog
        customer={deleteTarget}
        onClose={() => setDeleteTarget(undefined)}
        onDelete={deleteCustomer}
        onSuspend={suspendCustomer}
      />
    </>
  );
}
