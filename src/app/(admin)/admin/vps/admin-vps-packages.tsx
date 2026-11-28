"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Btn, Card, PageHeader } from "@/components/ui";
import { VpsActivationNote } from "./vps-activation-note";
import { VpsPackageDeleteDialog } from "./vps-package-delete-dialog";
import { VpsPackageFormDialog } from "./vps-package-form-dialog";
import { VpsPackageStats } from "./vps-package-stats";
import { VpsPackageTable } from "./vps-package-table";
import { VpsPackageToolbar, type VpsStatusFilter } from "./vps-package-toolbar";
import type { VpsPackageFormValues } from "./vps-package-form-types";
import type { AdminVpsDashboardData, AdminVpsPackage } from "@/types";

export function AdminVpsPackages({ initialData }: { initialData: AdminVpsDashboardData }) {
  const [packages, setPackages] = useState(initialData.packages);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<VpsStatusFilter>("all");
  const [editingPackage, setEditingPackage] = useState<AdminVpsPackage>();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminVpsPackage>();

  const visiblePackages = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return packages.filter((hostingPackage) => {
      const matchesName = hostingPackage.name.toLocaleLowerCase("id-ID").includes(query);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" ? hostingPackage.isActive : !hostingPackage.isActive);
      return matchesName && matchesStatus;
    });
  }, [packages, search, statusFilter]);

  function openCreateDialog() {
    setEditingPackage(undefined);
    setIsFormOpen(true);
  }

  function openEditDialog(hostingPackage: AdminVpsPackage) {
    setEditingPackage(hostingPackage);
    setIsFormOpen(true);
  }

  function handleFormOpenChange(open: boolean) {
    setIsFormOpen(open);
    if (!open) setEditingPackage(undefined);
  }

  function savePackage(values: VpsPackageFormValues) {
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
        return [...current, { ...values, id, activeVpsCount: 0 }];
      });
    }

    setIsFormOpen(false);
    setEditingPackage(undefined);
  }

  function togglePackage(id: number, isActive: boolean) {
    setPackages((current) =>
      current.map((hostingPackage) =>
        hostingPackage.id === id ? { ...hostingPackage, isActive } : hostingPackage,
      ),
    );
  }

  function deletePackage() {
    if (!deleteTarget || deleteTarget.activeVpsCount > 0) return;
    setPackages((current) =>
      current.filter((hostingPackage) => hostingPackage.id !== deleteTarget.id),
    );
    setDeleteTarget(undefined);
  }

  function hidePackage() {
    if (!deleteTarget) return;
    togglePackage(deleteTarget.id, false);
    setDeleteTarget(undefined);
  }

  const nextId = Math.max(0, ...packages.map((hostingPackage) => hostingPackage.id)) + 1;
  const nextCode = `PKG-VPS-${String(nextId).padStart(2, "0")}`;

  return (
    <>
      <PageHeader
        title="Paket VPS RDP"
        desc="Atur paket VPS Windows RDP: spesifikasi, harga, kuota slot, dan status penjualan."
        right={
          <Btn onClick={openCreateDialog}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Tambah Paket
          </Btn>
        }
      />
      <div className="space-y-6">
        <VpsPackageStats
          packages={packages}
          pendingActivationCount={initialData.pendingActivationCount}
        />
        <VpsActivationNote />
        <Card>
          <VpsPackageToolbar
            onSearchChange={setSearch}
            onStatusFilterChange={setStatusFilter}
            search={search}
            statusFilter={statusFilter}
            totalCount={packages.length}
            visibleCount={visiblePackages.length}
          />
          <VpsPackageTable
            editingPackageId={editingPackage?.id}
            onDelete={setDeleteTarget}
            onEdit={openEditDialog}
            onToggle={togglePackage}
            packages={visiblePackages}
          />
        </Card>
      </div>
      <VpsPackageFormDialog
        defaultCode={nextCode}
        existingCodes={packages.map((hostingPackage) => hostingPackage.code)}
        hostingPackage={editingPackage}
        onOpenChange={handleFormOpenChange}
        onSave={savePackage}
        open={isFormOpen}
      />
      <VpsPackageDeleteDialog
        hostingPackage={deleteTarget}
        onClose={() => setDeleteTarget(undefined)}
        onDelete={deletePackage}
        onDisable={hidePackage}
      />
    </>
  );
}
