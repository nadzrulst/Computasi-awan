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

interface RegisterErrors {
  fullName?: string;
  email?: string;
  whatsapp?: string;
  password?: string;
  confirmPassword?: string;
  acceptedTerms?: string;
}

export function AuthRegisterForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccessMessage("");
    setFormError("");

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanWhatsapp = whatsapp.replace(/[\s-]/g, "");

    const nextErrors: RegisterErrors = {};
    if (cleanName.length < 3) {
      nextErrors.fullName = "Nama lengkap minimal 3 huruf.";
    }
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      nextErrors.email = "Format email belum benar.";
    }
    if (!/^(\+62|62|0)8\d{7,12}$/.test(cleanWhatsapp)) {
      nextErrors.whatsapp = "Nomor WhatsApp belum benar. Contoh: 081234567890.";
    }
    if (password.length < 8) {
      nextErrors.password = "Kata sandi minimal 8 karakter.";
    }
    if (!confirmPassword || confirmPassword !== password) {
      nextErrors.confirmPassword = "Kata sandi tidak sama.";
    }
    if (!acceptedTerms) {
      nextErrors.acceptedTerms = "Centang persetujuan untuk melanjutkan.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const created = await apiFetch<User>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          whatsapp: cleanWhatsapp,
          password,
        }),
      });
      setSuccessMessage(`Akun ${created.email} berhasil dibuat. Mengarahkan ke halaman login…`);
      toast.success("Pendaftaran berhasil! Silakan login.");
      router.push("/login");
    } catch (err) {
      const msg = getApiErrorMessage(err, "Pendaftaran gagal. Silakan coba lagi.");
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
          className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-relaxed text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
          role="status"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label
            className="block text-xs font-bold text-slate-700 dark:text-slate-300"
            htmlFor="register-fullname"
          >
            Nama lengkap
          </Label>
          <Input
            aria-invalid={Boolean(errors.fullName)}
            autoComplete="name"
            autoFocus
            className={cn(
              "h-11 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
              errors.fullName &&
                "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20",
            )}
            id="register-fullname"
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Contoh: Rina Wulandari"
            value={fullName}
          />
          {errors.fullName && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">{errors.fullName}</p>
          )}
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
              htmlFor="register-email"
            >
              Email
            </Label>
            <Input
              aria-invalid={Boolean(errors.email)}
              autoComplete="email"
              className={cn(
                "h-11 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
                errors.email &&
                  "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20",
              )}
              id="register-email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="rina@email.com"
              type="email"
              value={email}
            />
            {errors.email && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">{errors.email}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
              htmlFor="register-whatsapp"
            >
              No. WhatsApp
            </Label>
            <Input
              aria-invalid={Boolean(errors.whatsapp)}
              autoComplete="tel"
              className={cn(
                "h-11 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
                errors.whatsapp &&
                  "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20",
              )}
              id="register-whatsapp"
              inputMode="tel"
              onChange={(event) => setWhatsapp(event.target.value)}
              placeholder="0812xxxxxxx"
              value={whatsapp}
            />
            {errors.whatsapp && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">
                {errors.whatsapp}
              </p>
            )}
          </div>
        </div>

        <AuthPasswordField
          autoComplete="new-password"
          error={errors.password}
          id="register-password"
          label="Kata sandi"
          onChange={setPassword}
          placeholder="Minimal 8 karakter"
          showStrengthMeter
          value={password}
        />

        <AuthPasswordField
          autoComplete="new-password"
          error={errors.confirmPassword}
          id="register-confirm-password"
          label="Ulangi kata sandi"
          onChange={setConfirmPassword}
          placeholder="Ketik ulang kata sandi"
          value={confirmPassword}
        />

        <div className="space-y-1 pt-1">
          <label className="inline-flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <input
              checked={acceptedTerms}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-600"
              onChange={(event) => setAcceptedTerms(event.target.checked)}
              type="checkbox"
            />
            <span>Saya setuju dengan Syarat Layanan dan Kebijakan Privasi</span>
          </label>
          {errors.acceptedTerms && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">
              {errors.acceptedTerms}
            </p>
          )}
        </div>
      </div>

      <Btn
        className="mt-5 h-11 w-full justify-center font-bold disabled:opacity-60"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Mendaftarkan…" : "Buat akun"}
        <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Btn>

      <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
        Sudah punya akun?{" "}
        <Link
          className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
          href="/login"
        >
          Masuk
        </Link>
      </p>
    </form>
  );
}
