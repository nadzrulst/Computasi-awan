"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { MenuItem } from "./app-shell";

export function AppShellNavigation({
  menu,
  dark,
  onNavigate,
  className,
}: {
  menu: MenuItem[];
  dark?: boolean;
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  const groups: { name: string; items: MenuItem[] }[] = [];

  for (const item of menu) {
    const name = item.group ?? "";
    const group = groups.find((candidate) => candidate.name === name);
    if (group) group.items.push(item);
    else groups.push({ name, items: [item] });
  }

  return (
    <nav className={cn("space-y-4 px-3 pb-4", className)}>
      {groups.map((group) => (
        <div key={group.name}>
          {group.name && (
            <p
              className={cn(
                "mb-1 px-2 text-[10px] font-bold tracking-wider uppercase",
                dark ? "text-slate-500" : "text-slate-400",
              )}
            >
              {group.name}
            </p>
          )}
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" &&
                  item.href !== "/client" &&
                  item.href !== "/panel" &&
                  item.href !== "/admin" &&
                  pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium",
                    active
                      ? dark
                        ? "bg-slate-800 text-white"
                        : "bg-blue-50 text-blue-700"
                      : dark
                        ? "text-slate-300 hover:bg-slate-800"
                        : "text-slate-600 hover:bg-slate-50",
                  )}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
