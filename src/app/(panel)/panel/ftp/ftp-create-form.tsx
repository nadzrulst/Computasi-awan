"use client";

import { useState } from "react";
import { Folder, KeyRound, Plus, Server } from "lucide-react";
import { Btn, Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import { evaluatePasswordStrength, FTP_DOMAIN_SUFFIX, generateFtpPassword } from "./ftp-utils";

interface FtpCreateFormProps {
  onCreate: (payload: { loginPrefix: string; directory: string; quotaMb: number | null }) => void;
}

export function FtpCreateForm({ onCreate }: FtpCreateFormProps) {
  const [loginPrefix, setLoginPrefix] = useState("deploy");
  const [password, setPassword] = useState("SuperSecurePass#882");
  const [showPassword, setShowPassword] = useState(false);
  const [directory, setDirectory] = useState("/public_html");
  const [quotaType, setQuotaType] = useState<"defined" | "unlimited">("defined");
  const [quotaMb, setQuotaMb] = useState("2048");

  const strength = evaluatePasswordStrength(password);

  function handleGenerate() {
    setPassword(generateFtpPassword());
    setShowPassword(true);
    setTimeout(() => setShowPassword(false), 3000);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanPrefix = loginPrefix
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, "");
    if (!cleanPrefix || !password.trim()) return;

    const parsedQuota =
      quotaType === "unlimited" ? null : Math.max(50, Number.parseInt(quotaMb, 10) || 2048);
    const cleanDir = directory.trim() || "/public_html";

    onCreate({
      loginPrefix: cleanPrefix,
      directory: cleanDir.startsWith("/") ? cleanDir : `/${cleanDir}`,
      quotaMb: parsedQuota,
    });
    setLoginPrefix("");
  }

  return (
    <Card className="p-5">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50">
          <Server className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">Tambah Akun FTP</h2>
          <p className="text-xs text-slate-500">
            Buat pengguna FTP terisolasi dengan akses terbatas ke document root tertentu.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-4"
      >
        {/* Log In */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="ftp-login" className="text-xs font-medium text-slate-700">
            Log In
          </label>
          <div className="flex h-9 items-center overflow-hidden rounded-lg border border-slate-200 bg-white focus-within:border-blue-500">
            <input
              id="ftp-login"
              type="text"
              value={loginPrefix}
              onChange={(e) => setLoginPrefix(e.target.value)}
              placeholder="namauser"
              className="h-full w-full px-3 text-sm text-slate-800 focus:outline-none"
            />
            <span className="flex h-full items-center bg-slate-100 px-2.5 font-mono text-xs whitespace-nowrap text-slate-500 select-none">
              {FTP_DOMAIN_SUFFIX}
            </span>
          </div>
          <span className="truncate text-xs text-slate-400">
            Lengkap: {(loginPrefix.trim() || "user") + FTP_DOMAIN_SUFFIX}
          </span>
        </div>

        {/* Password */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="ftp-password" className="text-xs font-medium text-slate-700">
            Kata Sandi
          </label>
          <div className="relative flex h-9 items-center overflow-hidden rounded-lg border border-slate-200 bg-white focus-within:border-blue-500">
            <input
              id="ftp-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-full w-full pr-16 pl-3 text-sm text-slate-800 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleGenerate}
              title="Buat kata sandi acak"
              className="absolute right-1 flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-200 hover:text-slate-900"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Gen</span>
            </button>
          </div>
          <div className="flex items-center gap-1">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors",
                  step <= strength.segments
                    ? strength.segments === 3
                      ? "bg-emerald-500"
                      : strength.segments === 2
                        ? "bg-amber-500"
                        : "bg-red-500"
                    : "bg-slate-200",
                )}
              />
            ))}
            <span
              className={cn(
                "ml-1 text-[11px] font-semibold",
                strength.segments === 3
                  ? "text-emerald-600"
                  : strength.segments === 2
                    ? "text-amber-600"
                    : "text-red-600",
              )}
            >
              {strength.label}
            </span>
          </div>
        </div>

        {/* Directory */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="ftp-directory" className="text-xs font-medium text-slate-700">
            Direktori
          </label>
          <div className="flex h-9 items-center rounded-lg border border-slate-200 bg-white px-2.5 focus-within:border-blue-500">
            <Folder className="mr-1.5 h-4 w-4 shrink-0 text-slate-400" />
            <input
              id="ftp-directory"
              type="text"
              value={directory}
              onChange={(e) => setDirectory(e.target.value)}
              className="h-full w-full bg-transparent font-mono text-xs text-slate-800 focus:outline-none"
            />
          </div>
          <span className="truncate text-xs text-slate-400">
            Terisolasi ke {directory || "/public_html"}
          </span>
        </div>

        {/* Quota */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="ftp-quota" className="text-xs font-medium text-slate-700">
            Kuota
          </label>
          <div className="flex h-9 items-center overflow-hidden rounded-lg border border-slate-200 bg-white focus-within:border-blue-500">
            <input
              id="ftp-quota"
              type="number"
              min={50}
              disabled={quotaType === "unlimited"}
              value={quotaMb}
              onChange={(e) => setQuotaMb(e.target.value)}
              className={cn(
                "h-full w-full px-3 text-sm text-slate-800 focus:outline-none",
                quotaType === "unlimited" && "bg-slate-50 opacity-50",
              )}
            />
            <span className="flex h-full items-center bg-slate-100 px-3 font-mono text-xs text-slate-500 select-none">
              MB
            </span>
          </div>
          <div className="flex items-center gap-4 pt-0.5 text-xs">
            <label className="flex cursor-pointer items-center gap-1.5 text-slate-700">
              <input
                type="radio"
                name="quota-type"
                checked={quotaType === "defined"}
                onChange={() => setQuotaType("defined")}
                className="h-3.5 w-3.5 accent-blue-600"
              />
              <span>Tentukan</span>
            </label>
            <label className="flex cursor-pointer items-center gap-1.5 text-slate-500">
              <input
                type="radio"
                name="quota-type"
                checked={quotaType === "unlimited"}
                onChange={() => setQuotaType("unlimited")}
                className="h-3.5 w-3.5 accent-blue-600"
              />
              <span>Tak Terbatas</span>
            </label>
          </div>
        </div>

        {/* Submit Row */}
        <div className="col-span-1 flex items-center justify-between pt-1 md:col-span-2 lg:col-span-4">
          <p className="hidden text-xs text-slate-400 sm:block">
            Semua akun baru mewarisi parameter enkripsi TLS/SSL eksplisit.
          </p>
          <Btn type="submit" disabled={!loginPrefix.trim() || !password.trim()} className="ml-auto">
            <Plus className="h-4 w-4" />
            <span>Buat Akun FTP</span>
          </Btn>
        </div>
      </form>
    </Card>
  );
}
