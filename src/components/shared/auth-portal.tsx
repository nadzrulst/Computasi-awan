"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Card } from "@/components/ui";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { AuthFeatureItem, AuthLanguage, AuthViewMode } from "@/types";
import { AuthForgotForm } from "./auth-forgot-form";
import { AuthLoginForm } from "./auth-login-form";
import { AuthRegisterForm } from "./auth-register-form";
import { AuthSidePanel } from "./auth-side-panel";

const VIEW_HEADINGS: Record<AuthViewMode, { title: string; subtitle: string }> = {
  login: {
    title: "Selamat datang kembali",
    subtitle: "Masuk untuk membuka panel akun Anda.",
  },
  register: {
    title: "Buat akun baru",
    subtitle: "Daftar gratis, lalu pilih paket hosting atau VPS RDP.",
  },
  forgot: {
    title: "Lupa kata sandi?",
    subtitle: "Masukkan email Anda. Kami kirim tautan untuk membuat kata sandi baru.",
  },
};

const LANGUAGE_LABELS: Record<AuthLanguage, string> = {
  id: "Bahasa Indonesia",
  en: "English",
};

export function AuthPortal({
  initialView,
  features,
}: {
  initialView: Exclude<AuthViewMode, "forgot">;
  features: AuthFeatureItem[];
}) {
  const [view, setView] = useState<AuthViewMode>(initialView);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState<AuthLanguage>("id");

  useEffect(() => {
    if (initialView === "login" && window.location.hash === "#forgot") {
      setView("forgot");
    }
  }, [initialView]);

  const heading = VIEW_HEADINGS[view];

  return (
    <div
      className={cn(
        "grid min-h-screen place-items-center bg-slate-100 px-4 py-6 transition-colors sm:px-6",
        darkMode && "dark bg-slate-950",
      )}
    >
      <Card className="grid w-full max-w-[1040px] overflow-hidden border-slate-200 bg-white shadow-sm md:min-h-[620px] md:grid-cols-[42%_58%] dark:border-slate-800 dark:bg-slate-950">
        <AuthSidePanel features={features} />

        <section className="flex flex-col px-6 py-8 sm:px-11 sm:py-10">
          {/* Mobile brand header */}
          <div className="mb-6 flex items-center gap-2.5 md:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600 text-sm font-extrabold text-white">
              cn
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">CloudNova</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Shared Hosting &amp; VPS LXD
              </p>
            </div>
          </div>

          {/* Header & theme toggle */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[27px] dark:text-white">
                {heading.title}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                {heading.subtitle}
              </p>
            </div>

            <Button
              aria-label={darkMode ? "Aktifkan tema terang" : "Aktifkan tema gelap"}
              className="h-10 w-10 shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => setDarkMode((prev) => !prev)}
              size="icon"
              type="button"
              variant="outline"
            >
              {darkMode ? (
                <Moon aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Sun aria-hidden="true" className="h-4 w-4" />
              )}
            </Button>
          </div>

          <div className="mt-7 flex flex-1 flex-col">
            {view === "login" && <AuthLoginForm onForgotPassword={() => setView("forgot")} />}
            {view === "register" && <AuthRegisterForm />}
            {view === "forgot" && <AuthForgotForm onBackToLogin={() => setView("login")} />}
          </div>

          <footer className="mt-6 flex items-center justify-center gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span>Bahasa</span>
            <Select
              onValueChange={(value) => {
                if (value === "id" || value === "en") setLanguage(value);
              }}
              value={language}
            >
              <SelectTrigger
                aria-label="Pilih bahasa"
                className="h-8 w-44 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <SelectValue>{LANGUAGE_LABELS[language]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="id">Bahasa Indonesia</SelectItem>
                <SelectItem value="en">English</SelectItem>
              </SelectContent>
            </Select>
          </footer>
        </section>
      </Card>
    </div>
  );
}
