"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Btn } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function AuthForgotForm({ onBackToLogin }: { onBackToLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccessMessage("");

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Masukkan email yang valid.");
      return;
    }

    setError("");
    const message =
      "Jika email terdaftar, tautan reset sudah dikirim. Cek kotak masuk dan folder spam.";
    setSuccessMessage(message);
    toast.success("Tautan reset kata sandi dikirim (mode demo).");
  }

  return (
    <form className="flex flex-1 flex-col" noValidate onSubmit={handleSubmit}>
      {successMessage && (
        <div
          className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-relaxed text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
          role="status"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <Label
          className="block text-xs font-bold text-slate-700 dark:text-slate-300"
          htmlFor="forgot-email"
        >
          Email akun Anda
        </Label>
        <Input
          aria-invalid={Boolean(error)}
          autoComplete="email"
          autoFocus
          className={cn(
            "h-11 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
            error && "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20",
          )}
          id="forgot-email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="nama@email.com"
          type="email"
          value={email}
        />
        {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
      </div>

      <Btn className="mt-5 h-11 w-full justify-center font-bold" type="submit">
        Kirim tautan reset
      </Btn>

      <div className="mt-4 text-center">
        <button
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
          onClick={onBackToLogin}
          type="button"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          Kembali ke halaman masuk
        </button>
      </div>
    </form>
  );
}
