"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Laptop,
  Shield,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Badge, Btn, Card } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { AccountSessionInfo, AccountTwoFactorInfo } from "@/types";
import { evaluatePasswordStrength } from "./account-utils";

interface AccountSecurityCardProps {
  twoFactor: AccountTwoFactorInfo;
  sessions: AccountSessionInfo[];
  onUpdatePassword: (current: string, next: string, confirm: string) => boolean;
  onOpenReconfigure2FA: () => void;
  onOpenRecoveryCodes: () => void;
}

export function AccountSecurityCard({
  twoFactor,
  sessions,
  onUpdatePassword,
  onOpenReconfigure2FA,
  onOpenRecoveryCodes,
}: AccountSecurityCardProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const strength = evaluatePasswordStrength(newPassword);

  function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ok = onUpdatePassword(currentPassword, newPassword, confirmPassword);
    if (ok) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  }

  function getSegmentColor(index: number) {
    if (strength.score === 0 || index >= strength.score) return "bg-slate-200";
    if (strength.level === "weak") return "bg-red-500";
    if (strength.level === "medium") return "bg-amber-500";
    if (index === 3 && strength.score === 4) return "bg-blue-600";
    return "bg-emerald-500";
  }

  return (
    <Card className="w-full shrink-0 p-6 lg:w-[420px]">
      {/* Header */}
      <div className="mb-5 flex items-start justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Keamanan &amp; Autentikasi</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Pastikan akses pengelolaan hosting Anda terlindungi dengan baik.
          </p>
        </div>
        <Shield className="h-5 w-5 shrink-0 text-slate-500" />
      </div>

      {/* Password Update Section */}
      <form onSubmit={handlePasswordSubmit} className="space-y-3">
        <div>
          <label
            htmlFor="current-password"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Kata Sandi Saat Ini
          </label>
          <div className="relative">
            <Input
              id="current-password"
              type={showCurrent ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••••••"
              className="h-9 border-slate-200 bg-white pr-9"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              aria-label={showCurrent ? "Sembunyikan sandi" : "Tampilkan sandi"}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
            >
              {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="new-password" className="mb-1 block text-xs font-medium text-slate-700">
            Kata Sandi Baru
          </label>
          <div className="relative">
            <Input
              id="new-password"
              type={showNew ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 12 karakter"
              className="h-9 border-slate-200 bg-white pr-9"
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={showNew ? "Sembunyikan sandi" : "Tampilkan sandi"}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
            >
              {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Password Strength Meter */}
          <div className="mt-2">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Kekuatan kata sandi</span>
              <span
                className={cn(
                  "text-[11px] font-semibold",
                  strength.level === "empty" && "text-slate-400",
                  strength.level === "weak" && "text-red-600",
                  strength.level === "medium" && "text-amber-600",
                  strength.level === "strong" && "text-emerald-600",
                )}
              >
                {strength.label}
              </span>
            </div>
            <div className="flex h-1.5 w-full gap-1 overflow-hidden rounded-full">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={cn(
                    "h-full w-1/4 rounded-full transition-colors duration-200",
                    getSegmentColor(idx),
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Konfirmasi Kata Sandi Baru
          </label>
          <div className="relative">
            <Input
              id="confirm-password"
              type={showConfirm ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Masukkan ulang kata sandi baru"
              className="h-9 border-slate-200 bg-white pr-9"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? "Sembunyikan sandi" : "Tampilkan sandi"}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="pt-1">
          <Btn type="submit" variant="outline" className="w-full justify-center">
            <KeyRound className="h-4 w-4 text-slate-500" />
            Perbarui Kata Sandi
          </Btn>
        </div>
      </form>

      <div className="my-5 h-px bg-slate-100" />

      {/* Two-Factor Authentication Section */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-semibold text-slate-900">
              Autentikasi Dua Faktor (2FA)
            </span>
          </div>
          <Badge status={twoFactor.enabled ? "Aktif" : "Nonaktif"} />
        </div>
        <p className="mb-3 text-xs leading-relaxed text-slate-500">
          Kode sekali pakai berbasis waktu (TOTP) dari aplikasi autentikator diperlukan saat login.
        </p>

        {/* 2FA Status Card */}
        <div className="mb-3 flex items-center justify-between rounded-xl bg-slate-50 p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
              <Smartphone className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-800">{twoFactor.methodLabel}</span>
              <span className="text-[11px] text-slate-500">{twoFactor.verifiedAt}</span>
            </div>
          </div>
          <CheckCircle2
            className={cn("h-4 w-4", twoFactor.enabled ? "text-emerald-600" : "text-slate-300")}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={onOpenReconfigure2FA}
            className="h-8 cursor-pointer rounded-lg bg-slate-100 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200"
          >
            Konfigurasi Ulang Autentikator
          </button>
          <button
            type="button"
            onClick={onOpenRecoveryCodes}
            className="cursor-pointer text-xs font-medium text-blue-600 transition-colors hover:text-blue-800"
          >
            Lihat Kode Pemulihan →
          </button>
        </div>
      </div>

      <div className="my-5 h-px bg-slate-100" />

      {/* Active Sessions Row */}
      <div className="space-y-2">
        {sessions.map((session) => (
          <div
            key={session.id}
            className="flex items-center justify-between rounded-xl bg-slate-50 p-3"
          >
            <div className="flex items-center gap-3">
              <div className="relative text-slate-600">
                <Laptop className="h-5 w-5" />
                <span className="absolute -right-0.5 -bottom-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-slate-50" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-800">{session.deviceLabel}</span>
                <span className="text-[11px] text-slate-500">
                  {session.browserOs} · {session.ipAddress}
                </span>
              </div>
            </div>
            <Badge status={session.status === "aktif" ? "Aktif" : "Nonaktif"} />
          </div>
        ))}
      </div>
    </Card>
  );
}
