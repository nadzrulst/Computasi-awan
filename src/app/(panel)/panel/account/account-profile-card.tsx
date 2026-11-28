"use client";

import { BadgeCheck, Lock, Save, User, UserCog } from "lucide-react";
import { Btn, Card } from "@/components/ui";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AccountProfile } from "@/types";
import { ACCOUNT_LANGUAGE_OPTIONS, ACCOUNT_TIMEZONE_OPTIONS } from "./account-utils";

interface AccountProfileCardProps {
  profile: AccountProfile;
  onChange: (patch: Partial<AccountProfile>) => void;
  onSave: () => void;
  isDirty: boolean;
}

export function AccountProfileCard({
  profile,
  onChange,
  onSave,
  isDirty,
}: AccountProfileCardProps) {
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave();
  }

  return (
    <Card className="w-full flex-1 p-6">
      {/* Section Header */}
      <div className="mb-5 flex items-start justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Informasi Profil</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Perbarui email kontak akun serta preferensi bahasa dan zona waktu Anda.
          </p>
        </div>
        <UserCog className="h-5 w-5 shrink-0 text-slate-500" />
      </div>

      {/* Avatar & Identity Header */}
      <div className="mb-6 flex items-center gap-4 rounded-xl bg-slate-50 p-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 ring-2 ring-white">
          <User className="h-7 w-7" />
        </div>
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-semibold text-slate-900">{profile.username}</span>
            <span className="rounded bg-slate-200/80 px-2 py-0.5 font-mono text-xs font-medium text-slate-600">
              {profile.accountCode}
            </span>
            <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
              {profile.planName}
            </span>
          </div>
          <span className="mt-1 text-xs text-slate-500">
            {profile.roleLabel} · Bergabung sejak {profile.memberSince}
          </span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Username (Readonly) */}
        <div>
          <label
            htmlFor="account-username"
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            Username
          </label>
          <div className="relative flex items-center rounded-lg border border-slate-200 bg-slate-100/80">
            <Input
              id="account-username"
              type="text"
              readOnly
              value={profile.username}
              className="h-9 cursor-not-allowed border-0 bg-transparent pr-9 text-slate-500 shadow-none focus-visible:ring-0"
            />
            <Lock className="pointer-events-none absolute right-3 h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Username dikunci sesuai identitas infrastruktur server hosting Anda.
          </p>
        </div>

        {/* Primary Email */}
        <div>
          <label
            htmlFor="account-primary-email"
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            Email Utama
          </label>
          <div className="relative flex items-center">
            <Input
              id="account-primary-email"
              type="email"
              required
              value={profile.primaryEmail}
              onChange={(e) => onChange({ primaryEmail: e.target.value })}
              className="h-9 border-slate-200 bg-white pr-9 text-slate-900"
            />
            {profile.primaryEmailVerified && (
              <span title="Email terverifikasi" className="absolute right-3 flex items-center">
                <BadgeCheck className="h-4 w-4 text-emerald-600" />
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Digunakan untuk notifikasi sistem panel dan bukti tagihan invoice.
          </p>
        </div>

        {/* Secondary Recovery Email */}
        <div>
          <label
            htmlFor="account-recovery-email"
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            Email Pemulihan Sekunder
          </label>
          <Input
            id="account-recovery-email"
            type="email"
            value={profile.recoveryEmail}
            onChange={(e) => onChange({ recoveryEmail: e.target.value })}
            placeholder="cadangan@domainanda.com"
            className="h-9 border-slate-200 bg-white text-slate-900"
          />
          <p className="mt-1 text-xs text-slate-500">
            Alamat notifikasi akses darurat apabila email utama tidak dapat diakses.
          </p>
        </div>

        {/* Language & Timezone */}
        <div className="grid grid-cols-1 gap-4 pt-1 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-800">
              Bahasa Antarmuka
            </label>
            <Select
              value={profile.language}
              onValueChange={(val) => val && onChange({ language: val })}
            >
              <SelectTrigger className="h-9 w-full border-slate-200 bg-white text-sm text-slate-800">
                <SelectValue>
                  {ACCOUNT_LANGUAGE_OPTIONS.find((opt) => opt.value === profile.language)?.label ??
                    profile.language}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {ACCOUNT_LANGUAGE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-800">Zona Waktu</label>
            <Select
              value={profile.timezone}
              onValueChange={(val) => val && onChange({ timezone: val })}
            >
              <SelectTrigger className="h-9 w-full border-slate-200 bg-white text-sm text-slate-800">
                <SelectValue>
                  {ACCOUNT_TIMEZONE_OPTIONS.find((opt) => opt.value === profile.timezone)?.label ??
                    profile.timezone}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {ACCOUNT_TIMEZONE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Bottom Action Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <span className="text-xs text-slate-500">
            Terakhir disinkronkan: {profile.lastSyncedLabel}
          </span>
          <Btn
            type="submit"
            disabled={!isDirty}
            className="disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            Simpan Perubahan
          </Btn>
        </div>
      </form>
    </Card>
  );
}
