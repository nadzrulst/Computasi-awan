"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const STRENGTH_LABELS = [
  "Gunakan huruf besar, angka, dan simbol.",
  "Lemah",
  "Cukup",
  "Bagus",
  "Kuat",
] as const;

const STRENGTH_BAR_CLASSES = [
  "",
  "bg-red-500",
  "bg-amber-500",
  "bg-blue-500",
  "bg-emerald-500",
] as const;

function calculatePasswordScore(password: string) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.max(1, score);
}

export function AuthPasswordField({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  showStrengthMeter = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete: string;
  error?: string;
  showStrengthMeter?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const strength = showStrengthMeter ? calculatePasswordScore(value) : 0;

  return (
    <div className="space-y-1.5">
      <Label className="block text-xs font-bold text-slate-700 dark:text-slate-300" htmlFor={id}>
        {label}
      </Label>

      <div className="relative">
        <Input
          aria-invalid={Boolean(error)}
          autoComplete={autoComplete}
          className={cn(
            "h-11 pr-11 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
            error && "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20",
          )}
          id={id}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          type={visible ? "text" : "password"}
          value={value}
        />
        <button
          aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          className="absolute top-1/2 right-1.5 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          onClick={() => setVisible((prev) => !prev)}
          type="button"
        >
          {visible ? (
            <EyeOff aria-hidden="true" className="h-4 w-4" />
          ) : (
            <Eye aria-hidden="true" className="h-4 w-4" />
          )}
        </button>
      </div>

      {showStrengthMeter && (
        <div className="pt-0.5">
          <div aria-hidden="true" className="flex gap-1.5">
            {[0, 1, 2, 3].map((segment) => (
              <span
                key={segment}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  segment < strength
                    ? STRENGTH_BAR_CLASSES[strength]
                    : "bg-slate-200 dark:bg-slate-700",
                )}
              />
            ))}
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {STRENGTH_LABELS[strength]}
          </p>
        </div>
      )}

      {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
