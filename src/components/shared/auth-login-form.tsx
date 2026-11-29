"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Btn } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { User } from "@/types";
import { AuthPasswordField } from "./auth-password-field";

interface LoginErrors {
  identifier?: string;
  password?: string;
  twoFactorCode?: string;
}

interface LoginResponse {
  token: string;
  user: User;
}

export function AuthLoginForm({ onForgotPassword }: { onForgotPassword: () => void }) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [useTwoFactor, setUseTwoFactor] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccessMessage("");
    setFormError("");

    const nextErrors: LoginErrors = {};
    if (!identifier.trim()) {
      nextErrors.identifier = "Email atau nama pengguna wajib diisi.";
    }
    if (!password) {
      nextErrors.password = "Kata sandi wajib diisi.";
    }
    if (useTwoFactor && !/^\d{6}$/.test(twoFactorCode)) {
      nextErrors.twoFactorCode = "Kode 2FA terdiri dari 6 angka.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const res = await apiFetch<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: identifier.trim(),
          password,
        }),
      });
      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      const destination = res.user.role === "admin" ? "/admin" : "/client";
      setSuccessMessage(`Selamat datang, ${res.user.name}. Mengarahkan ke ${destination}…`);
      toast.success(`Login berhasil sebagai ${res.user.name}.`);
      router.push(destination);
    } catch (err) {
      const msg = getApiErrorMessage(err, "Gagal masuk. Periksa email dan kata sandi Anda.");
      setFormError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="flex flex-1 flex-col" noValidate onSubmit={handleSubmit}>
      {formError && (
        <div
          className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-900 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
          role="alert"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{formError}</span>
        </div>
      )}

      {successMessage && (
        <div
          className="mb-4 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-relaxed text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
          role="status"
        >
          <div className="flex items-start gap-2">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
          <div className="flex flex-wrap gap-3 pl-6 font-semibold">
            <Link className="text-blue-700 hover:underline dark:text-blue-400" href="/client">
              Buka Client Area →
            </Link>
            <Link className="text-blue-700 hover:underline dark:text-blue-400" href="/admin">
              Buka Panel Admin →
            </Link>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label
            className="block text-xs font-bold text-slate-700 dark:text-slate-300"
            htmlFor="login-identifier"
          >
            Email atau nama pengguna
          </Label>
          <Input
            aria-invalid={Boolean(errors.identifier)}
            autoComplete="username"
            autoFocus
            className={cn(
              "h-11 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
              errors.identifier &&
                "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20",
            )}
            id="login-identifier"
            onChange={(event) => setIdentifier(event.target.value)}
            placeholder="nama@email.com"
            value={identifier}
          />
          {errors.identifier && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">
              {errors.identifier}
            </p>
          )}
        </div>

        <AuthPasswordField
          autoComplete="current-password"
          error={errors.password}
          id="login-password"
          label="Kata sandi"
          onChange={setPassword}
          placeholder="Masukkan kata sandi Anda"
          value={password}
        />

        {useTwoFactor && (
          <div className="space-y-1.5">
            <Label
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
              htmlFor="login-2fa"
            >
              Kode 2FA dari aplikasi autentikator
            </Label>
            <Input
              aria-invalid={Boolean(errors.twoFactorCode)}
              className={cn(
                "h-11 text-center font-mono text-lg tracking-[0.5em] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
                errors.twoFactorCode &&
                  "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20",
              )}
              id="login-2fa"
              inputMode="numeric"
              maxLength={6}
              onChange={(event) => setTwoFactorCode(event.target.value.replace(/\D/g, ""))}
              placeholder="••••••"
              value={twoFactorCode}
            />
            {errors.twoFactorCode && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">
                {errors.twoFactorCode}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 mb-5 flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
          <input
            checked={rememberMe}
            className="h-4 w-4 rounded border-slate-300 accent-blue-600"
            onChange={(event) => setRememberMe(event.target.checked)}
            type="checkbox"
          />
          Ingat saya
        </label>

        <button
          className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
          onClick={onForgotPassword}
          type="button"
        >
          Lupa kata sandi?
        </button>
      </div>

      <Btn
        className="h-11 w-full justify-center font-bold disabled:opacity-60"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Memproses…" : "Masuk"}
        <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Btn>

      <div className="mt-4 text-center">
        <button
          className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
          onClick={() => {
            setUseTwoFactor((prev) => !prev);
            setErrors((prev) => ({ ...prev, twoFactorCode: undefined }));
          }}
          type="button"
        >
          {useTwoFactor ? "Masuk tanpa kode 2FA" : "Masuk dengan kode 2FA"}
        </button>
      </div>

      <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
        Belum punya akun?{" "}
        <Link
          className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
          href="/register"
        >
          Daftar sekarang
        </Link>
      </p>
    </form>
  );
}
