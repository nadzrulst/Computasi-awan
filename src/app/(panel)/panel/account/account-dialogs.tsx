"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, KeyRound, ShieldCheck } from "lucide-react";
import { Btn } from "@/components/ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { AccountTwoFactorInfo } from "@/types";

export type AccountDialogMode = "reconfigure-2fa" | "recovery-codes" | null;

interface AccountDialogsProps {
  mode: AccountDialogMode;
  twoFactor: AccountTwoFactorInfo;
  onClose: () => void;
  onSave2FA: (enabled: boolean, otpCode: string) => boolean;
  onCopySuccess: (msg: string) => void;
}

export function AccountDialogs({
  mode,
  twoFactor,
  onClose,
  onSave2FA,
  onCopySuccess,
}: AccountDialogsProps) {
  const [nextEnabled, setNextEnabled] = useState(twoFactor.enabled);
  const [otpCode, setOtpCode] = useState("");
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);

  useEffect(() => {
    if (mode === "reconfigure-2fa") {
      setNextEnabled(twoFactor.enabled);
      setOtpCode("");
    }
  }, [mode, twoFactor.enabled]);

  function handleCopySecret() {
    navigator.clipboard.writeText(twoFactor.secretKey.replace(/\s+/g, "")).then(() => {
      setCopiedSecret(true);
      onCopySuccess("Kunci rahasia 2FA disalin ke clipboard.");
      setTimeout(() => setCopiedSecret(false), 1500);
    });
  }

  function handleCopyCodes() {
    navigator.clipboard.writeText(twoFactor.recoveryCodes.join("\n")).then(() => {
      setCopiedCodes(true);
      onCopySuccess("Semua kode pemulihan disalin ke clipboard.");
      setTimeout(() => setCopiedCodes(false), 1500);
    });
  }

  function handleDownloadCodes() {
    const content = [
      "CloudNova - Kode Pemulihan 2FA",
      "Simpan kode ini di tempat yang aman. Setiap kode hanya dapat digunakan satu kali.",
      "",
      ...twoFactor.recoveryCodes,
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "recovery-codes-2fa.txt";
    link.click();
    URL.revokeObjectURL(url);
    onCopySuccess("File recovery-codes-2fa.txt berhasil diunduh.");
  }

  function handleSubmit2FA(e: React.FormEvent) {
    e.preventDefault();
    const ok = onSave2FA(nextEnabled, otpCode);
    if (ok) {
      setOtpCode("");
    }
  }

  return (
    <>
      {/* Reconfigure 2FA Dialog */}
      <Dialog
        open={mode === "reconfigure-2fa"}
        onOpenChange={(open) => {
          if (!open) {
            setNextEnabled(twoFactor.enabled);
            setOtpCode("");
            onClose();
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900">
              <ShieldCheck className="h-5 w-5 text-blue-600" />
              Konfigurasi Autentikasi Dua Faktor
            </DialogTitle>
            <DialogDescription>
              Kelola status 2FA TOTP atau hubungkan ulang aplikasi autentikator Anda.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit2FA} className="space-y-4 py-1">
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <div>
                <div className="text-sm font-medium text-slate-800">Aktifkan Proteksi 2FA</div>
                <div className="text-xs text-slate-500">
                  Minta kode TOTP 6 digit setiap kali masuk ke panel
                </div>
              </div>
              <Switch
                checked={nextEnabled}
                onCheckedChange={setNextEnabled}
                className="data-checked:bg-blue-600"
              />
            </div>

            {nextEnabled && (
              <>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <span className="mb-1 block text-xs font-medium text-slate-600">
                    Setup Key Manual (Google Authenticator / Authy)
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <code className="font-mono text-xs font-semibold tracking-wider text-slate-800">
                      {twoFactor.secretKey}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopySecret}
                      className="inline-flex cursor-pointer items-center gap-1 rounded bg-white px-2 py-1 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
                    >
                      {copiedSecret ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedSecret ? "Tersalin" : "Salin"}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="otp-verify-input"
                    className="mb-1.5 block text-xs font-medium text-slate-700"
                  >
                    Masukkan Kode Verifikasi 6 Digit
                  </label>
                  <Input
                    id="otp-verify-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="Contoh: 123456"
                    className="h-9 font-mono tracking-widest"
                  />
                </div>
              </>
            )}

            <DialogFooter>
              <Btn type="button" variant="outline" onClick={onClose}>
                Batal
              </Btn>
              <Btn type="submit">Simpan Pengaturan 2FA</Btn>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Recovery Codes Dialog */}
      <Dialog open={mode === "recovery-codes"} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900">
              <KeyRound className="h-5 w-5 text-blue-600" />
              Kode Pemulihan 2FA
            </DialogTitle>
            <DialogDescription>
              Gunakan salah satu kode cadangan di bawah ini jika Anda kehilangan akses ke aplikasi
              autentikator. Setiap kode hanya berlaku sekali pakai.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
            {twoFactor.recoveryCodes.map((code) => (
              <div
                key={code}
                className="rounded bg-white px-2.5 py-1.5 text-center font-mono text-xs font-semibold text-slate-800 shadow-xs ring-1 ring-slate-100"
              >
                {code}
              </div>
            ))}
          </div>

          <DialogFooter className="sm:justify-between">
            <div className="flex items-center gap-2">
              <Btn type="button" variant="outline" onClick={handleCopyCodes}>
                {copiedCodes ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                Salin Semua
              </Btn>
              <Btn type="button" variant="outline" onClick={handleDownloadCodes}>
                <Download className="h-4 w-4" />
                Unduh .txt
              </Btn>
            </div>
            <Btn type="button" onClick={onClose}>
              Tutup
            </Btn>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
