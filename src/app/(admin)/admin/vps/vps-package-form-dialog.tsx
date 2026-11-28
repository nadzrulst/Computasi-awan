"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AdminVpsPackage } from "@/types";
import { VpsPackageAdditionalFields } from "./vps-package-additional-fields";
import { VpsPackageBasicsFields } from "./vps-package-basics-fields";
import { VpsPackageFormFooter } from "./vps-package-form-footer";
import { VpsPackageFormNotice } from "./vps-package-form-notice";
import { VpsPackageResourceFields } from "./vps-package-resource-fields";
import {
  getVpsPackageFormState,
  toVpsPackageFormValues,
  validateVpsPackageForm,
} from "./vps-package-form-utils";
import type {
  UpdateVpsFormValue,
  VpsPackageFormState,
  VpsPackageFormValues,
} from "./vps-package-form-types";

export function VpsPackageFormDialog({
  open,
  hostingPackage,
  defaultCode,
  existingCodes,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  hostingPackage?: AdminVpsPackage;
  defaultCode: string;
  existingCodes: string[];
  onOpenChange: (open: boolean) => void;
  onSave: (values: VpsPackageFormValues) => void;
}) {
  const [values, setValues] = useState<VpsPackageFormState>(() =>
    getVpsPackageFormState(hostingPackage, defaultCode),
  );

  useEffect(() => {
    if (open) setValues(getVpsPackageFormState(hostingPackage, defaultCode));
  }, [defaultCode, hostingPackage, open]);

  const updateValue: UpdateVpsFormValue = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const { codeError, isFormReady, minimumSlotLimit } = validateVpsPackageForm({
    values,
    existingCodes,
    currentCode: hostingPackage?.code,
    activeVpsCount: hostingPackage?.activeVpsCount ?? 0,
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFormReady) return;
    onSave(toVpsPackageFormValues(values));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] flex-col overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="shrink-0 border-b border-slate-200 px-6 py-5 pr-12">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <DialogTitle className="truncate text-lg font-bold text-slate-900">
                {hostingPackage ? `Edit Paket ${hostingPackage.name}` : "Tambah Paket VPS RDP Baru"}
              </DialogTitle>
              <code className="shrink-0 rounded-md bg-blue-50 px-2 py-1 font-mono text-[11px] font-semibold text-blue-700">
                {values.code}
              </code>
            </div>
          </div>
          <DialogDescription className="sr-only">
            Kelola informasi, harga, spesifikasi, dan ketersediaan paket VPS.
          </DialogDescription>
        </DialogHeader>
        <VpsPackageFormNotice />
        {codeError && (
          <p className="mx-6 mt-2 text-xs text-red-600" role="alert">
            {codeError}
          </p>
        )}
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <FormSection title="Informasi Dasar & Harga">
              <VpsPackageBasicsFields
                minimumSlotLimit={minimumSlotLimit}
                updateValue={updateValue}
                values={values}
              />
              {hostingPackage && (
                <div className="flex items-center justify-between gap-3 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 sm:col-span-2">
                  <p>
                    <strong>Status Kapasitas Server:</strong> Saat ini terpakai{" "}
                    <strong>
                      {hostingPackage.activeVpsCount} dari {values.slotLimit || 0} slot
                    </strong>{" "}
                    oleh pelanggan aktif.
                  </p>
                  {Number(values.slotLimit) <= hostingPackage.activeVpsCount && (
                    <span className="shrink-0 rounded-full bg-red-100 px-2 py-1 font-semibold text-red-700">
                      Slot Penuh
                    </span>
                  )}
                </div>
              )}
            </FormSection>
            <FormSection title="Spesifikasi Hardware & Jaringan">
              <VpsPackageResourceFields updateValue={updateValue} values={values} />
            </FormSection>
            <FormSection title="Keterangan & Visibilitas">
              <VpsPackageAdditionalFields updateValue={updateValue} values={values} />
            </FormSection>
          </div>
          <VpsPackageFormFooter
            activeVpsCount={hostingPackage?.activeVpsCount ?? 0}
            isEditing={Boolean(hostingPackage)}
            isFormReady={isFormReady}
            onCancel={() => onOpenChange(false)}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="flex items-center gap-2 text-[11px] font-bold tracking-wide text-slate-500 uppercase after:h-px after:flex-1 after:bg-slate-200">
        {title}
      </h3>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}
