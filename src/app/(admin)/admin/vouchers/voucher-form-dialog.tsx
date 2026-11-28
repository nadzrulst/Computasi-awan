"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Info, Save } from "lucide-react";
import { Badge, Btn } from "@/components/ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { AdminVoucher } from "@/types";
import { type VoucherFormState, VoucherCouponFields } from "./voucher-coupon-fields";
import { VoucherLimitFields } from "./voucher-limit-fields";
import { getVoucherStatus, VOUCHER_SCOPE_LABELS, VOUCHER_STATUS_LABELS } from "./voucher-utils";

export type VoucherFormValues = Omit<AdminVoucher, "id" | "usedCount">;

function getInitialFormState(voucher?: AdminVoucher): VoucherFormState {
  if (!voucher) {
    return {
      code: "",
      discountType: "percent",
      discountValue: "25",
      scope: "all",
      minOrder: "0",
      usageLimit: "50",
      expiresAt: "",
      isActive: true,
    };
  }
  return {
    code: voucher.code,
    discountType: voucher.discountType,
    discountValue: String(voucher.discountValue),
    scope: voucher.scope,
    minOrder: String(voucher.minOrder),
    usageLimit: String(voucher.usageLimit),
    expiresAt: voucher.expiresAt,
    isActive: voucher.isActive,
  };
}

function validateVoucherForm(
  values: VoucherFormState,
  existingCodes: string[],
  voucher?: AdminVoucher,
): { isValid: boolean; error: string; parsed?: VoucherFormValues } {
  const normalizedCode = values.code.trim().toUpperCase().replace(/\s+/g, "");
  const discountValue = Number(values.discountValue);
  const minOrder = Number(values.minOrder || 0);
  const usageLimit = Number(values.usageLimit);
  const minimumQuota = Math.max(1, voucher?.usedCount ?? 0);

  if (!normalizedCode || !values.discountValue || !values.expiresAt) {
    return { isValid: false, error: "Kode voucher, besar potongan, dan masa berlaku wajib diisi." };
  }
  if (!/^[A-Z0-9_-]+$/.test(normalizedCode)) {
    return {
      isValid: false,
      error:
        "Kode voucher hanya boleh berisi huruf kapital, angka, tanda hubung, atau garis bawah.",
    };
  }
  if (
    existingCodes.some(
      (code) =>
        code.toUpperCase() === normalizedCode && code.toUpperCase() !== voucher?.code.toUpperCase(),
    )
  ) {
    return { isValid: false, error: `Kode ${normalizedCode} sudah dipakai voucher lain.` };
  }
  if (!Number.isFinite(discountValue) || discountValue <= 0) {
    return { isValid: false, error: "Besar potongan harus lebih dari 0." };
  }
  if (values.discountType === "percent" && discountValue > 100) {
    return { isValid: false, error: "Potongan persen tidak boleh lebih dari 100%." };
  }
  if (!Number.isInteger(usageLimit) || usageLimit < minimumQuota) {
    return {
      isValid: false,
      error: `Kuota pemakaian minimal ${minimumQuota} sesuai jumlah yang sudah dipakai.`,
    };
  }

  return {
    isValid: true,
    error: "",
    parsed: {
      code: normalizedCode,
      discountType: values.discountType,
      discountValue,
      scope: values.scope,
      minOrder: Number.isFinite(minOrder) && minOrder >= 0 ? minOrder : 0,
      usageLimit,
      expiresAt: values.expiresAt,
      isActive: values.isActive,
    },
  };
}

