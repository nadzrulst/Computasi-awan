"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Clock, RefreshCw } from "lucide-react";
import { Btn } from "@/components/ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn, formatRupiah, formatTanggal } from "@/lib/utils";
import type { AdminHostingAccount } from "@/types";
import {
  addMonthsToDate,
  getDaysUntilDue,
  HOSTING_EXTEND_PRESETS,
  HOSTING_PACKAGE_PRICES,
} from "./hosting-utils";

export function HostingExtendDialog({
  account,
  referenceDate,
  onClose,
  onConfirm,
}: {
  account?: AdminHostingAccount;
  referenceDate: string;
  onClose: () => void;
  onConfirm: (
    accountId: number,
    months: number,
    reactivate: boolean,
    notifyCustomer: boolean,
  ) => void;
}) {
  const [months, setMonths] = useState<number>(12);
  const [reactivate, setReactivate] = useState(true);
  const [notifyCustomer, setNotifyCustomer] = useState(true);

  useEffect(() => {
    if (account) {
      setMonths(12);
      setReactivate(!account.isActive);
      setNotifyCustomer(true);
    }
  }, [account]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!account) return;
    onConfirm(account.id, months, reactivate, notifyCustomer);
  }

  const daysLeft = account ? getDaysUntilDue(account.dueAt, referenceDate) : 0;
  const monthlyPrice = account ? HOSTING_PACKAGE_PRICES[account.packageName] : 0;
  const baseDate = account ? (daysLeft < 0 ? referenceDate : account.dueAt) : referenceDate;
  const previewDueDate = account ? addMonthsToDate(baseDate, months) : referenceDate;
  const totalPrice = monthlyPrice * months;

  return (
    <Dialog
      open={Boolean(account)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {account && (
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-[560px]">
          <DialogHeader className="border-b border-slate-200 px-6 py-5 pr-14">
            <DialogTitle className="flex items-center gap-2.5 text-lg font-bold text-slate-900">
              <RefreshCw aria-hidden="true" className="h-5 w-5 text-blue-600" />
              Perpanjang Masa Aktif Akun
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Tambahkan durasi langganan aktif dan hitung estimasi jatuh tempo baru.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4 px-6 py-5">
              {/* Target card */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="min-w-0">
                  <strong className="block truncate text-sm text-slate-900">
                    {account.domain}
                  </strong>
                  <span className="text-xs text-slate-500">
                    Pelanggan: {account.customerName} &bull; Username:{" "}
                    <span className="font-mono">{account.username}</span>
                  </span>
                </div>
                <span className="shrink-0 rounded-md bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-600/20">
                  Paket {account.packageName} ({formatRupiah(monthlyPrice)}/bln)
                </span>
              </div>

              {/* Current due banner */}
              <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                <Clock aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  {daysLeft < 0 ? (
                    <>
                      Kedaluwarsa sejak <strong>{formatTanggal(account.dueAt)}</strong> (lewat{" "}
                      {-daysLeft} hari). Dihitung mulai hari ini.
                    </>
                  ) : (
                    <>
                      Jatuh tempo saat ini: <strong>{formatTanggal(account.dueAt)}</strong> (tersisa{" "}
                      {daysLeft} hari lagi).
                    </>
                  )}
                </span>
              </div>

              {/* Period options */}
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-800">
                  Pilih Periode Perpanjangan
                </Label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {HOSTING_EXTEND_PRESETS.map((preset) => {
                    const isSelected = months === preset;
                    const presetPrice = monthlyPrice * preset;
                    return (
                      <button
                        key={preset}
                        className={cn(
                          "rounded-xl border px-3 py-3 text-center transition-colors",
                          isSelected
                            ? "border-blue-600 bg-blue-50 text-blue-900 ring-1 ring-blue-600/20"
                            : "border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-blue-50/50",
                        )}
                        onClick={() => setMonths(preset)}
                        type="button"
                      >
                        <strong className="block text-sm font-bold">+{preset} Bulan</strong>
                        <span
                          className={cn(
                            "mt-0.5 block text-[11px]",
                            isSelected ? "font-semibold text-blue-700" : "text-slate-500",
                          )}
                        >
                          {preset === 12 ? "1 Tahun Hemat" : formatRupiah(presetPrice)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Calculation summary */}
              <div className="space-y-2.5 rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">Masa Aktif Saat Ini</span>
                  <strong className="text-slate-900">{formatTanggal(account.dueAt)}</strong>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">Tambahan Durasi</span>
                  <strong className="text-slate-900">
                    +{months} Bulan{months === 12 ? " (1 Tahun)" : ""}
                  </strong>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">Jatuh Tempo Baru</span>
                  <strong className="text-emerald-700">{formatTanggal(previewDueDate)}</strong>
                </div>
                <div className="flex items-center justify-between border-t border-dashed border-blue-200 pt-2.5">
                  <span className="text-sm font-semibold text-slate-800">
                    Total Tagihan Perpanjangan
                  </span>
                  <strong className="text-lg font-extrabold text-blue-700">
                    {formatRupiah(totalPrice)}
                  </strong>
                </div>
              </div>

              {/* Reactivate if suspended */}
              {!account.isActive && (
                <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Aktifkan kembali akun</p>
                    <p className="text-xs text-slate-500">
                      Cabut status penangguhan setelah masa aktif diperpanjang.
                    </p>
                  </div>
                  <Switch
                    aria-label="Aktifkan kembali akun"
                    checked={reactivate}
                    onCheckedChange={setReactivate}
                  />
                </div>
              )}

              {/* Notify customer toggle */}
              <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs leading-relaxed text-slate-700">
                  Kirimkan bukti invoice perpanjangan dan konfirmasi masa aktif baru ke{" "}
                  <strong>WhatsApp &amp; email</strong> pelanggan.
                </p>
                <Switch
                  aria-label="Kirim notifikasi perpanjangan ke pelanggan"
                  checked={notifyCustomer}
                  onCheckedChange={setNotifyCustomer}
                />
              </div>
            </div>

            <DialogFooter className="mx-0 mb-0 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <Btn onClick={onClose} variant="outline">
                Batal
              </Btn>
              <Btn type="submit">
                <Check aria-hidden="true" className="h-4 w-4" />
                Konfirmasi Perpanjang
              </Btn>
            </DialogFooter>
          </form>
        </DialogContent>
      )}
    </Dialog>
  );
}
