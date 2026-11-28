"use client";

import { AlertTriangle, Check, Info, PauseCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { Btn } from "@/components/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, formatTanggal } from "@/lib/utils";
import type { AdminHostingAccount } from "@/types";
import {
  getDaysUntilDue,
  getHostingAccountStatus,
  HOSTING_SUSPEND_REASONS,
  type HostingSuspendReason,
} from "./hosting-utils";

const SUSPEND_IMPACTS = [
  {
    tone: "amber" as const,
    text: (
      <>
        Website menampilkan halaman <em>Account Suspended</em> ke publik.
      </>
    ),
  },
  {
    tone: "amber" as const,
    text: "Akses FTP dan login cPanel dinonaktifkan sementara.",
  },
  {
    tone: "emerald" as const,
    text: "Akun dapat diaktifkan kembali kapan saja dengan satu klik.",
  },
];

export function HostingSuspendDialog({
  account,
  onClose,
  onConfirm,
}: {
  account?: AdminHostingAccount;
  onClose: () => void;
  onConfirm: (reasonLabel: string) => void;
}) {
  const [reason, setReason] = useState<HostingSuspendReason>("overdue");

  const selectedReasonLabel =
    HOSTING_SUSPEND_REASONS.find((item) => item.value === reason)?.label ??
    HOSTING_SUSPEND_REASONS[0].label;

  function handleOpenChange(open: boolean) {
    if (!open) {
      setReason("overdue");
      onClose();
    }
  }

  return (
    <Dialog open={Boolean(account)} onOpenChange={handleOpenChange}>
      {account && (
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-[520px]">
          <DialogHeader className="px-7 pt-8 text-center">
            <span className="mx-auto mb-1 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AlertTriangle aria-hidden="true" className="h-8 w-8" />
            </span>
            <DialogTitle className="text-xl font-bold text-slate-900">
              Tangguhkan Akun Hosting?
            </DialogTitle>
            <DialogDescription className="mx-auto max-w-sm text-sm leading-relaxed">
              Tindakan ini akan menghentikan sementara akses website pelanggan. File dan database
              tetap tersimpan aman di server.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 px-7 py-5">
            {/* Target box */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
              <div className="min-w-0">
                <strong className="block truncate text-sm text-slate-900">{account.domain}</strong>
                <span className="text-xs text-slate-500">
                  Pemilik: {account.customerName} &bull; User:{" "}
                  <span className="font-mono">{account.username}</span>
                </span>
              </div>
              <span className="shrink-0 rounded-md bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                Paket {account.packageName}
              </span>
            </div>

            {/* Suspension reason */}
            <div className="space-y-1.5">
              <Label
                className="block text-xs font-bold text-slate-700"
                htmlFor="suspend-reason-select"
              >
                Alasan Penangguhan (Suspension)
              </Label>
              <Select
                onValueChange={(value) => {
                  const found = HOSTING_SUSPEND_REASONS.find((item) => item.value === value);
                  if (found) setReason(found.value);
                }}
                value={reason}
              >
                <SelectTrigger className="h-10 w-full" id="suspend-reason-select">
                  <SelectValue>{selectedReasonLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {HOSTING_SUSPEND_REASONS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Impact list */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[11px] font-bold tracking-wide text-slate-700 uppercase">
                Dampak Penangguhan Akun:
              </p>
              <ul className="space-y-2">
                {SUSPEND_IMPACTS.map((impact, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-xs leading-relaxed text-slate-600"
                  >
                    {impact.tone === "emerald" ? (
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                      />
                    ) : (
                      <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    )}
                    <span>{impact.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <DialogFooter className="mx-0 mb-0 border-t border-slate-200 bg-slate-50 px-7 py-4">
            <Btn
              onClick={() => {
                setReason("overdue");
                onClose();
              }}
              variant="outline"
            >
              Batal
            </Btn>
            <Button
              className="bg-amber-600 text-white hover:bg-amber-700"
              onClick={() => {
                const chosen = selectedReasonLabel;
                setReason("overdue");
                onConfirm(chosen);
              }}
            >
              <PauseCircle aria-hidden="true" />
              Tangguhkan Sekarang
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}

export function HostingDeleteDialog({
  account,
  referenceDate,
  onClose,
  onDelete,
}: {
  account?: AdminHostingAccount;
  referenceDate: string;
  onClose: () => void;
  onDelete: () => void;
}) {
  const [confirmInput, setConfirmInput] = useState("");

  const isActiveNotExpired = account
    ? account.isActive && getDaysUntilDue(account.dueAt, referenceDate) >= 0
    : false;

  const status = account ? getHostingAccountStatus(account, referenceDate) : undefined;
  const diskLabel = account ? `${account.diskUsedGb} GB` : "";
  const isConfirmed = confirmInput.trim() === (account?.domain ?? "");

  function handleOpenChange(open: boolean) {
    if (!open) {
      setConfirmInput("");
      onClose();
    }
  }

  return (
    <Dialog open={Boolean(account)} onOpenChange={handleOpenChange}>
      {account && status && (
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-[520px]">
          {/* Header icon + title */}
          <DialogHeader className="px-7 pt-8 text-center">
            <span className="mx-auto mb-1 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 aria-hidden="true" className="h-8 w-8" />
            </span>
            <DialogTitle className="text-xl font-bold text-slate-900">
              Hapus Permanen Akun Hosting?
            </DialogTitle>
            <DialogDescription className="mx-auto max-w-sm text-sm leading-relaxed">
              Tindakan ini tidak dapat dibatalkan. Seluruh file website, basis data MySQL, akun
              email domain, dan konfigurasi server akan dihapus permanen.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 px-7 py-5">
            {/* Target box */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <div className="min-w-0">
                <strong className="block truncate text-sm text-red-800">{account.domain}</strong>
                <span className="text-xs text-slate-500">
                  Pemilik: {account.customerName} &bull; User:{" "}
                  <span className="font-mono">{account.username}</span>
                </span>
              </div>
              <span className="shrink-0 rounded-md bg-red-100 px-2 py-1 text-xs font-bold text-red-800">
                Penyimpanan: {diskLabel}
              </span>
            </div>

            {/* Warning if still active */}
            {isActiveNotExpired && (
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-3 text-xs leading-relaxed text-amber-900">
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                />
                <span>
                  <strong>Perhatian:</strong> Akun ini masih berstatus <strong>Aktif</strong> hingga{" "}
                  {formatTanggal(account.dueAt)}. Sangat disarankan untuk melakukan{" "}
                  <em>Tangguhkan</em> terlebih dahulu sebelum menghapus permanen.
                </span>
              </div>
            )}

            {/* Type-to-confirm */}
            <div className="space-y-1.5">
              <Label
                className="block text-xs font-bold text-slate-700"
                htmlFor="delete-confirm-domain"
              >
                Ketik <span className="font-mono font-bold text-red-600">{account.domain}</span>{" "}
                untuk mengonfirmasi:
              </Label>
              <Input
                className={cn(
                  "font-mono text-sm",
                  confirmInput.length > 0 &&
                    !isConfirmed &&
                    "border-red-300 focus-visible:ring-red-400",
                )}
                id="delete-confirm-domain"
                onChange={(e) => setConfirmInput(e.target.value)}
                placeholder="Ketik nama domain di sini…"
                value={confirmInput}
              />
            </div>
          </div>

          <DialogFooter className="mx-0 mb-0 border-t border-slate-200 bg-slate-50 px-7 py-4">
            <Btn
              onClick={() => {
                setConfirmInput("");
                onClose();
              }}
              variant="outline"
            >
              Batal
            </Btn>
            <Button
              disabled={!isConfirmed}
              onClick={() => {
                setConfirmInput("");
                onDelete();
              }}
              variant="destructive"
            >
              <Trash2 aria-hidden="true" />
              Hapus Akun Permanen
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