export function VoucherFormDialog({
  open,
  voucher,
  referenceDate,
  existingCodes,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  voucher?: AdminVoucher;
  referenceDate: string;
  existingCodes: string[];
  onOpenChange: (open: boolean) => void;
  onSave: (values: VoucherFormValues) => void;
}) {
  const [values, setValues] = useState<VoucherFormState>(() => getInitialFormState(voucher));
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (open) {
      setValues(getInitialFormState(voucher));
      setErrorMessage("");
    }
  }, [open, voucher]);

  function updateField<Key extends keyof VoucherFormState>(key: Key, value: VoucherFormState[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrorMessage("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateVoucherForm(values, existingCodes, voucher);
    if (!validation.isValid || !validation.parsed) {
      setErrorMessage(validation.error);
      return;
    }
    onSave(validation.parsed);
  }

  const isEditing = Boolean(voucher);
  const minimumQuota = Math.max(1, voucher?.usedCount ?? 0);
  const validation = validateVoucherForm(values, existingCodes, voucher);
  const voucherStatus = voucher ? getVoucherStatus(voucher, referenceDate) : undefined;
  const usagePercent =
    voucher && voucher.usageLimit > 0
      ? Math.min(100, Math.round((voucher.usedCount / voucher.usageLimit) * 100))
      : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] flex-col overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="shrink-0 border-b border-slate-200 px-7 py-5 pr-14">
          <div className="flex flex-wrap items-center gap-2.5">
            <DialogTitle className="text-lg font-bold text-slate-900">
              {voucher ? "Edit Voucher Diskon" : "Buat Voucher Diskon Baru"}
            </DialogTitle>
            {voucher ? (
              <span className="rounded-md border border-dashed border-amber-400 bg-amber-50 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-800">
                {voucher.code}
              </span>
            ) : (
              <Badge status="Baru" />
            )}
          </div>
          <DialogDescription className="sr-only">
            Atur kode promo, jenis potongan, minimal transaksi, kuota, dan masa berlaku voucher.
          </DialogDescription>
        </DialogHeader>

        <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-7 py-6">
            <div className="flex items-start gap-3 rounded-xl border border-l-4 border-amber-200 border-l-amber-500 bg-amber-50 p-4 text-sm">
              <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold text-amber-900">
                  {voucher ? "Sinkronisasi Otomatis Promo" : "Informasi Kode Promo"}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
                  {voucher
                    ? "Perubahan nilai diskon atau masa aktif voucher akan langsung diterapkan pada sistem validasi form checkout pelanggan CloudNova."
                    : "Voucher yang dibuat akan langsung dapat diverifikasi oleh pelanggan pada form checkout pesanan web hosting maupun server VPS RDP."}
                </p>
              </div>
            </div>

            {voucher && voucherStatus && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Statistik Pemakaian Saat Ini
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Telah digunakan{" "}
                    <strong className="text-slate-700 tabular-nums">
                      {voucher.usedCount} dari {voucher.usageLimit} kuota
                    </strong>{" "}
                    ({usagePercent}% terpakai) untuk{" "}
                    <strong className="text-slate-700">
                      {VOUCHER_SCOPE_LABELS[voucher.scope]}
                    </strong>
                    .
                  </p>
                </div>
                <Badge status={VOUCHER_STATUS_LABELS[voucherStatus]} />
              </div>
            )}

            {errorMessage && (
              <p
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                role="alert"
              >
                {errorMessage}
              </p>
            )}

            <FormSection title="Konfigurasi Kupon & Nilai Diskon">
              <VoucherCouponFields onChange={updateField} values={values} />
            </FormSection>

            <FormSection title="Batasan Kuota & Masa Berlaku">
              <VoucherLimitFields
                isEditing={isEditing}
                minimumQuota={minimumQuota}
                onChange={updateField}
                values={values}
              />
            </FormSection>
          </div>

          <DialogFooter className="mx-0 mb-0 shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-7 py-4 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span
                className={cn(
                  "h-2 w-2 shrink-0 rounded-full",
                  validation.isValid ? "bg-emerald-500" : "bg-amber-400",
                )}
              />
              <span>
                {validation.isValid
                  ? voucher
                    ? `Terhubung dengan ${voucher.usedCount} transaksi berhasil`
                    : "Form siap disimpan dan divalidasi."
                  : validation.error}
              </span>
            </div>
            <div className="flex justify-end gap-2">
              <Btn onClick={() => onOpenChange(false)} variant="outline">
                Batal
              </Btn>
              <Btn className="disabled:cursor-not-allowed disabled:opacity-50" type="submit">
                <Save aria-hidden="true" className="h-4 w-4" />
                {voucher ? "Simpan Perubahan" : "Simpan Voucher Baru"}
              </Btn>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h3 className="flex items-center gap-2 text-[11px] font-bold tracking-widest text-slate-400 uppercase after:h-px after:flex-1 after:bg-slate-200">
        {title}
      </h3>
      {children}
    </section>
  );
}
