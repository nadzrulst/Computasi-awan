"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Info } from "lucide-react";
import { PageHeader } from "@/components/ui";
import type { AccountProfile, AccountSettingsData } from "@/types";
import { AccountDialogs, type AccountDialogMode } from "./account-dialogs";
import { AccountProfileCard } from "./account-profile-card";
import { AccountSecurityCard } from "./account-security-card";
import { INITIAL_ACCOUNT_SETTINGS, isValidEmail } from "./account-utils";

export function AccountContent() {
  const [savedProfile, setSavedProfile] = useState<AccountProfile>(
    INITIAL_ACCOUNT_SETTINGS.profile,
  );
  const [draftProfile, setDraftProfile] = useState<AccountProfile>(
    INITIAL_ACCOUNT_SETTINGS.profile,
  );
  const [twoFactor, setTwoFactor] = useState(INITIAL_ACCOUNT_SETTINGS.twoFactor);
  const [sessions] = useState<AccountSettingsData["sessions"]>(INITIAL_ACCOUNT_SETTINGS.sessions);
  const [dialogMode, setDialogMode] = useState<AccountDialogMode>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const isProfileDirty =
    draftProfile.primaryEmail !== savedProfile.primaryEmail ||
    draftProfile.recoveryEmail !== savedProfile.recoveryEmail ||
    draftProfile.language !== savedProfile.language ||
    draftProfile.timezone !== savedProfile.timezone;

  function handleProfileChange(patch: Partial<AccountProfile>) {
    setDraftProfile((prev) => ({ ...prev, ...patch }));
  }

  function handleSaveProfile() {
    if (!isValidEmail(draftProfile.primaryEmail)) {
      setToastMsg("Format email utama tidak valid.");
      return;
    }
    if (draftProfile.recoveryEmail.trim() && !isValidEmail(draftProfile.recoveryEmail)) {
      setToastMsg("Format email pemulihan tidak valid.");
      return;
    }

    const updated: AccountProfile = {
      ...draftProfile,
      lastSyncedLabel: "Baru saja",
    };
    setSavedProfile(updated);
    setDraftProfile(updated);
    setToastMsg("Pengaturan profil berhasil disimpan.");
  }

  function handleUpdatePassword(current: string, next: string, confirm: string): boolean {
    if (!current.trim()) {
      setToastMsg("Masukkan kata sandi saat ini terlebih dahulu.");
      return false;
    }
    if (next.length < 8) {
      setToastMsg("Kata sandi baru minimal terdiri dari 8 karakter.");
      return false;
    }
    if (next !== confirm) {
      setToastMsg("Konfirmasi kata sandi baru tidak cocok.");
      return false;
    }

    setToastMsg("Kata sandi akun berhasil diperbarui.");
    return true;
  }

  function handleSave2FA(enabled: boolean, otpCode: string): boolean {
    if (enabled && otpCode.length !== 6) {
      setToastMsg("Masukkan kode verifikasi TOTP 6 digit yang valid.");
      return false;
    }

    setTwoFactor((prev) => ({
      ...prev,
      enabled,
      verifiedAt: enabled ? "Baru saja diverifikasi" : "Nonaktif sementara",
    }));
    setDialogMode(null);
    setToastMsg(
      enabled
        ? "Autentikasi dua faktor (2FA) berhasil diperbarui dan aktif."
        : "Autentikasi dua faktor (2FA) telah dinonaktifkan.",
    );
    return true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengaturan Akun"
        desc="Kelola detail profil pribadi, kredensial autentikasi, dan preferensi keamanan panel Anda."
      />

      {/* 2-Column Layout */}
      <div className="flex flex-col items-start gap-5 lg:flex-row">
        <AccountProfileCard
          profile={draftProfile}
          onChange={handleProfileChange}
          onSave={handleSaveProfile}
          isDirty={isProfileDirty}
        />

        <AccountSecurityCard
          twoFactor={twoFactor}
          sessions={sessions}
          onUpdatePassword={handleUpdatePassword}
          onOpenReconfigure2FA={() => setDialogMode("reconfigure-2fa")}
          onOpenRecoveryCodes={() => setDialogMode("recovery-codes")}
        />
      </div>

      {/* Bottom Callout Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200/70 bg-blue-50/70 p-4 text-slate-700 shadow-sm">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
        <div className="flex w-full flex-col justify-between gap-3 md:flex-row md:items-center">
          <p className="text-xs leading-relaxed text-slate-600">
            Perlu mendelegasikan akses hosting ke developer eksternal? Anda dapat membuat sub-akun
            FTP atau SSH terisolasi tanpa perlu membagikan kata sandi utama akun panel Anda.
          </p>
          <Link
            href="/panel/ftp"
            className="inline-flex shrink-0 items-center text-xs font-semibold whitespace-nowrap text-blue-700 transition-colors hover:text-blue-900"
          >
            Kelola Sub-akun →
          </Link>
        </div>
      </div>

      {/* Dialogs */}
      <AccountDialogs
        mode={dialogMode}
        twoFactor={twoFactor}
        onClose={() => setDialogMode(null)}
        onSave2FA={handleSave2FA}
        onCopySuccess={(msg) => setToastMsg(msg)}
      />

      {/* Toast */}
      {toastMsg && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-3 text-sm text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toastMsg}
        </div>
      )}
    </div>
  );
}
