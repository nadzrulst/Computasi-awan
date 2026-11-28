"use client";

import { useState } from "react";
import { Menu as MenuIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { AppShellNavigation } from "./app-shell-navigation";

export type MenuItem = { href: string; label: string; icon?: React.ReactNode; group?: string };

export function AppShell({
  brand,
  brandSub,
  menu,
  children,
  footer,
  dark,
}: {
  brand: string;
  brandSub?: string;
  menu: MenuItem[];
  children: React.ReactNode;
  footer?: React.ReactNode;
  dark?: boolean;
}) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <aside
        className={cn(
          "hidden w-60 shrink-0 flex-col md:flex",
          dark
            ? "bg-slate-900 text-slate-200"
            : "border-r border-slate-200 bg-white text-slate-700",
        )}
      >
        <div className="px-5 py-5">
          <p className={cn("text-lg font-bold", dark ? "text-white" : "text-slate-900")}>{brand}</p>
          {brandSub && (
            <p className={cn("text-[10px] font-semibold tracking-wider text-slate-400 uppercase")}>
              {brandSub}
            </p>
          )}
        </div>
        <AppShellNavigation menu={menu} dark={dark} className="flex-1 overflow-y-auto" />
        {footer && (
          <div className={cn("border-t px-4 py-3", dark ? "border-slate-800" : "border-slate-100")}>
            {footer}
          </div>
        )}
      </aside>

      <main className="min-w-0 flex-1">
        <div className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 md:hidden">
          <div>
            <p className="text-sm font-bold text-slate-900">{brand}</p>
            {brandSub && (
              <p className="text-[9px] font-semibold tracking-wider text-slate-400 uppercase">
                {brandSub}
              </p>
            )}
          </div>
          <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon">
                  <MenuIcon className="h-5 w-5" />
                  <span className="sr-only">Buka navigasi</span>
                </Button>
              }
            />
            <SheetContent
              side="left"
              className={cn(
                "p-0",
                dark ? "bg-slate-900 text-slate-200" : "bg-white text-slate-700",
              )}
            >
              <SheetHeader className="border-b border-slate-200 p-5 dark:border-slate-800">
                <SheetTitle className={cn(dark ? "text-white" : "text-slate-900")}>
                  {brand}
                </SheetTitle>
                <SheetDescription>{brandSub ?? "Navigasi utama"}</SheetDescription>
              </SheetHeader>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <AppShellNavigation
                  menu={menu}
                  dark={dark}
                  onNavigate={() => setIsMobileOpen(false)}
                />
              </div>
              {footer && (
                <div
                  className={cn(
                    "border-t px-4 py-3",
                    dark ? "border-slate-800" : "border-slate-100",
                  )}
                >
                  {footer}
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
        {children}
      </main>
    </div>
  );
}
