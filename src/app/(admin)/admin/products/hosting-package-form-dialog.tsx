"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Info } from "lucide-react";
import { Btn } from "@/components/ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { HostingPackageBasicFields } from "./hosting-package-basic-fields";
import { HostingPackageOptionsFields } from "./hosting-package-options-fields";
import { HostingPackageResourceFields } from "./hosting-package-resource-fields";
import type {
  PackageFormState,
  PackageFormValues,
  UpdatePackageFormValue,
} from "./hosting-package-form-types";
import type { AdminSharedHostingPackage } from "@/types";

const EMPTY_FORM: PackageFormState = {
  name: "Bisnis Plus",
  priceMonthly: "45000",
  annualDiscountPercent: "15",
  diskGb: "15",
  bandwidth: "Unlimited",
  domains: "5",
  emailAccounts: "25",
  databases: "15",
  phpVersion: "8.3",
  description:
    "Cocok untuk toko online berkembang dengan trafik stabil dan kebutuhan email kantor.",
  isActive: true,
  isPopular: true,
};

function getFormValues(hostingPackage?: AdminSharedHostingPackage): PackageFormState {
  if (!hostingPackage) return EMPTY_FORM;

  return {
    name: hostingPackage.name,
    priceMonthly: String(hostingPackage.priceMonthly),
    annualDiscountPercent: String(hostingPackage.annualDiscountPercent),
    diskGb: String(hostingPackage.diskGb),
    bandwidth: hostingPackage.bandwidth,
    domains: String(hostingPackage.domains),
    emailAccounts: String(hostingPackage.emailAccounts),
    databases: String(hostingPackage.databases),
    phpVersion: hostingPackage.phpVersion,
    description: hostingPackage.description,
    isActive: hostingPackage.isActive,
    isPopular: hostingPackage.isPopular,
  };
}

export function HostingPackageFormDialog({
  open,
  hostingPackage,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  hostingPackage?: AdminSharedHostingPackage;
  onOpenChange: (open: boolean) => void;
  onSave: (values: PackageFormValues) => void;
}) {
  const [values, setValues] = useState<PackageFormState>(() => getFormValues(hostingPackage));

  useEffect(() => {
    if (open) setValues(getFormValues(hostingPackage));
  }, [hostingPackage, open]);

  const updateValue: UpdatePackageFormValue = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({
      name: values.name.trim(),
      priceMonthly: Number(values.priceMonthly),
      annualDiscountPercent: Number(values.annualDiscountPercent),
      diskGb: Number(values.diskGb),
      bandwidth: values.bandwidth,
      domains: Number(values.domains),
      emailAccounts: Number(values.emailAccounts),
      databases: Number(values.databases),
      phpVersion: values.phpVersion,
      description: values.description.trim(),
      isActive: values.isActive,
      isPopular: values.isPopular,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader className="pr-8">
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle>
              {hostingPackage ? `Edit Paket ${hostingPackage.name}` : "Tambah Paket Shared Hosting"}
            </DialogTitle>
            {hostingPackage && (
              <span className="rounded-md bg-amber-50 px-2 py-1 font-mono text-xs font-medium text-amber-800">
                {hostingPackage.code}
              </span>
            )}
          </div>
          <DialogDescription>
            {hostingPackage
              ? "Perbarui informasi paket dan pengaturan yang ditampilkan di katalog CloudNova."
              : "Tentukan kuota resource, harga langganan, dan status paket pada landing page."}
          </DialogDescription>
        </DialogHeader>

        {hostingPackage && (
          <div className="flex items-start gap-2.5 rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
            <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Perubahan harga atau kuota akan langsung diterapkan pada katalog landing page
              CloudNova.
            </p>
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <HostingPackageBasicFields updateValue={updateValue} values={values} />
          <HostingPackageResourceFields updateValue={updateValue} values={values} />
          <HostingPackageOptionsFields updateValue={updateValue} values={values} />
          <DialogFooter className="sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {hostingPackage
                ? `Terhubung dengan ${hostingPackage.accountCount} akun pelanggan aktif`
                : "Form siap disimpan"}
            </div>
            <div className="flex justify-end gap-2">
              <Btn onClick={() => onOpenChange(false)} variant="outline">
                Batal
              </Btn>
              <Btn type="submit">
                {hostingPackage ? "Simpan Perubahan" : "Simpan & Terbitkan Paket"}
              </Btn>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
