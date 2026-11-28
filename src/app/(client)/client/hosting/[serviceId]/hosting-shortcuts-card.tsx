"use client";

import { useState } from "react";
import { Database, Folder, KeyRound, Mail, Zap } from "lucide-react";
import { Btn, Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import { HostingResetPasswordDialog } from "./hosting-reset-password-dialog";

const SHORTCUTS = [
  {
    title: "File Manager",
    description: "Kelola file web",
    href: "/panel/files",
    icon: Folder,
    iconClass: "bg-amber-50 text-amber-600",
  },
  {
    title: "phpMyAdmin",
    description: "Akses basis data",
    href: "/panel/phpmyadmin",
    icon: Database,
    iconClass: "bg-blue-50 text-blue-600",
  },
  {
    title: "Email Accounts",
    description: "Kotak surat domain",
    href: "/panel/email",
    icon: Mail,
    iconClass: "bg-slate-100 text-slate-600",
  },
];

export function HostingShortcutsCard() {
  const [isResetOpen, setIsResetOpen] = useState(false);

  return (
    <>
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-slate-100 p-2 text-slate-600">
              <Zap className="h-4 w-4" />
            </span>
            <h2 className="font-semibold text-slate-900">Pintasan Cepat Panel</h2>
          </div>
          <span className="text-[11px] text-slate-500">Single Sign-On</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 p-5">
          {SHORTCUTS.map((shortcut) => {
            const Icon = shortcut.icon;
            return (
              <Btn
                key={shortcut.href}
                href={shortcut.href}
                variant="ghost"
                className="h-auto flex-col items-start justify-center rounded-xl bg-slate-50 p-3.5 text-left whitespace-normal hover:bg-slate-100"
              >
                <span className={cn("rounded-lg p-2", shortcut.iconClass)}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className="mt-2 block text-xs font-semibold text-slate-800">
                  {shortcut.title}
                </span>
                <span className="mt-0.5 block text-[11px] font-normal text-slate-500">
                  {shortcut.description}
                </span>
              </Btn>
            );
          })}

          <Btn
            variant="ghost"
            onClick={() => setIsResetOpen(true)}
            className="h-auto flex-col items-start justify-center rounded-xl bg-slate-50 p-3.5 text-left whitespace-normal hover:bg-red-50"
          >
            <span className="rounded-lg bg-red-50 p-2 text-red-600">
              <KeyRound className="h-4 w-4" />
            </span>
            <span className="mt-2 block text-xs font-semibold text-slate-800">Reset Password</span>
            <span className="mt-0.5 block text-[11px] font-normal text-slate-500">
              Kredensial login
            </span>
          </Btn>
        </div>
      </Card>

      <HostingResetPasswordDialog open={isResetOpen} onOpenChange={setIsResetOpen} />
    </>
  );
}
