"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Btn, Card, PageHeader } from "@/components/ui";
import { HostingPackageDeleteDialog } from "./hosting-package-delete-dialog";
import { HostingPackageFormDialog } from "./hosting-package-form-dialog";
import { HostingPackageSaveToast } from "./hosting-package-save-toast";
import { HostingPackageStats } from "./hosting-package-stats";
import { HostingPackageTable } from "./hosting-package-table";
import { HostingPackageToolbar, type PackageStatusFilter } from "./hosting-package-toolbar";
import type { PackageFormValues } from "./hosting-package-form-types";
import type { AdminSharedHostingPackage } from "@/types";

export function AdminHostingPackages({
  initialPackages,
}: {
  initialPackages: AdminSharedHostingPackage[];
}) {
  const [packages, setPackages] = useState(initialPackages);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PackageStatusFilter>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<AdminSharedHostingPackage>();
  const [deleteTarget, setDeleteTarget] = useState<AdminSharedHostingPackage>();
  const [toastMessage, setToastMessage] = useState("");

  const visiblePackages = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("id-ID");
    return packages.filter((hostingPackage) => {
      const matchesSearch = hostingPackage.name
        .toLocaleLowerCase("id-ID")
        .includes(normalizedSearch);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" ? hostingPackage.isActive : !hostingPackage.isActive);
      return matchesSearch && matchesStatus;
    });
  }, [packages, search, statusFilter]);

  function openCreateDialog() {
    setEditingPackage(undefined);
    setIsFormOpen(true);
  }

  function openEditDialog(hostingPackage: AdminSharedHostingPackage) {
    setEditingPackage(hostingPackage);
    setIsFormOpen(true);
  }

  function handleFormOpenChange(open: boolean) {
    setIsFormOpen(open);
    if (!open) setEditingPackage(undefined);
  }

  function savePackage(values: PackageFormValues) {
    const wasEditing = Boolean(editingPackage);
    if (editingPackage) {
      setPackages((current) =>
        current.map((hostingPackage) =>
          hostingPackage.id === editingPackage.id
            ? { ...hostingPackage, ...values }
            : hostingPackage,
        ),
      );
    } else {
      setPackages((current) => {
        const id = Math.max(0, ...current.map((hostingPackage) => hostingPackage.id)) + 1;
        const code = `PKG-SH-${String(id).padStart(2, "0")}`;
        return [...current, { ...values, id, code, accountCount: 0 }];
      });
    }

    setIsFormOpen(false);
    setEditingPackage(undefined);
    setToastMessage(
      wasEditing
        ? `Paket ${values.name} berhasil diperbarui!`
        : `Paket baru ${values.name} berhasil ditambahkan!`,
    );
  }

  function togglePackage(id: number, isActive: boolean) {
    setPackages((current) =>
      current.map((hostingPackage) =>
        hostingPackage.id === id ? { ...hostingPackage, isActive } : hostingPackage,
      ),
    );
  }

  function confirmDelete() {
    if (!deleteTarget || deleteTarget.accountCount > 0) return;
    setPackages((current) =>
      current.filter((hostingPackage) => hostingPackage.id !== deleteTarget.id),
    );
    setDeleteTarget(undefined);
  }

  function disableAssignedPackage() {
    if (!deleteTarget) return;
    togglePackage(deleteTarget.id, false);
    setDeleteTarget(undefined);
  }

  const activeCount = packages.filter((hostingPackage) => hostingPackage.isActive).length;
  const accountCount = packages.reduce(
    (total, hostingPackage) => total + hostingPackage.accountCount,
    0,
  );

  return (
    <>
      <PageHeader
        title="Paket Shared Hosting"
        desc="Kelola katalog paket hosting: harga, kuota resource, dan status tampil di landing page."
        right={
          <Btn onClick={openCreateDialog}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Tambah Paket
          </Btn>
        }
      />

      <div className="space-y-6">
        <HostingPackageStats
          active={activeCount}
          accounts={accountCount}
          inactive={packages.length - activeCount}
          total={packages.length}
        />
        <Card>
          <HostingPackageToolbar
            onSearchChange={setSearch}
            onStatusFilterChange={setStatusFilter}
            search={search}
            statusFilter={statusFilter}
            totalCount={packages.length}
            visibleCount={visiblePackages.length}
          />
          <HostingPackageTable
            onDelete={setDeleteTarget}
            onEdit={openEditDialog}
            onToggle={togglePackage}
            packages={visiblePackages}
            selectedId={editingPackage?.id}
          />
        </Card>
      </div>

      <HostingPackageFormDialog
        hostingPackage={editingPackage}
        onOpenChange={handleFormOpenChange}
        onSave={savePackage}
        open={isFormOpen}
      />
      <HostingPackageDeleteDialog
        hostingPackage={deleteTarget}
        onClose={() => setDeleteTarget(undefined)}
        onDelete={confirmDelete}
        onDisable={disableAssignedPackage}
      />

      <HostingPackageSaveToast message={toastMessage} />
    </>
  );
}
